/* First-order logic engine: parse, evaluate, explain, and search for countermodels.
   Objects in a model are numbered 0..n-1 internally and shown as 1..n. */

const SYM = '∀∃¬∧∨→↔(),=';
const VARS = new Set(['x', 'y', 'z', 'w', 'u', 'v']);

function tokenize(s) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (SYM.includes(ch)) { out.push(ch); i++; continue; }
    const m = /^[A-Za-z][A-Za-z0-9_]*/.exec(s.slice(i));
    if (!m) throw new Error(`Unexpected character "${ch}"`);
    out.push(m[0]);
    i += m[0].length;
  }
  return out;
}

const cache = new Map();
export function parse(src) {
  if (cache.has(src)) return cache.get(src);
  const t = tokenize(src);
  let p = 0;
  const peek = () => t[p];
  const eat = (x) => { if (t[p] !== x) throw new Error(`Expected ${x}`); p++; };
  const iff = () => { let l = imp(); while (peek() === '↔') { p++; l = { k: 'iff', l, r: imp() }; } return l; };
  const imp = () => { const l = or(); if (peek() === '→') { p++; return { k: 'imp', l, r: imp() }; } return l; };
  const or = () => { let l = and(); while (peek() === '∨') { p++; l = { k: 'or', l, r: and() }; } return l; };
  const and = () => { let l = un(); while (peek() === '∧') { p++; l = { k: 'and', l, r: un() }; } return l; };
  function un() {
    const x = peek();
    if (x === '¬') { p++; return { k: 'not', a: un() }; }
    if (x === '∀' || x === '∃') { p++; const v = t[p++]; return { k: x === '∀' ? 'all' : 'ex', v, a: un() }; }
    if (x === '(') { p++; const f = iff(); eat(')'); return f; }
    const n = t[p++];
    if (/^[A-Z]/.test(n) && peek() === '(') {
      p++;
      const args = [t[p++]];
      while (peek() === ',') { p++; args.push(t[p++]); }
      eat(')');
      return { k: 'pred', n, args };
    }
    eat('=');
    return { k: 'eq', a: n, b: t[p++] };
  }
  const f = iff();
  if (p !== t.length) throw new Error('Trailing input');
  cache.set(src, f);
  return f;
}

/* Predicates (name → arity) and constants used by a problem */
export function signature(prob) {
  const preds = {}, consts = new Set();
  const walk = (f, bound) => {
    switch (f.k) {
      case 'pred': preds[f.n] = f.args.length; f.args.forEach((a) => !bound.has(a) && consts.add(a)); break;
      case 'eq': [f.a, f.b].forEach((a) => !bound.has(a) && consts.add(a)); break;
      case 'not': walk(f.a, bound); break;
      case 'all': case 'ex': walk(f.a, new Set([...bound, f.v])); break;
      default: walk(f.l, bound); walk(f.r, bound);
    }
  };
  [...prob.p, prob.c].forEach((s) => walk(parse(s), new Set()));
  return { preds, consts: [...consts].sort() };
}

/* Model: { n, c: {a: 0}, e: {P: Set<"0" | "0,1">} } */
export const key = (vals) => vals.join(',');
const term = (a, M, env) => (a in env ? env[a] : M.c[a]);

export function evaluate(f, M, env = {}) {
  switch (f.k) {
    case 'pred': return M.e[f.n].has(key(f.args.map((a) => term(a, M, env))));
    case 'eq': return term(f.a, M, env) === term(f.b, M, env);
    case 'not': return !evaluate(f.a, M, env);
    case 'and': return evaluate(f.l, M, env) && evaluate(f.r, M, env);
    case 'or': return evaluate(f.l, M, env) || evaluate(f.r, M, env);
    case 'imp': return !evaluate(f.l, M, env) || evaluate(f.r, M, env);
    case 'iff': return evaluate(f.l, M, env) === evaluate(f.r, M, env);
    case 'all': for (let i = 0; i < M.n; i++) if (!evaluate(f.a, M, { ...env, [f.v]: i })) return false; return true;
    case 'ex': for (let i = 0; i < M.n; i++) if (evaluate(f.a, M, { ...env, [f.v]: i })) return true; return false;
    default: throw new Error('bad node');
  }
}

