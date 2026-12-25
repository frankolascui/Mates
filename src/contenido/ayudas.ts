import type { Ejercicio, ErrorTipico, Paso } from '../tipos'
import { mezclar } from '../mates'

/** Atajo para crear un paso en el que se escriben números. */
export function num(
  pregunta: string,
  campos: [string, number][],
  pista: string,
  solucion: string,
  sinOrden = false,
): Paso {
  return {
    tipo: 'numero',
    pregunta,
    campos: campos.map(([etiqueta, valor]) => ({ etiqueta, valor })),
    sinOrden,
    pista,
    solucion,
  }
}

/** Atajo para crear un paso de elegir opción. La primera opción es la correcta (luego se barajan). */
export function opc(pregunta: string, opciones: string[], pista: string, solucion: string): Paso {
  const orden = mezclar(opciones.map((_, i) => i))
  return {
    tipo: 'opcion',
    pregunta,
    opciones: orden.map((i) => opciones[i]),
    correcta: orden.indexOf(0),
    pista,
    solucion,
  }
}

/** Coeficiente delante de una letra: 1x → x, -1x → -x */
export const cx = (a: number, letra = 'x') => (a === 1 ? letra : a === -1 ? `-${letra}` : `${a}${letra}`)

/** "ax + by" bien escrito con signos */
export const lin = (a: number, b: number) =>
  `${cx(a, 'x')} ${b < 0 ? '-' : '+'} ${cx(Math.abs(b), 'y')}`

/** (x - a) bien escrito: x - 3, x + 2, x */
export const xMenos = (a: number) => (a === 0 ? 'x' : a > 0 ? `x - ${a}` : `x + ${-a}`)

/** Lo que se pide en la prueba de nivel: solo el resultado final. Con 'decimal', se enseña 0,25 en vez de 1/4. */
export const fin = (campos: [string, number, 'decimal'?][], sinOrden = false): Ejercicio['final'] => ({
  campos: campos.map(([etiqueta, valor, d]) => (d ? { etiqueta, valor, decimal: true } : { etiqueta, valor })),
  sinOrden,
})

/** Un fallo típico y los valores a los que lleva. */
export const err = (motivo: string, ...valores: number[]): ErrorTipico => ({ motivo, valores })
