// =====================================================================
//  REGELN – reine Spiellogik, kein Bildschirm, kein Netz
//  Läuft auf dem Tablet (Host). Die Handys bekommen nur ihre eigene Sicht.
// =====================================================================

export const VERSION = 1;

export const GROESSEN = {
  normal: { sp: 8, ze: 12, name: 'Normal', text: '8 × 12 Felder je Seite, 6 Einheiten' },
  kurz: { sp: 7, ze: 9, name: 'Kurz', text: '7 × 9 Felder je Seite, 5 Einheiten' },
};

// form: Felder relativ zur linken oberen Ecke, waagerecht
const reihe = (n) => Array.from({ length: n }, (_, i) => [i, 0]);
export const EINHEITEN = {
  panzer: { id: 'panzer', name: 'Panzerkolonne', form: reihe(4), boden: 'fahr', weit: 4, kann: 'Fährt beim Marschbefehl 4 statt 3 Felder.' },
  hq: { id: 'hq', name: 'Hauptquartier', form: [[0, 0], [1, 0], [0, 1], [1, 1]], boden: 'fahr', weit: 3, kann: 'Ohne HQ kein Glücksrad mehr, nur noch der Würfel.' },
  artillerie: { id: 'artillerie', name: 'Artillerie', form: reihe(3), boden: 'fahr', weit: 3, kann: 'Gibt dir jede Runde eine Granate mehr.' },
  infanterie: { id: 'infanterie', name: 'Infanterie', form: reihe(3), boden: 'fuss', weit: 3, kann: 'Darf in Wald und Dorf. Im Wald unsichtbar für Drohne und Radar.' },
  radar: { id: 'radar', name: 'Radarwagen', form: reihe(2), boden: 'fahr', weit: 3, kann: 'Meldet bei einem Fehlschuss, wie viele Felder daneben besetzt sind.' },
  spaeher: { id: 'spaeher', name: 'Spähtrupp', form: reihe(1), boden: 'fuss', weit: 3, kann: 'Nur ein Feld groß. Darf in Wald und Dorf.' },
};
export const AUFSTELLUNG = {
  normal: ['panzer', 'hq', 'artillerie', 'infanterie', 'radar', 'spaeher'],
  kurz: ['panzer', 'hq', 'artillerie', 'radar', 'spaeher'],
};

// Geländecodes: . Wiese  a Acker  s Straße  f Wald  d Dorf  w Wasser  r Fels
export const GELAENDE = {
  '.': { name: 'Wiese', fahr: 1, fuss: 1 }, a: { name: 'Acker', fahr: 1, fuss: 1 }, s: { name: 'Straße', fahr: 1, fuss: 1 },
  f: { name: 'Wald', fahr: 0, fuss: 1 }, d: { name: 'Dorf', fahr: 0, fuss: 1 }, w: { name: 'Wasser', fahr: 0, fuss: 0 }, r: { name: 'Fels', fahr: 0, fuss: 0 },
};

export const KARTEN = {
  teppich: { name: 'Bombenteppich', kurz: 'Teppich', text: '5 Felder in einer Linie', ziel: 'feind' },
  streu: { name: 'Streubombe', kurz: 'Streubombe', text: '6 Einschläge in einem Gebiet von 3 × 3', ziel: 'feind' },
  drohne: { name: 'Drohne', kurz: 'Drohne', text: 'Deckt 3 × 3 Felder auf, nur für dich', ziel: 'feind' },
  salve: { name: 'Salve', kurz: 'Salve', text: 'Diese Runde 2 Granaten mehr', ziel: null },
  marsch: { name: 'Marschbefehl', kurz: 'Marsch', text: 'Eine Einheit fährt vor den Einschlägen weg', ziel: 'eigen' },
  flak: { name: 'Flakschirm', kurz: 'Flak', text: 'Schützt diese Runde 3 × 3 eigene Felder', ziel: 'eigen' },
  attrappe: { name: 'Attrappe', kurz: 'Attrappe', text: 'Holzpanzer, der wie ein Treffer aussieht', ziel: 'eigen' },
  joker: { name: 'Joker', kurz: 'Joker', text: 'Wird zu einer Karte deiner Wahl', ziel: null },
};

