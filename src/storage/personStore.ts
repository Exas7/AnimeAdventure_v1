import { looksLikePerson, type Person } from '../pawns/pawns';
import { withStore } from './database';

// The people of the pawns with a face, in the browser (spec 104, D-118):
// apart from the episodes, which keep their own copies.

interface PersonEntry {
  person: Person;
  createdAt: number;
}

/** The people, oldest first. Unreadable entries are skipped. */
export async function listPeople(): Promise<Person[]> {
  const values = await withStore<unknown[]>('people', 'readonly', (store) => store.getAll());
  return values
    .filter(isEntry)
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((entry) => entry.person);
}

/** Saves a new person, or a changed one in its place. */
export async function savePerson(person: Person): Promise<void> {
  const previous = await withStore<unknown>('people', 'readonly', (store) => store.get(person.id));
  const entry: PersonEntry = { person, createdAt: isEntry(previous) ? previous.createdAt : Date.now() };
  await withStore('people', 'readwrite', (store) => store.put(entry, person.id));
}

export async function deletePerson(id: string): Promise<void> {
  await withStore('people', 'readwrite', (store) => store.delete(id));
}

function isEntry(value: unknown): value is PersonEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const entry = value as Partial<PersonEntry>;
  return typeof entry.createdAt === 'number' && looksLikePerson(entry.person);
}
