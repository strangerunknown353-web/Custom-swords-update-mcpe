/**
 * The guide book's content, as plain data.
 *
 * Built from the sword and ability definitions themselves, so the book can
 * never disagree with the game: change a recipe or a cooldown and the book
 * changes with it. Engine-free — the UI that shows it lives in
 * `systems/guide_ui.js`, and the tests read these pages directly.
 */

import { rarityOf, colorize, compareRarity } from './rarity.js';
import { resolveStats } from './sword_stats.js';
import { swordTexturePath, localNameOf } from './identifiers.js';
import { formatTicks } from '../util/ticks.js';

/** @typedef {import('./types.js').SwordDefinition} SwordDefinition */
/** @typedef {import('./types.js').AbilityBinding} AbilityBinding */

/**
 * @typedef {Object} GuidePage
 * @property {string} title
 * @property {string} body
 */

/** `minecraft:blaze_rod` → `Blaze Rod`. */
export function itemName(identifier) {
    return localNameOf(identifier)
        .split('_')
        .map((word) => (word.length === 0 ? word : word[0].toUpperCase() + word.slice(1)))
        .join(' ');
}

/** @param {readonly SwordDefinition[]} swords */
export function guideOrder(swords) {
    return swords
        .filter((sword) => sword.isTestItem !== true)
        .slice()
        .sort((a, b) => compareRarity(a.rarity, b.rarity) || a.name.localeCompare(b.name));
}

/** @param {SwordDefinition} sword */
export function swordIcon(sword) {
    return swordTexturePath(sword.texture ?? localNameOf(sword.id));
}

/** @returns {GuidePage} */
export function howToPlayPage() {
    return {
        title: 'How to play',
        body: [
            '§lHolding a Custom Sword:§r',
            '',
            '§e• Crouch§r - switch to the next power.',
            '   The bar above your hotbar shows §e[2/5] Power - Ready§r.',
            '   It switches once each time you crouch down.',
            '§e• Use§r (right-click / long-press) - cast the selected power.',
            '§e• Hit§r something - the sword\'s passive triggers.',
            '',
            '§lGood to know§r',
            '• Every power has its own cooldown.',
            '• A chime tells you when your selected power is ready.',
            '• Each sword remembers your last selected power.',
            '• Repair a sword on an anvil with its repair item.',
            '• Powers never hurt players while the world\'s PvP is off.',
            '',
            '§lPowers by rarity§r',
            `${colorize('uncommon', 'Uncommon')} 3   ${colorize('rare', 'Rare')} 4   ${colorize('epic', 'Epic')} 5   ` +
                `${colorize('legendary', 'Legendary')} 6   ${colorize('mythic', 'Mythic')} 7`,
            '(plus one passive on every sword)',
            '',
            '§lGrowing stronger (v3.0)§r',
            '§e• Mastery§r - kills level each sword 1-5.',
            '§e• Resonance§r - when full, your next power is Awakened.',
            '§e• Essence§r - 4% drop from kills; craft Cores, Crates and more.',
            '',
            '§lThis book§r',
            'Craft another from a §eBook + Stick§r (any arrangement).',
        ].join('\n'),
    };
}

/**
 * A 3x3 recipe drawn with letters, plus the key.
 *
 * @param {NonNullable<SwordDefinition['recipe']>} recipe
 * @returns {string[]}
 */
export function recipeLines(recipe) {
    const rows = [...recipe.pattern];
    while (rows.length < 3) rows.push('   ');
    const lines = rows.map((row) => {
        const cells = row.padEnd(3, ' ').split('');
        return '  ' + cells.map((ch) => (ch === ' ' ? '§8[  ]§r' : `§f[§e${ch}§f]§r`)).join(' ');
    });
    lines.push('');
    for (const [ch, item] of Object.entries(recipe.key)) {
        const count = recipe.pattern.join('').split(ch).length - 1;
        lines.push(`  §e${ch}§r = ${itemName(item)}${count > 1 ? ` §7x${count}§r` : ''}`);
    }
    return lines;
}

/**
 * One line describing what a power does, in plain words.
 *
 * @param {AbilityBinding} binding
 * @returns {string}
 */
