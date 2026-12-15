/* Small synthesized sounds. No audio files needed. */
let ctx;
const SEQ = {
  tap: [[620, 0]],
  ok: [[660, 0], [990, 0.08]],
  bad: [[300, 0], [225, 0.11]],
  win: [[523, 0], [659, 0.09], [784, 0.18], [1047, 0.29]],
  combo: [[784, 0], [988, 0.07], [1175, 0.14]],
  pop: [[880, 0]],
  drop: [[440, 0]],
};
export function sfx(type, on = true) {
  if (!on) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const n = ctx.currentTime;
    for (const [f, d] of SEQ[type]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, n + d);
      g.gain.linearRampToValueAtTime(['tap', 'pop', 'drop'].includes(type) ? 0.04 : 0.12, n + d + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, n + d + 0.25);
      o.connect(g).connect(ctx.destination); o.start(n + d); o.stop(n + d + 0.3);
    }
  } catch (e) { /* audio unavailable */ }
}

export function buzz(pattern, on = true) {
  if (!on) return;
  try { navigator.vibrate?.(pattern); } catch (e) { /* unsupported */ }
}
