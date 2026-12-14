import cloudGoldBottom from './borders/cloud-gold-bottom.svg';
import cloudGoldTop from './borders/cloud-gold-top.svg';
import cloudWhiteBottom from './borders/cloud-white-bottom.svg';
import cloudWhiteTop from './borders/cloud-white-top.svg';
import dragonRing from './borders/dragon-ring.svg';
import wavesBottom from './borders/waves-bottom.svg';
import type { BorderId } from './themes';

/** The pictures of a border, drawn by scripts/draw-borders.mjs (spec 100, D-115). */
type BorderArt =
  /** One for the top left corner and one for the bottom left: the right side is their mirror. */
  | { kind: 'corners'; top: string; bottom: string }
  /** The turn of the dragon around each of the seven balls. */
  | { kind: 'balls'; ring: string };

export const BORDER_ART: Record<BorderId, BorderArt> = {
  cloudGold: { kind: 'corners', top: cloudGoldTop, bottom: cloudGoldBottom },
  cloudWhite: { kind: 'corners', top: cloudWhiteTop, bottom: cloudWhiteBottom },
  shenron: { kind: 'balls', ring: dragonRing },
  waves: { kind: 'corners', top: cloudWhiteTop, bottom: wavesBottom },
};
