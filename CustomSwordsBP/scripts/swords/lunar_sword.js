/**
 * Lunar Sword — v3.0.0. Epic. The night sword.
 *
 * Two of its powers care what time it is: Crescent Wave deals +25% at night,
 * and the Moon Phase passive adds up to +3 under a full moon (read from the
 * world's real moon phase). By day it is a solid Epic; on a full-moon night it
 * is the strongest Epic in the collection.
 *
 * Balance: Epic, 8 effective melee.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
export const lunarSword = {
    id: 'custom_swords:lunar_sword',
    name: 'Lunar Sword',
    rarity: 'epic',
    description: 'Brightest when the sky is darkest.',

    item: {
        attackDamage: 7,
        durability: 1200,
        swingDuration: 0.3,
        enchantValue: 18,
        repairItems: ['minecraft:phantom_membrane'],
    },

    recipe: {
        pattern: ['PGP', ' D ', ' Q '],
        key: {
            P: 'minecraft:phantom_membrane',
            G: 'minecraft:glowstone',
            D: 'minecraft:diamond',
            Q: 'minecraft:quartz_block',
        },
        unlockedBy: 'minecraft:phantom_membrane',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'lunar',
            label: 'Crescent Wave',
            summary: 'A moonlight crescent sweeps 8 blocks ahead · 6 dmg · +25% at night',
            abilityId: 'custom_swords:crescent',
            cooldownTicks: 120,
            hudCategory: 'custom_swords_lunar',
            targeting: { type: 'cone', range: 8, angleDegrees: 120, maxTargets: 8 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.5, vertical: 0.15, mode: 'away' },
            effects: [{ effect: 'slowness', durationTicks: 40 }],
            params: { damage: 6, cause: 'magic', speed: 1.2, arcPoints: 13, nightBonus: 0.25 },
        },
        {
            activation: 'use',
            visual: 'lunar',
            label: 'Moonbeam',
            summary: 'A piercing beam of moonlight · 7 dmg · Weakness',
            abilityId: 'custom_swords:beam',
            cooldownTicks: 160,
            hudCategory: 'custom_swords_lunar',
            targeting: { type: 'ray', range: 16 },
            allowedTargets: ['mob', 'player'],
            effects: [{ effect: 'weakness', durationTicks: 60 }],
            params: { damage: 7, pierceFalloff: 0.8, maxPierce: 4, cause: 'magic', igniteSeconds: 0, linePoints: 18 },
        },
        {
            activation: 'use',
            visual: 'lunar',
            label: 'Eclipse',
            summary: 'Darkness falls around you · Darkness, Blindness',
            abilityId: 'custom_swords:nova',
            cooldownTicks: 220,
            hudCategory: 'custom_swords_lunar',
            targeting: { type: 'area', range: 6, maxTargets: 10 },
            allowedTargets: ['mob', 'player'],
            effects: [
                { effect: 'darkness', durationTicks: 100 },
                { effect: 'blindness', durationTicks: 60 },
            ],
            params: { damage: 3, cause: 'magic', edgeDurationFactor: 0.5, shatterEffect: 'blindness', shatterBonus: 3, ringPoints: 22 },
        },
        {
            activation: 'use',
            visual: 'lunar',
            label: 'Lunar Leap',
            summary: 'A high, floating leap toward the moon',
            abilityId: 'custom_swords:leap',
            cooldownTicks: 120,
            hudCategory: 'custom_swords_lunar',
            targeting: { type: 'self' },
            params: { horizontal: 1.5, vertical: 1.0, pitchLift: 0.6, burstCount: 14 },
        },
        {
            activation: 'use',
            visual: 'lunar',
            label: 'Moonlit Veil',
            summary: 'Invisibility and Speed for 8s · Night Vision for 20s',
            abilityId: 'custom_swords:bolster',
            cooldownTicks: 500,
            hudCategory: 'custom_swords_lunar',
            targeting: { type: 'self' },
            effects: [
                { effect: 'invisibility', durationTicks: 160 },
                { effect: 'speed', durationTicks: 160 },
                { effect: 'night_vision', durationTicks: 400 },
            ],
            params: { heal: 0, extinguish: false },
        },
        {
            activation: 'attack',
            visual: 'lunar',
            label: 'Moon Phase',
            summary: 'At night: up to +3 dmg depending on the moon (full moon = +3) · Weakness',
            abilityId: 'custom_swords:moon_phase',
            cooldownTicks: 8,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            effects: [{ effect: 'weakness', durationTicks: 40 }],
            params: { damage: 1, cause: 'magic' },
        },
    ],
};
