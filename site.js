(() => {
  const loading = document.querySelector('.loading');
  if (loading) {
    let seen = false;
    try { seen = sessionStorage.getItem('kit-loading') === '1'; sessionStorage.setItem('kit-loading', '1'); } catch (e) { /* 保存できない設定でも動く */ }
    if (window.__kitCheck || seen || matchMedia('(prefers-reduced-motion: reduce)').matches) loading.remove();
  }

  const header = document.querySelector('.header');
  const fv = document.querySelector('.fv');
  const onScroll = () => header.classList.toggle('is-scrolled', !fv || window.scrollY > fv.offsetHeight - header.offsetHeight);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const btn = document.querySelector('.menu-btn');
  const drawer = document.querySelector('.drawer');
  if (btn && drawer) {
    const headerBox = () => {
      const top = header.getBoundingClientRect().top;
      const h = Math.max(header.offsetHeight, ...[...header.querySelectorAll('.logo, .header__acts, .menu-btn')].map((e) => e.getBoundingClientRect().bottom - top));
      document.documentElement.style.setProperty('--header-box', `${Math.ceil(h)}px`);
    };
    headerBox();
    window.addEventListener('resize', headerBox);
    const set = (open) => {
      if (open) headerBox();
      drawer.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      document.documentElement.classList.toggle('is-locked', open);
    };
    const subs = [...drawer.querySelectorAll('.drawer__pm')];
    const setSub = (pm, open) => {
      pm.setAttribute('aria-expanded', String(open));
      pm.closest('.drawer__has-sub')?.classList.toggle('is-sub-open', open);
      const label = pm.getAttribute('aria-label') || '';
      pm.setAttribute('aria-label', open ? label.replace(/開く$/, '閉じる') : label.replace(/閉じる$/, '開く'));
    };
    subs.forEach((pm) => pm.addEventListener('click', () => setSub(pm, pm.getAttribute('aria-expanded') !== 'true')));
    btn.addEventListener('click', () => { const open = !drawer.classList.contains('is-open'); if (!open) subs.forEach((pm) => setSub(pm, false)); set(open); });
    drawer.addEventListener('click', (e) => { if (e.target.closest('a')) { subs.forEach((pm) => setSub(pm, false)); set(false); } });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { subs.forEach((pm) => setSub(pm, false)); set(false); } });
  }

  const enHeads = [...new Set([...document.querySelectorAll('.mask')].map((m) => m.parentElement))];
  enHeads.forEach((t) => [...t.children].filter((c) => c.classList.contains('mask')).forEach((m, i) => m.style.setProperty('--m', i)));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.classList.contains('rv')) {
        const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('rv'));
        el.style.setProperty('--rv-delay', `${sibs.indexOf(el) * 0.12}s`);
      }
      el.classList.add('is-on');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.rv, .ttl__en').forEach((el) => io.observe(el));
  enHeads.forEach((el) => io.observe(el));

  document.querySelectorAll('form[data-todo]').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));

})();

/* ---------- 案件の動き：KV の写真の切り替え（本番は動画）とキャッチ2案の切り替え（確認用） ---------- */
(() => {
  const kv = document.querySelector('.kv');
  if (!kv) return;
  const slides = kv.querySelectorAll('.kv__slide');
  let i = 0;
  if (slides.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => { slides[i].classList.remove('is-on'); i = (i + 1) % slides.length; slides[i].classList.add('is-on'); }, 5000);
  }
})();

/* 数字の数え上げ（画面に入ったら 0 から。Studio では埋め込みのコードで同じ動きを入れる） */
(() => {
  const nums = document.querySelectorAll('.num__n[data-count]');
  if (!nums.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const run = (el) => {
    const to = Number(el.dataset.count); const t0 = performance.now(); const dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }), { threshold: 0.6 });
  nums.forEach((el) => { el.textContent = '0'; io.observe(el); });
})();

(() => {
  const tabs = [...document.querySelectorAll('.ask__tab')];
  if (!tabs.length) return;
  const sel = (t) => tabs.forEach((b) => {
    const on = b === t;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
    const p = document.getElementById(b.getAttribute('aria-controls'));
    p.hidden = !on;
    if (on) p.querySelectorAll('.rv').forEach((e) => e.classList.add('is-on'));
  });
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => sel(b));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      sel(n); n.focus();
    });
  });
})();

(() => {
  if (window.__kitCheck || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const heads = document.querySelectorAll('.h2');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  heads.forEach((h) => { h.classList.add('is-blur'); io.observe(h); });
  const sweep = () => heads.forEach((h) => { if (h.getBoundingClientRect().top < innerHeight * 0.88) { h.classList.add('is-in'); io.unobserve(h); } });
  addEventListener('load', sweep);
  addEventListener('hashchange', sweep);
  const kv = document.querySelector('.kv__catch');
  if (kv) {
    kv.classList.add('is-blur');
    const wait = document.querySelector('.loading') ? 1900 : 300;
    setTimeout(() => kv.classList.add('is-in'), wait);
  }
})();
