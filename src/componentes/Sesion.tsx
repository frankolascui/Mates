import { useState } from 'react'
import type { Ejercicio as TEjercicio } from '../tipos'
import { leccionPorId } from '../contenido/ruta'
import { borrar, clavesSesion, useGuardado } from '../almacen'
import { Ejercicio } from './Ejercicio'
import { PanelTeoria } from './Panel'

export type Item = { leccionId: string; ejercicio: TEjercicio }
export type Resultado = { leccionId: string; acierto: boolean; fallos: boolean[]; respuestas: string[] }
export type EstadoSesion = { i: number; resultados: Resultado[] }

/** Barra de arriba, común a todas las pantallas de estudio */
export function Cabecera({ hechos, total, onSalir, children }: { hechos: number; total: number; onSalir: () => void; children?: React.ReactNode }) {
  return (
    <div className="sesion-cabecera">
      <button className="icono" aria-label="Guardar y salir" title="Guardar y salir" onClick={onSalir}>
        ✕
      </button>
      <div className="progreso-barra" role="progressbar" aria-valuenow={hechos} aria-valuemax={total}>
        <div style={{ width: `${(hechos / total) * 100}%` }} />
      </div>
      {children}
    </div>
  )
}

/** Una tanda de ejercicios seguidos, con la teoría a mano. Se guarda sola a cada paso. */
export function Sesion({
  titulo,
  id,
  items,
  onSalir,
  onFin,
}: {
  titulo: string
  id: string
  items: Item[]
  onSalir: () => void
  onFin: (r: Resultado[]) => void
}) {
  const claves = clavesSesion(id)
  const [{ i, resultados }, setEstado] = useGuardado<EstadoSesion>(claves.estado, () => ({ i: 0, resultados: [] }))
  const [teoria, setTeoria] = useState(false)
  const leccion = leccionPorId(items[i].leccionId)
  let seguidas = 0
  for (let k = resultados.length - 1; k >= 0 && resultados[k].acierto; k--) seguidas++

  return (
    <div className="sesion">
      <Cabecera hechos={i} total={items.length} onSalir={onSalir}>
        <span className="contador">
          {i + 1}/{items.length}
        </span>
        {leccion && (
          <button className="boton pequeno" onClick={() => setTeoria(true)}>
            Teoría
          </button>
        )}
      </Cabecera>
      <div className="sesion-titulo">
        <span>{leccion?.titulo ?? titulo}</span>
        {seguidas >= 3 && <span className="combo">{seguidas} seguidos sin fallo</span>}
      </div>
      <Ejercicio
        key={i}
        clave={claves.ejercicio}
        ejercicio={items[i].ejercicio}
        onFin={(res) => {
          const r = [...resultados, { leccionId: items[i].leccionId, ...res }]
          if (i + 1 === items.length) return onFin(r)
          borrar(claves.ejercicio)
          setEstado({ i: i + 1, resultados: r })
          window.scrollTo(0, 0)
        }}
      />
      {teoria && leccion && <PanelTeoria leccion={leccion} onCerrar={() => setTeoria(false)} />}
    </div>
  )
}
