import { useEffect, useMemo, useState } from 'react'
import type { Leccion } from '../tipos'
import type { EstadoLeccion } from '../progreso'
import { Tex } from './Tex'
import { Sesion, type Item, type Resultado } from './Sesion'

/** Ejercicios de una práctica: de fácil a difícil, con 2 preguntas de concepto intercaladas. */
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
  onSalir,
  onFin,
}: {
  leccion: Leccion
  estado?: EstadoLeccion
  onSalir: () => void
  onFin: (r: Resultado[]) => void
}) {
  const [fase, setFase] = useState<Fase>('inicio')
  const [tarjeta, setTarjeta] = useState(0)
  const [pasosVistos, setPasosVistos] = useState(1)
  const items = useMemo(() => crearPractica(leccion), [leccion])
  const nTeoria = leccion.teoria.length
  const nEjemplo = leccion.ejemplo.pasos.length

  function avanzar() {
    if (fase === 'teoria') {
      if (tarjeta + 1 < nTeoria) setTarjeta(tarjeta + 1)
      else setFase('ejemplo')
    } else if (fase === 'ejemplo') {
      if (pasosVistos < nEjemplo) setPasosVistos(pasosVistos + 1)
      else setFase('practica')
    }
  }
  function retroceder() {
    if (fase === 'teoria' && tarjeta > 0) setTarjeta(tarjeta - 1)
    else if (fase === 'ejemplo') {
      setFase('teoria')
      setTarjeta(nTeoria - 1)
    }
  }

  // Flechas del teclado para pasar las tarjetas
  useEffect(() => {
    if (fase !== 'teoria' && fase !== 'ejemplo') return
    const f = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') avanzar()
      if (e.key === 'ArrowLeft') retroceder()
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [fase, tarjeta])

  if (fase === 'practica') {
    return <Sesion titulo={leccion.titulo} items={items} modo="practica" onSalir={onSalir} onFin={onFin} />
  }

  return (
    <div className="leccion">
      <div className="sesion-cabecera">
        <button className="icono" aria-label="Salir" title="Salir" onClick={onSalir}>
          ✕
        </button>
        <span className="leccion-nombre">{leccion.titulo}</span>
      </div>

      {fase === 'inicio' && (
        <div className="tarjeta">
          <div className="contador-pasos">Lección</div>
          <h2>{leccion.titulo}</h2>
          <p className="nota" style={{ fontSize: 16, color: 'var(--suave)' }}>{leccion.resumen}</p>
          <div className="titulo-procedimiento" style={{ marginTop: 24 }}>
            Lo que vas a aprender
          </div>
          <ul className="fases">
            {leccion.teoria.map((t) => (
              <li key={t.titulo}>{t.titulo}</li>
            ))}
          </ul>
          <div className="titulo-procedimiento" style={{ marginTop: 20 }}>
            Cómo es la lección
          </div>
          <ol className="fases">
            <li>
              <b>Teoría</b>: {nTeoria} tarjetas cortas
            </li>
            <li>
              <b>Ejemplo resuelto</b>, paso a paso
            </li>
            <li>
              <b>Práctica</b>: 12 ejercicios de fácil a difícil, corregidos paso a paso
            </li>
          </ol>
          <p className="nota">
            Unos 25 minutos. Ten papel y boli: haz cada paso en el papel antes de escribirlo aquí. Durante la práctica
            puedes abrir la teoría cuando quieras.
          </p>
          <div className="botones">
            <button className="boton principal" autoFocus onClick={() => setFase('teoria')}>
              Empezar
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
        <div className="tarjeta" key={tarjeta}>
          <div className="puntos" aria-hidden>
            {leccion.teoria.map((_, i) => (
              <span key={i} className={i <= tarjeta ? 'activo' : ''} />
            ))}
          </div>
          <div className="contador-pasos">
            Teoría · {tarjeta + 1} de {nTeoria}
          </div>
          <h2>{leccion.teoria[tarjeta].titulo}</h2>
          <Tex t={leccion.teoria[tarjeta].texto} />
          <div className="botones">
            <button className="boton principal" autoFocus onClick={avanzar}>
              {tarjeta + 1 < nTeoria ? 'Siguiente' : 'Ver un ejemplo resuelto'}
            </button>
            {tarjeta > 0 && (
              <button className="boton fantasma" onClick={retroceder}>
                Anterior
              </button>
            )}
          </div>
          <p className="nota nota-teclado">También puedes usar las flechas del teclado.</p>
        </div>
      )}

      {fase === 'ejemplo' && (
        <div className="tarjeta ejemplo">
          <div className="contador-pasos">Ejemplo resuelto</div>
          <Tex t={leccion.ejemplo.enunciado} className="enunciado" />
          <div className="procedimiento">
            {leccion.ejemplo.pasos.slice(0, pasosVistos).map((p, i) => (
              <div className="paso-hecho" key={i}>
                <span className="num-paso">{i + 1}</span>
                <Tex t={p} />
              </div>
            ))}
          </div>
          {pasosVistos < nEjemplo && <p className="nota">Antes de ver el siguiente paso, intenta adivinarlo.</p>}
          <div className="botones">
            <button className="boton principal" autoFocus key={pasosVistos < nEjemplo ? 'a' : 'b'} onClick={avanzar}>
              {pasosVistos < nEjemplo ? `Siguiente paso (${pasosVistos + 1} de ${nEjemplo})` : 'Empezar a practicar'}
            </button>
            <button className="boton fantasma" onClick={retroceder}>
              Volver a la teoría
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
