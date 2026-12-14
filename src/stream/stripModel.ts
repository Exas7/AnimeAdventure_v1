import type { PowerDefinition } from '../engine';
import type { StreamLayout } from '../sync/streamLayout';

/** The strip is measured in "em": the width of the map is always 78 of them, so strip and map grow together (spec 101, 2.4). */
export const STRIP_WIDTH = 78;

/** Height of the strip, in the same measure. */
export const STRIP_HEIGHT: Record<StreamLayout, number> = { full: 9.6, reduced: 3.7, mini: 3.2, none: 0 };

/** Width over height of the rectangle that holds the map and the strip under it. */
export function boxRatio(mapRatio: number, layout: StreamLayout): number {
  return 1 / (1 / mapRatio + STRIP_HEIGHT[layout] / STRIP_WIDTH);
}

/** How many items fit: fewer when a sixth character takes their room. */
export function itemPlaces(layout: Exclude<StreamLayout, 'none'>, teamSize: number): number {
  const places = { full: 5, reduced: 3, mini: 7 }[layout];
  return layout === 'mini' || teamSize <= 5 ? places : places - 1;
}

/** An automatic power in few words, for the audience: "+100 monete ogni 2 turni" (spec 101, 2.2). */
export function bonusText({ name, trigger, effect }: PowerDefinition): string {
  if (effect.type === 'reminder') {
    return effect.text;
  }
  if (effect.type !== 'addCoins' && effect.type !== 'extraActions') {
    return name;
  }
  const sign = effect.amount > 0 ? '+' : '';
  const what = `${sign}${effect.amount} ${effect.type === 'addCoins' ? 'monete' : 'azioni'}`;
  switch (trigger.type) {
    case 'gameStart':
      return `${what} a inizio partita`;
    case 'turnStart':
      return `${what} a ogni turno`;
    case 'turnEnd':
      return `${what} a fine turno`;
    case 'everyNTurns':
      return `${what} ogni ${trigger.n} turni`;
    case 'interaction':
      return `${what} a ogni interazione`;
    case 'manual':
      return name;
  }
}
