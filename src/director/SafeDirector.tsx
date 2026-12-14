import { useEffect, useState } from 'react';
import { describeError } from '../describeError';
import type { Game } from '../engine';
import { saveAutosave } from '../storage/autosave';
import { CrashGuard } from '../ui/CrashGuard';
import { DirectorApp } from './DirectorApp';
import { downloadGame } from './fileIO';
import { beforeLastAction, gameToRescue } from './rescue';
import styles from './Screens.module.css';

/**
 * The director, or the game of the phone, with a net under it (spec 097,
 * 2.2): an unexpected error shows a way back to the game, not a blank window.
 */
export function SafeDirector({ phone }: { phone?: boolean }) {
  // Each way out starts the director afresh, with the game to go on with.
  const [attempt, setAttempt] = useState<{ round: number; game: Game | null }>({ round: 0, game: null });
  const goOnWith = (game: Game | null) => setAttempt(({ round }) => ({ round: round + 1, game }));

  return (
    <CrashGuard resetKey={attempt.round} fallback={(error) => <RescueScreen error={error} onGoOn={goOnWith} />}>
      <DirectorApp key={attempt.round} phone={phone} resumeGame={attempt.game} />
    </CrashGuard>
  );
}

interface RescueScreenProps {
  error: unknown;
  /** The game to go on with; null for the start menu. */
  onGoOn(game: Game | null): void;
}

function RescueScreen({ error, onGoOn }: RescueScreenProps) {
  const [game] = useState(gameToRescue);
  const [saveError, setSaveError] = useState<string | null>(null);
  const earlier = game && beforeLastAction(game);

  // The automatic save waits a moment after each action, and the error may have come first.
  useEffect(() => {
    if (game) {
      saveAutosave(game).catch((cause: unknown) => setSaveError(describeError(cause)));
    }
  }, [game]);

  return (
    <div className={styles.screen} role="alert">
      <h1 className={styles.title}>Qualcosa è andato storto</h1>
      <p className={styles.note}>
        {game
          ? "L'app non è riuscita a mostrare questa schermata, ma la partita c'è ancora."
          : "L'app non è riuscita a mostrare questa schermata."}
      </p>
      <div className={styles.choices}>
        {game ? (
          <>
            <button className={styles.primary} onClick={() => onGoOn(game)}>
              Riprendi la partita
            </button>
            {earlier && (
              <button onClick={() => onGoOn(earlier)}>Annulla l'ultima azione e riprendi</button>
            )}
            <button onClick={() => downloadGame(game)}>Salva la partita su file</button>
          </>
        ) : (
          <button className={styles.primary} onClick={() => onGoOn(null)}>
            Torna al menu
          </button>
        )}
      </div>
      {earlier && (
        <p className={styles.note}>
          Se riprendendo torna questa schermata, annulla l'ultima azione: anche più volte, una alla volta.
        </p>
      )}
      {saveError && (
        <p className={styles.note}>Salvataggio automatico non riuscito ({saveError}): salva la partita su file.</p>
      )}
      <p className={styles.note}>Errore: {describeError(error)}</p>
    </div>
  );
}
