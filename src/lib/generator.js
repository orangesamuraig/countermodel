/* Random argument generator.
   Builds arguments from formula patterns, then keeps only ones that
   (1) are invalid, with a countermodel the solver can find,
   (2) look valid: the conclusion holds in most small models of the premises,
   (3) have no filler: no tautological premise, no premise repeated as the conclusion,
       and the conclusion only uses letters that appear in the premises.
   Difficulty is measured from the result (smallest countermodel, how rare countermodels are,
   relations, nested quantifiers, identity), not guessed from the pattern. */
import { parse, show, signature, evaluate, tuples, key, rng } from './logic.js';

const UPOOL = 'ABCDEFGHJKMNPQSTW'.split('');
const BPOOL = 'LORSTV'.split('');
const CPOOL = 'abcde'.split('');

const pickOne = (r, a) => a[Math.floor(r() * a.length)];
const take = (r, a, n) => { const c = [...a], out = []; while (out.length < n && c.length) out.push(c.splice(Math.floor(r() * c.length), 1)[0]); return out; };

/* ---------- patterns ---------- */
function makePatterns(sig, r) {
  const { U, B, C, eq } = sig;
  const lit = (P, v, neg = 0.2) => (r() < neg ? `¬${P}(${v})` : `${P}(${v})`);
  const two = () => take(r, U, 2);
  const out = [];
  const add = (w, need, f) => out.push({ w, need, f });

  // unary, one variable
  add(4, 'U2', () => { const [P, Q] = two(); return `∀x(${lit(P, 'x')} → ${lit(Q, 'x')})`; });
  add(3, 'U2', () => { const [P, Q] = two(); return `∃x(${lit(P, 'x')} ∧ ${lit(Q, 'x')})`; });
  add(2, 'U2', () => { const [P, Q] = two(); return `∀x(${lit(P, 'x')} ∨ ${lit(Q, 'x')})`; });
  add(3, 'U1', () => `∃x ${lit(pickOne(r, U), 'x')}`);
  add(1.5, 'U1', () => `∀x ${lit(pickOne(r, U), 'x')}`);
  add(1.5, 'U2', () => { const [P, Q] = two(); return `¬∃x(${P}(x) ∧ ${lit(Q, 'x')})`; });
  add(1.2, 'U2', () => { const [P, Q] = two(); return `∀x(${P}(x) ↔ ${lit(Q, 'x')})`; });
  add(1, 'U2', () => { const [P, Q] = two(); return `∃x(${P}(x) → ${Q}(x))`; });
  add(1, 'U1', () => `¬∀x ${pickOne(r, U)}(x)`);
  add(1.2, 'U3', () => { const [P, Q, R] = take(r, U, 3); return `∀x(${P}(x) → (${Q}(x) ∨ ${R}(x)))`; });
  add(1.2, 'U3', () => { const [P, Q, R] = take(r, U, 3); return `∀x((${P}(x) ∧ ${Q}(x)) → ${R}(x))`; });
  add(1.5, 'U2', () => { const [P, Q] = two(); return `∃x ${P}(x) → ∃x ${Q}(x)`; });
  add(1, 'U2', () => { const [P, Q] = two(); return `∀x ${P}(x) ∨ ∀x ${Q}(x)`; });
  add(1, 'U2', () => { const [P, Q] = two(); return `∃x ${P}(x) ∧ ∃x ${Q}(x)`; });
  add(1, 'U2', () => { const [P, Q] = two(); return `∃x(${P}(x) ∧ ¬${Q}(x))`; });

  // unary, constants
  add(2.5, 'U1C1', () => lit(pickOne(r, U), pickOne(r, C), 0.3));
  add(1.2, 'U2C1', () => { const [P, Q] = two(); const a = pickOne(r, C); return `${P}(${a}) ∧ ${lit(Q, a)}`; });
  add(1, 'U2C2', () => { const [P, Q] = two(); const [a, b] = take(r, C, 2); return `${P}(${a}) ∨ ${Q}(${b})`; });
  add(1, 'U2C2', () => { const [P, Q] = two(); const [a, b] = take(r, C, 2); return `${P}(${a}) → ${Q}(${b})`; });
  add(1, 'U1C1', () => { const P = pickOne(r, U), a = pickOne(r, C); return `${P}(${a}) → ∀x ${P}(x)`; });

  // binary relations
  add(2, 'B1', () => `∀x∃y ${pickOne(r, B)}(x, y)`);
  add(1.2, 'B1', () => `∃y∀x ${pickOne(r, B)}(x, y)`);
  add(1.2, 'B1', () => `∃x∀y ${pickOne(r, B)}(x, y)`);
  add(1.2, 'B1', () => `∀y∃x ${pickOne(r, B)}(x, y)`);
  add(1.5, 'B1', () => { const R = pickOne(r, B); return `∀x∀y(${R}(x, y) → ${R}(y, x))`; });
  add(1.2, 'B1', () => `∀x ${pickOne(r, B)}(x, x)`);
  add(1.2, 'B1', () => `∃x ${pickOne(r, B)}(x, x)`);
  add(1, 'B1', () => `∀x ¬${pickOne(r, B)}(x, x)`);
  add(1, 'B1', () => { const R = pickOne(r, B); return `∀x∀y∀z((${R}(x, y) ∧ ${R}(y, z)) → ${R}(x, z))`; });
  add(1.2, 'B1', () => `∃x∃y ${pickOne(r, B)}(x, y)`);
  add(1, 'B1', () => { const R = pickOne(r, B); return `∀x∀y(${R}(x, y) → ¬${R}(y, x))`; });
  add(1.5, 'B1U1', () => `∀x(${pickOne(r, U)}(x) → ∃y ${pickOne(r, B)}(x, y))`);
  add(1.2, 'B1U1', () => `∀x∃y(${pickOne(r, B)}(x, y) ∧ ${pickOne(r, U)}(y))`);
  add(1, 'B1U1', () => `∃x(${pickOne(r, U)}(x) ∧ ∀y ${pickOne(r, B)}(x, y))`);
  add(1, 'B1U1', () => `∀x∀y(${pickOne(r, B)}(x, y) → ${pickOne(r, U)}(${r() < 0.5 ? 'x' : 'y'}))`);
  add(1, 'B1U1', () => `∃x∃y(${pickOne(r, B)}(x, y) ∧ ${pickOne(r, U)}(y))`);
  add(1, 'B1U2', () => { const [P, Q] = two(); return `∀x(${P}(x) → ∃y(${Q}(y) ∧ ${pickOne(r, B)}(x, y)))`; });

  // binary, constants
  add(2, 'B1C2', () => { const [a, b] = take(r, C, 2); return `${pickOne(r, B)}(${a}, ${b})`; });
  add(1, 'B1C2', () => { const [a, b] = take(r, C, 2); return `¬${pickOne(r, B)}(${a}, ${b})`; });
  add(1, 'B1C1', () => { const a = pickOne(r, C); return `${pickOne(r, B)}(${a}, ${a})`; });
  add(1.2, 'B1C1', () => `∃x ${pickOne(r, B)}(${pickOne(r, C)}, x)`);
  add(1.2, 'B1C1', () => `∃x ${pickOne(r, B)}(x, ${pickOne(r, C)})`);
  add(1, 'B1C1', () => `∀x ${pickOne(r, B)}(x, ${pickOne(r, C)})`);
  add(1, 'B1C1', () => `∀x ${pickOne(r, B)}(${pickOne(r, C)}, x)`);
  add(1, 'B1C2', () => { const [a, b] = take(r, C, 2); const R = pickOne(r, B); return `${R}(${a}, ${b}) → ∀x ${R}(x, ${b})`; });

  // identity
  if (eq) {
    add(1.2, 'C2', () => { const [a, b] = take(r, C, 2); return r() < 0.5 ? `${a} = ${b}` : `¬(${a} = ${b})`; });
    add(1.5, '', () => `∃x∃y ¬(x = y)`);
    add(1, '', () => `∀x∀y(x = y)`);
    add(1, 'C2', () => { const [a, b] = take(r, C, 2); return `∀x(x = ${a} ∨ x = ${b})`; });
    add(1, 'U1', () => { const P = pickOne(r, U); return `∃x∃y(${P}(x) ∧ ${P}(y) ∧ ¬(x = y))`; });
    add(1, 'U1', () => { const P = pickOne(r, U); return `∀x∀y((${P}(x) ∧ ${P}(y)) → x = y)`; });
    add(1, 'U1', () => { const P = pickOne(r, U); return `∃x(${P}(x) ∧ ∀y(${P}(y) → y = x))`; });
    add(1, 'C3', () => { const [a, b, c] = take(r, C, 3); return `${a} = ${b} ∨ ${a} = ${c}`; });
  }

  // a pattern can be used only if the signature has what it needs
  const has = (need) => {
    const m = (re) => +(need.match(re)?.[1] || 0);
    return U.length >= m(/U(\d)/) && B.length >= m(/B(\d)/) && C.length >= m(/C(\d)/);
  };
  return out.filter((p) => has(p.need));
}

