/**
 * Progression — v3.0.0. Everything that makes a sword grow with its wielder.
 *
 * | System | What it does | Where it lives |
 * |---|---|---|
 * | **Mastery** | Kills with a sword level it 1→5: +5% power and −5% cooldowns per level | profile (persistent) |
 * | **Awakening** | Hits fill a Resonance meter; when full, the next power is Awakened: ×1.5 power, no cooldown | life-scoped state |
 * | **Collection** | Every sword you have held, tracked toward 30/30 | profile |
 * | **Milestones** | One-time title toasts (first Epic, first Mythic, Mastery 5, all 30…) | profile |
 * | **Lore** | Live tooltip on the held sword: rarity, damage, powers, mastery | item stack |
 * | **Drops** | Elemental Essence from kills, Mythic Shards from bosses | world |
 * | **Auras** | Equip flourish, kill flourish, Awakened and Mythic/Master idle auras | particles |
 * | **Consumables** | Resonance Crystal, Mastery Tome, Sword Crate, Whetstone | items |
 * | **Settings** | Per-player toggles for HUD, toasts, auras and the ready chime | profile |
 *
 * The profile is one JSON dynamic property per player, cached in memory and
 * written only when something actually changed. Every engine call is guarded:
 * progression must never be the reason a sword ability fails.
 *
 * The executor calls `modifiersFor` before each cast and `afterInvoke` after a
 * successful one; nothing else in the ability layer knows this exists.
 */

import { ItemStack, world } from '@minecraft/server';
import { NAMESPACE } from '../core/identifiers.js';
import { rarityOf } from '../core/rarity.js';
import { getProfile } from '../core/visual_profiles.js';
import { BOSS_SHARDS, CONSUMABLE_COMPONENT_ID, CRATE_WEIGHTS, ITEM_IDS } from '../core/items_catalogue.js';

export const PROFILE_PROPERTY = `${NAMESPACE}:profile`;

/** Kills needed to *reach* each mastery level (index = level - 1). */
export const MASTERY_KILLS = Object.freeze([0, 10, 30, 75, 150]);
export const MAX_MASTERY = MASTERY_KILLS.length;
/** Power and cooldown change per mastery level above 1. */
export const MASTERY_STEP = 0.05;

export const RESONANCE_MAX = 100;
export const RESONANCE_GAIN = Object.freeze({ hit: 8, cast: 4, kill: 15 });
export const AWAKEN_POWER = 1.5;

export const ESSENCE_CHANCE = 0.04;

/** Kill streaks: kills no more than this many ticks apart chain together. */
export const STREAK_TICKS = 100;
export const STREAK_CALLOUTS = Object.freeze({
    2: { text: '§e§lDOUBLE KILL!§r', sound: { id: 'random.orb', volume: 0.8, pitch: 1.4 }, resonance: 5 },
    3: { text: '§6§lTRIPLE KILL!§r', sound: { id: 'random.orb', volume: 0.9, pitch: 1.7 }, resonance: 10 },
    5: { text: '§c§lRAMPAGE!§r', sound: { id: 'mob.enderdragon.growl', volume: 0.5, pitch: 1.6 }, resonance: 20 },
    8: { text: '§4§lUNSTOPPABLE!§r', sound: { id: 'mob.wither.spawn', volume: 0.4, pitch: 1.8 }, resonance: 30 },
});

export const DEFAULT_SETTINGS = Object.freeze({ hud: true, toasts: true, aura: true, chime: true });
export const SETTING_LABELS = Object.freeze({
    hud: 'Show Resonance and Mastery messages',
    toasts: 'Show milestone popups',
    aura: 'Show sword auras and flourishes',
    chime: 'Play the "power ready" chime',
});

