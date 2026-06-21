# Documento de Requerimientos

## Introducción

Invitación digital de boda para Cristhian y Daniela, implementada como un sitio web estático (HTML/CSS/JS puro) con diseño mobile-first y totalmente responsive. El sitio presenta seis secciones temáticas con animaciones, reproductor de música, cuenta regresiva, mapa embebido y confirmación de asistencia. La paleta de colores es vinotinto, blanco marfil y verde oliva, con tipografías Parisienne/Playfair Display para títulos y Montserrat para texto de cuerpo.

---

## Glosario

- **Invitation_Site**: El sitio web estático completo de la invitación de boda.
- **Envelope_Animation**: El componente de sobre animado que sirve como portada/introducción.
- **Music_Player**: El componente reproductor de audio integrado en la sección 2.
- **Countdown_Timer**: El componente de cuenta regresiva que muestra días, horas, minutos y segundos hasta la fecha del evento.
- **Dress_Code_Section**: La sección que muestra las instrucciones del código de vestimenta.
- **RSVP_Section**: La sección de confirmación de asistencia (Répondez S'il Vous Plaît).
- **Color_Chip**: Elemento visual (recuadro de color con etiqueta) que representa un tono de color específico a evitar.
- **Event_Date**: Sábado 24 de Octubre de 2026, a las 3:00 pm (inicio del día calendario: 00:00:00 hora local).
- **RSVP_Deadline**: 30 de Septiembre de 2026.
- **Event_Venue**: Casa Josúe, Calle 235 #80-02.
- **Groom**: Cristhian.
- **Bride**: Daniela.

---

## Requerimientos

### Requerimiento 1: Estructura General y Tecnología

**User Story:** Como invitado/a, quiero acceder a una invitación digital elegante y responsive desde cualquier dispositivo, para disfrutar de una experiencia visual coherente sin importar el tamaño de pantalla.

#### Criterios de Aceptación

1. THE Invitation_Site SHALL estar implementado únicamente con HTML, CSS y JavaScript puro, sin dependencia de frameworks o librerías externas de JavaScript.
2. THE Invitation_Site SHALL aplicar un diseño mobile-first, donde los estilos base estén definidos para pantallas móviles (< 768px) y se amplíen mediante media queries para viewports de 768px, 1024px y 1440px.
3. THE Invitation_Site SHALL ser completamente funcional y visualmente coherente en viewports desde 320px hasta 1440px de ancho.
4. THE Invitation_Site SHALL usar las tipografías Parisienne y Playfair Display para títulos y elementos decorativos, y Montserrat para texto de cuerpo, cargadas desde Google Fonts.
5. THE Invitation_Site SHALL aplicar de forma consistente la paleta de colores: vinotinto (#6B2737), blanco marfil (#FAF7F0) y verde oliva (#7A8C5E) en todas las secciones, sin usar otros colores de fondo primarios.
6. THE Invitation_Site SHALL presentar las secciones en el siguiente orden fijo y no modificable: Portada (sobre animado) → Música y Foto → Mensaje de Padres y Cuenta Regresiva → Lugar del Evento → Código de Vestimenta → Regalos y RSVP.

---

### Requerimiento 2: Sección Portada con Sobre Animado

**User Story:** Como invitado/a, quiero ver un sobre animado con los nombres y la fecha de los novios al abrir la invitación, para recibir una primera impresión elegante y memorable.

#### Criterios de Aceptación

1. THE Envelope_Animation SHALL ser la primera sección visible al cargar la página, ocupando al menos el 80% del viewport inicial antes de cualquier interacción.
2. THE Envelope_Animation SHALL mostrar los nombres "Cristhian & Daniela" en tipografía Parisienne o Playfair Display, visibles sobre el componente del sobre antes de la interacción.
3. THE Envelope_Animation SHALL mostrar la fecha "24.10.2026" dentro o junto al componente del sobre, en tipografía Montserrat, visible antes de la interacción.
4. WHEN el usuario hace clic o toca el sobre, THE Envelope_Animation SHALL ejecutar una transición CSS animada de duración entre 600ms y 1200ms que simule la apertura del sobre (solapa que se abre hacia arriba o carta que emerge desde el interior).
5. WHEN la animación del sobre llega a su estado final (completamente abierto), THE Invitation_Site SHALL revelar el resto del contenido mediante un scroll suave o una transición de opacidad de al menos 300ms.
6. THE Envelope_Animation SHALL aplicar fondo vinotinto (#6B2737) para el cuerpo del sobre y blanco marfil (#FAF7F0) para el interior o la carta emergente.
7. IF el usuario accede desde un dispositivo con pantalla táctil, THEN THE Envelope_Animation SHALL responder a eventos `touchstart` o `touchend` con el mismo comportamiento que el evento `click`.

---

### Requerimiento 3: Sección de Música y Foto

**User Story:** Como novio/a, quiero incluir una canción especial y una foto de pareja en la invitación, para que los invitados puedan escuchar nuestra música y vernos juntos.

#### Criterios de Aceptación

1. THE Music_Player SHALL referenciar un archivo de audio local en formato MP3 u OGG (ruta configurable en el HTML/JS sin requerir cambios de código adicionales).
2. THE Music_Player SHALL mostrar un botón de play/pause y una barra de progreso que avance de izquierda a derecha WHILE el audio esté reproduciéndose.
3. IF el archivo de audio está cargado y listo, THEN THE Music_Player SHALL mostrar el nombre de la canción o el texto "Nuestra canción" como etiqueta visible junto a los controles.
4. WHEN el usuario pulsa el botón de play, THE Music_Player SHALL iniciar la reproducción del audio desde la posición actual.
5. WHEN el usuario pulsa el botón de pause, THE Music_Player SHALL detener la reproducción manteniendo la posición actual con una tolerancia de ±1 segundo al reanudar.
6. IF el archivo de audio no puede cargarse o existe un error de red, THEN THE Music_Player SHALL mostrar el texto "Audio no disponible" en lugar de los controles de reproducción.
7. THE Invitation_Site SHALL mostrar debajo del reproductor un elemento `<img>` con `src` apuntando a un archivo de imagen configurable y un atributo `alt` con texto no vacío que describa la imagen.
8. IF la imagen de pareja no puede cargarse, THEN THE Invitation_Site SHALL mostrar un recuadro placeholder con el texto "Foto de Cristhian y Daniela" en su lugar.
9. THE Invitation_Site SHALL mostrar la foto de pareja con relación de aspecto 1:1 (cuadrada) y centrada horizontalmente en la sección.

---

### Requerimiento 4: Sección de Mensaje de Padres y Cuenta Regresiva

**User Story:** Como invitado/a, quiero leer el mensaje de los padres de los novios y ver cuánto tiempo falta para la boda, para sentirme parte del evento y emocionarme con la proximidad de la fecha.

#### Criterios de Aceptación

1. THE Invitation_Site SHALL mostrar el siguiente texto exacto, preservando saltos de línea y puntuación, en la sección de mensaje:

   > "Con el amor que nos une y el amor de nuestros padres, Dios y la Vida:
   > Leyla García Nuñez
   > Jose Alejandro Arce Valencia
   > y
   > Maria Eugenia Bedoya Rincón
   > Edgar Rojas Guerrero
   > Nos encantará compartir con ustedes este día tan especial en que uniremos nuestras vidas."

2. THE Invitation_Site SHALL mostrar el texto "Sábado 24 de Octubre de 2026" debajo del mensaje de padres, renderizado en tipografía Parisienne o Playfair Display con tamaño mínimo de 20px.
3. THE Countdown_Timer SHALL mostrar el tiempo restante hasta el inicio del Event_Date (00:00:00 del 24 de Octubre de 2026 en la zona horaria local del dispositivo) en formato `DD días : HH horas : MM minutos : SS segundos`, donde DD, HH, MM y SS son valores numéricos con cero inicial si son menores a 10.
4. WHILE la fecha actual sea anterior al Event_Date, THE Countdown_Timer SHALL actualizarse cada segundo mostrando el nuevo valor restante.
5. WHEN la fecha actual alcanza o supera el Event_Date, THE Countdown_Timer SHALL dejar de actualizar y mostrar únicamente el mensaje "¡El gran día ha llegado!" en lugar de los valores numéricos.

---

### Requerimiento 5: Sección de Lugar del Evento

**User Story:** Como invitado/a, quiero conocer el lugar exacto de la ceremonia con un mapa interactivo, para poder planificar mi asistencia y llegar sin dificultades.

#### Criterios de Aceptación

1. THE Invitation_Site SHALL mostrar, en la parte superior de esta sección y antes de los datos del evento, un elemento `<img>` con `src` apuntando a un segundo archivo de imagen de pareja configurable y un atributo `alt` no vacío.
2. THE Invitation_Site SHALL mostrar el texto "Casa Josúe" como nombre del lugar, en tipografía decorativa (Parisienne o Playfair Display).
3. THE Invitation_Site SHALL mostrar el texto "Calle 235 #80-02" como dirección del evento.
4. THE Invitation_Site SHALL mostrar el texto "3:00 pm" como hora del evento.
5. THE Invitation_Site SHALL mostrar un elemento interactivo con texto visible "Ver en Google Maps" que, al activarse, abra `https://maps.app.goo.gl/k4a3EyaSp4MVuzfx5` en una pestaña nueva del navegador sin cerrar la invitación.
6. THE Invitation_Site SHALL incluir un mapa interactivo embebido que muestre la misma ubicación que el enlace de Google Maps (`https://maps.app.goo.gl/k4a3EyaSp4MVuzfx5`), visible sin necesidad de hacer clic previo.
7. THE Invitation_Site SHALL cargar el mapa embebido de forma diferida (lazy), de modo que su carga no bloquee el renderizado inicial de las secciones superiores de la página.

---

### Requerimiento 6: Sección de Código de Vestimenta

**User Story:** Como invitado/a, quiero conocer el código de vestimenta y los colores a evitar, para vestirme apropiadamente y respetar la estética del evento.

#### Criterios de Aceptación

1. THE Dress_Code_Section SHALL mostrar el encabezado "Código de Vestimenta" y el subtexto "Formal" como tipo de vestimenta requerida.
2. THE Dress_Code_Section SHALL mostrar una ilustración que represente visualmente una silueta de hombre con traje formal y una silueta de mujer con vestido largo, ambas reconocibles a simple vista.
3. THE Dress_Code_Section SHALL mostrar el siguiente texto exacto:

   > "Para este día tan especial, hemos reservado los colores blanco, vinotinto y café para los novios, por lo que agradecemos evitar prendas en estos tonos."

4. THE Dress_Code_Section SHALL mostrar tres Color_Chips, uno por cada color a evitar, con las etiquetas de texto "Blanco", "Vinotinto" y "Café" visibles debajo o junto a cada recuadro de color.
5. THE Dress_Code_Section SHALL presentar los tres Color_Chips alineados horizontalmente y centrados dentro de su contenedor, independientemente del tamaño de pantalla.

---

### Requerimiento 7: Sección de Regalos y Confirmación de Asistencia (RSVP)

**User Story:** Como invitado/a, quiero confirmar mi asistencia a la boda y conocer las preferencias de regalo de los novios, para que los novios puedan organizar el evento y yo pueda prepararme adecuadamente.

#### Criterios de Aceptación

1. THE RSVP_Section SHALL mostrar un ícono de calendario visible como elemento decorativo en la parte superior de la sección, antes del texto de regalos.
2. THE RSVP_Section SHALL mostrar el siguiente texto exacto de sugerencia de regalos:

   > "Tu presencia es el mejor regalo. Si deseas tener un detalle adicional, agradecemos tu contribución mediante lluvia de sobres."

3. THE RSVP_Section SHALL mostrar dos botones con los textos exactos:
   - "Confirmar asistencia como invitado/a del novio"
   - "Confirmar asistencia como invitada/o de la novia"
4. WHEN el usuario activa el botón "Confirmar asistencia como invitado/a del novio", THE RSVP_Section SHALL abrir una URL de WhatsApp en formato `https://wa.me/<número>?text=<mensaje_prefilled>` que incluya un número de teléfono destino válido y un mensaje predefinido identificando al invitado del novio.
5. WHEN el usuario activa el botón "Confirmar asistencia como invitada/o de la novia", THE RSVP_Section SHALL abrir una URL de WhatsApp en formato `https://wa.me/<número>?text=<mensaje_prefilled>` que incluya un número de teléfono destino válido y un mensaje predefinido identificando al invitado de la novia.
6. THE RSVP_Section SHALL mostrar el texto "Por favor confirma tu asistencia antes del 30 de Septiembre de 2026." dentro de la sección RSVP, visible sin necesidad de scroll adicional desde los botones.
7. WHILE el viewport tenga un ancho menor a 768px, THE RSVP_Section SHALL mostrar los dos botones de confirmación apilados verticalmente (uno debajo del otro). WHEN el viewport alcanza o supera los 768px de ancho, THE RSVP_Section SHALL mostrar los dos botones en una fila horizontal.

---

### Requerimiento 8: Accesibilidad y Rendimiento

**User Story:** Como invitado/a con necesidades de accesibilidad, quiero que la invitación sea usable con tecnologías de asistencia, para poder disfrutar del contenido sin barreras.

#### Criterios de Aceptación

1. THE Invitation_Site SHALL incluir un atributo `alt` con texto no vacío y descriptivo del contenido en todos los elementos `<img>` de la página.
2. THE Invitation_Site SHALL estructurar el contenido usando elementos HTML semánticos: `<header>` para la portada, `<main>` para el contenido principal, `<section>` para cada sección temática, y encabezados `<h1>`–`<h3>` en orden jerárquico descendente sin saltar niveles.
3. THE Invitation_Site SHALL mantener una relación de contraste de color mínima de 4.5:1 entre el color del texto y el color de fondo en todas las combinaciones de texto visibles en la página, medida según el algoritmo WCAG 2.1.
4. THE Invitation_Site SHALL permitir la navegación completa de todos los elementos interactivos (botones, enlaces, controles del reproductor) usando únicamente el teclado, con un indicador de foco visible (outline o equivalente) en el elemento activo en todo momento.
5. THE Invitation_Site SHALL declarar `lang="es"` en el atributo del elemento `<html>` raíz del documento.
6. THE Invitation_Site SHALL incluir etiquetas `<link rel="preconnect">` para el dominio de Google Fonts antes de la primera hoja de estilos de tipografías en el `<head>`, de modo que las fuentes comiencen a descargarse lo antes posible.
