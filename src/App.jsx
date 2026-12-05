import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'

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
// True when the screen is narrower than `px`; updates when the window is resized.
function useNarrow(px) {
  const query = `(max-width: ${px}px)`
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setNarrow(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return narrow
}

export default function App() {
  // If the system asks for less motion, every spring becomes the calm one.
  const reduce = useReducedMotion()
  const gapSpring = reduce ? calm : bouncy
  const pressSpring = reduce ? calm : jelly
  const transition = {
    default: gapSpring,
    height: pressSpring,
    paddingLeft: pressSpring,
    paddingRight: pressSpring,
    marginRight: pressSpring,
    borderTopLeftRadius: calm,
    borderBottomLeftRadius: calm,
    borderTopRightRadius: calm,
    borderBottomRightRadius: calm,
  }

  // Phones get two rows (3 on top, 2 below); pills only stick to neighbours in their own row.
  const narrow = useNarrow(720)
  const rows = narrow ? [[0, 1, 2], [3, 4]] : [[0, 1, 2, 3, 4]]
  const rowOf = (i) => rows.findIndex((row) => row.includes(i))
  const sameRow = (a, b) => b >= 0 && b < filters.length && rowOf(a) === rowOf(b)

  // Start with the filters from the address (?picked=design,code), or with Design.
  const [picked, setPicked] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('picked')
    return fromUrl ? fromUrl.split(',') : ['design']
  })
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

  // Space between pills that don't stick. Phones: tighter, with a shorter blur in the
  // filter, so close pills in different states still don't melt into each other.
  const space = narrow ? 12 : 28
  const goo = narrow ? 6 : 10

  // Neighbours in the same state stick together (gap 0), different ones pull apart.
  const gaps = filters.map((f, i) => {
    if (!sameRow(i, i - 1)) return 0
    const prev = filters[i - 1]
    return picked.includes(f.id) === picked.includes(prev.id) ? 0 : space
  })

  // Where a pill touches its neighbour, that side gets square corners, so a group is one smooth capsule.
  const height = narrow ? 44 : 52
  const padding = narrow ? 16 : 22
  const round = height / 2
  const seam = 0
  function corners(i) {
    const left = sameRow(i, i - 1) && gaps[i] === 0 ? seam : round
    const right = sameRow(i, i + 1) && gaps[i + 1] === 0 ? seam : round
    return {
      borderTopLeftRadius: left,
      borderBottomLeftRadius: left,
      borderTopRightRadius: right,
      borderBottomRightRadius: right,
    }
  }

  // The pressed pill gets 4px smaller; 2px of margin on each side keeps the neighbours still.
  // We change the size, not `transform: scale`: Safari drops the SVG filter
  // from transformed elements, and the pill flashes as a plain rectangle.
  function squeeze(f, i) {
    const p = pressed === f.id ? 2 : 0
    return {
      height: height - p * 2,
      paddingLeft: padding - p,
      paddingRight: padding - p,
      marginLeft: gaps[i] + p,
      marginRight: p,
    }
  }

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
    const stuckLeft = sameRow(i, i - 1) && gaps[i] === 0
    const stuckRight = sameRow(i, i + 1) && gaps[i + 1] === 0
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
        {/* sRGB: blend in the page's color space; Safari's default (linearRGB) left a hairline */}
        <filter
          id="goo"
          x="-20%"
          y="-50%"
          width="140%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation={goo} result="blur" />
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
        <div className="blobs" aria-hidden="true" style={{ gap: space }}>
          {rows.map((row) => (
            <div className="row" key={row.join()}>
              {row.map((i) => {
                const f = filters[i]
                return (
                  <motion.span
                    key={f.id}
                    className="pill"
                    style={gradient(i)}
                    initial={{ ...squeeze(f, i), ...corners(i) }}
                    animate={{ ...squeeze(f, i), ...corners(i) }}
                    transition={transition}
                  >
                    <span className="text">
                      {f.label} <span className="count">{f.count}</span>
                    </span>
                  </motion.span>
                )
              })}
            </div>
          ))}
        </div>

        {/* Layer 2: real buttons with sharp text, exactly on top of the shapes */}
        <div className="labels" style={{ gap: space }}>
          {rows.map((row) => (
            <div className="row" key={row.join()}>
              {row.map((i) => {
                const f = filters[i]
                return (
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
                    animate={squeeze(f, i)}
                    transition={transition}
                  >
                    <span className="text">
                      {f.label} <span className="count">{f.count}</span>
                    </span>
                  </motion.button>
                )
              })}
            </div>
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
                  transition={pressSpring}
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
