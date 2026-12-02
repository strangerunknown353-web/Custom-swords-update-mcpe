/**
 * Starfall Sword — v3.0.0. Legendary. The sky is the weapon.
 *
 * Meteor is the hardest-hitting single power in the collection (10 at the
 * centre, burning), balanced by a one-second warning trail anyone can see and
 * dodge. Meteor Shower trades that for five smaller strikes; Constellation,
 * Comet Dash and Supernova fill the gaps. Stardust marks a target with each
 * hit and detonates on the third.
 *
 * Balance: Legendary, 9 effective melee. Needs an Ancient Sword Core.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
export const starfallSword = {
    id: 'custom_swords:starfall_sword',
    name: 'Starfall Sword',
    rarity: 'legendary',
    description: 'Each star on the blade is a promise. The sky keeps it.',

    item: {
        attackDamage: 8,
        durability: 1500,
        swingDuration: 0.34,
        enchantValue: 20,
        repairItems: ['minecraft:glowstone'],
        glint: true,
    },

    recipe: {
        pattern: [' C ', 'GDG', ' E '],
        key: { C: 'custom_swords:ancient_core', G: 'minecraft:glowstone', D: 'minecraft:diamond_block', E: 'minecraft:end_rod' },
        unlockedBy: 'custom_swords:ancient_core',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'star',
            label: 'Meteor',
            summary: 'A meteor falls where you aim (24 blocks) after a 1s warning · 10 dmg · burns',
            abilityId: 'custom_swords:meteor',
            cooldownTicks: 260,
            hudCategory: 'custom_swords_star',
            targeting: { type: 'point', range: 24 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 1, vertical: 0.5, mode: 'away' },
            params: { count: 1, damage: 10, edgeFactor: 0.5, radius: 4, igniteSeconds: 4, warnTicks: 20 },
        },
        {
            activation: 'use',
            visual: 'star',
            label: 'Meteor Shower',
            summary: '5 small meteors rain around the point you aim at · 4 dmg each',
            abilityId: 'custom_swords:meteor',
            cooldownTicks: 360,
            hudCategory: 'custom_swords_star',
            targeting: { type: 'point', range: 20 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.5, vertical: 0.3, mode: 'away' },
            params: { count: 5, scatter: 4, damage: 4, edgeFactor: 0.6, radius: 2.5, igniteSeconds: 2, warnTicks: 14, staggerTicks: 6 },
        },
        {
            activation: 'use',
            visual: 'star',
            label: 'Constellation',
            summary: 'Starlight links up to 5 enemies · 7 dmg',
            abilityId: 'custom_swords:chain',
            cooldownTicks: 200,
            hudCategory: 'custom_swords_star',
            targeting: { type: 'ray', range: 16, maxTargets: 1 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.3, vertical: 0.2 },
            params: { damage: 7, cause: 'magic', maxJumps: 4, jumpRange: 6, jumpFalloff: 0.8, arcPoints: 10 },
        },
        {
            activation: 'use',
            visual: 'star',
            label: 'Comet Dash',
            summary: 'Streak 8 blocks forward · 5 dmg where you land',
            abilityId: 'custom_swords:blink',
            cooldownTicks: 160,
            hudCategory: 'custom_swords_star',
            targeting: { type: 'self' },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.6, vertical: 0.3, mode: 'away' },
            params: { distance: 8, minDistance: 2, maxDrop: 4, allowLiquid: false, arrivalDamage: 5, arrivalRadius: 3, arrivalMaxTargets: 5, cause: 'magic', trailPoints: 14, markKey: 'comet_dash' },
        },
        {
            activation: 'use',
            visual: 'star',
            label: 'Supernova',
            summary: 'A stellar blast around you · 6 dmg · Weakness, Blindness',
            abilityId: 'custom_swords:nova',
            cooldownTicks: 240,
            hudCategory: 'custom_swords_star',
            targeting: { type: 'area', range: 7, maxTargets: 10 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.8, vertical: 0.3, mode: 'away' },
            effects: [
                { effect: 'weakness', durationTicks: 80 },
                { effect: 'blindness', durationTicks: 40 },
            ],
            params: { damage: 6, cause: 'magic', edgeDurationFactor: 0.5, shatterEffect: 'weakness', shatterBonus: 4, ringPoints: 24, verb: 'starstruck' },
        },
        {
            activation: 'use',
            visual: 'star',
            label: 'Astral Shield',
            summary: 'Absorption II, Resistance I and Slow Falling',
            abilityId: 'custom_swords:bolster',
            cooldownTicks: 560,
            hudCategory: 'custom_swords_star',
            targeting: { type: 'self' },
            effects: [
                { effect: 'absorption', durationTicks: 240, amplifier: 1 },
                { effect: 'resistance', durationTicks: 160 },
                { effect: 'slow_falling', durationTicks: 200 },
            ],
            params: { heal: 0, extinguish: false },
        },
        {
            activation: 'attack',
            visual: 'star',
            label: 'Stardust',
            summary: 'Each hit places a star; the 3rd star on a target detonates for 5',
            abilityId: 'custom_swords:stardust',
            cooldownTicks: 6,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            effects: [{ effect: 'slowness', durationTicks: 40 }],
            params: { damage: 1, cause: 'magic', marksToDetonate: 3, detonateDamage: 5, markTicks: 100 },
        },
    ],
};
