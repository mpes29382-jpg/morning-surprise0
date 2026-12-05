import { lazy, Suspense, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useMusic } from './hooks/useMusic'
import { useTypewriter } from './hooks/useTypewriter'
import { JOY, MESSAGE, TITLE } from './message'

const Scene = lazy(() => import('./components/Scene'))

function supportsWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function App() {
  const hasGL = useMemo(supportsWebGL, [])
  const [started, setStarted] = useState(false)
  const [run, setRun] = useState(0)
  const [showCard, setShowCard] = useState(false)
  const [emitting, setEmitting] = useState(false)
  const [burst, setBurst] = useState({ id: 0, n: 0 })
  const [joy, setJoy] = useState(false)

  const music = useMusic()
  const type = useTypewriter(MESSAGE, showCard)

  const fire = (n) => setBurst((b) => ({ id: b.id + 1, n }))

  const start = () => {
    setStarted(true)
    setShowCard(false)
    setJoy(false)
    setEmitting(false)
    setRun((r) => r + 1)
    music.start() // started by the click, never automatically
    if (!hasGL) setTimeout(() => setShowCard(true), 600)
  }

  return (
    <>
      {hasGL && (
        <Suspense fallback={null}>
          <Scene
            run={run}
            burst={burst}
            emitting={emitting}
            onLidOpen={() => {
              fire(48)
              setEmitting(true)
            }}
            onDone={() => setShowCard(true)}
          />
        </Suspense>
      )}

      <button className="music glass" onClick={music.toggle} aria-pressed={music.on}>
        {music.on ? '🔇' : '🎵'} الموسيقى
      </button>

      <AnimatePresence>
        {!started && (
          <motion.main
            key="hero"
            className="hero"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.9 }}
          >
            <h1>{TITLE}</h1>
            <button className="cta pulse" onClick={start}>
              افتحي مفاجأتك 🎁
            </button>
          </motion.main>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCard && (
          <motion.section
            key="card"
            className="card glass"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.8 }}
            aria-live="polite"
          >
            <p className="msg" onClick={type.skip} title="اضغطي لإظهار الرسالة كاملة">
              <span>{type.shown}</span>
              <span className="rest">{type.rest}</span>
            </p>

            <motion.div
              className="acts"
              animate={{ opacity: type.done ? 1 : 0 }}
              style={{ visibility: type.done ? 'visible' : 'hidden' }}
            >
              <button
                className="cta"
                onClick={() => {
                  setJoy(true)
                  fire(50)
                }}
              >
                أنا مش زعلانة ❤️
              </button>
              <button className="ghost" onClick={start}>
                شوفي المفاجأة تاني
              </button>
            </motion.div>

            <AnimatePresence>
              {joy && (
                <motion.p
                  className="joy"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {JOY}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