export const MILESTONES = Object.freeze({
    first_sword: { title: '§6First Blade', subtitle: 'Your collection begins.' },
    first_epic: { title: '§dEpic Wielder', subtitle: 'You hold your first Epic sword.' },
    first_legendary: { title: '§6Legend Born', subtitle: 'You hold your first Legendary sword.' },
    first_mythic: { title: '§cMythbearer', subtitle: 'You hold your first Mythic sword.' },
    collect_10: { title: '§bCollector', subtitle: '10 different swords held.' },
    collect_20: { title: '§bCurator', subtitle: '20 different swords held.' },
    collect_all: { title: '§6§lArmory Complete', subtitle: 'Every sword in the collection!' },
    first_awaken: { title: '§eAwakened', subtitle: 'You unleashed an Awakened power.' },
    first_master: { title: '§6Sword Master', subtitle: 'A sword reached Mastery 5.' },
});

/** Entities whose deaths never count as kills. */
const NOT_KILLS = new Set(['minecraft:armor_stand', 'minecraft:item', 'minecraft:xp_orb', 'minecraft:arrow', 'minecraft:npc']);

/** Mastery level (1..5) for a kill count. */
export function masteryLevel(kills) {
    let level = 1;
    for (let i = 0; i < MASTERY_KILLS.length; i++) if (kills >= MASTERY_KILLS[i]) level = i + 1;
    return level;
}

/** A segmented bar, e.g. bar(0.6, 10) → green 6 / grey 4. */
export function bar(fraction, segments = 10, on = '§a', off = '§8') {
    const filled = Math.max(0, Math.min(segments, Math.round(fraction * segments)));
    return `${on}${'|'.repeat(filled)}${off}${'|'.repeat(segments - filled)}§r`;
}

export class ProgressionService {
    /**
     * @param {{ swords: any, identifier: any, services: any, clock: () => number, log: any }} deps
     */
    constructor({ swords, identifier, services, clock, log }) {
        this.swords = swords;
        this.identifier = identifier;
        this.services = services;
        this.clock = clock;
        this.log = log;
        /** @type {Map<string, any>} */
        this.cache = new Map();
        /** @type {Map<string, string | undefined>} playerId -> sword id held at last tick */
        this.lastHeld = new Map();
        this.tickCount = 0;
        /** @type {Map<string, { tick: number, count: number }>} */
        this.streaks = new Map();
    }

    // ================================================================ profile

    profile(player) {
        const id = player.id;
        let profile = this.cache.get(id);
        if (profile !== undefined) return profile;
        profile = { v: 1, kills: {}, collected: [], milestones: [], settings: { ...DEFAULT_SETTINGS }, lastSword: undefined };
        try {
            const raw = player.getDynamicProperty(PROFILE_PROPERTY);
            if (typeof raw === 'string' && raw.length > 0) {
                const parsed = JSON.parse(raw);
                profile = {
                    ...profile,
                    ...parsed,
                    kills: { ...(parsed.kills ?? {}) },
                    collected: Array.isArray(parsed.collected) ? parsed.collected : [],
                    milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
                    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
                };
            }
        } catch (error) {
            this.log.debug('profile load failed, starting fresh:', error);
        }
        this.cache.set(id, profile);
        return profile;
    }

    save(player) {
        try {
            player.setDynamicProperty(PROFILE_PROPERTY, JSON.stringify(this.profile(player)));
        } catch (error) {
            this.log.debug('profile save failed:', error);
        }
    }

    setting(player, key) {
        try {
            return this.profile(player).settings[key] !== false;
        } catch {
            return true;
        }
    }

    setSetting(player, key, value) {
        if (!(key in DEFAULT_SETTINGS)) return;
        this.profile(player).settings[key] = value === true;
        this.save(player);
    }

    forget(playerId) {
        this.cache.delete(playerId);
        this.streaks.delete(playerId);
        this.lastHeld.delete(playerId);
    }

    // ================================================================ mastery

    kills(player, swordId) {
        return Number(this.profile(player).kills[swordId]) || 0;
    }

    level(player, swordId) {
        return masteryLevel(this.kills(player, swordId));
    }

    /** Adds kills; returns the new level if it went up, else undefined. */
    addKills(player, sword, amount = 1) {
        const profile = this.profile(player);
        const before = masteryLevel(Number(profile.kills[sword.id]) || 0);
        profile.kills[sword.id] = (Number(profile.kills[sword.id]) || 0) + amount;
        const after = masteryLevel(profile.kills[sword.id]);
        this.save(player);
        if (after > before) {
            this.celebrateLevel(player, sword, after);
            return after;
        }
        return undefined;
    }

