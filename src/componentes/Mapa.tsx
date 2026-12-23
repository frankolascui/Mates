import { useState } from 'react'
import { ruta, todasLecciones } from '../contenido/ruta'
import type { EstadoLeccion, Progreso } from '../progreso'
import { exportarTodo, importarTodo } from '../almacen'
import { Dialogo } from './Panel'
import { PREGUNTAS_PRUEBA } from './Prueba'

/** Una sesión empezada y sin terminar */
export type EnCurso = { id: string; titulo: string; detalle: string; avance: number; abrir: () => void }

/** La lección recomendada: primero lo que la prueba marcó "a reforzar", luego lo que falte por hacer. */
function siguienteLeccion(p: Progreso) {
  const pendientes = todasLecciones.filter((l) => !p.lecciones[l.id]?.completada)
  return pendientes.find((l) => p.lecciones[l.id]?.diagnostico === 'reforzar') ?? pendientes[0]
}

function CopiaSeguridad({ onCerrar }: { onCerrar: () => void }) {
  const [texto, setTexto] = useState('')
  const [mensaje, setMensaje] = useState('')
  return (
    <Dialogo
      titulo="Pasar tu progreso a otro dispositivo"
      onCerrar={onCerrar}
      acciones={
        <>
          <button className="boton fantasma" onClick={onCerrar}>
            Cerrar
          </button>
          <button
            className="boton principal"
            disabled={!texto.trim()}
            onClick={() => {
              if (importarTodo(texto)) location.reload()
              else setMensaje('Ese texto no es una copia válida. No se ha cambiado nada.')
            }}
          >
            Restaurar
          </button>
        </>
      }
    >
      <p>1. En este dispositivo, copia tu progreso y envíatelo (por ejemplo, en una nota).</p>
      <button
        className="boton"
        style={{ margin: '12px 0 18px' }}
        onClick={() => {
          const copia = exportarTodo()
          Promise.resolve()
            .then(() => navigator.clipboard.writeText(copia))
            .then(() => setMensaje('Copiado. Ya puedes pegarlo donde quieras.'))
            .catch(() => {
              setTexto(copia)
              setMensaje('No se pudo copiar solo: selecciona el texto de la casilla y cópialo a mano.')
            })
        }}
      >
        Copiar mi progreso
      </button>
      <p>2. En el otro, pégalo aquí y pulsa Restaurar. Sustituye a lo que haya guardado allí.</p>
      <textarea id="copia" value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Pega aquí tu copia" placeholder="Pega aquí tu copia" />
      {mensaje && (
        <p role="status" className="mensaje-copia">
          {mensaje}
        </p>
      )}
    </Dialogo>
  )
}

/** Anillo con el mejor resultado de la lección */
function Anillo({ e, numero }: { e?: EstadoLeccion; numero: number }) {
  const pct = e?.completada ? e.mejor : 0
  return (
    <span className={'anillo' + (e?.completada ? ' hecha' : e?.diagnostico === 'reforzar' ? ' reforzar' : '')}>
      <svg viewBox="0 0 40 40" aria-hidden>
        <circle cx="20" cy="20" r="18" />
        {pct > 0 && <circle className="valor" cx="20" cy="20" r="18" pathLength={100} strokeDasharray={`${pct} 100`} />}
      </svg>
      {numero}
    </span>
  )
}

