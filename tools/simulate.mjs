// Runs every 'use' and 'attack' binding of the chosen swords against a fake
// world of zombies, draining scheduled callbacks, and reports damage dealt and
// any errors. A smoke test for ability logic, not a substitute for in-game play.
//   node --import ./tools/stub-loader.mjs tools/simulate.mjs [sword_suffix ...]
import { createFramework } from '../CustomSwordsBP/scripts/core/bootstrap.js';
import { SWORDS } from '../CustomSwordsBP/scripts/swords/index.js';
import { log } from '../CustomSwordsBP/scripts/core/log.js';

const errors = [];
for (const level of ['error', 'warn']) {
    const original = log[level];
    log[level] = (...args) => {
        errors.push(args.map(String).join(' '));
        original?.(...args);
    };
}

function makeEntity(id, typeId, location, extra = {}) {
    const effects = new Map();
    const e = {
        id, typeId, location: { ...location }, isValid: true, dimension: undefined,
        health: extra.health ?? 20, maxHealth: extra.health ?? 20, damageTaken: 0, armor: extra.armor ?? 0,
        getComponent(name) {
            if (name === 'minecraft:health') {
                return {
                    get currentValue() { return e.health; }, get effectiveMax() { return e.maxHealth; },
                    setCurrentValue(v) { e.health = v; }, resetToMaxValue() { e.health = e.maxHealth; },
                };
            }
            if (name === 'minecraft:type_family') return { getTypeFamilies: () => extra.families ?? ['zombie', 'undead', 'monster', 'mob'], hasTypeFamily: (f) => (extra.families ?? ['zombie', 'undead', 'monster', 'mob']).includes(f) };
            if (name === 'minecraft:equippable') {
                let n = e.armor;
                return { getEquipment: (slot) => (['Head', 'Chest', 'Legs', 'Feet'].indexOf(slot) < n ? { typeId: 'minecraft:iron_helmet' } : undefined) };
            }
            return undefined;
        },
        applyDamage(amount) { if (!e.isValid || e.health <= 0) return false; e.damageTaken += amount; e.health -= amount; if (e.health <= 0) { e.health = 0; } return true; },
        applyKnockback() {}, applyImpulse() {}, clearVelocity() {},
        addEffect(type, duration, opts) { effects.set(typeof type === 'string' ? type : type.id, { duration, amplifier: opts?.amplifier ?? 0 }); return true; },
        getEffect(type) { const v = effects.get(type); return v && { ...v, typeId: type }; },
        getEffects() { return [...effects.entries()].map(([typeId, v]) => ({ typeId, ...v })); },
        removeEffect(type) { return effects.delete(type); },
        setOnFire() { return true; }, extinguishFire() { return true; },
        getHeadLocation() { return { x: e.location.x, y: e.location.y + 1.62, z: e.location.z }; },
        getViewDirection() { return { x: 0, y: 0, z: 1 }; },
        getVelocity() { return { x: 0, y: 0, z: 0 }; },
        teleport(loc) { e.location = { ...loc }; }, tryTeleport(loc) { e.location = { ...loc }; return true; },
        matches() { return true; }, hasTag() { return false; }, getTags() { return []; },
        isOnGround: true, isInWater: false, isSneaking: false, isSprinting: false, isFalling: false,
        get isGliding() { return false; },
        effects,
        ...extra.props,
    };
    return e;
}