    setLevel(player, sword, level) {
        const clamped = Math.max(1, Math.min(MAX_MASTERY, Math.floor(level)));
        this.profile(player).kills[sword.id] = MASTERY_KILLS[clamped - 1];
        this.save(player);
        this.celebrateLevel(player, sword, clamped);
    }

    celebrateLevel(player, sword, level) {
        const color = rarityOf(sword.rarity)?.colorCode ?? '§f';
        const max = level >= MAX_MASTERY;
        this.services.sounds.playFor(player, max ? 'mastery_max' : 'mastery_up');
        if (this.setting(player, 'toasts')) {
            this.title(player, `§6Mastery ${level}`, `${color}${sword.name}§r  §7+${Math.round((level - 1) * MASTERY_STEP * 100)}% power, -${Math.round((level - 1) * MASTERY_STEP * 100)}% cooldowns`);
        }
        if (this.setting(player, 'aura')) this.spiral(player, sword, max ? 30 : 18);
        if (max) this.milestone(player, 'first_master');
        this.refreshLore(player);
    }

    // ================================================================ awakening

    resonance(player) {
        return Number(this.services.state.get(player.id, 'life:resonance', 0)) || 0;
    }

    addResonance(player, amount) {
        const before = this.resonance(player);
        if (before >= RESONANCE_MAX) return before;
        const after = Math.min(RESONANCE_MAX, before + amount);
        this.services.state.set(player.id, 'life:resonance', after);
        if (after >= RESONANCE_MAX) {
            this.services.sounds.playFor(player, 'awaken_ready');
            if (this.setting(player, 'hud')) this.services.feedback.actionBar(player, '§6§l* RESONANCE FULL *§r §eyour next power is Awakened§r');
        } else if (Math.floor(after / 25) > Math.floor(before / 25) && this.setting(player, 'hud')) {
            this.services.feedback.actionBar(player, `§eResonance ${bar(after / RESONANCE_MAX, 20, '§e')} §f${after}%§r`);
        }
        return after;
    }

    fillResonance(player) {
        this.services.state.set(player.id, 'life:resonance', RESONANCE_MAX - 1);
        this.addResonance(player, 1);
    }

    // ================================================================ executor hooks

    modifiersFor(player, sword, binding, activation) {
        const level = this.level(player, sword.id);
        let powerScale = 1 + MASTERY_STEP * (level - 1);
        let cooldownScale = 1 - MASTERY_STEP * (level - 1);
        let awakened = false;
        if ((activation === 'use' || activation === 'sneak_use') && this.resonance(player) >= RESONANCE_MAX) {
            awakened = true;
            powerScale *= AWAKEN_POWER;
            cooldownScale = 0;
        }
        return { powerScale, cooldownScale, awakened, level };
    }

    afterInvoke(player, sword, binding, activation, ctx, result, mods) {
        if (activation === 'attack' || activation === 'sneak_attack') {
            this.addResonance(player, RESONANCE_GAIN.hit);
            return;
        }
        if (mods?.awakened) {
            this.services.state.set(player.id, 'life:resonance', 0);
            this.services.sounds.playFor(player, 'awaken_release');
            this.awakenBurst(player, sword, binding);
            if (this.setting(player, 'hud')) {
                this.services.feedback.actionBar(player, `§6§l* AWAKENED *§r §b${binding.label ?? 'Power'}§r §7${result.message ?? ''}§r`);
            }
            this.milestone(player, 'first_awaken');
            return;
        }
        this.addResonance(player, RESONANCE_GAIN.cast);
    }

    // ================================================================ world events

    subscribe() {
        try {
            world.afterEvents.entityDie.subscribe((event) => {
                try {
                    this.onDeath(event);
                } catch (error) {
                    this.log.debug('progression.onDeath failed:', error);
                }
            });
        } catch (error) {
            this.log.warn('Progression: entityDie subscription failed:', error);
        }
        try {
            world.afterEvents.playerLeave.subscribe(({ playerId }) => this.forget(playerId));
        } catch {
            // Non-fatal: the cache is only an optimisation.
        }
    }

