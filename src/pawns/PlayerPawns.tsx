import type { CSSProperties } from 'react';
import type { PlayerId } from '../engine';
import { PAWN_BODY_PATH, PAWN_HEAD_RADIUS, PAWN_HEAD_Y, RING_GAP } from '../ui/boardModel';
import { pawnBodyImage } from '../ui/pawnImages';
import { FacePawn } from './FacePawn';
import { facePawnShape, PAWN_BODIES, PAWN_BODY_IDS } from './figure';
import { resolveChoice, withChoice, type PawnChoice, type PawnChoices, type Person } from './pawns';
import styles from './Pawns.module.css';

interface PlayerPawnsProps {
  people: Person[];
  choices: PawnChoices;
  onChange(choices: PawnChoices): void;
  onAddPerson(): void;
  onEditPerson(person: Person): void;
}

const PLAYERS: { id: PlayerId; label: string; color: string }[] = [
  { id: 'p1', label: 'Giocatore 1', color: 'var(--p1)' },
  { id: 'p2', label: 'Giocatore 2', color: 'var(--p2)' },
];

/**
 * The pawns of both players (spec 104, 2.2): for each one a band of their
 * colour with the pawn as it is, and three rows of pictures to click.
 */
export function PlayerPawns(props: PlayerPawnsProps) {
  return (
    <div className={styles.players}>
      {PLAYERS.map((player) => (
        <PlayerPawn
          key={player.id}
          {...props}
          label={player.label}
          color={player.color}
          choice={resolveChoice(props.choices[player.id], props.people, PAWN_BODY_IDS)}
          onPick={(choice) => props.onChange(withChoice(props.choices, player.id, choice))}
        />
      ))}
    </div>
  );
}

interface PlayerPawnProps extends PlayerPawnsProps {
  label: string;
  color: string;
  choice: PawnChoice | undefined;
  onPick(choice: PawnChoice | undefined): void;
}

function PlayerPawn({ people, choice, label, color, onPick, onAddPerson, onEditPerson }: PlayerPawnProps) {
  const person = choice && people.find((candidate) => candidate.id === choice.personId);
  const face = person?.faces.find((candidate) => candidate.id === choice?.faceId);
  return (
    <section className={styles.player} style={{ '--player': color } as CSSProperties}>
      <PawnPreview faceData={face?.imageData} bodyId={choice?.bodyId} />
      <div className={styles.controls}>
        <div className={styles.chips}>
          <h3 className={styles.playerName}>{label}</h3>
          <button
            type="button"
            className={choice ? styles.chip : `${styles.chip} ${styles.chosen}`}
            onClick={() => onPick(undefined)}
            aria-pressed={!choice}
          >
            <span className={styles.figureAvatar}>G</span>
            Omino
          </button>
          {people.map((candidate) => {
            const chosen = candidate.id === person?.id;
            return (
              <span key={candidate.id} className={styles.chipGroup}>
                <button
                  type="button"
                  className={chosen ? `${styles.chip} ${styles.chosen}` : styles.chip}
                  aria-pressed={chosen}
                  onClick={() =>
                    !chosen &&
                    onPick({
                      personId: candidate.id,
                      faceId: candidate.faces[0]?.id ?? '',
                      bodyId: choice?.bodyId ?? PAWN_BODY_IDS[0] ?? '',
                    })
                  }
                >
                  <span className={styles.avatar}>
                    {candidate.faces[0] && <img src={candidate.faces[0].imageData} alt="" />}
                  </span>
                  {candidate.name}
                </button>
                {chosen && (
                  <button
                    type="button"
                    className={styles.edit}
                    onClick={() => onEditPerson(candidate)}
                    aria-label={`Modifica ${candidate.name}`}
                    title={`Modifica ${candidate.name}`}
                  >
                    ✎
                  </button>
                )}
              </span>
            );
          })}
          <button type="button" className={styles.add} onClick={onAddPerson} aria-label="Nuova persona" title="Nuova persona">
            +
          </button>
        </div>

        {person && choice && (
          <>
            <span className={styles.label}>Faccia</span>
            <div className={styles.tiles}>
              {person.faces.map((candidate, index) => (
                <button
                  key={candidate.id}
                  type="button"
                  className={candidate.id === choice.faceId ? `${styles.tile} ${styles.chosen}` : styles.tile}
                  aria-pressed={candidate.id === choice.faceId}
                  aria-label={`Faccia ${index + 1}`}
                  onClick={() => onPick({ ...choice, faceId: candidate.id })}
                >
                  <img className={styles.faceTile} src={candidate.imageData} alt="" />
                </button>
              ))}
            </div>
            <span className={styles.label}>Corpo</span>
            <div className={styles.tiles}>
              {PAWN_BODIES.map((body) => (
                <button
                  key={body.id}
                  type="button"
                  className={body.id === choice.bodyId ? `${styles.tile} ${styles.chosen}` : styles.tile}
                  aria-pressed={body.id === choice.bodyId}
                  onClick={() => onPick({ ...choice, bodyId: body.id })}
                >
                  <img className={styles.bodyTile} src={pawnBodyImage(body.id)} alt="" />
                  <span className={styles.tileName}>{body.name}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/** The pawn standing on a cell with the ring of the player, as on the board (spec 104, 2.4). */
function PawnPreview({ faceData, bodyId }: { faceData?: string; bodyId?: string }) {
  const cell = 34;
  const shape = facePawnShape();
  // Feet on the upper part of the cell, as on the board's large cells.
  const feet = -cell * 0.55;
  const top = feet - shape.height - 6;
  return (
    <svg className={styles.preview} viewBox={`-80 ${top} 160 ${cell + 14 - top}`} aria-hidden="true">
      <circle className={styles.previewCell} r={cell} />
      <circle className={styles.ringEdge} r={cell + RING_GAP} />
      <circle className={styles.ring} r={cell + RING_GAP} />
      <g transform={`translate(0 ${feet})`}>
        {faceData && bodyId ? (
          <FacePawn faceData={faceData} bodyId={bodyId} />
        ) : (
          <g className={styles.figure}>
            <path d={PAWN_BODY_PATH} />
            <circle cy={-PAWN_HEAD_Y} r={PAWN_HEAD_RADIUS} />
          </g>
        )}
      </g>
    </svg>
  );
}
