import coin from './coin.svg';
import styles from './Coin.module.css';

/** The coin next to every amount, as high as the text around it (spec 101, 2.5). */
export function Coin() {
  return <img className={styles.coin} src={coin} alt="monete" title="monete" />;
}