    /** Runs the per-player tick work. Call from a `runInterval` every 5 ticks. */
    tick() {
        this.tickCount++;
        for (const player of world.getAllPlayers()) {
            try {
                this.tickPlayer(player);
            } catch (error) {
                this.log.debug('progression.tickPlayer failed:', error);
            }
        }
    }

    tickPlayer(player) {
        const held = this.identifier.heldSword(player);
        const now = held?.sword.id;
        const before = this.lastHeld.get(player.id);
        if (now !== before) {
            this.lastHeld.set(player.id, now);
            if (held !== undefined) this.onEquip(player, held.sword);
        }
        if (held === undefined || !this.setting(player, 'aura')) return;

        const feet = safeLocation(player);
        if (feet === undefined) return;
        const look = lookOf(held.sword);
        if (this.resonance(player) >= RESONANCE_MAX) {
            // Awakened-ready aura: a slow golden halo.
            this.services.particles.ring(player.dimension, { id: 'minecraft:totem_particle' }, { x: feet.x, y: feet.y + 0.1, z: feet.z }, 0.9, 6, this.tickCount * 0.5);
            if (this.tickCount % 2 === 0) this.services.particles.emit(player.dimension, { id: look.accent }, { x: feet.x, y: feet.y + 2.1, z: feet.z });
            return;
        }
        const master = this.level(player, held.sword.id) >= MAX_MASTERY;
        const mythic = held.sword.rarity === 'mythic';
        if ((master || mythic) && this.tickCount % 3 === 0) {
            const a = this.tickCount * 0.6;
            this.services.particles.emit(player.dimension, { id: look.trail }, { x: feet.x + Math.cos(a) * 0.6, y: feet.y + 1 + Math.sin(a * 0.5) * 0.3, z: feet.z + Math.sin(a) * 0.6 });
        }
    }

    onEquip(player, sword) {
        const profile = this.profile(player);
        profile.lastSword = sword.id;
        let changed = true;
        if (!profile.collected.includes(sword.id)) {
            profile.collected.push(sword.id);
            changed = true;
            const n = profile.collected.length;
            this.milestone(player, 'first_sword');
            if (sword.rarity === 'epic') this.milestone(player, 'first_epic');
            if (sword.rarity === 'legendary') this.milestone(player, 'first_legendary');
            if (sword.rarity === 'mythic') this.milestone(player, 'first_mythic');
            if (n >= 10) this.milestone(player, 'collect_10');
            if (n >= 20) this.milestone(player, 'collect_20');
            if (n >= this.swords.shipped().length) this.milestone(player, 'collect_all');
        }
        if (changed) this.save(player);
        this.refreshLore(player);
        this.warnIfWorn(player, sword);

        if (!this.setting(player, 'aura')) return;
        const order = rarityOf(sword.rarity)?.order ?? 0;
        this.services.sounds.playFor(player, order >= 5 ? 'equip_mythic' : 'equip_draw');
        const feet = safeLocation(player);
        if (feet === undefined) return;
        const look = lookOf(sword);
        const dim = player.dimension;
        // Equip flourish: a ring of the sword's colour rising up the wielder.
        this.services.fx.animate(order >= 4 ? 8 : 5, (_f, t) => {
            this.services.particles.ring(dim, { id: look.accent }, { x: feet.x, y: feet.y + t * 2, z: feet.z }, 0.8 - t * 0.3, 8, t * 4);
        });
    }

