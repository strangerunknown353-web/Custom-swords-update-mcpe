// Progression tests: mastery, awakening, kills, lore, milestones, items, guide.
//   node --import ./tools/stub-loader.mjs tools/progression_test.mjs
import { ItemStack } from '@minecraft/server';
import { createFramework } from '../CustomSwordsBP/scripts/core/bootstrap.js';
import { SWORDS } from '../CustomSwordsBP/scripts/swords/index.js';
import { ITEM_IDS, EXTRA_ITEMS } from '../CustomSwordsBP/scripts/core/items_catalogue.js';
import { MILESTONES, masteryLevel, MASTERY_KILLS, MASTERY_STEP, AWAKEN_POWER } from '../CustomSwordsBP/scripts/systems/progression.js';
import { collectionPage, itemsPage, masteryPage, whatsNewPage, swordPage } from '../CustomSwordsBP/scripts/core/guide_content.js';
import { makeWorld, drain } from './sim_world.mjs';

let tick = 1000;
const fw = createFramework({ clock: () => tick });
const pr = fw.services.progression;
let failures = 0;
const check = (name, cond, detail = '') => { console.log(`  ${cond ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`); if (!cond) failures++; };
const sword = (s) => SWORDS.find((x) => x.id.endsWith(s));
const giveHeld = (w, s) => { const st = new ItemStack(s.id); w.player.inventory[w.player.selectedSlotIndex] = st; return st; };

console.log('Mastery math');
check('levels by kills', [0, 9, 10, 29, 30, 75, 149, 150, 999].map(masteryLevel).join() === '1,1,2,2,3,4,4,5,5');
{
    const w = makeWorld(); const s = sword('lunar_sword'); giveHeld(w, s);
    pr.profile(w.player).kills[s.id] = 30;
    const m = pr.modifiersFor(w.player, s, s.abilities[0], 'use');
    check('Mastery 3: +10% power, -10% cooldown', Math.abs(m.powerScale - 1.1) < 1e-9 && Math.abs(m.cooldownScale - 0.9) < 1e-9, JSON.stringify(m));
}

console.log('Awakening');
{
    const w = makeWorld(); const s = sword('bone_sword'); giveHeld(w, s);
    tick += 100;
    for (let i = 0; i < 13; i++) { tick += 20; fw.executor.invoke({ player: w.player, sword: s, binding: s.abilities.at(-1), activation: 'attack', itemStack: {}, target: w.mobs[0] }); }
    check('13 hits fill Resonance', pr.resonance(w.player) === 100, `${pr.resonance(w.player)}%`);
    const m = pr.modifiersFor(w.player, s, s.abilities[0], 'use');
    check('next cast is Awakened (x1.5, no cooldown)', m.awakened && m.powerScale === AWAKEN_POWER && m.cooldownScale === 0);
    const before = w.mobs.reduce((n, x) => n + x.damageTaken, 0);
    tick += 20;
    const r = fw.executor.invoke({ player: w.player, sword: s, binding: s.abilities[1], activation: 'use', itemStack: {} });
    drain();
    check('Awakened cast succeeded and reset meter', r.ok && pr.resonance(w.player) === 0, JSON.stringify(r) + ' res=' + pr.resonance(w.player));
    check('no cooldown after Awakened cast', fw.executor.remainingCooldown(w.player, s, s.abilities[1]) === 0);
    check('Awakened damage scaled', w.mobs.reduce((n, x) => n + x.damageTaken, 0) - before > 12.5 * 1.4);
    check('first_awaken milestone', pr.profile(w.player).milestones.includes('first_awaken'));
    tick += 20;
    const r2 = fw.executor.invoke({ player: w.player, sword: s, binding: s.abilities[0], activation: 'use', itemStack: {} });
    check('normal cast afterwards has cooldown', r2.ok && fw.executor.remainingCooldown(w.player, s, s.abilities[0]) > 0);
}

console.log('Kills, level-up, drops');
{
    const w = makeWorld(); const s = sword('hive_sword'); giveHeld(w, s);
    for (let i = 0; i < 10; i++) pr.onDeath({ deadEntity: w.mobs[0], damageSource: { damagingEntity: w.player } });
    check('10 kills = Mastery 2', pr.level(w.player, s.id) === 2, `${pr.kills(w.player, s.id)} kills`);
    check('lore shows mastery', w.player.inventory[0].getLore().some((l) => l.includes('Mastery 2/5')), w.player.inventory[0].getLore().join(' | '));
    pr.onDeath({ deadEntity: { typeId: 'minecraft:wither', location: { x: 0, y: 64, z: 0 } }, damageSource: { damagingEntity: w.player } });
    check('Wither drops 2 Mythic Shards', w.player.spawned.some((st) => st.typeId === ITEM_IDS.shard && st.amount === 2));
    pr.onDeath({ deadEntity: { typeId: 'minecraft:armor_stand', location: { x: 0, y: 64, z: 0 } }, damageSource: { damagingEntity: w.player } });
    check('armour stands do not count', pr.kills(w.player, s.id) === 11);
    let essence = 0;
    for (let i = 0; i < 2000; i++) { w.player.spawned.length = 0; pr.onDeath({ deadEntity: w.mobs[1], damageSource: { damagingEntity: w.player } }); essence += w.player.spawned.filter((x) => x.typeId === ITEM_IDS.essence).length; }
    check('Essence drops about 4%', essence > 40 && essence < 130, `${essence}/2000`);
    check('Mastery capped at 5', pr.level(w.player, s.id) === 5);
    check('first_master milestone', pr.profile(w.player).milestones.includes('first_master'));
}

