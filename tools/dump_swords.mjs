// Writes the sword data the promo images read.
//   node --import ./tools/stub-loader.mjs tools/dump_swords.mjs out.json
import { writeFileSync } from 'node:fs';
import { SWORDS } from '../CustomSwordsBP/scripts/swords/index.js';

const out = SWORDS.map((s) => ({
    id: s.id.split(':')[1],
    name: s.name,
    rarity: s.rarity,
    description: s.description,
    actives: s.abilities.filter((b) => b.activation === 'use').map(({ label, summary }) => ({ label, summary })),
    passive: (({ label, summary }) => ({ label, summary }))(s.abilities.find((b) => b.activation === 'attack')),
}));
writeFileSync(process.argv[2] ?? 'swords.json', JSON.stringify(out, null, 1));
console.log(`${out.length} swords written`);
