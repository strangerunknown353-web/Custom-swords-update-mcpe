// Fake Bedrock world for Node-side ability tests.
export function makeEntity(id, typeId, location, extra = {}) {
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

let worldCount = 0;
export function makeWorld() {
    const pid = 'P' + (++worldCount);
    const player = makeEntity(pid, 'minecraft:player', { x: 0, y: 64, z: 0 }, { families: ['player'], props: {
        name: 'Tester', onScreenDisplay: { setActionBar() {}, setTitle() {} }, playSound() {}, sendMessage() {},
        startItemCooldown() {}, getItemCooldown() { return 0; }, getGameMode() { return 'survival'; },
        getDynamicProperty(k) { return this.props?.[k]; }, setDynamicProperty(k, v) { (this.props ??= {})[k] = v; },
    } });
    const own = player.getComponent;
    const slots = new Array(36).fill(undefined);
    player.selectedSlotIndex = 0;
    player.inventory = slots;
    player.spawned = [];
    const container = {
        size: 36,
        getItem: (i) => slots[i],
        setItem: (i, v) => { slots[i] = v; },
        addItem: (v) => { const i = slots.findIndex((x) => x === undefined); if (i < 0) return v; slots[i] = v; return undefined; },
    };
    player.held = undefined;
    player.getComponent = (name) => {
        if (name === 'minecraft:equippable') return { getEquipment: (slot) => (slot === 'Mainhand' ? (player.held ?? slots[player.selectedSlotIndex]) : undefined) };
        if (name === 'minecraft:inventory') return { container };
        return own(name);
    };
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
        spawnItem(stack, loc) { player.spawned.push(stack); return {}; },
    };
    for (const e of all) e.dimension = dimension;
    return { player, mobs, dimension, all };
}

export function drain() {
    let guard = 0;
    while ((globalThis.__queue?.length ?? 0) > 0 && guard++ < 10000) {
        const batch = globalThis.__queue.splice(0);
        for (const fn of batch) fn();
    }
}

