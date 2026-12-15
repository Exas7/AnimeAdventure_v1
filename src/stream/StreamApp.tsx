import { useEffect, useState, type CSSProperties } from 'react';
import type { BattleView } from '../battle/playback';
import { BattleScreen } from '../battle/stream/BattleScreen';
import { openSyncChannel } from '../sync/channel';
import type { LiveView } from '../sync/liveView';
import { requestViewMessage, streamSeenMessage } from '../sync/messages';
import type { StarterChoiceView } from '../starters/starterChoice';
import { boardSize } from '../ui/boardModel';
import { CrashGuard } from '../ui/CrashGuard';
import { Stage } from '../ui/Stage';
import { StarterChoiceScreen } from '../ui/StarterChoiceScreen';
import { PlayerStrip } from './PlayerStrip';
import { boxRatio } from './stripModel';
import styles from './StreamApp.module.css';

/** The window captured by OBS: the board with what opens on it and the players' strip, no menus (D-005, D-116). */
export function StreamApp() {
  const [view, setView] = useState<LiveView | null>(null);
  // The starter choice scene (spec 025, 2.4): while the director has it open, it takes the whole window.
  const [choice, setChoice] = useState<StarterChoiceView | null>(null);
  // The simulated fight (spec 035, D-055): while the test page has one open, it takes the whole window.
  const [battle, setBattle] = useState<BattleView | null>(null);
  const [heardFromDirector, setHeardFromDirector] = useState(false);

  useEffect(() => {
    // Covered or minimized, Chrome stops drawing this window: the director is told (spec 103).
    const id = String(Math.random());
    const tellSeen = () => channel.send(streamSeenMessage(id, document.visibilityState));
    const tellClosed = () => channel.send(streamSeenMessage(id, 'closed'));
    const channel = openSyncChannel((message) => {
      // A fight goes first; any other message means the fight is over (spec 037, D-058).
      if (message.type === 'view') {
        setView(message.view);
        setChoice(null);
        setBattle(null);
        setHeardFromDirector(true);
      } else if (message.type === 'starterChoice') {
        setChoice(message.choice);
        setBattle(null);
        setHeardFromDirector(true);
      } else if (message.type === 'battle') {
        setBattle(message.battle);
        setHeardFromDirector(true);
      } else if (message.type === 'requestSeen') {
        tellSeen();
      }
    });
    // Ask right away, so a stream opened (or reopened) mid-game is up to date.
    channel.send(requestViewMessage());
    tellSeen();
    document.addEventListener('visibilitychange', tellSeen);
    window.addEventListener('pagehide', tellClosed);
    return () => {
      document.removeEventListener('visibilitychange', tellSeen);
      window.removeEventListener('pagehide', tellClosed);
      tellClosed();
      channel.close();
    };
  }, []);

  // An error while drawing: the audience sees the plain background, and the
  // next update of the director is drawn again (spec 097, 2.2).
  return (
    <CrashGuard resetKey={battle ?? choice ?? view} fallback={() => <div className={styles.waiting} />}>
      <StreamScreen view={view} choice={choice} battle={battle} heardFromDirector={heardFromDirector} />
    </CrashGuard>
  );
}

interface StreamScreenProps {
  view: LiveView | null;
  choice: StarterChoiceView | null;
  battle: BattleView | null;
  heardFromDirector: boolean;
}

/** What the stream shows now: a fight, the starter choice, or the game. */
function StreamScreen({ view, choice, battle, heardFromDirector }: StreamScreenProps) {
  if (battle) {
    return (
      <div className={styles.battle}>
        <BattleScreen view={battle} />
      </div>
    );
  }

  if (choice) {
    return (
      <div className={styles.choice}>
        <StarterChoiceScreen view={choice} />
      </div>
    );
  }

  if (!view) {
    return (
      <div className={styles.waiting}>
        {heardFromDirector ? 'Nessuna partita in corso' : 'In attesa della regia…'}
      </div>
    );
  }

  const size = boardSize(view.map);
  const ratio = boxRatio(size.width / size.height, view.layout);
  return (
    <div className={styles.stream}>
      <div className={styles.box} style={{ '--ratio': ratio } as CSSProperties}>
        <div className={styles.stage}>
          <Stage
            map={view.map}
            catalog={view.catalog}
            items={view.items}
            state={view.state}
            pawns={view.pawns}
            overlay={view.overlay}
            highlighted={view.highlight ? new Set(view.highlight) : undefined}
          />
        </div>
        {view.layout !== 'none' && (
          <PlayerStrip kind={view.layout} state={view.state} catalog={view.catalog} items={view.items} />
        )}
      </div>
    </div>
  );
}
