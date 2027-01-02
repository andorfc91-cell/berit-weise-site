// Ring: Aquarell-Kacheln kreisen um Berit. Wischen, Antippen und Pfeiltasten drehen.
// Die Kacheln entstehen aus der Textliste, ohne Skript bleibt die Liste lesbar.
(function ring() {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const orbit = document.getElementById('orbit'), tasten = document.getElementById('ring-tasten');
  const texte = [...document.querySelectorAll('#ring-texte li')], N = texte.length, STEP = 2 * Math.PI / N;
  let size = 0, wide = false, turned = 0, drag = 0, shown = calm ? 0 : -1.6, front = -1, raf = 0, moved = false, down = null, last = 0, wink = 0;

  const kacheln = texte.map((li, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'kachel'; b.style.setProperty('--i', i);
    b.setAttribute('aria-label', li.querySelector('a').textContent + ' zeigen');
    b.innerHTML = `<span style="background-image:url(kachel-${li.dataset.farbe}.webp)"><img src="${li.dataset.icon}" alt=""></span>`;
    // kürzester Weg nach vorn
    b.addEventListener('click', () => { if (!moved) go(((i - front) % N + N + N / 2) % N - N / 2); });
    orbit.append(b);
    return b;
  });
  tasten.hidden = false;

  function measure() { size = orbit.querySelector('.ring-berit').offsetWidth; wide = innerWidth >= 900; wake(); }
  function draw() {
    const rx = size * (wide ? 1.15 : .56), vorn = size * .43, hinten = size * (wide ? -.42 : -.5); // Breite der Bahn, Höhe vorn und hinten
    kacheln.forEach((k, i) => {
      const a = (i - shown) * STEP, z = Math.cos(a);              // z: 1 = vorn, -1 = hinten
      const s = .5 + .5 * ((z + 1) / 2) ** 1.5;
      k.style.transform = `translate3d(${(Math.sin(a) * rx).toFixed(1)}px,${(hinten + (vorn - hinten) * ((z + 1) / 2) ** 1.25).toFixed(1)}px,0) scale(${s.toFixed(3)})`;
      k.style.zIndex = z < -.3 ? 1 : 6 + Math.round(z * 4);       // hinten läuft die Kachel hinter Berit durch
      k.style.opacity = z < -.6 ? Math.max(0, 1 - (-.6 - z) * 3).toFixed(2) : 1; // genau hinter dem Kopf unsichtbar
      k.style.visibility = k.style.opacity === '0' || k.style.opacity === '0.00' ? 'hidden' : '';
    });
    const f = ((Math.round(shown) % N) + N) % N;
    if (f !== front) {
      front = f;
      texte.forEach((t, i) => t.classList.toggle('an', i === f));
      kacheln.forEach((k, i) => i === f ? k.setAttribute('aria-current', 'true') : k.removeAttribute('aria-current'));
    }
  }
  function tick(now) {
    const dt = Math.min(50, now - last || 16); last = now;
    const goal = turned + drag + wink, d = goal - shown;
    shown = calm || Math.abs(d) < .0008 ? goal : shown + d * (1 - Math.exp(-dt / (down ? 45 : 130))); // weiches Nachlaufen
    draw();
    raf = shown === goal ? 0 : requestAnimationFrame(tick);       // im Stand läuft keine Schleife
  }
  function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function go(n) { turned = Math.round(turned + n); wake(); }

  orbit.addEventListener('pointerdown', e => { if (e.button) return; down = { x: e.clientX, id: e.pointerId, t: e.timeStamp }; moved = false; });
  addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 6) moved = true;
    if (moved) { drag = -dx / (size * (wide ? .8 : .55)); wake(); }
  });
  function release(e) {
    if (!down || e.pointerId !== down.id) return;
    const fast = e.type === 'pointerup' && e.timeStamp - down.t < 260 && Math.abs(drag) > .12; // kurzer Wisch = eine Kachel weiter
    turned += fast && Math.abs(drag) < .5 ? Math.sign(drag) : Math.round(drag);
    drag = 0; down = null; wake();
  }
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  orbit.addEventListener('dragstart', e => e.preventDefault());
  orbit.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); go(n); } });
  tasten.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.dreh); });
  addEventListener('resize', measure); measure();

  // Beim Ankommen wippt der Ring einmal sanft nach links und rechts: Man sieht, dass er sich drehen lässt.
  // Er bleibt dabei auf derselben Kachel. Wer den Ring berührt, übernimmt sofort.
  let beginn = 0, wippt = !calm;
  function wippe(jetzt) {
    if (!wippt) return;
    beginn ||= jetzt;
    const x = Math.min(1, (jetzt - beginn) / 3400);
    wink = .46 * Math.sin(x * 4 * Math.PI) * (1 - x) ** .8; wake();
    if (x < 1) requestAnimationFrame(wippe); else { wink = 0; wake(); }
  }
  setTimeout(() => requestAnimationFrame(wippe), 1300);
  for (const was of ['pointerdown', 'keydown']) document.getElementById('start').addEventListener(was, () => { wippt = false; wink = 0; wake(); });
})();

