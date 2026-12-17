import { useState } from 'react'
import { avatars, decor } from '../assets'
import { PixelButton } from '../components/PixelButton'
import { useAppDispatch, useAppState } from '../state/AppStateContext'
import { getPendingApprovalsCount } from '../state/selectors'
import { PlayerSelectModal } from './PlayerSelectModal'
import styles from './TitleScreen.module.css'

export function TitleScreen() {
  const { data } = useAppState()
  const dispatch = useAppDispatch()
  const [selectOpen, setSelectOpen] = useState(false)
  const pending = getPendingApprovalsCount(data)

  return (
    <div className={styles.screen}>
      <img className={styles.logo} src={decor.logo} alt="ChoreQuest" />
      <p className={styles.subtitle}>A cosmic chore adventure</p>

      <div className={styles.stage} aria-hidden="true">
        <div className={styles.party}>
          <img src={avatars['astro-cat']} alt="" />
          <img src={avatars.unicorn} alt="" />
          <img src={avatars['mint-dragon']} alt="" />
        </div>
        <img className={styles.island} src={decor.island} alt="" />
      </div>

      <PixelButton
        variant="gold"
        size="big"
        className={styles.start}
        onClick={() => setSelectOpen(true)}
      >
        <span aria-hidden="true">▶</span> Press Start
      </PixelButton>

      <PixelButton
        variant="ghost"
        size="small"
        className={styles.parents}
        onClick={() => dispatch({ type: 'NAVIGATE', screen: 'admin' })}
      >
        <span aria-hidden="true">⚙</span> Parents
        {pending > 0 ? <span className={styles.pendingBadge}>{pending}</span> : null}
      </PixelButton>

      {selectOpen ? <PlayerSelectModal onClose={() => setSelectOpen(false)} /> : null}
    </div>
  )
}
