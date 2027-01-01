// =====================================================================
//  START – welches Gerät bin ich?
// =====================================================================
import { Tisch, LOGO } from './tisch.js';
import { Handy } from './handy.js';
import { Funkgeraet, kurzschluss, codeOk } from './netz.js';
import { laden, vergiss } from './leitung.js';
import { svg } from './zeichen.js';
import { wecke } from './ton.js';
import { hilfe } from './hilfe.js';
const app = document.getElementById('app'); let jetzt = null, probe = null;
const lies = (k, d = '') => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, merke = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
const schluessel = () => { let k = lies('planquadrat-key'); if (!k) { k = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); merke('planquadrat-key', k); } return k; };
const raeume = () => { if (jetzt) jetzt.ende(); if (probe) probe.ende(); jetzt = probe = null; app.innerHTML = ''; app.className = ''; };
const sauber = () => history.replaceState(null, '', location.pathname + location.search);
const nurProbe = !!window.PQ_NUR_PROBE, klein = () => Math.min(innerWidth, innerHeight) < 600;

function anfang(fehler = '') {
  raeume(); const alt = nurProbe ? null : laden(), k = klein(); app.className = 'start';
  const tisch = `<button class="wahlkarte emaille neutral" data-w="tisch">${svg('hq')}<span><b>Das ist der Tisch</b>Tablet in die Mitte legen. Hier sehen alle die Landschaft.</span></button>`, handy = `<form class="wahlkarte emaille t0" data-w="handy">${svg('spaeher')}<span><b>Das ist mein Handy</b>QR-Code vom Tablet scannen oder Code eintippen.</span><div class="code-ein"><input name="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" aria-label="Code vom Tablet"><button>Los</button></div></form>`;
  app.innerHTML = `<main>${LOGO}<p class="unter">Schiffe versenken, nur auf Land. Ein Tablet in der Mitte, zwei Handys mit Geheimnissen.</p>${fehler ? `<p class="fehler" role="alert">${fehler}</p>` : ''}${alt ? `<button class="wahlkarte emaille t1" data-w="weiter">${svg('weiter')}<span><b>Partie fortsetzen</b>${alt.spiel.s.map((s) => s.name).join(' gegen ').replace(/[<>&]/g, '')}, Runde ${alt.spiel.runde}</span></button>` : ''}<div class="wahlen">${k ? handy + tisch : tisch + handy}</div><button class="zweit" data-w="probe">${svg('joker')} Allein ausprobieren, gegen den Computer</button><button class="zweit" data-w="hilfe">So geht’s</button></main>`;
  app.querySelector('[data-w=hilfe]').onclick = () => { const d = document.createElement('div'); d.className = 'blatt fest'; d.innerHTML = `<div>${hilfe()}<button class="haupt">Alles klar</button></div>`; app.append(d); d.onclick = (e) => { if (e.target === d || e.target.closest('button')) d.remove(); }; }; if (nurProbe) app.querySelector('.wahlen').outerHTML = '<p class="unter">Diese Vorschau läuft auf einem Gerät, gegen den Computer. Zu dritt, also Tablet und zwei Handys, geht es über GitHub Pages.</p>';
  const ti = app.querySelector('[data-w=tisch]'); if (ti) ti.onclick = () => { wecke(); vergiss(); tischAuf(); }; app.querySelector('[data-w=probe]').onclick = () => { wecke(); probieren(); }; const w = app.querySelector('[data-w=weiter]'); if (w) w.onclick = () => { wecke(); tischAuf(alt); };
  const f = app.querySelector('form'); if (!f) return; const i = f.code; i.oninput = () => { i.value = i.value.toUpperCase().replace(/[^A-Z]/g, ''); }; f.onsubmit = (e) => { e.preventDefault(); wecke(); const c = i.value.toUpperCase(); if (!codeOk(c)) { i.focus(); i.classList.remove('falsch'); void i.offsetWidth; i.classList.add('falsch'); return; } beitreten(c, 0); };
}
function tischAuf(alt) { raeume(); const el = document.createElement('div'); app.append(el); try { jetzt = new Tisch(el, { alt, raus: () => anfang() }); } catch (e) { console.error(e); anfang('Die 3D-Ansicht startet hier nicht. Dein Browser braucht WebGL.'); } window.PQ = jetzt; }
function beitreten(code, seite) {
  raeume(); history.replaceState(null, '', location.pathname + location.search + '#' + code + (seite ? '-r' : '-b')); let name = lies('planquadrat-name');
  const los = () => { const el = document.createElement('div'); app.append(el); jetzt = new Handy(el, { funk: (h) => new Funkgeraet(code, { hallo: () => ({ key: schluessel(), name, seite }), nachricht: (m) => h.nachricht(m), status: (s, t) => h.status(s, t) }) }); jetzt.fragName = () => fragen(name, (n) => { name = n; merke('planquadrat-name', n); jetzt.senden({ t: 'name', name: n }); }); window.PQH = jetzt; wach(); };
  if (name) los(); else fragen('', (n) => { name = n; merke('planquadrat-name', n); los(); }, 1);
}
function fragen(alt, ok, muss) { const d = document.createElement('div'); d.className = 'namensfrage'; d.innerHTML = `<form class="emaille neutral"><h3>Wie heißt du?</h3><input name="n" maxlength="12" autocomplete="off" value="" placeholder="Name" aria-label="Dein Name"><button>Los</button></form>`; app.append(d); const i = d.querySelector('input'); i.value = alt; setTimeout(() => i.focus(), 60); d.querySelector('form').onsubmit = (e) => { e.preventDefault(); wecke(); const n = i.value.replace(/[<>&"']/g, '').trim(); if (!n) return i.focus(); d.remove(); ok(n); }; if (!muss) d.onclick = (e) => { if (e.target === d) d.remove(); }; }
let wl = null; async function wach() { const an = async () => { try { if (!document.hidden && navigator.wakeLock && (!wl || wl.released)) wl = await navigator.wakeLock.request('screen'); } catch (e) { } }; an(); document.addEventListener('visibilitychange', an); addEventListener('pointerdown', an); }

// Alles auf einem Gerät, gegen den Computer
function probieren() {
  raeume(); app.className = 'probe zeigt-handy'; app.innerHTML = '<div class="p-tisch"><div></div></div><div class="p-handy"><div></div></div><div class="umschalter"><button data-w="tisch">Tisch</button><button data-w="handy">Handy</button></div>'; const zeig = (w) => { app.classList.toggle('zeigt-tisch', w === 'tisch'); app.classList.toggle('zeigt-handy', w === 'handy'); app.querySelectorAll('.umschalter button').forEach((b) => b.classList.toggle('an', b.dataset.w === w)); };
  app.querySelectorAll('.umschalter button').forEach((b) => b.onclick = () => zeig(b.dataset.w)); try { jetzt = new Tisch(app.querySelector('.p-tisch > div'), { lokal: 1, netz: false, raus: () => anfang(), beiPhase: (p) => zeig(p === 'aufbau' || p === 'plan' ? 'handy' : 'tisch') }); } catch (e) { console.error(e); return anfang('Die 3D-Ansicht startet hier nicht. Dein Browser braucht WebGL.'); }
  window.PQ = jetzt; jetzt.L.computer(1); let puls; probe = new Handy(app.querySelector('.p-handy > div'), { leise: true, funk: (h) => { const [a, b] = kurzschluss(); jetzt.L.kunft(b); a.onmsg = (m) => { if (m.t !== 'puls') { h.status('da'); h.nachricht(m); } }; a.send({ t: 'hi', v: 1, key: schluessel(), name: lies('planquadrat-name', 'Du'), seite: 0 }); puls = setInterval(() => a.send({ t: 'puls' }), 1500); return { send: (m) => a.send(m), zu: () => clearInterval(puls) }; } }); window.PQH = probe; zeig('handy'); wach();
}
function weg() { const m = /^#([A-Z]{4})(?:-([br]))?$/i.exec(location.hash); if (m && codeOk(m[1].toUpperCase())) return beitreten(m[1].toUpperCase(), m[2] === 'r' ? 1 : 0); if (location.hash === '#probe') return probieren(); if (location.hash) sauber(); anfang(); }
addEventListener('hashchange', weg); document.addEventListener('gesturestart', (e) => e.preventDefault()); document.addEventListener('dblclick', (e) => e.preventDefault());
(document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('700 20px "Barlow Condensed"'), document.fonts.load('600 20px "Barlow Condensed"')]), new Promise((o) => setTimeout(o, 1200))]) : Promise.resolve()).then(weg, weg);
if ('serviceWorker' in navigator && location.protocol === 'https:' && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