export function describePower(binding) {
    // v3.0.0: a hand-written one-liner beats the generic description below.
    if (typeof binding.summary === 'string' && binding.summary.length > 0) return binding.summary;
    const t = binding.targeting ?? { type: 'self' };
    const p = binding.params ?? {};
    const id = binding.abilityId;
    const range = t.range === undefined ? '' : ` (${t.range} blocks)`;

    /** @type {string} */
    let shape;
    if (id === 'custom_swords:leap') shape = 'Leap forward where you look';
    else if (id === 'custom_swords:blink') shape = `Dash up to ${p.distance ?? 6} blocks and strike on arrival`;
    else if (t.type === 'self') shape = 'Empowers you';
    else if (t.type === 'cone') shape = `Sweeps in front of you${range}`;
    else if (t.type === 'ray' || t.type === 'single') {
        shape = id === 'custom_swords:beam' ? `Beam through everything you aim at${range}` : `Strikes what you aim at${range}`;
    } else if (t.type === 'point') shape = `Erupts where you look${range}`;
    else shape = binding.knockback?.pull ? `Pulls enemies in${range}` : `Blasts all around you${range}`;

    const damage = p.damage ?? p.nearDamage ?? p.groundDamage ?? p.stillDamage ?? p.arrivalDamage ?? p.nightDamage;
    const parts = [shape];
    if (typeof damage === 'number' && damage > 0) parts.push(`${damage} dmg`);
    if (p.igniteSeconds > 0) parts.push('burns');
    const effects = (binding.effects ?? []).map((e) => itemName(e.effect));
    if (effects.length > 0) parts.push(effects.join(', '));
    if (p.heal > 0) parts.push(`heals ${p.heal}`);
    return parts.join(' · ');
}

/**
 * @param {SwordDefinition} sword
 * @returns {GuidePage}
 */
export function swordPage(sword) {
    const stats = resolveStats(sword);
    const tier = rarityOf(sword.rarity);
    const lines = [
        `${colorize(sword.rarity, tier?.label ?? sword.rarity)}§r`,
        `§o${sword.description}§r`,
        '',
        `Damage §c${stats.meleeDamage}§r   Durability §a${stats.durability}§r`,
    ];
    if (stats.repairItems.length > 0) lines.push(`Repair with: ${stats.repairItems.map(itemName).join(', ')}`);

    if (sword.recipe !== undefined) {
        lines.push('', '§lRecipe§r (crafting table)', ...recipeLines(sword.recipe));
    }

    const actives = sword.abilities.filter((b) => b.activation === 'use');
    lines.push('', `§lPowers§r - crouch to switch, use to cast`);
    actives.forEach((binding, index) => {
        lines.push(
            `§e${index + 1}. ${binding.label ?? itemName(binding.abilityId)}§r §7(${formatTicks(binding.cooldownTicks ?? 0)})§r`,
            `   ${describePower(binding)}`,
        );
    });
    const passive = sword.abilities.find((b) => b.activation === 'attack');
    if (passive !== undefined) {
        lines.push('', `§lPassive§r - on every hit`, `§b${passive.label ?? itemName(passive.abilityId)}§r`);
    }
    return { title: colorize(sword.rarity, sword.name), body: lines.join('\n') };
}

/**
 * @param {readonly SwordDefinition[]} swords
 * @returns {GuidePage}
 */
export function indexPage(swords) {
    const shipped = guideOrder(swords);
    const powers = shipped.reduce((n, s) => n + s.abilities.length, 0);
    return {
        title: 'Custom Swords Guide',
        body:
            `§l${shipped.length} swords, ${powers} powers.§r\n` +
            'Crouch to switch power, use to cast.\n' +
            'Pick a sword to see its recipe and powers.',
    };
}

// ---------------------------------------------------------------- v3.0.0 pages

