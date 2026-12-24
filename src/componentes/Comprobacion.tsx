import type { Comprueba } from '../tipos'
import { Tex, TexLinea } from './Tex'
import { useAtajos } from './Campos'

/** Orden fijo para cada pregunta: no cambia al volver, y la correcta no sale siempre la primera. */
function ordenar({ pregunta, opciones }: Comprueba): number[] {
  const giro = [...pregunta].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % opciones.length
  return opciones.map((_, i) => (i + giro) % opciones.length)
}

/** Pregunta rápida al final de una tarjeta de teoría: recordar fija más que releer. */
export function Comprobacion({
  datos,
  elegida,
  onElegir,
  onEnter,
}: {
  datos: Comprueba
  /** Índice original (0 es la correcta) */
  elegida?: number
  onElegir: (i: number) => void
  onEnter: () => void
}) {
  const orden = ordenar(datos)
  const hecha = elegida !== undefined
  useAtajos(
    onEnter,
    (k) => !hecha && k < orden.length && onElegir(orden[k]),
  )
  return (
    <section className="comprobacion">
      <div className="contador-pasos">Compruébalo</div>
      <Tex t={datos.pregunta} className="pregunta" />
      <div className="opciones">
        {orden.map((i, k) => (
          <button
            key={i}
            disabled={hecha}
            className={'opcion' + (hecha && i === 0 ? ' correcta' : hecha && i === elegida ? ' incorrecta' : '')}
            onClick={() => onElegir(i)}
          >
            <span className="tecla">{hecha && i === 0 ? '✓' : hecha && i === elegida ? '✕' : k + 1}</span>
            <TexLinea t={datos.opciones[i]} />
          </button>
        ))}
      </div>
      {hecha && (
        <div className="aparece porque" role="status">
          <strong className={elegida === 0 ? 'si' : 'no'}>{elegida === 0 ? 'Eso es.' : 'No es esa.'}</strong>
          <Tex t={datos.porque} />
        </div>
      )}
    </section>
  )
}
