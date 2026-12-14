import { describe, expect, it } from 'vitest';
import { isStreamCovered, withStream, type StreamWindows } from './streamSeen';

const none: StreamWindows = new Map();

describe('the stream covered by other windows (spec 103)', () => {
  it('is covered while its window cannot be seen, and no longer when it closes', () => {
    expect(isStreamCovered(none)).toBe(false);
    const open = withStream(none, 'a', 'visible');
    expect(isStreamCovered(open)).toBe(false);
    const covered = withStream(open, 'a', 'hidden');
    expect(isStreamCovered(covered)).toBe(true);
    expect(isStreamCovered(withStream(covered, 'a', 'visible'))).toBe(false);
    expect(isStreamCovered(withStream(covered, 'a', 'closed'))).toBe(false);
  });

  it('one window in view is enough', () => {
    const two = withStream(withStream(none, 'a', 'hidden'), 'b', 'visible');
    expect(isStreamCovered(two)).toBe(false);
    expect(isStreamCovered(withStream(two, 'b', 'closed'))).toBe(true);
  });
});