// Die 14 Felder des Glücksrads, im Uhrzeigersinn
export const RAD = [
  { k: 'teppich', gut: 1 }, { k: 'niete', gut: 0 }, { k: 'marsch', gut: 1 }, { k: 'hemmung', gut: 0 }, { k: 'drohne', gut: 1 },
  { k: 'flak', gut: 1 }, { k: 'quer', gut: 0 }, { k: 'salve', gut: 1 }, { k: 'attrappe', gut: 1 }, { k: 'verrat', gut: 0 },
  { k: 'streu', gut: 1 }, { k: 'marsch', gut: 1 }, { k: 'dieb', gut: 0 }, { k: 'joker', gut: 1 },
];
export const PECH = {
  niete: { name: 'Niete', text: 'Nichts gewonnen' },
  hemmung: { name: 'Ladehemmung', text: 'Diese Runde eine Granate weniger' },
  quer: { name: 'Querschläger', text: 'Eine Granate landet irgendwo bei dir' },
  verrat: { name: 'Verraten', text: 'Ein Gebiet mit deinen Truppen leuchtet auf' },
  dieb: { name: 'Diebstahl', text: 'Der Gegner nimmt dir eine Karte ab' },
};
// Würfel: verliert nie etwas, gewinnt aber kleiner
export const WUERFEL = [null, 'niete', 'niete', 'granate', 'granate', 'drohne', 'marsch'];
export const MAX_KARTEN = 5;
export const SCHUSS_BASIS = { normal: 3, kurz: 2 };

// ---------- Zufall ----------
export function zufall(saat) { let a = saat >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mische = (l, rnd) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// ---------- Feldnamen: links ab A, rechts weiter. Ohne I und O, die sehen aus wie Zahlen ----------
export const spalte = (seite, x, sp) => 'ABCDEFGHJKLMNPQRSTUV'[(seite ? sp : 0) + x];
export const feldName = (seite, x, y, sp) => spalte(seite, x, sp) + (y + 1);

// =====================================================================
//  KARTE – beide Hälften haben gleich viel Wald, Wasser, Fels und Dorf
// =====================================================================
function haelfte(rnd, sp, ze, seite, bruecke) {
  const g = Array.from({ length: ze }, () => Array(sp).fill('.')), in_ = (x, y) => x >= 0 && y >= 0 && x < sp && y < ze;
  const innen = seite ? 0 : sp - 1, aussen = seite ? sp - 1 : 0, dx = seite ? 1 : -1;
  // Straße: von der Brücke zum Außenrand, mit ein bis zwei Knicken
  let y = bruecke; const weg = []; const knick = 2 + Math.floor(rnd() * (sp - 4)), zielY = Math.max(1, Math.min(ze - 2, y + Math.round((rnd() - .5) * ze * .8)));
  for (let i = 0, x = innen; in_(x, y); x += dx, i++) {
    weg.push([x, y]); if (i === knick) while (y !== zielY) { y += Math.sign(zielY - y); weg.push([x, y]); }
  }
  for (const [a, b] of weg) g[b][a] = 's';
  const f = sp * ze / 96, soll = { w: Math.round(6 * f), r: Math.round(4 * f), d: Math.round(5 * f), f: Math.round(17 * f), a: Math.round(9 * f) };
  const frei = (a, b) => in_(a, b) && g[b][a] === '.';
  const nachbarn = (a, b) => [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]];
  const klecks = (z, n, sx, sy) => { let rest = n; const rand = [[sx, sy]]; while (rest > 0 && rand.length) { const i = Math.floor(rnd() * rand.length * .7), [a, b] = rand.splice(i, 1)[0]; if (!frei(a, b)) continue; g[b][a] = z; rest--; rand.push(...nachbarn(a, b).filter(([p, q]) => frei(p, q))); } return rest; };
  const start = (ok = () => true) => { for (let i = 0; i < 300; i++) { const a = Math.floor(rnd() * sp), b = Math.floor(rnd() * ze); if (frei(a, b) && ok(a, b)) return [a, b]; } return null; };
  // Dorf an der Straße
  let rest = soll.d; const am = mische(weg.slice(1, -1), rnd).flatMap(([a, b]) => nachbarn(a, b)).filter(([a, b]) => frei(a, b)); if (!am.length) return null; const kern = am[0];
  am.sort((p, q) => Math.hypot(p[0] - kern[0], p[1] - kern[1]) - Math.hypot(q[0] - kern[0], q[1] - kern[1])); for (const [a, b] of am) { if (rest && frei(a, b)) { g[b][a] = 'd'; rest--; } } if (rest) return null;
  let s = start(); if (!s || klecks('w', soll.w, ...s)) return null;
  s = start((a, b) => a === aussen || b === 0 || b === ze - 1); if (!s || klecks('r', soll.r, ...s)) return null;
  const teile = [Math.ceil(soll.f * .45), Math.ceil(soll.f * .3)]; teile.push(soll.f - teile[0] - teile[1]);
  for (const t of teile) { s = start(); if (!s || klecks('f', t, ...s)) return null; }
  // Acker: kleine Rechtecke
  rest = soll.a; for (let i = 0; i < 80 && rest > 0; i++) { s = start(); if (!s) break; const b = 2 + Math.floor(rnd() * 2), h = 1 + Math.floor(rnd() * 2); for (let q = 0; q < h; q++) for (let p = 0; p < b; p++) if (rest > 0 && frei(s[0] + p, s[1] + q)) { g[s[1] + q][s[0] + p] = 'a'; rest--; } }
  return g.map((z) => z.join(''));
}
const lageZahl = (g, sp, ze, id) => alleLagen({ sp, ze }, g, id).length;
export function macheKarte(saat, groesse = 'normal') {
  const { sp, ze } = GROESSEN[groesse], rnd = zufall(saat), bruecke = 2 + Math.floor(rnd() * (ze - 4)), h = [];
  for (let seite = 0; seite < 2; seite++) for (let v = 0; ; v++) {
    const g = haelfte(rnd, sp, ze, seite, bruecke); if (!g) continue;
    // genug Platz für die großen Einheiten, sonst wäre die Stellung zu leicht zu erraten
    if (v < 400 && (lageZahl(g, sp, ze, 'panzer') < ze * 2 || lageZahl(g, sp, ze, 'hq') < ze * 1.2)) continue; h.push(g); break;
  }
  return { saat, groesse, sp, ze, bruecke, h };
}

