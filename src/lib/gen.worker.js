import { generate } from './generator.js';

self.onmessage = (e) => {
  const { id, lv, seed } = e.data;
  let p = null;
  try { p = generate(lv, seed); } catch (err) { p = null; }
  self.postMessage({ id, p });
};
