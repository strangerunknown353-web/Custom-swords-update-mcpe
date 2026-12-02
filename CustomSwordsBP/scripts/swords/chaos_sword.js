/**
 * Chaos Sword — v3.0.0. Mythic. Nothing is certain.
 *
 * Chaos Roll casts a random power from any other sword in the collection.
 * Every other power is a familiar one gone wild: its effects drawn at random
 * from a pool, its numbers rolled within a range, or its knockback flung in a
 * random direction. Discord applies a random affliction on every hit.
 *
 * Balance: Mythic, 10 effective melee. The variance is the cost: Chaos never
 * does the *best* thing on demand, only something strong.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
const WITHER = { effect: 'wither', durationTicks: 80 };
const POISON = { effect: 'poison', durationTicks: 80, amplifier: 1 };
const SLOW = { effect: 'slowness', durationTicks: 80, amplifier: 2 };
const WEAK = { effect: 'weakness', durationTicks: 100, amplifier: 1 };
const NAUSEA = { effect: 'nausea', durationTicks: 100 };
const BLIND = { effect: 'blindness', durationTicks: 60 };
const LEVITATE = { effect: 'levitation', durationTicks: 30 };
const DARK = { effect: 'darkness', durationTicks: 80 };

export const chaosSword = {
    id: 'custom_swords:chaos_sword',
    name: 'Chaos Sword',
    rarity: 'mythic',
    description: 'No two swings agree on what it is.',

    item: {
        attackDamage: 9,
        durability: 2000,
        swingDuration: 0.28,
        enchantValue: 22,
        repairItems: ['minecraft:crying_obsidian'],
        glint: true,
    },

    recipe: {
        pattern: [' S ', 'OCO', ' E '],
        key: { S: 'custom_swords:mythic_shard', O: 'minecraft:crying_obsidian', C: 'custom_swords:ancient_core', E: 'minecraft:echo_shard' },
        unlockedBy: 'custom_swords:mythic_shard',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'chaos',
            label: 'Chaos Roll',
            summary: 'Casts a random power from any other sword in the collection',
            abilityId: 'custom_swords:chaos',
            cooldownTicks: 160,
            hudCategory: 'custom_swords_chaos',
            targeting: { type: 'self' },
            params: { mode: 'roll' },
        },
        {
            activation: 'use',
            visual: 'chaos',
            label: 'Entropy Rift',
            summary: 'A rift up to 12 blocks away pulls enemies in · 2 random afflictions',
            abilityId: 'custom_swords:chaos',
            cooldownTicks: 200,
            hudCategory: 'custom_swords_chaos',
            targeting: { type: 'point', range: 12 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 1.2, vertical: 0.2, pull: true },
            effects: [WITHER, POISON, SLOW, WEAK, NAUSEA, BLIND],
            params: {
                mode: 'wild',
                inner: 'custom_swords:rift',
                pick: 2,
                innerParams: { nearDamage: 4, reachBonus: 4, radius: 3.5, maxTargets: 6, cause: 'magic', ringPoints: 18, tetherPoints: 8 },
            },
        },
        {
            activation: 'use',
            visual: 'chaos',
            label: 'Wild Beam',
            summary: 'A beam of random power (5-10 dmg) with a random affliction',
            abilityId: 'custom_swords:chaos',
            cooldownTicks: 160,
            hudCategory: 'custom_swords_chaos',
            targeting: { type: 'ray', range: 18 },
            allowedTargets: ['mob', 'player'],
            effects: [WITHER, POISON, SLOW, BLIND, LEVITATE],
            params: {
                mode: 'wild',
                inner: 'custom_swords:beam',
                pick: 1,
                innerParams: { pierceFalloff: 0.8, maxPierce: 4, cause: 'magic', linePoints: 18 },
                randomParams: { damage: [5, 10], igniteSeconds: [0, 4] },
            },
        },
        {
            activation: 'use',
            visual: 'chaos',
            label: 'Fracture',
            summary: 'Blink a random 4-10 blocks · random arrival damage (2-7)',
            abilityId: 'custom_swords:chaos',
            cooldownTicks: 120,
            hudCategory: 'custom_swords_chaos',
            targeting: { type: 'self' },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.5, vertical: 0.3, mode: 'away' },
            params: {
                mode: 'wild',
                inner: 'custom_swords:blink',
                pick: 0,
                innerParams: { minDistance: 2, maxDrop: 4, allowLiquid: false, arrivalRadius: 3, arrivalMaxTargets: 4, cause: 'magic', trailPoints: 12, markKey: 'fracture' },
                randomParams: { distance: [4, 10], arrivalDamage: [2, 7] },
            },
        },
        {
            activation: 'use',
            visual: 'chaos',
            label: 'Unstable Nova',
            summary: 'A blast of random strength (3-8 dmg) with 2 random afflictions',
            abilityId: 'custom_swords:chaos',
            cooldownTicks: 220,
            hudCategory: 'custom_swords_chaos',
            targeting: { type: 'area', range: 6, maxTargets: 10 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.6, vertical: 0.3, mode: 'away' },
            effects: [WITHER, SLOW, WEAK, NAUSEA, LEVITATE, DARK],
            params: {
                mode: 'wild',
                inner: 'custom_swords:nova',
                pick: 2,
                innerParams: { cause: 'magic', edgeDurationFactor: 0.5, shatterEffect: 'slowness', shatterBonus: 3, ringPoints: 22, verb: 'unravelled' },
                randomParams: { damage: [3, 8] },
            },
        },
        {
            activation: 'use',
            visual: 'chaos',
            label: 'Pandemonium',
            summary: 'Hurls every nearby enemy in a random direction · random affliction',
            abilityId: 'custom_swords:chaos',
            cooldownTicks: 200,
            hudCategory: 'custom_swords_chaos',
            targeting: { type: 'area', range: 7, maxTargets: 10 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 2, vertical: 0.6 },
            effects: [LEVITATE, NAUSEA, SLOW],
            params: {
                mode: 'wild',
                inner: 'custom_swords:repulse',
                pick: 1,
                randomKnockback: true,
                innerParams: { damage: 3, cause: 'magic', trailPoints: 4 },
            },
        },
        {
            activation: 'use',
            visual: 'chaos',
            label: 'Coinflip Ward',
            summary: 'Heal 2 and gain 2 random blessings (Strength, Speed, Resistance, Regeneration...)',
            abilityId: 'custom_swords:chaos',
            cooldownTicks: 500,
            hudCategory: 'custom_swords_chaos',
            targeting: { type: 'self' },
            effects: [
                { effect: 'strength', durationTicks: 160, amplifier: 1 },
                { effect: 'speed', durationTicks: 160, amplifier: 1 },
                { effect: 'resistance', durationTicks: 160, amplifier: 1 },
                { effect: 'regeneration', durationTicks: 100, amplifier: 1 },
                { effect: 'absorption', durationTicks: 200, amplifier: 2 },
                { effect: 'jump_boost', durationTicks: 160, amplifier: 1 },
            ],
            params: { mode: 'wild', inner: 'custom_swords:bolster', pick: 2, innerParams: { heal: 2, extinguish: true } },
        },
        {
            activation: 'attack',
            visual: 'chaos',
            label: 'Discord',
            summary: 'Every hit applies a random affliction',
            abilityId: 'custom_swords:discord',
            cooldownTicks: 6,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            effects: [
                { effect: 'slowness', durationTicks: 40, amplifier: 1 },
                { effect: 'weakness', durationTicks: 40 },
                { effect: 'poison', durationTicks: 40 },
                { effect: 'wither', durationTicks: 40 },
                { effect: 'blindness', durationTicks: 30 },
                { effect: 'nausea', durationTicks: 60 },
                { effect: 'levitation', durationTicks: 15 },
                { effect: 'mining_fatigue', durationTicks: 40 },
            ],
            params: { damage: 1, cause: 'magic' },
        },
    ],
};
