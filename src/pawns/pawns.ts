import type { PawnLook, PlayerId } from '../engine';

// The pawns with a face (spec 104, D-118). A person has a name and all their
// faces, already cut out; each player of an episode gets a person, one of
// their faces and a body. Players without a choice keep the little figure.

/** One face of a person: a cut-out picture, shrunk (D-118). */
export interface PawnFace {
  id: string;
  imageData: string;
}

export interface Person {
  id: string;
  name: string;
  /** Never empty. */
  faces: PawnFace[];
}

/** What the episode keeps for a player. */
export interface PawnChoice {
  personId: string;
  faceId: string;
  bodyId: string;
}

export type PawnChoices = Partial<Record<PlayerId, PawnChoice>>;

/** The pawns of an episode: the choices and copies of the people they use, all their faces included. */
export interface EpisodePawns {
  choices: PawnChoices;
  people: Person[];
}

/** What a game keeps of a pawn: only the chosen face travels to the stream (spec 104, 2.5). */
export type { PawnLook };

export type GamePawns = Partial<Record<PlayerId, PawnLook>>;

/** Longest side of a face, in pixels, as for the special shopkeepers (D-035). */
export const FACE_IMAGE_SIZE = 256;

const PLAYERS: PlayerId[] = ['p1', 'p2'];

export function newPersonId(): string {
  return `persona-${crypto.randomUUID()}`;
}

export function newFaceId(): string {
  return `faccia-${crypto.randomUUID()}`;
}

/** A new person, or null when the name is empty or there is no face. */
export function makePerson(id: string, name: string, faces: PawnFace[]): Person | null {
  const trimmed = name.trim();
  return trimmed === '' || faces.length === 0 ? null : { id, name: trimmed, faces };
}

/**
 * The choice as it can be used with these people: the first face when the
 * chosen one was removed, the first body when the body is unknown; nothing
 * when the person is missing.
 */
export function resolveChoice(
  choice: PawnChoice | undefined,
  people: Person[],
  bodyIds: string[],
): PawnChoice | undefined {
  const person = choice && people.find((candidate) => candidate.id === choice.personId);
  if (!choice || !person) {
    return undefined;
  }
  const face = person.faces.find((candidate) => candidate.id === choice.faceId) ?? person.faces[0];
  const bodyId = bodyIds.includes(choice.bodyId) ? choice.bodyId : bodyIds[0];
  return face && bodyId !== undefined ? { personId: person.id, faceId: face.id, bodyId } : undefined;
}

/** The pawn a game keeps for this choice, or undefined for the little figure. */
export function lookOf(
  choice: PawnChoice | undefined,
  people: Person[],
  bodyIds: string[],
): PawnLook | undefined {
  const resolved = resolveChoice(choice, people, bodyIds);
  const person = resolved && people.find((candidate) => candidate.id === resolved.personId);
  const face = person?.faces.find((candidate) => candidate.id === resolved?.faceId);
  return resolved && person && face
    ? { name: person.name, faceData: face.imageData, bodyId: resolved.bodyId }
    : undefined;
}

/** One line for the summary of an episode: «G1: Sabaku no Maiku, corpo di Goku · G2: omino». */
export function pawnSummary(
  choices: PawnChoices,
  people: Person[],
  bodies: { id: string; name: string }[],
): string {
  return PLAYERS.map((player, index) => {
    const choice = resolveChoice(choices[player], people, bodies.map((body) => body.id));
    const person = choice && people.find((candidate) => candidate.id === choice.personId);
    const body = choice && bodies.find((candidate) => candidate.id === choice.bodyId);
    return `G${index + 1}: ${person && body ? `${person.name}, corpo di ${body.name}` : 'omino'}`;
  }).join(' · ');
}

/** The pawns of both players for a game; undefined when both keep the little figure. */
export function gamePawns(pawns: EpisodePawns | undefined, bodyIds: string[]): GamePawns | undefined {
  if (!pawns) {
    return undefined;
  }
  const looks: GamePawns = {};
  for (const player of PLAYERS) {
    const look = lookOf(pawns.choices[player], pawns.people, bodyIds);
    if (look) {
      looks[player] = look;
    }
  }
  return Object.keys(looks).length > 0 ? looks : undefined;
}

/** The choices with this player's changed; undefined puts back the little figure. */
export function withChoice(
  choices: PawnChoices,
  player: PlayerId,
  choice: PawnChoice | undefined,
): PawnChoices {
  const { [player]: _old, ...others } = choices;
  return choice ? { ...others, [player]: choice } : others;
}

