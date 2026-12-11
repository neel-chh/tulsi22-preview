document.documentElement.classList.add('no-tr');
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mittagskarte – Platzhalter, bis das Restaurant die Woche liefert
  const days = [['Mo','Montag','Monday'],['Di','Dienstag','Tuesday'],['Mi','Mittwoch','Wednesday'],['Do','Donnerstag','Thursday'],['Fr','Freitag','Friday']];
  const todayIdx = (new Date().getDay() + 6) % 7;
  (document.getElementById('days') || document.createElement('ul')).innerHTML = days.map(([s,l,e],i) => `
    <li class="${i===todayIdx?'today':''}">
      <div class="d">${s}<small data-de="${i===todayIdx?'Heute':l}" data-en="${i===todayIdx?'Today':e}">${i===todayIdx?'Heute':l}</small></div>
      <div><div class="dish">Gericht der Woche <span class="ph">Platzhalter</span></div><div class="meta">Beschreibung und Allergene folgen</div></div>
      <div class="price">€ –</div>
    </li>`).join('');

  // Bildreihen
  const r1 = ['4476','4585','5135','4867','4558','4784','4712'];
  const r2 = ['5086','4696','4754','5049','4742','4588','5009'];
  const fill = (el, list) => { const h = list.map(k => `<span class="tl"><img src="img/r${k}.jpg" alt="" loading="lazy"></span>`).join(''); el.innerHTML = h + h + h; };
  const row1 = document.getElementById('row1'), row2 = document.getElementById('row2');
  fill(row1, r1); fill(row2, r2);

  const rows = [{el:row1,dir:-1,x:0},{el:row2,dir:1,x:0}];
  const sec = document.getElementById('speisekarte');
  let last = performance.now();
  const stopped = reduce;
  let spd = .11, tgt = .11;
  const rw = document.querySelector('.rows');
  rw.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tgt = .078; });
  rw.addEventListener('pointerleave', () => { tgt = .11; });
  const tick = now => {
    const dt = Math.min(64, now - last); last = now;
    const rect = sec.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) {
      const mob = innerWidth < 700 ? .5 : 1;
      spd += (tgt - spd) * Math.min(1, dt / 350);
      rows.forEach(r => {
        if (!stopped) r.x += dt * spd * mob;
        const third = (r.el.scrollWidth + (parseFloat(getComputedStyle(r.el).columnGap) || 0)) / 3;
        let off = r.x % third;
        const tx = r.dir < 0 ? -off : -third + off;
        r.el.style.transform = `translate3d(${tx}px,0,0)`;
      });
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);


  // Einmaliger Farbwechsel: ab "Der Abend bei Tulsi" wird die Seite Navy und bleibt es bis zum Footer
  const nav = document.getElementById('nav');
  const hero = document.querySelector('.hero');
  // Jeder Abschnitt meldet sich, auch wenn man per Link über den Abend springt
  const setDark = () => { const dk = document.body.classList.toggle('dark', sec.getBoundingClientRect().top <= innerHeight + 2); try { sessionStorage.setItem('t22dark', dk ? '1' : '0'); } catch (e) {} };
  const darkIO = new IntersectionObserver(setDark, {threshold:[0, .25, .5, .75, 1]});
  document.querySelectorAll('main > section, footer').forEach(el => darkIO.observe(el));
  let dkT = false;
  addEventListener('scroll', () => { if (!dkT) { dkT = true; requestAnimationFrame(() => { dkT = false; setDark(); }); } }, {passive:true});
  addEventListener('resize', setDark);
  setDark();
  new IntersectionObserver(([e]) => nav.classList.toggle('solid', !e.isIntersecting), {rootMargin:'-90px 0px 0px 0px'}).observe(hero);

  // Über uns: Tulsi-Zweig zeichnet sich, sobald er im Bild ist
  const branch = document.getElementById('branch');
  fetch('img/branch.svg').then(r => r.text()).then(svg => {
    branch.innerHTML = svg;
    new IntersectionObserver(es => es.forEach(e => { if (e.intersectionRatio >= .4) branch.classList.add('drawn'); else if (!e.isIntersecting) branch.classList.remove('drawn'); }), {threshold:[0, .4]}).observe(branch);
  });

  // Mobiles Menü
  const menu = document.getElementById('menu'), burger = document.getElementById('burger');
  // Schliessen: Punkte blenden zuerst aus, dann zieht sich die Flaeche nach oben zurueck
  let mt;
  const setMenu = open => {
    if (!open && !menu.classList.contains('open')) return;
    clearTimeout(mt);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { menu.classList.remove('closing'); menu.classList.add('open'); document.body.classList.add('menu-open'); return; }
    menu.classList.add('closing');
    mt = setTimeout(() => { menu.classList.remove('open', 'closing'); document.body.classList.remove('menu-open'); }, reduce ? 0 : 760);
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open') || menu.classList.contains('closing')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Karte: Google Maps lädt erst nach Klick
  document.getElementById('loadmap').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent('Tulsi 22 Hidden Indian Kitchen, Donau-City-Straße 13E, 1220 Wien') + '&z=16&output=embed';
    f.title = 'Google Maps: Tulsi 22';
    f.loading = 'lazy';
    document.getElementById('map').replaceChildren(f);
  });

  // DE / EN
  const els = [...document.querySelectorAll('[data-en]')];
  els.forEach(el => { if (!el.dataset.de) el.dataset.de = el.innerHTML; });
  const setLang = l => {
    document.documentElement.lang = l;
    els.forEach(el => { el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.de; });
    document.querySelectorAll('.lang button[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
    document.querySelectorAll('.lang .cur').forEach(c => { c.textContent = l.toUpperCase(); });
    try { localStorage.setItem('tulsi-lang', l); } catch (e) {}
  };
  document.querySelectorAll('.lang button[data-l]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
  try { const s = localStorage.getItem('tulsi-lang'); if (s === 'en') setLang('en'); } catch (e) {}

  // Feiern: Karussell (Klick, Pfeile, Wischen)
  const car = document.getElementById('evcar');
  if (car) {
    const figs = [...car.querySelectorAll('figure')];
    figs.forEach(f => { f._p = +f.dataset.p; });
    // Positionen -2 bis 2 sind sichtbar, alle weiteren warten unsichtbar aussen und wechseln dort die Seite
    const N = figs.length, lo = -Math.floor((N - 1) / 2), hi = lo + N - 1;
    const go = d => figs.forEach(f => {
      let p = f._p - d;
      const hop = p > hi || p < lo;
      if (p > hi) p -= N; if (p < lo) p += N;
      f._p = p;
      if (!hop) { f.dataset.p = p; return; }
      f.style.transition = 'none'; f.dataset.p = p; f.offsetWidth; f.style.transition = '';
    });
    document.getElementById('evprev').addEventListener('click', () => go(-1));
    document.getElementById('evnext').addEventListener('click', () => go(1));
    let sx = null;
    car.addEventListener('pointerdown', e => { sx = e.clientX; });
    car.addEventListener('pointerup', e => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) return go(dx < 0 ? 1 : -1);
      const f = e.target.closest('figure');
      if (f && Math.abs(dx) < 8 && f._p !== 0) { const p = f._p; go(p > 0 ? 1 : -1); if (Math.abs(p) === 2) setTimeout(() => go(p > 0 ? 1 : -1), 180); }
    });
    car.addEventListener('pointercancel', () => { sx = null; });
  }

  // Animationen: weiches Einblenden, Ornamente wachsen herein und bewegen sich leicht beim Scrollen
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('anim');
    const map = [['.ab-statement','a-fade'],['.ab-sub','a-fade',.15],['.ab-collage','a-collage'],['.ab-split h2','a-head'],['.ab-split .lead','a-fade',.15],['.ab-accent','a-fade',.3],['.ab-name','a-fade'],
      ['.reveal h2','a-head'],['.lunch h2','a-head'],['.lunch .side .lead','a-fade',.15],['#days','a-list'],['.lu-photos','a-lu'],['.evening h2','a-head'],['.evening .head .lead','a-fade',.2],
      ['.ev-head h2','a-head',.2],['.ev-head p','a-fade',.35],['.ev-row','a-fade',.45],['.ev-car','a-car'],['.res-photos .rp1','a-right'],['.res-photos .rp2','a-right',.2],['.res-photos .rp3','a-right',.35],['.loc h2','a-head',.2],['.loc .loc-text p','a-fade',.35],['.map','a-map'],['.ft-main','a-fade'],['.dv','a-dv']];
    const on = (cls, opt) => new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(cls); o.unobserve(e.target); } }), opt);
    // Wiederholbar: 'in' faellt weg, sobald das Element deutlich ausserhalb des Bildes ist, und kommt beim naechsten Hereinscrollen wieder
    const rem = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) e.target.classList.remove('in'); }), {threshold:0, rootMargin:'160px 0px 160px 0px'});
    const rep = opt => { const add = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), opt); return {observe: el => { add.observe(el); rem.observe(el); }}; };
    const aio = rep({threshold:.05, rootMargin:'0px 0px 0px 0px'});
    // Texte erscheinen nur einmal und bleiben stehen, nur Fotos, Karte und Ornamente spielen erneut
    const once = on('in', {threshold:.05, rootMargin:'0px 0px 0px 0px'});
    map.forEach(([s, c, d]) => document.querySelectorAll(s).forEach(el => { el.classList.add(c); if (d) el.style.setProperty('--d', (d * .6).toFixed(2) + 's'); (/^a-(fade|head|list)$/.test(c) ? once : aio).observe(el); }));
    // Ornamente ragen ueber den Rand hinaus, darum reicht hier schon ein kleiner sichtbarer Teil
    const oio = rep({threshold:0, rootMargin:'0px 0px -5% 0px'});
    document.querySelectorAll('.orn-kfield,.o-loc-l,.o-loc-r,.ab-leaf,.o-mid-l,.o-mid-r').forEach(el => { el.classList.add('a-orn'); oio.observe(el); });
    const tio = on('tin', {threshold:0, rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.tex').forEach(el => tio.observe(el));
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('in')));
    // Scroll-Bewegung: Ornamente drehen bzw. wandern leicht, Collage-Fotos verschieben sich gegeneinander
    const movers = [...document.querySelectorAll('.o-kf-l,.o-kf-r,.o-loc-l,.o-loc-r,.o-mid-l,.o-mid-r')].map(el => [el, '--sc', 1, '']);
    const col = document.querySelector('.ab-collage');
    const rp1 = document.querySelector('.res-photos .rp1 img');
    if (rp1) movers.push([rp1, '--py', -44, 'px']);
    if (col) movers.push([col.querySelector('.c2'), '--py', -34, 'px'], [col.querySelector('.c3'), '--py', 26, 'px']);
    let tk = false;
    const move = () => { tk = false; movers.forEach(([el, v, k, u]) => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const t = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; el.style.setProperty(v, (t * k).toFixed(3) + u); }); };
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(move); } }, {passive:true});
    move();
  }

  // Sprach-Dropdown
  const dd = document.querySelector('.lang.dd');
  if (dd) {
    const ddb = dd.querySelector('.dd-btn');
    const setDD = o => { dd.classList.toggle('open', o); ddb.setAttribute('aria-expanded', o); };
    ddb.addEventListener('click', e => { e.stopPropagation(); setDD(!dd.classList.contains('open')); });
    dd.querySelector('.dd-list').addEventListener('click', () => setDD(false));
    document.addEventListener('click', e => { if (!dd.contains(e.target)) setDD(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') setDD(false); });
  }

  // Sprung zu einem Abschnitt: läuft sanft an, wird schneller, hat aber ein Höchsttempo und bremst vor dem Ziel
  {
    const VMAX = 5, ACC = 0.016, OFF = 84; // px/ms, px/ms², Platz für die Leiste oben
    let run = 0;
    const stop = () => { run++; };
    const scrollToEl = el => {
      const id = ++run; let v = 0, last = performance.now();
      const goal = () => Math.max(0, Math.min(el.id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY - OFF, document.documentElement.scrollHeight - innerHeight));
      const frame = now => {
        if (id !== run) return;
        const dt = Math.min(40, now - last); last = now;
        const rest = goal() - scrollY, dist = Math.abs(rest);
        if (dist < 1) { scrollTo(0, goal()); return; }
        v = Math.min(v + ACC * dt, VMAX, Math.sqrt(2 * ACC * dist) + 0.05);
        scrollTo(0, scrollY + Math.sign(rest) * Math.min(dist, Math.max(1, v * dt)));
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      const el = document.getElementById(a.getAttribute('href').slice(1));
      if (!el) return;
      e.preventDefault();
      history.replaceState(null, '', a.getAttribute('href'));
      if (reduce) { el.scrollIntoView(); return; }
      scrollToEl(el);
    });
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => addEventListener(t, stop, {passive:true}));
  }
}

/* Donaustadt-Foto: Licht geht an */
{
  const rv = document.querySelector('.reveal');
  if (rv && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let tk = false;
    const lit = () => {
      tk = false;
      const r = rv.getBoundingClientRect(), h = innerHeight;
      if (r.bottom < -100 || r.top > h + 100) return;
      const cl = v => Math.min(1, Math.max(0, v));
      const nh = (document.getElementById('nav') || {offsetHeight:0}).offsetHeight, vh = Math.max(1, h - nh);
      const p = Math.min(cl((h - r.top) / vh), cl((r.bottom - nh) / vh));
      const e = p * p * p * (p * (6 * p - 15) + 10);
      rv.style.setProperty('--dk', (0.62 * e).toFixed(3));
    };
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(lit); } }, {passive:true});
    addEventListener('resize', lit);
    lit();
  }
}