    onDeath(event) {
        const dead = event.deadEntity;
        const killer = event.damageSource?.damagingEntity;
        if (killer?.typeId !== 'minecraft:player') return;
        let deadType;
        let at;
        try {
            deadType = dead.typeId;
            at = { ...dead.location };
        } catch {
            return;
        }
        if (NOT_KILLS.has(deadType)) return;
        const player = /** @type {any} */ (killer);

        // Boss shards drop for any player kill, whatever the weapon.
        const shards = BOSS_SHARDS[deadType];
        if (shards !== undefined) {
            this.drop(player.dimension, ITEM_IDS.shard, shards, at);
            this.services.sounds.playAt(player.dimension, 'shard_drop', at);
            this.services.particles.emit(player.dimension, { id: 'minecraft:totem_particle', count: 30, spread: 1.5 }, { x: at.x, y: at.y + 1, z: at.z });
            this.services.feedback.actionBar(player, `§c${shards} Mythic Shard${shards > 1 ? 's' : ''} dropped!§r`);
        }

        const held = this.identifier.heldSword(player);
        if (held === undefined) return;
        const sword = held.sword;
        if (this.addKills(player, sword, 1) === undefined) this.refreshLore(player);
        this.addResonance(player, RESONANCE_GAIN.kill);
        this.streak(player);

        if (Math.random() < ESSENCE_CHANCE) {
            this.drop(player.dimension, ITEM_IDS.essence, 1, at);
            this.services.sounds.playAt(player.dimension, 'essence_drop', at);
        }
        if (this.setting(player, 'aura')) {
            const look = lookOf(sword);
            const chest = { x: at.x, y: at.y + 0.8, z: at.z };
            this.services.particles.emit(player.dimension, { id: look.target, count: 6, spread: 0.5 }, chest);
            this.services.fx.animate(5, (_f, t) => {
                this.services.particles.ring(player.dimension, { id: look.accent }, chest, 0.3 + t * 1.2, 10, t * 2);
            });
            this.services.sounds.playAt(player.dimension, 'kill_flourish', at);
        }
    }

    // ================================================================ streaks

    /** Kills within `STREAK_TICKS` of each other chain into a streak. */
    streak(player) {
        const now = this.clock();
        const last = this.streaks.get(player.id);
        const count = last !== undefined && now - last.tick <= STREAK_TICKS ? last.count + 1 : 1;
        this.streaks.set(player.id, { tick: now, count });
        const callout = STREAK_CALLOUTS[count];
        if (callout === undefined) return;
        this.addResonance(player, callout.resonance);
        this.services.sounds.playFor(player, callout.sound);
        if (this.setting(player, 'hud')) this.services.feedback.actionBar(player, `${callout.text} §7+${callout.resonance} Resonance§r`);
    }

    // ================================================================ lore

    loreFor(player, sword) {
        const tier = rarityOf(sword.rarity);
        const kills = this.kills(player, sword.id);
        const level = masteryLevel(kills);
        const actives = sword.abilities.filter((b) => b.activation === 'use').length;
        const passive = sword.abilities.find((b) => b.activation === 'attack');
        const lines = [
            `${tier?.colorCode ?? '§f'}${tier?.label ?? sword.rarity} Sword§r`,
            `§7Damage §c${sword.item.attackDamage + 1}§7 · §e${actives} powers§r`,
        ];
        if (passive !== undefined) lines.push(`§7Passive: §b${passive.label ?? 'Passive'}§r`);
        if (level >= MAX_MASTERY) {
            lines.push(`§6Mastery 5/5 - MASTER§r §7(${kills} kills)§r`);
        } else {
            lines.push(`§6Mastery ${level}/5§r ${bar((kills - MASTERY_KILLS[level - 1]) / (MASTERY_KILLS[level] - MASTERY_KILLS[level - 1]), 10, '§6')} §7${kills}/${MASTERY_KILLS[level]}§r`);
        }
        return lines;
    }

    refreshLore(player) {
        try {
            const inventory = player.getComponent('minecraft:inventory');
            const container = inventory?.container;
            const slot = player.selectedSlotIndex;
            if (container === undefined || !Number.isInteger(slot)) return;
            const stack = container.getItem(slot);
            if (stack === undefined) return;
            const sword = this.swords.get(stack.typeId);
            if (sword === undefined) return;
            const lines = this.loreFor(player, sword);
            if (JSON.stringify(stack.getLore()) === JSON.stringify(lines)) return;
            stack.setLore(lines);
            container.setItem(slot, stack);
        } catch (error) {
            this.log.debug('refreshLore failed:', error);
        }
    }

