/**
 * Phoenix Sword — v3.0.0. Mythic. The comeback sword.
 *
 * Blazing Rebirth arms a one-minute blessing: drop below 3 hearts and you are
 * healed to half, protected, and erupt in flame. Ashen Heart makes every hit
 * burn and heal while you are low. The rest is the firebird: a diving leap, a
 * fire crescent, a burning storm, a blast, a long sunfire beam and a heal.
 *
 * Balance: Mythic, 10 effective melee. Needs a Mythic Shard (boss drop), an
 * Ancient Core and a Totem of Undying.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
export const phoenixSword = {
    id: 'custom_swords:phoenix_sword',
    name: 'Phoenix Sword',
    rarity: 'mythic',
    description: 'It has died more times than you have. It always comes back.',

    item: {
        attackDamage: 9,
        durability: 2000,
        swingDuration: 0.3,
        enchantValue: 22,
        repairItems: ['minecraft:blaze_rod'],
        glint: true,
    },

    recipe: {
        pattern: [' S ', 'BCB', ' T '],
        key: { S: 'custom_swords:mythic_shard', B: 'minecraft:blaze_rod', C: 'custom_swords:ancient_core', T: 'minecraft:totem_of_undying' },
        unlockedBy: 'custom_swords:mythic_shard',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'phoenix',
            label: 'Blazing Rebirth',
            summary: 'Armed for 60s: if you drop below 3 hearts, heal to 50%, gain Resistance III and explode in flame (8 dmg)',
            abilityId: 'custom_swords:rebirth',
            cooldownTicks: 6000,
            hudCategory: 'custom_swords_phoenix_rebirth',
            targeting: { type: 'self' },
            allowedTargets: ['mob', 'player'],
            effects: [
                { effect: 'resistance', durationTicks: 60, amplifier: 2 },
                { effect: 'fire_resistance', durationTicks: 300 },
                { effect: 'regeneration', durationTicks: 100, amplifier: 1 },
            ],
            params: { armTicks: 1200, threshold: 6, healFraction: 0.5, blastDamage: 8, blastRadius: 5, igniteSeconds: 5 },
        },
        {
            activation: 'use',
            visual: 'phoenix',
            label: 'Phoenix Dive',
            summary: 'A soaring, flaming leap',
            abilityId: 'custom_swords:leap',
            cooldownTicks: 120,
            hudCategory: 'custom_swords_phoenix',
            targeting: { type: 'self' },
            params: { horizontal: 2.2, vertical: 0.8, pitchLift: 0.5, burstCount: 16 },
        },
        {
            activation: 'use',
            visual: 'phoenix',
            label: 'Firewing Slash',
            summary: 'A wide wing of fire sweeps 9 blocks ahead · 7 dmg · burns',
            abilityId: 'custom_swords:crescent',
            cooldownTicks: 140,
            hudCategory: 'custom_swords_phoenix',
            targeting: { type: 'cone', range: 9, angleDegrees: 140, maxTargets: 8 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.6, vertical: 0.2, mode: 'away' },
            params: { damage: 7, cause: 'fire', speed: 1.4, arcPoints: 15, igniteSeconds: 4 },
        },
        {
            activation: 'use',
            visual: 'phoenix',
            label: 'Cinder Storm',
            summary: 'A 3s firestorm follows you · 1.5 dmg per pulse · burns',
            abilityId: 'custom_swords:vortex',
            cooldownTicks: 280,
            hudCategory: 'custom_swords_phoenix',
            targeting: { type: 'self' },
            allowedTargets: ['mob', 'player'],
            params: { pulses: 6, intervalTicks: 11, radius: 4.5, damage: 1.5, cause: 'fire', igniteSeconds: 3, pullStrength: 0.15 },
        },
        {
            activation: 'use',
            visual: 'phoenix',
            label: 'Rising Flame',
            summary: 'A pillar of flame bursts around you · 7 dmg · burns',
            abilityId: 'custom_swords:burst',
            cooldownTicks: 200,
            hudCategory: 'custom_swords_phoenix',
            targeting: { type: 'area', range: 6, maxTargets: 10 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.6, vertical: 0.6, mode: 'away' },
            params: { damage: 7, edgeDamageFactor: 0.5, igniteSeconds: 4, cause: 'fire', ringPoints: 24 },
        },
        {
            activation: 'use',
            visual: 'phoenix',
            label: 'Sunfire Beam',
            summary: 'A long burning beam (20 blocks) · 8 dmg',
            abilityId: 'custom_swords:beam',
            cooldownTicks: 180,
            hudCategory: 'custom_swords_phoenix',
            targeting: { type: 'ray', range: 20 },
            allowedTargets: ['mob', 'player'],
            params: { damage: 8, pierceFalloff: 0.8, maxPierce: 5, cause: 'fire', igniteSeconds: 5, linePoints: 22 },
        },
        {
            activation: 'use',
            visual: 'phoenix',
            label: 'Healing Flames',
            summary: 'Heal 8 · Fire Resistance and Regeneration',
            abilityId: 'custom_swords:bolster',
            cooldownTicks: 600,
            hudCategory: 'custom_swords_phoenix',
            targeting: { type: 'self' },
            effects: [
                { effect: 'fire_resistance', durationTicks: 300 },
                { effect: 'regeneration', durationTicks: 100 },
            ],
            params: { heal: 8, extinguish: true },
        },
        {
            activation: 'attack',
            visual: 'phoenix',
            label: 'Ashen Heart',
            summary: 'Below 30% health, your hits burn and heal you 1',
            abilityId: 'custom_swords:ashen_heart',
            cooldownTicks: 8,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            params: { damage: 1, cause: 'fire', threshold: 0.3, heal: 1, igniteSeconds: 3 },
        },
    ],
};