/* Speisekarte: wechselndes Wort in der Überschrift */
{
  const rot = document.querySelector('.ev-h .rot');
  if (rot && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let i = 0;
    setInterval(() => {
      const w = rot.querySelectorAll('b');
      w[i].classList.remove('on'); i = (i + 1) % w.length; w[i].classList.add('on');
    }, 2600);
  }
}

/* Speisekarte: Textblock fährt einmal von unten ein */
{
  const hd = document.querySelector('.evening .head');
  if (hd) {
    if (!('IntersectionObserver' in window)) hd.classList.add('ev-in');
    else {
      const o = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { hd.classList.add('ev-in'); o.disconnect(); } }); }, {threshold:.35});
      o.observe(hd);
    }
  }
}

/* Stern-Trenner: spielt einmal, sobald er gut im Bild ist */
{
  const dvs = document.querySelectorAll('.dv');
  if (!('IntersectionObserver' in window)) dvs.forEach(d => d.classList.add('dvin'));
  else {
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('dvin'); o.unobserve(e.target); } }), {threshold:1, rootMargin:'0px 0px -22% 0px'});
    dvs.forEach(d => o.observe(d));
  }
}

/* Mittagskarte: Blatt erscheint einmal */
{
  const sh = document.querySelector('.lu-sheet');
  if (sh) {
    if (!('IntersectionObserver' in window)) sh.classList.add('in');
    else { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { sh.classList.add('in'); o.disconnect(); } }), {threshold:.2}); o.observe(sh); }
  }
}

