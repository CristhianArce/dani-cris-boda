# Implementation Plan: Invitación Digital de Boda

## Overview

Implementación de un sitio web estático de página única (HTML5 + CSS3 + JS vanilla) para la invitación de boda de Cristhian y Daniela. La implementación avanza componente a componente, cableando todo al final, con property-based tests (Vitest + fast-check) para las funciones puras clave.

## Tasks

- [x] 1. Configurar estructura de proyecto y scaffolding base
  - Crear los directorios `css/`, `js/`, `assets/audio/`, `assets/images/`, `assets/icons/`
  - Crear `index.html` con `<!DOCTYPE html>`, `lang="es"`, `<head>` con preconnect a Google Fonts, `<link>` a `css/styles.css` y `<script defer src="js/main.js">`
  - Agregar los elementos semánticos vacíos: `<header id="envelope-section">`, `<main id="main-content">`, seis `<section>` con IDs, `<footer>`
  - Crear `css/styles.css` con variables CSS (`--color-wine: #6B2737`, `--color-ivory: #FAF7F0`, `--color-olive: #7A8C5E`), reset básico y `font-display: swap` para Google Fonts
  - Crear `js/main.js` con el objeto `CONFIG` documentado (audioSrc, audioSrcFallback, couplePhoto1, couplePhoto2, groomWhatsapp, brideWhatsapp, eventDate) y la función `initAll()` llamada en `DOMContentLoaded`
  - Configurar Vitest con jsdom: crear `package.json` con `vitest`, `@vitest/coverage-v8`, `fast-check` y `jsdom`; crear `vitest.config.js`
  - _Requerimientos: 1.1, 1.4, 1.5, 8.5, 8.6_

- [x] 2. Implementar funciones puras de utilidad y sus tests
  - [x] 2.1 Implementar `formatUnit(n)` y `computeTimeLeft(targetDate)` en `js/main.js`
    - `formatUnit(n)` devuelve `String(n).padStart(2, '0')`
    - `computeTimeLeft(targetDate)` calcula diferencia con `Date.now()`, devuelve `{days, hours, minutes, seconds}` o `null` si `diff <= 0`
    - Exportar ambas funciones con `export` (módulo ES) para poder importarlas en tests
    - _Requerimientos: 4.3, 4.4, 4.5_

  - [x]* 2.2 Escribir property test para `formatUnit` (Propiedad 1)
    - **Property 1: Formato de unidad de tiempo con cero-relleno**
    - Para `n` en [0, 9]: `formatUnit(n)` debe tener exactamente 2 caracteres y empezar con `"0"`
    - Para `n` en [10, 999]: `formatUnit(n)` debe ser igual a `String(n)` sin dígito adicional
    - **Valida: Requerimiento 4.3**

  - [x]* 2.3 Escribir property test para `computeTimeLeft` fechas vencidas (Propiedad 2)
    - **Property 2: Countdown devuelve null para cualquier fecha posterior al evento**
    - Generador: `fc.date({ min: CONFIG.eventDate, max: new Date('2099-01-01') })`
    - Para toda fecha `d >= EVENT_DATE`, `computeTimeLeft(d)` debe retornar `null`
    - **Valida: Requerimiento 4.5**

  - [x]* 2.4 Escribir property test para monotonía del countdown (Propiedad 3)
    - **Property 3: El tiempo restante decrece monotónicamente antes del evento**
    - Generador: par `(t1, t2)` con `t1 < t2 < EVENT_DATE`
    - Total segundos de `computeTimeLeft(t1)` debe ser estrictamente mayor que el de `computeTimeLeft(t2)`
    - **Valida: Requerimiento 4.4**

