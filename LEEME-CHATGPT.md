# Guía rápida para ChatGPT — Chasis `kit-base/`

Usás este chasis ya probado en navegador. **No reescribas la infraestructura.**

## Qué se copia INTACTO (sin editar)
- `chasis.css`
- `chasis.js`
- `vercel.json`
- `materiales.css`, `movimientos.js` e `inercia.js` (librerías del kit: se usan, no se reescriben)
- **Scroll con inercia obligatorio:** la plantilla ya carga Lenis + `inercia.js`; no lo quites ni agregues otro scroll suave. Tu JS lee `scrollY`/ScrollTrigger como siempre.
- **TODO animado, sin excepción:** cada elemento visible (títulos por línea con `KitMov.lineas`, kicker, párrafos, listas, foto, objetos con `KitMov.depositar`, botones, footer) entra y se mueve con el scroll, y cada escena tiene capas a distinta velocidad (`KitMov.profundidad`). Si una pieza llega a pantalla quieta, la web se rechaza. Antes de entregar, listá cada elemento de cada sección y qué movimiento tiene.
- **Fondo:** siempre blanco puro (#ffffff), en toda la página, en todas las secciones y en el loading screen. Nunca negro, gris, tintes, crema, halos ni degradés de fondo. El negro y los grises solo en textos, objetos y detalles.
- **Hasta 4 imágenes propias que peguen con la persona (28/11/2026, todos los modos; máximo 4):** generá con tu generador de imágenes **entre 3 y 4 imágenes (nunca más de 4)** relacionadas con el oficio, el rubro y la trayectoria reales de esta persona (objetos, herramientas, espacios y escenas de su trabajo; detalles de materiales; ambientes de su sector, sin logos ni marcas), con un mismo estilo coherente entre sí y con la paleta de la web, e **insertalas en la web** en las secciones donde más aporten, para que no sea solo texto. Reglas: sin texto ni letras dentro de la imagen; sin logos, escudos ni marcas reales; sin caras inventadas que puedan pasar por la persona ni por terceros reales (la única cara es su foto real); sin datos inventados. Guardalas optimizadas en `img/` (WebP o JPG, ≤ 1600 px de lado mayor y ≤ 250 KB cada una) con nombres descriptivos (`img/01-<tema>.webp`…), cada una con `alt` real, `width`/`height`, `loading="lazy"` salvo la del hero, y su propio movimiento al entrar (regla «todo animado»). Siempre sobre fondo blanco, sin tapar texto ni cortar sombras. Mostrá cada imagen generada **por separado en el chat** (no solo dentro del código) con el nombre y la ruta exactos que usa el `index.html`, para que se descarguen de a una. En la entrega, listá las imágenes con archivo, sección y qué muestran.
- **Tipo de imagen: fotografía real, nunca «render de IA» (28/11/2026, todos los modos):** las 3–4 imágenes tienen que parecer **fotos editoriales tomadas por un fotógrafo**, no ilustraciones generadas. Pedí al generador: fotografía de naturaleza muerta o de ambiente real, luz natural de ventana lateral y sombras suaves reales, encuadre **recortado y cercano** (un fragmento del objeto, no el objeto entero flotando), profundidad de campo corta, textura y pequeñas imperfecciones (papel con fibra, metal con marcas de uso, madera con veta), grano fotográfico leve, color apagado y natural; las 3–4 con la misma luz, el mismo tratamiento de color y el mismo lugar, como una sola sesión de fotos. **Prohibido** (se ve IA y se rechaza): render 3D, isométrico, maqueta en miniatura o diorama, «mockup» de plástico perfecto, objetos recortados flotando sobre blanco infinito, infografías, organigramas, diagramas, íconos o flechas dentro de la imagen, simetría perfecta, brillos de plástico, colores saturados, el mismo objeto repetido en varias imágenes y escenas de banco de imágenes genéricas. Cada imagen muestra una cosa distinta y concreta de su oficio (una herramienta, un material, un espacio de trabajo), y en la web se usa recortada a sangre dentro de su marco (`object-fit:cover`), no como objeto aislado.
- **Navbar y footer del mismo color sólido (28/11/2026, regla fija):** la barra de navegación de arriba y el footer llevan **el mismo color de fondo, sólido y opaco** (sin transparencia, desenfoque, degradé ni borde de vidrio), definido una sola vez en `--nav-bg` y usado por los dos (`footer{background:var(--nav-bg)}`). Ese color sale de la paleta de la web y combina con ella: el color protagonista en su versión profunda (saturación ≤ 55 %) o, si el protagonista es claro, negro #0a0a0a. Nunca blanco (se perdería contra el fondo). Textos, links e íconos de ambas barras en blanco o claro con contraste ≥ 4,5:1, y el link activo con el acento. Es la única excepción a «color solo en los detalles». Toda web termina con un `<footer>` real (nombre, rol, link de volver arriba y LinkedIn si existe), con el mismo color que la navbar.
- **Tipografía: siempre Arial** (27/11/2026): toda la web usa `Arial, Helvetica, sans-serif` en `--display` y `--body`, sin Google Fonts ni fuentes externas; la jerarquía se arma con tamaño, peso (400/700) e interletrado, nunca con otra familia.
- **Celular y tablet (≤ 900 px) con animación simple** (27/11/2026): sin escenas fijas (pin o sticky), sin scrub ni cálculos por cuadro atados al scroll. Cada pieza aparece y sale con un desplazamiento corto (≤ 30 px) y un desenfoque leve (≤ 8 px) que se aclara, con CSS + IntersectionObserver. En ≤ 900 px esto reemplaza «≥ 3 escenas fijas», «nada translúcido» y las entradas con giro; en PC siguen vigentes. Objetivo: scroll fluido y sin lag en el celular.
- **Nunca «solo texto»** (27/11/2026): cada pantalla, en los 4 tamaños, tiene al menos un ancla visual que no es párrafo (foto, objeto del oficio, cifra grande en el color protagonista, ilustración o textura del oficio a ≤ 20 % de opacidad), y el color protagonista aparece en los detalles de cada sección (rótulos, bandas de tarjeta, números). Una web que se lee como un documento de texto negro sobre blanco no se publica.

## Qué respetás de `plantilla-esqueleto.html`
1. El `<script>` inline de `<head>` (maneja `is-loading` / `is-leaving` / `is-ready` y `#ready`).
2. La estructura `.loader > .loader-card` (podés elegir `data-exit="up|down|center|iris"` y dibujar un `<svg>` propio del oficio dentro de `.loader-art`). **El loader va siempre sobre fondo blanco puro (#ffffff)**, con filete, texto y dibujo en tinta oscura; nunca con el color protagonista, negro ni gris (29/11/2026, webs nuevas: se ve más premium).
3. `<header class="nav">` (su ocultar/mostrar ya lo resuelve `chasis.js`).
4. `<dialog id="contact-dialog">` y `<a class="digisdata-badge">` fijo, **solo con el logo** (sin texto «Developed by Digisdata»), tal como está en el chasis. Completá `data-name` del diálogo con el nombre de la persona (reemplazá `{{NOMBRE}}`).

## Voz: primera persona (regla fija, 30/11/2026)
La web es de la persona y habla como ella, nunca un tercero. Trayectoria y logros en pasado y primera persona: «contribuí», «lideré», «coordiné», «diseñé». Prohibidos «contribuyo», cualquier presente de trayectoria («lidero», «coordino») y la tercera persona («contribuye», «lidera»). Lo vigente —lo que hace hoy y su oferta— va en presente, primera persona («asesoro», «acompaño»). Si el CV viene en tercera persona, se reescribe; ninguna frase describe a la persona desde afuera. Detalle en la regla 16 de `pedido-v1-plantilla.md`.

## Ningún dato del CV se omite (regla dura, 30/11/2026)
La web **no es un resumen ni una selección**: es todo el CV, con los datos tal como están en el PDF y en el brief. Incluye todos los puestos, organismos y empresas con período completo (meses y años), rol, responsabilidades y logros; toda la formación (carreras, posgrados, cursos y certificaciones) con institución y año; idiomas y nivel; publicaciones, docencia, distinciones, membresías, voluntariados y cualquier otra sección que el CV traiga. Prohibido descartar ítems por estética, por falta de espacio, por parecer «menores» o por no encajar en el guion visual; prohibido fusionar dos puestos, recortar un período, dejar cursos afuera o inventar datos para completar huecos. Si el CV trae 9 experiencias, van las 9; si trae 14 cursos, van los 14. Adaptá el diseño a los datos —secciones propias, listas, fichas, un acordeón simple o páginas internas de sección—, nunca los datos al diseño. Antes de entregar, hacé una lista de control ítem por ítem del PDF contra la web y agregá cualquier faltante. Detalle en la regla 21 de `pedido-v1-plantilla.md`.

## Nada de descargos en la página (regla fija, 30/11/2026)
La página no lleva comentarios ni descargos legales, ni en el contenido, ni en el footer, ni en `meta name="description"`, `og:description` ni `og:title`. Prohibidos «Demo no oficial», «Propuesta desarrollada por Digisdata» o con el nombre de la agencia, «No implica aprobación, contratación ni representación de…» y «Fuente: perfil público de LinkedIn y CV provisto, relevados al…» (ni sus variantes). Esos avisos van en `ENTREGA.md` y en el registro interno, nunca en la web. Sí se conservan el aviso funcional de la agenda demostrativa («Agenda de ejemplo. No reserva turnos reales.») y el badge del logo de Digisdata. Al corregir una web existente, revisá `meta name="description"`, `og:description` y el footer y quitá cualquier resto. Detalle en la regla 23 de `pedido-v1-plantilla.md`.

## Carga del calendario con esqueleto (regla fija, 30/11/2026)
Mientras la agenda se prepara, la ventana nunca queda vacía: se ve un esqueleto con la forma del calendario (días a un lado y barras grises) y el texto «Cargando agenda…» (o «Cargando calendario…» si es el de Google). Ya está resuelto en `chasis.js` y `chasis.css` con el diseño de un día seleccionado y sus horarios: no lo reescribas. Si agregás una agenda propia, repetí el patrón con `aria-busy="true"` y un `role="status"`; en un calendario embebido, mantené el esqueleto hasta el `load` del `iframe` y ofrecé el enlace alternativo a los ~8 s. Detalle en la regla 17 de `pedido-v1-plantilla.md` y en `docs/estandar-agendas.md` (regla 18).

## Agenda: flujo completo y ventanas internas (regla fija, 30/11/2026)
La agenda no se aprueba con que el calendario cargue: hay que poder completar todo el flujo —abrir, ver el skeleton, elegir fecha y horario, cargar el formulario, ingresar los datos, confirmar, ver los detalles de la reunión, cerrar o cancelar y volver a la web— en todos los tamaños, incluidos mobile, tablet, ambas orientaciones y pantallas de poca altura. Si la agenda se embebe, el contenedor del `iframe` tiene que dar espacio a **sus** ventanas internas: no recortes botones, no uses encabezados altos ni `overflow: hidden` que esconda contenido, dejá scroll interno cuando haga falta y no escales el `iframe` para que entre. No modifiques el DOM del `iframe` ni simules una confirmación. Estándar completo en `docs/estandar-agendas.md`.

## Agendar una llamada (regla fija, 30/11/2026)
Todo botón de contacto de la web —el de la navbar y los que agregues en el contenido— dice **«Agendá una llamada»** (nunca «Contactame», «Escribime» ni «Enviar mensaje») y abre `#contact-dialog`, que en el kit es un **calendario demostrativo**: muestra 4 días hábiles con horarios de ejemplo y avisa que todavía no reserva turnos reales. Viene resuelto en `chasis.js` y `chasis.css`: no lo reescribas, no agregues formularios, campos, `fetch`, FormSubmit, claves de API ni variables de entorno, y no simules una reserva confirmada. Completá `data-name` del diálogo con el nombre de la persona (reemplazá `{{NOMBRE}}`).

## Animaciones móviles: el mismo patrón que Santiago (regla fija, 30/11/2026)
En celular y tablet (≤ 900 px, en toda web y siempre) el contenido se anima exactamente como en https://santiagosluzewskimonti.digisdatadevs.com.ar/ (repo `Web-CV--Santiago-Sluzewski-Monti`). No inventes otra entrada móvil ni reutilices `data-enter`/`.waiting` en esos elementos: el patrón `.rv` es el único.

En `main.js`, con `innerWidth <= 900` y sin `prefers-reduced-motion: reduce`:
```js
root.classList.add('mob-anim');
const targets = $$('/* todo bloque de texto y toda foto del contenido + footer */');
targets.forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(entries => {
  entries.forEach(e => e.target.classList.toggle('in', e.isIntersecting));
}, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
targets.forEach(el => io.observe(el));
```
En `style.css`:
```css
.mob-anim .rv{opacity:0;filter:blur(6px);transform:translate3d(0,26px,0);transition:opacity .6s ease,filter .6s ease,transform .7s cubic-bezier(.2,.7,.2,1)}
.mob-anim .rv.in{opacity:1;filter:none;transform:none}
.mob-anim footer .footer-inner > .rv{opacity:1;filter:none;transform:none;transition:none}
```
Reglas del patrón: cada pieza entra al aparecer y se retira al salir de pantalla (el `toggle` es intencional en móvil; en PC rige la entrada de una sola pasada); ≤ 900 px no hay GSAP, pin, sticky ni scrub; el hero conserva su intro de `site:reveal`; los bloques que ya están en pantalla al cargar se marcan `in` de entrada (deep links con el título visible desde el primer cuadro); con `prefers-reduced-motion: reduce` no se anima nada. Antes de entregar, recorré la web en 390×844 y 844×390: todo aparece con el desenfoque y vuelve a retirarse al subir, sin saltos secos. Detalle en la regla 19 de `pedido-v1-plantilla.md`.

## Entradas que se reinician (bug bloqueante, 30/11/2026)
Una animación de entrada jamás puede empezar, perderse y volver a empezar. Esto viene fallando en webs hechas por ChatGPT con una causa concreta: **`IntersectionObserver` no dispara sobre un nodo oculto con `clip-path`**. En Chrome, un elemento con `clip-path: inset(0 0 100% 0)` (o `inset(0 100% 0 0)`) tiene ratio de intersección 0 aunque esté en pantalla, y abrir el recorte después no vuelve a disparar el observer: el texto queda invisible o aparece a medias y se reinicia. Verificado el 30/11/2026 en la web de Josefina Azpiroz Costa: 24 títulos, años y fotos con `data-reveal="mask"/"photo"` quedaron en `waiting` después de recorrer la página completa en 1440×900.

Reglas para que no pase:
1. El observer vigila un **contenedor estable, sin recorte y sin opacidad**. El estado oculto (opacidad, desplazamiento y, si hay máscara, `clip-path`) va en un hijo: `<div class="block"><span class="line-mask"><span class="line">texto</span></span></div>` observa `.block`; se anima `.line`.
2. El estado inicial se escribe en el HTML/CSS desde el primer cuadro (clase en el markup o CSS por defecto). Nunca lo agregues con JS después de pintar: el texto se ve, se esconde y entra, y eso se lee como reinicio.
3. Marca la entrada **una sola vez** por nodo (`WeakSet` + `unobserve`, o ScrollTrigger `once:true`). No vuelvas a poner el estado inicial en `resize`, `ScrollTrigger.refresh()` ni cambios de modo: al cambiar de modo solo se remide o se re-instala el nuevo patrón, nunca se re-oculta lo ya entrado.
4. No animes con GSAP/scrub la misma propiedad del mismo nodo que la transición de entrada: el estilo inline y la clase se pelean y el texto "reaparece" al volver.
5. Ancla o foco de teclado: marcá el nodo como entrado de inmediato (título visible desde el primer cuadro).
6. En móvil rige `.rv` (aparece y sale, es intencional) y no se le suma `data-enter` ni un recorte sobre el nodo observado.

Prueba de entrega: recorrer la página entera de ida y vuelta en 1440×900 y 390×844 registrando la opacidad de cada texto; ningún elemento puede bajar de 0,25 después de haber superado 0,9, ningún `[data-reveal]` puede quedar en `waiting` y ningún título, año o foto puede quedar invisible. Regla 20 de `pedido-v1-plantilla.md`.

## Textos cortados y animaciones que se reinician (bug bloqueante, 30/11/2026)
Tu web se mide con una sonda automática: recorre la página con la rueda real, bajando y subiendo, en 1440×900, 1366×600, 768×1024, 390×844 y 844×390 (Edge) y en Firefox; registra en **cada cuadro** si cada texto se ve, y mide la tinta real de cada letra contra la caja que la recorta. Se rechaza la web si un glifo queda cortado más de 1,5 px, si un texto se ve y vuelve a ocultarse, si una animación CSS arranca dos veces, si entra dos veces en desktop, si parpadea con la página quieta, si queda trabado o si nunca aparece. Estos defectos no se ven en una captura (duran menos de un segundo o son de pocos píxeles), así que se evitan desde el código:

- **Final de una máscara:** `clip-path: none` o `inset(-.25em -.15em)`, nunca `inset(0)`. `inset(0)` recorta justo en el borde de la caja: con interletrado negativo muerde el borde derecho del último dígito (el «3» de «2023») y siempre corta acentos y descendentes.
  ```css
  /* MAL */ .entered{clip-path:inset(0)}
  /* BIEN */ [data-reveal="mask"].waiting{clip-path:inset(-.25em -.15em 100% -.15em)} [data-reveal].entered{clip-path:none}
  ```
- **Máscara de línea:** `line-height ≥ 1` en todo texto recortado y aire para la tinta: `.line-mask{overflow:clip;padding-block:.12em .22em;margin-block:-.12em -.22em}`. Prohibido `line-height` < 1 dentro de `overflow:hidden/clip` o `clip-path`.
- **Cifras y años:** `letter-spacing ≥ -0.04em`; nada de `width:max-content` dentro de `overflow:hidden`; tipografía gigante decorativa con `overflow: visible` y un `clamp` que la deje entera dentro de su contenedor y de la pantalla.
- **Nada de `@keyframes` de entrada dentro de un pin:** si un elemento está dentro de un contenedor con `pin` de ScrollTrigger (o de un nodo que JS mueve en el DOM), su entrada no puede ser `animation`: cada `ScrollTrigger.refresh()` —el kit lo llama al terminar el loader y al cambiar el tamaño— vuelve a insertar el contenedor y la animación arranca de cero (visto en Josefina: el nombre del hero entraba completo y ~0,9 s después volvía a entrar). Usá transición de clase con el estado inicial en el CSS, o GSAP:
  ```css
  /* BIEN */ html.is-loading:not(.is-leaving) [data-intro]{opacity:0;transform:translateY(20px)}
             [data-intro]{transition:opacity .55s ease,transform .55s ease}
  ```
- **Una sola pasada en desktop:** sin `toggleActions` con `reverse`/`restart`/`reset`, sin `once:false`, sin scrub sobre texto y sin quitar la clase de «entrado» en `resize`, `refresh` o cambio de modo (ver «Entradas que se reinician»).

Antes de entregar, buscá en tu código `inset(0)`, `line-height: .`, `letter-spacing: -.0[5-9]`, `@keyframes` usados por elementos con pin, `toggleActions` y `classList.remove(` sobre la marca de entrada, y corregí cada caso. Regla 22 de `pedido-v1-plantilla.md`.

## Antes de diseñar: no repetir la composición
El chasis no define el hero ni las escenas: eso es tuyo. Respetá la arquitectura de hero, la base y el lenguaje de imagen que asigna `PEDIDO.md`, y mirá `referencias/`: si tu portada se parece a alguna, rehacela. Prohibido el uniforme editorial suizo (anexo §0 ter): fondo hueso, rótulos en versalitas con filete, nombre solo a todo el ancho, foto chica a la derecha y «01 / SECCIÓN» en cada título.

## Materiales premium opcionales
`materiales.css` (cargalo después de `chasis.css` y antes de `style.css`) trae hoja, pila, carpeta/sobre, pestaña rotulada, sello, clip, foto enmarcada y microtexto con la terminación de las webs aprobadas. Usalos en vez de inventar sombras y sellos, teñidos con `--mat-*`. Ver `estandar-premium.md`.

## Movimientos físicos: `movimientos.js`
Cargalo después de `chasis.js` y antes de `main.js`. Para hojas, fichas, fotos y sellos usá `KitMov.solapas`, `KitMov.mazo`, `KitMov.depositar`, `KitMov.sellar`, `KitMov.abrir` (bisagra 3D), `KitMov.camara`, `KitMov.profundidad` y `KitMov.lineas`; la web tiene que ser totalmente inmersiva (ver «Inmersión total» en estandar-premium.md): mueven los objetos como papel real (sin transparencias, sin texto recortado, sin contenedores vacíos). Ver «Movimiento realista» en `estandar-premium.md`.

## Autorrevisión como director de arte
Antes de entregar y en el turno de autocrítica, aplicá `manual-revision-diseno.md`: las 3 pasadas de revisión (Parte 2), los principios medibles (Parte 3) y la tabla síntoma → corrección (Partes 4 y 5).

## Dónde ponés el 100 % de tu diseño
- **`style.css`:** definí en `:root` `--claro`, `--tinta`, `--prota`, `--acento`, `--display`, `--body`, `--loader-fg` (siempre oscuro: el loader va sobre blanco), `--nav-bg` y diseñá las escenas únicas de `<main>` (sin `cursor:none` ni cursor personalizado).
- **`main.js`:** llamá a `KitBase.finishLoader()` y `KitBase.loadFontsAndMeasure([pesos], measureFn)`. Usá `.line-mask` en máscaras de texto y animá contenedores en bloques secundarios.
- **No hagas tablas manuales** de cálculo ni `sitemap.xml`/`robots.txt`: el generador SEO local los genera y verifica automáticamente.
- **Revisá la V1 antes de entregar:** código, encuadre en los cuatro tamaños, scroll, fuentes/recursos y chasis intacto; corregí lo que detectes e indicá lo que no pudiste comprobar. No afirmes pruebas visuales sin navegador. El ejecutor hará después un control técnico rápido y una revisión visual local; las mediciones pesadas no son una ronda obligatoria.

## Reglas fijas de movimiento (se rechaza la web si no se cumplen)
- **Escenas 100 % ligadas al scroll:** toda escena que avanza por pasos (mazos de fichas, zooms, secuencias) va con `scrub` y un tramo de scroll largo: cada paso ocupa como mínimo ~25 svh de scroll y llega a su lugar antes de que empiece el siguiente. Prohibido que algo "aparezca solo" con `toggleActions`, `onEnter` + timeline, rebotes automáticos o tramos tan cortos que el paso se vea como un salto.
- **Zooms como cámara real:** al acercar una grilla o un grupo, un solo punto de cámara y una sola escala (preferentemente exponencial) para todos los elementos; nunca interpolar posición y tamaño por separado (se amontonan y se solapan).
- **Texto nunca deformado:** prohibido `scaleX`/`scaleY` distintos, `skew` o estirar letras para ajustar ancho, ni como estado final ni en animaciones. Para que un nombre llene el ancho se ajusta el `font-size`; para revelar texto, `clip-path`/máscara + desplazamiento.
- **Celular: prohibido el barrido horizontal de números o palabras gigantes que no entran en pantalla** (cifras recortadas cruzando de costado, con giro o escala). En ≤ 760 px el elemento entra **entero** en el ancho y cambia como relevo vertical ligado al scroll (sale subiendo y desaparece antes de que entre el siguiente), sin recortes a la mitad ni dos piezas superpuestas.
- **Nombre del hero nunca cortado:** el ajuste al ancho (`data-fit` o similar) lleva siempre un tope por alto (p. ej. `Math.min(ajusteAncho, innerHeight*0.38)`) y el hero completo entra en 1366×600, 1440×900, 768×1024 y 390×844 sin que ninguna letra toque el borde inferior.
- **Una sola apertura:** la intro del hero arranca en `site:reveal` (cuando el loader empieza a salir), nunca en `site:ready`; mientras `html.is-loading:not(.is-leaving)` los elementos que anima la intro van con `opacity:0`. Prohibido que el hero se vea completo y después vuelva a animarse.
- **Ningún texto sin animación propia (29/11/2026, bloqueante):** todo bloque de texto de la página (título, kicker, párrafo, lista, índice, pie de foto, rótulo, cifra, texto impreso dentro de un objeto, footer) entra con su propio movimiento: opacidad 0 → 1 + ≤ 30 px, `clip-path` o máscara. Que la sección se desplace con el scroll **no** es animación: si el texto ya está en su estado final la primera vez que se ve, está mal. Se escapan siempre los mismos cuatro: la **primera** tarjeta de una escena fija, el **índice** de la escena, el **año/rótulo** del colofón y los **textos de una pieza que se abre**. Prohibido el 0 → 1 seco. Antes de entregar, listá cada bloque de texto y su entrada.
