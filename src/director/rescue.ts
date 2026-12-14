import { canUndo, undo, type Game } from '../engine';

// The game in progress, kept outside React (spec 097, 2.2): when an error
// takes the director's screen down, its state goes with it, and the automatic
// save may still miss the last action.

let inProgress: Game | null = null;

/** At every change of the game; null when there is no game any more. */
export function keepForRescue(game: Game | null): void {
  inProgress = game;
}

/** The game to offer after an unexpected error, last action included. */
export function gameToRescue(): Game | null {
  return inProgress;
}

/** The same game without its last action, which may be what breaks the screen; null at the start of a game. */
export function beforeLastAction(game: Game): Game | null {
  return canUndo(game) ? undo(game) : null;
}
