/* Anasuya Chakroborty Annya — Portfolio interactions */
(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- Nav ---------- */
  const nav = $('#siteNav');
  const navLinks = $('#navLinks');
  const burger = $('#burger');

  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
    const toTop = $('#toTop');
    if (toTop) toTop.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    $$('a', navLinks).forEach(a => a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }));
  }

  /* ---------- Active nav link ---------- */
  const sections = $$('section[id], header[id]');
  const linkFor = {};
  $$('a[href^="#"]', navLinks || document).forEach(a => { linkFor[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        Object.values(linkFor).forEach(a => a.classList.remove('active'));
        const a = linkFor[e.target.id];
        if (a) a.classList.add('active');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const ro = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => ro.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* ---------- Counters ---------- */
  const animateCount = el => {
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals) + suffix;
    };
    requestAnimationFrame(step);
  };
  const counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { animateCount(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => co.observe(c));
  } else {
    counters.forEach(c => {
      c.textContent = parseFloat(c.dataset.count).toFixed(parseInt(c.dataset.decimals || '0', 10)) + (c.dataset.suffix || '');
    });
  }

  /* ---------- Gallery filters ---------- */
  const filterBtns = $$('#filters .filter');
  const captures = $$('#captures .capture');
  const spotlightCaptures = $$('#ewerc .capture');
  const allCaptures = spotlightCaptures.concat(captures);
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    captures.forEach(fig => {
      fig.classList.toggle('hide', !(f === 'all' || fig.dataset.cat === f));
    });
  }));

  /* ---------- Lightbox ---------- */
  const lightbox = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');
  let current = -1;

  const visible = () => allCaptures.filter(c => !c.classList.contains('hide'));

  const show = idx => {
    const list = visible();
    if (!list.length) return;
    current = (idx + list.length) % list.length;
    const fig = list[current];
    const img = $('img', fig);
    const cap = $('figcaption', fig);
    lbImg.src = img.dataset.full || img.src;
    lbImg.alt = img.alt || '';
    lbCap.textContent = cap ? cap.textContent : (img.alt || '');
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (lightbox && lbImg) {
    allCaptures.forEach(fig => fig.addEventListener('click', () => show(visible().indexOf(fig))));
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', e => { e.stopPropagation(); show(current - 1); });
    $('#lbNext').addEventListener('click', e => { e.stopPropagation(); show(current + 1); });
    lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  /* ---------- Footer year ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
