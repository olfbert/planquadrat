import { EINHEITEN, KARTEN, PECH } from './regeln.js';
import { svg } from './zeichen.js';
export const hilfe = () => `<h3>So geht’s</h3>
<p>Jeder versteckt seine Truppen auf seiner Hälfte der Landschaft. Wer zuerst alle feindlichen Einheiten zerstört, gewinnt. Das Tablet zeigt nur, was beide sehen dürfen. Was wo steht, weiß nur dein Handy.</p>
<p>Links auf dem Tisch ist Blau, rechts ist Rot, dazwischen der Fluss. Die Karte auf dem Handy liegt genauso und zeigt immer eine der beiden Hälften.</p>
<h4>Jede Runde</h4><ol><li><b>Glück:</b> Dreh am Tablet das Rad. Helle Felder geben dir Karten, dunkle sind Pech. Oder nimm den Würfel: kleinere Gewinne, aber nie Pech.</li><li><b>Befehle:</b> Setz am Handy geheim deine Granaten, dazu höchstens eine Karte. Dann drück den roten Knopf.</li><li><b>Einschläge:</b> Beide Seiten feuern gleichzeitig. Erst wird gefahren, dann schlägt es ein.</li></ol>
<h4>Deine Einheiten</h4>${Object.values(EINHEITEN).map((e) => `<div class="hz">${svg(e.id)}<span><b>${e.name}</b>${e.kann}</span></div>`).join('')}
<h4>Gelände</h4><p>Fahrzeuge brauchen Wiese, Acker oder Straße. Infanterie und Spähtrupp dürfen auch in Wald und Dorf. Wasser und Fels sind gesperrt.</p>
<h4>Zahlen auf der Zielkarte</h4><p>Nach einem Fehlschuss zählt dein Radar, wie viele der 8 Nachbarfelder gerade besetzt sind. Truppen im Wald hört es nicht.</p>
<h4>Karten vom Rad</h4>${Object.entries(KARTEN).map(([k, v]) => `<div class="hz">${svg(k)}<span><b>${v.name}</b>${v.text}.</span></div>`).join('')}
<h4>Pech</h4>${Object.entries(PECH).map(([k, v]) => `<div class="hz">${svg(k)}<span><b>${v.name}</b>${v.text}.</span></div>`).join('')}`;
