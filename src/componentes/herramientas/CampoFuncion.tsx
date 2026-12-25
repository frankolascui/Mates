import type { Ref } from 'react'
import { flushSync } from 'react-dom'

const TECLAS: [string, string, number?][] = [
  // Lo que se ve, lo que se escribe y cuánto retrocede el cursor
  ['x', 'x'], ['x²', '^2'], ['xⁿ', '^()', 1], ['( )', '()', 1], ['÷', '/'], ['√', 'raiz()', 1], ['e', 'e^()', 1],
  ['ln', 'ln()', 1], ['sen', 'sen()', 1], ['cos', 'cos()', 1], ['tan', 'tan()', 1], ['| |', '||', 1], ['π', 'pi'],
]

/** Escribe en la casilla donde esté el cursor, como si se tecleara */
function insertar(input: HTMLInputElement, texto: string, atras: number, onCambiar: (v: string) => void) {
  const ini = input.selectionStart ?? input.value.length
  const fin = input.selectionEnd ?? ini
  // Lo seleccionado queda dentro del paréntesis
  const dentro = atras ? input.value.slice(ini, fin) : ''
  const corte = texto.length - atras
  const nuevo = input.value.slice(0, ini) + texto.slice(0, corte) + dentro + texto.slice(corte) + input.value.slice(fin)
  if (nuevo.length > input.maxLength) return
  // Se pinta ya, para que lo siguiente que se teclee caiga donde toca
  flushSync(() => onCambiar(nuevo))
  const cursor = ini + corte + dentro.length
  input.focus()
  input.setSelectionRange(cursor, cursor)
}

/** Símbolos que cuesta encontrar en el teclado del móvil */
export function TeclasFuncion({ campo, onCambiar }: { campo: () => HTMLInputElement | null; onCambiar: (v: string) => void }) {
  return (
    <div className="teclas-funcion" role="group" aria-label="Símbolos">
      {TECLAS.map(([cara, texto, atras = 0]) => (
        <button
          key={cara}
          type="button"
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => {
            const c = campo()
            if (c) insertar(c, texto, atras, onCambiar)
          }}
        >
          {cara}
        </button>
      ))}
    </div>
  )
}

export function CampoFuncion({
  ref,
  valor,
  etiqueta,
  ejemplo,
  error,
  onCambiar,
  onFoco,
  onEnter,
}: {
  ref?: Ref<HTMLInputElement>
  valor: string
  etiqueta: string
  ejemplo?: string
  error?: string
  onCambiar: (v: string) => void
  onFoco?: () => void
  onEnter?: () => void
}) {
  return (
    <div className="campo-funcion">
      <input
        ref={ref}
        type="text"
        aria-label={etiqueta}
        aria-invalid={!!error}
        placeholder={ejemplo}
        value={valor}
        maxLength={80}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="done"
        onFocus={onFoco}
        onChange={(e) => onCambiar(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          if (onEnter) onEnter()
          else e.currentTarget.blur()
        }}
      />
      {error && <small className="aviso">{error}</small>}
    </div>
  )
}
