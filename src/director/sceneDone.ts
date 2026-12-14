import type { GameAction, HistoryEntry } from '../engine';

// What was already done in the scene of a challenge (spec 097, 2.3): the
// buttons that give the reward or accept the mission work once per scene, so
// a double click does not count twice.

/** A character's scene on screen, and how many actions the game had when it opened. */
export interface SceneStart {
  nodeId: string;
  actions: number;
}

/**
 * Keeps the start of the scene while the same cell stays on screen; null
 * with no scene. "Annulla" past the start brings it back with the game.
 */
export function sceneStart(
  previous: SceneStart | null,
  nodeId: string | null,
  actions: number,
): SceneStart | null {
  if (nodeId === null) {
    return null;
  }
  if (previous?.nodeId !== nodeId) {
    return { nodeId, actions };
  }
  return actions < previous.actions ? { nodeId, actions } : previous;
}

/**
 * Was the reward given, or the mission accepted, since the scene opened?
 * Read from the history: it counts wherever it was pressed ("Simula", the
 * player's panel), and "Annulla" takes it back.
 */
export function doneInScene(
  history: readonly HistoryEntry[],
  start: SceneStart | null,
  type: Extract<GameAction['type'], 'completeMission' | 'acceptMission'>,
): boolean {
  return (
    start !== null &&
    history.slice(start.actions).some(({ action }) => action.type === type && action.nodeId === start.nodeId)
  );
}
