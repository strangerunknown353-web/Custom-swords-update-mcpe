// Runs every 'use' and 'attack' binding of the chosen swords against a fake
// world of zombies, draining scheduled callbacks, and reports damage dealt and
// any errors. A smoke test for ability logic, not a substitute for in-game play.
//   node --import ./tools/stub-loader.mjs tools/simulate.mjs [sword_suffix ...]
import { createFramework } from '../CustomSwordsBP/scripts/core/bootstrap.js';
import { SWORDS } from '../CustomSwordsBP/scripts/swords/index.js';
import { log } from '../CustomSwordsBP/scripts/core/log.js';
import { makeWorld, drain } from './sim_world.mjs';

const errors = [];
for (const level of ['error', 'warn']) {
    const original = log[level];
    log[level] = (...args) => {
        errors.push(args.map(String).join(' '));
        original?.(...args);
    };
}

const wanted = process.argv.slice(2);
const swords = SWORDS.filter((s) => wanted.length === 0 || wanted.some((w) => s.id.endsWith(w)));
let failures = 0;
for (const sword of swords) {
    console.log(`\n${sword.name} (${sword.rarity})`);
    for (const binding of sword.abilities) {
        const fw = createFramework({ clock: () => 1000 });
        const { player, mobs } = makeWorld();
        // Bank some charge for charge-spending abilities.
        fw.services.state.addCharge(player.id, 'redstone', 7, 10);
        player.held = { typeId: sword.id, amount: 1, getLore: () => [], hasComponent: () => true, getComponent: () => undefined, getTags: () => [], hasTag: () => false };
        const before = errors.length;
        let result;
        try {
            result = fw.executor.invoke({
                player, sword, binding, activation: binding.activation, itemStack: { typeId: sword.id },
                target: binding.activation === 'attack' ? mobs[0] : undefined,
            });
            drain();
        } catch (error) {
            result = { ok: false, message: 'THREW ' + error.stack };
        }
        const dealt = mobs.reduce((n, m) => n + m.damageTaken, 0);
        const hit = mobs.filter((m) => m.damageTaken > 0).length;
        const fx = mobs.reduce((n, m) => n + m.effects.size, 0);
        const errs = errors.slice(before);
        const bad = errs.length > 0 || String(result?.message ?? '').startsWith('THREW');
        if (bad) failures++;
        console.log(`  ${bad ? '✗' : '✓'} ${(binding.label ?? binding.abilityId).padEnd(16)} ok=${String(result?.ok).padEnd(5)} dmg=${dealt.toFixed(1).padStart(5)} on ${hit} · effects ${fx} · hp ${player.health} · "${result?.message ?? result?.reason ?? ''}"`);
        for (const e of errs) console.log('      ' + e);
    }
}
console.log(failures ? `\n${failures} binding(s) reported errors` : '\nAll bindings ran cleanly.');
process.exit(failures ? 1 : 0);
