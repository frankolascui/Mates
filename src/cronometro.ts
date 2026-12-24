import { useCallback, useRef } from 'react'

/** Más de 5 minutos sin responder es que te has ido: no cuenta como estudio. */
const MAXIMO = 5 * 60_000

/** Devuelve una función que da el tiempo pasado desde la última vez que se llamó. */
export function useCronometro() {
  const inicio = useRef<number | null>(null)
  if (inicio.current === null) inicio.current = Date.now()
  return useCallback(() => {
    const ms = Math.min(Date.now() - inicio.current!, MAXIMO)
    inicio.current = Date.now()
    return ms
  }, [])
}