    /** A nudge toward the Whetstone when the sword just drawn is nearly broken. */
    warnIfWorn(player, sword) {
        try {
            const stack = player.getComponent('minecraft:inventory')?.container?.getItem(player.selectedSlotIndex);
            const durability = stack?.getComponent('minecraft:durability');
            if (durability === undefined || durability.maxDurability <= 0) return;
            const left = 1 - durability.damage / durability.maxDurability;
            if (left > 0.1) return;
            this.services.sounds.playFor(player, { id: 'random.break', volume: 0.4, pitch: 1.6 });
            this.services.feedback.actionBar(player, `§c${sword.name} is nearly broken (${Math.round(left * 100)}%)! §7Repair it or use a Whetstone.§r`);
        } catch {
            // Warning only.
        }
    }

    // ================================================================ milestones

    milestone(player, id) {
        const profile = this.profile(player);
        if (profile.milestones.includes(id)) return false;
        const def = MILESTONES[id];
        if (def === undefined) return false;
        profile.milestones.push(id);
        this.save(player);
        if (this.setting(player, 'toasts')) {
            this.title(player, def.title, `§7${def.subtitle}`);
            this.services.sounds.playFor(player, 'milestone');
            const feet = safeLocation(player);
            if (feet !== undefined) {
                this.services.particles.emit(player.dimension, { id: 'minecraft:totem_particle', count: 24, spread: 1.2 }, { x: feet.x, y: feet.y + 1.2, z: feet.z });
            }
        }
        try {
            player.sendMessage(`§6[Custom Swords]§r Milestone: ${def.title}§r §7- ${def.subtitle}`);
        } catch {
            // Message is a bonus.
        }
        return true;
    }

    // ================================================================ consumables

    registerConsumables(registry) {
        registry.registerCustomComponent(CONSUMABLE_COMPONENT_ID, {
            onUse: (event) => {
                const player = event.source;
                if (player?.typeId !== 'minecraft:player') return;
                try {
                    this.useItem(player, event.itemStack?.typeId);
                } catch (error) {
                    this.log.debug('consumable failed:', error);
                }
            },
        });
    }

    useItem(player, typeId) {
        switch (typeId) {
            case ITEM_IDS.crystal:
                if (this.resonance(player) >= RESONANCE_MAX) return this.services.feedback.actionBar(player, '§7Resonance is already full.');
                this.fillResonance(player);
                this.services.sounds.playFor(player, 'crystal_use');
                this.consumeHeld(player);
                return;
            case ITEM_IDS.tome: {
                const sword = this.swords.get(this.profile(player).lastSword ?? '');
                if (sword === undefined) return this.services.feedback.actionBar(player, '§7Hold a custom sword first, then read the tome.');
                const level = this.level(player, sword.id);
                if (level >= MAX_MASTERY) return this.services.feedback.actionBar(player, `§7${sword.name} is already Mastery 5.`);
                this.services.sounds.playFor(player, 'tome_read');
                this.setLevel(player, sword, level + 1);
                this.consumeHeld(player);
                return;
            }
            case ITEM_IDS.crate:
                this.openCrate(player);
                return;
            case ITEM_IDS.whetstone:
                this.whet(player);
                return;
            default:
        }
    }

    openCrate(player) {
        const sword = this.rollCrate();
        if (sword === undefined) return;
        this.consumeHeld(player);
        this.services.sounds.playFor(player, 'crate_open');
        const feet = safeLocation(player);
        const dim = player.dimension;
        const look = lookOf(sword);
        if (feet !== undefined) {
            this.services.fx.animate(16, (_f, t) => {
                this.services.particles.ring(dim, { id: look.accent }, { x: feet.x, y: feet.y + 0.2 + t * 1.8, z: feet.z }, 1.2 - t * 0.8, 10, t * 8);
            });
        }
        this.services.fx.later(() => {
            if (!player.isValid) return;
            this.give(player, sword.id);
            const tier = rarityOf(sword.rarity);
            this.services.sounds.playFor(player, (tier?.order ?? 0) >= 4 ? 'milestone' : 'crate_reveal');
            this.title(player, `${tier?.colorCode ?? ''}${sword.name}`, `§7${tier?.label ?? ''} sword from the crate!`);
            const at = safeLocation(player);
            if (at !== undefined) this.services.particles.emit(dim, { id: 'minecraft:totem_particle', count: 20, spread: 1 }, { x: at.x, y: at.y + 1.5, z: at.z });
        }, 18);
    }

