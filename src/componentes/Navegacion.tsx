export type Pestana = 'hoy' | 'temario' | 'herramientas' | 'progreso'

const PESTANAS: [Pestana, string, string][] = [
  ['hoy', 'Hoy', 'M12 7v5l3 2 M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18'],
  ['temario', 'Temario', 'M5 6h14 M5 12h14 M5 18h9'],
  ['herramientas', 'Herramientas', 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z'],
  ['progreso', 'Progreso', 'M6 20v-6 M12 20V9 M18 20V4'],
]

/** Barra de pestañas: abajo en el móvil, arriba en el ordenador. */
export function Navegacion({ actual, onCambiar }: { actual: Pestana; onCambiar: (p: Pestana) => void }) {
  return (
    <nav className="navegacion" aria-label="Secciones">
      <div>
        {PESTANAS.map(([id, nombre, trazo]) => (
          <button key={id} aria-current={actual === id ? 'page' : undefined} onClick={() => onCambiar(id)}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d={trazo} />
            </svg>
            {nombre}
          </button>
        ))}
      </div>
    </nav>
  )
}
