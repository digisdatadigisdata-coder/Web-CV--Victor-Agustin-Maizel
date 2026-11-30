/* movimientos.js — Movimientos físicos premium ligados al scroll (GSAP + ScrollTrigger del chasis).
   Cargar después de chasis.js y antes de main.js. Uso desde main.js: KitMov.mazo(...), KitMov.solapas(...), KitMov.depositar(...).
   Principios: el papel nunca es translúcido; una pieza nueva entra POR ENCIMA de la anterior y se asienta;
   la sombra crece al aterrizar; las de abajo se oscurecen con una capa, no con opacidad; el texto nunca se recorta;
   ningún contenedor queda vacío; todo con scrub (≥ 25 svh por paso); con movimiento reducido todo queda estático y visible. */
window.KitMov = (() => {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => innerWidth <= 760;
  const ok = () => window.gsap && window.ScrollTrigger && !reduce();
  const giro = (el, i) => parseFloat(getComputedStyle(el).getPropertyValue('--giro')) || [-1.6, 1.2, -0.8, 1.8, -1.2][i % 5];
  const SOMBRA_AIRE = '0 40px 70px -30px rgba(0,0,0,.45)';
  const SOMBRA_APOYO = '0 1px 0 rgba(0,0,0,.08), 0 12px 28px -16px rgba(0,0,0,.30)';

  // Capa que oscurece una hoja cuando otra le cae encima (en vez de bajarle la opacidad).
  function capa(el) {
    let c = el.querySelector(':scope > .kitmov-capa');
    if (!c) { c = document.createElement('i'); c.className = 'kitmov-capa'; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;border-radius:inherit;z-index:5';
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.appendChild(c); }
    return c;
  }

  /* MAZO: tarjetas que se reparten una sobre otra en una escena fija.
     stage: sección (se fija con pin); cards: elementos apilados en el mismo lugar (position:absolute dentro de un contenedor).
     La primera arranca visible. Cada siguiente entra desde abajo (o desde el costado en desktop si dir:'lado'), girada,
     y se asienta en su giro final; la de abajo baja 1–2 % y se oscurece apenas. Nada se va: queda la pila real. */
  function mazo(stage, cards, { dir = 'abajo', vhPorPaso = 45 } = {}) {
    cards = [...cards]; if (!cards.length) return;
    stage.style.overflow = 'hidden';
    cards.forEach((c, i) => { c.style.zIndex = 10 + i; gsap.set(c, { rotation: giro(c, i), boxShadow: SOMBRA_APOYO }); });
    if (!ok()) return;
    const desde = c => dir === 'lado' && !mobile() ? { x: () => innerWidth - c.getBoundingClientRect().left + 40, yPercent: 6 } : { y: () => innerHeight - c.getBoundingClientRect().top + 40, x: 0 };
    cards.slice(1).forEach((c, k) => gsap.set(c, { ...desde(c), rotation: giro(c, k + 1) + (k % 2 ? -7 : 7), boxShadow: SOMBRA_AIRE }));
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stage, start: 'top top', end: () => '+=' + (cards.length - 1) * innerHeight * vhPorPaso / 100, scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
    cards.slice(1).forEach((c, k) => {
      const i = k + 1, t = k;
      tl.to(c, { x: 0, y: 0, yPercent: 0, rotation: giro(c, i), duration: 0.8, ease: 'power3.out' }, t)
        .to(c, { boxShadow: SOMBRA_APOYO, duration: 0.25, ease: 'power2.out' }, t + 0.6)
        .to(cards.slice(0, i), { yPercent: '+=1.5', scale: 0.985, duration: 0.8, ease: 'power2.out' }, t)
        .to(cards.slice(0, i).map(capa), { opacity: 0.06, duration: 0.8 }, t)
        .to({}, { duration: 0.2 }, t + 0.8); // pausa: la tarjeta queda asentada antes de la siguiente
    });
    return tl;
  }

  /* SOLAPAS: carpeta con pestañas; cada hoja sale del bolsillo y cubre a la anterior.
     folder: contenedor de la carpeta (se fija); sheets: hojas apiladas en el mismo lugar; tabs: pestañas (mismo orden).
     La hoja nueva sube desde dentro de la carpeta (recortada por el borde del bolsillo, no por su contenido), gira apenas
     y se asienta; la anterior queda debajo oscurecida. La pestaña activa cambia cuando la hoja llega a la mitad. */
  function solapas(folder, sheets, tabs = [], { vhPorPaso = 50 } = {}) {
    sheets = [...sheets]; tabs = [...tabs]; if (!sheets.length) return;
    const activar = i => tabs.forEach((t, j) => t.classList.toggle('is-activa', i === j));
    activar(0);
    sheets.forEach((s, i) => { s.style.zIndex = 10 + i; gsap.set(s, { rotation: giro(s, i) * 0.6, boxShadow: SOMBRA_APOYO }); });
    if (!ok()) return;
    sheets.slice(1).forEach(s => gsap.set(s, { yPercent: 104, rotation: 0, boxShadow: SOMBRA_AIRE }));
    let ultimo = 0;
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: folder, start: 'top top', end: () => '+=' + (sheets.length - 1) * innerHeight * vhPorPaso / 100, scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
    tl.eventCallback('onUpdate', () => { const i = Math.min(sheets.length - 1, Math.floor(tl.time() + 0.45)); if (i !== ultimo) { ultimo = i; activar(i); } });
    sheets.slice(1).forEach((s, k) => {
      const i = k + 1, t = k;
      tl.to(s, { yPercent: 0, rotation: giro(s, i) * 0.6, duration: 0.8, ease: 'power3.out' }, t)
        .to(s, { boxShadow: SOMBRA_APOYO, duration: 0.25 }, t + 0.6)
        .to(sheets.slice(0, i).map(capa), { opacity: 0.05, duration: 0.8 }, t)
        .to({}, { duration: 0.2 }, t + 0.8);
    });
    return tl;
  }

  /* DEPOSITAR: un objeto (foto, hoja, sello, ficha) que se apoya sobre la mesa al entrar en pantalla.
     Baja desde arriba, con un poco más de giro, y se asienta; la sombra pasa de "en el aire" a "apoyada". Una vez. */
  function depositar(els, { escalonado = 0.12 } = {}) {
    els = [...(els.length !== undefined ? els : [els])];
    els.forEach((el, i) => gsap.set(el, { rotation: giro(el, i), boxShadow: SOMBRA_APOYO }));
    if (!ok()) return;
    els.forEach((el, i) => {
      gsap.fromTo(el, { y: mobile() ? -24 : -48, rotation: giro(el, i) + (i % 2 ? -4 : 4), boxShadow: SOMBRA_AIRE },
        { y: 0, rotation: giro(el, i), boxShadow: SOMBRA_APOYO, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 55%', scrub: 0.6 } });
    });
  }

  /* SELLAR: un sello que se estampa (escala 1.25 → 1 con un leve rebote de tinta, sin rebote de posición). */
  function sellar(els) {
    els = [...(els.length !== undefined ? els : [els])];
    if (!ok()) return;
    els.forEach(el => gsap.fromTo(el, { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 0.9, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 65%', scrub: 0.4 } }));
  }

  /* PROFUNDIDAD: capas que se mueven a distinta velocidad mientras la sección cruza la pantalla (cámara que pasa).
     capas: [{ el, z }] con z de -1 (fondo, lento) a 1 (primer plano, rápido). Distancia total moderada: se siente, no marea. */
  function profundidad(seccion, capas, { recorrido = 14 } = {}) {
    if (!ok()) return;
    capas.forEach(({ el, z }) => {
      if (!el) return;
      gsap.fromTo(el, { yPercent: recorrido * z * (mobile() ? 0.5 : 1) }, { yPercent: -recorrido * z * (mobile() ? 0.5 : 1), ease: 'none',
        scrollTrigger: { trigger: seccion, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
    });
  }

  /* CÁMARA: viaja sobre un "mundo" (plano, mesa, documento grande) con una sola escala y un solo punto de mira.
     paradas: [{ x, y, escala }] en % del mundo (0–100) — la escena se fija y la cámara pasa de parada en parada. */
  function camara(seccion, mundo, paradas, { vhPorParada = 60 } = {}) {
    if (!ok() || paradas.length < 2) return;
    gsap.set(mundo, { transformOrigin: '0 0' });
    const pose = p => () => { const w = mundo.offsetWidth, h = mundo.offsetHeight, vw = seccion.clientWidth, vh = seccion.clientHeight;
      return { x: vw / 2 - (p.x / 100) * w * p.escala, y: vh / 2 - (p.y / 100) * h * p.escala, scale: p.escala }; };
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: seccion, start: 'top top', end: () => '+=' + (paradas.length - 1) * innerHeight * vhPorParada / 100, scrub: 0.8, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
    const p0 = pose(paradas[0])(); gsap.set(mundo, p0);
    paradas.slice(1).forEach((p, k) => { const f = pose(p); tl.to(mundo, { x: () => f().x, y: () => f().y, scale: p.escala, duration: 0.8, ease: 'power2.inOut' }, k).to({}, { duration: 0.2 }, k + 0.8); });
    return tl;
  }

  /* ABRIR: una bisagra real (tapa de carpeta, página, solapa de sobre, puerta). La pieza gira en 3D sobre su borde
     ('left' | 'right' | 'top' | 'bottom') y deja ver lo de abajo. Con scrub, ligada al tramo indicado. */
  function abrir(pieza, { borde = 'left', angulo = -165, trigger, start = 'top top', end = '+=70%', pin = false } = {}) {
    if (!ok()) return;
    const origen = { left: '0% 50%', right: '100% 50%', top: '50% 0%', bottom: '50% 100%' }[borde];
    const eje = borde === 'left' || borde === 'right' ? 'rotationY' : 'rotationX';
    gsap.set(pieza.parentElement, { perspective: 1800 });
    gsap.set(pieza, { transformOrigin: origen, transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' });
    return gsap.to(pieza, { [eje]: angulo, ease: 'power2.inOut', boxShadow: SOMBRA_AIRE,
      scrollTrigger: { trigger: trigger || pieza, start, end, scrub: 0.8, pin } });
  }

  /* LINEAS: titulares que suben dentro de su máscara, línea por línea, cuando entran (con scrub: se pueden "deshacer").
     Requiere el marcado <span class="line-mask"><span>texto</span></span> por línea. */
  function lineas(titulos) {
    if (!ok()) return;
    [...titulos].forEach(t => gsap.fromTo(t.querySelectorAll('.line-mask > *'), { yPercent: 105 }, { yPercent: 0, ease: 'power3.out', stagger: 0.12,
      scrollTrigger: { trigger: t, start: 'top 88%', end: 'top 60%', scrub: 0.6 } }));
  }

  return { mazo, solapas, depositar, sellar, profundidad, camara, abrir, lineas };
})();
