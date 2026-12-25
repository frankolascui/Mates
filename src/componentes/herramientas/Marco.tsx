import type { ReactNode } from 'react'

/** Cabecera común de las herramientas */
export function MarcoHerramienta({ titulo, ancho, onSalir, children }: { titulo: string; ancho?: boolean; onSalir: () => void; children: ReactNode }) {
  return (
    <div className={'herramienta' + (ancho ? ' ancha' : '')}>
      <div className="sesion-cabecera">
        <button className="icono" aria-label="Volver a herramientas" title="Volver" onClick={onSalir}>
          <svg viewBox="0 0 24 24" className="trazo-icono" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h1>{titulo}</h1>
      </div>
      {children}
    </div>
  )
}