function makeWorld() {
    const player = makeEntity('P1', 'minecraft:player', { x: 0, y: 64, z: 0 }, { families: ['player'], props: {
        name: 'Tester', onScreenDisplay: { setActionBar() {}, setTitle() {} }, playSound() {}, sendMessage() {},
        startItemCooldown() {}, getItemCooldown() { return 0; }, getGameMode() { return 'survival'; },
        getDynamicProperty() {}, setDynamicProperty() {}, getComponent: undefined,
    } });
    const base = makeEntity('P1', 'minecraft:player', player.location, { families: ['player'] });
    player.held = undefined;
    player.getComponent = (name) => (name === 'minecraft:equippable'
        ? { getEquipment: (slot) => (slot === 'Mainhand' ? player.held : undefined) }
        : base.getComponent(name));
    player.health = 10;
    const mobs = [];
    const spots = [[0, 3], [1, 5], [-1, 7], [0, 1.5], [2, 2], [0, 9]];
    spots.forEach(([x, z], i) => mobs.push(makeEntity('Z' + i, 'minecraft:zombie', { x, y: 64, z }, { armor: i % 5 })));
    const all = [player, ...mobs];
    const dimension = {
        id: 'minecraft:overworld',
        getEntities(q = {}) {
            return all.filter((e) => {
                if (!e.isValid || e.health <= 0) return false;
                if (q.location && q.maxDistance !== undefined) {
                    const d = Math.hypot(e.location.x - q.location.x, e.location.y - q.location.y, e.location.z - q.location.z);
                    if (d > q.maxDistance) return false;
                }
                if (q.excludeTypes?.includes(e.typeId)) return false;
                if (q.type && q.type !== e.typeId) return false;
                return true;
            });
        },
        getEntitiesFromRay(origin, dir, opts = {}) {
            return all.filter((e) => e !== player && e.isValid && e.health > 0 && Math.abs(e.location.x - origin.x) < 1.2 && e.location.z > origin.z && e.location.z - origin.z <= (opts.maxDistance ?? 10))
                .map((entity) => ({ entity, distance: entity.location.z - origin.z }))
                .sort((a, b) => a.distance - b.distance);
        },
        getBlockFromRay(origin, dir, opts) { return { block: { x: 0, y: 63, z: 6, location: { x: 0, y: 63, z: 6 }, isAir: false, isLiquid: false, typeId: 'minecraft:stone' }, faceLocation: { x: 0.5, y: 1, z: 0.5 } }; },
        getBlock(loc) { return { location: loc, isAir: loc.y >= 64, isLiquid: false, isSolid: loc.y < 64, typeId: loc.y < 64 ? 'minecraft:stone' : 'minecraft:air', permutation: { matches: () => false } }; },
        spawnParticle() {}, playSound() {}, getPlayers: () => [player],
    };
    for (const e of all) e.dimension = dimension;
    return { player, mobs, dimension };
}

function drain() {
    let guard = 0;
    while ((globalThis.__queue?.length ?? 0) > 0 && guard++ < 10000) {
        const batch = globalThis.__queue.splice(0);
        for (const fn of batch) fn();
    }
}

const wanted = process.argv.slice(2);
const swords = SWORDS.filter((s) => wanted.length === 0 || wanted.some((w) => s.id.endsWith(w)));
let failures = 0;
for (const sword of swords) {
    console.log(`\n${sword.name} (${sword.rarity})`);
    for (const binding of sword.abilities) {
        const fw = createFramework({ clock: () => 1000 });
        const { player, mobs } = makeWorld();
        // Bank some charge for charge-spending abilities.
        fw.services.state.addCharge(player.id, 'redstone', 7, 10);
        player.held = { typeId: sword.id, amount: 1, getLore: () => [], hasComponent: () => true, getComponent: () => undefined, getTags: () => [], hasTag: () => false };
        const before = errors.length;
        let result;
        try {
            result = fw.executor.invoke({
                player, sword, binding, activation: binding.activation, itemStack: { typeId: sword.id },
                target: binding.activation === 'attack' ? mobs[0] : undefined,
            });
            drain();
        } catch (error) {
            result = { ok: false, message: 'THREW ' + error.stack };
        }
        const dealt = mobs.reduce((n, m) => n + m.damageTaken, 0);
        const hit = mobs.filter((m) => m.damageTaken > 0).length;
        const fx = mobs.reduce((n, m) => n + m.effects.size, 0);
        const errs = errors.slice(before);
        const bad = errs.length > 0 || String(result?.message ?? '').startsWith('THREW');
        if (bad) failures++;
        console.log(`  ${bad ? '✗' : '✓'} ${(binding.label ?? binding.abilityId).padEnd(16)} ok=${String(result?.ok).padEnd(5)} dmg=${dealt.toFixed(1).padStart(5)} on ${hit} · effects ${fx} · hp ${player.health} · "${result?.message ?? result?.reason ?? ''}"`);
        for (const e of errs) console.log('      ' + e);
    }
}
console.log(failures ? `\n${failures} binding(s) reported errors` : '\nAll bindings ran cleanly.');
process.exit(failures ? 1 : 0);
