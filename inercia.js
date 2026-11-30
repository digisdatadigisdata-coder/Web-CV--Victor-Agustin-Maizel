/* Kit base — scroll con inercia (obligatorio en todas las webs; no se edita).
   La rueda y el trackpad acumulan impulso y frenan de a poco: así se nota que la página sigue
   aunque una escena esté fija. Usa Lenis (cargado antes desde el CDN). En celular se respeta
   la inercia nativa del dedo. Con movimiento reducido no se activa. */
(() => {
  'use strict';
  if (!window.Lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const css = document.createElement('style');
  css.textContent = 'html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-stopped{overflow:hidden}';
  document.head.append(css);
  const lenis = new Lenis({
    lerp: 0.075,            // frenado suave y progresivo
    wheelMultiplier: 1.05,  // cada golpe de rueda suma impulso
    smoothWheel: true,
    syncTouch: false,       // el dedo usa la inercia nativa del teléfono
    anchors: true,
    prevent: node => !!node.closest?.('dialog, [data-lenis-prevent]')
  });
  window.KitInercia = lenis;
  const conGsap = () => window.gsap && window.ScrollTrigger;
  if (conGsap()) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  // Mientras el loader o un diálogo están abiertos, la página no se desplaza.
  const sync = () => {
    const quieto = document.documentElement.classList.contains('is-loading') || !!document.querySelector('dialog[open]');
    quieto ? lenis.stop() : lenis.start();
  };
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'open'], subtree: true });
  sync();
})();