- [x] 3. Implementar `buildWhatsAppUrl` y `computeProgress` y sus tests
  - [x] 3.1 Implementar `buildWhatsAppUrl(phone, role)` y `computeProgress(currentTime, duration)` en `js/main.js`
    - `buildWhatsAppUrl` construye URL `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` según el rol
    - `computeProgress` devuelve `Math.round((currentTime / duration) * 100)` limitado al rango `[0, 100]`
    - Exportar ambas funciones
    - _Requerimientos: 7.4, 7.5, 3.2_

  - [x]* 3.2 Escribir property test para `buildWhatsAppUrl` (Propiedad 4)
    - **Property 4: URL de WhatsApp siempre bien formada**
    - Generador: `fc.stringOf(fc.constantFrom(...'0123456789'), {minLength:10, maxLength:15})` + `fc.constantFrom('groom','bride')`
    - Verificar: (a) comienza con `"https://wa.me/"`, (b) contiene `phone` sin caracteres especiales, (c) contiene `"?text="` con mensaje de longitud > 0
    - **Valida: Requerimientos 7.4, 7.5**

  - [x]* 3.3 Escribir property test para `computeProgress` (Propiedad 5)
    - **Property 5: La barra de progreso refleja fielmente la posición del audio**
    - Generador: `fc.float({min:0.01, max:1000}).chain(d => fc.tuple(fc.float({min:0, max:d}), fc.constant(d)))`
    - Para `duration > 0` y `0 <= currentTime <= duration`, el resultado debe estar en `[0, 100]` e igual a `Math.round(currentTime/duration*100)` con tolerancia ±1
    - **Valida: Requerimiento 3.2**

- [x] 4. Checkpoint — Asegurar que todos los tests de utilidades pasan
  - Ejecutar `npx vitest --run` y verificar que todos los property tests pasan. Consultar al usuario si surge algún problema.

- [x] 5. Implementar el componente Envelope (sobre animado)
  - [x] 5.1 Construir el HTML de la sección portada en `index.html`
    - Estructurar `<header id="envelope-section" role="banner">` con `.envelope` (tabindex="0", role="button", aria-expanded="false", aria-label descriptivo), `.envelope__flap` (aria-hidden), `.envelope__body > .envelope__content` con `<h1>` "Cristhian & Daniela" y `<p>` "24.10.2026", y `<p class="envelope__hint">` "Toca para abrir"
    - _Requerimientos: 2.1, 2.2, 2.3, 8.2_

  - [x] 5.2 Escribir los estilos del sobre en `css/styles.css`
    - Envelope ocupa ≥80% del viewport (`min-height: 80vh`), centrado con flexbox
    - `.envelope` con `perspective: 1200px`; `.envelope__flap` con `transform-origin: top`, `transform-style: preserve-3d`, `transition: 600ms ease-in-out`
    - `.envelope.is-open .envelope__flap`: `transform: rotateX(-180deg)`
    - Fondo vinotinto para cuerpo, marfil para interior; foco visible con `outline` WCAG AA
    - _Requerimientos: 2.4, 2.6, 8.3, 8.4_

  - [x] 5.3 Implementar `initEnvelope()` en `js/main.js`
    - `handleEnvelopeInteraction(event)` escucha `click`, `touchend`, `keydown` (Enter/Space)
    - `openEnvelope()` agrega `.is-open`, actualiza `aria-expanded="true"`, emite evento `envelopeOpened`, y tras 1200ms realiza scroll suave a `#main-content`
    - Validar touch en dispositivos táctiles (requerimiento 2.7)
    - _Requerimientos: 2.4, 2.5, 2.7_

- [x] 6. Implementar el componente Music Player
  - [x] 6.1 Construir HTML y estilos de la sección de música en `index.html` y `css/styles.css`
    - Sección `<section id="music-section" aria-labelledby="music-heading">` con el reproductor (role="region", aria-label), botón play/pause (aria-pressed, aria-label), barra de progreso (role="progressbar", aria-valuemin/max/now), estado de error oculto (`hidden`), y elemento `<img>` para foto de pareja (alt descriptivo, aspecto 1:1, onerror placeholder)
    - Estilos mobile-first: foto cuadrada centrada, controles apilados en móvil
    - _Requerimientos: 3.1, 3.2, 3.3, 3.7, 3.8, 3.9, 8.1, 8.3_

  - [x] 6.2 Implementar `initMusicPlayer()` en `js/main.js`
    - `createAudio(src)` instancia `new Audio()` con `CONFIG.audioSrc`, fallback a `CONFIG.audioSrcFallback`
    - `togglePlayPause()` llama `audio.play()` / `audio.pause()` y actualiza `aria-pressed`
    - `updateProgress(audio)` escucha `timeupdate` y llama `computeProgress` para actualizar `.progress-bar__fill` width y `aria-valuenow`
    - `handleAudioError()` oculta `#player-controls` y muestra `#player-error`
    - _Requerimientos: 3.1, 3.2, 3.4, 3.5, 3.6_