/**
 * What an episode keeps (D-118): the choices and copies of the people they
 * use, or undefined when both players keep the little figure.
 */
export function episodePawns(choices: PawnChoices, people: Person[]): EpisodePawns | undefined {
  const used = new Set(PLAYERS.map((player) => choices[player]?.personId));
  const copies = people.filter((person) => used.has(person.id));
  const kept: PawnChoices = {};
  for (const player of PLAYERS) {
    const choice = choices[player];
    if (choice && copies.some((person) => person.id === choice.personId)) {
      kept[player] = choice;
    }
  }
  return Object.keys(kept).length > 0 ? { choices: kept, people: copies } : undefined;
}

/**
 * The people of the browser (spec 104, 2.6): those that come with the app
 * first, each replaced by its changed version when the browser has one,
 * then the ones made in the browser.
 */
export function mergePeople(included: Person[], saved: Person[]): Person[] {
  const savedById = new Map(saved.map((person) => [person.id, person]));
  const includedIds = new Set(included.map((person) => person.id));
  return [
    ...included.map((person) => savedById.get(person.id) ?? person),
    ...saved.filter((person) => !includedIds.has(person.id)),
  ];
}

/**
 * The people an episode can use: those saved in the browser, then the
 * episode's own copies of people the browser does not have. A person saved
 * in the browser wins over the episode's copy of the same person.
 */
export function availablePeople(library: Person[], copies: Person[]): Person[] {
  const known = new Set(library.map((person) => person.id));
  return [...library, ...copies.filter((person) => !known.has(person.id))];
}

// ---------------------------------------------------------------------------
// Shapes read back from the browser or from files
// ---------------------------------------------------------------------------

export function looksLikePerson(value: unknown): value is Person {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id !== '' &&
    typeof value.name === 'string' &&
    value.name.trim() !== '' &&
    Array.isArray(value.faces) &&
    value.faces.length > 0 &&
    value.faces.every(looksLikeFace)
  );
}

function looksLikeFace(value: unknown): value is PawnFace {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id !== '' &&
    isImageData(value.imageData)
  );
}

function looksLikeChoice(value: unknown): value is PawnChoice {
  return (
    isRecord(value) &&
    ['personId', 'faceId', 'bodyId'].every((key) => typeof value[key] === 'string')
  );
}

export function looksLikeEpisodePawns(value: unknown): value is EpisodePawns {
  return (
    isRecord(value) &&
    isRecord(value.choices) &&
    Object.entries(value.choices).every(
      ([player, choice]) => isPlayer(player) && looksLikeChoice(choice),
    ) &&
    Array.isArray(value.people) &&
    value.people.every(looksLikePerson)
  );
}

export function looksLikeGamePawns(value: unknown): value is GamePawns {
  return (
    isRecord(value) &&
    Object.entries(value).every(
      ([player, look]) =>
        isPlayer(player) &&
        isRecord(look) &&
        typeof look.name === 'string' &&
        typeof look.bodyId === 'string' &&
        isImageData(look.faceData),
    )
  );
}

// ---------------------------------------------------------------------------
// The file of a person (spec 104, 2.1)
// ---------------------------------------------------------------------------

/** Internal code, as for the other files of the app (D-020). */
const PERSON_FORMAT = 'arkanite-person';
export const PERSON_FORMAT_VERSION = 1;

/** A person file that cannot be loaded. The message is meant for the host. */
export class PersonFileError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'PersonFileError';
  }
}

export function serializePerson(person: Person): string {
  return JSON.stringify({ format: PERSON_FORMAT, version: PERSON_FORMAT_VERSION, person });
}

export function parsePerson(text: string): Person {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new PersonFileError('Il file è danneggiato: il contenuto non è leggibile.', {
      cause: error,
    });
  }
  if (!isRecord(data) || data.format !== PERSON_FORMAT) {
    throw new PersonFileError('Il file non è una persona delle pedine.');
  }
  if (
    typeof data.version !== 'number' ||
    !Number.isInteger(data.version) ||
    data.version < 1 ||
    data.version > PERSON_FORMAT_VERSION
  ) {
    throw new PersonFileError(
      `Il file usa la versione ${String(data.version)} del formato, ` +
        `ma questa app sa leggere solo fino alla versione ${PERSON_FORMAT_VERSION}.`,
    );
  }
  if (!looksLikePerson(data.person)) {
    throw new PersonFileError('Il file è danneggiato: mancano il nome o le facce.');
  }
  return { ...data.person, name: data.person.name.trim() };
}

function isImageData(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('data:image/');
}

function isPlayer(value: string): value is PlayerId {
  return value === 'p1' || value === 'p2';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
