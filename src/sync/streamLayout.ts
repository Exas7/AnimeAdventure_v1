import { browserPreferences } from '../director/mapGroups';

/**
 * What the stream shows under the map (spec 101, D-116): the players' strip
 * in one of three sizes, or nothing for a channel with graphics of its own.
 */
export type StreamLayout = 'full' | 'reduced' | 'mini' | 'none';

export const STREAM_LAYOUTS: readonly { id: StreamLayout; name: string; description: string }[] = [
  { id: 'full', name: 'Intero', description: 'Sotto la mappa: monete, squadra, oggetti, poteri, bonus e missioni' },
  { id: 'reduced', name: 'Ridotto', description: 'Sotto la mappa, in una riga: monete, squadra, oggetti e usi dei poteri' },
  { id: 'mini', name: 'Mini', description: 'Sotto la mappa, in una riga bassa: monete e oggetti' },
  { id: 'none', name: 'Solo mappa', description: 'Niente sotto la mappa: monete e oggetti non si vedono sullo stream' },
];

export const DEFAULT_LAYOUT: StreamLayout = 'full';

/** Anything that is not one of the layouts counts as the first time. */
export function parseStreamLayout(value: unknown): StreamLayout {
  return STREAM_LAYOUTS.find((layout) => layout.id === value)?.id ?? DEFAULT_LAYOUT;
}

/** Where the choice is kept, with the other interface preferences (D-050). */
export const LAYOUT_KEY = 'anime-adventure:stream-layout';

type Preferences = Pick<Storage, 'getItem' | 'setItem'>;

export function readStreamLayout(preferences: Preferences | undefined = browserPreferences()): StreamLayout {
  try {
    return parseStreamLayout(preferences?.getItem(LAYOUT_KEY));
  } catch {
    // Storage that refuses to be read: as the first time.
    return DEFAULT_LAYOUT;
  }
}

/** False when Chrome refused: the layout stays until the window closes. */
export function writeStreamLayout(
  layout: StreamLayout,
  preferences: Preferences | undefined = browserPreferences(),
): boolean {
  if (!preferences) {
    return false;
  }
  try {
    preferences.setItem(LAYOUT_KEY, layout);
    return true;
  } catch {
    // Full or blocked storage: only the memory of the choice is lost.
    return false;
  }
}
