import { useEffect, type ReactNode } from 'react'
import type { Leccion } from '../tipos'
import { Figura } from './Figuras'
import { Tex } from './Tex'

/** Cierra con la tecla Escape */
function useEscape(onCerrar: () => void) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [onCerrar])
}

/** Panel lateral con toda la teoría de una lección, para consultarla mientras practicas. */
export function PanelTeoria({ leccion, onCerrar }: { leccion: Leccion; onCerrar: () => void }) {
  useEscape(onCerrar)
  return (
    <>
      <div className="velo" onClick={onCerrar} />
      <aside className="panel" role="dialog" aria-label="Teoría">
        <div className="panel-cabecera">
          <span>Teoría · {leccion.titulo}</span>
          <button className="icono" aria-label="Cerrar" onClick={onCerrar}>
            ✕
          </button>
        </div>
        {leccion.teoria.map((t) => (
          <section key={t.titulo}>
            <h3>{t.titulo}</h3>
            <Tex t={t.texto} />
            {t.figura && <Figura id={t.figura} />}
          </section>
        ))}
        <section>
          <h3>Ejemplo resuelto</h3>
          <Tex t={leccion.ejemplo.enunciado} />
          <ol>
            {leccion.ejemplo.pasos.map((p, i) => (
              <li key={i}>
                <Tex t={p} />
              </li>
            ))}
          </ol>
        </section>
      </aside>
    </>
  )
}

/** Ventana de confirmación (sustituye a confirm(), que no queda bien). */
export function Dialogo({
  titulo,
  children,
  onCerrar,
  acciones,
}: {
  titulo: string
  children?: ReactNode
  onCerrar: () => void
  acciones: ReactNode
}) {
  useEscape(onCerrar)
  return (
    <>
      <div className="velo" onClick={onCerrar} />
      <div className="dialogo" role="dialog" aria-label={titulo}>
        <h3>{titulo}</h3>
        {children}
        <div className="botones">{acciones}</div>
      </div>
    </>
  )
}
