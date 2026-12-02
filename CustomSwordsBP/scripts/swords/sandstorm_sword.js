/**
 * Sandstorm Sword — v3.0.0. Rare. Blind them, then hit them harder.
 *
 * The kit is one loop: Sandstorm (a whirlwind that follows you for three
 * seconds) and Abrasion's chance-on-hit both apply Blindness, and Abrasion adds
 * damage to anything already blinded. Quicksand and Dune Dash set the range,
 * Mirage gets you out.
 *
 * Balance: Rare, 7 effective melee, matching Frost and Wind.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
export const sandstormSword = {
    id: 'custom_swords:sandstorm_sword',
    name: 'Sandstorm Sword',
    rarity: 'rare',
    description: 'Carries a desert in its fuller. Shake it and the desert comes out.',

    item: {
        attackDamage: 6,
        durability: 900,
        swingDuration: 0.3,
        enchantValue: 15,
        repairItems: ['minecraft:sandstone'],
    },

    recipe: {
        pattern: ['SCS', ' G ', ' B '],
        key: { S: 'minecraft:sand', C: 'minecraft:cactus', G: 'minecraft:gold_ingot', B: 'minecraft:blaze_rod' },
        unlockedBy: 'minecraft:cactus',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'sand',
            label: 'Sandstorm',
            summary: 'A 3s whirlwind follows you · 1 dmg every pulse · Blindness, Slowness II',
            abilityId: 'custom_swords:vortex',
            cooldownTicks: 260,
            hudCategory: 'custom_swords_sand',
            targeting: { type: 'self' },
            allowedTargets: ['mob', 'player'],
            effects: [
                { effect: 'blindness', durationTicks: 50 },
                { effect: 'slowness', durationTicks: 40, amplifier: 1 },
            ],
            params: { pulses: 6, intervalTicks: 11, radius: 4, damage: 1, cause: 'entityAttack', pullStrength: 0.2 },
        },
        {
            activation: 'use',
            visual: 'sand',
            label: 'Quicksand',
            summary: 'Opens a sinkhole up to 10 blocks away · pulls enemies in · Slowness IV',
            abilityId: 'custom_swords:rift',
            cooldownTicks: 180,
            hudCategory: 'custom_swords_sand',
            targeting: { type: 'point', range: 10 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.9, vertical: 0, pull: true },
            effects: [{ effect: 'slowness', durationTicks: 60, amplifier: 3 }],
            params: { nearDamage: 3, reachBonus: 2, radius: 3, maxTargets: 6, cause: 'entityAttack', ringPoints: 18, tetherPoints: 6 },
        },
        {
            activation: 'use',
            visual: 'sand',
            label: 'Dune Dash',
            summary: 'A long, low leap forward',
            abilityId: 'custom_swords:leap',
            cooldownTicks: 110,
            hudCategory: 'custom_swords_sand',
            targeting: { type: 'self' },
            params: { horizontal: 2.4, vertical: 0.35, pitchLift: 0.3, burstCount: 12 },
        },
        {
            activation: 'use',
            visual: 'sand',
            label: 'Mirage',
            summary: 'Vanish: Invisibility and Speed II for 4s',
            abilityId: 'custom_swords:bolster',
            cooldownTicks: 400,
            hudCategory: 'custom_swords_sand',
            targeting: { type: 'self' },
            effects: [
                { effect: 'invisibility', durationTicks: 80 },
                { effect: 'speed', durationTicks: 80, amplifier: 1 },
            ],
            params: { heal: 0, extinguish: false },
        },
        {
            activation: 'attack',
            visual: 'sand',
            label: 'Abrasion',
            summary: '25% chance to blind · blinded targets take +1',
            abilityId: 'custom_swords:abrasion',
            cooldownTicks: 8,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            effects: [{ effect: 'blindness', durationTicks: 40 }],
            params: { damage: 1, cause: 'entityAttack', chance: 0.25, bonusIf: 'blindness', bonusDamage: 1 },
        },
    ],
};
