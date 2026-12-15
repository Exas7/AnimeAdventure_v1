import type { Character, GameMap } from '../engine';
import { keepersUsedIn } from '../catalog/specialKeepers';
import { WHERE_TO_IMPORT_CATALOG } from '../director/startMenu';
import { episodePawns, type PawnChoices, type Person } from '../pawns/pawns';
import { areEmpty, type StarterProposals } from '../starters/proposals';
import type { Episode } from './episodeFile';
import type { Content } from './fill';

// The guided creation of an episode (spec 028, 3.3): the state of the
// libraries before starting, and the episode the steps put together.

/** What the steps hold now; the map and the content are null until they are chosen. */
export interface WizardSteps {
  name: string;
  mapId: string;
  map: GameMap | null;
  content: Content | null;
  starters: StarterProposals;
  pawns: PawnChoices;
}

/** The steps as they were when the episode went into the library, and its code there. */
export interface SavedSteps {
  id: string;
  steps: WizardSteps;
}

/** Nothing changed since the episode was saved (spec 097, 2.8): every step makes new values when it changes one. */
export function isSavedAs(saved: SavedSteps | null, now: WizardSteps): boolean {
  return (
    saved !== null &&
    saved.steps.name === now.name &&
    saved.steps.mapId === now.mapId &&
    saved.steps.map === now.map &&
    saved.steps.content === now.content &&
    saved.steps.starters === now.starters &&
    saved.steps.pawns === now.pawns
  );
}

/**
 * The content after a special shopkeeper was changed in the library while
 * the episode is being made (spec 099, 2.4): the new version keeps the shop,
 * or nobody once deleted. The same content when that one kept no shop.
 */
export function withKeeperChanged(content: Content, oldId: string, newId: string | null): Content {
  if (!Object.values(content).some((cell) => cell.characterId === oldId)) {
    return content;
  }
  return Object.fromEntries(
    Object.entries(content).map(([nodeId, cell]) => {
      if (cell.characterId !== oldId) {
        return [nodeId, cell];
      }
      const { characterId: _old, ...rest } = cell;
      return [nodeId, newId === null ? rest : { ...rest, characterId: newId }];
    }),
  );
}

export type LibraryId = 'characters' | 'powers' | 'keepers' | 'missions' | 'questions';

/** One line of "Prima di cominciare": ready, or what is missing and what it means. */
export interface LibraryCheck {
  id: LibraryId;
  label: string;
  ready: boolean;
  text: string;
}

export interface LibraryCounts {
  characters: Character[];
  powers: number;
  specialKeepers: number;
  missions: number;
  questions: number;
}

/** The libraries every episode uses, with a green tick or a warning (spec 028, 3.3, step 1). */
export function libraryStatus(counts: LibraryCounts): LibraryCheck[] {
  const { characters } = counts;
  const keepers = characters.filter((character) => character.shopkeeper).length;
  const villains = characters.filter((character) => character.villain).length;
  const characterText =
    characters.length === 0
      ? `Nessuna lista: importala ${WHERE_TO_IMPORT_CATALOG}.`
      : villains === 0
        ? `${characters.length} personaggi, ma nessun cattivo: reimporta docs/personaggi-bt3.csv, che ha la colonna «cattivo».`
        : `${characters.length} personaggi: ${keepers} negozianti, ${villains} cattivi.`;
  const shopkeeperCount = keepers + counts.specialKeepers;
  return [
    {
      id: 'characters',
      label: 'Lista dei personaggi',
      ready: characters.length > 0 && villains > 0,
      text: characterText,
    },
    {
      id: 'powers',
      label: 'Poteri',
      ready: counts.powers > 0,
      text:
        counts.powers > 0
          ? `${counts.powers} poteri da dare agli starter.`
          : 'Nessun potere: se ne aggiungono al passo «Starter».',
    },
    {
      id: 'keepers',
      label: 'Negozianti',
      ready: shopkeeperCount > 0,
      text:
        shopkeeperCount > 0
          ? `${keepers} nella lista, ${counts.specialKeepers} speciali.`
          : 'Nessun negoziante: i negozi restano senza. Se ne aggiungono al passo «Negozi».',
    },
    {
      id: 'missions',
      label: 'Missioni',
      ready: counts.missions > 0,
      text:
        counts.missions > 0
          ? `${counts.missions} missioni nel catalogo.`
          : 'Catalogo vuoto: «Randomizza» metterà solo personaggi e battute, senza missioni. Importa docs/missioni-bt3.csv.',
    },
    {
      id: 'questions',
      label: 'Domande del quiz',
      ready: counts.questions > 0,
      text:
        counts.questions > 0
          ? `${counts.questions} domande.`
          : 'Nessuna domanda: le missioni quiz non usciranno. Importa docs/domande.csv.',
    },
  ];
}

/** What the steps have put together, before saving. */
export interface EpisodeDraft {
  name: string;
  map: GameMap;
  content: Content;
  starters: StarterProposals;
  pawns?: PawnChoices;
}

/**
 * The episode the guided creation saves: map, name, the proposed starters
 * (left out if none was set) and the content of "Randomizza", with copies of
 * the special shopkeepers it uses (D-035) and of the people of its pawns (D-118).
 */
export function newEpisode(draft: EpisodeDraft, specialKeepers: Character[], people: Person[] = []): Episode {
  const keepers = keepersUsedIn(draft.content, specialKeepers);
  const pawns = episodePawns(draft.pawns ?? {}, people);
  return {
    name: draft.name.trim() || 'Puntata senza nome',
    map: draft.map,
    content: draft.content,
    ...(keepers.length > 0 ? { keepers } : {}),
    ...(areEmpty(draft.starters) ? {} : { starters: draft.starters }),
    ...(pawns ? { pawns } : {}),
  };
}
