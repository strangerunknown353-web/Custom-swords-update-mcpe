// Loads the whole framework against the engine stubs and prints every
// definition problem. Exit code 1 if anything is wrong.
//   node --import ./tools/stub-loader.mjs tools/validate.mjs
import { createFramework } from '../CustomSwordsBP/scripts/core/bootstrap.js';
import { SWORDS } from '../CustomSwordsBP/scripts/swords/index.js';

const fw = createFramework({ clock: () => 0 });
const problems = [...fw.problems];
let actives = 0;
for (const sword of SWORDS) {
    const uses = sword.abilities.filter((b) => b.activation === 'use').length;
    const passives = sword.abilities.filter((b) => b.activation === 'attack').length;
    actives += uses + passives;
    if (passives !== 1) problems.push(`${sword.id}: expected exactly 1 passive, found ${passives}`);
}
console.log(`${SWORDS.length} swords, ${actives} powers, ${fw.abilities.list?.().length ?? '?'} abilities`);
if (problems.length) {
    console.log(problems.map((p) => ' - ' + p).join('\n'));
    process.exit(1);
}
console.log('OK: no problems');
