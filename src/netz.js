// =====================================================================
//  NETZ – PeerJS/WebRTC. Das Tablet ist Gastgeber, Handys wählen sich ein.
// =====================================================================
import { Peer } from 'peerjs';
import { VERSION } from './regeln.js';
const VOR = 'planquadrat-v' + VERSION + '-';
const ABC = 'ABCDEFGHJKLMNPRSTUVWXYZ';
export const neuerCode = () => Array.from({ length: 4 }, () => ABC[(Math.random() * ABC.length) | 0]).join('');
export const codeOk = (c) => /^[A-HJ-NPR-Z]{4}$/.test(c);
const einstellung = () => window.PQ_PEER || { debug: 0 };

// Gemeinsame Hülle: send(m), onmsg(m), onweg()
function huelle(c) {
  const h = { offen: true, gehoert: performance.now(), send(m) { try { if (c.open) c.send(JSON.stringify(m)); } catch (e) { } }, zu() { h.offen = false; try { c.close(); } catch (e) { } }, onmsg: null, onweg: null };
  c.on('data', (d) => { h.gehoert = performance.now(); let m; try { m = typeof d === 'string' ? JSON.parse(d) : d; } catch (e) { return; } if (m && typeof m === 'object' && h.onmsg) h.onmsg(m); });
  const weg = () => { if (!h.offen) return; h.offen = false; h.onweg && h.onweg(); }; c.on('close', weg); c.on('error', weg); return h;
}
// Direkte Leitung im selben Gerät (Probemodus)
export function kurzschluss() { const a = { offen: true, gehoert: 0 }, b = { offen: true, gehoert: 0 }; const mach = (x, y) => { x.send = (m) => { const s = JSON.stringify(m); setTimeout(() => { y.gehoert = performance.now(); y.onmsg && y.onmsg(JSON.parse(s)); }, 0); }; x.zu = () => { x.offen = y.offen = false; setTimeout(() => y.onweg && y.onweg(), 0); }; }; mach(a, b); mach(b, a); return [a, b]; }

export class Gastgeber {
  constructor(code, { anKunft, status }) { this.code = code; this.anKunft = anKunft; this.status = status || (() => { }); this.versuch = 0; this.aus = false; this.oeffne(); }
  oeffne() {
    if (this.aus) return; this.status('verbindet'); let p; try { p = this.peer = new Peer(VOR + this.code, einstellung()); } catch (e) { return this.status('geht-nicht', 'Dieser Browser kann keine direkte Verbindung aufbauen.'); }
    p.on('open', () => { this.versuch = 0; this.status('offen'); });
    p.on('connection', (c) => { const h = huelle(c); c.on('open', () => { }); this.anKunft(h); });
    p.on('disconnected', () => { if (this.aus || p.destroyed) return; this.status('verbindet'); setTimeout(() => { try { if (!p.destroyed && p.disconnected && !this.aus) p.reconnect(); } catch (e) { } }, 1500); });
    p.on('error', (e) => { if (this.aus || p !== this.peer) return; if (e.type === 'peer-unavailable') return; if (e.type === 'browser-incompatible') return this.status('geht-nicht', 'Dieser Browser kann keine direkte Verbindung aufbauen.');
      this.versuch++; this.status('verbindet', e.type === 'unavailable-id' ? 'Raum wird wieder geöffnet …' : 'Kein Netz? Neuer Versuch …'); if (e.type === 'unavailable-id' || e.type === 'server-error' || e.type === 'socket-error' || e.type === 'socket-closed' || e.type === 'network') { if (p.open) return; try { p.destroy(); } catch (q) { } clearTimeout(this.t); this.t = setTimeout(() => this.oeffne(), Math.min(8000, 1200 + this.versuch * 700)); } });
  }
  zu() { this.aus = true; clearTimeout(this.t); try { this.peer && this.peer.destroy(); } catch (e) { } }
}

// Handy: hält die Leitung und wählt sich bei Abbruch selbst wieder ein
export class Funkgeraet {
  constructor(code, { hallo, nachricht, status }) { Object.assign(this, { code, hallo, nachricht, status }); this.an = true; this.v = 0; this.waehle(); this.puls = setInterval(() => this.pruefe(), 1500); this.wach = () => { if (!document.hidden && this.an) { if (!this.h || !this.h.offen || performance.now() - this.h.gehoert > 4000) this.neu(0); else this.h.send({ t: 'puls' }); } }; document.addEventListener('visibilitychange', this.wach); addEventListener('online', this.wach); }
  waehle() {
    if (!this.an) return; clearTimeout(this.t); const nr = ++this.v; this.status(this.schonmal ? 'weg' : 'verbindet'); let p; try { p = this.peer = new Peer(einstellung()); } catch (e) { return this.status('geht-nicht', 'Dieser Browser kann keine direkte Verbindung aufbauen.'); }
    const nochmal = (t, ms) => { if (nr !== this.v || !this.an) return; if (t) this.status(this.schonmal ? 'weg' : 'verbindet', t); this.neu(ms); }; this.frist = setTimeout(() => nochmal('Keine Antwort vom Tablet. Ich versuche es weiter.', 300), 12000);
    p.on('open', () => { if (nr !== this.v) return; const c = p.connect(VOR + this.code, { reliable: true, serialization: 'raw' }), h = huelle(c); c.on('open', () => { if (nr !== this.v) return; clearTimeout(this.frist); this.h = h; h.gehoert = performance.now(); h.onmsg = (m) => { if (m.t === 'puls') return; if (m.t === 'nein') { this.an = false; this.status('nein', m.s); return; } this.schonmal = 1; this.status('da'); this.nachricht(m); }; h.onweg = () => nochmal('', 900); h.send({ t: 'hi', v: VERSION, ...this.hallo() }); }); });
    p.on('error', (e) => nochmal(e.type === 'peer-unavailable' ? 'Das Tablet ist gerade nicht erreichbar. Ich versuche es weiter.' : e.type === 'browser-incompatible' ? 'Dieser Browser kann keine direkte Verbindung aufbauen.' : 'Kein Netz. Ich versuche es weiter.', 1800));
  }
  neu(ms) { clearTimeout(this.t); clearTimeout(this.frist); this.v++; const p = this.peer; this.h = null; try { p && p.destroy(); } catch (e) { } this.t = setTimeout(() => this.waehle(), ms); this.status(this.schonmal ? 'weg' : 'verbindet'); }
  pruefe() { if (!this.an || !this.h) return; this.h.send({ t: 'puls' }); if (performance.now() - this.h.gehoert > 9000 && !document.hidden) this.neu(0); }
  send(m) { if (this.h) this.h.send(m); }
  zu() { this.an = false; clearInterval(this.puls); clearTimeout(this.t); clearTimeout(this.frist); document.removeEventListener('visibilitychange', this.wach); removeEventListener('online', this.wach); try { this.peer && this.peer.destroy(); } catch (e) { } }
}