/* Mittagskarte: öffnet groß in der Seite statt in neuem Tab.
   Die Karte der Woche kommt aus data/mittag.json (im Admin-Bereich hochgeladen);
   fehlt die Datei, bleibt die fest eingebaute Karte stehen. */
{
  const sh = document.querySelector('.lu-sheet'), bt = document.querySelector('.lu-btns a');
  let pages = sh ? [sh.getAttribute('href')] : [], fill = null;
  if (sh && 'showModal' in document.createElement('dialog')) {
    const d = document.createElement('dialog');
    d.className = 'lu-lb';
    d.setAttribute('aria-label', 'Mittagskarte');
    const x = document.createElement('button'); x.className = 'lu-x'; x.type = 'button'; x.setAttribute('aria-label', 'Schließen'); x.textContent = '×';
    fill = () => d.replaceChildren(x, ...pages.map((src, i) => { const im = document.createElement('img'); im.src = src; im.alt = pages.length > 1 ? 'Mittagskarte dieser Woche, Seite ' + (i + 1) : 'Mittagskarte dieser Woche'; return im; }));
    fill(); document.body.append(d);
    const open = e => { e.preventDefault(); d.showModal(); d.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; };
    const close = () => { d.classList.add('out'); setTimeout(() => { d.classList.remove('out'); d.close(); }, 220); };
    [sh, bt].forEach(a => a && a.addEventListener('click', open));
    d.addEventListener('click', close);
    d.addEventListener('cancel', e => { e.preventDefault(); close(); });
    d.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  }
  if (sh) {
    const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
    const text = (el, de, en) => {
      if (!el) return;
      if (!de) { el.hidden = true; return; }
      el.dataset.de = esc(de); el.dataset.en = esc(en || de);
      el.innerHTML = document.documentElement.lang === 'en' ? el.dataset.en : el.dataset.de;
      el.hidden = false;
    };
    const ok = s => typeof s === 'string' && /^data\/mittag\/[\w.-]+$/.test(s);
    /* Die GitHub-Pages-Vorschau hat keinen Admin-Bereich: dort gar nicht erst nachfragen (sonst 404 in der Konsole) */
    (/\.github\.io$/.test(location.hostname) ? Promise.resolve(null) : fetch('data/mittag.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null)).then(m => {
      if (!m || !Array.isArray(m.pages)) return;
      const list = m.pages.filter(p => p && ok(p.src));
      const card = document.querySelector('.lu-card'), none = document.getElementById('lu-none'), pdf = document.getElementById('lu-pdf');
      text(document.getElementById('lu-note'), m.note_de, m.note_en);
      if (!list.length) {            // Karte wurde im Admin-Bereich von der Website genommen
        if (card) card.hidden = true; if (bt) bt.hidden = true; if (none) none.hidden = false;
        return;
      }
      const dt = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? new Date(v + 'T12:00:00') : null;
      const range = (a, b, loc, dot) => {
        const mon = d => d.toLocaleDateString(loc, {month: 'long'}), full = d => d.getDate() + dot + ' ' + mon(d);
        if (!b || +a === +b) return full(a);
        return a.getMonth() === b.getMonth() ? a.getDate() + dot + '–' + full(b) : full(a) + ' – ' + full(b);
      };
      const wa = dt(m.week_from), wb = dt(m.week_to);
      if (wa) text(document.getElementById('lu-week'), range(wa, wb, 'de-AT', '.'), range(wa, wb, 'en-GB', ''));
      else text(document.getElementById('lu-week'), m.week, m.week);
      const im = sh.querySelector('img'), p0 = list[0];
      if (p0.w && p0.h) { im.width = p0.w; im.height = p0.h; }
      im.src = p0.src; sh.href = p0.src; if (bt) bt.href = p0.src;
      pages = list.map(p => p.src); if (fill) fill();
      if (pdf && ok(m.pdf)) { pdf.href = m.pdf; pdf.hidden = false; }
    }).catch(() => {});
  }
}

