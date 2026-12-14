import type { GameMap } from '../engine';
import { parseMap } from '../editor/mapFile';
import { loadMap } from '../storage/mapLibrary';
import { describeError } from '../describeError';

// The maps that come with the app (spec 030, D-045): files exported from the
// map editor and copied into assets/maps/incluse. Each one is read only when
// the maps are listed, not at start: a map weighs a few MB with its background.

const files = import.meta.glob<string>('../../assets/maps/incluse/*.json', {
  query: '?raw',
  import: 'default',
});

/** Codes of included maps start like this; those of the browser's library never do. */
const PREFIX = 'inclusa:';

export interface IncludedMap {
  id: string;
  map: GameMap;
}

export interface IncludedMaps {
  maps: IncludedMap[];
  /** Files that are not maps, with the reason: for the error message. */
  errors: string[];
}

export function isIncludedMapId(id: string): boolean {
  return id.startsWith(PREFIX);
}

/** "inclusa:Pianeta_Nameck" from ".../incluse/Pianeta_Nameck.json". */
export function includedMapId(path: string): string {
  const file = path.split('/').pop() ?? path;
  return PREFIX + file.replace(/\.json$/i, '');
}

/** Reads every file; one that is not a map is left out and reported. */
export async function readIncludedMaps(loaders: Record<string, () => Promise<string>>): Promise<IncludedMaps> {
  const maps: IncludedMap[] = [];
  const errors: string[] = [];
  for (const [path, load] of Object.entries(loaders).sort(([a], [b]) => a.localeCompare(b, 'it'))) {
    const file = path.split('/').pop() ?? path;
    try {
      maps.push({ id: includedMapId(path), map: parseMap(await load()) });
    } catch (cause) {
      errors.push(`${file}: ${describeError(cause)}`);
    }
  }
  return { maps, errors };
}

/**
 * Reads the maps once per session. A reading with errors, such as a moment
 * without network, is not kept: the next screen tries again (spec 099, 2.10).
 */
export function includedMapsReader(loaders: Record<string, () => Promise<string>>): () => Promise<IncludedMaps> {
  let cached: Promise<IncludedMaps> | null = null;
  return () => {
    cached ??= readIncludedMaps(loaders).then((result) => {
      if (result.errors.length > 0) {
        cached = null;
      }
      return result;
    });
    return cached;
  };
}

/** The included maps, read once per session. */
export const listIncludedMaps = includedMapsReader(files);

/** The message for the host when some could not be read. */
export function includedMapsMessage(errors: readonly string[]): string {
  return `Mappe base non lette: controlla la connessione e ricarica la pagina. (${errors.join(' ')})`;
}

/** A map of the library or an included one, by its code. */
export async function loadAnyMap(id: string): Promise<GameMap | null> {
  if (!isIncludedMapId(id)) {
    return loadMap(id);
  }
  const { maps } = await listIncludedMaps();
  return maps.find((entry) => entry.id === id)?.map ?? null;
}
