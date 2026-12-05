import { useEffect, useMemo, useState } from 'react'

// Types `text` character by character while `active` is true.
export function useTypewriter(text, active, speed = 26) {
  const chars = useMemo(() => Array.from(text), [text])
  const [i, setI] = useState(0)

  useEffect(() => {
    if (!active) {
      setI(0)
      return
    }
    const id = setInterval(() => {
      setI((v) => {
        if (v >= chars.length) {
          clearInterval(id)
          return v
        }
        return v + 1
      })
    }, speed)
    return () => clearInterval(id)
  }, [active, chars, speed])

  return {
    shown: chars.slice(0, i).join(''),
    rest: chars.slice(i).join(''),
    done: active && i >= chars.length,
    skip: () => setI(chars.length),
  }
}
