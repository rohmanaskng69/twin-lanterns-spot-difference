// Tiny WebAudio synth — no assets, no network. A soft pluck for a find,
// a low thud for a miss, a little arpeggio when a picture is solved.
'use strict';
TL.audio = (function () {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, when) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + (when || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  return {
    toggle() { muted = !muted; return muted; },
    get muted() { return muted; },
    find(combo) { const base = 523 * Math.pow(1.059, Math.min(combo || 0, 8)); tone(base, 0.35, 'triangle', 0.16); tone(base * 2, 0.22, 'sine', 0.07, 0.03); },
    wrong() { tone(140, 0.22, 'sine', 0.14); tone(98, 0.3, 'triangle', 0.1, 0.02); },
    hint() { tone(880, 0.18, 'sine', 0.08); tone(1174, 0.24, 'sine', 0.06, 0.09); },
    win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, i * 0.11)); },
    click() { tone(700, 0.07, 'triangle', 0.05); }
  };
})();
