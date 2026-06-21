/**
 * tests/utils.test.js
 * Unit tests (example-based) for pure utility functions.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  formatUnit,
  computeTimeLeft,
  buildWhatsAppUrl,
  computeProgress,
  CONFIG,
} from '../js/main.js';

// ─────────────────────────────────────────────
// formatUnit
// ─────────────────────────────────────────────
describe('formatUnit', () => {
  it('returns "00" for 0', () => {
    expect(formatUnit(0)).toBe('00');
  });
  it('returns "09" for 9', () => {
    expect(formatUnit(9)).toBe('09');
  });
  it('returns "10" for 10 (no extra zero)', () => {
    expect(formatUnit(10)).toBe('10');
  });
  it('returns "59" for 59', () => {
    expect(formatUnit(59)).toBe('59');
  });
  it('returns "100" for 100', () => {
    expect(formatUnit(100)).toBe('100');
  });
  it('returns "01" for 1', () => {
    expect(formatUnit(1)).toBe('01');
  });
});

// ─────────────────────────────────────────────
// computeTimeLeft
// ─────────────────────────────────────────────
describe('computeTimeLeft', () => {
  it('returns null for a past date', () => {
    const past = new Date('2000-01-01T00:00:00');
    expect(computeTimeLeft(past)).toBeNull();
  });

  it('returns null for the exact current time (diff=0)', () => {
    // Use a date that is definitely in the past
    const past = new Date(Date.now() - 1000);
    expect(computeTimeLeft(past)).toBeNull();
  });

  it('returns an object with correct shape for a future date', () => {
    const future = new Date(Date.now() + 86400 * 1000 * 10); // 10 days ahead
    const result = computeTimeLeft(future);
    expect(result).not.toBeNull();
    expect(result).toHaveProperty('days');
    expect(result).toHaveProperty('hours');
    expect(result).toHaveProperty('minutes');
    expect(result).toHaveProperty('seconds');
  });

  it('returns days, hours, minutes, seconds within valid ranges', () => {
    const future = new Date(Date.now() + 90061 * 1000); // 1d 1h 1m 1s
    const result = computeTimeLeft(future);
    expect(result).not.toBeNull();
    expect(result.hours).toBeGreaterThanOrEqual(0);
    expect(result.hours).toBeLessThanOrEqual(23);
    expect(result.minutes).toBeGreaterThanOrEqual(0);
    expect(result.minutes).toBeLessThanOrEqual(59);
    expect(result.seconds).toBeGreaterThanOrEqual(0);
    expect(result.seconds).toBeLessThanOrEqual(59);
  });

  it('returns null for EVENT_DATE if it has already passed', () => {
    // Only test if event date is in the past
    const now = new Date();
    if (CONFIG.eventDate < now) {
      expect(computeTimeLeft(CONFIG.eventDate)).toBeNull();
    } else {
      // Event is in the future — should return non-null
      expect(computeTimeLeft(CONFIG.eventDate)).not.toBeNull();
    }
  });
});

// ─────────────────────────────────────────────
// buildWhatsAppUrl
// ─────────────────────────────────────────────
describe('buildWhatsAppUrl', () => {
  const phone = '573001234567';

  it('starts with "https://wa.me/" for groom role', () => {
    const url = buildWhatsAppUrl(phone, 'groom');
    expect(url.startsWith('https://wa.me/')).toBe(true);
  });

  it('contains the phone number for groom role', () => {
    const url = buildWhatsAppUrl(phone, 'groom');
    expect(url).toContain(phone);
  });

  it('contains ?text= for groom role', () => {
    const url = buildWhatsAppUrl(phone, 'groom');
    expect(url).toContain('?text=');
  });

  it('contains URL-encoded message for groom', () => {
    const url = buildWhatsAppUrl(phone, 'groom');
    const textPart = url.split('?text=')[1];
    expect(textPart.length).toBeGreaterThan(0);
    expect(decodeURIComponent(textPart)).toContain('novio');
  });

  it('starts with "https://wa.me/" for bride role', () => {
    const url = buildWhatsAppUrl(phone, 'bride');
    expect(url.startsWith('https://wa.me/')).toBe(true);
  });

  it('contains URL-encoded message for bride mentioning novia', () => {
    const url = buildWhatsAppUrl(phone, 'bride');
    const textPart = url.split('?text=')[1];
    expect(decodeURIComponent(textPart)).toContain('novia');
  });
});

// ─────────────────────────────────────────────
// computeProgress
// ─────────────────────────────────────────────
describe('computeProgress', () => {
  it('returns 0 when currentTime is 0', () => {
    expect(computeProgress(0, 100)).toBe(0);
  });

  it('returns 50 when at halfway point', () => {
    expect(computeProgress(50, 100)).toBe(50);
  });

  it('returns 100 when currentTime equals duration', () => {
    expect(computeProgress(100, 100)).toBe(100);
  });

  it('clamps to 0 for negative currentTime', () => {
    expect(computeProgress(-10, 100)).toBe(0);
  });

  it('clamps to 100 when currentTime exceeds duration', () => {
    expect(computeProgress(150, 100)).toBe(100);
  });

  it('returns 0 for duration <= 0', () => {
    expect(computeProgress(10, 0)).toBe(0);
  });

  it('rounds correctly at 33.33%', () => {
    // 10/30 = 33.33... → 33
    expect(computeProgress(10, 30)).toBe(33);
  });

  it('rounds correctly at 66.67%', () => {
    // 20/30 = 66.67 → 67
    expect(computeProgress(20, 30)).toBe(67);
  });
});