/* Pretty-print a subformula with bound variables replaced by object numbers */
const PREC = { iff: 1, imp: 2, or: 3, and: 4 };
const OPS = { iff: '↔', imp: '→', or: '∨', and: '∧' };
export function show(f, env = {}, parent = 0) {
  const t = (a) => (a in env ? String(env[a] + 1) : a);
  switch (f.k) {
    case 'pred': return `${f.n}(${f.args.map(t).join(', ')})`;
    case 'eq': return `${t(f.a)} = ${t(f.b)}`;
    case 'not': return `¬${wrapUnary(f.a, env, '')}`;
    case 'all': case 'ex': return `${f.k === 'all' ? '∀' : '∃'}${f.v}${wrapUnary(f.a, env)}`;
    default: {
      const pr = PREC[f.k], s = `${show(f.l, env, pr + (f.k === 'imp' ? 1 : 0))} ${OPS[f.k]} ${show(f.r, env, pr)}`;
      return pr < parent ? `(${s})` : s;
    }
  }
}
function wrapUnary(f, env, sp = ' ') {
  if (f.k === 'eq' || f.k in PREC) return `(${show(f, env)})`;
  return f.k === 'pred' ? sp + show(f, env) : show(f, env);
}

/* A short, human explanation of why f has the value it has in M */
export function explain(f, M, env = {}, depth = 0) {
  const v = evaluate(f, M, env), s = show(f, env);
  const deeper = (g, e = env) => (depth < 3 ? explain(g, M, e, depth + 1) : '');
  const tail = (x) => (x ? ` — ${x}` : '');
  switch (f.k) {
    case 'pred': return `${s} ${v ? 'holds' : 'does not hold'}`;
    case 'eq': return v ? `${s}: same object` : `${show(f, env).replace('=', '≠')}: different objects`;
    case 'not': return v ? `${show(f.a, env)} is false${tail(deeper(f.a))}` : `${show(f.a, env)} is true${tail(deeper(f.a))}`;
    case 'and': {
      if (v) return 'both sides are true';
      const bad = evaluate(f.l, M, env) ? f.r : f.l;
      return `${show(bad, env)} is false${tail(deeper(bad))}`;
    }
    case 'or': {
      if (!v) return `both sides are false: ${show(f.l, env)} and ${show(f.r, env)}`;
      const good = evaluate(f.l, M, env) ? f.l : f.r;
      return `${show(good, env)} is true`;
    }
    case 'imp': {
      const a = evaluate(f.l, M, env);
      if (!a) return `the if-part ${show(f.l, env)} is false, so the conditional is true (vacuously)`;
      return v ? `${show(f.r, env)} is true` : `${show(f.l, env)} is true but ${show(f.r, env)} is false${tail(deeper(f.r))}`;
    }
    case 'iff': return `${show(f.l, env)} is ${evaluate(f.l, M, env)} and ${show(f.r, env)} is ${evaluate(f.r, M, env)}`;
    case 'all': {
      if (v) return `every object satisfies it`;
      for (let i = 0; i < M.n; i++) {
        const e = { ...env, [f.v]: i };
        if (!evaluate(f.a, M, e)) return `fails at ${f.v} = ${i + 1}: ${show(f.a, e)} is false${tail(deeper(f.a, e))}`;
      }
      return '';
    }
    case 'ex': {
      if (!v) return M.n === 1 ? `the only object, 1, doesn't work` : `no object works for ${f.v}`;
      for (let i = 0; i < M.n; i++) {
        const e = { ...env, [f.v]: i };
        if (evaluate(f.a, M, e)) return `${f.v} = ${i + 1} works`;
      }
      return '';
    }
    default: return '';
  }
}

