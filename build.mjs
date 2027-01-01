// Baut alles zu einer einzigen Datei: dist/index.html
import { build } from 'esbuild'; import fs from 'fs';
const f = (p, g, n) => `@font-face{font-family:"${n}";font-weight:${g};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource/' + p).toString('base64')}) format("woff2")}`;
const schrift = f('barlow-condensed/files/barlow-condensed-latin-600-normal.woff2', 600, 'Barlow Condensed') + f('barlow-condensed/files/barlow-condensed-latin-700-normal.woff2', 700, 'Barlow Condensed') + f('barlow-condensed/files/barlow-condensed-latin-800-normal.woff2', 800, 'Barlow Condensed') + f('barlow/files/barlow-latin-500-normal.woff2', 500, 'Barlow') + f('barlow/files/barlow-latin-600-normal.woff2', 600, 'Barlow');
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: ['safari16', 'chrome108'], write: false, legalComments: 'none' }); const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = (await build({ entryPoints: ['src/stil.css'], minify: true, write: false })).outputFiles[0].text; fs.mkdirSync('dist', { recursive: true });
const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Planquadrat</title>
<meta name="description" content="Schiffe versenken, nur auf Land. Ein Tablet in der Mitte, zwei Handys mit Geheimnissen.">
<meta name="theme-color" content="#1a5044">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Planquadrat">
<!--KOPF-->
<style>${schrift}${css}</style>
<script>
// Als App auf dem Home-Bildschirm meldet iOS die Höhe ohne Statusleiste, obwohl die Seite dahinter beginnt. Dann bliebe unten ein Streifen frei.
window.vollHoehe = function () {
  var h = innerHeight, d = document.documentElement;
  if (navigator.standalone === true) { var g = Math.max(screen.width, screen.height), k = Math.min(screen.width, screen.height), v = h > innerWidth ? g : k, o = parseFloat(getComputedStyle(d).getPropertyValue('--oben')); if (v > h && v - h < 130 && (isNaN(o) || o > 0)) h = v; d.style.setProperty('--H', h + 'px'); }
  return h;
};
vollHoehe(); ['resize', 'orientationchange', 'pageshow', 'load'].forEach(function (e) { addEventListener(e, function () { vollHoehe(); setTimeout(vollHoehe, 350); }); }); document.addEventListener('visibilitychange', vollHoehe); document.addEventListener('focusout', function () { setTimeout(vollHoehe, 350); });
</script>
</head>
<body>
<div id="app"></div>
<noscript>Planquadrat braucht JavaScript.</noscript>
<script>window.addEventListener('error',function(e){var a=document.getElementById('app');if(a&&!a.children.length)a.innerHTML='<p style="padding:30px">Das Spiel ist beim Start gestolpert: '+(e.message||'unbekannt')+'</p>'});</script>
<script>${js}</script>
</body>
</html>
`;
fs.writeFileSync('dist/index.html', html.replace('<!--KOPF-->', '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="icon" href="icon-192.png">')); fs.writeFileSync('dist/artefakt.html', html.replace('<!--KOPF-->\n', '<script>window.PQ_NUR_PROBE=1</script>\n').replace('<title>Planquadrat</title>', '<title>Planquadrat</title>\n<meta name="claude:search" content="Planquadrat ist ein Strategiespiel im Stil von Schiffe versenken, nur auf Land. Truppen verstecken, am Glücksrad Karten gewinnen, geheim Granaten setzen und die Einschläge auf einer 3D-Miniaturlandschaft mit Eisenbahn ansehen. Diese Seite ist die Vorschau für ein Gerät, gegen den Computer.">')); console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB');
