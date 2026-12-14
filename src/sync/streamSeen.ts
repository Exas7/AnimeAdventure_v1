/**
 * Whether a stream window can be seen on the screen. Chrome stops drawing a
 * window fully covered by others or minimized, and OBS keeps its last picture
 * (spec 103).
 */
export type Seen = 'visible' | 'hidden' | 'closed';

export const SEEN: readonly Seen[] = ['visible', 'hidden', 'closed'];

/** The stream windows open now, by their id. */
export type StreamWindows = ReadonlyMap<string, 'visible' | 'hidden'>;

/** The windows after one of them told how it is. */
export function withStream(windows: StreamWindows, id: string, seen: Seen): StreamWindows {
  const next = new Map(windows);
  if (seen === 'closed') {
    next.delete(id);
  } else {
    next.set(id, seen);
  }
  return next;
}

/** A stream is open and none of its windows can be seen. */
export function isStreamCovered(windows: StreamWindows): boolean {
  return windows.size > 0 && [...windows.values()].every((seen) => seen === 'hidden');
}
