import { afterEach, describe, expect, it } from 'vitest';
import { act, createGame, testSetup } from '../engine';
import { beforeLastAction, gameToRescue, keepForRescue } from './rescue';

describe('the game after an unexpected error (spec 097, 2.2 and criterion 2)', () => {
  afterEach(() => keepForRescue(null));

  it('offers the game as it was, last action included, and nothing once it is closed', () => {
    const game = act(createGame(testSetup()), { type: 'setCoins', player: 'p1', coins: 500 });
    keepForRescue(game);
    expect(gameToRescue()).toBe(game);
    keepForRescue(null);
    expect(gameToRescue()).toBeNull();
  });

  it('goes back one action at a time, down to the start of the game', () => {
    const start = createGame(testSetup());
    const game = act(start, { type: 'setCoins', player: 'p1', coins: 500 });
    expect(beforeLastAction(game)).toEqual(start);
    expect(beforeLastAction(start)).toBeNull();
  });
});
