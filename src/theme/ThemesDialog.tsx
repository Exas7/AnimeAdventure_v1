import { Dialog } from '../ui/Dialog';
import { BORDER_ART } from './borderArt';
import { DragonBall } from './DragonBall';
import { Frame, FrameTitle } from './Frame';
import { ThemeSymbol } from './ThemeSymbol';
import { useTheme } from './ThemeProvider';
import { BORDER_SIZES, BORDERS, FRAMES, SYMBOLS, THEMES, themeById, type BorderId } from './themes';
import styles from './ThemesDialog.module.css';

/**
 * «Temi» (spec 050, 2.5): the five themes as cards, each in its colours, with
 * its frame and symbol (or the ones chosen below). A click applies the theme
 * at once, to the director and the stream. Under the cards, the frame, the
 * symbol (spec 060, 2.1; D-089) and the screen border (spec 100, 2.4; D-115).
 */
export function ThemesDialog({ onClose }: { onClose(): void }) {
  const { choice, choose } = useTheme();
  return (
    <Dialog title="Temi" onClose={onClose}>
      <p className={styles.note}>
        Un clic su un tema lo applica subito, anche allo stream. Sotto i temi si cambiano cornice e
        simbolo delle finestre, e il bordo dello schermo.
      </p>
      <div className={styles.cards}>
        {THEMES.map((theme) => {
          const current = theme.id === choice.theme;
          return (
            <div
              key={theme.id}
              className={current ? `${styles.card} ${styles.current}` : styles.card}
              data-theme={theme.id}
              onClick={() => choose({ theme: theme.id })}
            >
              <Frame
                frame={choice.frame ?? theme.frame}
                symbol={choice.symbol ?? theme.symbol}
                contentClassName={styles.preview}
              >
                <FrameTitle className={styles.name}>
                  {theme.number} · {theme.name}
                </FrameTitle>
                <p className={styles.description}>{theme.description}</p>
                <div className={styles.swatches} aria-hidden="true">
                  <i style={{ background: 'var(--bg)' }} />
                  <i style={{ background: 'var(--panel)' }} />
                  <i style={{ background: 'var(--accent)' }} />
                  <i style={{ background: 'var(--accent-2)' }} />
                  <i style={{ background: 'var(--frame-mid)' }} />
                </div>
                <button
                  className={current ? styles.inUse : styles.choose}
                  aria-pressed={current}
                  onClick={(event) => {
                    event.stopPropagation();
                    choose({ theme: theme.id });
                  }}
                >
                  {current ? 'In uso' : 'Usa questo tema'}
                </button>
              </Frame>
            </div>
          );
        })}
      </div>
      <FrameAndSymbol />
      <ScreenBorderChoice />
    </Dialog>
  );
}

/** «Cornice e simbolo» (spec 050, 2.6; spec 060, 2.1): a frame or a symbol chosen here holds in every theme. */
function FrameAndSymbol() {
  const { choice, choose } = useTheme();
  const theme = themeById(choice.theme);
  const themeFrame = FRAMES.find((frame) => frame.id === theme.frame);
  const option = (chosen: boolean) => (chosen ? `${styles.option} ${styles.chosen}` : styles.option);
  return (
    <section className={styles.look}>
      <h3 className={styles.heading}>Cornice e simbolo</h3>
      <p className={styles.text}>
        Cornice e simbolo delle finestre. Scelti qui valgono per tutti i temi; «quella del tema» e
        «quello del tema» tornano a seguire ogni tema.
      </p>

      <h4 className={styles.label}>Cornice</h4>
      <div className={styles.options}>
        <button className={option(choice.frame === null)} aria-pressed={choice.frame === null} onClick={() => choose({ frame: null })}>
          Quella del tema ({themeFrame?.letter} · {themeFrame?.name})
        </button>
        {FRAMES.map((frame) => (
          <button
            key={frame.id}
            className={option(choice.frame === frame.id)}
            aria-pressed={choice.frame === frame.id}
            onClick={() => choose({ frame: frame.id })}
          >
            {frame.letter} · {frame.name}
          </button>
        ))}
      </div>

      <h4 className={styles.label}>Simbolo</h4>
      <div className={styles.options}>
        <button
          className={option(choice.symbol === null)}
          aria-pressed={choice.symbol === null}
          onClick={() => choose({ symbol: null })}
        >
          <ThemeSymbol place="swatch" symbol={theme.symbol} />
          Quello del tema
        </button>
        {SYMBOLS.map((symbol) => (
          <button
            key={symbol.id}
            className={option(choice.symbol === symbol.id)}
            aria-pressed={choice.symbol === symbol.id}
            title={symbol.meaning}
            onClick={() => choose({ symbol: symbol.id })}
          >
            <ThemeSymbol place="swatch" symbol={symbol.id} />
            {symbol.name}
          </button>
        ))}
      </div>
    </section>
  );
}

/** A small look at a border: a corner, or a ball with the dragon around it. The waves are known by their bottom corner. */
function BorderSwatch({ id }: { id: BorderId }) {
  const art = BORDER_ART[id];
  return (
    <span className={styles.motif} aria-hidden="true">
      {art.kind === 'balls' ? (
        <>
          <img className={styles.motifRing} src={art.ring} alt="" />
          <DragonBall stars={4} className={styles.motifBall} />
        </>
      ) : (
        <img className={id === 'waves' ? styles.motifBottom : styles.motifTop} src={id === 'waves' ? art.bottom : art.top} alt="" />
      )}
    </span>
  );
}

/** «Bordo dello schermo» (spec 100, 2.4): motif and size, chosen apart from the theme. */
function ScreenBorderChoice() {
  const { choice, choose } = useTheme();
  const theme = themeById(choice.theme);
  const option = (chosen: boolean) => (chosen ? `${styles.option} ${styles.chosen}` : styles.option);
  return (
    <section className={styles.look}>
      <h3 className={styles.heading}>Bordo dello schermo</h3>
      <p className={styles.text}>
        Sta intorno al menu iniziale, mai sullo stream. Scelto qui vale per tutti i temi; «quello
        del tema» torna a seguire ogni tema.
      </p>

      <h4 className={styles.label}>Motivo</h4>
      <div className={styles.options}>
        <button className={option(choice.border === null)} aria-pressed={choice.border === null} onClick={() => choose({ border: null })}>
          Quello del tema ({BORDERS.find((border) => border.id === theme.border)?.name})
        </button>
        {BORDERS.map((border) => (
          <button
            key={border.id}
            className={option(choice.border === border.id)}
            aria-pressed={choice.border === border.id}
            onClick={() => choose({ border: border.id })}
          >
            <BorderSwatch id={border.id} />
            {border.name}
          </button>
        ))}
        <button className={option(choice.border === 'none')} aria-pressed={choice.border === 'none'} onClick={() => choose({ border: 'none' })}>
          Nessun bordo
        </button>
      </div>

      <h4 className={styles.label}>Grandezza</h4>
      <div className={styles.options}>
        {BORDER_SIZES.map((size) => (
          <button
            key={size.id}
            className={option(choice.borderSize === size.id)}
            aria-pressed={choice.borderSize === size.id}
            disabled={choice.border === 'none'}
            onClick={() => choose({ borderSize: size.id })}
          >
            {size.name}
          </button>
        ))}
      </div>
    </section>
  );
}
