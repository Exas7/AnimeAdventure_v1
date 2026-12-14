import { describe, expect, it } from 'vitest';
import { act, createGame, redo, testSetup, undoKeepingRedo, type Game, type GameAction } from '../engine';
import { answerLoses, doneInScene, sceneStart, type SceneStart } from './sceneDone';

const reward = (nodeId: string): GameAction => ({ type: 'completeMission', nodeId, player: 'p1' });
const accept = (nodeId: string): GameAction => ({ type: 'acceptMission', nodeId, player: 'p1' });

/** The scene of a cell opened now. */
const open = (game: Game, nodeId: string): SceneStart | null => sceneStart(null, nodeId, game.history.length);

describe('the answer that loses a quiz (D-090; spec 099, criterion 11)', () => {
  const fresh = { rewarded: false, alreadyLost: false };

  it('the first one, when wrong', () => {
    expect(answerLoses(2, undefined, 1, fresh)).toBe(true);
    expect(answerLoses(1, undefined, 1, fresh)).toBe(false);
    // Lost there before, and tried again with the power.
    expect(answerLoses(2, undefined, 1, { rewarded: false, alreadyLost: true })).toBe(true);
  });

  it('a right one corrected to wrong, once, and not after the reward', () => {
    expect(answerLoses(2, 1, 1, fresh)).toBe(true);
    expect(answerLoses(0, 2, 1, { rewarded: false, alreadyLost: true })).toBe(false);
    expect(answerLoses(2, 1, 1, { rewarded: false, alreadyLost: true })).toBe(false);
    expect(answerLoses(2, 1, 1, { rewarded: true, alreadyLost: false })).toBe(false);
    expect(answerLoses(1, 2, 1, fresh)).toBe(false);
  });
});

describe('what was already done in the scene (spec 097, 2.3 and criterion 3)', () => {
  it('the reward counts once given in this scene, for that cell only', () => {
    let game = createGame(testSetup());
    const start = open(game, 'c2');
    expect(doneInScene(game.history, start, 'completeMission')).toBe(false);
    game = act(game, reward('c1'));
    expect(doneInScene(game.history, start, 'completeMission')).toBe(false);
    game = act(game, reward('c2'));
    expect(doneInScene(game.history, start, 'completeMission')).toBe(true);
    expect(doneInScene(game.history, start, 'acceptMission')).toBe(false);
  });

  it('accepting the mission counts on its own', () => {
    const before = createGame(testSetup());
    const start = open(before, 'c2');
    const game = act(before, accept('c2'));
    expect(doneInScene(game.history, start, 'acceptMission')).toBe(true);
    expect(doneInScene(game.history, start, 'completeMission')).toBe(false);
  });

  it('"Annulla" gives the button back, "Ripeti" takes it again', () => {
    const before = createGame(testSetup());
    const start = open(before, 'c2');
    const timeline = undoKeepingRedo({ game: act(before, reward('c2')), redo: [] });
    expect(doneInScene(timeline.game.history, start, 'completeMission')).toBe(false);
    expect(doneInScene(redo(timeline).game.history, start, 'completeMission')).toBe(true);
  });

  it('the scene opened again starts over: the host can give the reward once more', () => {
    const game = act(createGame(testSetup()), reward('c2'));
    expect(doneInScene(game.history, open(game, 'c2'), 'completeMission')).toBe(false);
  });

  it('the start stays while the same cell is on screen, and goes back with "Annulla"', () => {
    const start = sceneStart(null, 'c2', 5);
    expect(sceneStart(start, 'c2', 9)).toBe(start);
    expect(sceneStart(start, 'c2', 3)).toEqual({ nodeId: 'c2', actions: 3 });
    expect(sceneStart(start, 'c1', 9)).toEqual({ nodeId: 'c1', actions: 9 });
    expect(sceneStart(start, null, 9)).toBeNull();
    expect(doneInScene([], null, 'completeMission')).toBe(false);
  });
});
