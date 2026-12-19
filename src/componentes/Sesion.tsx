import { useState } from 'react'
import type { Ejercicio as TEjercicio } from '../tipos'
import { Ejercicio } from './Ejercicio'

export type Item = { leccionId: string; ejercicio: TEjercicio }
export type Resultado = { leccionId: string; acierto: boolean }

/** Una tanda de ejercicios seguidos, con barra de progreso. */
export function Sesion({
  titulo,
  items,
  modo,
  onSalir,
  onFin,
}: {
  titulo: string
  items: Item[]
  modo: 'practica' | 'prueba'
  onSalir: () => void
  onFin: (r: Resultado[]) => void
}) {
  const [i, setI] = useState(0)
  const [resultados, setResultados] = useState<Resultado[]>([])
  const seguidas = (() => {
    let n = 0
    for (let k = resultados.length - 1; k >= 0 && resultados[k].acierto; k--) n++
    return n
  })()

  return (
    <div className="sesion">
      <div className="sesion-cabecera">
        <button className="cerrar" aria-label="Salir" onClick={onSalir}>
          ✕
        </button>
        <div className="progreso-barra" aria-label={`Ejercicio ${i + 1} de ${items.length}`}>
          <div style={{ width: `${(i / items.length) * 100}%` }} />
        </div>
        <span className="contador">
          {i + 1}/{items.length}
        </span>
      </div>
      <div className="sesion-titulo">
        {titulo}
        {seguidas >= 3 && <span className="combo">{seguidas} seguidas</span>}
      </div>
      <Ejercicio
        key={i}
        ejercicio={items[i].ejercicio}
        modo={modo}
        onFin={(acierto) => {
          const r = [...resultados, { leccionId: items[i].leccionId, acierto }]
          setResultados(r)
          if (i + 1 < items.length) setI(i + 1)
          else onFin(r)
        }}
      />
    </div>
  )
}
