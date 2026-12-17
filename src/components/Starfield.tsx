import { decor } from '../assets'
import styles from './Starfield.module.css'

export function Starfield({ bright }: { bright: boolean }) {
  return (
    <div className={bright ? styles.bright : styles.field} aria-hidden="true">
      <div
        className={`${styles.layer} ${styles.far}`}
        style={{ backgroundImage: `url(${decor['star-tile']})` }}
      />
      <div
        className={`${styles.layer} ${styles.near}`}
        style={{ backgroundImage: `url(${decor['star-tile-bright']})` }}
      />
    </div>
  )
}