function weighted(r, pats) {
  const tot = pats.reduce((s, p) => s + p.w, 0);
  let x = r() * tot;
  for (const p of pats) { x -= p.w; if (x <= 0) return p; }
  return pats[pats.length - 1];
}

/* ---------- difficulty presets ---------- */
export const LEVELS = {
  1: { name: 'Easy', U: [2, 3], B: [0, 0], C: [0, 1], cP: 0.3, eqP: 0, prem: [1, 2], band: [0, 1.75], tempt: 0.5 },
  2: { name: 'Medium', U: [1, 3], B: [0, 1], C: [0, 2], cP: 0.45, eqP: 0.12, prem: [1, 3], band: [1.75, 3.5], tempt: 0.55, bP: 0.5 },
  3: { name: 'Hard', U: [1, 2], B: [1, 1], C: [0, 2], cP: 0.45, eqP: 0.25, prem: [2, 3], band: [3.5, 99], tempt: 0.6, bP: 0.9 },
};

/* ---------- enumeration survey ---------- */
/* Walks every model up to maxN (within a budget) once, collecting:
   smallest countermodel, how often premises hold, how often the conclusion then holds,
   and whether each premise can ever be false. */
export function survey(prob, { maxN = 3, budget = 4e5, temptN = 2 } = {}) {
  const S = signature(prob), prem = prob.p.map(parse), conc = parse(prob.c);
  const preds = Object.entries(S.preds), consts = S.consts;
  let min = null, cmAtMin = 0, premAtMin = 0, premOK = 0, concTrue = 0, work = 0;
  const falsifiable = prem.map(() => false);
  for (let n = 1; n <= maxN; n++) {
    const slots = preds.map(([P, ar]) => [P, tuples(n, ar).map(key)]);
    const bits = slots.reduce((s, [, ts]) => s + ts.length, 0);
    const cCombos = n ** consts.length, total = 2 ** bits * cCombos;
    if (bits > 20 || work + total > budget) break;
    work += total;
    let cmHere = 0, premHere = 0;
    for (let ci = 0; ci < cCombos; ci++) {
      const c = {};
      let rem = ci;
      consts.forEach((k) => { c[k] = rem % n; rem = Math.floor(rem / n); });
      for (let mask = 0; mask < 2 ** bits; mask++) {
        const e = {};
        let b = 0;
        for (const [P, ts] of slots) { const set = new Set(); for (const t of ts) { if (mask & (1 << b)) set.add(t); b++; } e[P] = set; }
        const M = { n, c, e };
        let all = true;
        for (let i = 0; i < prem.length; i++) { if (!evaluate(prem[i], M)) { all = false; falsifiable[i] = true; } }
        if (!all) continue;
        premHere++;
        const cv = evaluate(conc, M);
        if (n <= temptN) { premOK++; if (cv) concTrue++; }
        if (!cv) { cmHere++; if (min === null) min = { n, c: { ...c }, e }; }
      }
    }
    if (min && min.n === n) { cmAtMin = cmHere; premAtMin = premHere; }
    if (min && n >= temptN) break;
  }
  return { min, tempt: premOK ? concTrue / premOK : 0, rarity: premAtMin ? cmAtMin / premAtMin : 1, falsifiable, satisfiable: premOK > 0 || !!min };
}

