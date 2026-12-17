import { useEffect, useState } from 'react'

const partes = () =>
  window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)

/** Ruta por hash: '#/calc/heart' → ['calc', 'heart']. */
export function useRuta(): { partes: string[]; ir(hash: string): void } {
  const [p, setP] = useState(partes)
  useEffect(() => {
    const f = () => {
      setP(partes())
      window.scrollTo?.(0, 0)
    }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return { partes: p, ir: (hash) => (window.location.hash = hash) }
}
