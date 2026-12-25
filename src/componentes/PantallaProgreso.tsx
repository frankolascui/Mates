import { useState } from 'react'
import { leccionPorId, ruta } from '../contenido/ruta'
import type { Leccion } from '../tipos'
import {
  CAJA_DOMINADA,
  META_MINUTOS,
  cajaDe,
  dia,
  erroresPendientes,
  minutosDe,
  type Causa,
  type Progreso,
} from '../progreso'
import type { Nivel } from '../practica'
import { CopiaSeguridad } from './CopiaSeguridad'
import { Dominio } from './Dominio'
import { PreguntaCorregida } from './Resultados'

const CAUSAS: Record<Causa, [string, string]> = {
  concepto: ['No sabía cómo hacerlo', 'Tu cuello de botella es el método. Repasa la teoría del tema antes de seguir practicando.'],
  calculo: ['Cálculo o signo', 'Sabes hacerlo, pero se te escapan las cuentas. Escribe una línea por operación y revisa los signos antes de responder.'],
  paso: ['Me salté un paso', 'Vas demasiado rápido. Escribe todos los pasos, también los que te parecen obvios.'],
  lectura: ['Leí mal', 'Antes de calcular, copia el enunciado en tu hoja y subraya qué te piden.'],
}

/** Minutos de estudio de los últimos 7 días */
function GraficoSemana({ progreso }: { progreso: Progreso }) {
  const dias = [-6, -5, -4, -3, -2, -1, 0].map((n) => {
    const fecha = dia(n)
    return { fecha, hoy: n === 0, min: minutosDe(progreso, fecha), letra: new Date(fecha + 'T12:00').toLocaleDateString('es', { weekday: 'short' }) }
  })
  const tope = Math.max(META_MINUTOS * 1.25, ...dias.map((d) => d.min))
  return (
    <div className="grafico" role="img" aria-label={dias.map((d) => `${d.letra}: ${d.min} minutos`).join(', ')}>
      <div className="grafico-area">
        <span className="linea-meta" style={{ bottom: `${(META_MINUTOS / tope) * 100}%` }}>
          <small>{META_MINUTOS} min</small>
        </span>
        {dias.map((d) => (
          <div key={d.fecha} className="barra-dia">
            {d.min > 0 && <small>{d.min}</small>}
            <i style={{ height: `${(d.min / tope) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="grafico-dias">
        {dias.map((d) => (
          <small key={d.fecha} className={d.hoy ? 'hoy' : ''}>
            {d.hoy ? 'hoy' : d.letra}
          </small>
        ))}
      </div>
    </div>
  )
}

/** Dónde estás: habilidades, tiempo, por qué fallas y tus errores pendientes. */
export function PantallaProgreso({
  progreso,
  ultimaPrueba,
  onPracticar,
  onRehacer,
  onPrueba,
  onResultados,
}: {
  progreso: Progreso
  ultimaPrueba: { ok: number; total: number } | null
  onPracticar: (leccionId: string, nivel: Nivel) => void
  onRehacer: () => void
  onPrueba: () => void
  onResultados: () => void
}) {
  const [copia, setCopia] = useState(false)
  const [verErrores, setVerErrores] = useState(false)
  const bloques = ruta.filter((b) => b.lecciones.length)
  const dominadas = (ls: Leccion[]) => ls.reduce((n, l) => n + [1, 2, 3].filter((k) => cajaDe(progreso, l.id, k) >= CAJA_DOMINADA).length, 0)
  // Abierto el bloque en el que estás
  const actual = bloques.find((b) => b.lecciones.some((l) => !progreso.lecciones[l.id]?.completada)) ?? bloques[0]
  const errores = [...erroresPendientes(progreso)].reverse()
  const conCausa = (progreso.errores ?? []).filter((e) => e.causa)
  const causas = (Object.keys(CAUSAS) as Causa[])
    .map((id) => ({ id, n: conCausa.filter((e) => e.causa === id).length }))
    .sort((a, b) => b.n - a.n)

  return (
    <div className="mapa">
      <header className="cabecera">
        <h1>Progreso</h1>
        <div className="stats">
          <span>
            <b>{progreso.xp}</b> XP
          </span>
        </div>
      </header>

      <section className="bloque primero">
        <div className="bloque-cabecera">
          <h2>Esta semana</h2>
        </div>
        <GraficoSemana progreso={progreso} />
      </section>

      <section className="bloque">
        <div className="bloque-cabecera">
          <h2>Tus errores</h2>
          <span>{errores.length ? `${errores.length} por rehacer` : 'Ninguno pendiente'}</span>
        </div>
        {errores.length > 0 ? (
          <>
            <p className="sub">Rehazlos desde cero en tu hoja. Cuando uno te sale sin ayuda, desaparece de aquí.</p>
            <div className="botones junto">
              <button className="boton principal" onClick={onRehacer}>
                Rehacer {Math.min(errores.length, 5)}
              </button>
              <button className="boton" aria-expanded={verErrores} onClick={() => setVerErrores(!verErrores)}>
                {verErrores ? 'Ocultar' : 'Ver qué fallé'}
              </button>
            </div>
            {verErrores &&
              errores.map((e) => (
                <PreguntaCorregida
                  key={e.id}
                  item={e.item}
                  respuesta={e.respuesta ?? undefined}
                  titulo={leccionPorId(e.item.leccionId)?.titulo ?? ''}
                  estado={e.fecha.slice(5).split('-').reverse().join('/')}
                />
              ))}
          </>
        ) : (
          <p className="sub">Aquí se guarda cada ejercicio que falles, para rehacerlo otro día.</p>
        )}
        {conCausa.length >= 3 && (
          <div className="causas-resumen">
            <h3>Por qué fallas</h3>
            {causas.map(({ id, n }) => (
              <div key={id} className="causa">
                <span>{CAUSAS[id][0]}</span>
                <span className="progreso-barra" aria-hidden>
                  <div style={{ width: `${(n / conCausa.length) * 100}%` }} />
                </span>
                <b>{n}</b>
              </div>
            ))}
            <p className="consejo">{CAUSAS[causas[0].id][1]}</p>
          </div>
        )}
      </section>

      <section className="bloque">
        <div className="bloque-cabecera">
          <h2>Habilidades</h2>
        </div>
        <p className="sub">Se dominan acertándolas sin ayuda en días distintos. Toca una para practicarla.</p>
        {bloques.map((b) => (
          <details key={b.id} className="bloque-habilidades" open={b === actual}>
            <summary>
              <b>{b.titulo}</b>
              <span>
                {dominadas(b.lecciones)} de {b.lecciones.length * 3} dominadas
              </span>
            </summary>
            {b.lecciones.map((l) => (
              <div className="grupo-habilidades" key={l.id}>
                <h3>{l.titulo}</h3>
                {l.habilidades.map((h, k) => (
                  <button key={h} className="fila-habilidad" onClick={() => onPracticar(l.id, (k + 1) as Nivel)}>
                    <span>{h}</span>
                    <Dominio caja={cajaDe(progreso, l.id, k + 1)} />
                  </button>
                ))}
              </div>
            ))}
          </details>
        ))}
      </section>

      <section className="bloque">
        <div className="bloque-cabecera">
          <h2>Prueba de nivel</h2>
          {ultimaPrueba && (
            <span>
              {ultimaPrueba.ok} de {ultimaPrueba.total} bien
            </span>
          )}
        </div>
        <div className="botones junto">
          {ultimaPrueba && (
            <button className="boton" onClick={onResultados}>
              Ver resultados
            </button>
          )}
          <button className="boton" onClick={onPrueba}>
            {ultimaPrueba ? 'Repetir la prueba' : 'Hacer la prueba'}
          </button>
        </div>
      </section>

      <footer className="pie">
        <span>Todo se guarda en este dispositivo.</span>
        <button className="enlace" onClick={() => setCopia(true)}>
          Pasar a otro dispositivo
        </button>
      </footer>
      {copia && <CopiaSeguridad onCerrar={() => setCopia(false)} />}
    </div>
  )
}
