/**
 * Mirror Sword — v3.0.0. Epic. Turn their strength into yours.
 *
 * Reflect returns 60% of every blow you take for three seconds, Refraction
 * occasionally splits a hit onto a second enemy, and the rest of the kit is
 * glass: a shard burst, a dazzling step, a prism beam and a ward.
 *
 * Balance: Epic, 8 effective melee. Reflect is capped at 10 per blow.
 *
 * @type {import('../core/types.js').SwordDefinition}
 */
export const mirrorSword = {
    id: 'custom_swords:mirror_sword',
    name: 'Mirror Sword',
    rarity: 'epic',
    description: 'It shows the enemy exactly what they are about to do — to themselves.',

    item: {
        attackDamage: 7,
        durability: 1000,
        swingDuration: 0.3,
        enchantValue: 18,
        repairItems: ['minecraft:glass'],
    },

    recipe: {
        pattern: ['GAG', ' D ', ' Q '],
        key: { G: 'minecraft:glass_pane', A: 'minecraft:amethyst_shard', D: 'minecraft:diamond', Q: 'minecraft:quartz' },
        unlockedBy: 'minecraft:amethyst_shard',
    },

    abilities: [
        {
            activation: 'use',
            visual: 'mirror',
            label: 'Reflect',
            summary: 'For 3s, 60% of damage you take is sent back to the attacker (max 10 per hit)',
            abilityId: 'custom_swords:reflect',
            cooldownTicks: 300,
            hudCategory: 'custom_swords_mirror',
            targeting: { type: 'self' },
            allowedTargets: ['mob', 'player'],
            params: { durationTicks: 60, fraction: 0.6, maxReflect: 10 },
        },
        {
            activation: 'use',
            visual: 'mirror',
            label: 'Shatterglass',
            summary: 'A ring of glass shards bursts around you · 6 dmg · Weakness',
            abilityId: 'custom_swords:burst',
            cooldownTicks: 140,
            hudCategory: 'custom_swords_mirror',
            targeting: { type: 'area', range: 4.5, maxTargets: 8 },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.5, vertical: 0.2, mode: 'away' },
            effects: [{ effect: 'weakness', durationTicks: 80 }],
            params: { damage: 6, edgeDamageFactor: 0.5, cause: 'entityAttack', ringPoints: 22 },
        },
        {
            activation: 'use',
            visual: 'mirror',
            label: 'Mirror Step',
            summary: 'Flash 7 blocks forward · dazzles enemies where you land (Nausea, Slowness)',
            abilityId: 'custom_swords:blink',
            cooldownTicks: 140,
            hudCategory: 'custom_swords_mirror',
            targeting: { type: 'self' },
            allowedTargets: ['mob', 'player'],
            knockback: { horizontal: 0.4, vertical: 0.2, mode: 'away' },
            effects: [
                { effect: 'nausea', durationTicks: 100 },
                { effect: 'slowness', durationTicks: 40, amplifier: 1 },
            ],
            params: { distance: 7, minDistance: 2, maxDrop: 4, allowLiquid: false, arrivalDamage: 3, arrivalRadius: 2.5, arrivalMaxTargets: 4, cause: 'magic', trailPoints: 12, markKey: 'mirror_step' },
        },
        {
            activation: 'use',
            visual: 'mirror',
            label: 'Prism Beam',
            summary: 'A beam of split light through up to 4 enemies · 6 dmg',
            abilityId: 'custom_swords:beam',
            cooldownTicks: 150,
            hudCategory: 'custom_swords_mirror',
            targeting: { type: 'ray', range: 16 },
            allowedTargets: ['mob', 'player'],
            effects: [{ effect: 'blindness', durationTicks: 30 }],
            params: { damage: 6, pierceFalloff: 0.9, maxPierce: 4, cause: 'magic', igniteSeconds: 0, linePoints: 20 },
        },
        {
            activation: 'use',
            visual: 'mirror',
            label: 'Glass Ward',
            summary: 'Resistance II for 5s · 3 absorption hearts',
            abilityId: 'custom_swords:bolster',
            cooldownTicks: 480,
            hudCategory: 'custom_swords_mirror',
            targeting: { type: 'self' },
            effects: [
                { effect: 'resistance', durationTicks: 100, amplifier: 1 },
                { effect: 'absorption', durationTicks: 200, amplifier: 0 },
            ],
            params: { heal: 0, extinguish: false },
        },
        {
            activation: 'attack',
            visual: 'mirror',
            label: 'Refraction',
            summary: '20% chance the hit splits onto a second nearby enemy for half damage',
            abilityId: 'custom_swords:refraction',
            cooldownTicks: 8,
            targeting: { type: 'single', range: 4 },
            allowedTargets: ['mob', 'player'],
            params: { damage: 1, cause: 'magic', chance: 0.2, splashFraction: 0.5, splashRadius: 4 },
        },
    ],
};
