import { describe, expect, it } from 'vitest';
import {
  activeBorder,
  activeFrame,
  activeSymbol,
  DEFAULT_CHOICE,
  parseThemeChoice,
  readThemeChoice,
  serializeThemeChoice,
  startBackground,
  THEME_KEY,
  THEMES,
  writeThemeChoice,
} from './themes';

/** A stand-in for Chrome's storage of preferences. */
function memoryPreferences() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

const refusing = {
  getItem: (): string | null => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

describe('the themes (spec 050, 2.1)', () => {
  it('five themes, numbered 1 to 5, with their default frame and symbol', () => {
    expect(THEMES.map((theme) => [theme.number, theme.name, theme.frame, theme.symbol])).toEqual([
      [1, 'Tuta di Goku', 'tuta', 'go'],
      [2, 'Sfera del Drago', 'smussata', 'ryu'],
      [3, 'Aura', 'aura', 'kaio'],
      [4, 'Shenron', 'tuta', 'kami'],
      [5, 'Kame House', 'smussata', 'kame'],
    ]);
  });
});

describe('the saved choice (spec 050, criterion 1)', () => {
  it('nothing saved: theme 1 with its own frame and symbol', () => {
    const choice = readThemeChoice(memoryPreferences());
    expect(choice).toEqual(DEFAULT_CHOICE);
    expect([choice.theme, activeFrame(choice), activeSymbol(choice)]).toEqual(['goku', 'tuta', 'go']);
  });

  it('theme, frame and symbol are written and read back', () => {
    const preferences = memoryPreferences();
    expect(writeThemeChoice({ ...DEFAULT_CHOICE, theme: 'kame', frame: 'aura', symbol: 'whis' }, preferences)).toBe(true);
    expect(readThemeChoice(preferences)).toEqual({ ...DEFAULT_CHOICE, theme: 'kame', frame: 'aura', symbol: 'whis' });
  });

  it('unknown values count as not chosen, without errors', () => {
    expect(parseThemeChoice('{"theme":"vegeta","frame":"square","symbol":42}')).toEqual(DEFAULT_CHOICE);
    expect(parseThemeChoice('{"theme":"aura","frame":"none"}')).toEqual({ ...DEFAULT_CHOICE, theme: 'aura' });
    expect(parseThemeChoice('not json')).toEqual(DEFAULT_CHOICE);
    expect(parseThemeChoice('[1,2]')).toEqual(DEFAULT_CHOICE);
    expect(parseThemeChoice('null')).toEqual(DEFAULT_CHOICE);
  });

  it('a storage that refuses: the first-time choice, and the write says it failed', () => {
    expect(readThemeChoice(refusing)).toEqual(DEFAULT_CHOICE);
    expect(writeThemeChoice({ ...DEFAULT_CHOICE, theme: 'sfera' }, refusing)).toBe(false);
    expect(writeThemeChoice({ ...DEFAULT_CHOICE, theme: 'sfera' }, undefined)).toBe(false);
  });

  it('is kept under its own key, as JSON', () => {
    const preferences = memoryPreferences();
    const choice = { ...DEFAULT_CHOICE, theme: 'shenron' as const, symbol: 'kaio' as const };
    writeThemeChoice(choice, preferences);
    expect(preferences.getItem(THEME_KEY)).toBe(serializeThemeChoice(choice));
  });
});

describe('frame and symbol in use (spec 050, criterion 2)', () => {
  it("follow the theme until another one is chosen; null follows the theme again", () => {
    expect(activeFrame({ ...DEFAULT_CHOICE, theme: 'aura' })).toBe('aura');
    expect(activeSymbol({ ...DEFAULT_CHOICE, theme: 'aura' })).toBe('kaio');
    const chosen = { ...DEFAULT_CHOICE, theme: 'aura' as const, frame: 'tuta' as const, symbol: 'kame' as const };
    expect([activeFrame(chosen), activeSymbol(chosen)]).toEqual(['tuta', 'kame']);
    // The same choice holds in every theme.
    const other = { ...chosen, theme: 'sfera' as const };
    expect([activeFrame(other), activeSymbol(other)]).toEqual(['tuta', 'kame']);
    const back = { ...other, frame: null, symbol: null };
    expect([activeFrame(back), activeSymbol(back)]).toEqual(['smussata', 'ryu']);
  });
});

describe('the screen border (spec 100)', () => {
  it('every theme has its own', () => {
    expect(THEMES.map((theme) => [theme.name, theme.border])).toEqual([
      ['Tuta di Goku', 'cloudGold'],
      ['Sfera del Drago', 'cloudGold'],
      ['Aura', 'cloudWhite'],
      ['Shenron', 'shenron'],
      ['Kame House', 'waves'],
    ]);
  });

  it("a choice saved before the borders: the theme's border, medium (criterion 1)", () => {
    const choice = parseThemeChoice('{"theme":"shenron","frame":"aura","symbol":null}');
    expect(choice).toEqual({ theme: 'shenron', frame: 'aura', symbol: null, border: null, borderSize: 'medium' });
    expect(activeBorder(choice)).toBe('shenron');
  });

  it('a chosen border and size hold in every theme, and are read back (criterion 2)', () => {
    const preferences = memoryPreferences();
    writeThemeChoice({ ...DEFAULT_CHOICE, theme: 'kame', border: 'shenron', borderSize: 'large' }, preferences);
    const choice = readThemeChoice(preferences);
    expect([choice.borderSize, activeBorder(choice), activeBorder({ ...choice, theme: 'aura' })]).toEqual(['large', 'shenron', 'shenron']);
    expect(activeBorder({ ...choice, border: null })).toBe('waves');
  });

  it('no border is a choice of its own, in every theme', () => {
    const choice = parseThemeChoice('{"theme":"kame","border":"none"}');
    expect([activeBorder(choice), activeBorder({ ...choice, theme: 'goku' })]).toEqual(['none', 'none']);
  });

  it('an unknown border or size counts as not chosen', () => {
    expect(parseThemeChoice('{"theme":"aura","border":"fire","borderSize":"huge"}')).toEqual({ ...DEFAULT_CHOICE, theme: 'aura' });
  });
});

describe('the start page background (spec 050, criterion 5)', () => {
  it("the channel's picture when there is one, otherwise the theme's", () => {
    expect(startBackground('/assets/pagina-iniziale.jpg', 'kame')).toEqual({
      kind: 'channel',
      url: '/assets/pagina-iniziale.jpg',
    });
    expect(startBackground(undefined, 'goku')).toEqual({ kind: 'theme', art: 'shenron' });
    expect(startBackground(undefined, 'kame')).toEqual({ kind: 'theme', art: 'kameHouse' });
  });
});
