/**
 * Hive Sword — v3.0.0. Uncommon. The colony fights with you.
 *
 * Swarm Sting splits a volley of homing stings between up to three enemies,
 * Honey Trap glues a crowd in place, Royal Jelly patches you up, and
 * Pollinate pays a heal on every fourth landed hit. A support-leaning starter
 * sword: low burst, steady sustain, poison everywhere.
 *
 * Balance: Uncommon, 6 effective melee — level with Ember Blade.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
export const hiveSword = {
    id: 'custom_swords:hive_sword',
    name: 'Hive Sword',
    rarity: 'uncommon',
    description: 'Hums faintly. Something inside it is still working.',

    item: {
        attackDamage: 5,
        durability: 560,
        swingDuration: 0.26,
        enchantValue: 13,
        repairItems: ['minecraft:honeycomb'],
    },

    recipe: {
        pattern: [' B ', 'CIC', ' S '],
        key: { B: 'minecraft:honey_bottle', C: 'minecraft:honeycomb', I: 'minecraft:iron_ingot', S: 'minecraft:stick' },
        unlockedBy: 'minecraft:honeycomb',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'hive',
            label: 'Swarm Sting',
            summary: '5 homing stings split between up to 3 enemies · 1.5 dmg each · Poison',
            abilityId: 'custom_swords:swarm',
            cooldownTicks: 160,
            hudCategory: 'custom_swords_hive',
            targeting: { type: 'area', range: 8, maxTargets: 3 },
            allowedTargets: ['mob', 'player'],
            effects: [{ effect: 'poison', durationTicks: 60 }],
            params: { bolts: 5, damage: 1.5, cause: 'magic', noun: 'stings' },
        },
        {
            activation: 'use',
            visual: 'hive',
            label: 'Honey Trap',
            summary: 'Sticky honey around you · Slowness III · heals you per enemy caught',
            abilityId: 'custom_swords:entangle',
            cooldownTicks: 200,
            hudCategory: 'custom_swords_hive',
            targeting: { type: 'area', range: 5, maxTargets: 8 },
            allowedTargets: ['mob', 'player'],
            effects: [
                { effect: 'slowness', durationTicks: 80, amplifier: 2 },
                { effect: 'mining_fatigue', durationTicks: 80 },
            ],
            params: { damage: 2, cause: 'magic', healPerTarget: 1, maxHeal: 4, ringPoints: 18 },
        },
        {
            activation: 'use',
            visual: 'hive',
            label: 'Royal Jelly',
            summary: 'Heal 4 · Regeneration II for 5s',
            abilityId: 'custom_swords:bolster',
            cooldownTicks: 420,
            hudCategory: 'custom_swords_hive',
            targeting: { type: 'self' },
            effects: [{ effect: 'regeneration', durationTicks: 100, amplifier: 1 }],
            params: { heal: 4, extinguish: false },
        },
        {
            activation: 'attack',
            visual: 'hive',
            label: 'Pollinate',
            summary: 'Every 4th hit heals you 1 and poisons the target',
            abilityId: 'custom_swords:pollinate',
            cooldownTicks: 8,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            effects: [{ effect: 'poison', durationTicks: 50 }],
            particles: [{ id: 'minecraft:honey_drip_particle', count: 6, spread: 0.4, at: 'target' }],
            params: { damage: 1, cause: 'magic', everyN: 4, heal: 1 },
        },
    ],
};
