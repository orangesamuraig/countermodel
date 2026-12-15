/* Runs the generator in a Web Worker so animations stay smooth, and keeps the next
   argument for each level ready in the background. Falls back to the main thread. */
import { generate } from './generator.js';

let w, seq = 0;
const pending = new Map();
const newSeed = () => (Math.random() * 2 ** 32) >>> 0;

function worker() {
  if (w !== undefined) return w;
  try {
    w = new Worker(new URL('./gen.worker.js', import.meta.url), { type: 'module' });
    w.onmessage = (e) => { const r = pending.get(e.data.id); pending.delete(e.data.id); if (r) r(e.data.p); };
    w.onerror = () => { w = null; pending.forEach((r) => r(undefined)); pending.clear(); };
  } catch (e) { w = null; }
  return w;
}

function run(lv, seed) {
  const W = worker();
  if (!W) return new Promise((res) => setTimeout(() => res(generate(lv, seed)), 30));
  return new Promise((res) => {
    const id = ++seq;
    pending.set(id, (p) => res(p === undefined ? generate(lv, seed) : p));
    W.postMessage({ id, lv, seed });
  });
}

const ready = {}, seeded = new Map();
/* seed given: that exact argument (daily). No seed: a random one, using a pre-built one if ready. */
export function getProblem(lv, seed) {
  let pr;
  if (seed != null) {
    const k = `${lv}:${seed}`;
    if (!seeded.has(k)) seeded.set(k, run(lv, seed));
    return seeded.get(k);
  }
  if (ready[lv]) { pr = ready[lv]; delete ready[lv]; } else pr = run(lv, newSeed());
  ready[lv] = run(lv, newSeed());
  return pr;
}
export function warm(lv) { if (!ready[lv]) ready[lv] = run(lv, newSeed()); }
