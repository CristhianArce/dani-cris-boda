/**
 * main.js — Invitación digital de boda de Cristhian y Daniela
 *
 * @typedef {Object} AppConfig
 * @property {string} audioSrc - Ruta relativa al archivo de audio MP3
 * @property {string} audioSrcFallback - Ruta relativa al archivo OGG (fallback)
 * @property {string} couplePhoto1 - Ruta imagen pareja sección música
 * @property {string} couplePhoto2 - Ruta imagen pareja sección lugar
 * @property {string} groomWhatsapp - Número WhatsApp novio (sin +)
 * @property {string} brideWhatsapp - Número WhatsApp novia (sin +)
 * @property {Date}   eventDate     - Fecha objetivo del countdown
 */

export const CONFIG = {
  audioSrc: 'assets/audio/song.mp3',
  audioSrcFallback: 'assets/audio/song.ogg',
  couplePhoto1: 'assets/images/couple-1.jpg',
  couplePhoto2: 'assets/images/couple-2.jpg',
  groomWhatsapp: '57XXXXXXXXXX',
  brideWhatsapp: '57XXXXXXXXXX',
  eventDate: new Date('2026-10-24T00:00:00'),
};

// ─────────────────────────────────────────────
// 1. PURE UTILITY FUNCTIONS (exported for tests)
// ─────────────────────────────────────────────

/**
 * Formats a number as a two-digit string with leading zero if needed.
 * @param {number} n
 * @returns {string}
 */
export function formatUnit(n) {
  return String(n).padStart(2, '0');
}

/**
 * Computes time remaining until targetDate.
 * @param {Date} targetDate
 * @returns {{ days: number, hours: number, minutes: number, seconds: number } | null}
 */