    rollCrate(rng = Math.random) {
        const shipped = this.swords.shipped();
        const total = Object.values(CRATE_WEIGHTS).reduce((a, b) => a + b, 0);
        let roll = rng() * total;
        let rarity = 'uncommon';
        for (const [tier, weight] of Object.entries(CRATE_WEIGHTS)) {
            if (roll < weight) {
                rarity = tier;
                break;
            }
            roll -= weight;
        }
        const pool = shipped.filter((s) => s.rarity === rarity);
        const from = pool.length > 0 ? pool : shipped;
        return from[Math.min(from.length - 1, Math.floor(rng() * from.length))];
    }

    whet(player) {
        const container = player.getComponent('minecraft:inventory')?.container;
        if (container === undefined) return;
        let best;
        for (let slot = 0; slot < 9; slot++) {
            const stack = container.getItem(slot);
            if (stack === undefined || this.swords.get(stack.typeId) === undefined) continue;
            const durability = stack.getComponent('minecraft:durability');
            if (durability === undefined || durability.damage <= 0) continue;
            if (best === undefined || durability.damage > best.damage) best = { slot, stack, durability, damage: durability.damage };
        }
        if (best === undefined) return this.services.feedback.actionBar(player, '§7No worn custom sword in your hotbar.');
        const repair = Math.ceil(best.durability.maxDurability * 0.25);
        best.durability.damage = Math.max(0, best.damage - repair);
        container.setItem(best.slot, best.stack);
        this.consumeHeld(player);
        this.services.sounds.playFor(player, { id: 'random.anvil_use', volume: 0.6, pitch: 1.4 });
        const sword = this.swords.get(best.stack.typeId);
        this.services.feedback.actionBar(player, `§a${sword?.name ?? 'Sword'} sharpened (+${repair} durability)§r`);
    }

    // ================================================================ helpers

    give(player, typeId, amount = 1) {
        try {
            const stack = new ItemStack(typeId, amount);
            const leftover = player.getComponent('minecraft:inventory')?.container?.addItem(stack);
            if (leftover !== undefined) player.dimension.spawnItem(leftover, player.location);
            return true;
        } catch (error) {
            this.log.debug(`give ${typeId} failed:`, error);
            return false;
        }
    }

    drop(dimension, typeId, amount, at) {
        try {
            dimension.spawnItem(new ItemStack(typeId, amount), { x: at.x, y: at.y + 0.5, z: at.z });
        } catch (error) {
            this.log.debug(`drop ${typeId} failed:`, error);
        }
    }

    consumeHeld(player) {
        try {
            const container = player.getComponent('minecraft:inventory')?.container;
            const slot = player.selectedSlotIndex;
            const stack = container?.getItem(slot);
            if (stack === undefined) return;
            if (stack.amount <= 1) container.setItem(slot, undefined);
            else {
                stack.amount -= 1;
                container.setItem(slot, stack);
            }
        } catch (error) {
            this.log.debug('consumeHeld failed:', error);
        }
    }

    title(player, title, subtitle) {
        try {
            player.onScreenDisplay.setTitle(title, { subtitle, fadeInDuration: 8, stayDuration: 50, fadeOutDuration: 14 });
        } catch {
            // Titles are decoration.
        }
    }

