// Multi-step scenario tests for mechanics a single cast cannot show:
// combo passives, guards reacting to damage, Chaos Roll across the catalogue.
//   node --import ./tools/stub-loader.mjs tools/scenarios.mjs
import { createFramework } from '../CustomSwordsBP/scripts/core/bootstrap.js';
import { SWORDS } from '../CustomSwordsBP/scripts/swords/index.js';
import { makeWorld, drain } from './sim_world.mjs';

let tick = 1000;
const fw = createFramework({ clock: () => tick });
const sword = (s) => SWORDS.find((x) => x.id.endsWith(s));
const passive = (s) => s.abilities.find((b) => b.activation === 'attack');
const use = (s, label) => s.abilities.find((b) => b.label === label);
let failures = 0;
const check = (name, cond, detail = '') => {
    console.log(`  ${cond ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`);
    if (!cond) failures++;
};
function hold(player, s) {
    player.held = { typeId: s.id, amount: 1, getLore: () => [], hasComponent: () => true, getComponent: () => undefined, getTags: () => [], hasTag: () => false };
}
function invoke(w, s, binding, target) {
    const r = fw.executor.invoke({ player: w.player, sword: s, binding, activation: binding.activation, itemStack: { typeId: s.id }, target });
    drain();
    return r;
}

console.log('Stardust: third hit detonates');
{
    const w = makeWorld(); const s = sword('starfall_sword'); hold(w.player, s);
    const msgs = [];
    for (let i = 0; i < 3; i++) { tick += 20; msgs.push(invoke(w, s, passive(s), w.mobs[0]).message); }
    check('marks then detonation', msgs[2] === 'constellation!', msgs.join(' | '));
    check('detonation damage landed', w.mobs[0].damageTaken >= 3 + 5, `${w.mobs[0].damageTaken} dmg`);
}

console.log('Spellweave: casting arms the next 2 hits');
{
    const w = makeWorld(); const s = sword('rune_sword'); hold(w.player, s);
    tick += 300;
    const before = invoke(w, s, passive(s), w.mobs[0]).message;
    tick += 20; invoke(w, s, use(s, 'Arcane Shockwave'));
    const msgs = [];
    for (let i = 0; i < 3; i++) { tick += 20; msgs.push(invoke(w, s, passive(s), w.mobs[5]).message); }
    check('no bonus without a cast', before === 'strike', before);
    check('2 woven hits then normal', msgs[0].startsWith('spellwoven') && msgs[1].startsWith('spellwoven') && msgs[2] === 'strike', msgs.join(' | '));
}

console.log('Pollinate: 4th hit heals');
{
    const w = makeWorld(); const s = sword('hive_sword'); hold(w.player, s);
    const msgs = [];
    for (let i = 0; i < 4; i++) { tick += 20; msgs.push(invoke(w, s, passive(s), w.mobs[0]).message); }
    check('4th hit pollinates', msgs[3].startsWith('pollinated'), msgs.join(' | '));
}

console.log('Ashen Heart: only when low');
{
    const w = makeWorld(); const s = sword('phoenix_sword'); hold(w.player, s);
    tick += 20; w.player.health = 15; const high = invoke(w, s, passive(s), w.mobs[0]).message;
    tick += 20; w.player.health = 4; const low = invoke(w, s, passive(s), w.mobs[1]).message;
    check('plain hit when healthy', high === 'strike', high);
    check('burn + heal when low', low.startsWith('ashen heart') && w.player.health > 4, `${low}, hp ${w.player.health}`);
}

console.log('Reflect: attacker takes a share of the hit');
{
    const w = makeWorld(); const s = sword('mirror_sword'); hold(w.player, s);
    tick += 400; invoke(w, s, use(s, 'Reflect'));
    const attacker = w.mobs[0];
    fw.guardians.onHurt({ hurtEntity: w.player, damage: 10, damageSource: { cause: 'entityAttack', damagingEntity: attacker } });
    drain();
    check('60% of 10 reflected', Math.abs(attacker.damageTaken - 6) < 0.01, `${attacker.damageTaken} dmg`);
    fw.guardians.onHurt({ hurtEntity: w.player, damage: 10, damageSource: { cause: 'thorns', damagingEntity: w.mobs[1] } });
    check('thorns never re-reflected', w.mobs[1].damageTaken === 0);
    tick += 100;
    fw.guardians.onHurt({ hurtEntity: w.player, damage: 10, damageSource: { cause: 'entityAttack', damagingEntity: w.mobs[2] } });
    check('expires after 3s', w.mobs[2].damageTaken === 0);
}

console.log('Blazing Rebirth: saves once below the threshold');
{
    const w = makeWorld(); const s = sword('phoenix_sword'); hold(w.player, s);
    tick += 7000; invoke(w, s, use(s, 'Blazing Rebirth'));
    w.player.health = 12;
    fw.guardians.onHurt({ hurtEntity: w.player, damage: 3, damageSource: { cause: 'entityAttack', damagingEntity: w.mobs[0] } });
    check('not triggered above threshold', w.player.health === 12);
    w.player.health = 3;
    fw.guardians.onHurt({ hurtEntity: w.player, damage: 9, damageSource: { cause: 'entityAttack', damagingEntity: w.mobs[0] } });
    drain();
    check('healed to 50%', w.player.health === 10, `hp ${w.player.health}`);
    check('fire blast hit nearby mobs', w.mobs.some((m) => m.damageTaken > 0));
    w.player.health = 2;
    fw.guardians.onHurt({ hurtEntity: w.player, damage: 9, damageSource: { cause: 'entityAttack', damagingEntity: w.mobs[0] } });
    check('consumed after one save', w.player.health === 2);
}

console.log('Overcharge: refuses on an empty bank');
{
    const w = makeWorld(); const s = sword('redstone_sword'); hold(w.player, s);
    tick += 200;
    const r = invoke(w, s, use(s, 'Overcharge'));
    check('empty bank refused', r.ok === false, r.message);
}

console.log('Chaos Roll: 300 rolls across the whole catalogue');
{
    let threw = 0; const seen = new Set();
    for (let i = 0; i < 300; i++) {
        const w = makeWorld(); const s = sword('chaos_sword'); hold(w.player, s);
        tick += 400;
        try {
            const r = invoke(w, s, use(s, 'Chaos Roll'));
            const m = /§e(.+?)§r: §b(.+?)§r/.exec(r.message ?? '');
            if (m) seen.add(m[1] + '/' + m[2]);
        } catch (e) { threw++; console.log(e); }
    }
    check('no roll threw', threw === 0);
    check('many different powers borrowed', seen.size > 60, `${seen.size} distinct`);
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll scenarios passed.');
process.exit(failures ? 1 : 0);