export function check(prob, M) {
  const prem = prob.p.map((s) => ({ s, v: evaluate(parse(s), M), why: explain(parse(s), M) }));
  const conc = { s: prob.c, v: evaluate(parse(prob.c), M), why: explain(parse(prob.c), M) };
  return { prem, conc, pass: prem.every((x) => x.v) && !conc.v };
}

/* All argument tuples for an arity over n objects */
export function tuples(n, arity) {
  let out = [[]];
  for (let i = 0; i < arity; i++) out = out.flatMap((t) => Array.from({ length: n }, (_, j) => [...t, j]));
  return out;
}

export function emptyModel(prob, n = 2) {
  const S = signature(prob), c = {}, e = {};
  S.consts.forEach((k) => { c[k] = 0; });
  Object.keys(S.preds).forEach((P) => { e[P] = new Set(); });
  return { n, c, e };
}

/* Shrink or grow a model, dropping anything that mentions removed objects */
export function resize(M, n) {
  const c = {}, e = {};
  Object.entries(M.c).forEach(([k, v]) => { c[k] = v < n ? v : 0; });
  Object.entries(M.e).forEach(([P, set]) => { e[P] = new Set([...set].filter((t) => t.split(',').every((x) => +x < n))); });
  return { n, c, e };
}

/* Brute-force search for the smallest countermodel (domain 1..maxN). */
export function findCountermodel(prob, maxN = 4, budget = 3e6) {
  const S = signature(prob), prem = prob.p.map(parse), conc = parse(prob.c);
  const preds = Object.entries(S.preds), consts = S.consts;
  for (let n = 1; n <= maxN; n++) {
    const slots = preds.map(([P, ar]) => [P, tuples(n, ar).map(key)]);
    const bits = slots.reduce((s, [, ts]) => s + ts.length, 0);
    const cCombos = n ** consts.length;
    if (bits > 24 || 2 ** bits * cCombos > budget) continue;
    for (let ci = 0; ci < cCombos; ci++) {
      const c = {};
      let r = ci;
      consts.forEach((k) => { c[k] = r % n; r = Math.floor(r / n); });
      for (let mask = 0; mask < 2 ** bits; mask++) {
        const e = {};
        let b = 0;
        for (const [P, ts] of slots) { const set = new Set(); for (const t of ts) { if (mask & (1 << b)) set.add(t); b++; } e[P] = set; }
        const M = { n, c, e };
        if (!evaluate(conc, M) && prem.every((f) => evaluate(f, M))) return M;
      }
    }
  }
  return null;
}

/* Rename predicate letters and constants to make a fresh-looking variant */
export function relabel(prob, rand) {
  const S = signature(prob);
  const pool = 'ABCDEFGHJKLMNOPRSTW'.split(''), cpool = 'abcdeghkm'.split('');
  const pick = (arr) => arr.splice(Math.floor(rand() * arr.length), 1)[0];
  const map = {};
  Object.keys(S.preds).forEach((P) => { map[P] = pick(pool); });
  S.consts.forEach((k) => { map[k] = pick(cpool); });
  const sub = (s) => s.replace(/[A-Za-z][A-Za-z0-9_]*/g, (id) => (VARS.has(id) ? id : map[id] ?? id));
  return { ...prob, p: prob.p.map(sub), c: sub(prob.c) };
}

export const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };

/* Serialize models for storage */
export const packModel = (M) => ({ n: M.n, c: M.c, e: Object.fromEntries(Object.entries(M.e).map(([k, s]) => [k, [...s]])) });
export const unpackModel = (o) => ({ n: o.n, c: { ...o.c }, e: Object.fromEntries(Object.entries(o.e).map(([k, a]) => [k, new Set(a)])) });
