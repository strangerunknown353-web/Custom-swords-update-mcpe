import { ActionFormData, ModalFormData } from '@minecraft/server-ui';

import {
    collectionPage,
    guideOrder,
    howToPlayPage,
    indexPage,
    itemsPage,
    masteryPage,
    swordIcon,
    swordPage,
    whatsNewPage,
} from '../core/guide_content.js';
import { GUIDE_TEXTURE_PATH } from '../core/identifiers.js';
import { EXTRA_ITEMS } from '../core/items_catalogue.js';
import {
    AWAKEN_POWER,
    MASTERY_KILLS,
    MASTERY_STEP,
    MILESTONES,
    SETTING_LABELS,
    masteryLevel,
} from './progression.js';

const HOW_TO_PLAY_ICON = GUIDE_TEXTURE_PATH;
const ITEM_ICON = (texture) => `textures/items/custom_swords/materials/${texture}`;

/**
 * The guide book. v3.0.0 adds What's New, Mastery & Awakening, Items,
 * My Collection and Settings to the index, and shows the reader's own
 * mastery on each sword page.
 */
export class GuideUi {
    /**
     * @param {readonly import('../core/types.js').SwordDefinition[]} swords
     * @param {any} log
     * @param {import('./progression.js').ProgressionService} [progression]
     */
    constructor(swords, log, progression) {
        this.all = swords;
        this.swords = guideOrder(swords);
        this.log = log;
        this.progression = progression;
        this.menu = [
            { label: "§l§6What's new in 3.0§r", icon: 'textures/items/nether_star', open: (p) => this.showText(p, whatsNewPage(this.all)) },
            { label: '§lHow to play§r', icon: HOW_TO_PLAY_ICON, open: (p) => this.showText(p, howToPlayPage()) },
            { label: '§lMastery & Awakening§r', icon: ITEM_ICON('cs_mastery_tome'), open: (p) => this.showText(p, masteryPage(MASTERY_KILLS, MASTERY_STEP, AWAKEN_POWER)) },
            { label: '§lItems & Materials§r', icon: ITEM_ICON('cs_ancient_core'), open: (p) => this.showText(p, itemsPage(EXTRA_ITEMS)) },
            { label: '§lMy Collection§r', icon: ITEM_ICON('cs_sword_crate'), open: (p) => this.showCollection(p) },
            { label: '§lSettings§r', icon: 'textures/items/redstone_dust', open: (p) => this.showSettings(p) },
        ];
    }

    async open(player) {
        try {
            this.progression?.services.sounds.playFor(player, 'tome_read');
            await this.showIndex(player);
        } catch (error) {
            this.log.debug('Guide closed:', error);
        }
    }

    async showIndex(player) {
        const page = indexPage(this.swords);
        const form = new ActionFormData().title(page.title).body(page.body);
        for (const entry of this.menu) form.button(entry.label, entry.icon);
        for (const sword of this.swords) form.button(swordPage(sword).title, swordIcon(sword));

        const response = await form.show(/** @type {any} */ (player));
        if (response.canceled || response.selection === undefined) return;
        if (response.selection < this.menu.length) {
            await this.menu[response.selection].open(player);
        } else {
            await this.showSword(player, response.selection - this.menu.length);
        }
    }

    async showText(player, page) {
        const form = new ActionFormData().title(page.title).body(page.body).button('§l< Back§r');
        const response = await form.show(/** @type {any} */ (player));
        if (!response.canceled) await this.showIndex(player);
    }

    async showCollection(player) {
        if (this.progression === undefined) return this.showIndex(player);
        const profile = this.progression.profile(player);
        await this.showText(player, collectionPage(this.all, profile, masteryLevel, MILESTONES));
    }

    async showSettings(player) {
        if (this.progression === undefined) return this.showIndex(player);
        const keys = Object.keys(SETTING_LABELS);
        const form = new ModalFormData().title('Custom Swords Settings');
        for (const key of keys) form.toggle(SETTING_LABELS[key], { defaultValue: this.progression.setting(player, key) });
        const response = await form.show(/** @type {any} */ (player));
        if (response.canceled || !Array.isArray(response.formValues)) return this.showIndex(player);
        keys.forEach((key, i) => this.progression.setSetting(player, key, response.formValues[i] === true));
        try {
            player.sendMessage('§6[Custom Swords]§r Settings saved.');
        } catch {
            // Confirmation is a courtesy.
        }
        await this.showIndex(player);
    }

    async showSword(player, index) {
        const count = this.swords.length;
        const sword = this.swords[((index % count) + count) % count];
        const page = swordPage(sword);
        let body = page.body;
        if (this.progression !== undefined) {
            const kills = this.progression.kills(player, sword.id);
            const held = this.progression.profile(player).collected.includes(sword.id);
            body += `\n\n§lYour progress§r\n${held ? '§a+ Collected§r' : '§8- Not yet held§r'}  §6Mastery ${masteryLevel(kills)}/5§r §7(${kills} kills)§r`;
        }
        const form = new ActionFormData()
            .title(page.title)
            .body(body)
            .button('§lNext sword >§r')
            .button('§l< Previous sword§r')
            .button('§lAll swords§r');
        const response = await form.show(/** @type {any} */ (player));
        if (response.canceled) return;
        if (response.selection === 0) await this.showSword(player, index + 1);
        else if (response.selection === 1) await this.showSword(player, index - 1);
        else if (response.selection === 2) await this.showIndex(player);
    }
}
