import { useState } from 'react'
import { ruta, todasLecciones } from '../contenido/ruta'
import { progresoVacio, type Progreso } from '../progreso'
import { Dialogo } from './Panel'

/** La lección recomendada: primero lo que la prueba marcó "a reforzar", luego lo que falte por hacer. */
export function siguienteLeccion(p: Progreso) {
  const pendientes = todasLecciones.filter((l) => !p.lecciones[l.id]?.completada)
  return pendientes.find((l) => p.lecciones[l.id]?.diagnostico === 'reforzar') ?? pendientes[0]
}

function CopiaSeguridad({
  progreso,
  onImportar,
  onCerrar,
}: {
  progreso: Progreso
  onImportar: (p: Progreso) => void
  onCerrar: () => void
}) {
  const [texto, setTexto] = useState(JSON.stringify(progreso))
  const [mensaje, setMensaje] = useState('')
  return (
    <Dialogo
      titulo="Copia de seguridad"
      onCerrar={onCerrar}
      acciones={
        <>
          <button
            className="boton fantasma"
            onClick={() => {
              try {
                const p = JSON.parse(texto)
                if (typeof p !== 'object' || p === null || typeof p.xp !== 'number' || typeof p.lecciones !== 'object')
                  throw new Error()
                onImportar({ ...progresoVacio(), ...p })
                onCerrar()
              } catch {
                setMensaje('Ese texto no es una copia válida.')
              }
            }}
          >
            Restaurar
          </button>
          <button
            className="boton principal"
            onClick={() =>
              navigator.clipboard
                .writeText(texto)
                .then(() => setMensaje('Copiado. Guárdalo donde quieras (por ejemplo, en una nota).'))
                .catch(() => setMensaje('No se pudo copiar. Selecciona el texto y cópialo a mano.'))
            }
          >
            Copiar
          </button>
        </>
      }
    >
      <p>
        Tu progreso se guarda en este navegador. Para pasarlo a otro dispositivo, copia este texto y pégalo allí en
        esta misma ventana. Después pulsa Restaurar.
      </p>
      <textarea id="copia" value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Progreso" />
      {mensaje && <p style={{ marginTop: 10, fontSize: 14 }}>{mensaje}</p>}
    </Dialogo>
  )
}

export function Mapa({
  progreso,
  pendientes,
  onLeccion,
  onPrueba,
  onRepaso,
  onImportar,
}: {
  progreso: Progreso
  pendientes: string[]
  onLeccion: (id: string) => void
  onPrueba: () => void
  onRepaso: () => void
  onImportar: (p: Progreso) => void
}) {
  const [copia, setCopia] = useState(false)
  const hechas = Object.values(progreso.lecciones).filter((e) => e.completada).length
  const total = ruta.reduce((n, b) => n + b.lecciones.length + b.futuros.length, 0)
  const sig = siguienteLeccion(progreso)
  let numero = 0

  return (
    <div className="mapa">
      <header className="cabecera">
        <div className="marca">
          <small>De las bases a 2º de Bachillerato</small>
          <h1>Mates Excelsior</h1>
        </div>
        <div className="stats">
          <div>
            <b>{progreso.racha}</b>
            <span>{progreso.racha === 1 ? 'día seguido' : 'días seguidos'}</span>
          </div>
          <div>
            <b>{progreso.xp}</b>
            <span>XP</span>
          </div>
          <div>
            <b>
              {hechas}/{total}
            </b>
            <span>temas</span>
          </div>
        </div>
      </header>

      {!progreso.pruebaHecha ? (
        <section className="siguiente">
          <div>
            <div className="etiqueta-sup">Empieza aquí</div>
            <h2>Prueba de nivel</h2>
            <p>
              14 ejercicios sobre las bases de la ESO, unos 30 minutos. Te dice qué dominas y qué te frena, para que
              no pierdas tiempo repasando lo que ya sabes.
            </p>
          </div>
          <div className="botones">
            <button className="boton principal" onClick={onPrueba}>
              Hacer la prueba
            </button>
            <button className="boton fantasma" onClick={() => onLeccion(todasLecciones[0].id)}>
              Prefiero empezar por la primera lección
            </button>
          </div>
        </section>
      ) : (
        sig && (
          <section className="siguiente">
            <div>
              <div className="etiqueta-sup">
                {progreso.lecciones[sig.id]?.diagnostico === 'reforzar' ? 'Siguiente · a reforzar' : 'Siguiente lección'}
              </div>
              <h2>{sig.titulo}</h2>
              <p>{sig.resumen}</p>
            </div>
            <div className="botones">
              <button className="boton principal" onClick={() => onLeccion(sig.id)}>
                Empezar
              </button>
            </div>
          </section>
        )
      )}

      {pendientes.length > 0 && (
        <div className="aviso-linea">
          <p>
            <b>Repaso de hoy.</b> {pendientes.length === 1 ? 'Toca repasar 1 tema' : `Tocan ${pendientes.length} temas`}{' '}
            para que no se te olviden. Unos 15 minutos.
          </p>
          <button className="boton" onClick={onRepaso}>
            Repasar
          </button>
        </div>
      )}

      {ruta.map((bloque) => (
        <section className="bloque" key={bloque.id}>
          <div className="bloque-cabecera">
            <h2>{bloque.titulo}</h2>
            <span>{bloque.cuando}</span>
          </div>
          <ol className="lista">
            {bloque.lecciones.map((l) => {
              numero++
              const e = progreso.lecciones[l.id]
              const [texto, clase] = e?.completada
                ? [e.diagnostico === 'dominado' && e.mejor === 100 ? 'Dominado' : `Hecha · ${e.mejor}%`, 'hecha']
                : e?.diagnostico === 'reforzar'
                  ? ['A reforzar', 'reforzar']
                  : sig?.id === l.id
                    ? ['Siguiente', 'siguiente-e']
                    : ['Sin empezar', '']
              return (
                <li key={l.id}>
                  <button className="fila" onClick={() => onLeccion(l.id)}>
                    <span className="n">{String(numero).padStart(2, '0')}</span>
                    <span className="t">
                      <b>{l.titulo}</b>
                      <small>{l.resumen}</small>
                    </span>
                    <span className={'estado ' + clase}>{texto}</span>
                  </button>
                </li>
              )
            })}
            {bloque.futuros.map((f) => {
              numero++
              return (
                <li key={f.titulo} className="futuro">
                  <div className="fila">
                    <span className="n">{String(numero).padStart(2, '0')}</span>
                    <span className="t">
                      <b>{f.titulo}</b>
                      <small>{f.resumen}</small>
                    </span>
                    <span className="estado">Próximamente</span>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ))}

      <footer className="pie">
        <span>El progreso se guarda en este navegador.</span>
        <button className="boton fantasma" onClick={() => setCopia(true)}>
          Copia de seguridad
        </button>
      </footer>
      {copia && <CopiaSeguridad progreso={progreso} onImportar={onImportar} onCerrar={() => setCopia(false)} />}
    </div>
  )
}
