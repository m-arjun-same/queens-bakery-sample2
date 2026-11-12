/* Queen's Bakery sample 2 — UI: preloader, menu, cookie banner, newsletter. */
'use strict';
const $ = s => document.querySelector(s);

/* preloader: count to 90, finish when the 3D stage is ready */
(() => {
  const loader = $('#loader'), pct = $('#loadPct');
  if (!loader) return;
  document.body.classList.add('lock');
  let n = 0;
  const iv = setInterval(() => {
    n += n < 60 ? 7 : n < 88 ? 3 : 1;
    if (n >= 90) { n = 90; clearInterval(iv); finish(); }
    pct.textContent = n + '%';
  }, 90);
  function finish() {
    const wait = setInterval(() => {
      if (window.__qbReady || performance.now() > 9000) {
        clearInterval(wait);
        pct.textContent = '100%';
        setTimeout(() => { loader.classList.add('done'); document.body.classList.remove('lock'); setTimeout(() => loader.remove(), 700); }, 260);
      }
    }, 120);
  }
})();

/* menu */
(() => {
  const menu = $('#menu'), burger = $('#burger'), close = $('#menuClose'), colBtn = $('#colBtn');
  if (!menu) return;
  burger.addEventListener('click', () => { menu.classList.add('open'); document.body.classList.add('lock'); });
  const shut = () => { menu.classList.remove('open'); document.body.classList.remove('lock'); };
  close.addEventListener('click', shut);
  menu.addEventListener('click', e => { if (e.target === menu) shut(); });
  if (colBtn) colBtn.addEventListener('click', () => menu.classList.toggle('expanded'));
})();

/* cookie banner */
(() => {
  const el = $('#cookie'); if (!el) return;
  if (localStorage.getItem('qb2-consent')) { el.remove(); return; }
  setTimeout(() => el.classList.add('show'), 1400);
  $('#cookieAll').addEventListener('click', () => done());
  $('#cookieCustom').addEventListener('click', () => el.classList.add('custom'));
  $('#cookieSubmit').addEventListener('click', () => done());
  function done() { localStorage.setItem('qb2-consent', '1'); el.classList.remove('show'); setTimeout(() => el.remove(), 500); maybeNews(); }
})();

/* newsletter modal */
let newsShown = false;
function maybeNews() {
  if (newsShown || localStorage.getItem('qb2-news')) return;
  const el = $('#news'); if (!el) return;
  newsShown = true;
  setTimeout(() => el.classList.add('show'), 2500);
}
setTimeout(maybeNews, 11000);
(() => {
  const el = $('#news'); if (!el) return;
  const shut = () => { localStorage.setItem('qb2-news', '1'); el.classList.remove('show'); };
  $('#newsClose').addEventListener('click', shut);
  $('#newsNo').addEventListener('click', shut);
  el.addEventListener('click', e => { if (e.target === el) shut(); });
  $('#newsForm').addEventListener('submit', e => {
    e.preventDefault();
    $('#newsBody').innerHTML = '<h3>Welcome to the club.</h3><p>Your 10% code is on its way to your inbox. The puffs are waiting.</p>';
    localStorage.setItem('qb2-news', '1');
  });
})();
