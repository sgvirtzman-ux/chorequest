import { useState } from 'react'
import { avatars } from '../assets'
import { sfx } from '../audio/chiptune'
import { AvatarBadge } from '../components/AvatarBadge'
import { IconPicker } from '../components/IconPicker'
import { Modal } from '../components/Modal'
import { PixelButton } from '../components/PixelButton'
import { PointsBadge } from '../components/PointsBadge'
import { useAppDispatch, useAppState } from '../state/AppStateContext'
import styles from './PlayerSelectModal.module.css'

export function PlayerSelectModal({ onClose }: { onClose: () => void }) {
  const { data } = useAppState()
  const dispatch = useAppDispatch()
  const [creating, setCreating] = useState(false)

  if (creating) return <CreatePlayerModal onClose={() => setCreating(false)} />

  return (
    <Modal title="Choose your hero" onClose={onClose}>
      {data.players.length === 0 && (
        <div className={styles.empty}>
          <AvatarBadge avatarId="unicorn" />
          Create your first hero to start playing!
        </div>
      )}
      <div className={styles.grid}>
        {data.players.map((p) => (
          <button
            key={p.id}
            type="button"
            className={styles.card}
            onClick={() => {
              sfx.play('start')
              dispatch({ type: 'SELECT_PLAYER', playerId: p.id })
            }}
          >
            <AvatarBadge avatarId={p.avatarId} name={p.name} />
            <PointsBadge points={p.pointsBank} size="small" />
          </button>
        ))}
      </div>
      <div className={styles.actions}>
        <PixelButton variant="gold" onClick={() => setCreating(true)}>
          + New player
        </PixelButton>
      </div>
    </Modal>
  )
}

function CreatePlayerModal({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch()
  const [name, setName] = useState('')
  const [avatarId, setAvatarId] = useState('unicorn')

  return (
    <Modal title="Create your hero" onClose={onClose} color="teal">
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          if (!name.trim()) return
          dispatch({
            type: 'ADD_PLAYER',
            player: { name: name.trim(), avatarId, age: 0, gender: '' },
          })
          onClose()
        }}
      >
        <label htmlFor="hero-name">Your name</label>
        <input
          id="hero-name"
          required
          maxLength={20}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <span aria-live="polite">Avatar · {avatarId.replaceAll('-', ' ')}</span>
        <IconPicker icons={avatars} value={avatarId} onChange={setAvatarId} label="Avatar" />
        <div className={styles.actions}>
          <PixelButton variant="ghost" size="small" onClick={onClose}>Cancel</PixelButton>
          <PixelButton type="submit" variant="gold" size="small" disabled={!name.trim()}>
            Create hero
          </PixelButton>
        </div>
      </form>
    </Modal>
  )
}
