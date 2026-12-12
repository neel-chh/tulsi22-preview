/* Speisekarte: liest data/speisekarte.json, zeigt Kategorien als Reiter, DE/EN */
{
  const tabs = document.getElementById('sk-tabs'), panel = document.getElementById('sk-panel'),
        inner = document.getElementById('sk-in'), bg = document.getElementById('sk-bg'), allEl = document.getElementById('sk-all');
  let data = null, cur = 0, lang = 'de';
  try { if (localStorage.getItem('tulsi-lang') === 'en') lang = 'en'; } catch (e) {}
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const t = (o, k) => (lang === 'en' && o[k === 'name' ? 'en' : k + '_en']) || o[k === 'name' ? 'de' : k + '_de'] || '';
  const PH = () => `<span class="ph">${lang === 'en' ? 'Placeholder' : 'Platzhalter'}</span>`;

  const dish = d => {
    const kost = d.kost ? `<span class="sk-k">${esc(d.kost)}</span>` : '';
    const chili = d.scharf > 0 ? `<span class="sk-chili" data-n="${Math.min(3, d.scharf)}" role="img" aria-label="${lang === 'en' ? 'spicy' : 'scharf'}"></span>` : '';
    const txt = t(d, 'text'), al = d.allergene ? `<span class="sk-al" title="${lang === 'en' ? 'Allergens' : 'Allergene'}">${esc(d.allergene)}</span>` : '';
    const preis = d.preis ? `<span class="sk-p">€ ${esc(d.preis)}</span>` : `<span class="ph">${lang === 'en' ? 'Price missing' : 'Preis fehlt'}</span>`;
    const hin = t(d, 'hinweis') ? `<span class="sk-hin">${esc(t(d, 'hinweis'))}</span>` : '';
    return `<li class="sk-d"><div class="sk-row"><h3>${esc(t(d, 'name'))} ${kost}${chili}${hin}${d.platzhalter ? ' ' + PH() : ''}</h3><i aria-hidden="true"></i>${preis}</div>${txt || al ? `<p>${esc(txt)}${txt && al ? ' ' : ''}${al}</p>` : ''}</li>`;
  };
  const fill = () => {
    const c = data.kategorien[cur];
    bg.style.backgroundImage = c.foto ? `url("../${c.foto}")` : 'none';
    bg.style.backgroundPosition = c.foto_pos || 'center';
    const groups = c.gruppen || [{ gerichte: c.gerichte || [] }];
    inner.innerHTML = `<h2>${esc(t(c, 'name'))}</h2>` + (t(c, 'text') ? `<p class="sk-note">${esc(t(c, 'text'))}</p>` : '') +
      groups.map(g => (g.de ? `<h3 class="sk-g">${esc(t(g, 'name'))}${t(g, 'einheit') ? `<small>${esc(t(g, 'einheit'))}</small>` : ''}</h3>` : '') + `<ul class="sk-list">${g.gerichte.map(dish).join('')}</ul>`).join('');
    panel.setAttribute('aria-labelledby', 'sk-t-' + c.id);
  };
  const drawTabs = () => {
    tabs.innerHTML = data.kategorien.map((c, i) => `<button type="button" role="tab" id="sk-t-${c.id}" aria-controls="sk-panel" aria-selected="${i === cur}" tabindex="${i === cur ? 0 : -1}">${esc(t(c, 'name'))}</button>`).join('');
    allEl.innerHTML = (data.allergene || []).map(a => `<li><b>${esc(a[0])}</b> ${esc(lang === 'en' ? a[2] : a[1])}</li>`).join('');
  };
  let sw;
  const show = (i, o = {}) => {
    cur = (i + data.kategorien.length) % data.kategorien.length;
    [...tabs.children].forEach((b, k) => { b.setAttribute('aria-selected', k === cur); b.tabIndex = k === cur ? 0 : -1; });
    const b = tabs.children[cur];
    if (b) { tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: o.instant ? 'auto' : 'smooth' }); if (o.focus) b.focus(); }
    if (!o.instant) history.replaceState(null, '', '#' + data.kategorien[cur].id);
    clearTimeout(sw);
    if (o.instant || matchMedia('(prefers-reduced-motion:reduce)').matches) { panel.classList.remove('sw'); fill(); return; }
    const top = panel.getBoundingClientRect().top, lim = tabs.getBoundingClientRect().bottom + 12;
    if (top < 0) scrollBy({ top: top - Math.max(lim, 100), behavior: 'smooth' });
    panel.classList.add('sw');
    sw = setTimeout(() => { fill(); panel.classList.remove('sw'); }, 220);
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) show([...tabs.children].indexOf(b)); });
  tabs.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(cur + 1, { focus: true });
    else if (e.key === 'ArrowLeft') show(cur - 1, { focus: true });
    else return;
    e.preventDefault();
  });
  document.querySelectorAll('.lang button[data-l]').forEach(b => b.addEventListener('click', () => { lang = b.dataset.l; document.documentElement.lang = lang; if (data) { drawTabs(); show(cur, { instant: true }); } }));
  const fromHash = () => { const k = data.kategorien.findIndex(c => '#' + c.id === location.hash); return k < 0 ? 0 : k; };
  addEventListener('hashchange', () => { if (data && fromHash() !== cur) show(fromHash(), { instant: true }); });

  // Laufende Bildreihen wie auf der Startseite
  const row1 = document.getElementById('row1'), row2 = document.getElementById('row2');
  if (row1 && row2) {
    const put = (el, list) => { const h = list.map(k => `<span class="tl"><img src="../img/r${k}.jpg" alt="" loading="lazy"></span>`).join(''); el.innerHTML = h + h + h; };
    put(row1, ['4476', '4585', '5135', '4867', '4558', '4784', '4712']);
    put(row2, ['5086', '4696', '4754', '5049', '4742', '4588', '5009']);
    const rows = [{ el: row1, dir: -1, x: 0 }, { el: row2, dir: 1, x: 0 }], rw = row1.parentElement;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = performance.now(), spd = .11, tgt = .11;
    rw.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tgt = .078; });
    rw.addEventListener('pointerleave', () => { tgt = .11; });
    const tick = now => {
      const dt = Math.min(64, now - last); last = now;
      const rect = rw.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < innerHeight) {
        const mob = innerWidth < 700 ? .5 : 1;
        spd += (tgt - spd) * Math.min(1, dt / 350);
        rows.forEach(r => {
          if (!still) r.x += dt * spd * mob;
          const third = (r.el.scrollWidth + (parseFloat(getComputedStyle(r.el).columnGap) || 0)) / 3;
          const off = r.x % third;
          r.el.style.transform = `translate3d(${r.dir < 0 ? -off : -third + off}px,0,0)`;
        });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const lm = document.getElementById('loadmap');
  if (lm) lm.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent('Tulsi 22 Hidden Indian Kitchen, Donau-City-Straße 13E, 1220 Wien') + '&z=16&output=embed';
    f.title = 'Google Maps: Tulsi 22'; f.loading = 'lazy';
    document.getElementById('map').replaceChildren(f);
  });

  fetch('../data/speisekarte.json', { cache: 'no-cache' }).then(r => r.json()).then(j => {
    data = j; cur = fromHash(); drawTabs(); show(cur, { instant: true });
    if (location.hash && j.kategorien.some(c => '#' + c.id === location.hash)) document.getElementById('karte').scrollIntoView();
    j.kategorien.forEach(c => { if (c.foto) new Image().src = '../' + c.foto; });
  }).catch(() => { inner.innerHTML = `<p>${lang === 'en' ? 'The menu could not be loaded. Please call us:' : 'Die Karte konnte nicht geladen werden. Rufen Sie uns gerne an:'} <a href="tel:+4312080879">+43 1 2080879</a></p>`; });
}
