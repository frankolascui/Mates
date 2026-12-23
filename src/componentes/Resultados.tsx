import { useState } from 'react'
import { leccionPorId, todasLecciones } from '../contenido/ruta'
import { diagnosticar, esCorrecta, estaRespondida, preguntaFinal, textoRespuesta, type Respuesta } from '../respuesta'
import { Procedimiento } from './Procedimiento'
import type { Item, Resultado } from './Sesion'
import { Tex } from './Tex'

export type PruebaEntregada = { fecha: string; items: Item[]; respuestas: (Respuesta | null)[] }

/** Con 3 de 4 bien damos el tema por dominado: un despiste no obliga a repetirlo entero. */
export const MINIMO_DOMINADO = 3

/** Aciertos por tema */
export function porTema(p: PruebaEntregada) {
  return todasLecciones
    .map((l) => {
      const suyas = p.items.map((it, k) => ({ it, k })).filter(({ it }) => it.leccionId === l.id)
      return { leccion: l, n: suyas.length, ok: suyas.filter(({ it, k }) => esCorrecta(it.ejercicio, p.respuestas[k] ?? undefined)).length }
    })
    .filter((t) => t.n > 0)
}

/** Una pregunta de la prueba: lo que pusiste, lo correcto, qué ha pasado y cómo se hace. */
function PreguntaCorregida({ item, respuesta, numero }: { item: Item; respuesta?: Respuesta; numero: number }) {
  const e = item.ejercicio
  const bien = esCorrecta(e, respuesta)
  const contestada = estaRespondida(e, respuesta) && !respuesta?.nose
  const d = bien || !contestada ? null : diagnosticar(e, respuesta)
  const concepto = !e.final
  return (
    <article className={'corregida ' + (bien ? 'bien' : 'mal')}>
      <div className="corregida-cabecera">
        <span>Pregunta {numero}</span>
        <span className={'estado ' + (bien ? 'hecha' : 'fallada')}>{bien ? 'Bien' : contestada ? 'Fallada' : 'En blanco'}</span>
      </div>
      <Tex t={e.enunciado} className="corregida-enunciado" />
      <div className="comparar">
        <div className={bien ? 'ok' : 'no'}>
          <span>Tu respuesta</span>
          <Tex t={textoRespuesta(e, respuesta ?? {})} />
        </div>
        {!bien && (
          <div className="ok">
            <span>Correcta</span>
            <Tex t={textoRespuesta(e, 'correcta')} />
          </div>
        )}
      </div>
      {d && (
        <div className="motivo">
          <strong>{concepto ? 'Por qué' : d.seguro ? 'Qué ha fallado' : 'Lo más probable'}</strong>
          <Tex t={d.texto} />
        </div>
      )}
      {!contestada && concepto && (
        <div className="motivo">
          <strong>Por qué</strong>
          <Tex t={preguntaFinal(e).solucion} />
        </div>
      )}
      {e.final && (
        <details>
          <summary>Ver cómo se hace, paso a paso</summary>
          <Procedimiento pasos={e.pasos} />
        </details>
      )}
    </article>
  )
}

