// Adapts the runtime item catalogue to what tools/generate.mjs writes.
import { EXTRA_ITEMS as ITEMS, CONSUMABLE_COMPONENT_ID } from '../CustomSwordsBP/scripts/core/items_catalogue.js';

export const EXTRA_ITEMS = ITEMS.map((item) => {
    const components = {
        'minecraft:max_stack_size': item.stack,
        'minecraft:icon': { textures: { default: item.texture } },
        'minecraft:display_name': { value: `item.${item.id}` },
    };
    if (item.glint) components['minecraft:glint'] = true;
    if (item.kind === 'consumable') components[CONSUMABLE_COMPONENT_ID] = {};
    return {
        id: item.id,
        texture: item.texture,
        displayName: item.name,
        kind: item.kind,
        recipe: item.recipe,
        itemJson: {
            format_version: '1.21.120',
            'minecraft:item': {
                description: { identifier: item.id, menu_category: { category: 'items' } },
                components,
            },
        },
    };
});