- [x] 7. Implementar el componente Countdown y la sección de mensaje de padres
  - [x] 7.1 Construir HTML y estilos para la sección de mensaje y cuenta regresiva en `index.html` y `css/styles.css`
    - Texto exacto del mensaje de padres en párrafos con saltos de línea correctos
    - Texto "Sábado 24 de Octubre de 2026" en Parisienne/Playfair Display ≥20px
    - Bloque `<div class="countdown" role="timer" aria-live="polite" aria-atomic="true">` con cuatro unidades (`cd-days`, `cd-hours`, `cd-minutes`, `cd-seconds`) y separadores `aria-hidden`
    - Elemento `#countdown-finished` oculto con mensaje "¡El gran día ha llegado!"
    - _Requerimientos: 4.1, 4.2, 4.3, 8.2_

  - [x] 7.2 Implementar `initCountdown()` en `js/main.js`
    - Validar `CONFIG.eventDate` con `isNaN(CONFIG.eventDate.getTime())`
    - `startCountdown()` usa `setInterval(tick, 1000)`; cada tick llama `computeTimeLeft(new Date())`
    - `renderCountdown(parts)` actualiza spans con `formatUnit()`
    - Cuando `computeTimeLeft` retorna `null`: `clearInterval`, ocultar `#countdown`, mostrar `#countdown-finished`
    - _Requerimientos: 4.3, 4.4, 4.5_

- [x] 8. Implementar la sección de Lugar del Evento con mapa lazy
  - [x] 8.1 Construir HTML y estilos de la sección de lugar en `index.html` y `css/styles.css`
    - Segunda foto de pareja (`CONFIG.couplePhoto2`, alt descriptivo) al inicio de la sección
    - Texto "Casa Josúe" en Playfair Display/Parisienne, dirección "Calle 235 #80-02", hora "3:00 pm"
    - Enlace "Ver en Google Maps" con `href="https://maps.app.goo.gl/k4a3EyaSp4MVuzfx5"`, `target="_blank"`, `rel="noopener noreferrer"`
    - `<iframe class="event-map" id="event-map" data-src="<URL maps embed>" loading="lazy" title="..." aria-label="...">` sin `src` inicial
    - _Requerimientos: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 8.1_

  - [x] 8.2 Implementar `initLazyMap()` en `js/main.js`
    - Si `IntersectionObserver` disponible: crear observer con `threshold: 0.1`, al intersectar asignar `iframe.src = iframe.dataset.src` y desconectar observer
    - Fallback: asignar `src` directamente al cargar el DOM
    - _Requerimientos: 5.7_

- [x] 9. Implementar la sección de Código de Vestimenta
  - [x] 9.1 Construir HTML y estilos de la sección de dress code en `index.html` y `css/styles.css`
    - Encabezado "Código de Vestimenta" + subtexto "Formal"
    - SVG inline de dos siluetas abstractas (hombre con traje, mujer con vestido largo) en vinotinto
    - Texto exacto de la instrucción de colores a evitar
    - Tres `.color-chip` con swatches (Blanco `#FFFFFF`, Vinotinto `#6B2737`, Café `#6F4E37`) y etiquetas de texto, con `role="img"` y `aria-label` en cada swatch
    - Chips alineados horizontalmente y centrados con flexbox en todos los viewports
    - _Requerimientos: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 10. Implementar la sección de Regalos y RSVP
  - [x] 10.1 Construir HTML y estilos de la sección RSVP en `index.html` y `css/styles.css`
    - Ícono de calendario SVG desde `assets/icons/calendar.svg` con `alt` descriptivo (o inline SVG con `aria-label`)
    - Texto exacto de sugerencia de regalos ("lluvia de sobres")
    - Dos botones con textos exactos; botones apilados en <768px (flex-direction: column) y en fila en ≥768px (flex-direction: row)
    - Texto "Por favor confirma tu asistencia antes del 30 de Septiembre de 2026."
    - _Requerimientos: 7.1, 7.2, 7.3, 7.6, 7.7_

  - [x] 10.2 Implementar `initRSVP()` en `js/main.js`
    - Construir URLs con `buildWhatsAppUrl(CONFIG.groomWhatsapp, 'groom')` y `buildWhatsAppUrl(CONFIG.brideWhatsapp, 'bride')`
    - Abrir con `window.open(url, '_blank', 'noopener,noreferrer')`
    - Si `CONFIG.groomWhatsapp` o `CONFIG.brideWhatsapp` son el placeholder `'57XXXXXXXXXX'`: deshabilitar el botón correspondiente (`disabled`, `aria-disabled="true"`) y agregar `<small>` "Número no configurado"
    - _Requerimientos: 7.3, 7.4, 7.5_

