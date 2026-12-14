import { describe, expect, it } from 'vitest';
import { powerCatalog } from '../engine';
import { bonusText, boxRatio, itemPlaces } from './stripModel';

describe('the strip under the map (spec 101)', () => {
  it('the map alone keeps its own proportions, the strip makes the rectangle taller', () => {
    expect(boxRatio(4 / 3, 'none')).toBeCloseTo(4 / 3);
    const ratios = (['none', 'mini', 'reduced', 'full'] as const).map((layout) => boxRatio(4 / 3, layout));
    expect(ratios).toEqual([...ratios].sort((a, b) => b - a));
    // 780 wide: 585 of map and 96 of strip.
    expect(780 / boxRatio(4 / 3, 'full')).toBeCloseTo(585 + 96);
  });

  it('a sixth character takes the place of an item, where the team is shown', () => {
    expect([itemPlaces('full', 5), itemPlaces('full', 6)]).toEqual([5, 4]);
    expect([itemPlaces('mini', 5), itemPlaces('mini', 6)]).toEqual([7, 7]);
  });

  it('says what an automatic power gives and when (criterion 5)', () => {
    expect(bonusText(powerCatalog.coinsEveryNTurns(100, 2))).toBe('+100 monete ogni 2 turni');
    expect(bonusText(powerCatalog.coinsPerInteraction(250))).toBe('+250 monete a ogni interazione');
    expect(bonusText(powerCatalog.extraStartingCoins(1500))).toBe('+1500 monete a inizio partita');
    expect(bonusText(powerCatalog.reminder('Pesca una carta', { type: 'turnStart' }))).toBe('Pesca una carta');
  });
});
