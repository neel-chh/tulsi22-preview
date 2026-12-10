/* Impressum und Datenschutz: Menue, Sprache der Navigation */
{
  const menu = document.getElementById('menu'), burger = document.getElementById('burger');
  let mt;
  const setMenu = open => {
    clearTimeout(mt);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { menu.classList.remove('closing'); menu.classList.add('open'); document.body.classList.add('menu-open'); return; }
    menu.classList.add('closing');
    mt = setTimeout(() => { menu.classList.remove('open', 'closing'); document.body.classList.remove('menu-open'); }, 760);
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open') || menu.classList.contains('closing')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });

  const els = [...document.querySelectorAll('[data-en]')];
  els.forEach(el => { if (!el.dataset.de) el.dataset.de = el.innerHTML; });
  const setLang = l => {
    els.forEach(el => { el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.de; });
    document.querySelectorAll('.lang button[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
    document.querySelectorAll('.lang .cur').forEach(c => { c.textContent = l.toUpperCase(); });
    try { localStorage.setItem('tulsi-lang', l); } catch (e) {}
  };
  document.querySelectorAll('.lang button[data-l]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
  try { if (localStorage.getItem('tulsi-lang') === 'en') setLang('en'); } catch (e) {}

  const dd = document.querySelector('.lang.dd');
  if (dd) {
    const ddb = dd.querySelector('.dd-btn');
    const setDD = o => { dd.classList.toggle('open', o); ddb.setAttribute('aria-expanded', o); };
    ddb.addEventListener('click', e => { e.stopPropagation(); setDD(!dd.classList.contains('open')); });
    dd.querySelector('.dd-list').addEventListener('click', () => setDD(false));
    document.addEventListener('click', e => { if (!dd.contains(e.target)) setDD(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') setDD(false); });
  }
}
