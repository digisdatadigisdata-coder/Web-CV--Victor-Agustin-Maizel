/* CHASIS BASE JS — No modificar ni reescribir. */
(() => {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  let lastY = scrollY;
  let ticking = false;
  const update = () => {
    const y = scrollY;
    const dy = y - lastY;
    nav.classList.toggle('is-solid', y > 40);
    if (window.__modalOpen || y < 80) nav.classList.remove('is-hidden');
    else if (dy > 6) nav.classList.add('is-hidden');
    else if (dy < -6) nav.classList.remove('is-hidden');
    if (Math.abs(dy) > 6) lastY = y;
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
})();

(() => {
  const dlg = document.getElementById('contact-dialog');
  if (!dlg) return;
  const agenda = dlg.querySelector('#dlg-agenda');
  const status = dlg.querySelector('#agenda-status');
  const closeBtn = dlg.querySelector('[data-close], .close, .dlg-close');
  const person = (dlg.dataset.name || '').trim();
  const TIMES = ['10:00', '12:30', '16:00'];
  const fmtWeekday = new Intl.DateTimeFormat('es-AR', { weekday: 'long' });
  const fmtNum = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' });
  const fmtDay = new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric' });
  const days = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  while (days.length < 4) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() !== 0 && cursor.getDay() !== 6) days.push(new Date(cursor));
  }

  let opener = null;
  let content = null;
  let loaded = false;
  let loading = false;

  const make = (tag, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  };

  const openModal = (trigger) => {
    opener = trigger || document.activeElement;
    window.__modalOpen = true;
    document.querySelector('.nav')?.classList.remove('is-hidden');
    document.documentElement.classList.add('is-modal');
    if (!dlg.open) dlg.showModal();
    if (agenda) loadAgenda();
  };

  document.querySelectorAll('[data-contact], .open-contact').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(btn);
    });
  });

  closeBtn?.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => {
    window.__modalOpen = false;
    document.documentElement.classList.remove('is-modal');
    if (opener && typeof opener.focus === 'function') opener.focus();
  });

  function buildSkeleton() {
    const book = make('div', 'dlg-book');
    const cal = make('div', 'dlg-cal');
    cal.append(make('div', 'dlg-skel-bar dlg-skel-title'));
    const dayList = make('div', 'dlg-days');
    for (let i = 0; i < 4; i += 1) dayList.append(make('div', 'dlg-skel-bar dlg-skel-day'));
    cal.append(dayList);
    const times = make('div', 'dlg-times');
    times.append(make('div', 'dlg-skel-bar dlg-skel-title'));
    const slots = make('div', 'dlg-slots');
    for (let i = 0; i < 3; i += 1) slots.append(make('div', 'dlg-skel-bar dlg-skel-slot'));
    times.append(slots);
    book.append(cal, times);
    agenda.replaceChildren(book);
    agenda.setAttribute('aria-busy', 'true');
    if (status) status.textContent = 'Cargando agenda…';
  }

  function buildContent() {
    const book = make('div', 'dlg-book');
    const cal = make('section', 'dlg-cal');
    cal.setAttribute('aria-label', 'Días de ejemplo');
    const calTitle = make('p', 'dlg-cap');
    calTitle.textContent = 'Elegí un día';
    const dayList = make('div', 'dlg-days');

    const times = make('section', 'dlg-times');
    times.setAttribute('aria-label', 'Horarios de ejemplo');
    const timesTitle = make('p', 'dlg-cap');
    const slotList = make('div', 'dlg-slots');

    function selectDay(index) {
      dayButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', i === index ? 'true' : 'false'));
      timesTitle.textContent = `Horarios · ${fmtDay.format(days[index])}`;
      slotList.replaceChildren(...TIMES.map((time) => makeSlot(index, time)));
    }

    function makeSlot(index, time) {
      const slot = make('button', 'dlg-slot');
      slot.type = 'button';
      slot.textContent = time;
      slot.setAttribute('aria-pressed', 'false');
      slot.setAttribute('aria-label', `${time}, ${fmtWeekday.format(days[index])} ${fmtNum.format(days[index])}`);
      slot.addEventListener('click', () => {
        slotList.querySelectorAll('.dlg-slot').forEach((s) => s.setAttribute('aria-pressed', 'false'));
        slot.setAttribute('aria-pressed', 'true');
        if (status) {
          const who = person ? ` ${person} todavía no` : ' Todavía no';
          status.textContent = `Agenda de ejemplo: el ${fmtDay.format(days[index])} a las ${time} figura libre.${who} tiene el calendario conectado, así que este horario no se reservó.`;
        }
      });
      return slot;
    }

    const dayButtons = days.map((day, index) => {
      const btn = make('button', 'dlg-day-btn');
      btn.type = 'button';
      btn.dataset.index = String(index);
      const wd = make('span', 'dlg-day-wd');
      wd.textContent = fmtWeekday.format(day);
      const num = make('span', 'dlg-day-num');
      num.textContent = fmtNum.format(day);
      btn.append(wd, num);
      btn.addEventListener('click', () => selectDay(index));
      return btn;
    });

    dayList.append(...dayButtons);
    cal.append(calTitle, dayList);
    times.append(timesTitle, slotList);
    book.append(cal, times);
    selectDay(0);
    return book;
  }

  const nextFrames = () => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });

  async function loadAgenda() {
    if (loading) return;
    if (loaded && content) {
      agenda.replaceChildren(content);
      agenda.setAttribute('aria-busy', 'false');
      return;
    }
    loading = true;
    buildSkeleton();
    if (!content) content = buildContent();
    const cap = new Promise((resolve) => setTimeout(resolve, 2500));
    try {
      if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, cap]);
    } catch (e) {}
    await Promise.race([nextFrames(), new Promise((resolve) => setTimeout(resolve, 400))]);
    loading = false;
    if (!dlg.open) return;
    agenda.replaceChildren(content);
    agenda.setAttribute('aria-busy', 'false');
    if (status) status.textContent = 'Elegí un día y un horario de ejemplo.';
    loaded = true;
  }
})();

window.KitBase = (() => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function finishLoader(minMs = 1900) {
    if (!window.__loaderDone) return;
    const wait = Math.max(0, minMs - performance.now());
    const fonts = document.fonts
      ? Promise.race([document.fonts.ready, sleep(1500)])
      : Promise.resolve();
    fonts.then(() => setTimeout(() => {
      if (location.hash !== '#ready') window.scrollTo(0, 0);
      window.__loaderDone();
    }, wait));
  }

  function loadFontsAndMeasure(fontSpecs = [], measureFn = () => {}) {
    const run = () => { try { measureFn(); } catch {} };
    run();
    const specs = Array.isArray(fontSpecs) ? fontSpecs : [fontSpecs];
    if (document.fonts) {
      Promise.allSettled(specs.map((s) => document.fonts.load(s)))
        .then(() => document.fonts.ready)
        .then(() => { run(); window.ScrollTrigger?.refresh(); });
    }
    addEventListener('load', () => { run(); window.ScrollTrigger?.refresh(); }, { once: true });
    let fitW = innerWidth;
    let fitH = innerHeight;
    addEventListener('resize', () => {
      if (Math.abs(innerWidth - fitW) < 2 && Math.abs(innerHeight - fitH) < 80) return;
      fitW = innerWidth;
      fitH = innerHeight;
      run();
      window.ScrollTrigger?.refresh();
    }, { passive: true });
  }

  return { finishLoader, loadFontsAndMeasure };
})();