export function ResultadoPrueba({
  prueba,
  onVolver,
  onLeccion,
  onRepetir,
}: {
  prueba: PruebaEntregada
  onVolver: () => void
  onLeccion: (id: string) => void
  onRepetir: () => void
}) {
  const [todas, setTodas] = useState(false)
  const temas = porTema(prueba)
  const ok = temas.reduce((n, t) => n + t.ok, 0)
  const total = prueba.items.length
  const primero = temas.find((t) => t.ok < MINIMO_DOMINADO)

  return (
    <div className="resumen">
      <div className="sesion-cabecera">
        <button className="icono" aria-label="Volver al mapa" onClick={onVolver}>
          ✕
        </button>
        <span className="leccion-nombre">Prueba de nivel · {prueba.fecha.split('-').reverse().join('/')}</span>
      </div>
      <div className="nota-grande">
        {ok}
        <small>/{total}</small>
      </div>
      <p className="mensaje-final">
        {primero
          ? `Empieza por «${primero.leccion.titulo}»: es el primer tema que te está frenando.`
          : 'Dominas las bases. Repasa los fallos sueltos y estarás listo para 1º.'}
      </p>
      <ul className="detalle">
        {temas.map((t) => (
          <li key={t.leccion.id}>
            <span>{t.leccion.titulo}</span>
            <span className="marcas" aria-label={`${t.ok} de ${t.n}`}>
              {Array.from({ length: t.n }, (_, k) => (
                <i key={k} className={k < t.ok ? 'si' : ''} />
              ))}
              <b>
                {t.ok}/{t.n}
              </b>
            </span>
          </li>
        ))}
      </ul>
      <div className="botones">
        {primero && (
          <button className="boton principal" onClick={() => onLeccion(primero.leccion.id)}>
            Empezar por aquí
          </button>
        )}
        <button className="boton" onClick={onVolver}>
          Ir al mapa
        </button>
      </div>

      <div className="titulo-seccion">
        <h2>{ok === total ? 'Todas bien' : todas ? 'Todas las preguntas' : 'Tus errores'}</h2>
        {ok > 0 && ok < total && (
          <button className="boton pequeno" onClick={() => setTodas(!todas)}>
            {todas ? 'Solo errores' : 'Ver todas'}
          </button>
        )}
      </div>
      {temas.map((t) => {
        const suyas = prueba.items
          .map((item, k) => ({ item, k, r: prueba.respuestas[k] ?? undefined }))
          .filter(({ item, r }) => item.leccionId === t.leccion.id && (todas || !esCorrecta(item.ejercicio, r)))
        if (!suyas.length) return null
        return (
          <section key={t.leccion.id} className="errores-tema">
            <div className="errores-tema-cabecera">
              <h3>{t.leccion.titulo}</h3>
              <button className="enlace" onClick={() => onLeccion(t.leccion.id)}>
                Ir a la lección
              </button>
            </div>
            {suyas.map(({ item, k, r }) => (
              <PreguntaCorregida key={k} item={item} respuesta={r} numero={k + 1} />
            ))}
          </section>
        )
      })}
      <div className="botones">
        <button className="boton fantasma" onClick={onRepetir}>
          Repetir la prueba con preguntas nuevas
        </button>
      </div>
    </div>
  )
}

/** Resultado de una lección o de un repaso, con los ejercicios fallados. */
export function ResumenSesion({
  titulo,
  items,
  resultados,
  xp,
  onVolver,
  onRepetir,
}: {
  titulo: string
  items: Item[]
  resultados: Resultado[]
  xp: number
  onVolver: () => void
  onRepetir?: () => void
}) {
  const ok = resultados.filter((r) => r.acierto).length
  const pct = Math.round((ok / resultados.length) * 100)
  const mensaje =
    pct >= 90
      ? 'Excelente. Esto ya lo dominas.'
      : pct >= 70
        ? 'Buen trabajo. Un repaso más y quedará fijo.'
        : pct >= 50
          ? 'Vas por buen camino. Mira abajo dónde has fallado y repítela en un par de días.'
          : 'Lee abajo dónde has fallado, repasa la teoría y vuelve a intentarlo.'
  const falladas = resultados.map((r, k) => ({ r, k })).filter(({ r }) => !r.acierto)

  return (
    <div className="resumen">
      <div className="sesion-cabecera">
        <button className="icono" aria-label="Volver al mapa" onClick={onVolver}>
          ✕
        </button>
        <span className="leccion-nombre">{titulo}</span>
      </div>
      <div className="nota-grande">
        {ok}
        <small>/{resultados.length}</small>
      </div>
      <p className="mensaje-final">{mensaje}</p>
      <p className="sub">Ejercicios sin fallos. Has ganado {xp} XP.</p>
      <div className="botones">
        <button className="boton principal" onClick={onVolver}>
          Volver al mapa
        </button>
        {onRepetir && pct < 80 && (
          <button className="boton" onClick={onRepetir}>
            Repetir la lección
          </button>
        )}
      </div>
      {falladas.length > 0 && (
        <>
          <div className="titulo-seccion">
            <h2>Tus errores</h2>
          </div>
          {falladas.map(({ r, k }) => (
            <article className="corregida mal" key={k}>
              <div className="corregida-cabecera">
                <span>{leccionPorId(r.leccionId)?.titulo}</span>
              </div>
              <Tex t={items[k].ejercicio.enunciado} className="corregida-enunciado" />
              <Procedimiento pasos={items[k].ejercicio.pasos} fallos={r.fallos} respuestas={r.respuestas} />
            </article>
          ))}
        </>
      )}
    </div>
  )
}
