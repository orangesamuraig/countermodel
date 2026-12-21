/* Progress saved on this device in localStorage. */
const KEY = 'countermodel.v1';

export const defaults = () => ({
  xp: 0, solved: {}, attempts: 0, checks: 0, firstTry: 0, run: 0, best: 0,
  streak: 0, last: '', hist: {}, daily: '', ach: {}, drafts: {},
  sound: true, haptics: true, theme: 'dark', goal: 40, ediff: 2, live: false, endless: 0, sym: {},
});

export function loadProfile() {
  try { return Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return defaults(); }
}
export function saveProfile(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* private mode */ } }

export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayOff = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
export const today = () => ymd(new Date());
export const yday = () => ymd(dayOff(-1));
export const curStreak = (p) => (p.last === today() || p.last === yday() ? p.streak : 0);
export const todayXP = (p) => p.hist[today()] || 0;
export const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

export const RANKS = ['Novice', 'Model Maker', 'Witness Finder', 'Domain Builder', 'Scope Master', 'Invalidator', 'Semanticist', 'Tarski'];
export function level(xp) {
  let L = 1, need = 100;
  while (xp >= need) { xp -= need; L++; need = 100 + 40 * (L - 1); }
  return { L, into: xp, need, rank: RANKS[Math.min(RANKS.length - 1, Math.floor((L - 1) / 2))] };
}

export const BADGES = [
  ['first', 'First countermodel', 'Prove one argument invalid', 'Star'],
  ['clean', 'Clean sheet', 'Solve with no hints and no live mode', 'Sparkles'],
  ['minimal', 'Minimalist', 'Use the smallest possible domain', 'Minimize2'],
  ['fivefirst', 'Sharpshooter', 'Five first-try solves in a row', 'Target'],
  ['practice', 'Warmed up', 'Finish the practice set', 'Flame'],
  ['course', 'Coursework', 'Finish the course set', 'GraduationCap'],
  ['drills', 'Drilled', 'Finish all the drills', 'Dumbbell'],
  ['daily', 'Daily solver', 'Solve a daily argument', 'CalendarCheck'],
  ['endless10', 'Marathon', '10 solves in one endless run', 'Infinity'],
  ['streak3', 'On a roll', '3-day streak', 'Zap'],
  ['streak7', 'Week strong', '7-day streak', 'Award'],
  ['all', 'Tarski would be proud', 'Solve all 36 arguments', 'Trophy'],
  ['sym10', 'Translator', 'Symbolize 10 sentences', 'Languages'],
  ['symall', 'Fluent', 'Symbolize every sentence', 'PenLine'],
];
