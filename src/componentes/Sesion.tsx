import { useState } from 'react'
import { leccionPorId } from '../contenido/ruta'
import { borrar, clavesSesion, useGuardado } from '../almacen'
import { useCronometro } from '../cronometro'
import type { EstadoSesion, Item, Resultado } from '../practica'
import { Ejercicio } from './Ejercicio'
import { EjercicioSolo } from './EjercicioSolo'
import { PanelTeoria } from './Panel'

/** Barra de arriba, común a todas las pantallas de estudio */
export function Cabecera({ avance, onSalir, children }: { avance: number; onSalir: () => void; children?: React.ReactNode }) {
  return (
    <div className="sesion-cabecera">
      <button className="icono" aria-label="Guardar y salir" title="Guardar y salir" onClick={onSalir}>
        ✕
      </button>
      <div className="progreso-barra" role="progressbar" aria-valuenow={Math.round(avance * 100)} aria-valuemin={0} aria-valuemax={100}>
        <div style={{ width: `${avance * 100}%` }} />
      </div>
      {children}
    </div>
  )
}

/** Una tanda de ejercicios. El siguiente se decide según cómo vayas. Se guarda sola a cada paso. */
export function Sesion({
  id,
  crear,
  siguiente,
  avance,
  mostrarHabilidad = false,
  onSalir,
  onEjercicio,
  onFin,
}: {
  id: string
  /** Ejercicios con los que empieza, si no había nada guardado */
  crear: () => Item[]
  /** Más ejercicios según los resultados; null si no hacen falta */
  siguiente: (items: Item[], resultados: Resultado[]) => Item | null
  avance: (items: Item[], resultados: Resultado[]) => number
  /** En los repasos no se dice qué toca: reconocer el tipo de problema es parte del ejercicio */
  mostrarHabilidad?: boolean
  onSalir: () => void
  onEjercicio: (item: Item, r: Resultado, ms: number) => void
  onFin: (items: Item[], r: Resultado[]) => void
}) {
  const claves = clavesSesion(id)
  const [{ i, items, resultados }, setEstado] = useGuardado<EstadoSesion>(claves.estado, () => ({ i: 0, items: crear(), resultados: [] }))
  const [teoria, setTeoria] = useState(false)
  const cronometro = useCronometro()
  const item = items[i]
  const leccion = leccionPorId(item.leccionId)
  const solo = item.modo === 'solo'
  const Tipo = solo ? EjercicioSolo : Ejercicio
  let seguidas = 0
  for (let k = resultados.length - 1; k >= 0 && resultados[k].acierto; k--) seguidas++

  function terminar(res: Omit<Resultado, 'leccionId'>) {
    const r: Resultado = { ...res, leccionId: item.leccionId }
    const nuevos = [...resultados, r]
    const otro = siguiente(items, nuevos)
    const todos = otro ? [...items, otro] : items
    onEjercicio(item, r, cronometro())
    if (nuevos.length === todos.length) return onFin(todos, nuevos)
    borrar(claves.ejercicio)
    setEstado({ i: i + 1, items: todos, resultados: nuevos })
    window.scrollTo(0, 0)
  }

  return (
    <div className="sesion">
      <Cabecera avance={avance(items, resultados)} onSalir={onSalir}>
        <button className="boton pequeno" onClick={() => setTeoria(true)}>
          Teoría
        </button>
      </Cabecera>
      <div className="sesion-titulo">
        <span>
          {mostrarHabilidad ? (item.nivel ? leccion?.habilidades[item.nivel - 1] : 'Pregunta de concepto') : `Ejercicio ${i + 1} de ${items.length}`}
        </span>
        {mostrarHabilidad && item.nivel ? (
          <span className={'modo' + (solo ? ' solo' : '')}>{solo ? 'Por tu cuenta' : 'Guiado'}</span>
        ) : (
          seguidas >= 3 && <span className="combo">{seguidas} seguidos</span>
        )}
      </div>
      <Tipo key={i} clave={claves.ejercicio} ejercicio={item.ejercicio} onFin={terminar} />
      {teoria && leccion && <PanelTeoria leccion={leccion} onCerrar={() => setTeoria(false)} />}
    </div>
  )
}
