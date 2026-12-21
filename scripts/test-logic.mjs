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
  return Promise.all([import('../src/lib/sentences.js'), import('../src/lib/symbolize.js')]);
}).then(([{ SYM_ALL }, { grade }]) => {
  // symbolization: every answer key grades as correct, and common mistakes don't
  for (const it of SYM_ALL) if (!grade(it.a, it).pass) { console.log('SYM KEY FAILED', it.id); bad++; }
  const byId = Object.fromEntries(SYM_ALL.map((it) => [it.id, it]));
  const cases = [
    ['sq3', '∀x(Dx -> Mx)', true], ['sq3', '∀x(D(x) ∧ M(x))', false], ['sq4', '∃x(D(x) → B(x))', false], ['sq5', '~∃x(Cx & Dx)', true],
    ['st1', '∀x(S(x) → V(x))', false], ['sb6', 'H(a) → H(b)', false], ['sb8', '¬S(b) → H(a)', true], ['sr7', '∃y∀x L(x, y)', false],
    ['sr9', '∃x∀y Lyx', true], ['si6', '∃x∃y(Dx ∧ Dy ∧ x ≠ y)', true], ['si6', '∃x∃y(Dx ∧ Dy)', false], ['si8', '∃x(Dx ∧ ∀y(Dy → y = x))', true],
    ['sq3', '(x)(Dx ⊃ Mx)', true], ['sb1', 'D(x)', false], ['sr1', 'L(a)', false],
  ];
  for (const [id, s, want] of cases) if (grade(s, byId[id]).pass !== want) { console.log('SYM CASE FAILED', id, s); bad++; }
  console.log(`symbolization: ${SYM_ALL.length} keys and ${cases.length} cases checked`);
  console.log(bad ? `${bad} FAILURES` : 'all good');
  process.exit(bad ? 1 : 0);
});
