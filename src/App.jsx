import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

const filters = [
  { id: 'design', label: 'Design', count: 12 },
  { id: 'code', label: 'Code', count: 8 },
  { id: 'motion', label: 'Motion', count: 5 },
  { id: 'sound', label: 'Sound', count: 3 },
  { id: 'ai', label: 'AI', count: 7 },
]

// Bouncy spring for the gaps: pills overshoot a little and wobble into place.
const bouncy = { type: 'spring', stiffness: 300, damping: 15 }
// Calm spring for the corners: a radius can't go below zero, so no overshoot.
const calm = { type: 'spring', stiffness: 300, damping: 30 }
// Jelly spring for pressing: quick squeeze, wobbly release.
const jelly = { type: 'spring', stiffness: 500, damping: 12 }
const transition = {
  default: bouncy,
  scale: jelly,
  borderTopLeftRadius: calm,
  borderBottomLeftRadius: calm,
  borderTopRightRadius: calm,
  borderBottomRightRadius: calm,
}

export default function App() {
  const [picked, setPicked] = useState(['design'])
  const [hovered, setHovered] = useState(null)
  const [pressed, setPressed] = useState(null)

  // Pass a function to setPicked so it always works with the latest value.
  function flip(id) {
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    )
  }

  // Sum of the counts of all selected filters.
  const total = filters
    .filter((f) => picked.includes(f.id))
    .reduce((sum, f) => sum + f.count, 0)

  // Neighbours in the same state stick together (gap 0), different ones pull apart.
  const gaps = filters.map((f, i) => {
    if (i === 0) return 0
    const prev = filters[i - 1]
    return picked.includes(f.id) === picked.includes(prev.id) ? 0 : 28
  })

  // Where a pill touches its neighbour, that side gets square corners, so a group is one smooth capsule.
  const round = 26
  const seam = 0
  function corners(i) {
    const left = gaps[i] === 0 && i > 0 ? seam : round
    const right = gaps[i + 1] === 0 ? seam : round
    return {
      borderTopLeftRadius: left,
      borderBottomLeftRadius: left,
      borderTopRightRadius: right,
      borderBottomRightRadius: right,
    }
  }

  // The pressed pill shrinks a little; all three layers use this, so they stay aligned.
  const squeeze = (f) => (pressed === f.id ? 0.92 : 1)

  // The pill's color: pink when selected, a hint of pink on hover, white otherwise.
  function fill(i) {
    const f = filters[i]
    if (picked.includes(f.id)) return 'var(--pill-on)'
    if (hovered === f.id) return 'color-mix(in oklab, var(--pill-on) 20%, var(--pill))'
    return 'var(--pill)'
  }

  const mix = (a, b) => `color-mix(in oklab, ${a}, ${b})`

  // Gradient stops: left edge, center, right edge.
  // At a seam both pills use the same mix of their two colors, so the gradient flows on.
  function gradient(i) {
    const stuckLeft = i > 0 && gaps[i] === 0
    const stuckRight = i < filters.length - 1 && gaps[i + 1] === 0
    return {
      '--l': stuckLeft ? mix(fill(i - 1), fill(i)) : fill(i),
      '--c': fill(i),
      '--r': stuckRight ? mix(fill(i), fill(i + 1)) : fill(i),
    }
  }

  return (
    <main>
      {/* Gooey filter: blur the shapes, then make the soft edges sharp again */}
      <svg className="defs" aria-hidden="true">
        <filter id="goo" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
          <feColorMatrix
            in="blur"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </svg>

      {/* Background: sky with soft pink clouds drifting slowly */}
      <div className="sky" aria-hidden="true">
        <span className="cloud cloud-1" />
        <span className="cloud cloud-2" />
        <span className="cloud cloud-3" />
        <span className="cloud cloud-4" />
      </div>

      <div className="filters">
        {/* Layer 1: colored shapes only, they melt into each other */}
        <div className="blobs" aria-hidden="true">
          {filters.map((f, i) => (
            <motion.span
              key={f.id}
              className="pill"
              style={gradient(i)}
              initial={{ marginLeft: gaps[i], ...corners(i) }}
              animate={{ marginLeft: gaps[i], scale: squeeze(f), ...corners(i) }}
              transition={transition}
            >
              <span className="text">
                {f.label} <span className="count">{f.count}</span>
              </span>
            </motion.span>
          ))}
        </div>

        {/* Layer 2: real buttons with sharp text, exactly on top of the shapes */}
        <div className="labels">
          {filters.map((f, i) => (
            <motion.button
              key={f.id}
              className={picked.includes(f.id) ? 'pill on' : 'pill'}
              aria-pressed={picked.includes(f.id)}
              onClick={() => flip(f.id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(f.id)}
              onPointerLeave={() => {
                setHovered(null)
                setPressed(null)
              }}
              onPointerDown={() => setPressed(f.id)}
              onPointerUp={() => setPressed(null)}
              initial={false}
              animate={{ marginLeft: gaps[i], scale: squeeze(f) }}
              transition={transition}
            >
              <span className="text">
                {f.label} <span className="count">{f.count}</span>
              </span>
            </motion.button>
          ))}
        </div>

        {/* Total: shows up when two or more filters are selected */}
        <div className="total">
          <AnimatePresence>
            {picked.length >= 2 && (
              <motion.div
                className="total-inner"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
              >
                <span className="total-text" aria-live="polite">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={total}
                      className="total-number"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={calm}
                    >
                      {total}
                    </motion.span>
                  </AnimatePresence>{' '}
                  results
                </span>

                {/* Clear all: unselects every filter at once */}
                <motion.button
                  className="clear"
                  aria-label="Clear all filters"
                  onClick={(e) => {
                    setPicked([])
                    // From the keyboard, keep focus on the row instead of losing it.
                    if (e.detail === 0) document.querySelector('.labels .pill')?.focus()
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.85 }}
                  transition={jelly}
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  )
}
