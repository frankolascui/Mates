import { useState } from 'react'
import { leccionPorId, todasLecciones } from '../contenido/ruta'
import { diagnosticar, esConcepto, esCorrecta, estaRespondida, preguntaFinal, textoRespuesta, type Respuesta } from '../respuesta'
import { cajaDe, type Progreso } from '../progreso'
import { Dominio } from './Dominio'
import { Procedimiento } from './Procedimiento'
import type { Item, Resultado } from '../practica'
import { Tex } from './Tex'
import { calificar } from '../examen'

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
export function PreguntaCorregida({
  item,
  respuesta,
  titulo,
  estado,
}: {
  item: Item
  respuesta?: Respuesta
  titulo: string
  /** Sustituye a «Fallada» */
  estado?: string
}) {
  const e = item.ejercicio
  const bien = esCorrecta(e, respuesta)
  const contestada = estaRespondida(e, respuesta) && !respuesta?.nose
  const d = bien || !contestada ? null : diagnosticar(e, respuesta)
  const concepto = esConcepto(e)
  return (
    <article className={'corregida ' + (bien ? 'bien' : 'mal')}>
      <div className="corregida-cabecera">
        <span>{titulo}</span>
        <span className={'estado ' + (bien ? 'hecha' : 'fallada')}>{estado ?? (bien ? 'Bien' : contestada ? 'Fallada' : 'En blanco')}</span>
      </div>
      <Tex t={e.enunciado} className="corregida-enunciado" />
      <div className="comparar">
        {/* Si acertó con pistas, no hay respuesta equivocada que enseñar */}
        {(contestada || !estado) && (
          <div className={bien ? 'ok' : 'no'}>
            <span>Tu respuesta</span>
            <Tex t={textoRespuesta(e, respuesta ?? {})} />
          </div>
        )}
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
      {!concepto && (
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
  examen = false,
  onVolver,
  onLeccion,
  onRepetir,
}: {
  prueba: PruebaEntregada
  /** Un simulacro se califica sobre 10 */
  examen?: boolean
  onVolver: () => void
  onLeccion: (id: string) => void
  onRepetir: () => void
}) {
  const [todas, setTodas] = useState(false)
  const temas = porTema(prueba)
  const ok = temas.reduce((n, t) => n + t.ok, 0)
  const total = prueba.items.length
  // En la prueba de nivel, el primer tema que falla; en un examen, el que más puntos ha quitado
  const primero = examen
    ? temas.filter((t) => t.ok < t.n).sort((a, b) => b.n - b.ok - (a.n - a.ok))[0]
    : temas.find((t) => t.ok < MINIMO_DOMINADO)
  const nota = calificar(ok, total)

  return (
    <div className="resumen">
      <div className="sesion-cabecera">
        <button className="icono" aria-label="Volver" onClick={onVolver}>
          ✕
        </button>
        <span className="leccion-nombre">{examen ? 'Simulacro de examen' : 'Prueba de nivel'} · {prueba.fecha.split('-').reverse().join('/')}</span>
      </div>
      <div className="nota-grande">
        {examen ? String(nota).replace('.', ',') : ok}
        <small>/{examen ? 10 : total}</small>
      </div>
      {examen && (
        <p className="sub">
          {ok} de {total} bien
        </p>
      )}
      <p className="mensaje-final">
        {examen
          ? primero
            ? `Lo que más puntos te ha quitado: «${primero.leccion.titulo}». Repásalo antes de repetir el examen.`
            : 'Todo bien. Sube la dificultad: mete más temas en el siguiente.'
          : primero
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
            {examen ? 'Repasar ese tema' : 'Empezar por aquí'}
          </button>
        )}
        <button className="boton" onClick={onVolver}>
          Volver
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
              <PreguntaCorregida key={k} item={item} respuesta={r} titulo={`Pregunta ${k + 1}`} />
            ))}
          </section>
        )
      })}
      <div className="botones">
        <button className="boton fantasma" onClick={onRepetir}>
          {examen ? 'Hacer otro examen' : 'Repetir la prueba con preguntas nuevas'}
        </button>
      </div>
    </div>
  )
}

/** Resultado de una lección o de un repaso: qué te sale ya solo y qué se te ha resistido. */
export function ResumenSesion({
  titulo,
  items,
  resultados,
  xp,
  progreso,
  onVolver,
}: {
  titulo: string
  items: Item[]
  resultados: Resultado[]
  xp: number
  progreso: Progreso
  onVolver: () => void
}) {
  const hechos = resultados.map((r, k) => ({ r, item: items[k], k }))
  const ok = resultados.filter((r) => r.acierto).length
  const falladas = hechos.filter(({ r }) => !r.acierto)
  // Habilidades trabajadas, en el orden del temario
  const habilidades = todasLecciones.flatMap((l) =>
    ([1, 2, 3] as const)
      .filter((nivel) => hechos.some(({ item }) => item.leccionId === l.id && item.nivel === nivel))
      .map((nivel) => ({ l, nivel })),
  )
  const mal = hechos.filter(({ r, item }) => r.nota === 'mal' && item.modo === 'solo').length
  const mensaje =
    ok === resultados.length
      ? 'Todo a la primera. La app te lo volverá a preguntar dentro de unos días para que no se te olvide.'
      : mal === 0
        ? 'Buen trabajo, con algún tropiezo por el camino. Mira abajo dónde estuvo cada uno.'
        : 'Los que has fallado te esperan mañana en tu plan. Mira ahora qué pasó en cada uno.'

  return (
    <div className="resumen">
      <div className="sesion-cabecera">
        <button className="icono" aria-label="Volver" onClick={onVolver}>
          ✕
        </button>
        <span className="leccion-nombre">{titulo}</span>
      </div>
      <div className="nota-grande">
        {ok}
        <small>/{resultados.length}</small>
      </div>
      <p className="sub">a la primera y sin ayuda{xp > 0 && ` · +${xp} XP`}</p>
      <p className="mensaje-final">{mensaje}</p>
      {habilidades.length > 0 && (
        <ul className="detalle">
          {habilidades.map(({ l, nivel }) => (
            <li key={l.id + nivel}>
              <span>{l.habilidades[nivel - 1]}</span>
              <Dominio caja={cajaDe(progreso, l.id, nivel)} />
            </li>
          ))}
        </ul>
      )}
      <div className="botones">
        <button className="boton principal" autoFocus onClick={onVolver}>
          Continuar
        </button>
      </div>
      {falladas.length > 0 && (
        <>
          <div className="titulo-seccion">
            <h2>Para mirar con calma</h2>
          </div>
          {falladas.map(({ r, item, k }) =>
            item.modo === 'solo' ? (
              <PreguntaCorregida
                key={k}
                item={item}
                respuesta={r.respuesta ?? undefined}
                titulo={leccionPorId(item.leccionId)?.titulo ?? ''}
                estado={r.nota === 'ayuda' ? 'Con ayuda' : 'Fallada'}
              />
            ) : (
              <article className="corregida mal" key={k}>
                <div className="corregida-cabecera">
                  <span>{leccionPorId(item.leccionId)?.titulo}</span>
                </div>
                <Tex t={item.ejercicio.enunciado} className="corregida-enunciado" />
                <Procedimiento pasos={item.ejercicio.pasos} fallos={r.fallos} respuestas={r.respuestas} />
              </article>
            ),
          )}
        </>
      )}
    </div>
  )
}
