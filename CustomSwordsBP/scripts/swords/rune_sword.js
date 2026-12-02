/**
 * Rune Sword — v3.0.0. Legendary. Zone control by inscription.
 *
 * Three rune circles (Binding, Flame, Frost) that keep working for six
 * seconds where you draw them, homing Arcane Missiles, an Arcane Shockwave
 * and a Mana Shield. Spellweave rewards weaving: after any cast, your next
 * two hits deal +3 magic damage.
 *
 * Balance: Legendary, 9 effective melee. Needs an Ancient Sword Core.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
export const runeSword = {
    id: 'custom_swords:rune_sword',
    name: 'Rune Sword',
    rarity: 'legendary',
    description: 'Written, not forged. Read it aloud at your peril.',

    item: {
        attackDamage: 8,
        durability: 1400,
        swingDuration: 0.32,
        enchantValue: 22,
        repairItems: ['minecraft:lapis_block'],
        glint: true,
    },

    recipe: {
        pattern: [' C ', 'LBL', ' A '],
        key: { C: 'custom_swords:ancient_core', L: 'minecraft:lapis_block', B: 'minecraft:book', A: 'minecraft:amethyst_shard' },
        unlockedBy: 'custom_swords:ancient_core',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'rune',
            label: 'Rune of Binding',
            summary: 'A 6s rune circle: enemies inside are rooted and pulled to the centre · 1 dmg/s',
            abilityId: 'custom_swords:glyph',
            cooldownTicks: 260,
            hudCategory: 'custom_swords_rune',
            targeting: { type: 'point', range: 14 },
            allowedTargets: ['mob', 'player'],
            effects: [{ effect: 'slowness', durationTicks: 30, amplifier: 6 }],
            params: { durationTicks: 120, intervalTicks: 20, radius: 3, damage: 1, cause: 'magic', pullStrength: 0.15 },
        },
        {
            activation: 'use',
            visual: 'rune',
            label: 'Rune of Flame',
            summary: 'A 6s fire rune: burns everything inside · 1.5 dmg/s',
            abilityId: 'custom_swords:glyph',
            cooldownTicks: 240,
            hudCategory: 'custom_swords_rune',
            targeting: { type: 'point', range: 14 },
            allowedTargets: ['mob', 'player'],
            particles: [{ id: 'minecraft:basic_flame_particle', count: 4, spread: 0.4, at: 'target' }],
            params: { durationTicks: 120, intervalTicks: 20, radius: 3, damage: 1.5, cause: 'fire', igniteSeconds: 2 },
        },
        {
            activation: 'use',
            visual: 'rune',
            label: 'Rune of Frost',
            summary: 'A 6s frost rune: Slowness III and Mining Fatigue · 1 dmg/s',
            abilityId: 'custom_swords:glyph',
            cooldownTicks: 240,
            hudCategory: 'custom_swords_rune',
            targeting: { type: 'point', range: 14 },
            allowedTargets: ['mob', 'player'],
            effects: [
                { effect: 'slowness', durationTicks: 30, amplifier: 2 },
                { effect: 'mining_fatigue', durationTicks: 30, amplifier: 1 },
            ],
            particles: [{ id: 'minecraft:snowflake_particle', count: 4, spread: 0.4, at: 'target' }],
            params: { durationTicks: 120, intervalTicks: 20, radius: 3, damage: 1, cause: 'freezing' },
        },
        {
            activation: 'use',
            visual: 'rune',
            label: 'Arcane Missiles',
            summary: '6 homing missiles split between up to 4 enemies · 2 dmg each',
            abilityId: 'custom_swords:swarm',
            cooldownTicks: 180,
            hudCategory: 'custom_swords_rune',
            targeting: { type: 'area', range: 10, maxTargets: 4 },
            allowedTargets: ['mob', 'player'],
            params: { bolts: 6, damage: 2, cause: 'magic', noun: 'missiles' },
        },
        {
            activation: 'use',
            visual: 'rune',
            label: 'Arcane Shockwave',
            summary: 'An arcane wave throws enemies away · 4 dmg',
            abilityId: 'custom_swords:repulse',
            cooldownTicks: 180,
            hudCategory: 'custom_swords_rune',
            targeting: { type: 'area', range: 6, maxTargets: 10 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 1.5, vertical: 0.35, mode: 'away' },
            params: { damage: 4, cause: 'magic', trailPoints: 5 },
        },
        {
            activation: 'use',
            visual: 'rune',
            label: 'Mana Shield',
            summary: '6 absorption hearts · Resistance I',
            abilityId: 'custom_swords:bolster',
            cooldownTicks: 560,
            hudCategory: 'custom_swords_rune',
            targeting: { type: 'self' },
            effects: [
                { effect: 'absorption', durationTicks: 240, amplifier: 2 },
                { effect: 'resistance', durationTicks: 100 },
            ],
            params: { heal: 0, extinguish: false },
        },
        {
            activation: 'attack',
            visual: 'rune',
            label: 'Spellweave',
            summary: 'After you cast a power, your next 2 hits deal +3 magic damage',
            abilityId: 'custom_swords:spellweave',
            cooldownTicks: 6,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            particles: [{ id: 'minecraft:evoker_spell', count: 6, spread: 0.4, at: 'target' }],
            params: { damage: 1, cause: 'magic', bonusDamage: 3, charges: 2, windowTicks: 200 },
        },
    ],
};
