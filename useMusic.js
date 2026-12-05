import { useCallback, useEffect, useRef, useState } from 'react'

// Soft generated arpeggio (no audio files). Never autoplays: starts only from a user action.
const PROG = [
  [220, 261.6, 329.6],
  [174.6, 220, 261.6],
  [261.6, 329.6, 392],
  [196, 246.9, 293.7],
]
const PATTERN = [0, 1, 2, 1, 2, 1, 0, 1]

export function useMusic() {
  const [on, setOn] = useState(false)
  const ctx = useRef(null)
  const timer = useRef(null)
  const step = useRef(0)
  const onRef = useRef(false)

  const note = (f) => {
    const ac = ctx.current
    const o = ac.createOscillator()
    const g = ac.createGain()
    o.type = 'triangle'
    o.frequency.value = f
    g.gain.setValueAtTime(0, ac.currentTime)
    g.gain.linearRampToValueAtTime(0.07, ac.currentTime + 0.05)
    g.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + 1.4)
    o.connect(g).connect(ac.destination)
    o.start()
    o.stop(ac.currentTime + 1.5)
  }

  const play = useCallback(() => {
    try {
      ctx.current = ctx.current || new (window.AudioContext || window.webkitAudioContext)()
      ctx.current.resume()
    } catch {
      return
    }
    timer.current = setInterval(() => {
      const s = step.current
      const chord = PROG[Math.floor(s / 8) % PROG.length]
      note(chord[PATTERN[s % 8]] * (s % 8 > 3 ? 2 : 1))
      if (s % 8 === 0) note(chord[0] / 2)
      step.current += 1
    }, 420)
    onRef.current = true
    setOn(true)
  }, [])

  const stop = useCallback(() => {
    clearInterval(timer.current)
    onRef.current = false
    setOn(false)
  }, [])

  const toggle = useCallback(() => (onRef.current ? stop() : play()), [play, stop])
  const start = useCallback(() => {
    if (!onRef.current) play()
  }, [play])

  useEffect(() => () => clearInterval(timer.current), [])

  return { on, toggle, start }
}
