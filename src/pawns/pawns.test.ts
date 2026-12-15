import { describe, expect, it } from 'vitest';
import { facePawnShape, FIGURE_HEIGHT, PAWN_BODIES, PAWN_BODY_IDS } from './figure';
import {
  availablePeople,
  episodePawns,
  gamePawns,
  looksLikeEpisodePawns,
  looksLikeGamePawns,
  looksLikePerson,
  lookOf,
  makePerson,
  mergePeople,
  parsePerson,
  pawnSummary,
  PersonFileError,
  resolveChoice,
  serializePerson,
  withChoice,
  type Person,
} from './pawns';

const IMG = 'data:image/webp;base64,AAAA';

const sabaku: Person = {
  id: 'persona-s',
  name: 'Sabaku no Maiku',
  faces: [
    { id: 'f1', imageData: `${IMG}1` },
    { id: 'f2', imageData: `${IMG}2` },
  ],
};
const luca: Person = { id: 'persona-l', name: 'Luca Prada', faces: [{ id: 'g1', imageData: `${IMG}3` }] };

describe('people', () => {
  it('makes a person only with a name and at least one face', () => {
    expect(makePerson('x', '  Luca  ', luca.faces)).toEqual({ id: 'x', name: 'Luca', faces: luca.faces });
    expect(makePerson('x', '   ', luca.faces)).toBeNull();
    expect(makePerson('x', 'Luca', [])).toBeNull();
  });

  it('recognises a person and refuses broken ones', () => {
    expect(looksLikePerson(sabaku)).toBe(true);
    expect(looksLikePerson({ ...sabaku, faces: [] })).toBe(false);
    expect(looksLikePerson({ ...sabaku, name: ' ' })).toBe(false);
    expect(looksLikePerson({ ...sabaku, faces: [{ id: 'f', imageData: 'http://x/y.png' }] })).toBe(false);
  });

  it('lists the people of the app first, changed where the browser has a new version', () => {
    const changed = { ...luca, name: 'Luca' };
    const mine: Person = { id: 'persona-m', name: 'Mio', faces: luca.faces };
    expect(mergePeople([sabaku, luca], [mine, changed]).map((person) => person.name)).toEqual([
      'Sabaku no Maiku',
      'Luca',
      'Mio',
    ]);
  });

  it('puts the episode copies after the browser people, without doubles', () => {
    const oldCopy = { ...sabaku, name: 'Vecchio nome' };
    expect(availablePeople([sabaku], [oldCopy, luca]).map((person) => person.name)).toEqual([
      'Sabaku no Maiku',
      'Luca Prada',
    ]);
  });
});

describe('choices', () => {
  const choice = { personId: 'persona-s', faceId: 'f2', bodyId: 'nail' };

  it('gives the look of the chosen face and body', () => {
    expect(lookOf(choice, [sabaku, luca], PAWN_BODY_IDS)).toEqual({
      name: 'Sabaku no Maiku',
      faceData: `${IMG}2`,
      bodyId: 'nail',
    });
  });

  it('falls back to the first face and the first body', () => {
    expect(resolveChoice({ ...choice, faceId: 'gone', bodyId: 'yardrat' }, [sabaku], PAWN_BODY_IDS)).toEqual({
      personId: 'persona-s',
      faceId: 'f1',
      bodyId: 'goku',
    });
  });

  it('keeps the little figure when the person is missing', () => {
    expect(lookOf(choice, [luca], PAWN_BODY_IDS)).toBeUndefined();
    expect(lookOf(undefined, [sabaku], PAWN_BODY_IDS)).toBeUndefined();
  });

  it('changes one player and leaves the other', () => {
    const both = withChoice({ p1: choice }, 'p2', { personId: 'persona-l', faceId: 'g1', bodyId: 'goku' });
    expect(Object.keys(both)).toEqual(['p1', 'p2']);
    expect(withChoice(both, 'p1', undefined)).toEqual({ p2: both.p2 });
  });

  it('sums up the pawns of an episode', () => {
    expect(pawnSummary({ p1: choice }, [sabaku], PAWN_BODIES)).toBe('G1: Sabaku no Maiku, corpo di Nail · G2: omino');
  });

  it('keeps in the episode only the people used', () => {
    const kept = episodePawns({ p1: choice }, [sabaku, luca]);
    expect(kept).toEqual({ choices: { p1: choice }, people: [sabaku] });
    expect(looksLikeEpisodePawns(kept)).toBe(true);
    expect(episodePawns({}, [sabaku])).toBeUndefined();
    expect(episodePawns({ p1: { ...choice, personId: 'deleted' } }, [sabaku])).toBeUndefined();
  });

  it('gives a game only the chosen faces', () => {
    const looks = gamePawns({ choices: { p2: choice }, people: [sabaku] }, PAWN_BODY_IDS);
    expect(looks).toEqual({ p2: { name: 'Sabaku no Maiku', faceData: `${IMG}2`, bodyId: 'nail' } });
    expect(looksLikeGamePawns(looks)).toBe(true);
    expect(gamePawns(undefined, PAWN_BODY_IDS)).toBeUndefined();
    expect(looksLikeGamePawns({ p3: looks?.p2 })).toBe(false);
  });
});

describe('person file', () => {
  it('reads back what it writes', () => {
    expect(parsePerson(serializePerson(sabaku))).toEqual(sabaku);
  });

  it('refuses other files with a message for the host', () => {
    expect(() => parsePerson('not json')).toThrow(PersonFileError);
    expect(() => parsePerson(JSON.stringify({ format: 'arkanite-episode', version: 1 }))).toThrow(
      'Il file non è una persona delle pedine.',
    );
    expect(() => parsePerson(JSON.stringify({ format: 'arkanite-person', version: 2, person: sabaku }))).toThrow(
      /versione 2/,
    );
    expect(() =>
      parsePerson(JSON.stringify({ format: 'arkanite-person', version: 1, person: { ...sabaku, faces: [] } })),
    ).toThrow('mancano il nome o le facce');
  });
});

describe('shape', () => {
  it('is 2.7 times the little figure, face half of it, body 1.1 times the face under the chin', () => {
    const shape = facePawnShape();
    expect(shape.height).toBeCloseTo(FIGURE_HEIGHT * 2.7);
    expect(shape.face.height).toBeCloseTo(shape.height / 2);
    expect(shape.body.height).toBeCloseTo(shape.face.height * 1.1);
    expect(shape.face.y).toBeCloseTo(-shape.height);
    expect(shape.body.y + shape.body.height).toBeCloseTo(0);
    // The body starts a tenth of the face above the chin.
    expect(shape.face.y + shape.face.height - shape.body.y).toBeCloseTo(shape.face.height * 0.1);
  });
});
