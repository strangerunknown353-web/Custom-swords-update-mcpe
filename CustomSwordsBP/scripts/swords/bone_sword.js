/**
 * Bone Sword — v3.0.0. Rare. The anti-armour sword.
 *
 * Bone Spikes erupt along the ground and launch what they hit; Marrow
 * Shatter weakens a crowd; Rattle throws them off you; Grave Ward makes you
 * hard to kill. Bonebreaker adds +1 per armour piece the target wears, so it
 * shines against armoured mobs and players and is ordinary against beasts.
 *
 * Balance: Rare, 7 effective melee; durability a little under Frost.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
export const boneSword = {
    id: 'custom_swords:bone_sword',
    name: 'Bone Sword',
    rarity: 'rare',
    description: 'Carved from something big enough that nobody asks what.',

    item: {
        attackDamage: 6,
        durability: 850,
        swingDuration: 0.38,
        enchantValue: 15,
        repairItems: ['minecraft:bone_block'],
    },

    recipe: {
        pattern: [' K ', 'BIB', ' N '],
        key: { K: 'minecraft:skeleton_skull', B: 'minecraft:bone_block', I: 'minecraft:iron_ingot', N: 'minecraft:bone' },
        unlockedBy: 'minecraft:skeleton_skull',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'bone',
            label: 'Bone Spikes',
            summary: 'Spikes erupt 8 blocks ahead · 5 dmg · launches enemies upward',
            abilityId: 'custom_swords:spike_line',
            cooldownTicks: 140,
            hudCategory: 'custom_swords_bone',
            targeting: { type: 'self' },
            allowedTargets: ['mob', 'player'],
            params: { length: 8, width: 1.3, damage: 5, cause: 'entityAttack', launch: 0.8, maxTargets: 8 },
        },
        {
            activation: 'use',
            visual: 'bone',
            label: 'Marrow Shatter',
            summary: 'Bone-splinter blast around you · 6 dmg · Weakness II',
            abilityId: 'custom_swords:burst',
            cooldownTicks: 180,
            hudCategory: 'custom_swords_bone',
            targeting: { type: 'area', range: 4, maxTargets: 8 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.4, vertical: 0.2, mode: 'away' },
            effects: [{ effect: 'weakness', durationTicks: 100, amplifier: 1 }],
            params: { damage: 6, edgeDamageFactor: 0.5, cause: 'entityAttack', ringPoints: 20 },
        },
        {
            activation: 'use',
            visual: 'bone',
            label: 'Rattle',
            summary: 'A terrifying rattle throws enemies away · Weakness, Slowness',
            abilityId: 'custom_swords:repulse',
            cooldownTicks: 160,
            hudCategory: 'custom_swords_bone',
            targeting: { type: 'area', range: 6, maxTargets: 10 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 1.6, vertical: 0.3, mode: 'away' },
            effects: [
                { effect: 'weakness', durationTicks: 100 },
                { effect: 'slowness', durationTicks: 60 },
            ],
            params: { damage: 2, cause: 'entityAttack', trailPoints: 4 },
        },
        {
            activation: 'use',
            visual: 'bone',
            label: 'Grave Ward',
            summary: 'Resistance I for 8s · 4 absorption hearts',
            abilityId: 'custom_swords:bolster',
            cooldownTicks: 500,
            hudCategory: 'custom_swords_bone',
            targeting: { type: 'self' },
            effects: [
                { effect: 'resistance', durationTicks: 160 },
                { effect: 'absorption', durationTicks: 240, amplifier: 1 },
            ],
            params: { heal: 0, extinguish: false },
        },
        {
            activation: 'attack',
            visual: 'bone',
            label: 'Bonebreaker',
            summary: '+1 damage per armour piece the target wears (max +3)',
            abilityId: 'custom_swords:bonebreaker',
            cooldownTicks: 8,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            params: { damage: 1, cause: 'entityAttack', perPiece: 1, maxBonus: 3 },
        },
    ],
};
