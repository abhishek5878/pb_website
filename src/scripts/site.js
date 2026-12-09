/* The little script. Every page is complete without it.
   html.js    script is on (set in the head, src/layouts/Base.astro).
   html.live  script on and motion allowed: rooms cut, two lines are held, one lands out of order.
   html.still reduced motion: each band keeps its own colour and nothing is held. */
(() => {
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const live = root.classList.contains('live');
  const mini = root.classList.contains('mini');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { sessionStorage.setItem('vg-board', '1'); } catch (e) {}
  if (mini) { try { if (parent !== window) parent.postMessage('vg-mini', '*'); } catch (e) {} }

  /* ---- 1. Rooms cut like edits. The frame takes the room on the centre line, at once, header included.
          With reduced motion the screen does not change under you: each band keeps its own colour and
          only the header, which travels with you, takes the room it is over. A reading page has no
          bands; its header keeps the colour of the room the piece lives in (data-in). ---- */
  const top = $('.top');
  const bands = $$('main [data-room], footer[data-room]');
  if (!mini && top && bands.length) {
    const meta = $('meta[name=theme-color]');
    const home = root.dataset.room || 'board';
    const fixed = !!top.dataset.in;
    let current = live ? home : '';
    const which = () => {
      const y = live ? innerHeight * 0.5 : top.offsetHeight;
      let room = home;
      for (const b of bands) if (b.getBoundingClientRect().top <= y) room = b.dataset.room;
      if (room === current) return;
      current = room;
      if (live) root.dataset.room = room; /* no transition anywhere: this is the cut */
      else if (!fixed) top.dataset.room = room;
      if (meta && !fixed) meta.content = getComputedStyle(live ? root : top).getPropertyValue('--ground').trim();
    };
    let tick = false;
    const on = () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; which(); }); };
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    which();
  }

  /* ---- 2. The hold. Two lines land a beat late and one lands out of order.
          Each is armed by this script only, plays once, and ends as plain text. Coming back in history skips them. ---- */
  if (live && 'IntersectionObserver' in window) {
    const back = (() => { try { return performance.getEntriesByType('navigation')[0].type === 'back_forward'; } catch (e) { return false; } })();
    const ahead = (el) => !back && el.getBoundingClientRect().bottom > 0;
    const when = (el, fn, margin = '0px 0px -30% 0px') => {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { rootMargin: margin });
      io.observe(el);
    };
    /* held: "(But please send money.)", "SEEN." */
    for (const el of $$('[data-late]')) {
      if (!ahead(el)) continue;
      el.classList.add('wait');
      when(el.closest('.set') || el, () => setTimeout(() => el.classList.remove('wait'), +el.dataset.late));
    }
    /* a jump cut: "who in my brain is editing this?" lands out of order, then the line is whole */
    for (const el of $$('[data-order]')) {
      if (!ahead(el)) continue;
      const words = el.textContent.trim().split(/\s+/);
      el.replaceChildren(...words.flatMap((w, i) => {
        const s = document.createElement('span');
        s.className = 'say-w wait'; s.textContent = w;
        return i ? [' ', s] : [s];
      }));
      const ws = $$('.say-w', el);
      when(el, () => el.dataset.order.split(',').forEach((i, k) => setTimeout(() => ws[+i] && ws[+i].classList.remove('wait'), 260 + k * 120)), '0px 0px -22% 0px');
    }
  }

  /* ---- 3. Screens ---- */
  if (!fine && !mini && !calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('auto', e.isIntersecting)), { threshold: 0.6 });
    $$('.glass[data-travel]').forEach((g) => io.observe(g));
  }
  /* this site inside itself: the still is always there; the live page is laid over it only once it has answered */
  const self = $('.self .glass[data-self]');
  if (self && !mini) {
    const f = document.createElement('iframe');
    f.title = 'This site, live, inside itself'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
    const fit = () => { f.style.transform = `scale(${self.clientWidth / 1440})`; };
    addEventListener('message', (e) => { if (e.data === 'vg-mini' && e.source === f.contentWindow) f.classList.add('ok'); });
    f.src = self.dataset.self;
    self.append(f);
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(self);
    fit();
  }
  /* the night sky plays only when motion is allowed and it is on screen */
  const sky = $('video.sky');
  if (sky && !mini && !calm && 'IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) sky.play().catch(() => {}); else sky.pause(); }), { threshold: 0.25 }).observe(sky);
  }

  /* ---- 4. Taste: choose a work and the readout gives his line about it. Pointer, tap and keyboard. ---- */
  const band = $('[data-taste]');
  const out = band && $('.readout', band);
  if (out) {
    const rest = [...out.childNodes];
    const works = $$('button.work', band);
    let picked = null;
    const el = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n; };
    const show = (b) => {
      const what = el('p', 'what', b.dataset.title);
      if (b.dataset.by) { what.append(' '); what.append(el('span', '', b.dataset.by)); }
      out.replaceChildren(what, el('p', 'his', b.dataset.line));
    };
    const settle = () => (picked ? show(picked) : out.replaceChildren(...rest));
    const pick = (b) => {
      if (picked) { picked.setAttribute('aria-expanded', 'false'); picked.parentNode.classList.remove('on'); }
      picked = picked === b ? null : b;
      if (picked) { picked.setAttribute('aria-expanded', 'true'); picked.parentNode.classList.add('on'); }
      settle();
    };
    for (const b of works) {
      b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', () => pick(b));
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(b); });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') settle(); });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) show(b); });
      b.addEventListener('blur', settle);
    }
  }
})();
