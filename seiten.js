// Menü am Handy (Unterseiten), gleich wie auf der Startseite in start.js
(function menue() {
  const feld = document.getElementById('menue'), auf = document.getElementById('menue-auf');
  if (!feld || !feld.showModal) return;
  auf.hidden = false;
  auf.addEventListener('click', () => feld.showModal());
  feld.addEventListener('click', e => { if (e.target.closest('a, #menue-zu')) feld.close(); });
  matchMedia('(min-width:820px)').addEventListener('change', e => { if (e.matches) feld.close(); });
})();

// Selbsttests: Wechselt die Frage oder die Ansicht und der Anfang liegt über dem Bildrand, dorthin zurück.
// Das Lebensrad springt schon selbst zu seinem Ergebnis.
(function anfang() {
  const karte = document.querySelector('.test .card');
  if (!karte || document.getElementById('areas-container')) return;
  const sieh = new MutationObserver(() => { if (karte.getBoundingClientRect().top < 0) karte.scrollIntoView({ block: 'start' }); });
  karte.querySelectorAll(':scope>div').forEach(e => sieh.observe(e, { attributeFilter: ['class'] }));
  const frage = document.getElementById('question-text');
  if (frage) sieh.observe(frage, { childList: true });
})();