// =====================================================================
//  EINHEITEN AUF DER KARTE
// =====================================================================
export const felder = (u) => EINHEITEN[u.id].form.map(([a, b]) => (u.r && u.id !== 'hq' ? [u.x + b, u.y + a] : [u.x + a, u.y + b]));
export const kaputt = (u) => u.t.every(Boolean);
export function erlaubt(karte, g, u, andere = []) {
  const e = EINHEITEN[u.id]; const belegt = new Set(andere.filter((o) => o !== u && o.id !== u.id).flatMap(felder).map(([a, b]) => a + b * 99));
  return felder(u).every(([a, b]) => a >= 0 && b >= 0 && a < karte.sp && b < karte.ze && GELAENDE[g[b][a]][e.boden] && !belegt.has(a + b * 99));
}
export function alleLagen(karte, g, id) { const l = []; for (let r = 0; r < (id === 'hq' || id === 'spaeher' ? 1 : 2); r++) for (let y = 0; y < karte.ze; y++) for (let x = 0; x < karte.sp; x++) { const u = { id, x, y, r }; if (erlaubt(karte, g, u)) l.push(u); } return l; }
export function zufallsStellung(karte, seite, rnd = Math.random) {
  const ids = AUFSTELLUNG[karte.groesse], g = karte.h[seite];
  for (let v = 0; v < 500; v++) { const l = []; for (const id of ids) { const m = alleLagen(karte, g, id).filter((u) => erlaubt(karte, g, u, l)); if (!m.length) break; l.push(m[Math.floor(rnd() * m.length)]); } if (l.length === ids.length) return l; }
  return null;
}
export function pruefeStellung(karte, seite, l) { const ids = AUFSTELLUNG[karte.groesse]; if (!Array.isArray(l) || l.length !== ids.length || !ids.every((i) => l.some((u) => u && u.id === i))) return false; return l.every((u) => Number.isInteger(u.x) && Number.isInteger(u.y) && erlaubt(karte, karte.h[seite], u, l)); }
const mitte = (u) => { const f = felder(u); return [f.reduce((s, p) => s + p[0], 0) / f.length, f.reduce((s, p) => s + p[1], 0) / f.length]; };
export function marschOk(karte, seite, units, id, ziel, attrappe) {
  const u = units.find((o) => o.id === id); if (!u || kaputt(u) || !ziel || !Number.isInteger(ziel.x) || !Number.isInteger(ziel.y)) return false;
  const n = { ...u, x: ziel.x, y: ziel.y, r: ziel.r ? 1 : 0 }; if (n.x === u.x && n.y === u.y && n.r === (u.r ? 1 : 0)) return false;
  const a = mitte(u), b = mitte(n); if (Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) > EINHEITEN[id].weit) return false;
  if (attrappe && !attrappe.weg && felder(n).some(([p, q]) => p === attrappe.x && q === attrappe.y)) return false;
  return erlaubt(karte, karte.h[seite], n, units);
}

