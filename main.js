
"use strict";

(() => {

  const root = document.documentElement;

  const mobileQuery = window.matchMedia("(max-width: 900px)");

  const reducedMotionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );


  /* =======================================================
     01 — REVEAL INDIVIDUAL / ONCE
     ======================================================= */

  function initReveals() {

    const watchers = Array.from(
      document.querySelectorAll(".rv-watch")
    ).filter((watcher) => {

      return (
        !watcher.closest(".site-footer") &&
        !watcher.closest("#contact-dialog")
      );

    });

    let observer = null;

    function reveal(watcher) {

      /*
        Solo se modifica el hijo directo.

        El contenedor observado conserva sus dimensiones,
        visibilidad y posición originales.
      */

      Array.from(watcher.children).forEach((child) => {

        if (child.classList.contains("rv")) {
          child.classList.add("in");
        }

      });

      if (observer) {
        observer.unobserve(watcher);
      }

    }

    function updateMotionMode() {

      const enabled =
        mobileQuery.matches &&
        !reducedMotionQuery.matches &&
        "IntersectionObserver" in window;

      root.classList.toggle("mob-anim", enabled);

      /*
        Nunca se elimina .in.
        Nunca se vuelven a observar elementos revelados.
        Los cambios de viewport no reinician animaciones.
      */

    }

    if (!("IntersectionObserver" in window)) {

      root.classList.remove("mob-anim");

      watchers.forEach(reveal);

      return;

    }

    observer = new IntersectionObserver(

      (entries) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {
            reveal(entry.target);
          }

        });

      },

      {
        rootMargin: "0px 0px -6% 0px",
        threshold: 0.08
      }

    );

    const revealHashTarget = () => {
      if (!window.location.hash) return;
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target) return;
      const section = target.closest("section") || target;
      section.querySelectorAll(".rv").forEach((el) => {
        el.style.transition = "none";
        el.classList.add("in");
      });
    };
    revealHashTarget();
    window.addEventListener("hashchange", revealHashTarget);

    watchers.forEach((watcher) => {

      const children = Array.from(watcher.children).filter(
        (child) => child.classList.contains("rv")
      );

      if (!children.length) {
        return;
      }

      const alreadyRevealed = children.every(
        (child) => child.classList.contains("in")
      );

      if (!alreadyRevealed) {
        observer.observe(watcher);
      }

    });

    /*
      El observer también registra los bloques recorridos
      en escritorio, aunque allí no aplica animaciones.

      Esto conserva el estado once al cambiar la orientación
      o el tamaño de pantalla.
    */

    updateMotionMode();

    function listenMedia(query, callback) {

      if (typeof query.addEventListener === "function") {
        query.addEventListener("change", callback);
      } else if (typeof query.addListener === "function") {
        query.addListener(callback);
      }

    }

    listenMedia(mobileQuery, updateMotionMode);

    listenMedia(reducedMotionQuery, updateMotionMode);

    /*
      Accesibilidad: si se navega por teclado hasta un
      elemento todavía oculto, se revela inmediatamente.
    */

    document.addEventListener("focusin", (event) => {

      if (!(event.target instanceof Element)) {
        return;
      }

      const watcher = event.target.closest(".rv-watch");

      if (watcher) {
        reveal(watcher);
      }

    });

  }


  /* =======================================================
     02 — CONFIGURACIÓN DE AGENDA DEMOSTRATIVA
     ======================================================= */

  const AGENDA_CONFIG = Object.freeze({

    timeZone: "America/Argentina/Buenos_Aires",

    businessDays: 4,

    exampleTimes: [
      "09:00",
      "10:30",
      "12:00",
      "14:00",
      "15:30",
      "17:00"
    ]

  });


  /* =======================================================
     03 — FECHAS
     ======================================================= */

  function getBuenosAiresDate() {

    const formatter = new Intl.DateTimeFormat("en-CA", {

      timeZone: AGENDA_CONFIG.timeZone,

      year: "numeric",
      month: "2-digit",
      day: "2-digit"

    });

    const parts = formatter.formatToParts(new Date());

    const values = {};

    parts.forEach((part) => {

      if (part.type !== "literal") {
        values[part.type] = Number(part.value);
      }

    });

    /*
      La fecha se representa al mediodía UTC para hacer
      operaciones de calendario sin cambios accidentales
      de día por el huso horario del dispositivo.
    */

    return new Date(

      Date.UTC(
        values.year,
        values.month - 1,
        values.day,
        12
      )

    );

  }


  function getNextBusinessDays(count) {

    const dates = [];

    const cursor = getBuenosAiresDate();

    while (dates.length < count) {

      cursor.setUTCDate(cursor.getUTCDate() + 1);

      const day = cursor.getUTCDay();

      // Se excluyen sábados y domingos.

      if (day !== 0 && day !== 6) {
        dates.push(new Date(cursor.getTime()));
      }

    }

    return dates;

  }


  function getDateKey(date) {

    return [

      date.getUTCFullYear(),

      String(date.getUTCMonth() + 1).padStart(2, "0"),

      String(date.getUTCDate()).padStart(2, "0")

    ].join("-");

  }


  function formatDate(date, options) {

    return new Intl.DateTimeFormat("es-AR", {

      ...options,

      timeZone: "UTC"

    }).format(date);

  }


  /* =======================================================
     04 — CALENDARIO DE RESPALDO

     Se ejecuta sobre el calendario de ejemplo incluido
     en index.html únicamente si el chasis no ha poblado
     los contenedores previstos.
     ======================================================= */

  function initDemoCalendar(dialog) {

    const calendar = dialog.querySelector("[data-demo-calendar]");

    if (!calendar) {
      return;
    }

    const daysContainer = calendar.querySelector(
      "[data-agenda-days]"
    );

    const timesContainer = calendar.querySelector(
      "[data-agenda-times]"
    );

    const selection = calendar.querySelector(
      "[data-agenda-selection]"
    );

    if (!daysContainer || !timesContainer || !selection) {
      return;
    }

    /*
      No reemplazar contenido generado previamente
      por una implementación del kit.
    */

    if (
      daysContainer.children.length > 0 ||
      timesContainer.children.length > 0
    ) {
      return;
    }

    const dates = getNextBusinessDays(
      AGENDA_CONFIG.businessDays
    );

    if (!dates.length) {
      return;
    }

    let selectedDate = dates[0];

    let selectedTime = null;


    function createSpan(className, text) {

      const span = document.createElement("span");

      span.className = `${className} rv`;

      span.textContent = text;

      return span;

    }


    function updateSelection() {

      if (!selectedTime) {

        selection.textContent =
          "Seleccioná un horario de ejemplo.";

        return;

      }

      const fullDate = formatDate(selectedDate, {

        weekday: "long",
        day: "numeric",
        month: "long"

      });

      selection.textContent =
        `Horario de ejemplo: ${fullDate}, ` +
        `${selectedTime} h (Buenos Aires).`;

    }


    function updateDayButtons() {

      const activeKey = getDateKey(selectedDate);

      daysContainer.querySelectorAll("button").forEach(

        (button) => {

          button.setAttribute(

            "aria-pressed",

            String(button.dataset.date === activeKey)

          );

        }

      );

    }


    function updateTimeButtons() {

      timesContainer.querySelectorAll("button").forEach(

        (button) => {

          button.setAttribute(

            "aria-pressed",

            String(button.dataset.time === selectedTime)

          );

        }

      );

    }


    function renderDays() {

      const fragment = document.createDocumentFragment();

      dates.forEach((date) => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "agenda-day rv";

        button.dataset.date = getDateKey(date);

        button.setAttribute(

          "aria-label",

          formatDate(date, {

            weekday: "long",
            day: "numeric",
            month: "long"

          })

        );

        const weekday = formatDate(date, {

          weekday: "short"

        }).replace(/\.$/, "");

        const month = formatDate(date, {

          month: "short"

        }).replace(/\.$/, "");

        button.append(

          createSpan("agenda-day-name", weekday),

          createSpan(
            "agenda-day-number",
            String(date.getUTCDate())
          ),

          createSpan("agenda-day-month", month)

        );

        button.addEventListener("click", () => {

          selectedDate = date;

          selectedTime = null;

          updateDayButtons();

          updateTimeButtons();

          updateSelection();

        });

        fragment.appendChild(button);

      });

      daysContainer.appendChild(fragment);

      updateDayButtons();

    }


    function renderTimes() {

      const fragment = document.createDocumentFragment();

      AGENDA_CONFIG.exampleTimes.forEach((time) => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "agenda-time rv";

        button.dataset.time = time;

        button.textContent = time;

        button.setAttribute(

          "aria-label",

          `${time}, horario de ejemplo`

        );

        button.setAttribute("aria-pressed", "false");

        button.addEventListener("click", () => {

          selectedTime = time;

          updateTimeButtons();

          updateSelection();

        });

        fragment.appendChild(button);

      });

      timesContainer.appendChild(fragment);

    }


    renderDays();

    renderTimes();

    updateSelection();

  }


  /* =======================================================
     05 — INTEGRACIÓN CON #contact-dialog

     chasis.js se carga antes que main.js.

     Se utiliza un único diálogo, compartido por todos
     los botones de contacto.

     El respaldo nativo solo actúa cuando el diálogo
     no fue abierto o cerrado previamente por el kit.
     ======================================================= */

  function initContactDialog() {

    const dialog = document.getElementById("contact-dialog");

    if (!dialog) {
      return;
    }

    initDemoCalendar(dialog);

    let lastTrigger = null;


    function openFallback(trigger) {

      lastTrigger = trigger;

      /*
        Se permite que los listeners del chasis procesen
        primero el evento de apertura.
      */

      window.setTimeout(() => {

        if (dialog.open) {
          return;
        }

        if (typeof dialog.showModal === "function") {

          dialog.showModal();

        } else {

          // Respaldo para navegadores sin showModal.

          dialog.setAttribute("open", "");

          const closeButton = dialog.querySelector(
            "[data-contact-close]"
          );

          if (closeButton) {
            closeButton.focus();
          }

        }

      }, 0);

    }


    function closeFallback() {

      window.setTimeout(() => {

        if (!dialog.open) {
          return;
        }

        if (typeof dialog.close === "function") {

          dialog.close();

        } else {

          dialog.removeAttribute("open");

          restoreFocus();

        }

      }, 0);

    }


    function restoreFocus() {

      if (

        lastTrigger &&
        lastTrigger.isConnected &&
        typeof lastTrigger.focus === "function"

      ) {

        lastTrigger.focus({

          preventScroll: true

        });

      }

    }


    /*
      Delegación de eventos para evitar listeners
      independientes de apertura por cada CTA.
    */

    document.addEventListener("click", (event) => {

      if (!(event.target instanceof Element)) {
        return;
      }

      const openButton = event.target.closest(
        "[data-contact-open]"
      );

      if (openButton) {

        openFallback(openButton);

        return;

      }

      const closeButton = event.target.closest(
        "[data-contact-close]"
      );

      if (closeButton && dialog.contains(closeButton)) {

        closeFallback();

      }

    }, true);


    /*
      Cierre al hacer clic fuera del diálogo.
      No se cierra al seleccionar días u horarios.
    */

    dialog.addEventListener("click", (event) => {

      if (event.target !== dialog) {
        return;
      }

      const bounds = dialog.getBoundingClientRect();

      const outside =

        event.clientX < bounds.left ||

        event.clientX > bounds.right ||

        event.clientY < bounds.top ||

        event.clientY > bounds.bottom;

      if (outside) {
        closeFallback();
      }

    });


    /*
      Escape se gestiona de forma nativa en navegadores
      compatibles con HTMLDialogElement.
    */

    dialog.addEventListener("close", restoreFocus);


    document.addEventListener("keydown", (event) => {

      if (

        event.key === "Escape" &&

        dialog.hasAttribute("open") &&

        typeof dialog.close !== "function"

      ) {

        closeFallback();

      }

    });

  }


  /* =======================================================
     06 — INICIALIZACIÓN
     ======================================================= */

  function init() {

    /*
      Inicializaciones independientes para que un error
      de agenda no interrumpa el sistema de reveal.
    */

    try {

      initReveals();

    } catch (error) {

      root.classList.remove("mob-anim");

      console.warn(
        "VAM: no se pudo inicializar el reveal.",
        error
      );

    }

    try {

      initContactDialog();

    } catch (error) {

      console.warn(
        "VAM: no se pudo inicializar la agenda.",
        error
      );

    }

  }


  /*
    Se espera a DOMContentLoaded para permitir que
    chasis.js complete su inicialización previa.
  */

  if (document.readyState === "complete") {

    init();

  } else {

    document.addEventListener(

      "DOMContentLoaded",

      init,

      { once: true }

    );

  }

})();
