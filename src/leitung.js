// =====================================================================
//  LEITUNG – der Spielleiter auf dem Tablet: Plätze, Phasen, Uhr, Speichern
// =====================================================================
import * as R from './regeln.js';
import { neuerCode } from './netz.js';
const SPEICHER = 'planquadrat-tisch';
const sauber = (s, d) => String(s || '').replace(/[<>&"']/g, '').trim().slice(0, 12) || d;
export const laden = () => { try { const d = JSON.parse(localStorage.getItem(SPEICHER)); return d && d.v === R.VERSION && d.spiel && d.spiel.runde > 0 && d.spiel.sieger === null && Date.now() - d.zeit < 864e5 * 3 ? d : null; } catch (e) { return null; } };
export const vergiss = () => { try { localStorage.removeItem(SPEICHER); } catch (e) { } };

export class Leitung {
  constructor(buehne, alt) { // buehne = die Anzeige; muss karteNeu, phase, glueckZeigen, abspielen, plaetze, uhr kennen
    this.b = buehne; this.e = Object.assign({ groesse: 'normal', zeit: 60, thema: 'sommer', staerke: 1 }, lies('planquadrat-regeln'), alt && alt.e); this.code = alt ? alt.code : neuerCode(); this.platz = [null, null]; this.rest = 0; this.pause = false; this.dauer = 0; this.nr = 0;
    if (alt) { this.spiel = alt.spiel; this.platz = alt.platz.map((p) => p && { ...p, h: null }); } else this.spiel = R.neuesSpiel(this.e);
    this.takt = setInterval(() => this.tick(), 200); this.zuletzt = performance.now();
  }
  ende() { clearInterval(this.takt); for (const p of this.platz) if (p && p.h) p.h.zu(); }
  sichern() { try { localStorage.setItem(SPEICHER, JSON.stringify({ v: R.VERSION, zeit: Date.now(), code: this.code, e: this.e, spiel: this.sicherStand || this.spiel, platz: this.platz.map((p) => p && { key: p.key, name: p.name, bot: p.bot }) })); localStorage.setItem('planquadrat-regeln', JSON.stringify(this.e)); } catch (e) { } }
  regel(k, v) { if (this.spiel.phase !== 'aufbau') return; this.e[k] = v; if (k === 'zeit' || k === 'staerke') { this.spiel.zeit = this.e.zeit; this.alle(); } else this.neueKarte(k === 'thema'); this.sichern(); }
  neueKarte(nurThema) { const k = this.spiel.karte; this.spiel = R.neuesSpiel({ ...this.e, ...(nurThema ? { karte: k } : {}) }); this.nr++; this.platz.forEach((p, i) => { if (p) { this.spiel.s[i].name = p.name; if (p.bot) this.botStellung(i); } }); this.b.karteNeu(); this.b.phase(); this.alle(); }

  // ---------- Plätze ----------
  kunft(h) { h.onmsg = (m) => {
    if (m.t === 'hi') {
      if (m.v !== R.VERSION) return h.send({ t: 'nein', s: 'Tablet und Handy haben verschiedene Versionen. Lade die Seite auf beiden neu.' }); const key = String(m.key || '').slice(0, 24); let i = this.platz.findIndex((p) => p && p.key === key); const mitten = this.spiel.runde > 0 || this.spiel.phase !== 'aufbau';
      if (i < 0) { const w = m.seite === 1 ? 1 : 0, frei = (q) => !this.platz[q] || (!mitten && this.platz[q].bot && m.seite === q) || (!this.platz[q].bot && !(this.platz[q].h && this.platz[q].h.offen)); i = frei(w) ? w : frei(1 - w) ? 1 - w : -1; if (i < 0) return h.send({ t: 'nein', s: 'An diesem Tisch sitzen schon zwei Spieler.' }); }
      const alt = this.platz[i]; if (alt && alt.h && alt.h !== h) { alt.h.onweg = null; alt.h.zu(); } const name = sauber(m.name, i ? 'Rot' : 'Blau'); this.platz[i] = { key, name, h, bot: 0 }; this.spiel.s[i].name = name; h.onweg = () => { if (this.platz[i] && this.platz[i].h === h) { this.platz[i].h = null; this.b.plaetze(); } }; h.platz = i; this.b.plaetze(1, i); this.sende(i); this.alle(1 - i); this.sichern(); return; }
    if (m.t === 'puls') return h.send({ t: 'puls' }); const i = h.platz; if (i == null || !this.platz[i] || this.platz[i].h !== h) return; this.vomHandy(i, m); }; }
  computer(i, an = true) { if (an) { this.platz[i] = { key: 'bot', name: 'Computer', bot: 1, h: null }; this.spiel.s[i].name = 'Computer'; if (this.spiel.phase === 'aufbau') this.botStellung(i); } else { this.platz[i] = null; this.spiel.s[i].name = ''; this.spiel.s[i].einheiten = null; } this.b.plaetze(); this.alle(); this.startWennBereit(); }
  botStellung(i) { R.setzeStellung(this.spiel, i, R.zufallsStellung(this.spiel.karte, i)); }
  da(i) { const p = this.platz[i]; return !!p && (p.bot || (p.h && p.h.offen && performance.now() - p.h.gehoert < 12000) || p.lokal); }

  // ---------- Senden ----------
  sende(i) { const p = this.platz[i]; if (!p || !p.h) return; const s = this.zeigStand ? { ...this.zeigStand[i], phase: 'zeig' } : R.sichtFuer(this.spiel, i); p.h.send({ t: 'stand', s, rest: Math.ceil(this.rest / 1000), pause: this.pause, nr: this.nr, dran: this.spiel.phase === 'glueck' }); }
  alle(nur) { for (let i = 0; i < 2; i++) if (nur == null || nur === i) this.sende(i); }
  fx(i, m) { const p = this.platz[i]; if (p && p.h) p.h.send({ t: 'fx', ...m }); }

  // ---------- Was die Handys wollen ----------
  vomHandy(i, m) { const S = this.spiel, s = S.s[i];
    if (m.t === 'name') { s.name = this.platz[i].name = sauber(m.name, i ? 'Rot' : 'Blau'); this.b.plaetze(); this.alle(); }
    else if (m.t === 'stellung' && S.phase === 'aufbau') { if (m.nr !== this.nr) return this.sende(i); if (R.setzeStellung(S, i, m.l)) { this.b.plaetze(); this.alle(); this.startWennBereit(); } else this.sende(i); }
    else if (m.t === 'umbauen' && S.phase === 'aufbau') { s.einheiten = null; this.b.plaetze(); this.alle(); }
    else if (m.t === 'dreh' && S.phase === 'glueck' && !s.glueck) this.b.drehVomHandy(i, m.art === 'wurf' ? 'wurf' : 'rad');
    else if (m.t === 'entwurf' && S.phase === 'plan' && !s.plan) { s.entwurf = R.pruefePlan(S, i, m.p); }
    else if (m.t === 'plan' && S.phase === 'plan' && m.runde === S.runde) { const p = R.pruefePlan(S, i, m.p); if (p) { s.plan = p; this.b.plaetze(); this.alle(); this.weiterWennGeplant(); } }
    else if (m.t === 'planweg' && S.phase === 'plan') { s.entwurf = s.plan; s.plan = null; this.b.plaetze(); this.alle(); }
    else if (m.t === 'nochmal' && S.phase === 'ende') { this.platz[i].nochmal = 1; this.b.plaetze(); if (this.platz.every((p) => p && (p.bot || p.nochmal))) this.revanche(); else this.alle(); }
  }
  startWennBereit() { if (this.spiel.phase === 'aufbau' && this.spiel.s.every((s) => s.einheiten) && this.platz.every(Boolean)) { clearTimeout(this.st); this.st = setTimeout(() => { if (this.spiel.phase === 'aufbau' && this.spiel.s.every((s) => s.einheiten)) this.runde(); }, 1400); } }
  revanche() { this.platz.forEach((p) => { if (p) p.nochmal = 0; }); this.zeigStand = null; this.neueKarte(); }

  // ---------- Ablauf ----------
  runde() { R.neueRunde(this.spiel); this.zeigStand = null; this.sicherStand = null; this.rest = 25000; this.b.phase(); this.alle(); this.sichern(); }
  gluecksfall(i, art, wert) { const e = R.glueck(this.spiel, i, art, wert); this.b.plaetze(); this.alle(); if (this.spiel.s.every((s) => s.glueck)) { clearTimeout(this.gt); this.gt = setTimeout(() => this.planen(), this.tempo ? 50 : 3000); } return e; }
  planen() { const S = this.spiel; if (S.phase !== 'glueck') return; S.phase = 'plan'; this.rest = S.zeit ? S.zeit * 1000 : 0; this.b.phase(); this.alle(); this.sichern(); this.platz.forEach((p, i) => { if (p && p.bot) setTimeout(() => { if (S === this.spiel && S.phase === 'plan' && !S.s[i].plan) { S.s[i].plan = R.botPlan(S, i, this.e.staerke); this.b.plaetze(); this.alle(); this.weiterWennGeplant(); } }, this.tempo ? 10 : 2500 + Math.random() * 3500); }); }
  weiterWennGeplant() { if (this.spiel.phase === 'plan' && this.spiel.s.every((s) => s.plan)) { clearTimeout(this.wt); this.wt = setTimeout(() => this.auswerten(), this.tempo ? 10 : 900); } }
  async auswerten() { const S = this.spiel; if (S.phase !== 'plan') return; for (let i = 0; i < 2; i++) if (!S.s[i].plan) S.s[i].plan = S.s[i].entwurf || { schuss: [], karte: null };
    this.sicherStand = JSON.parse(JSON.stringify(S)); this.zeigStand = [0, 1].map((i) => JSON.parse(JSON.stringify(R.sichtFuer(S, i)))); this.rest = 0; const ev = R.auswerten(S); this.b.phase(); this.alle(); await this.b.abspielen(ev); if (S !== this.spiel) return;
    this.zeigStand = null; this.sicherStand = null; if (S.sieger !== null) { S.phase = 'ende'; vergiss(); this.b.phase(); this.alle(); } else this.runde(); }
  tick() { const jetzt = performance.now(), dt = Math.min(1000, jetzt - this.zuletzt); this.zuletzt = jetzt; const S = this.spiel; const fehlt = [0, 1].filter((i) => this.platz[i] && !this.da(i)); if (String(fehlt) !== this._f) { this._f = String(fehlt); this.b.plaetze(); } const steht = this.pause || (fehlt.length && S.phase !== 'aufbau' && S.phase !== 'ende');
    if (steht !== this._s) { this._s = steht; this.b.uhr(); this.alle(); }
    if (steht) return; if ((S.phase === 'plan' && S.zeit) || S.phase === 'glueck') { const v = this.rest; this.rest -= dt; if (Math.ceil(v / 1000) !== Math.ceil(this.rest / 1000)) { this.b.uhr(); if (S.phase === 'plan') for (let i = 0; i < 2; i++) this.fx(i, { k: 'uhr', s: Math.max(0, Math.ceil(this.rest / 1000)) }); } if (this.rest <= 0) { if (S.phase === 'plan') this.auswerten(); else { this.rest = 1e9; this.b.zeitUmGlueck(); } } } }
  pausiere(an) { this.pause = an; this.b.uhr(); this.alle(); }
  // Nach einem Neuladen des Tablets: in der gespeicherten Phase weitermachen
  fortsetzen() { const S = this.spiel; if (S.phase === 'zeig') S.phase = 'plan'; if (S.phase === 'plan') { this.rest = S.zeit ? S.zeit * 1000 : 0; this.platz.forEach((p, i) => { if (p && p.bot && !S.s[i].plan) S.s[i].plan = R.botPlan(S, i, this.e.staerke); }); } if (S.phase === 'glueck') this.rest = 25000; this.b.phase(); this.weiterWennGeplant(); if (S.phase === 'glueck' && S.s.every((s) => s.glueck)) this.gt = setTimeout(() => this.planen(), 1500); }
}
function lies(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
