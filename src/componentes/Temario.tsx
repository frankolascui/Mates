import { ruta } from '../contenido/ruta'
import { cajaDe, type Progreso } from '../progreso'
import { Dominio } from './Dominio'
import { TexLinea } from './Tex'

/** Todo el camino, de las bases a 2º de Bachillerato. */
export function Temario({
  progreso,
  aMedias,
  onLeccion,
}: {
  progreso: Progreso
  aMedias: (id: string) => boolean
  onLeccion: (id: string) => void
}) {
  return (
    <div className="mapa">
      <header className="cabecera">
        <h1>Temario</h1>
      </header>
      {ruta.map((bloque) =>
        bloque.lecciones.length ? (
          <section className="bloque" key={bloque.id}>
            <div className="bloque-cabecera">
              <h2>{bloque.titulo}</h2>
              <span>
                {bloque.lecciones.filter((l) => progreso.lecciones[l.id]?.completada).length} de {bloque.lecciones.length} hechas
              </span>
            </div>
            <ol className="lista">
              {bloque.lecciones.map((l) => {
                const e = progreso.lecciones[l.id]
                const estado = aMedias(l.id) ? 'A medias' : e?.completada ? 'Hecha' : e?.diagnostico === 'reforzar' ? 'A reforzar' : ''
                return (
                  <li key={l.id}>
                    <button className="fila" onClick={() => onLeccion(l.id)}>
                      <span className={'simbolo' + (e?.completada ? ' hecha' : '')} aria-hidden>
                        <TexLinea t={`$${l.simbolo}$`} />
                      </span>
                      <span className="t">
                        <b>{l.titulo}</b>
                        <small>
                          {estado && <span className={'estado' + (estado === 'A reforzar' ? ' reforzar' : estado === 'A medias' ? ' siguiente-e' : '')}>{estado}. </span>}
                          {l.resumen}
                        </small>
                      </span>
                      <span className="tres" aria-hidden>
                        {[1, 2, 3].map((n) => (
                          <Dominio key={n} caja={cajaDe(progreso, l.id, n)} soloBarras />
                        ))}
                      </span>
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
    </div>
  )
}