const qDepth = (f) => {
  switch (f.k) {
    case 'all': case 'ex': return 1 + qDepth(f.a);
    case 'not': return qDepth(f.a);
    case 'pred': case 'eq': return 0;
    default: return Math.max(qDepth(f.l), qDepth(f.r));
  }
};
const hasEq = (s) => s.includes('=');

export function difficulty(prob, sv) {
  const S = signature(prob), strs = [...prob.p, prob.c];
  const bin = Object.values(S.preds).filter((a) => a === 2).length;
  const depth = Math.max(...strs.map((s) => qDepth(parse(s))));
  let d = { 1: 0, 2: 1, 3: 2.5 }[sv.min.n] ?? 3;
  d += bin * 1.2;
  d += S.consts.length ? 0.4 + 0.2 * (S.consts.length - 1) : 0;
  d += strs.some(hasEq) ? 1 : 0;
  d += depth >= 2 ? 0.8 : 0;
  d += depth >= 3 ? 0.5 : 0;
  d += prob.p.length >= 3 ? 0.4 : 0;
  d += sv.rarity < 0.08 ? 1 : sv.rarity < 0.25 ? 0.5 : 0;
  d += sv.tempt > 0.85 ? 0.4 : 0;
  return Math.round(d * 100) / 100;
}

