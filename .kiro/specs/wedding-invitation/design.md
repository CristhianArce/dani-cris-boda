# Diseño Técnico: Invitación Digital de Boda

## Resumen de Investigación

Para esta implementación se investigaron los siguientes patrones:

- **Animación de sobre CSS**: El patrón más efectivo usa `transform-origin: top` en la solapa (`:before` o elemento dedicado) con `rotateX(-180deg)` al hacer clic. La transición en 3D requiere `perspective` en el contenedor padre y `transform-style: preserve-3d` para lograr el efecto de apertura realista en 600–1200ms.
- **Reproductor de audio HTML5**: La API `HTMLAudioElement` nativa (`Audio()`) proporciona `play()`, `pause()`, `currentTime`, `duration` y el evento `timeupdate` para actualizar la barra de progreso sin librerías externas.
- **Cuenta regresiva JS**: El patrón estándar usa `setInterval(() => {}, 1000)` calculando la diferencia entre `new Date(targetDate)` y `Date.now()`, con `Math.floor` para cada unidad de tiempo.
- **Mapa embebido lazy**: El atributo `loading="lazy"` en `<iframe>` es soportado nativamente en Chrome/Edge/Firefox modernos. Para Safari se usa `IntersectionObserver` como fallback, reemplazando `data-src` por `src` al entrar en el viewport.
- **WhatsApp deep links**: El formato `https://wa.me/<número_sin_+>?text=<mensaje_urlencoded>` funciona en móvil (abre app) y escritorio (abre web.whatsapp.com). El texto debe estar codificado con `encodeURIComponent`.
- **Contraste WCAG AA**: Vinotinto (#6B2737) sobre marfil (#FAF7F0) → ratio ≈ 8.9:1 ✓. Verde oliva (#7A8C5E) sobre marfil (#FAF7F0) → ratio ≈ 3.8:1 (insuficiente para texto normal, válido solo para elementos decorativos ≥18px bold). Blanco (#FFFFFF) sobre vinotinto (#6B2737) → ratio ≈ 7.2:1 ✓. Para texto sobre oliva se usará vinotinto o marfil según el fondo.

---

## Overview

La invitación digital de boda es un sitio web estático de una sola página (SPA-lite) construido con HTML5, CSS3 y JavaScript vanilla. No requiere servidor backend ni build tools; todos los assets son locales o provienen de CDN (Google Fonts, Google Maps embed). El sitio está organizado en seis secciones temáticas que se presentan secuencialmente en scroll, precedidas por una portada con animación de sobre que actúa como "gate" de entrada.

**Objetivos de diseño:**
- Primera carga funcional en < 3s en conexión 3G (imágenes optimizadas, fuentes con `font-display: swap`, mapa lazy)
- Accesibilidad WCAG AA completa
- Cero dependencias JavaScript externas
- Compatible con iOS Safari 14+, Chrome 90+, Firefox 88+, Samsung Internet 14+

---

## Architecture

El sitio es un único archivo `index.html` que referencia assets locales organizados en carpetas. Toda la lógica de comportamiento vive en un único `script.js` modularizado en funciones. Los estilos están separados en `styles.css` con variables CSS para la paleta de colores.

```
dani-cris-boda/
├── index.html              # Documento principal
├── css/
│   └── styles.css          # Todos los estilos (variables, reset, componentes, media queries)
├── js/
│   └── main.js             # Toda la lógica JS (envelope, audio player, countdown, lazy map, RSVP)
├── assets/
│   ├── audio/
│   │   └── song.mp3        # Canción principal (+ song.ogg opcional)
│   ├── images/
│   │   ├── couple-1.jpg    # Foto pareja para sección 2 (1:1, ≥600px)
│   │   └── couple-2.jpg    # Foto pareja para sección 5
│   └── icons/
│       └── calendar.svg    # Ícono calendario RSVP
└── .kiro/                  # Spec y configuración (no se despliega)
```

### Flujo de inicialización

```mermaid
sequenceDiagram
    participant Browser
    participant HTML
    participant CSS
    participant JS

    Browser->>HTML: Carga index.html
    HTML->>CSS: Link stylesheet (render-blocking, pequeño)
    HTML->>Browser: Preconnect fonts.googleapis.com
    HTML->>Browser: Render portada (sobre) - Above the fold
    Browser->>JS: DOMContentLoaded → initAll()
    JS->>JS: initEnvelope()
    JS->>JS: initMusicPlayer()
    JS->>JS: initCountdown()
    JS->>JS: initLazyMap()
    JS->>JS: initRSVP()
```

### Gestión de estado

No se usa ningún framework de estado. Cada componente mantiene su propio estado local mediante closures o variables de módulo:

| Componente | Estado | Tipo |
|---|---|---|
| Envelope | `isOpen: boolean` | Variable closure |
| MusicPlayer | `isPlaying: boolean`, `audio: HTMLAudioElement` | Objeto módulo |
| Countdown | `intervalId: number` | Variable closure |
| LazyMap | `isLoaded: boolean` | Variable closure |

---

## Components and Interfaces

### 1. EnvelopeComponent

**Responsabilidad**: Portada animada que actúa como introducción. Ocupa ≥80% del viewport inicial.

**Estructura HTML:**
```html
<header id="envelope-section" role="banner">
  <div class="envelope" id="envelope" tabindex="0" role="button"
       aria-label="Abrir invitación de boda de Cristhian y Daniela"
       aria-expanded="false">
    <div class="envelope__flap" aria-hidden="true"></div>
    <div class="envelope__body" aria-hidden="true">
      <div class="envelope__content">
        <h1 class="names">Cristhian &amp; Daniela</h1>
        <p class="date-label">24.10.2026</p>
      </div>
    </div>
    <p class="envelope__hint">Toca para abrir</p>
  </div>
</header>
```

**API JavaScript (`initEnvelope()`):**
```
openEnvelope() → void
  - Añade clase .is-open al elemento .envelope
  - Cambia aria-expanded a "true"
  - Emite evento personalizado 'envelopeOpened' en document
  - Después de 1200ms: scroll suave a #main-content o fade-in de opacidad

handleEnvelopeInteraction(event) → void
  - Escucha 'click', 'touchend', 'keydown' (Enter/Space)
  - Llama a openEnvelope() si !isOpen
```

**Comportamiento CSS (`.envelope.is-open`):**
- `.envelope__flap`: `transform: rotateX(-180deg)` con `transition: 600ms ease-in-out`
- `perspective: 1200px` en el contenedor para efecto 3D real
- Post-animación: scroll suave automático al contenido principal

### 2. MusicPlayerComponent

**Responsabilidad**: Reproductor de audio con controles play/pause y barra de progreso.

**Estructura HTML:**
```html
<section id="music-section" aria-labelledby="music-heading">
  <div class="music-player" id="music-player" role="region" aria-label="Reproductor de música">
    <!-- Estado normal -->
    <div class="music-player__controls" id="player-controls">
      <button class="btn-play-pause" id="btn-play"
              aria-label="Reproducir" aria-pressed="false">
        <!-- SVG play icon -->
      </button>
      <div class="music-player__info">
        <span class="song-label">Nuestra canción</span>
        <div class="progress-bar" role="progressbar"
             aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"
             aria-label="Progreso de reproducción">
          <div class="progress-bar__fill" id="progress-fill"></div>
        </div>
      </div>
    </div>
    <!-- Estado error -->
    <div class="music-player__error" id="player-error" hidden>
      <span>Audio no disponible</span>
    </div>
  </div>
  <!-- Foto de pareja -->
  <div class="couple-photo-wrapper">
    <img src="assets/images/couple-1.jpg"
         alt="Cristhian y Daniela, foto de pareja"
         class="couple-photo couple-photo--square"
         onerror="this.parentElement.innerHTML='<div class=\'photo-placeholder\'>Foto de Cristhian y Daniela</div>'" />
  </div>
</section>
```

**API JavaScript (`initMusicPlayer()`):**
```
createAudio(src: string) → HTMLAudioElement
togglePlayPause() → void
updateProgress(audio: HTMLAudioElement) → void  // escucha 'timeupdate'
handleAudioError() → void  // muestra #player-error, oculta #player-controls
```

**Configuración** (constantes en `main.js`):
```js
const CONFIG = {
  audioSrc: 'assets/audio/song.mp3',
  audioSrcFallback: 'assets/audio/song.ogg',
  couplePhoto1: 'assets/images/couple-1.jpg',
  couplePhoto2: 'assets/images/couple-2.jpg',
  groomWhatsapp: '57XXXXXXXXXX',   // reemplazar número real
  brideWhatsapp:  '57XXXXXXXXXX',  // reemplazar número real
};
```

### 3. CountdownComponent

**Responsabilidad**: Cuenta regresiva dinámica hasta el Event_Date.

**Estructura HTML:**
```html
<div class="countdown" id="countdown" role="timer" aria-live="polite" aria-atomic="true">
  <div class="countdown__unit">
    <span class="countdown__value" id="cd-days">00</span>
    <span class="countdown__label">días</span>
  </div>
  <!-- repetir para horas, minutos, segundos -->
  <span class="countdown__separator" aria-hidden="true">:</span>
</div>
<div class="countdown--finished" id="countdown-finished" hidden>
  <p>¡El gran día ha llegado!</p>
</div>
```

**API JavaScript (`initCountdown()`):**
```
computeTimeLeft(targetDate: Date) → {days, hours, minutes, seconds} | null
  // Devuelve null si ya pasó la fecha (diferencia <= 0)

renderCountdown(parts: object) → void
  // Actualiza los spans con padStart(2, '0')

startCountdown() → void
  // setInterval(tick, 1000); llama computeTimeLeft cada tick
  // Si null: clearInterval, muestra #countdown-finished, oculta #countdown

TARGET_DATE = new Date('2026-10-24T00:00:00')  // zona horaria local
```

### 4. LazyMapComponent

**Responsabilidad**: Mapa embebido Google Maps con carga diferida.

**Técnica**: El `<iframe>` se renderiza inicialmente con `data-src` en lugar de `src` y `loading="lazy"`. Un `IntersectionObserver` asigna `src = data-src` cuando el elemento entra al 10% del viewport, garantizando compatibilidad cross-browser.

```html
<iframe
  class="event-map"
  id="event-map"
  data-src="https://www.google.com/maps/embed?pb=..."
  loading="lazy"
  title="Ubicación de Casa Josúe, lugar de la ceremonia"
  allowfullscreen=""
  referrerpolicy="no-referrer-when-downgrade"
  aria-label="Mapa de ubicación del evento">
</iframe>
```

**Nota**: La URL embed real de Google Maps para `https://maps.app.goo.gl/k4a3EyaSp4MVuzfx5` se obtendrá expandiendo el short link y extrayendo las coordenadas para construir la URL `/maps/embed?pb=...`. El enlace "Ver en Google Maps" apuntará directamente al short link original.

### 5. DressCodeComponent

**Responsabilidad**: Sección visual de código de vestimenta con SVG e instrucciones.

La silueta SVG de pareja se incluye inline para evitar peticiones HTTP adicionales y permitir control de color vía CSS. Se representarán dos siluetas abstractas (hombre con traje, mujer con vestido largo) en color vinotinto sobre fondo marfil.

**Color Chips** (implementados como elementos `<div>` con `role="img"`):
```html
<div class="color-chips">
  <div class="color-chip">
    <div class="color-chip__swatch" style="background:#FFFFFF; border:1px solid #CCC;"
         role="img" aria-label="Color blanco"></div>
    <span class="color-chip__label">Blanco</span>
  </div>
  <div class="color-chip">
    <div class="color-chip__swatch" style="background:#6B2737;"
         role="img" aria-label="Color vinotinto"></div>
    <span class="color-chip__label">Vinotinto</span>
  </div>
  <div class="color-chip">
    <div class="color-chip__swatch" style="background:#6F4E37;"
         role="img" aria-label="Color café"></div>
    <span class="color-chip__label">Café</span>
  </div>
</div>
```

### 6. RSVPComponent

**Responsabilidad**: Botones de confirmación de asistencia vía WhatsApp.

**Generación de URLs WhatsApp:**
```js
function buildWhatsAppUrl(phone, role) {
  const msg = role === 'groom'
    ? 'Hola! Confirmo mi asistencia a la boda de Cristhian y Daniela como invitado/a del novio.'
    : 'Hola! Confirmo mi asistencia a la boda de Cristhian y Daniela como invitada/o de la novia.';
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}
```

Los botones abren la URL con `window.open(url, '_blank', 'noopener,noreferrer')` para seguridad y compatibilidad con bloqueadores de popups en móviles.

---

## Data Models

No hay modelos de datos persistentes (sin base de datos, sin localStorage de estado). Toda la configuración se centraliza en el objeto `CONFIG` en `main.js`:

```js
/**
 * @typedef {Object} AppConfig
 * @property {string} audioSrc - Ruta relativa al archivo de audio MP3
 * @property {string} audioSrcFallback - Ruta relativa al archivo OGG (fallback)
 * @property {string} couplePhoto1 - Ruta imagen pareja sección 2
 * @property {string} couplePhoto2 - Ruta imagen pareja sección 5
 * @property {string} groomWhatsapp - Número WhatsApp novio (sin +, ej: 573001234567)
 * @property {string} brideWhatsapp - Número WhatsApp novia (sin +, ej: 573007654321)
 * @property {Date} eventDate - Fecha objetivo del countdown
 */

const CONFIG = {
  audioSrc: 'assets/audio/song.mp3',
  audioSrcFallback: 'assets/audio/song.ogg',
  couplePhoto1: 'assets/images/couple-1.jpg',
  couplePhoto2: 'assets/images/couple-2.jpg',
  groomWhatsapp: '57XXXXXXXXXX',
  brideWhatsapp:  '57XXXXXXXXXX',
  eventDate: new Date('2026-10-24T00:00:00'),
};
```

### Modelo de tiempo restante (Countdown)

```js
/**
 * @typedef {Object} TimeLeft
 * @property {number} days    - Días completos restantes (0–∞)
 * @property {number} hours   - Horas restantes en el día actual (0–23)
 * @property {number} minutes - Minutos restantes en la hora actual (0–59)
 * @property {number} seconds - Segundos restantes en el minuto actual (0–59)
 */
```

### Modelo de estado del reproductor

```js
/**
 * @typedef {Object} PlayerState
 * @property {boolean} isPlaying  - true si el audio está reproduciéndose
 * @property {boolean} hasError   - true si el audio no pudo cargarse
 * @property {number}  progress   - Porcentaje de avance (0.0–1.0)
 */
```

---

## Correctness Properties

*Una propiedad es una característica o comportamiento que debe mantenerse verdadero en todas las ejecuciones válidas de un sistema — esencialmente, un enunciado formal sobre lo que el sistema debe hacer. Las propiedades sirven como puente entre las especificaciones legibles por humanos y las garantías de corrección verificables automáticamente.*

### Property 1: Formato de unidad de tiempo con cero-relleno

*Para todo* entero `n` entre 0 y 9 (inclusive), la función `formatUnit(n)` SHALL devolver una cadena de dos caracteres con un "0" como primer dígito (ej: `formatUnit(7) === "07"`). Para todo entero `n` ≥ 10, `formatUnit(n)` SHALL devolver la representación en cadena sin dígito adicional (ej: `formatUnit(23) === "23"`).

**Validates: Requirements 4.3**

---

### Property 2: Countdown devuelve null para cualquier fecha posterior al evento

*Para toda* fecha `d` igual o posterior al Event_Date (2026-10-24T00:00:00 hora local), la función `computeTimeLeft(d)` SHALL devolver `null`. Esto es válido tanto para la fecha exacta del evento como para cualquier fecha futura arbitraria.

**Validates: Requirements 4.5**

---

### Property 3: El tiempo restante decrece monotónicamente antes del evento

*Para todo* par de instantes `t1 < t2`, ambos estrictamente anteriores al Event_Date, el total de segundos devuelto por `computeTimeLeft(t1)` SHALL ser estrictamente mayor que el devuelto por `computeTimeLeft(t2)`. El tiempo restante nunca aumenta mientras no se haya vencido la fecha.

**Validates: Requirements 4.4**

---

### Property 4: URL de WhatsApp siempre bien formada

*Para todo* número de teléfono válido `phone` (cadena de dígitos) y rol `role` en `{'groom', 'bride'}`, la función `buildWhatsAppUrl(phone, role)` SHALL producir una cadena que: (a) comience exactamente con `"https://wa.me/"`, (b) contenga `phone` sin espacios ni caracteres especiales, (c) contenga `"?text="` seguido de un mensaje URL-encoded de longitud mayor a 0.

**Validates: Requirements 7.4, 7.5**

---

### Property 5: La barra de progreso refleja fielmente la posición del audio

*Para todo* par `(currentTime, duration)` donde `duration > 0` y `0 ≤ currentTime ≤ duration`, la función `computeProgress(currentTime, duration)` SHALL devolver un entero en el rango `[0, 100]` igual a `Math.round((currentTime / duration) * 100)`, con tolerancia de ±1 unidad porcentual.

**Validates: Requirements 3.2**

---

## Error Handling

### Audio no disponible

Cuando el evento `error` se dispara en `HTMLAudioElement` (red, formato no soportado, archivo inexistente):
1. Se oculta `#player-controls` con `hidden`
2. Se muestra `#player-error` con el texto "Audio no disponible"
3. No se lanza ninguna excepción al usuario; el error se registra con `console.warn`

### Imagen no cargable

El atributo `onerror` en cada `<img>` reemplaza el elemento por un `<div>` placeholder con texto descriptivo. Este enfoque funciona sin JS adicional y es idempotente (no puede dispararse dos veces).

### Mapa no disponible

Si el `IntersectionObserver` no está disponible (navegadores muy antiguos), se hace fallback a asignar `src` directamente al cargar el DOM, degradando gracefully la carga lazy pero manteniendo el mapa funcional.

```js
if ('IntersectionObserver' in window) {
  // Lazy load
} else {
  iframe.src = iframe.dataset.src; // fallback inmediato
}
```

### Número de WhatsApp no configurado

Si `CONFIG.groomWhatsapp` o `CONFIG.brideWhatsapp` contiene el valor placeholder `'57XXXXXXXXXX'`, los botones de RSVP se deshabilitan en el DOM y muestran un `<small>` con texto "Número no configurado" debajo del botón, visible solo en desarrollo.

### Fecha en formato inesperado

`new Date('2026-10-24T00:00:00')` es una fecha válida según ISO 8601 y producirá un objeto Date correcto en todos los entornos objetivo. No se requiere manejo de error adicional, pero se valida con `isNaN(CONFIG.eventDate.getTime())` al inicializar.

---

## Testing Strategy

### Enfoque dual: ejemplos + propiedades

Este proyecto combina tests de ejemplo para comportamientos concretos y tests basados en propiedades para validar invariantes universales.

**Librería de testing**: [Vitest](https://vitest.dev/) — cero configuración, compatible con módulos ES, soporta `jsdom` para simular el DOM. Para property-based testing: [fast-check](https://fast-check.io/) — librería madura para PBT en JavaScript/TypeScript.

### Tests de unidad (ejemplos)

Los siguientes escenarios se cubren con tests de ejemplo específicos:

| Comportamiento | Función/Módulo | Tipo |
|---|---|---|
| Formato `"00"` para valor 0 | `formatUnit(0)` | Ejemplo |
| Formato `"10"` para valor 10 (sin cero extra) | `formatUnit(10)` | Ejemplo |
| `computeTimeLeft` devuelve `null` para fecha pasada | `computeTimeLeft(pastDate)` | Ejemplo |
| Player muestra error cuando audio falla | `handleAudioError()` | Ejemplo |
| Placeholder visible si imagen falla | DOM mutation via `onerror` | Ejemplo |
| Botón RSVP genera URL WhatsApp correcta para novio | `buildWhatsAppUrl(phone, 'groom')` | Ejemplo |
| Color chips tienen 3 elementos con labels correctos | DOM assertion | Ejemplo |
| Countdown muestra "¡El gran día ha llegado!" al vencer | DOM assertion | Ejemplo |

### Tests basados en propiedades (fast-check, mínimo 100 iteraciones)

Cada property test referencia la propiedad del documento de diseño mediante el tag comment:

```js
// Feature: wedding-invitation, Property 1: Countdown muestra cero-relleno correcto
fc.assert(fc.property(fc.integer({ min: 0, max: 9 }), (n) => {
  expect(formatUnit(n)).toBe(n.toString().padStart(2, '0'));
}), { numRuns: 100 });
```

| Propiedad | Función bajo prueba | Generadores fast-check |
|---|---|---|
| P1: Cero-relleno | `formatUnit(n)` | `fc.integer({min:0, max:9})` y `fc.integer({min:10, max:999})` |
| P2: Null cuando fecha vencida | `computeTimeLeft(date)` | `fc.date({min: EVENT_DATE, max: new Date('2099-01-01')})` |
| P3: Tiempo siempre decrece | `computeTimeLeft(t1)`, `computeTimeLeft(t2)` donde `t1 < t2 < EVENT_DATE` | `fc.tuple(fc.date({max: EVENT_DATE}), fc.date({max: EVENT_DATE})).filter(([a,b]) => a < b)` |
| P4: URL WhatsApp bien formada | `buildWhatsAppUrl(phone, role)` | `fc.stringOf(fc.constantFrom(...'0123456789'), {minLength:10, maxLength:15})` + `fc.constantFrom('groom','bride')` |
| P5: Barra de progreso refleja posición | `computeProgress(currentTime, duration)` | `fc.float({min:0.01, max:1000}).chain(d => fc.tuple(fc.float({min:0, max:d}), fc.constant(d)))` |

### Tests de integración

- Verificar que el mapa lazy se carga cuando el viewport llega a la sección 5
- Verificar que la animación del sobre dispara scroll al contenido principal
- Verificar layout vertical/horizontal de botones RSVP con resize events

### Notas de accesibilidad

La accesibilidad completa (contraste real, foco visible, lectores de pantalla) requiere verificación manual con herramientas como axe DevTools, Lighthouse, y pruebas con VoiceOver/NVDA. Los tests automatizados verifican estructura semántica y presencia de atributos ARIA, pero no reemplazan la revisión manual.
