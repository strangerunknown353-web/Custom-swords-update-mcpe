/**
 * v3.0.0 items that are not swords: crafting materials and consumables.
 *
 * Pure data, shared by the runtime (`systems/progression.js` reads ids and
 * drop rules) and by `tools/generate.mjs` (item JSON, recipes, lang). One list,
 * so an item cannot exist in one place and be missing from the other.
 */

import { NAMESPACE } from './identifiers.js';

/** Custom item component that routes `onUse` to the consumable handlers. */
export const CONSUMABLE_COMPONENT_ID = `${NAMESPACE}:consumable`;

export const ITEM_IDS = Object.freeze({
    essence: `${NAMESPACE}:elemental_essence`,
    core: `${NAMESPACE}:ancient_core`,
    shard: `${NAMESPACE}:mythic_shard`,
    crystal: `${NAMESPACE}:resonance_crystal`,
    tome: `${NAMESPACE}:mastery_tome`,
    crate: `${NAMESPACE}:sword_crate`,
    whetstone: `${NAMESPACE}:whetstone`,
});

/**
 * @typedef {Object} ExtraItem
 * @property {string} id
 * @property {string} name Display name, colour codes included.
 * @property {string} texture Short texture name in item_texture.json.
 * @property {'material' | 'consumable'} kind
 * @property {number} stack
 * @property {boolean} [glint]
 * @property {string} blurb One line for the guide book.
 * @property {{ pattern: string[], key: Record<string, string>, unlockedBy?: string, count?: number }} [recipe]
 */

/** @type {readonly ExtraItem[]} */
export const EXTRA_ITEMS = Object.freeze([
    {
        id: ITEM_IDS.essence,
        name: '§bElemental Essence§r',
        texture: 'cs_elemental_essence',
        kind: 'material',
        stack: 64,
        blurb: 'Dropped (4%) by mobs you kill with a custom sword. The base of every v3 crafting material.',
    },
    {
        id: ITEM_IDS.core,
        name: '§6Ancient Sword Core§r',
        texture: 'cs_ancient_core',
        kind: 'material',
        stack: 16,
        glint: true,
        blurb: 'Crafted from 4 Essence, a Diamond and Netherite Scrap. Needed for Starfall, Rune, Phoenix and Chaos.',
        recipe: {
            pattern: ['E E', ' D ', 'ENE'],
            key: { E: ITEM_IDS.essence, D: 'minecraft:diamond', N: 'minecraft:netherite_scrap' },
            unlockedBy: ITEM_IDS.essence,
        },
    },
    {
        id: ITEM_IDS.shard,
        name: '§cMythic Shard§r',
        texture: 'cs_mythic_shard',
        kind: 'material',
        stack: 16,
        glint: true,
        blurb: 'Dropped by the Wither, Ender Dragon, Warden and Elder Guardian. Needed for Mythic swords.',
    },
    {
        id: ITEM_IDS.crystal,
        name: '§dResonance Crystal§r',
        texture: 'cs_resonance_crystal',
        kind: 'consumable',
        stack: 16,
        blurb: 'Use to fill your Resonance meter instantly: your next power is Awakened.',
        recipe: {
            pattern: [' E ', 'EAE', ' E '],
            key: { E: ITEM_IDS.essence, A: 'minecraft:amethyst_shard' },
            unlockedBy: ITEM_IDS.essence,
            count: 2,
        },
    },
    {
        id: ITEM_IDS.tome,
        name: '§eMastery Tome§r',
        texture: 'cs_mastery_tome',
        kind: 'consumable',
        stack: 16,
        glint: true,
        blurb: 'Use to raise the Mastery of the last custom sword you held by one level.',
        recipe: {
            pattern: ['ELE', 'EBE'],
            key: { E: ITEM_IDS.essence, L: 'minecraft:lapis_lazuli', B: 'minecraft:book' },
            unlockedBy: ITEM_IDS.essence,
        },
    },
    {
        id: ITEM_IDS.crate,
        name: '§6Sword Crate§r',
        texture: 'cs_sword_crate',
        kind: 'consumable',
        stack: 16,
        blurb: 'Use to open: a random custom sword. Uncommon 40%, Rare 32%, Epic 20%, Legendary 7%, Mythic 1%.',
        recipe: {
            pattern: ['IEI', 'ECE', 'IEI'],
            key: { I: 'minecraft:iron_ingot', E: ITEM_IDS.essence, C: 'minecraft:chest' },
            unlockedBy: ITEM_IDS.essence,
        },
    },
    {
        id: ITEM_IDS.whetstone,
        name: '§7Whetstone§r',
        texture: 'cs_whetstone',
        kind: 'consumable',
        stack: 16,
        blurb: 'Use to repair the most worn custom sword in your hotbar by 25%.',
        recipe: {
            pattern: [' F ', 'SSS'],
            key: { F: 'minecraft:flint', S: 'minecraft:smooth_stone' },
            unlockedBy: 'minecraft:flint',
            count: 2,
        },
    },
]);

/** Sword Crate odds, by rarity. */
export const CRATE_WEIGHTS = Object.freeze({ uncommon: 40, rare: 32, epic: 20, legendary: 7, mythic: 1 });

/** Mythic Shards dropped by each boss when a player kills it. */
export const BOSS_SHARDS = Object.freeze({
    'minecraft:wither': 2,
    'minecraft:ender_dragon': 3,
    'minecraft:warden': 1,
    'minecraft:elder_guardian': 1,
});
