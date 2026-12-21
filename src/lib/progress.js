import { today, yday, todayXP } from './store.js';
import { SETS, ALL } from './problems.js';
import { SYM_ALL } from './sentences.js';

/* XP for a solve. Hints and live truth values cut it; replays of solved set problems give a little. */
export function xpFor({ d, mode, hints, live, replay }) {
  if (hints >= 3) return 0;
  if (replay) return 5;
  let xp = d * 10 + 5;
  if (hints === 1) xp *= 0.75;
  if (hints === 2) xp *= 0.5;
  if (live) xp *= 0.5;
  if (mode === 'daily') xp *= 2;
  return Math.max(1, Math.round(xp));
}

export function award(P0, { prob, mode, hints, live, n, minN, firstTry, endlessRun }) {
  const P = { ...P0, solved: { ...P0.solved }, hist: { ...P0.hist }, ach: { ...P0.ach } };
  const replay = mode === 'set' && !!P0.solved[prob.id];
  const xp = xpFor({ d: prob.d, mode, hints, live, replay });
  const before = { ...P0.ach };

  if (mode === 'set') P.solved[prob.id] = true;
  if (mode === 'daily') P.daily = today();
  P.xp += xp;
  const t = today();
  if (xp > 0) {
    if (P.last !== t) { P.streak = P.last === yday() ? P.streak + 1 : 1; P.last = t; }
    P.hist[t] = todayXP(P0) + xp;
  }
  P.run = firstTry ? P.run + 1 : 0;
  P.best = Math.max(P.best, P.run);
  if (firstTry) P.firstTry += 1;

  const grant = (k, cond) => { if (cond) P.ach[k] = P.ach[k] || t; };
  grant('first', true);
  grant('clean', hints === 0 && !live);
  grant('minimal', minN != null && n === minN && hints < 2);
  grant('fivefirst', P.run >= 5);
  SETS.forEach((s) => grant(s.id, s.items.every((it) => P.solved[it.id])));
  grant('daily', mode === 'daily');
  grant('endless10', mode === 'endless' && endlessRun >= 10);
  grant('streak3', P.streak >= 3);
  grant('streak7', P.streak >= 7);
  grant('all', ALL.every((it) => P.solved[it.id]));
  const fresh = Object.keys(P.ach).filter((k) => !before[k]);
  return { P, xp, fresh, replay };
}

/* XP for a symbolization: 10 the first time, 3 for a repeat. A hint halves it, showing the answer gives none. */
export function awardSym(P0, { item, hints, revealed }) {
  const P = { ...P0, sym: { ...(P0.sym || {}) }, hist: { ...P0.hist }, ach: { ...P0.ach } };
  const replay = !!P.sym[item.id];
  let xp = revealed ? 0 : replay ? 3 : 10;
  if (hints && xp) xp = Math.round(xp / 2);
  if (!revealed) P.sym[item.id] = true;
  P.xp += xp;
  const t = today();
  if (xp > 0) {
    if (P.last !== t) { P.streak = P.last === yday() ? P.streak + 1 : 1; P.last = t; }
    P.hist[t] = todayXP(P0) + xp;
  }
  const before = { ...P0.ach }, n = Object.keys(P.sym).length;
  const grant = (k, cond) => { if (cond) P.ach[k] = P.ach[k] || t; };
  grant('sym10', n >= 10);
  grant('symall', SYM_ALL.every((it) => P.sym[it.id]));
  grant('streak3', P.streak >= 3);
  grant('streak7', P.streak >= 7);
  const fresh = Object.keys(P.ach).filter((k) => !before[k]);
  return { P, xp, fresh, replay };
}
