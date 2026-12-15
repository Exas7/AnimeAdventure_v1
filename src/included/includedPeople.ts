import { describeError } from '../describeError';
import { parsePerson, type Person } from '../pawns/pawns';

// The people that come with the app (spec 104, 2.6): arkanite-person files
// in assets/pawns/persone. Read only when the pawns are shown, not at start.

const files = import.meta.glob<string>('../../assets/pawns/persone/*.json', {
  query: '?raw',
  import: 'default',
});

export interface IncludedPeople {
  people: Person[];
  /** Files that are not people, with the reason: for the error message. */
  errors: string[];
}

/** Reads every file, in name order; one that is not a person is left out and reported. */
export async function readIncludedPeople(
  loaders: Record<string, () => Promise<string>>,
): Promise<IncludedPeople> {
  const people: Person[] = [];
  const errors: string[] = [];
  for (const path of Object.keys(loaders).sort()) {
    const name = path.split('/').pop() ?? path;
    try {
      const loader = loaders[path];
      if (loader) {
        people.push(parsePerson(await loader()));
      }
    } catch (cause) {
      errors.push(`${name}: ${describeError(cause)}`);
    }
  }
  return { people, errors };
}

export function loadIncludedPeople(): Promise<IncludedPeople> {
  return readIncludedPeople(files);
}
