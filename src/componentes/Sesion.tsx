import { useState } from 'react'
import type { Ejercicio as TEjercicio } from '../tipos'
import { leccionPorId } from '../contenido/ruta'
import { Ejercicio } from './Ejercicio'
import { PanelTeoria, Dialogo } from './Panel'

export type Item = { leccionId: string; ejercicio: TEjercicio }
export type Resultado = { leccionId: string; acierto: boolean }

/** Una tanda de ejercicios seguidos, con barra de progreso, teoría a mano y salida segura. */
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
  const [teoria, setTeoria] = useState(false)
  const [salir, setSalir] = useState(false)
  const leccion = leccionPorId(items[i].leccionId)
  let seguidas = 0
  for (let k = resultados.length - 1; k >= 0 && resultados[k].acierto; k--) seguidas++

  return (
    <div className="sesion">
      <div className="sesion-cabecera">
        <button className="icono" aria-label="Salir" title="Salir" onClick={() => (i === 0 ? onSalir() : setSalir(true))}>
          ✕
        </button>
        <div className="progreso-barra" role="progressbar" aria-valuenow={i} aria-valuemax={items.length}>
          <div style={{ width: `${(i / items.length) * 100}%` }} />
        </div>
        <span className="contador">
          {i + 1} / {items.length}
        </span>
        {modo === 'practica' && leccion && (
          <button className="boton fantasma" onClick={() => setTeoria(true)}>
            Teoría
          </button>
        )}
      </div>
      <div className="sesion-titulo">
        <span>{modo === 'prueba' ? titulo : leccion?.titulo ?? titulo}</span>
        {seguidas >= 3 && <span className="combo">· {seguidas} seguidos sin fallo</span>}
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
      {teoria && leccion && <PanelTeoria leccion={leccion} onCerrar={() => setTeoria(false)} />}
      {salir && (
        <Dialogo
          titulo="¿Salir de la sesión?"
          onCerrar={() => setSalir(false)}
          acciones={
            <>
              <button className="boton fantasma" onClick={onSalir}>
                Salir
              </button>
              <button className="boton principal" autoFocus onClick={() => setSalir(false)}>
                Seguir practicando
              </button>
            </>
          }
        >
          <p>Llevas {i} de {items.length} ejercicios. Si sales ahora, esta sesión no se guardará.</p>
        </Dialogo>
      )}
    </div>
  )
}
