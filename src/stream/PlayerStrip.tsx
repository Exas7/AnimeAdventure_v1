import {
  activeMissionParts,
  PLAYER_IDS,
  TEAM_SIZE,
  type Character,
  type GameState,
  type ItemDefinition,
  type PlayerId,
} from '../engine';
import type { StreamLayout } from '../sync/streamLayout';
import { visibleItems } from '../ui/carriedItems';
import { ownImage } from '../ui/characterImages';
import { Coin } from '../ui/Coin';
import { itemImage } from '../ui/itemImages';
import { Placeholder } from '../ui/Placeholder';
import { bonusText, itemPlaces, STRIP_HEIGHT } from './stripModel';
import styles from './PlayerStrip.module.css';

interface PlayerStripProps {
  kind: Exclude<StreamLayout, 'none'>;
  state: GameState;
  catalog: Character[];
  items: ItemDefinition[];
}

/** Under the map, always in sight: coins and items of the two players, and more in the bigger sizes (spec 101). */
export function PlayerStrip(props: PlayerStripProps) {
  return (
    <div className={`${styles.strip} ${styles[props.kind]}`} style={{ height: `${STRIP_HEIGHT[props.kind]}em` }}>
      {PLAYER_IDS.map((playerId) => (
        <PlayerPart key={playerId} playerId={playerId} {...props} />
      ))}
    </div>
  );
}

function PlayerPart({ playerId, kind, state, catalog, items }: PlayerStripProps & { playerId: PlayerId }) {
  const player = state.players[playerId];
  const isCurrent = state.currentPlayer === playerId;
  const manual = player.powers.filter((power) => power.usesLeft !== null);
  const className = `${styles.part} ${styles[playerId]} ${isCurrent ? styles.current : ''}`;

  const name = <span className={styles.name}>{player.name}</span>;
  const coins = (
    <span className={styles.coins}>
      <Coin />
      {player.coins}
    </span>
  );
  const team = <Team team={player.team} starterId={player.starterId} catalog={catalog} />;
  const carried = <Items itemIds={player.inventory} places={itemPlaces(kind, player.team.length)} items={items} />;

  if (kind === 'mini') {
    return (
      <section className={className}>
        {name}
        {coins}
        {carried}
      </section>
    );
  }

  if (kind === 'reduced') {
    const uses = manual.reduce((total, power) => total + (power.usesLeft ?? 0), 0);
    return (
      <section className={className}>
        {name}
        {coins}
        {team}
        {carried}
        {manual.length > 0 && (
          <span className={styles.uses} title="Usi dei poteri rimasti">
            ⚡{uses}
          </span>
        )}
      </section>
    );
  }

  const automatic = player.powers.filter((power) => power.usesLeft === null);
  // What to do, without who gave it: there is little room.
  const missions = (state.activeMissions ?? [])
    .filter((active) => active.player === playerId)
    .map((active) => activeMissionParts(active, state, catalog).task);
  return (
    <section className={className}>
      <div className={styles.row}>
        {name}
        {isCurrent && (
          <span className={styles.turn}>
            azioni {state.actions.used}/{state.actions.available}
          </span>
        )}
        {player.turnsToSkip > 0 && (
          <span className={styles.skip}>
            salta {player.turnsToSkip} {player.turnsToSkip === 1 ? 'turno' : 'turni'}
          </span>
        )}
        {coins}
      </div>
      <div className={styles.row}>
        {team}
        {carried}
      </div>
      <div className={styles.row}>
        {manual.map((power) => (
          <span key={power.id} className={`${styles.chip} ${styles.power} ${power.usesLeft ? '' : styles.spent}`}>
            <span className={styles.text}>{power.definition.name}</span>
            <span className={styles.dots}>{power.usesLeft ? '●'.repeat(power.usesLeft) : '–'}</span>
          </span>
        ))}
        {automatic.map((power) => (
          <span key={power.id} className={`${styles.chip} ${styles.bonus}`}>
            <span className={styles.text}>{bonusText(power.definition)}</span>
          </span>
        ))}
        {missions[0] && (
          <span className={`${styles.chip} ${styles.mission}`}>
            <span className={styles.text}>{missions[0]}</span>
            {missions.length > 1 && <span>+{missions.length - 1}</span>}
          </span>
        )}
      </div>
    </section>
  );
}

/** The places of the team, and the sixth character while it is there (spec 061). */
function Team({ team, starterId, catalog }: { team: string[]; starterId: string; catalog: Character[] }) {
  return (
    <ol className={styles.team}>
      {Array.from({ length: Math.max(TEAM_SIZE, team.length) }, (_, index) => {
        const id = team[index];
        return (
          <li key={index} className={id ? styles.slot : styles.empty}>
            {id && (
              <Placeholder
                name={catalog.find((character) => character.id === id)?.name ?? id}
                characterId={id}
                imageData={ownImage(catalog, id)}
                size="fill"
              />
            )}
            {id === starterId && <span className={styles.star}>★</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** Pictures of the items carried; a name for an item without one (spec 045), then "+N". */
function Items({ itemIds, places, items }: { itemIds: string[]; places: number; items: ItemDefinition[] }) {
  const { shown, more } = visibleItems(itemIds, places);
  return (
    <div className={styles.items}>
      {shown.map((itemId, index) => {
        const name = items.find((item) => item.id === itemId)?.name ?? itemId;
        const image = itemImage(name);
        return image ? (
          <img key={`${itemId}-${index}`} className={styles.item} src={image} alt={name} title={name} />
        ) : (
          <span key={`${itemId}-${index}`} className={styles.itemName}>
            {name}
          </span>
        );
      })}
      {more > 0 && <span className={styles.more}>+{more}</span>}
    </div>
  );
}
