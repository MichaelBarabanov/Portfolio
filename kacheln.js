/* Bewegte Leistungskacheln auf der Startseite. In Ruhe steht jede Kachel am
   Anfang, das Gold ist gedämpft. Mit der Maus oder per Tastatur leuchtet das
   Gold auf und die Szene läuft. Beim Verlassen spult sie von der aktuellen
   Stelle zurück. Auf Geräten ohne Maus läuft die Kachel, die gerade in der
   Bildschirmmitte steht. Ohne Skript bleiben es reine Textkacheln, bei
   reduzierter Bewegung steht gleich das Endbild. */
(function () {
  var flaechen = document.querySelectorAll('.leistung-bild[data-bild]');
  if (!flaechen.length) return;

  var NS = 'http://www.w3.org/2000/svg';
  var BREITE = 480, HOEHE = 232;
  var TINTE = '#0f1f3d', FELD = '#1a2d52', SPUR = '#26385c', RAND = '#33476f';
  var GRAU = [169, 183, 208], WEISS = [255, 255, 255], DUNKEL = [15, 31, 61];
  var GOLD = [215, 167, 61], MATT = [112, 106, 92];

  function el(eltern, name, werte, text) {
    var e = document.createElementNS(NS, name);
    for (var k in werte) e.setAttribute(k, werte[k]);
    if (text !== undefined) e.textContent = text;
    eltern.appendChild(e);
    return e;
  }
  function set(e, werte) { for (var k in werte) e.setAttribute(k, werte[k]); }
  function klemm(x) { return Math.max(0, Math.min(1, x)); }
  function weich(t, start, dauer) {
    var x = klemm((t - start) / dauer);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function mische(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
  function rgb(a) { return 'rgb(' + a.map(Math.round).join(',') + ')'; }
  function euro(x) { return x.toFixed(2).replace('.', ',') + ' €'; }

  /* Jede Szene liefert eine Funktion (t, gold). Sie hängt nur von t ab, darum
     läuft sie vorwärts und rückwärts gleich. */
  var szenen = {
    /* Leere Preise und fehlende Bilder füllen sich Zeile für Zeile. */
    artikelimport: function (s) {
      var daten = [['Lampe', 39.9], ['Stuhl', 89], ['Tisch', 249], ['Regal', 129]];
      var kopf = { y: 35, 'font-size': 15, fill: rgb(GRAU) };
      set(el(s, 'text', kopf, 'Artikel'), { x: 32 });
      set(el(s, 'text', kopf, 'Preis'), { x: 330, 'text-anchor': 'end' });
      set(el(s, 'text', kopf, 'Bild'), { x: 448, 'text-anchor': 'end' });
      var zeilen = daten.map(function (d, i) {
        var y = 46 + i * 36;
        el(s, 'line', { x1: 32, x2: 448, y1: y, y2: y, stroke: SPUR });
        el(s, 'text', { x: 32, y: y + 25, 'font-size': 19, fill: '#fff' }, d[0]);
        return {
          wert: d[1],
          preis: el(s, 'text', { x: 330, y: y + 25, 'font-size': 19, 'text-anchor': 'end' }),
          rahmen: el(s, 'rect', { x: 413, y: y + 6, width: 34, height: 24, rx: 5, fill: 'none', 'stroke-dasharray': '4 4' }),
          bild: el(s, 'rect', { x: 412, y: y + 5, width: 36, height: 26, rx: 6 })
        };
      });
      var fuss = el(s, 'text', { x: 32, y: 214, 'font-size': 17, 'font-weight': 600 });
      return function (t, gold) {
        var fertig = 0;
        zeilen.forEach(function (z, i) {
          var a = weich(t, 0.1 + i * 0.6, 0.6), b = weich(t, 0.4 + i * 0.6, 0.4);
          z.preis.textContent = euro(z.wert * a);
          set(z.preis, { fill: rgb(mische([113, 131, 168], WEISS, klemm(a * 4))) });
          set(z.rahmen, { stroke: rgb(gold) });
          set(z.bild, { fill: rgb(gold), opacity: b });
          if (b === 1) fertig++;
        });
        fuss.textContent = fertig + ' von 4 vollständig';
        set(fuss, { fill: rgb(fertig === 4 ? gold : GRAU) });
      };
    },

    /* Die Wawi bekommt die neue Version, die Bestellungen laufen durch. */
    update: function (s) {
      var gross = { x: 30, 'font-size': 52, 'font-weight': 600, 'letter-spacing': -2 };
      el(s, 'text', { x: 32, y: 36, 'font-size': 17, fill: rgb(GRAU) }, 'JTL-Wawi');
      var alt = el(s, 'text', gross, '1.11'), neu = el(s, 'text', gross, '2.0');
      set(alt, { fill: '#fff' });
      el(s, 'rect', { x: 32, y: 103, width: 416, height: 10, rx: 5, fill: SPUR });
      var balken = el(s, 'rect', { x: 32, y: 103, height: 10, rx: 5 });
      el(s, 'text', { x: 32, y: 149, 'font-size': 17, fill: rgb(GRAU) }, 'Bestellungen im Shop');
      var hoehen = [20, 31, 25, 37, 28, 22, 35, 43, 30, 26, 39, 33, 23, 36, 28, 41, 27, 34, 24, 38, 31, 42, 28, 35, 30, 39];
      var saeulen = hoehen.map(function (h, i) {
        return { h: h, e: el(s, 'rect', { x: 32 + i * 16.16, width: 12, rx: 3 }) };
      });
      return function (t, gold) {
        var k = weich(t, 0, 3.2), weg = weich(t, 3.1, 0.3), w = weich(t, 3.35, 0.45);
        set(balken, { width: 18 + 398 * k, fill: rgb(gold) });
        set(alt, { opacity: 1 - weg, y: 88 - 12 * weg });
        set(neu, { opacity: w, y: 100 - 12 * w, fill: rgb(gold) });
        saeulen.forEach(function (x, i) {
          var g = weich(t, i * 0.145, 0.45), h = 5 + (x.h - 5) * g;
          set(x.e, { height: h, y: 210 - h, fill: rgb(mische([51, 71, 111], [105, 130, 176], g)) });
        });
      };
    },

    /* Die Bestandteile des Shops ziehen einzeln von links nach rechts um. */
    umzug: function (s) {
      var namen = ['Artikel', 'Kunden', 'Bestellungen', 'Adressen'];
      function y(i) { return 54 + i * 41; }
      el(s, 'text', { x: 32, y: 38, 'font-size': 19, 'font-weight': 600, fill: rgb(GRAU) }, 'Shopware 5');
      var ziel = el(s, 'text', { x: 268, y: 38, 'font-size': 19, 'font-weight': 600 }, 'Shopware 6');
      var ziele = namen.map(function (n, i) {
        var r = { y: y(i) + 1, width: 178, height: 32, rx: 8, fill: 'none', stroke: RAND, 'stroke-dasharray': '4 4' };
        set(el(s, 'rect', r), { x: 33 });
        var z = el(s, 'rect', r);
        set(z, { x: 269 });
        return z;
      });
      var teile = namen.map(function (n, i) {
        var g = el(s, 'g', {});
        return {
          g: g,
          r: el(g, 'rect', { x: 32, y: y(i), width: 180, height: 34, rx: 9 }),
          x: el(g, 'text', { x: 48, y: y(i) + 23, 'font-size': 17, 'font-weight': 500 }, n)
        };
      });
      return function (t, gold) {
        var an = 0;
        teile.forEach(function (p, i) {
          var k = weich(t, i * 0.6, 0.95);
          an += k / 4;
          set(ziele[i], { stroke: rgb(gold) });
          set(p.g, { transform: 'translate(' + 236 * k + ' 0)' });
          set(p.r, { fill: rgb(mische([62, 84, 126], gold, k)) });
          set(p.x, { fill: rgb(k < 0.5 ? mische(WEISS, GRAU, k) : mische([60, 60, 60], DUNKEL, k * 2 - 1)) });
        });
        set(ziel, { fill: rgb(mische(GRAU, WEISS, an)) });
      };
    },

    /* Ein Verkauf und ein Wareneingang, der Bestand bleibt auf beiden Seiten gleich. */
    shopify: function (s) {
      function seite(x, name) {
        el(s, 'rect', { x: x, y: 26, width: 170, height: 180, rx: 14, fill: FELD });
        el(s, 'text', { x: x + 20, y: 58, 'font-size': 19, 'font-weight': 600, fill: '#fff' }, name);
        el(s, 'text', { x: x + 20, y: 87, 'font-size': 15, fill: rgb(GRAU) }, 'Bestand');
        return {
          zahl: el(s, 'text', { x: x + 18, y: 141, 'font-size': 54, 'font-weight': 600, 'letter-spacing': -2 }),
          info: el(s, 'text', { x: x + 20, y: 183, 'font-size': 16, 'font-weight': 600 })
        };
      }
      var wawi = seite(32, 'JTL-Wawi'), shop = seite(278, 'Shopify');
      wawi.info.textContent = '5 eingetroffen';
      shop.info.textContent = '1 verkauft';
      el(s, 'line', { x1: 202, x2: 278, y1: 116, y2: 116, stroke: '#4a5f8a', 'stroke-width': 3 });
      var punkt = el(s, 'circle', { cy: 116, r: 8 });
      function blitz(t, start) { return 1 - weich(t, start + 0.25, 0.7); }
      return function (t, gold) {
        var s1 = 0.3, w1 = 1.2, w2 = 2.3, s2 = 3.2;
        shop.zahl.textContent = t < s1 ? '12' : t < s2 ? '11' : '16';
        wawi.zahl.textContent = t < w1 ? '12' : t < w2 ? '11' : '16';
        set(shop.zahl, { fill: rgb(mische(WEISS, gold, t < s1 ? 0 : t < s2 ? blitz(t, s1) : blitz(t, s2))) });
        set(wawi.zahl, { fill: rgb(mische(WEISS, gold, t < w1 ? 0 : t < w2 ? blitz(t, w1) : blitz(t, w2))) });
        set(shop.info, { fill: rgb(gold), opacity: weich(t, s1 - 0.2, 0.3) });
        set(wawi.info, { fill: rgb(gold), opacity: weich(t, w2 - 0.2, 0.3) });
        set(punkt, { fill: rgb(gold), cx: 268 - 56 * weich(t, s1 + 0.2, 0.7) + 56 * weich(t, w2 + 0.2, 0.7) });
      };
    }
  };

  var ENDE = 4.3;          /* Länge jeder Szene */
  var VOR = 1.15;          /* Tempo vorwärts, etwa vier Sekunden */
  var ZURUECK = 2.2;       /* Tempo beim Zurückspulen */
  var LEUCHTEN = 0.35;     /* Sekunden, bis das Gold voll leuchtet */

  function passt(frage) { return !!(window.matchMedia && window.matchMedia(frage).matches); }
  var ruhig = passt('(prefers-reduced-motion: reduce)');
  var alle = [];

  Array.prototype.forEach.call(flaechen, function (f) {
    var bau = szenen[f.getAttribute('data-bild')];
    if (!bau) return;
    var svg = el(f, 'svg', { viewBox: '0 0 ' + BREITE + ' ' + HOEHE, 'aria-hidden': 'true', focusable: 'false' });
    el(svg, 'rect', { width: BREITE, height: HOEHE, fill: TINTE });
    var zeichne = bau(svg);
    var t = 0, licht = 0, an = false, laeuft = false, zuletzt = 0;

    function male() { zeichne(t, mische(MATT, GOLD, licht)); }
    function bild(jetzt) {
      var d = Math.min(0.05, Math.max(0, (jetzt - zuletzt) / 1000));
      zuletzt = jetzt;
      if (an) {
        licht = Math.min(1, licht + d / LEUCHTEN);
        if (licht > 0.7) t = Math.min(ENDE, t + d * VOR);
      } else {
        t = Math.max(0, t - d * ZURUECK);
        /* Das Gold bleibt beim Zurückspulen an und verblasst erst zum Schluss. */
        if (t < 0.6) licht = Math.max(0, licht - d / LEUCHTEN);
      }
      male();
      if (an ? (t < ENDE || licht < 1) : (t > 0 || licht > 0)) window.requestAnimationFrame(bild);
      else laeuft = false;
    }
    function schalte(neu) {
      if (an === neu) return;
      an = neu;
      f.parentNode.classList.toggle('laeuft', an);
      if (laeuft) return;
      laeuft = true;
      zuletzt = window.performance.now();
      window.requestAnimationFrame(bild);
    }

    if (ruhig) { t = ENDE; licht = 1; }
    male();
    alle.push({ kachel: f.parentNode, schalte: schalte });
  });
  if (ruhig) return;

  if (passt('(hover: hover) and (pointer: fine)')) {
    alle.forEach(function (k) {
      var maus = false, tastatur = false;
      function neu() { k.schalte(maus || tastatur); }
      k.kachel.addEventListener('mouseenter', function () { maus = true; neu(); });
      k.kachel.addEventListener('mouseleave', function () { maus = false; neu(); });
      k.kachel.addEventListener('focus', function () { tastatur = k.kachel.matches(':focus-visible'); neu(); });
      k.kachel.addEventListener('blur', function () { tastatur = false; neu(); });
    });
    return;
  }

  /* Ohne Maus: Die Kachel an der Mittellinie des Bildschirms ist dran. */
  var geplant = false;
  function pruefen() {
    geplant = false;
    var linie = window.innerHeight * 0.55;
    alle.forEach(function (k) {
      var r = k.kachel.getBoundingClientRect();
      k.schalte(r.top < linie && r.bottom > linie);
    });
  }
  function planen() {
    if (!geplant) { geplant = true; window.requestAnimationFrame(pruefen); }
  }
  window.addEventListener('scroll', planen, { passive: true });
  window.addEventListener('resize', planen);
  pruefen();
})();
