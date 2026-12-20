// Checks that every problem has a countermodel and the explainer works. Run: npm test
import { ALL } from '../src/lib/problems.js';
import { findCountermodel, check, relabel, rng, parse, show, signature } from '../src/lib/logic.js';

let bad = 0;
for (const p of ALL) {
  const t0 = Date.now();
  const M = findCountermodel(p);
  if (!M) { console.log('NO COUNTERMODEL', p.id); bad++; continue; }
  const r = check(p, M);
  if (!r.pass) { console.log('CHECK MISMATCH', p.id); bad++; }
  const v = relabel(p, rng(7));
  if (!findCountermodel(v)) { console.log('RELABEL BROKE', p.id, v); bad++; }
  for (const s of [...p.p, p.c]) if (parse(show(parse(s))) && JSON.stringify(parse(show(parse(s)))) !== JSON.stringify(parse(s))) { console.log('SHOW ROUNDTRIP', p.id, s, show(parse(s))); bad++; }
  console.log(p.id.padEnd(4), 'n =', M.n, `${Date.now() - t0}ms`, JSON.stringify(signature(p).preds));
}
// a non-countermodel gives explanations
const q10 = ALL.find((p) => p.id === 'q10');
const r = check(q10, { n: 3, c: {}, e: { D: new Set(['0', '1', '2']), T: new Set() } });
console.log(r.pass, r.prem[0].why, '|', r.conc.why);
// generated arguments: each must have a checked countermodel, at every level
import('../src/lib/generator.js').then(({ generate }) => {
  for (const lv of [1, 2, 3]) {
    let t = 0;
    for (let s = 1; s <= 25; s++) {
      const t0 = Date.now(), g = generate(lv, s * 104729 + lv);
      t += Date.now() - t0;
      const M = g && findCountermodel(g);
      if (!g || !M || !check(g, M).pass || g.minN !== lv || M.n !== lv) { console.log('GENERATOR FAILED', lv, s, g); bad++; }
    }
    console.log(`generator domain size ${lv}: 25 arguments, avg ${Math.round(t / 25)}ms`);
  }
  console.log(bad ? `${bad} FAILURES` : 'all good');
  process.exit(bad ? 1 : 0);
});
