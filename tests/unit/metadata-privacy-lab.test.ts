import { describe, expect, it } from 'vitest';
import { LAB_SAMPLES } from '../../src/data/metadata-privacy-lab';
import {
  createInitialLabState,
  getLabCounters,
  getLabSample,
  isValidLabSampleId,
  resetLabState,
  selectLabSample,
  simulateLabSanitization,
} from '../../src/lib/metadata-privacy-lab';

describe('Metadata Privacy Lab data and deterministic state model', () => {
  it('defines exactly 3 synthetic sample categories with unique IDs and non-empty explanations', () => {
    expect(LAB_SAMPLES.map((s) => s.id)).toEqual(['image', 'document', 'audio']);

    const sampleIds = new Set(LAB_SAMPLES.map((s) => s.id));
    expect(sampleIds.size).toBe(3);

    for (const sample of LAB_SAMPLES) {
      const fieldIds = new Set<string>();
      for (const field of sample.fields) {
        expect(fieldIds.has(field.id)).toBe(false);
        fieldIds.add(field.id);
        expect(field.label.trim().length).toBeGreaterThan(0);
        expect(field.exampleValue.trim().length).toBeGreaterThan(0);
        expect(field.explanation.trim().length).toBeGreaterThan(0);
        expect(typeof field.designatedForRemoval).toBe('boolean');
        expect(field.explanation).not.toMatch(/privacy\s*score|risk\s*score|\d+\s*%/i);
      }
    }
  });

  it('derives accurate initial and sanitized counters for image, document, and audio samples', () => {
    const expected = [
      { id: 'image', total: 6, designated: 4 },
      { id: 'document', total: 5, designated: 4 },
      { id: 'audio', total: 4, designated: 2 },
    ] as const;

    for (const item of expected) {
      const initial = createInitialLabState(item.id);
      expect(getLabCounters(initial)).toEqual({
        totalFields: item.total,
        sensitiveRemaining: item.designated,
        removedCount: 0,
        totalDesignated: item.designated,
      });

      const sanitized = simulateLabSanitization(initial);
      expect(sanitized.sanitized).toBe(true);
      expect(getLabCounters(sanitized)).toEqual({
        totalFields: item.total,
        sensitiveRemaining: 0,
        removedCount: item.designated,
        totalDesignated: item.designated,
      });

      // Idempotent repeated sanitization
      const repeated = simulateLabSanitization(sanitized);
      expect(repeated).toEqual(sanitized);
      expect(getLabCounters(repeated).removedCount).toBe(item.designated);
    }
  });

  it('resets state cleanly on reset and sample switching, and ignores invalid sample IDs', () => {
    const initial = createInitialLabState('image');
    const sanitized = simulateLabSanitization(initial);

    // Reset restores unsanitized state while preserving selected sample
    const reset = resetLabState(sanitized);
    expect(reset).toEqual({ selectedSampleId: 'image', sanitized: false });
    expect(resetLabState(reset)).toEqual(reset);

    // Switching sample clears sanitized state
    const switched = selectLabSample(sanitized, 'document');
    expect(switched).toEqual({ selectedSampleId: 'document', sanitized: false });

    // Invalid / prototype-pollution sample IDs do not mutate state
    for (const badId of ['__proto__', 'constructor', 'toString', 'unknown', '']) {
      expect(isValidLabSampleId(badId)).toBe(false);
      expect(selectLabSample(sanitized, badId)).toEqual(sanitized);
      expect(getLabSample(badId).id).toBe('image');
    }
  });
});
