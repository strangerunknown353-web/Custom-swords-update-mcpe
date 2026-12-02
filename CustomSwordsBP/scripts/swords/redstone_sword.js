/**
 * Redstone Sword — v3.0.0. Epic. Build charge, then spend it.
 *
 * Conductor banks one charge per landed hit (max 10, shown on the action
 * bar); Overcharge dumps the bank as an area pulse of 2 + 1 per charge. Tripwire
 * arms up to two hidden traps that blast the first enemy to step on them;
 * Piston Punch shoves a cone hard, Signal Chain arcs through a group, and
 * Repeater speeds you up.
 *
 * Balance: Epic, 8 effective melee. Overcharge peaks at 12, but only after ten
 * landed hits — the same ceiling as other Epic burst, paid for in setup.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
export const redstoneSword = {
    id: 'custom_swords:redstone_sword',
    name: 'Redstone Sword',
    rarity: 'epic',
    description: 'Every swing closes a circuit.',

    item: {
        attackDamage: 7,
        durability: 1100,
        swingDuration: 0.28,
        enchantValue: 16,
        repairItems: ['minecraft:redstone_block'],
    },

    recipe: {
        pattern: ['RDR', ' P ', ' C '],
        key: {
            R: 'minecraft:redstone_block',
            D: 'minecraft:diamond',
            P: 'minecraft:repeater',
            C: 'minecraft:comparator',
        },
        unlockedBy: 'minecraft:comparator',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'redstone',
            label: 'Overcharge',
            summary: 'Releases all stored charge around you · 2 + 1 dmg per charge (max 12)',
            abilityId: 'custom_swords:capacitor',
            cooldownTicks: 60,
            hudCategory: 'custom_swords_redstone',
            targeting: { type: 'area', range: 5, maxTargets: 10 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 1.2, vertical: 0.3, mode: 'away' },
            params: { chargeName: 'redstone', baseDamage: 2, perCharge: 1, maxDamage: 12, minCharges: 1, cause: 'magic' },
        },
        {
            activation: 'use',
            visual: 'redstone',
            label: 'Tripwire',
            summary: 'Hides a trap where you look (30s, max 2) · 6 dmg blast · Slowness III',
            abilityId: 'custom_swords:trap',
            cooldownTicks: 100,
            hudCategory: 'custom_swords_redstone',
            targeting: { type: 'point', range: 12 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.6, vertical: 0.5, mode: 'away' },
            effects: [{ effect: 'slowness', durationTicks: 80, amplifier: 2 }],
            params: { armTicks: 600, pollTicks: 5, triggerRadius: 1.6, blastRadius: 3, damage: 6, cause: 'magic', maxTraps: 2 },
        },
        {
            activation: 'use',
            visual: 'redstone',
            label: 'Piston Punch',
            summary: 'A piston-force shove in front of you · 4 dmg · huge knockback',
            abilityId: 'custom_swords:repulse',
            cooldownTicks: 120,
            hudCategory: 'custom_swords_redstone',
            targeting: { type: 'cone', range: 5, angleDegrees: 70, maxTargets: 6 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 3, vertical: 0.4, mode: 'away' },
            params: { damage: 4, cause: 'piston', trailPoints: 5 },
        },
        {
            activation: 'use',
            visual: 'redstone',
            label: 'Signal Chain',
            summary: 'A redstone signal jumps between up to 5 enemies · 6 dmg',
            abilityId: 'custom_swords:chain',
            cooldownTicks: 180,
            hudCategory: 'custom_swords_redstone',
            targeting: { type: 'ray', range: 14, maxTargets: 1 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.3, vertical: 0.2 },
            params: { damage: 6, cause: 'magic', maxJumps: 4, jumpRange: 5, jumpFalloff: 0.75, arcPoints: 8 },
        },
        {
            activation: 'use',
            visual: 'redstone',
            label: 'Repeater',
            summary: 'Haste II and Speed I for 8s',
            abilityId: 'custom_swords:bolster',
            cooldownTicks: 400,
            hudCategory: 'custom_swords_redstone',
            targeting: { type: 'self' },
            effects: [
                { effect: 'haste', durationTicks: 160, amplifier: 1 },
                { effect: 'speed', durationTicks: 160 },
            ],
            params: { heal: 0, extinguish: false },
        },
        {
            activation: 'attack',
            visual: 'redstone',
            label: 'Conductor',
            summary: 'Every hit stores 1 charge (max 10) for Overcharge',
            abilityId: 'custom_swords:conductor',
            cooldownTicks: 6,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            params: { damage: 1, cause: 'magic', chargeName: 'redstone', maxCharges: 10 },
        },
    ],
};