- [x] 11. Implementar responsive y accesibilidad global
  - [x] 11.1 Completar media queries y ajustes de accesibilidad en `css/styles.css`
    - Definir breakpoints en 768px, 1024px y 1440px para todas las secciones
    - Verificar que todos los `<img>` tienen `alt` no vacío, encabezados en orden `<h1>`–`<h3>` sin saltar niveles, y `lang="es"` en `<html>`
    - Verificar estilos de foco visibles (outline ≥2px) en todos los elementos interactivos
    - Verificar ratios de contraste: vinotinto sobre marfil (≈8.9:1 ✓), blanco sobre vinotinto (≈7.2:1 ✓)
    - _Requerimientos: 1.2, 1.3, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [x] 12. Escribir tests de unidad para comportamientos concretos
  - [x]* 12.1 Escribir tests de ejemplo para funciones puras
    - `formatUnit(0)` → `"00"`, `formatUnit(10)` → `"10"`, `formatUnit(9)` → `"09"`
    - `computeTimeLeft` con fecha pasada → `null`
    - `buildWhatsAppUrl` para rol `'groom'` genera URL con `"https://wa.me/"` y mensaje URL-encoded
    - `computeProgress(0, 100)` → `0`, `computeProgress(50, 100)` → `50`, `computeProgress(100, 100)` → `100`
    - _Requerimientos: 4.3, 4.5, 7.4, 3.2_

  - [x]* 12.2 Escribir tests de DOM para componentes
    - Reproductor muestra `#player-error` y oculta `#player-controls` al llamar `handleAudioError()`
    - Color chips tienen exactamente 3 elementos con labels "Blanco", "Vinotinto", "Café"
    - Countdown muestra "¡El gran día ha llegado!" y oculta el timer cuando se alcanza la fecha
    - _Requerimientos: 3.6, 6.4, 4.5_

- [ ] 13. Checkpoint final — Todos los tests pasan y el sitio carga correctamente
  - Ejecutar `npx vitest --run` y verificar que todos los tests (unitarios y property-based) pasan sin errores.
  - Abrir `index.html` en un navegador para verificar que el sobre anima, el countdown corre, el mapa carga lazily, y los botones RSVP generan las URLs correctas.
  - Consultar al usuario si surge algún problema o ajuste de contenido.

## Notes

- Las tareas marcadas con `*` son opcionales y pueden omitirse para un MVP más rápido.
- Cada tarea referencia los requerimientos específicos para trazabilidad.
- Los tests de propiedad validan invariantes universales de las funciones puras; los de ejemplo validan comportamientos concretos y de DOM.
- El objeto `CONFIG` en `main.js` es el único punto de configuración — solo ahí se cambian rutas de audio, fotos y números de WhatsApp.
- Los números de WhatsApp placeholder (`'57XXXXXXXXXX'`) deben reemplazarse antes del despliegue.
- La URL embed real de Google Maps para `https://maps.app.goo.gl/k4a3EyaSp4MVuzfx5` debe construirse expandiendo el short link.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["5.1", "6.1", "7.1", "8.1", "9.1", "10.1"] },
    { "id": 1, "tasks": ["2.1", "3.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.4", "3.2", "3.3", "5.2", "5.3", "6.2", "7.2", "8.2", "10.2"] },
    { "id": 3, "tasks": ["11.1"] },
    { "id": 4, "tasks": ["12.1", "12.2"] }
  ]
}
```
