/* Checks a typed symbolization against the answer key.
   The input is normalized (ASCII operators, textbook shorthand like Fx and Rxy),
   checked against the key's letters, then compared with the answer in every model
   up to a few objects. Two formulas that agree in all of them count as the same. */
import { parse, signature, evaluate, tuples, key, show, explain } from './logic.js';

const VARS = new Set(['x', 'y', 'z', 'w', 'u', 'v']);

export function normalize(src) {
  let s = src
    .replace(/<->|<=>|≡/g, '↔')
    .replace(/->|=>|⊃/g, '→')
    .replace(/&|\^|·/g, '∧')
    .replace(/\|/g, '∨')
    .replace(/!=/g, '≠')
    .replace(/[~!−-]/g, '¬')
    .replace(/[⟨[{]/g, '(').replace(/[⟩\]}]/g, ')');
  // (x) is the old notation for ∀x
  s = s.replace(/(?<![A-Za-z0-9_])\(\s*([xyzwuv])\s*\)/g, '∀$1 ');
  // (∀x) and (∃x) written with brackets
  s = s.replace(/\(\s*([∀∃])\s*([a-z])\s*\)/g, '$1$2 ');
  // keep a quantifier's variable apart from what follows: ∀xFx → ∀x Fx
  s = s.replace(/([∀∃])\s*([a-z])/g, '$1$2 ');
  // textbook shorthand: Fx → F(x), Rab → R(a, b)
  s = s.replace(/([A-Z])([a-z]+)(?![A-Za-z0-9_(])/g, (_, P, args) => `${P}(${args.split('').join(', ')})`);
  // x ≠ y → ¬(x = y)
  s = s.replace(/([a-z])\s*≠\s*([a-z])/g, '¬($1 = $2)');
  return s;
}

/* Variables that appear free (outside any quantifier that binds them) */
function freeVars(f, bound = new Set(), out = new Set()) {
  switch (f.k) {
    case 'pred': f.args.forEach((a) => VARS.has(a) && !bound.has(a) && out.add(a)); break;
    case 'eq': [f.a, f.b].forEach((a) => VARS.has(a) && !bound.has(a) && out.add(a)); break;
    case 'not': freeVars(f.a, bound, out); break;
    case 'all': case 'ex': freeVars(f.a, new Set([...bound, f.v]), out); break;
    default: freeVars(f.l, bound, out); freeVars(f.r, bound, out);
  }
  return out;
}
function quantVars(f, out = []) {
  if (f.k === 'all' || f.k === 'ex') { out.push(f.v); quantVars(f.a, out); }
  else if (f.k === 'not') quantVars(f.a, out);
  else if (f.l) { quantVars(f.l, out); quantVars(f.r, out); }
  return out;
}

/* Read the input. Returns { f, text } or { error } */
export function read(src, item) {
  const text = normalize(src).trim();
  if (!text) return { error: 'Type a formula' };
  let f;
  try { f = parse(text); } catch (e) { return { error: 'Can\'t read this yet. Check the brackets, and give each predicate its letters, like F(x)' }; }
  const bad = quantVars(f).find((v) => !VARS.has(v));
  if (bad) return { error: `Quantify a variable (x, y, z), not ${bad}` };
  const ans = signature({ p: [item.a], c: item.a });
  const mine = signature({ p: [text], c: text });
  for (const [P, ar] of Object.entries(mine.preds)) {
    if (!(P in ans.preds)) return { error: `${P} isn't in the key` };
    if (ans.preds[P] !== ar) return { error: `${P} takes ${ans.preds[P]} letter${ans.preds[P] > 1 ? 's' : ''}, like ${P}(${['x', 'y', 'z'].slice(0, ans.preds[P]).join(', ')})` };
  }
  const free = [...freeVars(f)];
  if (free.length) return { error: `${free[0]} needs a quantifier, like ∀${free[0]} or ∃${free[0]}` };
  const extra = mine.consts.find((c) => !ans.consts.includes(c));
  if (extra) return { error: `${extra} isn't a name in the key` };
  return { f, text: show(f) };
}

/* Every model of the answer's letters, smallest first, within a budget */
function* models(sig, maxN = 4, budget = 3e4) {
  const preds = Object.entries(sig.preds), consts = sig.consts;
  for (let n = 1; n <= maxN; n++) {
    const slots = preds.map(([P, ar]) => [P, tuples(n, ar).map(key)]);
    const bits = slots.reduce((s, [, ts]) => s + ts.length, 0);
    const cCombos = n ** consts.length;
    if (bits > 20 || 2 ** bits * cCombos > budget) { if (n >= 3) return; continue; }
    for (let ci = 0; ci < cCombos; ci++) {
      const c = {};
      let r = ci;
      consts.forEach((k) => { c[k] = r % n; r = Math.floor(r / n); });
      for (let mask = 0; mask < 2 ** bits; mask++) {
        const e = {};
        let b = 0;
        for (const [P, ts] of slots) { const set = new Set(); for (const t of ts) { if (mask & (1 << b)) set.add(t); b++; } e[P] = set; }
        yield { n, c, e };
      }
    }
  }
}

/* Compare with the answer. Returns { pass } or { pass: false, M, want, got, why } */
export function grade(src, item) {
  const r = read(src, item);
  if (r.error) return { pass: false, error: r.error };
  const ans = parse(item.a);
  for (const M of models(signature({ p: [item.a], c: item.a }))) {
    const want = evaluate(ans, M), got = evaluate(r.f, M);
    if (want !== got) return { pass: false, M, want, got, why: explain(r.f, M) };
  }
  return { pass: true };
}

/* A model in words, for the "here's where they differ" panel */
export function describe(M) {
  const objs = Array.from({ length: M.n }, (_, i) => i + 1);
  const rows = [['Objects', objs.join(', ')]];
  Object.entries(M.c).forEach(([k, v]) => rows.push([k, `object ${v + 1}`]));
  Object.entries(M.e).forEach(([P, set]) => {
    const items = [...set].map((t) => t.split(',').map((x) => +x + 1));
    const txt = items.length === 0 ? 'nothing' : items.map((t) => (t.length === 1 ? String(t[0]) : `⟨${t.join(',')}⟩`)).join(', ');
    rows.push([P, txt]);
  });
  return rows;
}
