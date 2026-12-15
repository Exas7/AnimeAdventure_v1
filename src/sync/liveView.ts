import {
  currentState,
  type Character,
  type Game,
  type GameMap,
  type GameState,
  type ItemDefinition,
  type PawnLook,
  type PlayerId,
} from '../engine';

import type { StreamLayout } from './streamLayout';

/** Screen shown in the foreground on both windows. */
export type Overlay =
  // `line`: the line shown in the balloon (D-031); `answer`: the quiz
  // answer the host clicked, if any (spec 026, 2.5).
  | { kind: 'challenge'; nodeId: string; line: number; answer?: number }
  | { kind: 'showdown' }
  | { kind: 'shop'; nodeId: string };

/** Everything the stream window needs to draw, sent by the director window (D-010). */
export interface LiveView {
  map: GameMap;
  catalog: Character[];
  items: ItemDefinition[];
  state: GameState;
  overlay: Overlay | null;
  layout: StreamLayout;
  /** Cells where a travel item can take the pawn, while the host chooses (spec 047). */
  highlight?: string[] | null;
  /** Players with a pawn with a face (spec 104); missing for the little figures. */
  pawns?: Partial<Record<PlayerId, PawnLook>>;
}

export function buildLiveView(
  game: Game,
  overlay: Overlay | null,
  layout: StreamLayout,
  highlight: string[] | null = null,
): LiveView {
  return {
    map: game.map,
    catalog: game.catalog,
    items: game.items,
    state: currentState(game),
    overlay,
    layout,
    highlight,
    ...(game.pawns ? { pawns: game.pawns } : {}),
  };
}
