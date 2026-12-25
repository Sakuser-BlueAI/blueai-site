(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  /* Runs fn the first time `amount` of el is on screen. Everything scroll-triggered plays once. */
  const once = (el, fn, amount) => {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fn();
    }, { threshold: amount });
    io.observe(el);
  };

  /* ── Rolling figures ──
     Each digit rolls from blank to its final value, so no wrong figure is ever readable.
     Screen readers get the plain text. */
  $$('[data-roll]').forEach((el) => {
    const text = el.textContent;
    const visual = document.createElement('span');
    visual.className = 'odo';
    visual.setAttribute('aria-hidden', 'true');
    [...text].forEach((char, i) => {
      const col = document.createElement('span');
      if (/\d/.test(char)) {
        col.className = 'reel';
        col.style.cssText = `--n:1;--d:${text.length - i}`;
        col.innerHTML = `<i>&nbsp;</i><i>${char}</i>`;
      } else {
        col.innerHTML = `<i>${char}</i>`;
      }
      visual.append(col);
    });
    const spoken = document.createElement('span');
    spoken.className = 'sr';
    spoken.textContent = text;
    el.replaceChildren(spoken, visual);
  });

  /* ── Navigation: phone menu ── */
  const toggle = $('#navToggle');
  const links = $('#navLinks');
  const setMenu = (open, returnFocus) => {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    $('#main').inert = open;
    $('.foot').inert = open;
    if (returnFocus) toggle.focus();
  };
  const menuOpen = () => links.classList.contains('open');
  toggle.addEventListener('click', () => setMenu(!menuOpen()));
  // Links and the logo close the menu. So does the backdrop, which belongs to #nav and keeps the tap off the page below.
  $('#nav').addEventListener('click', (e) => { if (e.target.closest('a') || e.target.id === 'nav') setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen()) setMenu(false, true); });
  matchMedia('(min-width: 861px)').addEventListener('change', () => setMenu(false));

  /* ── Navigation: underline the section crossing the middle of the screen ── */
  const spied = new Map($$('a[href^="#"]:not(.btn)', links).map((a) => [$(a.getAttribute('href')), a]));
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    const a = spied.get(e.target);
    if (e.isIntersecting) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -50% 0px' });
  spied.forEach((_, section) => spy.observe(section));

  /* ── Admission rate: 100 marks, five left standing ── */
  const hundred = $('#hundred');
  hundred.innerHTML = Array.from({ length: 100 }, (_, i) => `<i style="--k:${i}"${i < 5 ? ' class="in-five"' : ''}></i>`).join('');

  /* ── Lines that draw themselves, and the 100 marks, when they come into view ── */
  if (!reduced.matches) {
    $$('[data-draw]').forEach((el) => {
      el.classList.add('undrawn');
      once(el, () => el.classList.remove('undrawn'), 0.4);
    });
    hundred.classList.add('undrawn');
    once(hundred, () => hundred.classList.remove('undrawn'), 1);
  }

  /* ── Example task: the star is the pointer on the preference scale ── */
  const task = $('#task');
  const scale = $('#scale');
  const verdict = $('#verdict');
  const restore = $('#restore');
  let lastScore = 0;
  let turn = 0;
  const readScores = () => {
    let sum = 0;
    $$('.crit', task).forEach((f) => { sum += f.dataset.w * $('input:checked', f).value; });
    const size = Math.abs(sum);
    const level = size === 0 ? 0 : size <= 2 ? 1 : size <= 5 ? 2 : 3;
    const score = Math.sign(sum) * level;
    const text = score === 0
      ? 'About equal'
      : `${score > 0 ? 'A' : 'B'} is ${['', 'slightly ', '', 'much '][level]}better`;
    if (verdict.textContent !== text) verdict.textContent = text;
    if (score !== lastScore) { turn += score > lastScore ? -1 : 1; lastScore = score; }
    scale.style.setProperty('--p', score / 3);
    scale.style.setProperty('--turn', turn);
  };
  task.addEventListener('change', () => {
    task.classList.remove('unmarked');
    readScores();
    restore.hidden = $$('input', task).every((i) => i.checked === i.defaultChecked);
  });
  restore.addEventListener('click', () => {
    task.reset();
    readScores();
    verdict.focus({ preventScroll: true });
    restore.hidden = true;
  });
  if (!reduced.matches) {
    scale.style.setProperty('--p', 0);
    scale.style.setProperty('--turn', 0);
    task.classList.add('unmarked');
    once(scale, () => { readScores(); task.classList.remove('unmarked'); }, 1);
  } else {
    readScores();
  }

  /* ── OpsFlow example: four projects, one screen per stage. Invented content, captioned as such. ── */
  const PROJECTS = [
    {
      pct: 82, state: 'on track',
      brief: 'Compare two model versions on multi-step coding problems.',
      rubric: ['Both solutions are run against the tests', 'The reasoning is compared with the code', 'Edge cases are checked'],
      staff: ['Algorithm and data structure reviewers', 'Systems programming reviewers', 'Evaluation lead'],
      review: 'The grader missed that Answer B fails on an empty list. It goes back.', fail: 2,
      out: ['Graded comparisons', 'Quality report', 'Spend report'],
    },
    {
      pct: 64, state: 'on track',
      brief: 'Write and review instruction data in several languages.',
      rubric: ['The meaning of the source is kept', 'It reads as if a native speaker wrote it', 'The style guide is followed'],
      staff: ['Native-language writers', 'Localization reviewers', 'Project lead'],
      review: 'The meaning is right, but one phrase reads like a word-for-word translation.', fail: 1,
      out: ['Reviewed dataset', 'Quality report', 'Spend report'],
    },
    {
      pct: 91, state: 'in review',
      brief: 'Complete and correct product attributes so that search can use them.',
      rubric: ['Attributes match the product', 'The category is correct', 'The title follows the store’s style'],
      staff: ['Catalog specialists', 'Retail data reviewers', 'Operations lead'],
      review: 'Material and size are right. The category should be outdoor, not garden.', fail: 1,
      out: ['Enriched catalog file', 'Quality report', 'Spend report'],
    },
    {
      pct: 38, state: 'ramping',
      brief: 'Sort incoming support requests so that agents see the urgent ones first.',
      rubric: ['Urgent requests are flagged', 'Personal data stays protected', 'The reason for each priority is stated'],
      staff: ['Customer support specialist', 'Model engineer', 'Delivery lead'],
      review: 'The priority is right, but the reason does not say which service is down.', fail: 2,
      out: ['Fine-tuned model, first version', 'Evaluation report', 'Spend report'],
    },
  ];
  const intro = (title, text) => `<h3 class="in" style="--i:0">${title}</h3><p class="big in" style="--i:1">${text}</p>`;
  const label = (text) => `<h4 class="in" style="--i:2">${text}</h4>`;
  const list = (items, status = () => '') => `<ul>${items.map((x, i) => `<li class="in" style="--i:${i + 3}"><span>${x}</span>${status(i)}</li>`).join('')}</ul>`;
  const tag = (cls, text) => `<span class="${cls}">${text}</span>`;
  const STAGES = [
    (p) => intro('Project brief', p.brief) + label('Rubric') + list(p.rubric),
    (p) => intro('Team', 'Experts matched to the brief.') + label('Roles on this project')
      + list(p.staff, () => tag('ok', 'Assigned')),
    (p) => intro('Task board', `${p.pct}% of tasks complete, ${p.state}.`)
      + `<div class="cells in" style="--i:2" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<i${i < p.pct ? ' class="f"' : ''}></i>`).join('')}</div>`
      + '<p class="cap in" style="--i:3">Each square is 1% of the tasks.</p>',
    (p) => intro('Review of one task', p.review) + label('Rubric check')
      + list(p.rubric, (i) => (i === p.fail ? tag('back', 'Needs work') : tag('ok', 'Pass'))),
    (p) => intro('Delivery', 'What this batch contains, how it was checked and what it cost.') + label('In this batch')
      + list(p.out, (i) => (i < 2 ? tag('ok', 'Ready to download') : tag('', 'Emailed on schedule'))),
  ];
  const LAST = STAGES.length - 1;
  const STEP_MS = 1150; // The whole run stays under five seconds
  const pipe = $('#pipe');
  const tabs = $$('.tab');
  const view = $('#view');
  const progs = $('#progs');
  let timer = null;
  let project = 0;
  let stage = LAST;
  const stop = () => { clearInterval(timer); timer = null; };
  const paint = () => {
    view.innerHTML = STAGES[stage](PROJECTS[project]);
    view.setAttribute('aria-labelledby', `t${stage}`);
  };
  const goTo = (i) => {
    stage = i;
    pipe.style.setProperty('--step', i);
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
    });
    paint();
  };
  let autoplay = !reduced.matches;
  const takeOver = () => { autoplay = false; stop(); };
  // Any click or keyboard focus in the example hands it to the visitor for good. Swipes past it do not.
  ['click', 'focusin'].forEach((type) => [pipe, $('#opsv')].forEach((el) => el.addEventListener(type, takeOver)));
  progs.addEventListener('change', (e) => {
    takeOver();
    project = Number(e.target.value);
    progs.style.setProperty('--r', project);
    paint();
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { takeOver(); goTo(i); });
    t.addEventListener('keydown', (e) => {
      const n = tabs.length;
      const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: LAST }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      takeOver();
      goTo(to);
      tabs[to].focus();
    });
  });
  // Browsers can restore a chosen project after a reload; start from whatever is checked.
  project = Number($('input:checked', progs).value);
  progs.style.setProperty('--r', project);
  goTo(autoplay ? 0 : LAST);
  if (autoplay) {
    once($('.tabs'), () => {
      if (!autoplay) return;
      timer = setInterval(() => {
        goTo(stage + 1);
        if (stage === LAST) stop();
      }, STEP_MS);
    }, 0.6);
  }

  /* ── Contact: the lines open from the star again ── */
  const contact = $('#contact');
  if (!reduced.matches) {
    contact.classList.add('pre');
    once($('.contact__copy h2'), () => contact.classList.remove('pre'), 0.5);
  }

  /* If the visitor turns on reduced motion while the page is open, settle everything at its end state. */
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    if (autoplay) { takeOver(); goTo(LAST); }
    readScores();
    task.classList.remove('unmarked');
    contact.classList.remove('pre');
    $$('.undrawn').forEach((el) => el.classList.remove('undrawn'));
  });

  /* ── Contact form: posts to Web3Forms once the hidden access_key field holds a real key ── */
  const form = $('#contactForm');
  const note = $('#formNote');
  const send = $('.send', form);
  const done = $('#done');
  const MESSAGES = {
    unavailable: 'Your message was not sent. The form is unavailable right now. Your text is still here, so please try again later.',
    offline: 'You appear to be offline. Your message is still here. Send it again once you are connected.',
    failed: 'Your message was not sent. Your text is still here. Check your connection and try again.',
  };
  const RULES = {
    name: (f) => (f.value.trim() ? '' : 'Enter your name.'),
    email: (f) => {
      if (!f.value.trim()) return 'Enter your work email.';
      return f.validity.valid ? '' : 'That email address looks incomplete.';
    },
  };
  form.noValidate = true; // The browser still validates when this script does not run
  const check = (name) => {
    const field = form.elements[name];
    const message = RULES[name](field);
    $(`#e-${name}`).textContent = message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !message;
  };
  const shake = (el) => {
    if (reduced.matches) return;
    el.classList.add('shake');
    el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
  };
  const setBusy = (busy) => {
    send.setAttribute('aria-disabled', String(busy));
    send.textContent = busy ? 'Sending' : 'Send message';
  };

  const showForm = () => { done.hidden = true; form.hidden = false; };
  const tell = (message) => {
    note.textContent = message;
    note.scrollIntoView({ block: 'nearest' });
  };
  $$('a[href="#contact"]').forEach((a) => a.addEventListener('click', () => {
    showForm();
    if (a.dataset.interest) form.elements.interest.value = a.dataset.interest;
  }));
  Object.keys(RULES).forEach((name) => form.elements[name].addEventListener('input', (e) => {
    if (e.target.hasAttribute('aria-invalid')) check(name);
  }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (send.getAttribute('aria-disabled') === 'true') return;
    note.textContent = '';
    const invalid = Object.keys(RULES).filter((name) => !check(name));
    if (invalid.length) {
      const field = form.elements[invalid[0]];
      field.focus();
      shake(field.closest('.field'));
      return;
    }
    if (!/^[0-9a-f-]{20,}$/i.test(form.elements.access_key.value)) {
      console.warn('The Web3Forms access_key is not set in index.html, so the contact form cannot send.');
      tell(MESSAGES.unavailable);
      return;
    }
    if (!navigator.onLine) { tell(MESSAGES.offline); return; }

    setBusy(true);
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 15000);
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        signal: abort.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(String(res.status));
      form.reset();
      form.hidden = true;
      done.hidden = false;
      $('h3', done).focus({ preventScroll: true });
      $('svg', done).scrollIntoView({ block: 'nearest' });
    } catch (err) {
      tell(MESSAGES.failed);
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  });
  $('#again').addEventListener('click', () => {
    showForm();
    form.elements.name.focus();
  });

  $('#yr').textContent = new Date().getFullYear();
})();