// =====================================================================
//  SPIEL
// =====================================================================
export function neuesSpiel({ saat = (Math.random() * 1e9) | 0, groesse = 'normal', zeit = 60, schuss = SCHUSS_BASIS[groesse], thema = 'sommer', karte } = {}) {
  karte = karte || macheKarte(saat, groesse);
  const sp = () => ({ name: '', einheiten: null, karten: [], granaten: 0, hemmung: 0, attrappe: null, gezogen: 0, maersche: 0, glueck: null, plan: null, entwurf: null, wissen: {}, sicht: {}, spuren: [], hinweis: null, statistik: { schuss: 0, treffer: 0 }, bericht: [] });
  return { v: VERSION, karte, thema, zeit, schuss, phase: 'aufbau', runde: 0, s: [sp(), sp()], sieger: null, treffer: [[], []] };
}
export const lebt = (s, id) => !!s.einheiten && s.einheiten.some((u) => u.id === id && !kaputt(u));
export const schussZahl = (spiel, i, karte) => Math.max(1, spiel.schuss + (lebt(spiel.s[i], 'artillerie') ? 1 : 0) + spiel.s[i].granaten - spiel.s[i].hemmung) + (karte === 'salve' ? 2 : 0);

export function setzeStellung(spiel, i, l) { if (spiel.phase !== 'aufbau' || !pruefeStellung(spiel.karte, i, l)) return false; spiel.s[i].einheiten = l.map((u) => ({ id: u.id, x: u.x, y: u.y, r: u.r ? 1 : 0, t: EINHEITEN[u.id].form.map(() => 0) })); return true; }

export function neueRunde(spiel) { spiel.runde++; spiel.phase = 'glueck'; for (const s of spiel.s) { s.glueck = null; s.plan = null; s.entwurf = null; s.granaten = 0; s.hemmung = 0; s.hinweis = null; s.querschlag = 0; } }

// Ergebnis von Rad oder Würfel gutschreiben. Gibt zurück, was die Anzeige braucht.
export function glueck(spiel, i, art, wert, rnd = Math.random) {
  const s = spiel.s[i], g = spiel.s[1 - i]; if (spiel.phase !== 'glueck' || s.glueck) return null; if (art === 'rad' && !lebt(s, 'hq')) art = 'wurf', wert = 1 + Math.floor(rnd() * 6);
  const k = art === 'rad' ? RAD[wert].k : WUERFEL[wert], e = { art, wert, k, gut: art === 'rad' ? !!RAD[wert].gut : k !== 'niete' };
  if (k === 'granate') s.granaten = 1;
  else if (k === 'hemmung') s.hemmung = 1;
  else if (k === 'quer') s.querschlag = 1;
  else if (k === 'verrat') { const c = s.einheiten.filter((u) => !kaputt(u)).flatMap((u) => felder(u).filter((_, n) => !u.t[n])); const [x, y] = c[Math.floor(rnd() * c.length)]; const q = (v, m) => Math.max(0, Math.min(m - 3, v - Math.floor(rnd() * 3))); s.hinweis = e.feld = { x: q(x, spiel.karte.sp), y: q(y, spiel.karte.ze) }; }
  else if (k === 'dieb') { if (s.karten.length) { const [b] = s.karten.splice(Math.floor(rnd() * s.karten.length), 1); e.beute = b; if (g.karten.length < MAX_KARTEN) g.karten.push(b); } }
  else if (k !== 'niete') { if (s.karten.length < MAX_KARTEN) s.karten.push(k); else e.voll = 1; }
  s.glueck = e; return e;
}

