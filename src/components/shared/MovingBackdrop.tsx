'use client'

import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import styles from './MovingBackdrop.module.css'

export default function MovingBackdrop() {
  const [paused, setPaused] = useState(false)
  return (
    <>
      <div className={styles.backdrop} data-paused={paused} aria-hidden="true">
        <div className={styles.paper} />
        <div className={styles.dots} />
      </div>
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Play background motion' : 'Pause background motion'}
        className="absolute top-3 right-3 grid size-11 place-items-center rounded-full border-2 border-ryu-ink bg-ryu-surface-1 text-ryu-text hover:bg-ryu-accent-deep hover:text-ryu-on-accent motion-reduce:hidden"
      >
        {paused ? <Play size={17} fill="currentColor" /> : <Pause size={17} fill="currentColor" />}
      </button>
    </>
  )
}