    spiral(player, sword, frames) {
        const feet = safeLocation(player);
        if (feet === undefined) return;
        const look = lookOf(sword);
        const dim = player.dimension;
        this.services.fx.animate(Math.min(frames, 20), (_f, t) => {
            for (let k = 0; k < 3; k++) {
                const a = t * Math.PI * 6 + (k * Math.PI * 2) / 3;
                this.services.particles.emit(dim, { id: k === 0 ? 'minecraft:totem_particle' : look.accent }, { x: feet.x + Math.cos(a) * 0.9, y: feet.y + t * 2.4, z: feet.z + Math.sin(a) * 0.9 });
            }
        });
    }

    awakenBurst(player, sword, binding) {
        if (!this.setting(player, 'aura')) return;
        const feet = safeLocation(player);
        if (feet === undefined) return;
        const look = getProfile(binding.visual ?? '') ?? lookOf(sword);
        const dim = player.dimension;
        this.services.particles.emit(dim, { id: 'minecraft:totem_particle', count: 30, spread: 1.4 }, { x: feet.x, y: feet.y + 1.2, z: feet.z });
        this.services.fx.animate(8, (_f, t) => {
            this.services.particles.ring(dim, { id: look.accent ?? 'minecraft:endrod' }, { x: feet.x, y: feet.y + 0.2, z: feet.z }, 0.5 + t * 4, 20, t * 3);
            this.services.particles.ring(dim, { id: 'minecraft:endrod' }, { x: feet.x, y: feet.y + 2.4 - t * 2, z: feet.z }, 1.2, 10, -t * 3);
        });
    }

    // ================================================================ admin

    /** Handles admin script events. Returns lines to reply, or undefined if not ours. */
    command(command, player, message) {
        if (player === undefined) return undefined;
        const held = this.identifier.heldSword(player)?.sword;
        switch (command) {
            case 'give_all':
                for (const s of this.swords.shipped()) this.give(player, s.id);
                return [`§aGave all ${this.swords.shipped().length} swords.`];
            case 'give_items':
                for (const id of Object.values(ITEM_IDS)) this.give(player, id, id === ITEM_IDS.essence ? 32 : 4);
                return ['§aGave a stack of every v3 item.'];
            case 'mastery': {
                if (held === undefined) return ['§cHold a custom sword.'];
                const level = Number(message.trim()) || MAX_MASTERY;
                this.setLevel(player, held, level);
                return [`§a${held.name} set to Mastery ${Math.max(1, Math.min(MAX_MASTERY, level))}.`];
            }
            case 'awaken':
                this.fillResonance(player);
                return ['§aResonance filled.'];
            case 'crate':
                this.openCrate(player);
                return [];
            case 'reset_progress':
                this.cache.set(player.id, { v: 1, kills: {}, collected: [], milestones: [], settings: { ...DEFAULT_SETTINGS }, lastSword: undefined });
                this.save(player);
                this.lastHeld.delete(player.id);
                return ['§eYour Custom Swords progress was reset.'];
            case 'stats': {
                const p = this.profile(player);
                const lines = [`§6Collection ${p.collected.length}/${this.swords.shipped().length}§r · §eMilestones ${p.milestones.length}/${Object.keys(MILESTONES).length}§r · Resonance ${this.resonance(player)}%`];
                for (const [id, kills] of Object.entries(p.kills)) lines.push(`  ${this.swords.get(id)?.name ?? id}: Mastery ${masteryLevel(kills)} (${kills} kills)`);
                return lines;
            }
            default:
                return undefined;
        }
    }
}

export const ADMIN_COMMANDS = Object.freeze(['give_all', 'give_items', 'mastery [level]', 'awaken', 'crate', 'stats', 'reset_progress']);

function safeLocation(entity) {
    try {
        const { x, y, z } = entity.location;
        return Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) ? { x, y, z } : undefined;
    } catch {
        return undefined;
    }
}

const NEUTRAL_LOOK = { caster: 'minecraft:critical_hit_emitter', target: 'minecraft:evoker_spell', trail: 'minecraft:endrod', accent: 'minecraft:evoker_spell' };

/** The visual profile of a sword: the one its first power uses. */
function lookOf(sword) {
    const first = sword.abilities.find((b) => b.visual !== undefined);
    return getProfile(first?.visual ?? '') ?? NEUTRAL_LOOK;
}

