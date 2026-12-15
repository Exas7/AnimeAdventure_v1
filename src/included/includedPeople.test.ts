import { describe, expect, it } from 'vitest';
import { serializePerson } from '../pawns/pawns';
import { readIncludedPeople } from './includedPeople';

const person = { id: 'inclusa-x', name: 'X', faces: [{ id: 'x-1', imageData: 'data:image/webp;base64,AA' }] };

describe('included people (spec 104, 2.6)', () => {
  it('reads the files and reports the broken ones', async () => {
    const read = await readIncludedPeople({
      'a/persone/X.json': () => Promise.resolve(serializePerson(person)),
      'a/persone/Rotto.json': () => Promise.resolve('{'),
    });
    expect(read.people).toEqual([person]);
    expect(read.errors).toEqual(['Rotto.json: Il file è danneggiato: il contenuto non è leggibile.']);
  });

  it('the files that come with the app are all readable, each with its own code', async () => {
    const loaders = import.meta.glob<string>('../../assets/pawns/persone/*.json', {
      query: '?raw',
      import: 'default',
    });
    const read = await readIncludedPeople(loaders);
    expect(read.errors).toEqual([]);
    expect(read.people.map((p) => p.name)).toEqual(['Luca Prada', 'Sabaku no Maiku']);
    expect(new Set(read.people.map((p) => p.id)).size).toBe(read.people.length);
  });
});
