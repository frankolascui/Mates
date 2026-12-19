import { ruta } from '../contenido/ruta'
import type { Progreso } from '../progreso'

export function Mapa({
  progreso,
  pendientes,
  onLeccion,
  onPrueba,
  onRepaso,
}: {
  progreso: Progreso
  pendientes: string[]
  onLeccion: (id: string) => void
  onPrueba: () => void
  onRepaso: () => void
}) {
  const hechas = Object.values(progreso.lecciones).filter((e) => e.completada).length
  const total = ruta.reduce((n, b) => n + b.lecciones.length + b.futuros.length, 0)

  return (
    <div className="mapa">
      <header className="cabecera">
        <div className="marca">
          <h1>Mates Excelsior</h1>
          <p>De las bases a 2º de Bachillerato, antes del verano.</p>
        </div>
        <div className="stats">
          <div>
            <b>{progreso.racha}</b>
            <span>{progreso.racha === 1 ? 'día de racha' : 'días de racha'}</span>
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

      <main className="contenido">
        {!progreso.pruebaHecha && (
          <section className="destacado">
            <div>
              <h2>Empieza por la prueba de nivel</h2>
              <p>
                14 ejercicios sobre las bases de la ESO. Detecta qué dominas y qué te frena, para que no pierdas tiempo
                repasando lo que ya sabes.
              </p>
            </div>
            <button className="boton principal" onClick={onPrueba}>
              Hacer la prueba
            </button>
          </section>
        )}

        {pendientes.length > 0 && (
          <section className="destacado repaso">
            <div>
              <h2>Repaso de hoy</h2>
              <p>
                {pendientes.length === 1 ? 'Toca repasar 1 tema' : `Tocan ${pendientes.length} temas`} para que no se
                te olviden.
              </p>
            </div>
            <button className="boton principal" onClick={onRepaso}>
              Repasar
            </button>
          </section>
        )}

        {ruta.map((bloque) => (
          <section className="bloque" key={bloque.id}>
            <div className="bloque-cabecera">
              <h2>{bloque.titulo}</h2>
              <span>{bloque.cuando}</span>
            </div>
            <ol className="camino">
              {bloque.lecciones.map((l, i) => {
                const e = progreso.lecciones[l.id]
                const etiqueta =
                  e?.diagnostico === 'reforzar' && !e.completada
                    ? 'A reforzar'
                    : e?.diagnostico === 'dominado'
                      ? 'Dominado'
                      : e?.completada
                        ? `Hecha · mejor ${e.mejor}%`
                        : 'Nueva'
                const clase = e?.completada ? 'hecha' : e?.diagnostico === 'reforzar' ? 'reforzar' : ''
                return (
                  <li key={l.id} className={clase}>
                    <button className="nodo" onClick={() => onLeccion(l.id)}>
                      <span className="circulo">{i + 1}</span>
                      <span className="texto">
                        <b>{l.titulo}</b>
                        <small>{l.resumen}</small>
                      </span>
                      <span className="etiqueta">{etiqueta}</span>
                    </button>
                  </li>
                )
              })}
              {bloque.futuros.map((f, i) => (
                <li key={f.titulo} className="futuro">
                  <div className="nodo">
                    <span className="circulo">{bloque.lecciones.length + i + 1}</span>
                    <span className="texto">
                      <b>{f.titulo}</b>
                      <small>{f.resumen}</small>
                    </span>
                    <span className="etiqueta">Próximamente</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
        <p className="pie">Tu progreso se guarda automáticamente.</p>
      </main>
    </div>
  )
}