/* Neuladen mitten auf der Seite: Zustand sofort setzen, Animationen erst danach wieder erlauben */
{
  const d = document.documentElement;
  if (d.classList.contains('boot')) {
    let done = false;
    const end = () => { if (done) return; done = true; requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => d.classList.remove('boot', 'pre-dark', 'pre-solid'), 250))); };
    if (document.readyState === 'complete') end(); else addEventListener('load', end);
    setTimeout(end, 1500);
  }
}

/* Handy: Statusleiste passt sich an, Reservly-Button erst nach dem Hero */
{
  const nav = document.getElementById('nav'), hero = document.querySelector('.hero'), tc = document.querySelector('meta[name="theme-color"]');
  const upd = () => { if (tc) tc.content = !nav.classList.contains('solid') ? '#494144' : document.body.classList.contains('dark') ? '#30385A' : '#F4EEE3'; };
  new MutationObserver(upd).observe(nav, {attributes:true, attributeFilter:['class']});
  new MutationObserver(upd).observe(document.body, {attributes:true, attributeFilter:['class']});
  upd();
  if (hero) new IntersectionObserver(([e]) => document.body.classList.toggle('at-hero', e.isIntersecting), {threshold:.15}).observe(hero);
}
/* Reservierungsformular gleitet ein, sobald es geladen und im Bild ist */
{
  const rv = document.querySelector('.rv-embed');
  if (rv) {
    const fr = rv.querySelector('iframe');
    let seen = false, ld = !fr;
    const go = () => { if (seen && ld) rv.classList.add('in'); };
    if (fr) { fr.addEventListener('load', () => { ld = true; go(); }); setTimeout(() => { ld = true; go(); }, 1200); }
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { seen = true; o.disconnect(); go(); } }, {threshold:.12}).observe(rv);
  }
}

