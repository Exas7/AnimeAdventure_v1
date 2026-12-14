import { BORDER_ART } from './borderArt';
import { DragonBall } from './DragonBall';
import styles from './ScreenBorder.module.css';
import { useTheme } from './ThemeProvider';
import { activeBorder } from './themes';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

/** Where the seven balls go, clockwise from the bottom left: the four-star ball is on top (spec 100, 2.2). */
const BALLS = [
  { stars: 1, place: 'bottomLeft' },
  { stars: 2, place: 'middleLeft' },
  { stars: 3, place: 'topLeft' },
  { stars: 4, place: 'topMiddle' },
  { stars: 5, place: 'topRight' },
  { stars: 6, place: 'middleRight' },
  { stars: 7, place: 'bottomRight' },
] as const;

/**
 * The border around the start page, never on the stream (spec 100, D-115):
 * a fret in the colours of the theme along the four sides, and the motif of
 * the theme, or the chosen one, in the corners; nothing with «Nessun bordo».
 * It never takes a click.
 */
export function ScreenBorder() {
  const { choice } = useTheme();
  const border = activeBorder(choice);
  if (border === 'none') {
    return null;
  }
  const art = BORDER_ART[border];
  return (
    <div className={`${styles.border} ${styles[choice.borderSize]}`} aria-hidden="true">
      <div className={styles.band} />
      {SIDES.map((side) => (
        <i key={side} className={`${styles.fret} ${styles[side]}`} />
      ))}
      {art.kind === 'corners' ? (
        <>
          <img className={`${styles.corner} ${styles.cornerTopLeft}`} src={art.top} alt="" />
          <img className={`${styles.corner} ${styles.cornerTopRight}`} src={art.top} alt="" />
          <img className={`${styles.corner} ${styles.cornerBottomLeft}`} src={art.bottom} alt="" />
          <img className={`${styles.corner} ${styles.cornerBottomRight}`} src={art.bottom} alt="" />
        </>
      ) : (
        BALLS.map(({ stars, place }) => (
          <div key={stars} className={`${styles.ball} ${styles[place]}`}>
            <img src={art.ring} alt="" />
            <DragonBall stars={stars} />
          </div>
        ))
      )}
    </div>
  );
}
