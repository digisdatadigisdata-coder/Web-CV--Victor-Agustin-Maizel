/* ==========================================================
   VICTOR AGUSTIN MAIZEL
   Movimiento propio sobre KitBase + KitMov + KitInercia.

   Desktop:
   - Observación de cajas estables.
   - Entrada única por nodo.
   - Scroll ligado a objetos decorativos independientes.
   - No scrub sobre textos ni retrato.

   Mobile y tablet:
   - Patrón .mob-anim + .rv + .in.
   - IntersectionObserver con toggle.
   - Sin GSAP propio, pin ni scrub.

   La agenda y el comportamiento de la navbar siguen
   exclusivamente en chasis.js.
   ========================================================== */

"use strict";

(() => {
  const root = document.documentElement;

  const $ = (selector, scope = document) =>
    scope.querySelector(selector);

  const $$ = (selector, scope = document) =>
    Array.from(scope.querySelectorAll(selector));

  const mobileQuery = matchMedia("(max-width: 900px)");

  const reducedQuery = matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const hasObserver = "IntersectionObserver" in window;

  const targets = $$(".rv");

  const watchers = $$(".watch").filter((watcher) =>
    Array.from(watcher.children).some(
      (child) => child.classList.contains("rv")
    )
  );

  const entered = new WeakSet();

  let desktopObserver = null;
  let mobileObserver = null;
  let motionContext = null;
  let refreshFrame = 0;
  let readyForScenes = false;
  let configuredMode = null;
  let loaderRevealing =
    !root.classList.contains("is-loading");

  /* ========================================================
     HELPERS DE VISIBILIDAD
     ======================================================== */

  function isAvailable(element) {
    return element.getClientRects().length > 0;
  }

  function intersectsViewport(element, bottomMargin = 0) {
    if (!isAvailable(element)) return false;

    const rect = element.getBoundingClientRect();

    const viewportHeight =
      document.documentElement.clientHeight || innerHeight;

    const viewportWidth =
      document.documentElement.clientWidth || innerWidth;

    return (
      rect.bottom > 0 &&
      rect.top < viewportHeight - bottomMargin &&
      rect.right > 0 &&
      rect.left < viewportWidth
    );
  }

  function directTargets(watcher) {
    return Array.from(watcher.children).filter(
      (child) => child.classList.contains("rv")
    );
  }

  function markEntered(element) {
    if (!element) return;

    entered.add(element);
    element.classList.add("entered");
  }

  function revealWatcher(watcher) {
    if (!watcher) return;

    directTargets(watcher).forEach(markEntered);

    if (desktopObserver) {
      desktopObserver.unobserve(watcher);
    }
  }

  function revealAll() {
    targets.forEach((element) => {
      markEntered(element);
      element.classList.add("in");
    });
  }

  function stopObservers() {
    desktopObserver?.disconnect();
    mobileObserver?.disconnect();

    desktopObserver = null;
    mobileObserver = null;
  }

  function revealElementImmediately(element) {
    if (!element) return;

    element.style.transition = "none";

    markEntered(element);
    element.classList.add("in");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        element.style.removeProperty("transition");
      });
    });
  }

  function revealVisible({ includeHero = false } = {}) {
    watchers.forEach((watcher) => {
      if (!intersectsViewport(watcher)) return;

      directTargets(watcher).forEach((element) => {
        if (
          element.hasAttribute("data-intro") &&
          !loaderRevealing &&
          !includeHero
        ) return;

        markEntered(element);
        element.classList.add("in");
      });
    });
  }

  /* ========================================================
     AJUSTE TIPOGRÁFICO DEL HERO

     Se miden las dos líneas completas con Arial.
     Se cambia font-size; nunca scaleX o scaleY.
     El contenedor conserva su tamaño lógico.
     ======================================================== */

  function measureHero() {
    const name = $(".hero-name");

    if (!name) return;

    name.style.removeProperty("font-size");

    const computed = getComputedStyle(name);

    const originalSize = parseFloat(computed.fontSize);

    if (!originalSize || !name.clientWidth) return;

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) return;

    context.font =
      `${computed.fontWeight} ${originalSize}px Arial`;

    const lines = $$(".name-line > .rv", name);

    const widest = Math.max(
      1,
      ...lines.map((line) => {
        const metrics = context.measureText(
          line.textContent.trim()
        );

        return Math.max(
          metrics.width,
          (metrics.actualBoundingBoxLeft || 0) +
          (metrics.actualBoundingBoxRight || metrics.width)
        );
      })
    );

    const availableWidth = name.clientWidth;

    const widthLimit =
      originalSize * (availableWidth - 8) / widest;

    const heightLimit = innerHeight * 0.38;

    const finalSize = Math.floor(
      Math.min(originalSize, widthLimit, heightLimit)
    );

    if (Number.isFinite(finalSize) && finalSize > 0) {
      name.style.fontSize = `${finalSize}px`;
    }
  }

  /* ========================================================
     DESKTOP — OBSERVACIÓN DEL PADRE ESTABLE

     El observer no vigila el elemento transformado.
     Nunca se elimina .entered.
     ======================================================== */

  function initDesktopObserver() {
    if (!hasObserver) {
      revealAll();
      return;
    }

    desktopObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const children = directTargets(entry.target);

          const isIntro = children.some((element) =>
            element.hasAttribute("data-intro")
          );

          if (isIntro && !loaderRevealing) return;

          revealWatcher(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -6% 0px",
        threshold: 0
      }
    );

    watchers.forEach((watcher) => {
      const children = directTargets(watcher);

      if (children.every((element) => entered.has(element))) {
        return;
      }

      desktopObserver.observe(watcher);
    });
  }

  /* ========================================================
     MOBILE — PATRÓN EXACTO DEL KIT

     Aquí .in sí se agrega y se quita.
     .entered queda como memoria independiente del modo desktop.
     ======================================================== */

  function initMobileObserver() {
    if (!hasObserver) {
      revealAll();
      return;
    }

    const mobileTargets = targets.filter(
      (element) => !element.closest("footer")
    );

    mobileObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target;

          if (
            element.hasAttribute("data-intro") &&
            !loaderRevealing
          ) return;

          element.classList.toggle(
            "in",
            entry.isIntersecting
          );

          if (entry.isIntersecting) {
            markEntered(element);
          }
        });
      },
      {
        rootMargin: "0px 0px -6% 0px",
        threshold: 0.08
      }
    );

    mobileTargets.forEach((element) => {
      mobileObserver.observe(element);
    });

    targets.filter(
      (element) => element.closest("footer")
    ).forEach((element) => {
      element.classList.add("in");
    });
  }

  /* ========================================================
     ANCLAS Y FOCO
     ======================================================== */

  function getHashTarget() {
    if (!location.hash) return null;

    try {
      const id = decodeURIComponent(
        location.hash.substring(1)
      );

      return document.getElementById(id);
    } catch {
      return null;
    }
  }

  function revealDestination(target) {
    if (!target) return;

    const scope =
      target.closest("section") || target;

    if (scope === document.body) {
      revealVisible({ includeHero: true });
      return;
    }

    const heading = $("h1, h2, h3", scope);

    if (heading) {
      $$(".rv", heading).forEach(
        revealElementImmediately
      );
    }

    if (
      target.classList.contains("rv") ||
      target.classList.contains("watch")
    ) {
      if (target.classList.contains("rv")) {
        revealElementImmediately(target);
      }

      directTargets(target).forEach(
        revealElementImmediately
      );
    }

    $$(".watch", scope).forEach((watcher) => {
      if (intersectsViewport(watcher)) {
        directTargets(watcher).forEach(
          revealElementImmediately
        );
      }
    });
  }

  document.addEventListener("focusin", (event) => {
    const element = event.target;

    if (!(element instanceof Element)) return;

    if (element.closest("#contact-dialog")) return;

    if (element.classList.contains("rv")) {
      revealElementImmediately(element);
    }

    const watcher = element.closest(".watch");

    if (watcher) {
      directTargets(watcher).forEach(
        revealElementImmediately
      );
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const link = target.closest('a[href^="#"]');

    if (!link) return;

    const raw = link.getAttribute("href");

    if (!raw || raw === "#") return;

    try {
      const destination = document.getElementById(
        decodeURIComponent(raw.substring(1))
      );

      revealDestination(destination);
    } catch {
      /* El enlace nativo conserva su comportamiento. */
    }
  });

  addEventListener("hashchange", () => {
    revealDestination(getHashTarget());
  });

  /* ========================================================
     MOVIMIENTO FÍSICO DESKTOP

     Se crean como máximo tres pins propios:
     1. Hero: planos opuestos.
     2. Legajo: índice de cuatro paradas.
     3. Formación: desplazamiento de material académico.

     Los pins se habilitan únicamente si la caja entra
     completa en la zona útil.

     En escenas compactas que excedan esa zona se usa
     profundidad en flujo, sin fijarlas.
     ======================================================== */

  function canUseDesktopScenes() {
    return (
      readyForScenes &&
      !mobileQuery.matches &&
      !reducedQuery.matches &&
      window.gsap &&
      window.ScrollTrigger
    );
  }

  function safeViewportHeight() {
    const nav = $(".nav");

    const navHeight =
      nav?.getBoundingClientRect().height || 68;

    return Math.max(
      0,
      innerHeight - navHeight - 42
    );
  }

  function stageFits(stage) {
    if (!stage) return false;

    const height = stage.getBoundingClientRect().height;

    return (
      height > 0 &&
      height <= safeViewportHeight()
    );
  }

  function pinStart() {
    const nav = $(".nav");

    return `top ${Math.ceil(
      nav?.getBoundingClientRect().height || 68
    ) + 12}px`;
  }

  function destroyDesktopScenes() {
    if (motionContext) {
      motionContext.revert();
      motionContext = null;
    }
  }

  function createHeroMotion() {
    const stage = $('[data-stage="hero"]');

    if (!stage) return;

    const photoPlane = $(".hero-photo-plane", stage);
    const separator = $(".hero-separator", stage);
    const edge = $(".hero-edge", stage);

    if (!photoPlane || !separator) return;

    if (stageFits(stage)) {
      const timeline = gsap.timeline({
        defaults: {
          ease: "none"
        },
        scrollTrigger: {
          trigger: stage,
          start: pinStart,
          end: () => `+=${Math.round(innerHeight * .38)}`,
          scrub: .6,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      timeline.to(photoPlane, {
        y: -18,
        x: 5,
        duration: 1
      }, 0);

      timeline.to(separator, {
        y: 16,
        scaleY: .76,
        duration: 1
      }, 0);

      if (edge) {
        timeline.to(edge, {
          y: 25,
          duration: 1
        }, 0);
      }
    } else if (window.KitMov) {
      KitMov.profundidad(stage, [
        { el: photoPlane, z: .25 },
        { el: separator, z: -.35 }
      ], {
        recorrido: 6
      });
    }
  }

  function createServicesMotion() {
    const section = $("#servicios");
    const binding = $(".service-binding");

    if (!section || !binding) return;

    gsap.fromTo(
      binding,
      {
        scaleX: .76
      },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          end: "top 28%",
          scrub: .6
        }
      }
    );
  }

  /* ========================================================
     ESCENA FIRMA

     0%: primera ficha en posición de lectura.
     33%: cursor y pestaña de capacitación.
     66%: cursor y pestaña de gestión.
     100%: cursor y pestaña de trayectoria.

     Cada tramo fijado utiliza aproximadamente 42svh.
     No hay textos superpuestos ni intercambio de contenido.
     El movimiento ocurre en el material del índice.
     ======================================================== */

  function createDossierMotion() {
    const stage = $('[data-stage="dossier"]');

    if (!stage) return;

    const cursor = $(".dossier-cursor", stage);
    const slips = $$(".dossier-slip", stage);
    const photo = $(".training-photo-plane", stage);

    if (!cursor || slips.length !== 4) return;

    const pinned = stageFits(stage);

    const timeline = gsap.timeline({
      defaults: {
        ease: "none"
      },
      scrollTrigger: {
        trigger: stage,
        start: pinned ? pinStart : "top 82%",
        end: pinned
          ? () => `+=${Math.round(innerHeight * 1.26)}`
          : "bottom 18%",
        scrub: .65,
        pin: pinned,
        anticipatePin: pinned ? 1 : 0,
        invalidateOnRefresh: true
      }
    });

    gsap.set(slips.slice(1), {
      y: -6,
      scaleY: .32,
      transformOrigin: "center bottom"
    });

    for (let i = 1; i < 4; i += 1) {
      const time = i - 1;

      timeline.to(cursor, {
        yPercent: i * 100,
        duration: .84,
        ease: "power2.inOut"
      }, time);

      timeline.to(slips[i], {
        y: 0,
        scaleY: 1,
        duration: .84,
        ease: "power2.out"
      }, time);

      timeline.to({}, {
        duration: .16
      }, time + .84);
    }

    if (photo) {
      timeline.fromTo(
        photo,
        {
          y: 5
        },
        {
          y: -5,
          duration: 3,
          ease: "none"
        },
        0
      );
    }
  }

  /* ========================================================
     EDUCACIÓN

     Movimiento independiente del plano fotográfico y pestaña.
     Los textos académicos no se transforman con scrub.
     ======================================================== */

  function createEducationMotion() {
    const stage = $('[data-stage="education"]');

    if (!stage) return;

    const photo = $(".books-photo-plane", stage);
    const tab = $(".education-file-tab", stage);

    if (!photo || !tab) return;

    if (stageFits(stage)) {
      const timeline = gsap.timeline({
        defaults: {
          ease: "none"
        },
        scrollTrigger: {
          trigger: stage,
          start: pinStart,
          end: () => `+=${Math.round(innerHeight * .35)}`,
          scrub: .6,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      timeline.fromTo(photo, {
        x: 0,
        y: 0
      }, {
        x: 10,
        y: -12,
        duration: 1
      }, 0);

      timeline.fromTo(tab, {
        scaleX: .5
      }, {
        scaleX: 1,
        duration: 1
      }, 0);
    } else if (window.KitMov) {
      KitMov.profundidad(stage, [
        { el: photo, z: .3 },
        { el: tab, z: -.2 }
      ], {
        recorrido: 5
      });
    }
  }

  function createClosingMotion() {
    const section = $("#contacto");
    const tab = $(".contact-file-tab", section || document);

    if (!section || !tab) return;

    gsap.fromTo(
      tab,
      {
        scaleX: .6
      },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 88%",
          end: "top 35%",
          scrub: .6
        }
      }
    );
  }

  function initDesktopScenes() {
    destroyDesktopScenes();

    if (!canUseDesktopScenes()) return;

    gsap.registerPlugin(ScrollTrigger);

    motionContext = gsap.context(() => {
      createHeroMotion();
      createServicesMotion();
      createDossierMotion();
      createEducationMotion();
      createClosingMotion();
    }, $("#contenido"));

    ScrollTrigger.refresh();
  }

  /* ========================================================
     REFRESH

     Refrescar dimensiones no cambia .entered.
     No se reinstalan entradas ni keyframes.
     ======================================================== */

  function requestSceneRefresh() {
    if (!canUseDesktopScenes()) return;

    cancelAnimationFrame(refreshFrame);

    refreshFrame = requestAnimationFrame(() => {
      measureHero();
      ScrollTrigger.refresh();
    });
  }

  /* ========================================================
     CAMBIOS DE MODO
     ======================================================== */

  function configureMotion() {
    const mode = reducedQuery.matches || !hasObserver
      ? "static"
      : mobileQuery.matches
        ? "mobile"
        : "desktop";

    if (configuredMode === mode) return;

    configuredMode = mode;

    stopObservers();
    destroyDesktopScenes();

    /*
      Marcar primero las piezas visibles impide que se
      oculten al cambiar la orientación o el breakpoint.
    */

    revealVisible();

    root.classList.toggle(
      "mob-anim",
      mode === "mobile"
    );

    root.classList.toggle(
      "desk-anim",
      mode === "desktop"
    );

    if (mode === "static") {
      revealAll();
      return;
    }

    if (mode === "mobile") {
      initMobileObserver();
    } else {
      initDesktopObserver();

      if (readyForScenes) {
        initDesktopScenes();
      }
    }

    revealDestination(getHashTarget());
  }

  function listenMedia(query, handler) {
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", handler);
    } else if (typeof query.addListener === "function") {
      query.addListener(handler);
    }
  }

  listenMedia(mobileQuery, configureMotion);
  listenMedia(reducedQuery, configureMotion);

  /* ========================================================
     EXPEDIENTES DESPLEGABLES

     Comportamiento nativo de details.
     El contenido existe íntegramente en el HTML.
     No se usa fetch ni se fabrican descripciones.
     ======================================================== */

  $$(".experience-details").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (details.open) {
        requestAnimationFrame(() => {
          $$(".watch", details).forEach((watcher) => {
            if (intersectsViewport(watcher)) {
              directTargets(watcher).forEach((element) => {
                markEntered(element);
                element.classList.add("in");
              });
            }

            if (
              desktopObserver &&
              !directTargets(watcher).every(
                (element) => entered.has(element)
              )
            ) {
              desktopObserver.observe(watcher);
            }
          });
        });
      }

      requestSceneRefresh();
    });
  });

  /* ========================================================
     ESTADO ACTIVO DE NAVEGACIÓN

     No interviene en el ocultamiento de la navbar.
     ======================================================== */

  function initNavigationState() {
    if (!hasObserver) return;

    const links = $$('.nav-links a[href^="#"]');

    if (!links.length) return;

    const sections = links.map((link) => {
      const id = link.getAttribute("href").substring(1);

      return document.getElementById(id);
    }).filter(Boolean);

    const navigationObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          links.forEach((link) => {
            if (
              link.getAttribute("href") ===
              `#${entry.target.id}`
            ) {
              link.setAttribute(
                "aria-current",
                "location"
              );
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        rootMargin: "-20% 0px -65% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => {
      navigationObserver.observe(section);
    });
  }

  /* ========================================================
     APERTURA ÚNICA DEL HERO
     ======================================================== */

  function revealIntro() {
    if (loaderRevealing) return;

    loaderRevealing = true;

    $$("[data-intro]").forEach((element) => {
      /*
        En desktop entran todos los elementos de portada.
        En mobile se respeta la posición visible del elemento.
      */

      if (
        mobileQuery.matches &&
        !intersectsViewport(element)
      ) return;

      markEntered(element);
      element.classList.add("in");
    });

    revealVisible({ includeHero: true });
  }

  document.addEventListener(
    "site:reveal",
    revealIntro,
    { once: true }
  );

  /* ========================================================
     INICIALIZACIÓN
     ======================================================== */

  measureHero();
  configureMotion();
  initNavigationState();

  root.classList.add("motion-initialized");

  if (loaderRevealing) {
    revealVisible({ includeHero: true });
    revealDestination(getHashTarget());
  }

  function enableScenes() {
    if (readyForScenes) return;

    readyForScenes = true;

    if (!mobileQuery.matches && !reducedQuery.matches) {
      initDesktopScenes();
    }
  }

  if (root.classList.contains("is-ready")) {
    enableScenes();
  } else {
    document.addEventListener(
      "site:ready",
      enableScenes,
      { once: true }
    );
  }

  if (window.KitBase) {
    KitBase.loadFontsAndMeasure(
      [
        "400 18px Arial",
        "700 48px Arial"
      ],
      measureHero
    );

    KitBase.finishLoader(1900);
  } else if (typeof window.__loaderDone === "function") {
    setTimeout(window.__loaderDone, 1900);
  }

  let previousWidth = innerWidth;
  let previousHeight = innerHeight;

  addEventListener(
    "resize",
    () => {
      const widthChanged =
        Math.abs(innerWidth - previousWidth) > 2;

      const heightChanged =
        Math.abs(innerHeight - previousHeight) > 80;

      if (!widthChanged && !heightChanged) return;

      previousWidth = innerWidth;
      previousHeight = innerHeight;

      measureHero();

      /*
        Una modificación de tamaño dentro del mismo modo
        no elimina clases de entrada.
      */

      requestSceneRefresh();
    },
    { passive: true }
  );

  addEventListener(
    "load",
    () => {
      measureHero();
      revealDestination(getHashTarget());
      requestSceneRefresh();
    },
    { once: true }
  );

  /*
    The full CV stays in inert templates until a disclosure opens.
    This keeps closed details out of the visual tree and gives each
    newly shown text/photo the same one-pass entry as the page.
  */
  $$(".experience-details").forEach((details) => {
    const template = $(".experience-template", details);
    const mount = $(".experience-mount", details);
    if (!template || !mount) return;

    const revealDisclosureContent = () => {
      if (!details.open) {
        mount.setAttribute("aria-hidden", "true");
        $$(".rv", mount).forEach((element) => {
          element.classList.remove("in");
        });
        return;
      }

      mount.removeAttribute("aria-hidden");

      if (mount.childElementCount) return;

      mount.append(template.content.cloneNode(true));
      const body = $(".experience-body", mount);
      if (!body) return;

      const content = $$(".rv", body);

      if (mobileQuery.matches) {
        content.forEach((element) => {
          if (mobileObserver) mobileObserver.observe(element);
          else {
            markEntered(element);
            element.classList.add("in");
          }
        });
        return;
      }

      if (!root.classList.contains("desk-anim")) {
        content.forEach(markEntered);
        return;
      }

      const disclosureWatchers = $$(".watch", body).filter(
        (watcher) => directTargets(watcher).length
      );

      requestAnimationFrame(() => {
        if (!details.open) return;
        disclosureWatchers.forEach((watcher) => {
          if (desktopObserver) desktopObserver.observe(watcher);
          else directTargets(watcher).forEach(markEntered);
        });
      });
    };

    mount.setAttribute("aria-hidden", "true");
    details.addEventListener("toggle", revealDisclosureContent);
  });

  /*
    Fallback de legibilidad si el kit o una dependencia
    no completara su secuencia de apertura.
  */

  setTimeout(() => {
    if (!loaderRevealing) {
      revealIntro();
    }
  }, 5500);

})();
