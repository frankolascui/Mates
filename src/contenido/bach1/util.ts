// Atajos para escribir las lecciones de 1º. R permite escribir LaTeX sin duplicar las barras.
import type { Comprueba, Ejercicio, IdFigura, Paso } from '../../tipos'
import { mezclar } from '../../mates'
import { opc } from '../ayudas'

export const R = String.raw
export const lineas = (...xs: string[]) => xs.join('\n')
export const parrafos = (...xs: string[]) => xs.join('\n\n')

/** Entre paréntesis si es negativo */
export const par = (n: number) => (n < 0 ? `(${n})` : String(n))
/** Número con coma decimal, listo para una fórmula */
export const dec = (n: number, cifras = 4) => String(Number(n.toFixed(cifras))).replace('.', '{,}')

export const tarjeta = (
  titulo: string,
  texto: string,
  pregunta: string,
  opciones: [string, string, string],
  porque: string,
  figura?: IdFigura,
): { titulo: string; texto: string; comprueba: Comprueba; figura?: IdFigura } => ({
  titulo,
  texto,
  comprueba: { pregunta, opciones, porque },
  figura,
})

/** Pregunta de concepto. La primera opción es la correcta. */
export const concepto = (enunciado: string, opciones: string[], pista: string, solucion: string): Ejercicio => ({
  enunciado,
  pasos: [opc('Elige', opciones, pista, solucion)],
})

/** Resultado que se elige: la opción correcta y las malas, cada una con el fallo que lleva a ella. */
export function finOpc(correcta: string, malas: [string, string][], pista: string, solucion: string): Paso {
  const todas = mezclar([[correcta, ''] as [string, string], ...malas])
  return {
    tipo: 'opcion',
    pregunta: 'Elige el resultado',
    opciones: todas.map(([t]) => t),
    motivos: todas.map(([, m]) => m),
    correcta: todas.findIndex(([, m]) => m === ''),
    pista,
    solucion,
  }
}