console.log('Collection and milestones');
{
    const w = makeWorld();
    for (const s of SWORDS) pr.onEquip(w.player, s);
    const p = pr.profile(w.player);
    check('all 30 collected', p.collected.length === 30);
    for (const id of ['first_sword', 'first_epic', 'first_legendary', 'first_mythic', 'collect_10', 'collect_20', 'collect_all']) check(`milestone ${id}`, p.milestones.includes(id));
    const n = p.milestones.length; pr.onEquip(w.player, SWORDS[0]);
    check('milestones awarded once', p.milestones.length === n);
    check('profile persisted as JSON', typeof w.player.props?.['custom_swords:profile'] === 'string');
    pr.cache.clear();
    check('profile reloads', pr.profile(w.player).collected.length === 30);
}

console.log('Consumables');
{
    const w = makeWorld(); const s = sword('frost_sword');
    w.player.inventory[1] = new ItemStack(s.id); w.player.inventory[1].dur.damage = 600;
    w.player.inventory[0] = new ItemStack(ITEM_IDS.whetstone, 3);
    pr.useItem(w.player, ITEM_IDS.whetstone);
    check('Whetstone repairs 25%', w.player.inventory[1].dur.damage === 350, `${w.player.inventory[1].dur.damage}`);
    check('Whetstone consumed one', w.player.inventory[0].amount === 2);
    w.player.inventory[0] = new ItemStack(ITEM_IDS.crystal, 1);
    pr.useItem(w.player, ITEM_IDS.crystal);
    check('Crystal fills Resonance', pr.resonance(w.player) === 100);
    check('last item removed from slot', w.player.inventory[0] === undefined);
    pr.onEquip(w.player, s);
    w.player.inventory[0] = new ItemStack(ITEM_IDS.tome, 1);
    pr.useItem(w.player, ITEM_IDS.tome);
    check('Tome raises last-held sword to Mastery 2', pr.level(w.player, s.id) === 2);
    w.player.inventory[0] = new ItemStack(ITEM_IDS.crate, 1);
    pr.useItem(w.player, ITEM_IDS.crate); drain();
    check('Crate gives a sword', w.player.inventory.some((st) => st && SWORDS.some((x) => x.id === st.typeId) && st !== w.player.inventory[1]));
    const counts = {};
    for (let i = 0; i < 20000; i++) { const r = pr.rollCrate().rarity; counts[r] = (counts[r] ?? 0) + 1; }
    check('Crate odds close to 40/32/20/7/1', Math.abs(counts.uncommon / 200 - 40) < 2 && Math.abs((counts.mythic ?? 0) / 200 - 1) < 0.6, JSON.stringify(counts));
}

console.log('Kill streaks');
{
    const w = makeWorld(); const s = sword('ember_blade'); giveHeld(w, s);
    tick += 1000;
    const r0 = pr.resonance(w.player);
    for (let i = 0; i < 3; i++) { tick += 30; pr.onDeath({ deadEntity: w.mobs[0], damageSource: { damagingEntity: w.player } }); }
    check('triple kill chains and adds bonus Resonance', pr.streaks.get(w.player.id).count === 3 && pr.resonance(w.player) - r0 === 45 + 5 + 10, `${pr.resonance(w.player) - r0}`);
    tick += 500; pr.onDeath({ deadEntity: w.mobs[0], damageSource: { damagingEntity: w.player } });
    check('streak resets after 5s', pr.streaks.get(w.player.id).count === 1);
}

console.log('Admin commands');
{
    const w = makeWorld(); const s = sword('chaos_sword'); giveHeld(w, s);
    check('give_all', pr.command('give_all', w.player, '')[0].includes('30'));
    w.player.inventory[0] = new ItemStack(s.id);
    pr.command('mastery', w.player, '4');
    check('mastery 4', pr.level(w.player, s.id) === 4);
    check('stats', pr.command('stats', w.player, '').length >= 2);
    check('unknown returns undefined', pr.command('nope', w.player, '') === undefined);
}

console.log('Guide pages render');
{
    const w = makeWorld(); pr.onEquip(w.player, SWORDS[0]);
    const pages = [whatsNewPage(SWORDS), masteryPage(MASTERY_KILLS, MASTERY_STEP, AWAKEN_POWER), itemsPage(EXTRA_ITEMS), collectionPage(SWORDS, pr.profile(w.player), masteryLevel, MILESTONES), ...SWORDS.map(swordPage)];
    check('all pages have text', pages.every((p) => p.title && p.body.length > 50 && !p.body.includes('undefined')), `${pages.length} pages`);
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll progression tests passed.');
process.exit(failures ? 1 : 0);
