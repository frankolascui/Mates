import { useState } from 'react'
import { ruta } from '../../contenido/ruta'
import { leer, useGuardado } from '../../almacen'
import type { Nota } from '../../examen'
import type { Progreso } from '../../progreso'
import { MarcoHerramienta } from './Marco'

const TAMANOS: [number, string][] = [
  [5, 'Corto, unos 25 min'],
  [10, 'Completo, unos 50 min'],
]

/** Elegir temas y tamaño, y ver las notas anteriores */
export function PrepararExamen({
  progreso,
  onSalir,
  onEmpezar,
  onVerUltimo,
}: {
  progreso: Progreso
  onSalir: () => void
  onEmpezar: (temas: string[], n: number) => void
  onVerUltimo: () => void
}) {
  // La primera vez, los temas que ya has hecho
  const [temas, setTemas] = useGuardado<string[]>('examen-temas', () =>
    ruta.flatMap((b) => b.lecciones).filter((l) => progreso.lecciones[l.id]?.completada).map((l) => l.id),
  )
  const [n, setN] = useState(10)
  const notas = leer<Nota[]>('examenes') ?? []
  const alternar = (id: string) => setTemas(temas.includes(id) ? temas.filter((t) => t !== id) : [...temas, id])
  return (
    <MarcoHerramienta titulo="Simulacro de examen" onSalir={onSalir}>
      <p className="sub">Elige los temas que te entran. Sin pistas y con reloj: al entregar tienes tu nota y cada error explicado.</p>
      {ruta
        .filter((b) => b.lecciones.length)
        .map((b) => {
          const ids = b.lecciones.map((l) => l.id)
          const todos = ids.every((id) => temas.includes(id))
          return (
            <section key={b.id} className="elegir-temas">
              <div className="bloque-cabecera">
                <h2>{b.titulo}</h2>
                <button className="enlace" onClick={() => setTemas(todos ? temas.filter((t) => !ids.includes(t)) : [...new Set([...temas, ...ids])])}>
                  {todos ? 'Quitar todos' : 'Todos'}
                </button>
              </div>
              <div className="fichas">
                {b.lecciones.map((l) => (
                  <button key={l.id} role="checkbox" aria-checked={temas.includes(l.id)} className={'ficha' + (temas.includes(l.id) ? ' elegida' : '')} onClick={() => alternar(l.id)}>
                    {l.titulo}
                  </button>
                ))}
              </div>
            </section>
          )
        })}
      <section className="elegir-temas">
        <div className="bloque-cabecera">
          <h2>Tamaño</h2>
        </div>
        <div className="fichas" role="radiogroup" aria-label="Tamaño del examen">
          {TAMANOS.map(([t, texto]) => (
            <button key={t} role="radio" aria-checked={n === t} className={'ficha' + (n === t ? ' elegida' : '')} onClick={() => setN(t)}>
              {t} preguntas · {texto}
            </button>
          ))}
        </div>
      </section>
      <div className="botones">
        <button className="boton principal" disabled={!temas.length} onClick={() => onEmpezar(temas, n)}>
          {temas.length ? 'Empezar el examen' : 'Elige al menos un tema'}
        </button>
      </div>
      {temas.length > n && <p className="nota">Has elegido {temas.length} temas para {n} preguntas: algunos no saldrán.</p>}
      {notas.length > 0 && (
        <section className="bloque">
          <div className="bloque-cabecera">
            <h2>Tus notas</h2>
            <button className="enlace" onClick={onVerUltimo}>
              Ver el último
            </button>
          </div>
          <ul className="detalle compacto">
            {[...notas].reverse().slice(0, 8).map((x, k) => (
              <li key={k}>
                <span>
                  {x.fecha.split('-').reverse().join('/')} · {x.preguntas} preguntas, {x.lecciones.length === 1 ? '1 tema' : `${x.lecciones.length} temas`}
                </span>
                <b className={x.nota >= 5 ? 'aprobado' : 'suspenso'}>{String(x.nota).replace('.', ',')}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
    </MarcoHerramienta>
  )
}
