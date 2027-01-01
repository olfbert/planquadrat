// =====================================================================
//  TON – alles im Browser erzeugt, keine Dateien
// =====================================================================
let ac = null, aus = null, rausch = null, an = true; try { an = localStorage.getItem('planquadrat-ton') !== '0'; } catch (e) { }
export const tonAn = () => an;
export function tonSchalter(v) { an = v; try { localStorage.setItem('planquadrat-ton', v ? '1' : '0'); } catch (e) { } if (aus) aus.gain.value = v ? .8 : 0; }
export function wecke() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); aus = ac.createGain(); aus.gain.value = an ? .8 : 0; const k = ac.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 6; aus.connect(k).connect(ac.destination); rausch = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state !== 'running') ac.resume().catch(() => { }); }
addEventListener('pointerdown', wecke, true); addEventListener('touchend', wecke, true); document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend().catch(() => { }) : ac.resume().catch(() => { }); });
const ok = () => ac && an && ac.state === 'running';
function ton(f, t0, d, { typ = 'sine', v = .2, f2 = f, an_ = .005 } = {}) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = typ; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + an_); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(aus); o.start(t); o.stop(t + d + .05); }
function zisch(t0, d, { f = 900, f2 = f, q = .8, v = .3, typ = 'lowpass', an_ = .004 } = {}) { const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(), t = ac.currentTime + t0; s.buffer = rausch; s.loop = true; b.type = typ; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + an_); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(aus); s.start(t, Math.random()); s.stop(t + d + .05); }
export const T = {
  pfiff(d) { if (ok()) ton(1900, 0, d, { f2: 520, v: .05, an_: d * .6 }); },
  bumm(k = 1) { if (!ok()) return; zisch(0, .9 * k, { f: 1600, f2: 70, v: .75 }); ton(120, 0, .55 * k, { f2: 32, v: .8 }); zisch(.05, .25, { f: 3500, f2: 900, v: .22, typ: 'bandpass' }); },
  treffer() { if (!ok()) return; T.bumm(1.25); ton(210, .04, .35, { typ: 'square', f2: 90, v: .12 }); for (const [f, t] of [[2300, .1], [3100, .17], [1900, .26]]) ton(f, t, .22, { typ: 'triangle', v: .05 }); },
  platsch() { if (!ok()) return; zisch(0, .5, { f: 500, f2: 2600, v: .34, typ: 'bandpass', q: .7 }); zisch(.18, .7, { f: 2400, f2: 700, v: .14, typ: 'bandpass' }); },
  flak() { if (!ok()) return; for (let i = 0; i < 4; i++) { zisch(i * .07, .1, { f: 2400, f2: 500, v: .34 }); ton(260, i * .07, .09, { typ: 'square', f2: 120, v: .09 }); } },
  klick(v = .12) { if (ok()) { zisch(0, .03, { f: 3200, f2: 1500, v, typ: 'bandpass', q: 2 }); } },
  tipp() { if (ok()) ton(620, 0, .05, { typ: 'triangle', v: .09, f2: 520 }); },
  gut() { if (ok()) [523, 659, 784, 1046].forEach((f, i) => ton(f, i * .09, .3, { typ: 'triangle', v: .17 })); },
  pech() { if (ok()) [392, 370, 349, 262].forEach((f, i) => ton(f, i * .16, i === 3 ? .6 : .2, { typ: 'sawtooth', v: .07, f2: i === 3 ? 196 : f })); },
  drohne() { if (ok()) { for (const f of [176, 181, 264]) ton(f, 0, 2, { typ: 'sawtooth', v: .028, an_: .4, f2: f * 1.08 }); [1500, 1500, 1980].forEach((f, i) => ton(f, .8 + i * .2, .08, { v: .05 })); } },
  flieger(d = 2.2) { if (ok()) { for (const f of [82, 84.5, 124]) ton(f, 0, d, { typ: 'sawtooth', v: .07, an_: d * .45, f2: f * .84 }); } },
  motor() { if (ok()) { ton(58, 0, 1.3, { typ: 'sawtooth', v: .14, an_: .25, f2: 74 }); zisch(0, 1.3, { f: 320, f2: 420, v: .14, an_: .3 }); } },
  holz() { if (ok()) { zisch(0, .07, { f: 1100, v: .4, typ: 'bandpass', q: 3 }); zisch(.16, .09, { f: 760, v: .35, typ: 'bandpass', q: 3 }); } },
  pfeife() { if (ok()) for (const f of [660, 830, 990]) { ton(f, 0, .28, { typ: 'triangle', v: .06, an_: .04 }); ton(f, .36, .7, { typ: 'triangle', v: .06, an_: .04, f2: f * .97 }); } },
  gong() { if (ok()) { ton(196, 0, 1.4, { v: .26 }); ton(294, 0, 1, { v: .12 }); ton(587, 0, .5, { v: .05 }); } },
  tick() { if (ok()) ton(980, 0, .04, { typ: 'square', v: .04 }); },
  sieg() { if (ok()) [[392, 0], [523, .16], [659, .32], [784, .48], [659, .68], [784, .84]].forEach(([f, t], i) => { ton(f, t, i === 5 ? 1.2 : .26, { typ: 'triangle', v: .2 }); ton(f / 2, t, i === 5 ? 1.2 : .26, { typ: 'triangle', v: .1 }); }); },
  leucht() { if (ok()) { zisch(0, .7, { f: 800, f2: 4200, v: .2, typ: 'bandpass', an_: .1 }); ton(900, .6, .9, { f2: 700, v: .05 }); } },
};
export const ruck = (m) => { try { navigator.vibrate && navigator.vibrate(m); } catch (e) { } };