export function computeTimeLeft(targetDate) {
  const diff = targetDate.getTime() - Date.now();
  if (diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  const days    = Math.floor(totalSeconds / 86400);
  const hours   = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

/**
 * Builds a WhatsApp deep-link URL for RSVP.
 * @param {string} phone - Phone number without "+" (e.g. "573001234567")
 * @param {'groom'|'bride'} role
 * @returns {string}
 */
export function buildWhatsAppUrl(phone, role) {
  const msg =
    role === 'groom'
      ? 'Hola! Confirmo mi asistencia a la boda de Cristhian y Daniela como invitado/a del novio.'
      : 'Hola! Confirmo mi asistencia a la boda de Cristhian y Daniela como invitada/o de la novia.';
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

/**
 * Computes audio playback progress as a percentage [0, 100].
 * @param {number} currentTime
 * @param {number} duration
 * @returns {number}
 */
export function computeProgress(currentTime, duration) {
  if (duration <= 0) return 0;
  const raw = Math.round((currentTime / duration) * 100);
  return Math.min(100, Math.max(0, raw));
}

// ─────────────────────────────────────────────
// 2. ENVELOPE COMPONENT
// ─────────────────────────────────────────────

function initEnvelope() {
  const envelope = document.getElementById('envelope');
  if (!envelope) return;

  let isOpen = false;

  function openEnvelope() {
    if (isOpen) return;
    isOpen = true;
    envelope.classList.add('is-open');
    envelope.setAttribute('aria-expanded', 'true');

    // Emit custom event
    document.dispatchEvent(new CustomEvent('envelopeOpened'));

    // Scroll to main content after animation
    setTimeout(() => {
      const mainContent = document.getElementById('main-content');
      if (mainContent) {
        mainContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 1200);
  }

  function handleEnvelopeInteraction(event) {
    if (event.type === 'keydown') {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
    }
    if (event.type === 'touchend') {
      event.preventDefault();
    }
    openEnvelope();
  }

  envelope.addEventListener('click', handleEnvelopeInteraction);
  envelope.addEventListener('touchend', handleEnvelopeInteraction, { passive: false });
  envelope.addEventListener('keydown', handleEnvelopeInteraction);
}

// ─────────────────────────────────────────────
// 3. MUSIC PLAYER COMPONENT
// ─────────────────────────────────────────────

function initMusicPlayer() {
  const btnPlay      = document.getElementById('btn-play');
  const progressFill = document.getElementById('progress-fill');
  const progressBar  = document.querySelector('.progress-bar');
  const playerError  = document.getElementById('player-error');
  const playerControls = document.getElementById('player-controls');

  if (!btnPlay) return;

  let audio = null;
  let isPlaying = false;

  function createAudio(src) {
    const a = new Audio();
    a.preload = 'metadata';

    a.addEventListener('timeupdate', () => updateProgress(a));

    // Try primary source; on failure attempt OGG fallback once, then show error
    let triedFallback = false;
    a.addEventListener('error', () => {
      if (!triedFallback) {
        triedFallback = true;
        a.src = CONFIG.audioSrcFallback;
        a.load();
      } else {
        handleAudioError();
      }
    });

    a.src = src;

    return a;
  }

  function handleAudioError() {
    if (playerControls) playerControls.hidden = true;
    if (playerError) playerError.hidden = false;
    console.warn('Audio no pudo cargarse.');
  }

  function togglePlayPause() {
    if (!audio) {
      audio = createAudio(CONFIG.audioSrc);
    }
    if (isPlaying) {
      audio.pause();
      isPlaying = false;
      btnPlay.setAttribute('aria-pressed', 'false');
      btnPlay.setAttribute('aria-label', 'Reproducir');
      btnPlay.innerHTML = getPlayIcon();
    } else {
      audio.play().catch(handleAudioError);
      isPlaying = true;
      btnPlay.setAttribute('aria-pressed', 'true');
      btnPlay.setAttribute('aria-label', 'Pausar');
      btnPlay.innerHTML = getPauseIcon();
    }
  }

  function updateProgress(a) {
    if (!a.duration) return;
    const pct = computeProgress(a.currentTime, a.duration);
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressBar)  progressBar.setAttribute('aria-valuenow', pct);
  }

  function getPlayIcon() {
    return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="32" height="32">
      <polygon points="5,3 19,12 5,21"/>
    </svg>`;
  }

  function getPauseIcon() {
    return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="32" height="32">
      <rect x="6" y="4" width="4" height="16"/>
      <rect x="14" y="4" width="4" height="16"/>
    </svg>`;
  }

  btnPlay.innerHTML = getPlayIcon();
  btnPlay.addEventListener('click', togglePlayPause);
}

// ─────────────────────────────────────────────
// 4. COUNTDOWN COMPONENT
// ─────────────────────────────────────────────

function initCountdown() {
  if (isNaN(CONFIG.eventDate.getTime())) {
    console.warn('CONFIG.eventDate is invalid');
    return;
  }

  const cdDays    = document.getElementById('cd-days');
  const cdHours   = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');
  const countdown        = document.getElementById('countdown');
  const countdownFinished = document.getElementById('countdown-finished');

  if (!cdDays) return;

  let intervalId = null;

  function renderCountdown(parts) {
    cdDays.textContent    = formatUnit(parts.days);
    cdHours.textContent   = formatUnit(parts.hours);
    cdMinutes.textContent = formatUnit(parts.minutes);
    cdSeconds.textContent = formatUnit(parts.seconds);
  }

  function tick() {
    const parts = computeTimeLeft(CONFIG.eventDate);
    if (parts === null) {
      clearInterval(intervalId);
      if (countdown) countdown.hidden = true;
      if (countdownFinished) countdownFinished.hidden = false;
      return;
    }
    renderCountdown(parts);
  }

  // Initial render
  tick();

  // Start interval
  intervalId = setInterval(tick, 1000);
}

// ─────────────────────────────────────────────
// 5. LAZY MAP COMPONENT
// ─────────────────────────────────────────────

function initLazyMap() {
  const iframe = document.getElementById('event-map');
  if (!iframe) return;

  const dataSrc = iframe.dataset.src;
  if (!dataSrc) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            iframe.src = dataSrc;
            obs.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(iframe);
  } else {
    // Fallback: load immediately
    iframe.src = dataSrc;
  }
}

// ─────────────────────────────────────────────
// 6. RSVP COMPONENT
// ─────────────────────────────────────────────

function initRSVP() {
  const btnGroom = document.getElementById('btn-rsvp-groom');
  const btnBride = document.getElementById('btn-rsvp-bride');

  const PLACEHOLDER = '57XXXXXXXXXX';

  function setupButton(btn, phone, role) {
    if (!btn) return;
    if (phone === PLACEHOLDER) {
      btn.disabled = true;
      btn.setAttribute('aria-disabled', 'true');
      // Add "Número no configurado" notice
      const notice = document.createElement('small');
      notice.textContent = 'Número no configurado';
      notice.className = 'rsvp-notice';
      btn.parentNode.insertBefore(notice, btn.nextSibling);
    } else {
      const url = buildWhatsAppUrl(phone, role);
      btn.addEventListener('click', () => {
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
  }

  setupButton(btnGroom, CONFIG.groomWhatsapp, 'groom');
  setupButton(btnBride, CONFIG.brideWhatsapp, 'bride');
}

// ─────────────────────────────────────────────
// INIT ALL
// ─────────────────────────────────────────────

function initAll() {
  initEnvelope();
  initMusicPlayer();
  initCountdown();
  initLazyMap();
  initRSVP();
}

document.addEventListener('DOMContentLoaded', initAll);