// Drei ruhige Atemzüge, 4 Sekunden ein, 6 Sekunden aus
(function atem() {
  const kreis = document.getElementById('atem'), knopf = document.getElementById('atem-knopf'), start = knopf.textContent;
  let uhr = 0, runde = 0;
  function halt(text) { clearTimeout(uhr); uhr = 0; runde = 0; kreis.classList.remove('ein'); knopf.textContent = text; }
  function ein() { kreis.classList.add('ein'); kreis.classList.remove('aus'); knopf.textContent = 'Einatmen'; uhr = setTimeout(aus, 4000); }
  function aus() { kreis.classList.add('aus'); kreis.classList.remove('ein'); knopf.textContent = 'Ausatmen'; uhr = setTimeout(() => ++runde < 3 ? ein() : halt('Gut. Nochmal?'), 6000); }
  knopf.addEventListener('click', () => uhr ? halt(start) : ein());
})();

// Menü am Handy
(function menue() {
  const feld = document.getElementById('menue'), auf = document.getElementById('menue-auf');
  if (!feld.showModal) return;
  auf.hidden = false;
  auf.addEventListener('click', () => feld.showModal());
  feld.addEventListener('click', e => { if (e.target.closest('a[href^="#"], #menue-zu')) feld.close(); });
  matchMedia('(min-width:820px)').addEventListener('change', e => { if (e.matches) feld.close(); });
})();

// Safari am iPhone zeigt den gedrückten Zustand der Tasten nur mit diesem Lauscher
document.addEventListener('touchstart', () => {}, { passive: true });

// Symptome: je weiter sie beim Scrollen nach oben kommen, desto näher und lesbarer werden sie.
// Die Seite wird nicht festgehalten. Ohne Skript oder bei reduzierter Bewegung steht alles sofort klar da.
(function wolke() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const feld = document.getElementById('symptome'), teile = [...feld.querySelectorAll('li, .hier')];
  let mitten = [], warte = 0;
  function zeichne() {
    warte = 0;
    const h = innerHeight;
    teile.forEach((t, i) => {
      const x = Math.min(1, Math.max(0, (h * .97 - (mitten[i] - scrollY)) / (h * .36))); // ab zwei Dritteln der Höhe ganz vorn
      t.style.setProperty('--n', (x * x * (3 - 2 * x)).toFixed(3));
    });
  }
  const neu = () => { if (!warte) warte = requestAnimationFrame(zeichne); };
  function messen() {
    const oben = feld.getBoundingClientRect().top + scrollY, breit = innerWidth >= 900;
    // offsetTop kennt die Verkleinerung nicht, am Desktop folgen die drei Spalten kurz nacheinander
    mitten = teile.map((t, i) => oben + t.offsetTop + (t.offsetParent === feld ? 0 : t.offsetParent.offsetTop) + t.offsetHeight / 2 + (breit && t.tagName === 'LI' ? (i % 3) * innerHeight * .07 : 0));
    neu();
  }
  feld.classList.add('lebt');
  addEventListener('scroll', neu, { passive: true }); addEventListener('resize', messen); addEventListener('load', messen);
  document.fonts.ready.then(messen); messen();
})();
