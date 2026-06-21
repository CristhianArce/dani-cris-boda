/**
 * tests/pbt.test.js
 * Property-based tests using fast-check.
 *
 * Validates: Requirements 4.3, 4.4, 4.5, 7.4, 7.5, 3.2
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { formatUnit, computeTimeLeft, buildWhatsAppUrl, computeProgress } from '../js/main.js';

const EVENT_DATE = new Date('2026-10-24T00:00:00');

// ─────────────────────────────────────────────
// Property 1: Formato de unidad de tiempo con cero-relleno
// Validates: Requirements 4.3
// ─────────────────────────────────────────────
describe('Property 1: formatUnit zero-padding', () => {
  it('for n in [0, 9]: result has exactly 2 chars and starts with "0"', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 9 }), (n) => {
        const result = formatUnit(n);
        expect(result).toHaveLength(2);
        expect(result[0]).toBe('0');
      }),
      { numRuns: 100 }
    );
  });

  it('for n in [10, 999]: result equals String(n) without extra digit', () => {
    fc.assert(
      fc.property(fc.integer({ min: 10, max: 999 }), (n) => {
        const result = formatUnit(n);
        expect(result).toBe(String(n));
      }),
      { numRuns: 100 }
    );
  });
});

// ─────────────────────────────────────────────
// Property 2: Countdown returns null for any date >= EVENT_DATE
// Validates: Requirements 4.5
// ─────────────────────────────────────────────
describe('Property 2: computeTimeLeft returns null for dates >= EVENT_DATE', () => {
  it('returns null for any date equal to or after the event', () => {
    fc.assert(
      fc.property(
        fc.date({ min: EVENT_DATE, max: new Date('2099-01-01') }),
        (d) => {
          // Mock Date.now to return a fixed point in the past so the diff is computed vs d
          // Instead, we call computeTimeLeft(d) and check: since d >= EVENT_DATE,
          // but computeTimeLeft compares targetDate vs Date.now().
          // We need to ensure d <= Date.now() so diff <= 0.
          // Since d >= EVENT_DATE (2026) and Date.now() is 2025, d is in the future.
          // So we mock Date.now to return a time AFTER d.
          const savedNow = Date.now;
          Date.now = () => d.getTime() + 1000; // 1 second after d
          const result = computeTimeLeft(d);
          Date.now = savedNow;
          expect(result).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ─────────────────────────────────────────────
// Property 3: Time remaining decreases monotonically before the event
// Validates: Requirements 4.4
// ─────────────────────────────────────────────
describe('Property 3: computeTimeLeft decreases monotonically', () => {
  it('total seconds from t1 is strictly greater than from t2 when t1 < t2 < EVENT_DATE', () => {
    const beforeEvent = EVENT_DATE.getTime() - 1000; // 1s before event
    const longBefore  = new Date('2020-01-01').getTime();

    fc.assert(
      fc.property(
        // Generate two distinct timestamps that differ by at least 1 second
        fc.tuple(
          fc.integer({ min: longBefore, max: beforeEvent - 1000 }),
          fc.integer({ min: longBefore, max: beforeEvent - 1000 })
        ).filter(([a, b]) => Math.abs(a - b) >= 1000), // at least 1 second apart
        ([a, b]) => {
          const t1 = Math.min(a, b);
          const t2 = Math.max(a, b);
          // t1 < t2, both < EVENT_DATE, differ by >= 1 second

          const savedNow = Date.now;

          Date.now = () => t1;
          const r1 = computeTimeLeft(EVENT_DATE);

          Date.now = () => t2;
          const r2 = computeTimeLeft(EVENT_DATE);

          Date.now = savedNow;

          expect(r1).not.toBeNull();
          expect(r2).not.toBeNull();

          const total1 = r1.days * 86400 + r1.hours * 3600 + r1.minutes * 60 + r1.seconds;
          const total2 = r2.days * 86400 + r2.hours * 3600 + r2.minutes * 60 + r2.seconds;

          expect(total1).toBeGreaterThan(total2);
        }
      ),
      { numRuns: 200 }
    );
  });
});

// ─────────────────────────────────────────────
// Property 4: WhatsApp URL is always well-formed
// Validates: Requirements 7.4, 7.5
// ─────────────────────────────────────────────
describe('Property 4: buildWhatsAppUrl always produces well-formed URLs', () => {
  it('URL starts with https://wa.me/, contains phone, and has non-empty text', () => {
    fc.assert(
      fc.property(
        fc.stringOf(
          fc.constantFrom('0','1','2','3','4','5','6','7','8','9'),
          { minLength: 10, maxLength: 15 }
        ),
        fc.constantFrom('groom', 'bride'),
        (phone, role) => {
          const url = buildWhatsAppUrl(phone, role);

          // (a) starts with https://wa.me/
          expect(url.startsWith('https://wa.me/')).toBe(true);

          // (b) contains the phone number
          expect(url).toContain(phone);

          // (c) contains ?text= with non-empty message
          expect(url).toContain('?text=');
          const textPart = url.split('?text=')[1];
          expect(textPart.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 200 }
    );
  });
});

// ─────────────────────────────────────────────
// Property 5: Progress bar faithfully reflects audio position
// Validates: Requirements 3.2
// ─────────────────────────────────────────────
describe('Property 5: computeProgress reflects audio position accurately', () => {
  it('result is always in [0, 100] and equals Math.round(currentTime/duration*100) ±1', () => {
    fc.assert(
      fc.property(
        // Use double() for arbitrary precision floats, then chain to get currentTime <= duration
        fc.double({ min: 0.01, max: 1000, noNaN: true, noDefaultInfinity: true }).chain((d) =>
          fc.tuple(
            fc.double({ min: 0, max: d, noNaN: true, noDefaultInfinity: true }),
            fc.constant(d)
          )
        ),
        ([currentTime, duration]) => {
          const result = computeProgress(currentTime, duration);

          // Must be in [0, 100]
          expect(result).toBeGreaterThanOrEqual(0);
          expect(result).toBeLessThanOrEqual(100);

          // Must match Math.round(currentTime/duration*100) within ±1
          const expected = Math.round((currentTime / duration) * 100);
          const clamped  = Math.min(100, Math.max(0, expected));
          expect(Math.abs(result - clamped)).toBeLessThanOrEqual(1);
        }
      ),
      { numRuns: 500 }
    );
  });
});