export function Mapa({
  progreso,
  pendientes,
  enCurso,
  guardadoOk,
  ultimaPrueba,
  onLeccion,
  onPrueba,
  onRepaso,
  onResultados,
  onDescartar,
}: {
  progreso: Progreso
  pendientes: string[]
  enCurso: EnCurso[]
  guardadoOk: boolean
  ultimaPrueba: { ok: number; total: number } | null
  onLeccion: (id: string) => void
  onPrueba: () => void
  onRepaso: () => void
  onResultados: () => void
  onDescartar: (id: string) => void
}) {
  const [copia, setCopia] = useState(false)
  const [descartar, setDescartar] = useState<EnCurso | null>(null)
  const hechas = todasLecciones.filter((l) => progreso.lecciones[l.id]?.completada).length
  const sig = siguienteLeccion(progreso)
  const abierta = (id: string) => enCurso.some((s) => s.id === id)
  const ofrecerPrueba = !progreso.pruebaHecha && !abierta('prueba')
  let numero = 0

  return (
    <div className="mapa">
      <header className="cabecera">
        <h1>Mates</h1>
        <div className="stats">
          <span>
            <b>{progreso.racha}</b> {progreso.racha === 1 ? 'día' : 'días'}
          </span>
          <span>
            <b>{progreso.xp}</b> XP
          </span>
        </div>
      </header>

      {!guardadoOk && (
        <div className="aviso-linea alerta" role="alert">
          <p>
            <b>Este navegador no deja guardar.</b> Seguramente estás en modo privado: abre la app en una pestaña normal
            para no perder tu progreso.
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

      {ofrecerPrueba && (
        <section className="siguiente">
          <div className="etiqueta-sup">Empieza aquí</div>
          <h2>Prueba de nivel</h2>
          <p>
            {PREGUNTAS_PRUEBA} preguntas y solo escribes el resultado. Al final ves cada error explicado y sabes por qué
            tema empezar. Puedes parar y seguir otro día.
          </p>
          <div className="botones">
            <button className="boton principal" onClick={onPrueba}>
              Hacer la prueba
            </button>
          </div>
        </section>
      )}

      {!ofrecerPrueba && enCurso.length === 0 && sig && (
        <section className="siguiente">
          <div className="etiqueta-sup">
            {progreso.lecciones[sig.id]?.diagnostico === 'reforzar' ? 'Siguiente, según tu prueba' : 'Siguiente lección'}
          </div>
          <h2>{sig.titulo}</h2>
          <p>{sig.resumen}</p>
          <div className="botones">
            <button className="boton principal" onClick={() => onLeccion(sig.id)}>
              Empezar
            </button>
          </div>
        </section>
      )}

      {pendientes.length > 0 && !abierta('repaso') && (
        <div className="aviso-linea">
          <p>
            <b>Repaso de hoy.</b> {pendientes.length === 1 ? 'Toca 1 tema' : `Tocan ${pendientes.length} temas`}, 10
            ejercicios.
          </p>
          <button className="boton pequeno" onClick={onRepaso}>
            Repasar
          </button>
        </div>
      )}

      {ultimaPrueba && (
        <div className="aviso-linea">
          <p>
            <b>Tu prueba de nivel.</b> {ultimaPrueba.ok} de {ultimaPrueba.total} bien.
          </p>
          <button className="boton pequeno" onClick={onResultados}>
            {ultimaPrueba.ok < ultimaPrueba.total ? 'Ver errores' : 'Ver'}
          </button>
        </div>
      )}

      {progreso.pruebaHecha && !ultimaPrueba && !abierta('prueba') && (
        <div className="aviso-linea">
          <p>
            <b>Nueva prueba de nivel.</b> Más preguntas y con tus errores explicados.
          </p>
          <button className="boton pequeno" onClick={onPrueba}>
            Repetirla
          </button>
        </div>
      )}

      {ruta.map((bloque) =>
        bloque.lecciones.length ? (
          <section className="bloque" key={bloque.id}>
            <div className="bloque-cabecera">
              <h2>{bloque.titulo}</h2>
              <span>
                {hechas} de {bloque.lecciones.length} hechas
              </span>
            </div>
            <ol className="lista">
              {bloque.lecciones.map((l) => {
                numero++
                const e = progreso.lecciones[l.id]
                const [texto, clase] = abierta(`leccion-${l.id}`)
                  ? ['A medias', 'siguiente-e']
                  : e?.completada
                    ? [`${e.mejor}%`, 'hecha']
                    : e?.diagnostico === 'reforzar'
                      ? ['A reforzar', 'reforzar']
                      : ['', '']
                return (
                  <li key={l.id}>
                    <button className="fila" onClick={() => onLeccion(l.id)}>
                      <Anillo e={e} numero={numero} />
                      <span className="t">
                        <b>{l.titulo}</b>
                        <small>{l.resumen}</small>
                      </span>
                      {texto && <span className={'estado ' + clase}>{texto}</span>}
                    </button>
                  </li>
                )
              })}
            </ol>
          </section>
        ) : (
          <details className="bloque futuro" key={bloque.id}>
            <summary>
              <h2>{bloque.titulo}</h2>
              <span>{bloque.futuros.length} temas, próximamente</span>
            </summary>
            <ol>
              {bloque.futuros.map((f) => (
                <li key={f.titulo}>
                  <b>{f.titulo}</b>
                  <small>{f.resumen}</small>
                </li>
              ))}
            </ol>
          </details>
        ),
      )}

      <footer className="pie">
        <span>Todo se guarda en este dispositivo.</span>
        <button className="enlace" onClick={() => setCopia(true)}>
          Pasar a otro dispositivo
        </button>
      </footer>

      {copia && <CopiaSeguridad onCerrar={() => setCopia(false)} />}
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
          <p>Se borrarán las respuestas de esta sesión. El resto de tu progreso no cambia.</p>
        </Dialogo>
      )}
    </div>
  )
}
