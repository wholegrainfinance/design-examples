/* Shared by all landing page proposals.
   - fills in the brand name ([data-brand]) so every design can be seen with every name
   - switches German / English ([data-en] holds the English text)
   - renders the short section below the fold ([data-below])
   - adds the review bar (overview, names, prev / next, page, name, language); arrow keys work too
   ?name=Emmer&lang=en preselects; ?embed hides the bar (used by the index). */
(() => {
  const PAGES = [
    ['01-feld.html', 'Feld'],
    ['02-grat.html', 'Grat'],
    ['03-fenster.html', 'Fenster'],
    ['04-papier.html', 'Papier'],
    ['05-horizont.html', 'Horizont'],
    ['06-sternbild.html', 'Sternbild'],
    ['07-ringe.html', 'Ringe'],
    ['08-nebel.html', 'Nebel'],
    ['09-linien.html', 'Linien'],
    ['10-mohn.html', 'Mohn'],
    ['11-bogen.html', 'Bogen'],
    ['12-zug.html', 'Zug'],
    ['13-mitte.html', 'Mitte'],
    ['14-aehre.html', 'Ähre'],
    ['15-reihe.html', 'Reihe'],
    ['16-beleg.html', 'Beleg'],
    ['17-klarheit.html', 'Klarheit'],
  ];
  const NAMES = ['Wholegrain', 'Emmer', 'Einkorn', 'Halm', 'Saat', 'Linde', 'Buche', 'Ulme', 'Grat', 'Kranich', 'Kustos', 'Testat', 'Fazit'];

  const q = new URLSearchParams(location.search);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* file:// in some browsers */ } },
  };
  let name = q.get('name') || store.get('wg-prop-name') || 'Wholegrain';
  let lang = q.get('lang') || store.get('wg-prop-lang') || 'de';
  if (lang !== 'en') lang = 'de';
  if (!NAMES.includes(name)) NAMES.push(name);   // any name from names.html works
  const embed = q.has('embed');

  const file = location.pathname.split('/').pop() || '';
  const idx = PAGES.findIndex(([f]) => f === file);
  const label = idx >= 0 ? PAGES[idx][1] : '';

  const below = document.querySelector('[data-below]');
  if (below) {
    below.classList.add('below');
    below.innerHTML = `
      <p class="lead" data-en="<span data-brand></span> is investment controlling for self-managed wealth: one dedicated controller, backed by an open platform."><span data-brand></span> ist Investment Controlling für selbstverwaltetes Vermögen: ein fester Ansprechpartner, getragen von einer offenen Plattform.</p>
      <div class="three">
        <div>
          <h3 data-en="One dedicated contact">Ein fester Ansprechpartner</h3>
          <p data-en="A controller who knows your structure and stays your point of contact.">Ein Controller, der Ihre Struktur kennt und Ihr Ansprechpartner bleibt.</p>
        </div>
        <div>
          <h3 data-en="Every number has a source">Jede Zahl mit Beleg</h3>
          <p data-en="Each capital call, distribution and valuation leads back to the document it came from.">Jeder Kapitalabruf, jede Ausschüttung, jede Bewertung führt zurück zu dem Dokument, aus dem sie stammt.</p>
        </div>
        <div>
          <h3 data-en="Open source, no lock-in">Open Source, ohne Lock-in</h3>
          <p data-en="The platform fits into your existing setup. Your data stays yours.">Die Plattform fügt sich in Ihr bestehendes Setup ein. Ihre Daten bleiben bei Ihnen.</p>
        </div>
      </div>
      <div class="close">
        <h2 data-en="One conversation is enough to start.">Ein Gespräch genügt für den Anfang.</h2>
        <a class="btn" href="#"><span data-en="Book a conversation">Gespräch vereinbaren</span> <span class="arr">→</span></a>
      </div>
      <footer>
        <span>© 2026 <span data-brand></span> · <span data-en="For family offices and holdings">Für Family Offices und Holdings</span></span>
        <span><span data-en="Imprint">Impressum</span> · <span data-en="Privacy">Datenschutz</span></span>
      </footer>`;
  }

  const href = (f) => `${f}?name=${encodeURIComponent(name)}&lang=${lang}`;

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en]').forEach((el) => {
      if (el.dataset.de === undefined) el.dataset.de = el.innerHTML;
      el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.de;
    });
    document.querySelectorAll('[data-brand]').forEach((el) => { el.textContent = name; });
    document.title = label ? `${name} · ${label}` : name;
    document.querySelectorAll('.rv [data-go]').forEach((a) => { a.href = href(a.dataset.go); });
    const lb = document.querySelector('.rv [data-lang]');
    if (lb) lb.textContent = lang.toUpperCase();
  }

  function set(k, v) {
    if (k === 'name') name = v; else lang = v;
    store.set(k === 'name' ? 'wg-prop-name' : 'wg-prop-lang', v);
    if (!embed) history.replaceState(null, '', href(file));
    apply();
  }

  if (!embed && idx >= 0) {
    const prev = PAGES[(idx + PAGES.length - 1) % PAGES.length][0];
    const next = PAGES[(idx + 1) % PAGES.length][0];
    const bar = document.createElement('div');
    bar.className = 'rv';
    bar.innerHTML = `
      <a data-go="index.html" title="Overview">Overview</a>
      <a data-go="names.html" title="All names">Names</a>
      <span class="sep"></span>
      <a data-go="${prev}" title="Previous (←)">‹</a>
      <select data-page title="Page">${PAGES.map(([f, l], i) => `<option value="${f}"${i === idx ? ' selected' : ''}>${i + 1} / ${PAGES.length} · ${l}</option>`).join('')}</select>
      <a data-go="${next}" title="Next (→)">›</a>
      <span class="sep"></span>
      <select data-name title="Name">${NAMES.map((n) => `<option${n === name ? ' selected' : ''}>${n}</option>`).join('')}</select>
      <button data-lang title="Language"></button>`;
    document.body.appendChild(bar);
    bar.querySelector('[data-name]').addEventListener('change', (e) => set('name', e.target.value));
    bar.querySelector('[data-page]').addEventListener('change', (e) => { location.href = href(e.target.value); });
    bar.querySelector('[data-lang]').addEventListener('click', () => set('lang', lang === 'de' ? 'en' : 'de'));
    addEventListener('keydown', (e) => {
      if (e.target.tagName === 'SELECT') return;
      if (e.key === 'ArrowRight') location.href = href(next);
      if (e.key === 'ArrowLeft') location.href = href(prev);
    });
  }

  apply();
})();