const imFeld = (k, x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < k.sp && y < k.ze;
export const teppichFelder = (c) => Array.from({ length: 5 }, (_, i) => (c.r ? [c.x, c.y + i] : [c.x + i, c.y]));
export const gebiet = (c) => Array.from({ length: 9 }, (_, i) => [c.x + i % 3, c.y + Math.floor(i / 3)]);

// Prüft einen Befehl vom Handy und gibt eine saubere Fassung zurück (oder null)
export function pruefePlan(spiel, i, p) {
  const k = spiel.karte, s = spiel.s[i]; if (!p || typeof p !== 'object') return null; let karte = null; const c = p.karte;
  if (c && typeof c === 'object' && KARTEN[c.k] && c.k !== 'joker') {
    const joker = !!c.joker; if (!s.karten.includes(joker ? 'joker' : c.k)) return null; karte = { k: c.k }; if (joker) karte.joker = 1;
    if (c.k === 'teppich') { Object.assign(karte, { x: c.x, y: c.y, r: c.r ? 1 : 0 }); if (!teppichFelder(karte).every(([x, y]) => imFeld(k, x, y))) return null; }
    else if (c.k === 'streu' || c.k === 'drohne' || c.k === 'flak') { Object.assign(karte, { x: c.x, y: c.y }); if (!gebiet(karte).every(([x, y]) => imFeld(k, x, y))) return null; }
    else if (c.k === 'attrappe') { Object.assign(karte, { x: c.x, y: c.y }); if (!imFeld(k, c.x, c.y) || !GELAENDE[k.h[i][c.y][c.x]].fuss || s.einheiten.some((u) => felder(u).some(([x, y]) => x === c.x && y === c.y))) return null; }
    else if (c.k === 'marsch') { Object.assign(karte, { id: c.id, x: c.x, y: c.y, r: c.r ? 1 : 0 }); if (!marschOk(k, i, s.einheiten, c.id, karte, s.attrappe)) return null; }
  }
  const schuss = [], da = new Set(); for (const q of Array.isArray(p.schuss) ? p.schuss : []) { if (!Array.isArray(q) || !imFeld(k, q[0], q[1]) || da.has(q[0] + q[1] * 99)) continue; da.add(q[0] + q[1] * 99); schuss.push([q[0], q[1]]); if (schuss.length >= schussZahl(spiel, i, karte && karte.k)) break; }
  return { schuss, karte };
}

// ---------- Auswertung: beide Pläne gleichzeitig ----------
export function auswerten(spiel, rnd = Math.random) {
  const K = spiel.karte, ev = []; spiel.phase = 'zeig'; const P = spiel.s.map((s) => s.plan || { schuss: [], karte: null });
  const radar = spiel.s.map((s) => lebt(s, 'radar')); for (const s of spiel.s) { s.bericht = []; s.spuren = s.spuren.filter((q) => q.r >= spiel.runde - 1); }
  // Karten abbuchen
  P.forEach((p, i) => { if (p.karte) { const l = spiel.s[i].karten, n = l.indexOf(p.karte.joker ? 'joker' : p.karte.k); if (n >= 0) l.splice(n, 1); else p.karte = null; } });
  // 0. Attrappen vom letzten Mal fliegen auf
  spiel.s.forEach((s, i) => { const a = s.attrappe; if (a && a.treffer && !a.weg) { a.weg = 1; const w = spiel.s[1 - i].wissen; w[a.x + ',' + a.y] = { e: 'holz', r: spiel.runde }; ev.push({ k: 'holz', p: i, x: a.x, y: a.y }); } });
  // 1. Bewegen und aufstellen
  P.forEach((p, i) => { const c = p.karte, s = spiel.s[i]; if (!c) return;
    if (c.k === 'marsch') { const u = s.einheiten.find((o) => o.id === c.id), a = mitte(u), alt = felder(u), w = spiel.s[1 - i].wissen; alt.forEach(([x, y], n) => { if (u.t[n]) w[x + ',' + y] = { e: 'verlassen', r: spiel.runde }; }); Object.assign(u, { x: c.x, y: c.y, r: c.r }); const b = mitte(u), n = 2, spur = []; for (let j = 0; j < n; j++) { const f = j / (n * 2 - 1); spur.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } s.gezogen = spiel.runde; s.maersche = (s.maersche || 0) + 1; const sp = { von: a, bis: spur[n - 1], w: Math.atan2(b[1] - a[1], b[0] - a[0]), r: spiel.runde, fuss: EINHEITEN[u.id].boden === 'fuss' ? 1 : 0 }; s.spuren.push(sp); ev.push({ k: 'marsch', p: i, spur: sp, leer: alt.filter((_, n) => u.t[n]) }); s.bericht.push({ k: 'marsch', id: u.id }); }
    if (c.k === 'attrappe') { s.attrappe = { x: c.x, y: c.y }; s.bericht.push({ k: 'attrappe', x: c.x, y: c.y }); } });
  const flak = P.map((p) => (p.karte && p.karte.k === 'flak' ? new Set(gebiet(p.karte).map(([x, y]) => x + y * 99)) : null));
  const steht = (q, x, y) => { for (const u of spiel.s[q].einheiten) { const n = felder(u).findIndex(([a, b]) => a === x && b === y); if (n >= 0) return [u, n]; } return null; };
  const attr = (q, x, y) => { const a = spiel.s[q].attrappe; return a && !a.treffer && !a.weg && a.x === x && a.y === y ? a : null; };
  // verdeckt besetzt = noch nicht getroffen, nicht im Wald
  const besetzt = (q, x, y) => { if (!imFeld(K, x, y) || K.h[q][y][x] === 'f') return 0; if (attr(q, x, y)) return 1; const t = steht(q, x, y); return t && !t[0].t[t[1]] ? 1 : 0; };
  // 2. Drohnen
  P.forEach((p, i) => { const c = p.karte, q = 1 - i; if (!c || c.k !== 'drohne') return; let n = 0, unklar = 0; for (const [x, y] of gebiet(c)) { const wald = K.h[q][y][x] === 'f', b = besetzt(q, x, y); if (wald) unklar++; else n += b; spiel.s[i].sicht[x + ',' + y] = { b: wald ? 2 : b, r: spiel.runde }; } ev.push({ k: 'drohne', p: i, q, x: c.x, y: c.y }); spiel.s[i].bericht.push({ k: 'drohne', n, unklar }); });
  // 3. Einschläge
  const einschlag = (i, q, x, y, art) => { // i = Schütze (-1 = Querschläger), q = getroffene Seite
    const w = spiel.s[1 - q].wissen, key = x + ',' + y, erg = { x, y };
    if (i >= 0 && flak[q] && flak[q].has(x + y * 99)) { erg.e = 'flak'; w[key] = { e: 'flak', r: spiel.runde }; return erg; }
    const t = steht(q, x, y), a = attr(q, x, y); if (i >= 0) spiel.s[i].statistik.schuss++;
    if (a) { a.treffer = spiel.runde; erg.e = 'treffer'; w[key] = { e: 'treffer', r: spiel.runde }; return erg; }
    if (t && !t[0].t[t[1]]) { const u = t[0]; u.t[t[1]] = 1; if (i >= 0) spiel.s[i].statistik.treffer++; erg.e = 'treffer'; w[key] = { e: 'treffer', r: spiel.runde }; spiel.treffer[q].push([x, y]); if (kaputt(u)) { erg.e = 'zerstoert'; erg.u = { id: u.id, x: u.x, y: u.y, r: u.r }; for (const [c, d] of felder(u)) w[c + ',' + d] = { e: 'wrack', r: spiel.runde, u: u.id }; } return erg; }
    if (t) { erg.e = 'truemmer'; return erg; }
    erg.e = K.h[q][y][x] === 'w' ? 'wasser' : 'daneben'; w[key] = { e: 'daneben', r: spiel.runde };
    if (art === 'granate' && i >= 0 && radar[i]) erg.nah = 1; return erg; };
  const gruppen = [[], []];
  spiel.s.forEach((s, i) => { if (s.querschlag) { const frei = []; for (let y = 0; y < K.ze; y++) for (let x = 0; x < K.sp; x++) if (!spiel.s[1 - i].wissen[x + ',' + y]) frei.push([x, y]); if (frei.length) { const [x, y] = frei[Math.floor(rnd() * frei.length)]; gruppen[i].push({ k: 'quer', i: -1, q: i, f: [[x, y]] }); } } });
  P.forEach((p, i) => { for (const f of p.schuss) gruppen[i].push({ k: 'granate', i, q: 1 - i, f: [f] }); const c = p.karte; if (c && c.k === 'teppich') gruppen[i].push({ k: 'teppich', i, q: 1 - i, f: teppichFelder(c), r: c.r }); if (c && c.k === 'streu') gruppen[i].push({ k: 'streu', i, q: 1 - i, f: mische(gebiet(c), rnd).slice(0, 6), x: c.x, y: c.y }); });
  const erst = spiel.runde % 2; for (let n = 0; n < Math.max(gruppen[0].length, gruppen[1].length); n++) for (const i of [erst, 1 - erst]) { const G = gruppen[i][n]; if (!G) continue; const e = { k: G.k, p: G.i, q: G.q, r: G.r, x: G.x, y: G.y, f: G.f.map(([x, y]) => einschlag(G.i, G.q, x, y, G.k)) }; ev.push(e); const b = { k: G.k, f: e.f }; if (G.i >= 0) spiel.s[G.i].bericht.push(b); else { spiel.s[0].bericht.push({ ...b, q: G.q }); spiel.s[1].bericht.push({ ...b, q: G.q }); } }
  // Radar zählt erst, wenn aller Rauch verzogen ist – dann stimmen die Zahlen für beide
  for (const e of ev) if (e.k === 'granate') for (const f of e.f) if (f.nah) { let n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (a || b) n += besetzt(e.q, f.x + a, f.y + b); f.nah = undefined; spiel.s[e.p].wissen[f.x + ',' + f.y].n = n; f.n = n; }
  const tot = spiel.s.map((s) => s.einheiten.every(kaputt)); if (tot[0] || tot[1]) { spiel.sieger = tot[0] && tot[1] ? 2 : tot[0] ? 1 : 0; }
  return ev;
}

// =====================================================================
//  SICHT – was ein Handy wissen darf. Nie mehr als das.
// =====================================================================
export function sichtFuer(spiel, i) {
  const s = spiel.s[i], g = spiel.s[1 - i], ende = spiel.phase === 'ende';
  return { karte: spiel.karte, thema: spiel.thema, phase: spiel.phase, runde: spiel.runde, seite: i, sieger: spiel.sieger, zeit: spiel.zeit,
    ich: { name: s.name, einheiten: s.einheiten, karten: s.karten, schuss: s.einheiten ? schussZahl(spiel, i) : spiel.schuss + 1, glueck: s.glueck, attrappe: s.attrappe, hinweis: s.hinweis, wissen: s.wissen, sicht: s.sicht, plan: s.plan, entwurf: s.entwurf, bericht: s.bericht, statistik: s.statistik, hq: lebt(s, 'hq'), radar: lebt(s, 'radar') },
    er: { name: g.name, bereit: spiel.phase === 'aufbau' ? !!g.einheiten : spiel.phase === 'glueck' ? !!g.glueck : !!g.plan, hinweis: g.hinweis, spuren: g.spuren, gezogen: g.gezogen, kartenZahl: g.karten.length, glueck: g.glueck && { art: g.glueck.art, k: g.glueck.k, gut: g.glueck.gut, wert: g.glueck.wert }, tot: g.einheiten ? g.einheiten.filter(kaputt).map((u) => ({ id: u.id, x: u.x, y: u.y, r: u.r })) : [], einheiten: ende ? g.einheiten : null, statistik: ende ? g.statistik : null },
    aufMich: g.wissen };
}

// =====================================================================
//  COMPUTERGEGNER – rechnet nur mit dem, was ein Mensch auch sähe
// =====================================================================
export function botKarte(spiel, i) {
  const s = spiel.s[i], g = spiel.s[1 - i], q = 1 - i, K = spiel.karte, G = K.h[q], H = new Float64Array(K.sp * K.ze), ix = (x, y) => x + y * K.sp;
  const offen = []; for (const k in s.wissen) if (s.wissen[k].e === 'treffer') offen.push(k.split(',').map(Number));
  const alt = (r) => r < g.gezogen; const tab = new Float64Array(K.sp * K.ze).fill(1);
  for (const k in s.wissen) { const [x, y] = k.split(',').map(Number), w = s.wissen[k]; if (w.e === 'daneben') { tab[ix(x, y)] = alt(w.r) ? .3 : 0; if (w.n === 0 && !alt(w.r)) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (imFeld(K, x + a, y + b) && G[y + b][x + a] !== 'f') tab[ix(x + a, y + b)] *= .03; if (w.n > 0 && !alt(w.r)) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (imFeld(K, x + a, y + b) && (a || b) && G[y + b][x + a] !== 'f') tab[ix(x + a, y + b)] *= 1 + w.n * .6; } else if (w.e === 'wrack' || w.e === 'holz') tab[ix(x, y)] = 0; else if (w.e === 'flak') tab[ix(x, y)] = 1.6; else if (w.e === 'verlassen') tab[ix(x, y)] = .2; }
  for (const q of g.spuren) if (q.r >= spiel.runde - 2) for (let y = 0; y < K.ze; y++) for (let x = 0; x < K.sp; x++) if (Math.hypot(x - q.bis[0], y - q.bis[1]) < 2.6) tab[ix(x, y)] *= 2.5;
  for (const k in s.sicht) { const w = s.sicht[k], [x, y] = k.split(',').map(Number); if (w.b === 2 || w.r < g.gezogen) continue; if (s.wissen[k] && s.wissen[k].r >= w.r) continue; tab[ix(x, y)] *= w.b ? 40 : 0; }
  if (g.hinweis) for (const [x, y] of gebiet(g.hinweis)) tab[ix(x, y)] *= 3;
  const tr = new Set(offen.map(([x, y]) => ix(x, y))), tot = g.einheiten.filter(kaputt).map((u) => u.id);
  for (const id of AUFSTELLUNG[K.groesse]) { if (tot.includes(id)) continue; const L = alleLagen(K, G, id); for (const u of L) { const f = felder(u); let w = 1, h = 0; for (const [x, y] of f) { const n = ix(x, y); if (tr.has(n)) h++; else w *= Math.min(tab[n], 40); } if (!w) continue; w = w / L.length * Math.pow(25, h); for (const [x, y] of f) if (!tr.has(ix(x, y))) H[ix(x, y)] += w; } }
  for (let n = 0; n < H.length; n++) if (tr.has(n)) H[n] = 0; return H;
}
export function botPlan(spiel, i, staerke = 1, rnd = Math.random) {
  const s = spiel.s[i], K = spiel.karte, H = botKarte(spiel, i), ix = (x, y) => x + y * K.sp, summe = (f) => f.reduce((a, [x, y]) => a + H[ix(x, y)], 0); let karte = null, max = 0; for (const v of H) max = Math.max(max, v); if (!max) max = 1;
  const bestes = (L, fn) => { let b = null, bw = -1; for (const c of L) { const w = summe(fn(c)) * (1 + rnd() * .2); if (w > bw) { bw = w; b = c; } } return b; }; const ecken = (r) => { const l = []; for (let y = 0; y <= K.ze - 3; y++) for (let x = 0; x <= K.sp - 3; x++) l.push({ x, y }); return l; };
  const hand = [...s.karten]; const verletzt = s.einheiten.filter((u) => !kaputt(u) && u.t.some(Boolean) && u.t.length > 1); const jk = hand.includes('joker') ? 1 : 0, hat = (k) => hand.includes(k); const wahl = [];
  // Weglaufen nervt, wenn es dauernd passiert: selten, nie per Joker, mit langer Pause dazwischen
  const mut = staerke >= 1 ? .5 : staerke >= .6 ? .35 : .2, hoechstens = staerke >= .6 ? 2 : 1, darfWeg = hat('marsch') && (s.maersche || 0) < hoechstens && (!s.gezogen || spiel.runde - s.gezogen > 4) && rnd() < mut;
  if (verletzt.length && darfWeg) { const u = verletzt[0], L = []; for (let r = 0; r < 2; r++) for (let y = 0; y < K.ze; y++) for (let x = 0; x < K.sp; x++) if (marschOk(K, i, s.einheiten, u.id, { x, y, r }, s.attrappe)) { const a = mitte(u), b = mitte({ ...u, x, y, r }); L.push([Math.hypot(a[0] - b[0], a[1] - b[1]) + rnd(), { k: 'marsch', id: u.id, x, y, r }]); } if (L.length) { L.sort((a, b) => b[0] - a[0]); wahl.push([5, L[0][1]]); } }
  if (hat('teppich') || (jk && rnd() < .5)) { const l = []; for (let r = 0; r < 2; r++) for (let y = 0; y < K.ze; y++) for (let x = 0; x < K.sp; x++) { const c = { k: 'teppich', x, y, r }; if (teppichFelder(c).every(([a, b]) => imFeld(K, a, b))) l.push(c); } wahl.push([4, bestes(l, teppichFelder), hat('teppich') ? 0 : 1]); }
  if (hat('streu')) wahl.push([3.5, { k: 'streu', ...bestes(ecken(), gebiet) }]); if (hat('salve')) wahl.push([3, { k: 'salve' }]); if (hat('drohne')) wahl.push([2.5, { k: 'drohne', ...bestes(ecken(), gebiet) }]);
  if (hat('flak') && verletzt.length) { const f = felder(verletzt[0])[0]; wahl.push([3.2, { k: 'flak', x: Math.max(0, Math.min(K.sp - 3, f[0] - 1)), y: Math.max(0, Math.min(K.ze - 3, f[1] - 1)) }]); }
  if (hat('attrappe') && !s.attrappe) { for (let v = 0; v < 60; v++) { const c = { k: 'attrappe', x: Math.floor(rnd() * K.sp), y: Math.floor(rnd() * K.ze) }; if (!spiel.s[1 - i].wissen[c.x + ',' + c.y] && pruefePlan(spiel, i, { karte: c, schuss: [] })) { wahl.push([2, c]); break; } } }
  wahl.sort((a, b) => b[0] - a[0]); if (wahl.length) { karte = wahl[0][1]; if (wahl[0][2]) karte.joker = 1; }
  const l = []; for (let y = 0; y < K.ze; y++) for (let x = 0; x < K.sp; x++) { const w = H[ix(x, y)]; if (w > 0) l.push([staerke >= 1 ? w * (1 + rnd() * .1) : w / max * staerke + rnd() * (1 - staerke), x, y]); }
  l.sort((a, b) => b[0] - a[0]); const tf = karte && (karte.k === 'teppich' ? teppichFelder(karte) : karte.k === 'streu' ? gebiet(karte) : []) || []; const n = schussZahl(spiel, i, karte && karte.k), schuss = []; for (const [, x, y] of l) { if (schuss.length >= n) break; if (tf.some(([a, b]) => a === x && b === y)) continue; if (schuss.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 2) && max < 1 && rnd() < .7) continue; schuss.push([x, y]); }
  return pruefePlan(spiel, i, { schuss, karte }) || { schuss, karte: null };
}