/** @returns {{ title: string, body: string }} */
export function whatsNewPage(swords) {
    const shipped = guideOrder(swords);
    return {
        title: "What's new in 3.0",
        body: [
            `§l§6Custom Swords 3.0§r - ${shipped.length} swords`,
            '',
            '§l10 new swords§r',
            `${colorize('uncommon', 'Hive')}  ${colorize('rare', 'Sandstorm')}  ${colorize('rare', 'Bone')}  ${colorize('epic', 'Lunar')}  ${colorize('epic', 'Redstone')}`,
            `${colorize('epic', 'Mirror')}  ${colorize('legendary', 'Starfall')}  ${colorize('legendary', 'Rune')}  ${colorize('mythic', 'Phoenix')}  ${colorize('mythic', 'Chaos')}`,
            '',
            '§lNew systems§r',
            '§e• Mastery§r - swords level up from kills (1-5).',
            '§e• Awakening§r - fill Resonance, empower a power.',
            '§e• Collection§r - hold every sword, earn milestones.',
            '§e• Live tooltips§r - rarity, damage and mastery on the sword.',
            '',
            '§lNew items§r',
            'Elemental Essence, Ancient Sword Core, Mythic Shard,',
            'Resonance Crystal, Mastery Tome, Sword Crate, Whetstone.',
            '',
            '§lNew powers§r',
            'Meteors, rune circles, traps, spike lines, crescent waves,',
            'storms that follow you, reflection, rebirth - and Chaos.',
            '',
            '§lBetter everywhere§r',
            '§7Passives now always hit the mob you struck. Remastered',
            '§7textures. Equip, kill and level-up effects. New sounds.',
        ].join('\n'),
    };
}

/** @returns {{ title: string, body: string }} */
export function masteryPage(masteryKills, step, awakenPower) {
    const rows = masteryKills.map((kills, i) => `  §6Level ${i + 1}§r  ${kills} kills  §7+${Math.round(i * step * 100)}% power, -${Math.round(i * step * 100)}% cooldowns§r`);
    return {
        title: 'Mastery & Awakening',
        body: [
            '§l§6Mastery§r',
            'Every sword levels up on its own as you get kills with it.',
            ...rows,
            'Level 5 swords glow with a Master aura.',
            '',
            '§l§eAwakening§r',
            'Landing hits, casting powers and getting kills fills your',
            '§eResonance§r meter. When it is full, a golden halo appears',
            `and your §enext power is Awakened§r: x${awakenPower} power and no cooldown.`,
            'Resonance resets when you die.',
            '',
            '§7Tip: a Resonance Crystal fills the meter instantly.',
        ].join('\n'),
    };
}

/**
 * @param {readonly { name: string, blurb: string, recipe?: { pattern: readonly string[], key: Record<string, string>, count?: number } }[]} items
 */
export function itemsPage(items) {
    const lines = ['§lv3 items and how to get them§r', ''];
    for (const item of items) {
        lines.push(`${item.name}`, `§7${item.blurb}§r`);
        if (item.recipe !== undefined) {
            lines.push(...recipeLines(item.recipe));
            if ((item.recipe.count ?? 1) > 1) lines.push(`  §7makes ${item.recipe.count}§r`);
        }
        lines.push('');
    }
    return { title: 'Items & Materials', body: lines.join('\n') };
}

/**
 * @param {readonly import('./types.js').SwordDefinition[]} swords
 * @param {{ collected: string[], kills: Record<string, number>, milestones: string[] }} profile
 * @param {(kills: number) => number} levelOf
 * @param {Record<string, { title: string }>} milestones
 */
export function collectionPage(swords, profile, levelOf, milestones) {
    const shipped = guideOrder(swords);
    const owned = shipped.filter((s) => profile.collected.includes(s.id)).length;
    const lines = [`§lCollection: ${owned}/${shipped.length}§r`, ''];
    for (const sword of shipped) {
        if (profile.collected.includes(sword.id)) {
            const kills = Number(profile.kills[sword.id]) || 0;
            lines.push(`§a+§r ${colorize(sword.rarity, sword.name)}  §6Mastery ${levelOf(kills)}§7 (${kills} kills)§r`);
        } else {
            lines.push(`§8- ${sword.name} (not yet held)§r`);
        }
    }
    lines.push('', `§lMilestones ${profile.milestones.length}/${Object.keys(milestones).length}§r`);
    for (const [id, m] of Object.entries(milestones)) {
        lines.push(profile.milestones.includes(id) ? `§a+§r ${m.title}§r` : `§8- ${m.title.replace(/§./g, '')}§r`);
    }
    return { title: 'My Collection', body: lines.join('\n') };
}