/* Which trick the hint should name */
function trickFor(prob, sv) {
  const strs = [...prob.p, prob.c], S = signature(prob), M = sv.min;
  if (strs.some(hasEq)) return 'identity';
  const binary = Object.values(S.preds).some((a) => a === 2);
  if (binary && strs.some((s) => /∀\w∃|∃\w∀/.test(s.replace(/\s/g, '')))) return 'scope';
  if (binary) return 'relations';
  // vacuous: some universal conditional premise whose antecedent is empty in the countermodel
  for (const s of prob.p) {
    const f = parse(s);
    if (f.k === 'all' && f.a.k === 'imp') {
      let any = false;
      for (let i = 0; i < M.n; i++) if (evaluate(f.a.l, M, { [f.v]: i })) any = true;
      if (!any) return 'vacuous';
    }
    if (f.k === 'imp' && !evaluate(f.l, M)) return 'vacuous';
  }
  if (S.consts.length) return 'constants';
  if (prob.p.filter((s) => s.trim().startsWith('∃')).length >= 1 && /∃/.test(prob.c)) return 'witness';
  return 'connectives';
}

/* ---------- main entry ---------- */
const norm = (s) => show(parse(s));
const symbols = (s) => { const g = signature({ p: [s], c: s }); return new Set([...Object.keys(g.preds), ...g.consts]); };
/* every premise must share a predicate or constant with the conclusion */
const connected = (p, c) => { const cs = symbols(c); return p.every((s) => [...symbols(s)].some((x) => cs.has(x))); };

function candidate(r, lv) {
  const L = LEVELS[lv];
  const span = ([a, b]) => a + Math.floor(r() * (b - a + 1));
  const nB = L.bP !== undefined ? (r() < L.bP ? Math.max(1, span(L.B)) : 0) : span(L.B);
  const nC = r() < L.cP ? Math.max(1, span(L.C)) : 0;
  const sig = { U: take(r, UPOOL, Math.max(nB ? 1 : 2, span(L.U))), B: take(r, BPOOL, nB), C: take(r, CPOOL, nC).sort(), eq: r() < L.eqP };
  const pats = makePatterns(sig, r);
  // in Medium and Hard, lean on relation patterns when a relation is in play
  if (nB) pats.forEach((p) => { if (p.need.includes('B')) p.w *= 2.2; });
  const k = span(L.prem), prem = [];
  for (let i = 0; i < k * 3 && prem.length < k; i++) {
    const s = weighted(r, pats).f();
    if (!prem.some((q) => norm(q) === norm(s))) prem.push(s);
  }
  const used = signature({ p: prem, c: prem[0] });
  const fits = (s) => { const g = signature({ p: [s], c: s }); return Object.keys(g.preds).every((P) => used.preds[P]) && g.consts.every((c) => used.consts.includes(c)); };
  for (let i = 0; i < 25; i++) {
    const c = weighted(r, pats).f();
    if (!prem.some((q) => norm(q) === norm(c)) && fits(c) && connected(prem, c)) return { p: prem, c };
  }
  return null;
}

/* Endless mode picks a domain size: the smallest countermodel must have exactly that many objects.
   Each size draws its signatures from a mix of the presets above, so the arguments stay varied. */
export const SIZES = {
  1: { mix: [1, 1, 2], tempt: 0.5 },
  2: { mix: [1, 2, 2, 3], tempt: 0.55 },
  3: { mix: [2, 3, 3], tempt: 0.6 },
};

/* Generate one argument whose smallest countermodel has exactly n objects (1, 2 or 3).
   Deterministic for a seed. */
export function generate(n = 2, seed = (Math.random() * 2 ** 32) >>> 0, maxTries = 1500) {
  const r = rng(seed), Z = SIZES[n] || SIZES[2];
  let best = null;
  for (let tries = 0; tries < maxTries; tries++) {
    const lv = Z.mix[tries % Z.mix.length];
    const cand = candidate(r, lv);
    if (!cand) continue;
    let sv;
    try { sv = survey(cand, { maxN: 3, temptN: 2 }); } catch (e) { continue; }
    if (!sv.min) continue;                            // valid, or countermodel too big to verify
    if (sv.falsifiable.some((x) => !x)) continue;     // a premise is a tautology
    if (sv.tempt < Z.tempt) continue;                 // obviously invalid
    const prob = { ...cand, d: n, score: difficulty(cand, sv), minN: sv.min.n, t: trickFor(cand, sv), id: `gen-n${n}-${seed}-${tries}`, gen: true };
    if (sv.min.n === n) return prob;
    const gap = Math.abs(sv.min.n - n);
    if (!best || gap < best.gap) best = { prob, gap };
  }
  return best ? best.prob : null;
}
