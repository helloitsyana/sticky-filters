import { useState } from 'react'
import { motion } from 'motion/react'

export default function App() {
  const [on, setOn] = useState(false)

  return (
    <main>
      <button
        className={on ? 'toggle on' : 'toggle'}
        role="switch"
        aria-checked={on}
        aria-label="Toggle"
        onClick={() => setOn(!on)}
      >
        <motion.span
          className="knob"
          animate={{ x: on ? 28 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
    </main>
  )
}
