import { useDeferredValue, useState } from 'react'
import { FORMULARIO } from '../../contenido/formulas'
import { Tex, TexLinea } from '../Tex'
import { MarcoHerramienta } from './Marco'

const sinTildes = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/** Todas las fórmulas, con buscador y enlace a donde se explican */
export function Formulario({ onSalir, onLeccion }: { onSalir: () => void; onLeccion: (id: string) => void }) {
  const [texto, setTexto] = useState('')
  const busca = sinTildes(useDeferredValue(texto)).trim().split(/\s+/)
  const grupos = FORMULARIO.map((g) => ({
    ...g,
    formulas: g.formulas.filter((f) => busca.every((p) => sinTildes(`${g.titulo} ${f.nombre}`).includes(p))),
  })).filter((g) => g.formulas.length)
  return (
    <MarcoHerramienta titulo="Formulario" ancho onSalir={onSalir}>
      <input
        type="search"
        className="buscador"
        placeholder="Buscar: coseno, derivada, bayes…"
        aria-label="Buscar una fórmula"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      {!grupos.length && <p className="sub">No hay ninguna fórmula con «{texto}». Prueba con el nombre del tema.</p>}
      {grupos.map((g) => (
        <section key={g.titulo} className="grupo-formulas">
          <div className="errores-tema-cabecera">
            <h2>{g.titulo}</h2>
            <button className="enlace" onClick={() => onLeccion(g.leccion)}>
              Ver la lección
            </button>
          </div>
          <div className="formulas">
            {g.formulas.map((f) => (
              <article key={f.nombre}>
                <h3>{f.nombre}</h3>
                <div className="formula">
                  <TexLinea t={`$${f.tex}$`} />
                </div>
                {f.nota && <Tex t={f.nota} className="nota" />}
              </article>
            ))}
          </div>
        </section>
      ))}
    </MarcoHerramienta>
  )
}
