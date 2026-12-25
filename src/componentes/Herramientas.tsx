export type IdHerramienta = 'examen' | 'calculo' | 'resolutor' | 'graficas' | 'formulario'

const LISTA: [IdHerramienta, string, string, string][] = [
  ['examen', 'Simulacro de examen', 'Eliges los temas, corre el reloj y al final tienes tu nota con los errores explicados.', 'M7 3h7l4 4v14H7z M14 3v4h4 M10 13l2 2 3-4'],
  ['calculo', 'Cálculo rápido', '60 segundos de cuentas de cabeza. Signos, tablas, cuadrados, logaritmos y fracciones.', 'M13 3L5 14h6l-1 7 8-11h-6z'],
  ['resolutor', 'Resolutor paso a paso', 'Mete tu ejercicio y abre los pasos de uno en uno: ecuaciones, sistemas, Ruffini, derivadas y triángulos.', 'M5 6h6 M5 12h10 M5 18h14 M16 4l2 2 3-3'],
  ['graficas', 'Gráficas', 'Dibuja hasta tres funciones y encuentra cortes, máximos y mínimos.', 'M4 4v16h16 M7 16c3-14 6 2 12-10'],
  ['formulario', 'Formulario', 'Todas las fórmulas del curso, con buscador.', 'M17 5H8l5 7-5 7h9'],
]

export function Herramientas({ onAbrir }: { onAbrir: (id: IdHerramienta) => void }) {
  return (
    <div className="mapa">
      <header className="cabecera">
        <h1>Herramientas</h1>
      </header>
      <ol className="lista-herramientas">
        {LISTA.map(([id, nombre, detalle, trazo], k) => (
          <li key={id} className={k === 0 ? 'grande' : ''}>
            <button onClick={() => onAbrir(id)}>
              <svg viewBox="0 0 24 24" className="trazo-icono" aria-hidden>
                <path d={trazo} />
              </svg>
              <span>
                <b>{nombre}</b>
                <small>{detalle}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
