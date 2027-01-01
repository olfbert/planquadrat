# PLANQUADRAT

Schiffe versenken, nur auf Land. Ein Tablet liegt als 3D-Miniaturlandschaft in der Mitte, zwei Spieler geben am eigenen Handy geheim ihre Befehle.

**Spielen:** https://olfbert.github.io/planquadrat/

![Der Tisch](bilder/tisch.jpg)

## So startet ihr

1. Seite auf dem Tablet öffnen und „Das ist der Tisch“ tippen.
2. Jeder scannt mit der Handykamera einen der beiden QR-Codes (oder tippt den Code ein).
3. Truppen aufstellen, „Stellung beziehen“, los.

Ist nur ein Handy da, spielt der Computer die andere Seite. Mit „Allein ausprobieren“ läuft alles auf einem Gerät.

## Eine Runde

1. **Glück:** Am Tablet das Glücksrad anstoßen (große Gewinne, aber auch Pech) oder würfeln (kleinere Gewinne, nie Pech).
2. **Befehle:** Geheim am Handy Granaten setzen, dazu höchstens eine Karte.
3. **Einschläge:** Beide feuern gleichzeitig, das Tablet spielt alles ab. Erst wird gefahren, dann schlägt es ein.

Wer zuerst alle feindlichen Einheiten zerstört, gewinnt.

| Handy: zielen | Handy: eigene Stellung |
|---|---|
| ![Zielen](bilder/handy-ziel.jpg) | ![Stellung](bilder/handy-stellung.jpg) |

## Technik

Eine einzige Datei (`index.html`), nichts wird nachgeladen. Die Geräte sprechen direkt miteinander (WebRTC über PeerJS), das Tablet ist Gastgeber. Die Handys bekommen nur ihre eigene Sicht geschickt. Die Partie wird auf dem Tablet gespeichert und lässt sich nach einem Neuladen fortsetzen.

Quelltext in `src/`, bauen mit `npm install && node build.mjs`.
