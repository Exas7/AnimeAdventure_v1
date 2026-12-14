import { describe, expect, it } from 'vitest';
import { DEFAULT_LAYOUT, LAYOUT_KEY, readStreamLayout, STREAM_LAYOUTS, writeStreamLayout } from './streamLayout';

function memoryPreferences(saved: Record<string, string> = {}) {
  const values = new Map(Object.entries(saved));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

describe('the layout of the stream (spec 101, 2.3)', () => {
  it('the first time is the whole strip, so coins and items are visible', () => {
    expect(readStreamLayout(memoryPreferences())).toBe('full');
  });

  it('every choice is read back', () => {
    for (const { id } of STREAM_LAYOUTS) {
      const preferences = memoryPreferences();
      expect(writeStreamLayout(id, preferences)).toBe(true);
      expect(readStreamLayout(preferences)).toBe(id);
    }
  });

  it('an unknown value counts as the first time', () => {
    expect(readStreamLayout(memoryPreferences({ [LAYOUT_KEY]: 'below' }))).toBe(DEFAULT_LAYOUT);
  });

  it('storage that refuses loses only the memory', () => {
    const refuse = () => {
      throw new Error('blocked');
    };
    const refusing = { getItem: refuse, setItem: refuse };
    expect(readStreamLayout(refusing)).toBe(DEFAULT_LAYOUT);
    expect(writeStreamLayout('mini', refusing)).toBe(false);
  });
});
