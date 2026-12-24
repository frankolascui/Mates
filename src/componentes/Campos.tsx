import { useEffect, useRef } from 'react'
import type { Paso } from '../tipos'
import { texDeEntrada } from '../respuesta'
import { TexLinea } from './Tex'

/** En móvil y tableta usamos un teclado propio: el del sistema tapa los botones. */
export const esTactil = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches

/** Muestra cómo ha entendido la app lo que escribes (p. ej. 6/8 = 3/4). */
function VistaPrevia({ texto }: { texto: string }) {
  if (!texto.trim() || texto.trim() === '-') return <div className="vista-previa" />
  const tex = texDeEntrada(texto)
  // A medio escribir (3/) no es un error todavía
  if (tex === null) {
    return /^-?\d+[/.,]-?$/.test(texto.trim()) ? (
      <div className="vista-previa" />
    ) : (
      <div className="vista-previa error">Formato no válido</div>
    )
  }
  return <div className="vista-previa">{/[/]/.test(texto) && <TexLinea t={`$${tex}$`} />}</div>
}

/** Las casillas o las opciones de una pregunta. */
export function Campos({
  paso,
  valores,
  elegida,
  activo,
  onActivo,
  onValores,
  onElegir,
}: {
  paso: Paso
  valores: string[]
  elegida: number | null
  activo: number
  onActivo: (i: number) => void
  onValores: (v: string[]) => void
  onElegir: (i: number) => void
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  useEffect(() => {
    if (paso.tipo !== 'numero') return
    const input = refs.current[activo]
    input?.focus({ preventScroll: true })
    // Con el teclado propio en pantalla, que la casilla no quede tapada
    // (en el siguiente fotograma: al abrir una pantalla, antes se vuelve arriba del todo)
    if (activo === 0 && !esTactil()) return
    const id = requestAnimationFrame(() => input?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
    return () => cancelAnimationFrame(id)
  }, [paso, activo])

  if (paso.tipo === 'opcion') {
    return (
      <div className="opciones" role="radiogroup">
        {paso.opciones.map((o, i) => (
          <button
            key={i}
            role="radio"
            aria-checked={elegida === i}
            className={'opcion' + (elegida === i ? ' elegida' : '')}
            onClick={() => onElegir(i)}
          >
            <span className="tecla">{i + 1}</span>
            <TexLinea t={o} />
          </button>
        ))}
      </div>
    )
  }
  return (
    <>
      <div className="campos">
        {paso.campos.map((c, i) => (
          <label key={i} className={'campo' + (activo === i ? ' activo' : '')}>
            <span>
              <TexLinea t={c.etiqueta} />
            </span>
            <input
              ref={(el) => {
                refs.current[i] = el
              }}
              id={`campo-${i}`}
              type="text"
              inputMode={esTactil() ? 'none' : 'text'}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              value={valores[i] ?? ''}
              onFocus={() => onActivo(i)}
              onChange={(e) => onValores(paso.campos.map((_, k) => (k === i ? e.target.value : (valores[k] ?? ''))))}
            />
            <VistaPrevia texto={valores[i] ?? ''} />
          </label>
        ))}
      </div>
      {paso.sinOrden && <div className="formato">El orden no importa.</div>}
    </>
  )
}

const TECLAS = ['7', '8', '9', 'borrar', '4', '5', '6', '-', '1', '2', '3', '/', '0', ',', 'siguiente'] as const
const NOMBRES: Record<string, string> = { borrar: 'Borrar', siguiente: 'Siguiente casilla', '-': 'Menos', '/': 'Partido por', ',': 'Coma decimal' }

/** Teclado numérico con lo justo para responder: cifras, menos, fracción y coma. */
export function Teclado({
  paso,
  valores,
  activo,
  onActivo,
  onValores,
}: {
  paso: Paso
  valores: string[]
  activo: number
  onActivo: (i: number) => void
  onValores: (v: string[]) => void
}) {
  if (paso.tipo !== 'numero' || !esTactil()) return null
  const n = paso.campos.length

  function pulsar(t: string) {
    if (t === 'siguiente') return onActivo((activo + 1) % n)
    // Escribe donde esté el cursor de la casilla activa
    const input = document.getElementById(`campo-${activo}`) as HTMLInputElement | null
    const actual = valores[activo] ?? ''
    const enfocado = input !== null && document.activeElement === input
    const ini = enfocado ? (input.selectionStart ?? actual.length) : actual.length
    const fin = enfocado ? (input.selectionEnd ?? actual.length) : actual.length
    const desde = t === 'borrar' && ini === fin ? Math.max(0, ini - 1) : ini
    const nuevo = actual.slice(0, desde) + (t === 'borrar' ? '' : t) + actual.slice(fin)
    onValores(paso.tipo === 'numero' ? paso.campos.map((_, k) => (k === activo ? nuevo : (valores[k] ?? ''))) : [])
    const cursor = desde + (t === 'borrar' ? 0 : 1)
    if (enfocado) requestAnimationFrame(() => input.setSelectionRange(cursor, cursor))
  }

  return (
    <div className="teclado">
      {TECLAS.map((t) => (
        <button
          key={t}
          className={'t-' + (/\d/.test(t) ? 'num' : t === 'siguiente' ? 'sig' : 'op')}
          aria-label={NOMBRES[t] ?? t}
          disabled={t === 'siguiente' && n === 1}
          // Sin perder el foco de la casilla
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => pulsar(t)}
        >
          {t === 'borrar' ? '⌫' : t === 'siguiente' ? 'Casilla →' : t === '-' ? '−' : t}
        </button>
      ))}
    </div>
  )
}

/**
 * Atajos: Enter continúa y 1-9 eligen opción. Escucha en toda la página, así funcionan
 * aunque no haya nada enfocado.
 */
export function useAtajos(onEnter: () => void, onNumero?: (i: number) => void) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.repeat || document.querySelector('.velo')) return
      const el = e.target as HTMLElement
      if (e.key === 'Enter') {
        // Si hay otro botón enfocado (Salir, Teoría...), Enter pulsa ese botón
        if (el.closest('button, summary') && !el.closest('.opcion, .ficha, .principal')) return
        e.preventDefault()
        onEnter()
      } else if (onNumero && /^[1-9]$/.test(e.key) && el.tagName !== 'INPUT') {
        // Que el Enter de después confirme la opción, no el botón que tuviera el foco
        if (!el.closest('.opcion')) el.blur()
        onNumero(Number(e.key) - 1)
      }
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  })
}