/* Reservly-Button erst zeigen, wenn er an seinem Platz rechts sitzt */
{
  const h = document.documentElement, t0 = performance.now();
  const chk = () => {
    const w = document.querySelector('.rsvly-widget');
    if (w) { const r = w.getBoundingClientRect(); if (r.width > 0 && r.left + r.width / 2 > innerWidth / 2) { setTimeout(() => h.classList.add('rw-ready'), 200); return; } }
    if (performance.now() - t0 > 15000) h.classList.add('rw-ready'); else setTimeout(chk, 120);
  };
  chk();
}

/* Ueber uns: Leitsatz und Textblock wachsen beim Hereinscrollen und bleiben ab der Bildschirmmitte stehen; Hero-Text blendet unter der Navigation aus */
{
  const st = document.querySelector('.ab-statement'), tx = document.querySelector('.ab-text');
  const hw = document.querySelector('.hero .wrap'), nv = document.getElementById('nav');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = still ? [] : [[st, .78, .88, 1.08, 1.05], [tx, .86, .92, 1, 1]].filter(i => i[0]);
  let tk = false;
  const zoom = () => {
    tk = false;
    const h = innerHeight, wide = innerWidth > 600;
    items.forEach(([el, a1, a2, b1, b2]) => {
      const r = el.getBoundingClientRect(), H = el.offsetHeight, c = r.top + r.height / 2;
      if (c < -H || c > h + H * 2) return;
      const t = Math.min(1, Math.max(0, (h + H / 2 - c) / (h / 2 + H / 2)));
      const e = 1 - (1 - t) * (1 - t);
      const a = wide ? a1 : a2, b = Math.min(wide ? b1 : b2, (innerWidth - 32) / el.offsetWidth);
      el.style.setProperty('--z', (a + (b - a) * e).toFixed(4));
    });
    if (hw && nv) { const r = hw.getBoundingClientRect(); hw.style.setProperty('--hm', (nv.offsetHeight - r.top).toFixed(1) + 'px'); }
  };
  addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(zoom); } }, {passive:true});
  addEventListener('resize', zoom);
  zoom();
}

/* Start: Anfangszustände ohne Übergang setzen, erst danach sichtbar machen und animieren */
void document.body.offsetHeight;
document.documentElement.classList.remove('no-tr', 'js-boot');

/* Fotoband: Zeilen und Zoom */
{
  const rv = document.querySelector('.reveal'), hd = rv && rv.querySelector('h2.rv-h'), im = rv && rv.querySelector('.bg img');
  if (rv && hd && im && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let tk = false;
    const go = () => {
      tk = false;
      const r = rv.getBoundingClientRect(), h = innerHeight;
      if (r.bottom < -100 || r.top > h + 100) return;
      const t = Math.min(1, Math.max(0, (h - r.top) / (h + r.height)));
      im.style.setProperty('--rz', (1.12 - 0.12 * t).toFixed(4));
      const q = hd.getBoundingClientRect();
      if (q.top < h * 0.78 && q.bottom > 0) hd.classList.add('rv-in');
    };
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(go); } }, {passive:true});
    addEventListener('resize', go);
    go();
  }
}
