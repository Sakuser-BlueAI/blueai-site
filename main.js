(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasIO = 'IntersectionObserver' in window;

  const nav = $('#nav');
  const links = $('#navLinks');
  const toggle = $('#navToggle');
  const progress = $('#navProgress');

  /* ── Nav: sticky background + scroll progress ── */
  let queued = false;
  const paintScroll = () => {
    queued = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle('is-stuck', y > 12);
    progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
  };
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paintScroll);
  };
  paintScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ── Nav: mobile menu ── */
  const setMenu = (open) => {
    links.classList.toggle('is-open', open);
    nav.classList.toggle('is-menu', open);
    document.documentElement.classList.toggle('no-scroll', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 821px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ── Nav: highlight the section in view ── */
  if (hasIO) {
    const spyLinks = new Map();
    $$('a[href^="#"]', links).forEach((a) => {
      const sec = document.getElementById(a.getAttribute('href').slice(1));
      if (sec && !a.classList.contains('btn')) spyLinks.set(sec, a);
    });
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const a = spyLinks.get(en.target);
        if (en.isIntersecting) {
          spyLinks.forEach((l) => l.removeAttribute('aria-current'));
          a.setAttribute('aria-current', 'true');
        } else if (a.hasAttribute('aria-current')) {
          a.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spyLinks.forEach((_, sec) => spy.observe(sec));
  }

  /* ── Scroll reveal, staggered inside grids ── */
  if (hasIO && !reduce) {
    const staggerGroups = '.arms, .cards, .why__list, .inds, .clients__segs, .clients__lead, .feat, .sec__list, .flow, .faq__list';
    $$(staggerGroups).forEach((group) => {
      [...group.children].forEach((child, i) => {
        child.style.setProperty('--i', i);
        child.dataset.rv = '';
      });
    });
    const singles = '.head, .split__title, .split__sub, .product__copy > .eyebrow, .product__copy > h2, .product__lede, .product__copy > .btn, .why__stat, .sec__copy, .cta > *';
    const targets = [...$$(singles), ...$$('[data-rv]')];

    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        io.unobserve(el);
        el.classList.add('in');
        // Hand the element back to its own styles once revealed, so hover
        // transitions aren't slowed by the reveal's duration and delay.
        const delay = (parseInt(el.style.getPropertyValue('--i'), 10) || 0) * 80;
        setTimeout(() => {
          el.classList.remove('rv', 'in');
          el.style.removeProperty('--i');
        }, 900 + delay);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    targets.forEach((el) => { el.classList.add('rv'); io.observe(el); });
  }

  /* ── Count-up numbers ── */
  const fmt = (v, dec) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const countUp = (el, delay = 0) => {
    const to = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const dur = 1500;
    el.textContent = fmt(0, dec);
    setTimeout(() => {
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(to * eased, dec);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay);
  };
  if (hasIO && !reduce) {
    const counter = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        counter.unobserve(en.target);
        countUp(en.target, en.target.closest('.console') ? 700 : 150);
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach((el) => counter.observe(el));
  }

  /* ── Hero console: gentle "live" updates while it is on screen ── */
  const consoleEl = $('#console');
  const bars = $$('.console__rows .bar i');
  const experts = $('#kpiExperts');
  if (hasIO && !reduce && consoleEl) {
    let timer = null;
    let expertCount = 1240;
    const tick = () => {
      if (document.hidden) return;
      const bar = bars[Math.floor(Math.random() * bars.length)];
      const w = parseFloat(bar.style.getPropertyValue('--w'));
      const next = w >= 96 ? 28 + Math.random() * 10 : Math.min(w + 1 + Math.random() * 3, 97);
      bar.style.setProperty('--w', next.toFixed(1) + '%');
      expertCount = Math.max(1200, Math.min(1290, expertCount + Math.round(Math.random() * 6 - 2.5)));
      experts.textContent = fmt(expertCount, 0);
    };
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !timer) timer = setInterval(tick, 2200);
      else if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; }
    }, { threshold: 0.2 }).observe(consoleEl);
  }

  /* ── OpsFlow pipeline: the active step travels through the stages ── */
  const flow = $('#flow');
  if (hasIO && !reduce && flow) {
    const steps = $$('.flow__step', flow);
    let idx = steps.length - 1;
    let timer = null;
    const paint = () => steps.forEach((s, i) => {
      s.classList.toggle('is-active', i === idx);
      s.classList.toggle('is-done', i < idx);
    });
    const advance = () => {
      if (document.hidden) return;
      idx = (idx + 1) % steps.length;
      paint();
    };
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !timer) { idx = -1; advance(); timer = setInterval(advance, 1700); }
      else if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; }
    }, { threshold: 0.35 }).observe(flow);
  }

  /* ── Pointer effects (mouse only) ── */
  if (finePointer && !reduce) {
    // Hero: spotlight on the grid and a slight 3D tilt on the console
    const hero = $('.hero');
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
      hero.style.setProperty('--my', `${e.clientY - r.top}px`);
      consoleEl.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
      consoleEl.style.setProperty('--rx', `${(-y * 5).toFixed(2)}deg`);
    });
    hero.addEventListener('pointerleave', () => {
      consoleEl.style.setProperty('--ry', '0deg');
      consoleEl.style.setProperty('--rx', '0deg');
    });

    // Cards: a soft glow that follows the cursor
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest && e.target.closest('.glow');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* ── Contact form: posts to Web3Forms once the hidden access_key field holds a real key ── */
  const form = $('#contactForm');
  const note = $('#formNote');
  const submitBtn = $('button[type="submit"]', form);
  const endpoint = form.getAttribute('action');
  const connected = /^[0-9a-f-]{20,}$/i.test(form.elements.access_key.value);
  const say = (msg, state) => {
    note.textContent = msg;
    note.classList.toggle('is-ok', state === 'ok');
    note.classList.toggle('is-err', state === 'err');
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      say('Please add your name and a valid work email.', 'err');
      return;
    }
    if (!connected) {
      say('This form is not connected yet — it needs an access key before launch.', 'err');
      return;
    }
    submitBtn.disabled = true;
    say('Sending…');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(String(res.status));
      form.reset();
      say('Thank you — your message is on its way. We will be in touch shortly.', 'ok');
    } catch (err) {
      say('Sorry, that did not send. Please try again in a moment.', 'err');
    } finally {
      submitBtn.disabled = false;
    }
  });

  $('#yr').textContent = new Date().getFullYear();
})();
