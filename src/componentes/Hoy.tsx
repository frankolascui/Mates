import { useState } from 'react'
import { META_MINUTOS, dia, minutosDe, rachaActual, type Progreso } from '../progreso'
import { escribir, leer } from '../almacen'
import { Tangente } from './Figuras'
import { Dialogo } from './Panel'

/** Una sesión empezada y sin terminar */
export type EnCurso = { id: string; titulo: string; detalle: string; avance: number; abrir: () => void }

/** Algo que toca hacer hoy */
export type Tarea = { id: string; etiqueta: string; titulo: string; detalle: string; boton: string; abrir: () => void }

const LETRAS = ['D', 'L', 'M', 'X', 'J', 'V', 'S']

/** Últimos 7 días, con los que has estudiado marcados */
function Semana({ progreso }: { progreso: Progreso }) {
  return (
    <ol className="semana" aria-label="Últimos 7 días">
      {[-6, -5, -4, -3, -2, -1, 0].map((n) => {
        const fecha = dia(n)
        const hecho = (progreso.dias?.[fecha]?.ejercicios ?? 0) > 0
        return (
          <li key={n} className={(hecho ? 'hecho' : '') + (n === 0 ? ' hoy' : '')} aria-label={`${fecha}: ${hecho ? 'estudiaste' : 'sin estudiar'}`}>
            {LETRAS[new Date(fecha + 'T12:00').getDay()]}
          </li>
        )
      })}
    </ol>
  )
}

/** En iPhone conviene instalarla: Safari puede borrar los datos de las webs que no visitas. */
function AvisoInstalar() {
  const [visible, setVisible] = useState(
    () =>
      /iPhone|iPad/.test(navigator.userAgent) &&
      !(navigator as { standalone?: boolean }).standalone &&
      !leer('aviso-instalar'),
  )
  if (!visible) return null
  return (
    <div className="aviso-linea">
      <p>
        <b>Ponla en tu pantalla de inicio.</b> Pulsa Compartir y «Añadir a pantalla de inicio». Así no se borra tu progreso y
        funciona sin conexión.
      </p>
      <button
        className="boton pequeno"
        onClick={() => {
          escribir('aviso-instalar', 1)
          setVisible(false)
        }}
      >
        Vale
      </button>
    </div>
  )
}

/** La pantalla de cada día: qué toca ahora y qué viene después. */
export function Hoy({
  progreso,
  enCurso,
  tareas,
  guardadoOk,
  onTemario,
  onDescartar,
}: {
  progreso: Progreso
  enCurso: EnCurso[]
  tareas: Tarea[]
  guardadoOk: boolean
  onTemario: () => void
  onDescartar: (id: string) => void
}) {
  const [descartar, setDescartar] = useState<EnCurso | null>(null)
  const minutos = minutosDe(progreso, dia())
  const racha = rachaActual(progreso)
  // Lo que dejaste a medias va primero; si no hay nada, la primera tarea es la principal
  const principal = enCurso.length ? null : tareas[0]
  const despues = principal ? tareas.slice(1) : tareas

  return (
    <div className="mapa">
      <header className="cabecera">
        <h1>Hoy</h1>
        <div className="stats">
          <span>
            <b>{racha}</b> {racha === 1 ? 'día seguido' : 'días seguidos'}
          </span>
        </div>
      </header>

      <Tangente portada />

      <section className="meta-dia" aria-label="Objetivo de hoy">
        <div>
          <span>
            <b>{minutos}</b> de {META_MINUTOS} min
          </span>
          <Semana progreso={progreso} />
        </div>
        <div className="progreso-barra">
          <div style={{ width: `${Math.min(minutos / META_MINUTOS, 1) * 100}%` }} className={minutos >= META_MINUTOS ? 'completa' : ''} />
        </div>
      </section>

      {!guardadoOk && (
        <div className="aviso-linea alerta" role="alert">
          <p>
            <b>Este navegador no deja guardar.</b> Seguramente estás en modo privado: abre la app en una pestaña normal para no
            perder tu progreso.
          </p>
        </div>
      )}

      {enCurso.map((s) => (
        <section className="siguiente" key={s.id}>
          <div className="etiqueta-sup">Lo dejaste a medias</div>
          <h2>{s.titulo}</h2>
          <p>{s.detalle}</p>
          <div className="progreso-barra">
            <div style={{ width: `${s.avance * 100}%` }} />
          </div>
          <div className="botones">
            <button className="boton principal" onClick={s.abrir}>
              Continuar
            </button>
            <button className="boton fantasma" onClick={() => setDescartar(s)}>
              Descartar
            </button>
          </div>
        </section>
      ))}

      {principal && (
        <section className="siguiente">
          <div className="etiqueta-sup">{principal.etiqueta}</div>
          <h2>{principal.titulo}</h2>
          <p>{principal.detalle}</p>
          <div className="botones">
            <button className="boton principal" onClick={principal.abrir}>
              {principal.boton}
            </button>
          </div>
        </section>
      )}

      {despues.length > 0 && (
        <section className="bloque">
          <div className="bloque-cabecera">
            <h2>Después</h2>
          </div>
          <ol className="lista">
            {despues.map((t) => (
              <li key={t.id}>
                <button className="fila sin-anillo" onClick={t.abrir}>
                  <span className="t">
                    <b>{t.titulo}</b>
                    <small>{t.detalle}</small>
                  </span>
                  <span className="flecha" aria-hidden>
                    ›
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {!principal && !despues.length && !enCurso.length && (
        <section className="siguiente">
          <div className="etiqueta-sup">Al día</div>
          <h2>No te queda nada pendiente</h2>
          <p>Mañana miramos qué toca repasar. Si quieres seguir, practica cualquier habilidad desde Progreso.</p>
        </section>
      )}

      <button className="enlace" onClick={onTemario}>
        ¿En clase vais por otro tema? Elígelo en el temario
      </button>

      <AvisoInstalar />

      {descartar && (
        <Dialogo
          titulo={`¿Descartar «${descartar.titulo}»?`}
          onCerrar={() => setDescartar(null)}
          acciones={
            <>
              <button
                className="boton"
                onClick={() => {
                  onDescartar(descartar.id)
                  setDescartar(null)
                }}
              >
                Descartar
              </button>
              <button className="boton principal" onClick={() => setDescartar(null)}>
                Conservar
              </button>
            </>
          }
        >
          <p>Tendrás que empezar esta sesión de cero. El resto de tu progreso no cambia.</p>
        </Dialogo>
      )}
    </div>
  )
}
