import { useMemo, useState } from 'react'
import type { Leccion } from '../tipos'
import type { EstadoLeccion } from '../progreso'
import { Tex } from './Tex'
import { Sesion, type Item, type Resultado } from './Sesion'

/** Ejercicios de una práctica: de fácil a difícil, con 2 preguntas de concepto en medio. */
export function crearPractica(l: Leccion): Item[] {
  const niveles = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3] as const
  const items: Item[] = niveles.map((n) => ({ leccionId: l.id, ejercicio: l.generar(n) }))
  const conceptos = [...l.conceptos].sort(() => Math.random() - 0.5).slice(0, 2)
  conceptos.forEach((c, k) => items.splice(3 + k * 4, 0, { leccionId: l.id, ejercicio: c }))
  return items
}

type Fase = 'inicio' | 'teoria' | 'ejemplo' | 'practica'

export function LeccionVista({
  leccion,
  estado,
  practicarDirecto,
  onSalir,
  onFin,
}: {
  leccion: Leccion
  estado?: EstadoLeccion
  practicarDirecto?: boolean
  onSalir: () => void
  onFin: (r: Resultado[]) => void
}) {
  const [fase, setFase] = useState<Fase>(practicarDirecto ? 'practica' : 'inicio')
  const [tarjeta, setTarjeta] = useState(0)
  const [pasosVistos, setPasosVistos] = useState(1)
  const items = useMemo(() => crearPractica(leccion), [leccion])

  if (fase === 'practica') {
    return <Sesion titulo={leccion.titulo} items={items} modo="practica" onSalir={onSalir} onFin={onFin} />
  }

  return (
    <div className="leccion">
      <div className="sesion-cabecera">
        <button className="cerrar" aria-label="Salir" onClick={onSalir}>
          ✕
        </button>
        <span className="leccion-nombre">{leccion.titulo}</span>
      </div>

      {fase === 'inicio' && (
        <div className="tarjeta inicio-leccion">
          <h2>{leccion.titulo}</h2>
          <p>{leccion.resumen}</p>
          <ol className="fases">
            <li>
              <b>Teoría</b> en {leccion.teoria.length} tarjetas
            </li>
            <li>
              <b>Ejemplo resuelto</b> paso a paso
            </li>
            <li>
              <b>Práctica</b>: 12 ejercicios de fácil a difícil, corregidos paso a paso
            </li>
          </ol>
          <p className="nota">Unos 25 minutos. Ten papel y boli a mano: así es como se aprende.</p>
          <div className="botones">
            <button className="boton principal" onClick={() => setFase('teoria')}>
              Empezar lección
            </button>
            {estado?.completada && (
              <button className="boton" onClick={() => setFase('practica')}>
                Ir directo a practicar
              </button>
            )}
          </div>
        </div>
      )}

      {fase === 'teoria' && (
        <div className="tarjeta">
          <div className="contador-pasos">
            Teoría {tarjeta + 1} de {leccion.teoria.length}
          </div>
          <h2>{leccion.teoria[tarjeta].titulo}</h2>
          <Tex t={leccion.teoria[tarjeta].texto} />
          <div className="botones">
            {tarjeta > 0 && (
              <button className="boton" onClick={() => setTarjeta(tarjeta - 1)}>
                Anterior
              </button>
            )}
            <button
              className="boton principal"
              onClick={() => (tarjeta + 1 < leccion.teoria.length ? setTarjeta(tarjeta + 1) : setFase('ejemplo'))}
            >
              {tarjeta + 1 < leccion.teoria.length ? 'Siguiente' : 'Ver un ejemplo'}
            </button>
          </div>
        </div>
      )}

      {fase === 'ejemplo' && (
        <div className="tarjeta">
          <div className="contador-pasos">Ejemplo resuelto</div>
          <Tex t={leccion.ejemplo.enunciado} className="enunciado" />
          {leccion.ejemplo.pasos.slice(0, pasosVistos).map((p, i) => (
            <div className="paso-hecho" key={i}>
              <span className="num-paso">{i + 1}</span>
              <Tex t={p} />
            </div>
          ))}
          <p className="nota">Antes de ver el siguiente paso, intenta adivinarlo.</p>
          <div className="botones">
            {pasosVistos < leccion.ejemplo.pasos.length ? (
              <button className="boton principal" onClick={() => setPasosVistos(pasosVistos + 1)}>
                Siguiente paso
              </button>
            ) : (
              <button className="boton principal" onClick={() => setFase('practica')}>
                A practicar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
