import { looksLikeGamePawns } from '../pawns/pawns';
import type { BattleView } from '../battle/playback';
import { looksLikeStarterChoiceView, type StarterChoiceView } from '../starters/starterChoice';
import type { LiveView } from './liveView';
import { parseStreamLayout } from './streamLayout';
import { SEEN, type Seen } from './streamSeen';

export const SYNC_CHANNEL_NAME = 'arkanite-sync';

const APP = 'arkanite';

export type SyncMessage =
  // The stream asks for the current view, e.g. right after opening.
  | { app: typeof APP; type: 'requestView' }
  // The director sends what to show; null when no game is in progress.
  | { app: typeof APP; type: 'view'; view: LiveView | null }
  // The starter choice scene (spec 025, 2.4): shown instead of the game while open.
  | { app: typeof APP; type: 'starterChoice'; choice: StarterChoiceView }
  // The simulated fight (spec 035, D-055): shown instead of the game while
  // the test page has one open; null when it closes.
  | { app: typeof APP; type: 'battle'; battle: BattleView | null }
  // The director, just opened, asks the streams whether they can be seen (spec 103).
  | { app: typeof APP; type: 'requestSeen' }
  // A stream window tells whether it can be seen: covered, OBS shows a still picture.
  | { app: typeof APP; type: 'streamSeen'; stream: string; seen: Seen };

export function requestViewMessage(): SyncMessage {
  return { app: APP, type: 'requestView' };
}

export function viewMessage(view: LiveView | null): SyncMessage {
  return { app: APP, type: 'view', view };
}

export function starterChoiceMessage(choice: StarterChoiceView): SyncMessage {
  return { app: APP, type: 'starterChoice', choice };
}

export function battleMessage(battle: BattleView | null): SyncMessage {
  return { app: APP, type: 'battle', battle };
}

export function requestSeenMessage(): SyncMessage {
  return { app: APP, type: 'requestSeen' };
}

export function streamSeenMessage(stream: string, seen: Seen): SyncMessage {
  return { app: APP, type: 'streamSeen', stream, seen };
}

/** Accepts only well-formed messages of this app; anything else gives null and is ignored. */
export function parseSyncMessage(data: unknown): SyncMessage | null {
  if (!isRecord(data) || data.app !== APP) {
    return null;
  }
  if (data.type === 'requestView') {
    return requestViewMessage();
  }
  if (data.type === 'view' && data.view === null) {
    return viewMessage(null);
  }
  if (data.type === 'view' && looksLikeLiveView(data.view)) {
    // A director opened before an update sends a layout this stream does not know: the game is shown all the same.
    return viewMessage({ ...data.view, layout: parseStreamLayout(data.view.layout) });
  }
  if (data.type === 'starterChoice' && looksLikeStarterChoiceView(data.choice)) {
    return starterChoiceMessage(data.choice);
  }
  if (data.type === 'battle' && (data.battle === null || looksLikeBattleView(data.battle))) {
    return battleMessage(data.battle);
  }
  if (data.type === 'requestSeen') {
    return requestSeenMessage();
  }
  if (data.type === 'streamSeen' && typeof data.stream === 'string') {
    const seen = SEEN.find((known) => known === data.seen);
    return seen ? streamSeenMessage(data.stream, seen) : null;
  }
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** All but the layout, which has its own check. */
function looksLikeLiveView(value: unknown): value is Omit<LiveView, 'layout'> & { layout?: unknown } {
  if (!isRecord(value)) {
    return false;
  }
  const { map, catalog, state, pawns } = value;
  return (
    (pawns === undefined || looksLikeGamePawns(pawns)) &&
    isRecord(map) &&
    Array.isArray(map.nodes) &&
    Array.isArray(map.edges) &&
    Array.isArray(catalog) &&
    isRecord(state) &&
    isRecord(state.players)
  );
}

function looksLikeBattleView(value: unknown): value is BattleView {
  if (!isRecord(value) || !isRecord(value.record)) {
    return false;
  }
  const { record, shown, speed, switchRecharge } = value;
  const { teams } = record;
  return (
    isRecord(teams) &&
    Array.isArray(teams.a) &&
    Array.isArray(teams.b) &&
    Array.isArray(record.steps) &&
    isRecord(record.start) &&
    typeof shown === 'number' &&
    typeof speed === 'number' &&
    typeof switchRecharge === 'number'
  );
}
