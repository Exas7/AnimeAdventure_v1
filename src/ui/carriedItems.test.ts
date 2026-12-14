import { describe, expect, it } from 'vitest';
import { visibleItems } from './carriedItems';

describe('items carried on the stream (spec 045, 2.3)', () => {
  it('shows them all when they fit', () => {
    expect(visibleItems(['senzu', 'senzu', 'flying-nimbus'], 3)).toEqual({
      shown: ['senzu', 'senzu', 'flying-nimbus'],
      more: 0,
    });
  });

  it('when they do not fit, the last place says how many more there are', () => {
    expect(visibleItems(['a', 'b', 'c', 'd', 'e'], 3)).toEqual({ shown: ['a', 'b'], more: 3 });
    expect(visibleItems(['a', 'b'], 1)).toEqual({ shown: [], more: 2 });
  });
});
