import type { Leccion } from '../../tipos'
import { ent, noCero, repetir } from '../../mates'
import { err, fin, num, opc, xMenos } from '../ayudas'
import { R, concepto, finOpc, lineas, par, parrafos, tarjeta } from './util'

export const absoluto: Leccion = {
  id: 'absoluto',
  simbolo: '|x|',
  titulo: 'Intervalos y valor absoluto',
  resumen: 'Distancias en la recta, intervalos y ecuaciones con valor absoluto.',
  habilidades: ['Calcular con valor absoluto', 'Ecuaciones con valor absoluto', 'Inecuaciones con valor absoluto'],
  teoria: [
    tarjeta(
      'Intervalos: trozos de recta',
      parrafos(
        lineas(
          '- **Abierto** $(a, b)$: $a < x < b$. Los extremos no entran.',
          R`- **Cerrado** $[a, b]$: $a \leq x \leq b$. Los extremos entran.`,
          R`- **Semirrecta** $[a, +\infty)$: $x \geq a$.`,
        ),
        R`Paréntesis significa "no llega"; corchete, "llega". El infinito **siempre** va con paréntesis, porque no es un número al que se pueda llegar.`,
        R`La **unión** $\cup$ junta dos trozos: $(-\infty, 1) \cup (4, +\infty)$ son los números menores que 1 o mayores que 4.`,
      ),
      R`¿Qué intervalo es $-2 \leq x < 5$?`,
      ['$[-2, 5)$', '$(-2, 5]$', '$[-2, 5]$'],
      R`El $\leq$ incluye el $-2$ (corchete) y el $<$ excluye el 5 (paréntesis).`,
    ),
    tarjeta(
      'Valor absoluto = distancia al 0',
      parrafos(
        '$|x|$ es lo lejos que está $x$ del 0, así que **nunca es negativo**: $|5| = 5$ y $|-5| = 5$.',
        R`$|x - a|$ es la distancia entre $x$ y $a$. Por ejemplo, $|x - 3|$ es la distancia a 3, y $|x + 3| = |x - (-3)|$ es la distancia a $-3$.`,
        R`Orden al calcular: primero lo de dentro de las barras, luego se quita el signo, y después el resto: $|2 - 7| - 1 = |-5| - 1 = 5 - 1 = 4$.`,
      ),
      '¿Cuánto vale $-|-6|$?',
      ['$-6$', '$6$', '$0$'],
      'Las barras dan 6 y el menos de fuera se queda: $-6$.',
      'absoluto',
    ),
    tarjeta(
      'Ecuaciones: dos caminos',
      parrafos(
        R`Si $|A| = r$ con $r > 0$, lo de dentro puede ser $r$ **o** $-r$:`,
        R`$$|x - 3| = 5 \Rightarrow \begin{cases} x - 3 = 5 \Rightarrow x = 8 \\ x - 3 = -5 \Rightarrow x = -2 \end{cases}$$`,
        'Tiene sentido: son los dos puntos que están a distancia 5 del 3.',
        'Si $r$ es negativo no hay solución: una distancia no puede ser negativa.',
      ),
      '¿Cuántas soluciones tiene $|x + 1| = -4$?',
      ['Ninguna', 'Una', 'Dos'],
      'Un valor absoluto nunca da un número negativo.',
    ),
    tarjeta(
      'Inecuaciones: cerca o lejos',
      parrafos(
        R`**Menor que**: estar cerca. $|x - a| < r$ es un solo intervalo, $(a - r, a + r)$.`,
        R`**Mayor que**: estar lejos. $|x - a| > r$ son dos trozos, $(-\infty, a - r) \cup (a + r, +\infty)$.`,
        R`Con $\leq$ o $\geq$, los extremos entran (corchetes).`,
      ),
      R`¿Qué números cumplen $|x| > 2$?`,
      [R`$(-\infty, -2) \cup (2, +\infty)$`, '$(-2, 2)$', R`$(2, +\infty)$`],
      'Están a más de 2 del cero, por los dos lados. No olvides los negativos.',
    ),
  ],
  ejemplo: {
    enunciado: R`Resuelve $|2x - 6| \leq 4$`,
    pasos: [
      R`**Traducir**: "menor o igual" es estar cerca, así que lo de dentro queda entre $-4$ y $4$: $-4 \leq 2x - 6 \leq 4$`,
      R`**Sumar 6** en las tres partes: $2 \leq 2x \leq 10$`,
      R`**Dividir entre 2**: $1 \leq x \leq 5$`,
      '**Solución**: $[1, 5]$. El centro es 3 y el radio 2.',
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const { a, b, c, d } = repetir(
        () => ({ a: noCero(-9, 9), b: ent(2, 12), c: ent(2, 4), d: -ent(2, 9) }),
        ({ a, b }) => a - b < 0,
      )
      const dentro = a - b, abs = Math.abs(dentro), r = abs - c * Math.abs(d)
      return {
        enunciado: R`Calcula: $|${a} - ${b}| - ${c}\cdot|${d}|$`,
        final: fin([['Resultado', r]]),
        errores: [
          err('El primer valor absoluto sale positivo: las barras quitan el signo.', dentro - c * -d),
          err(`$|${d}| = ${-d}$, positivo. Has dejado el signo.`, abs - c * d),
          err('Has restado antes de multiplicar. La multiplicación va primero.', (abs - c) * -d),
        ],
        pasos: [
          num(
            'Calcula los dos valores absolutos',
            [[`$|${a} - ${b}|$`, abs], [`$|${d}|$`, -d]],
            'Primero lo de dentro; después, quita el signo.',
            lineas(`$|${a} - ${b}| = |${dentro}| = ${abs}$`, `$|${d}| = ${-d}$`),
          ),
          num(
            R`Termina: $${abs} - ${c}\cdot ${-d}$`,
            [['Resultado', r]],
            'La multiplicación va antes que la resta.',
            R`$${abs} - ${c}\cdot ${-d} = ${abs} - ${c * -d} = ${r}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      // |2x - S| = D con soluciones (S + D)/2 y (S - D)/2
      const { x1, x2 } = repetir(
        () => ({ x1: ent(-6, 9), x2: ent(-9, 6) }),
        ({ x1, x2 }) => x1 > x2 && x1 + x2 !== 0,
      )
      const S = x1 + x2, D = x1 - x2
      const dentro = `2x ${S < 0 ? '+' : '-'} ${Math.abs(S)}`
      return {
        enunciado: `Resuelve: $|${dentro}| = ${D}$`,
        final: fin([['$x_1$', x1], ['$x_2$', x2]], true),
        errores: [
          err('Te falta el segundo caso: lo de dentro también puede ser negativo.', x1, x1),
          err('Te falta el segundo caso: no basta con cambiar el signo de la primera solución.', x1, -x1),
          err(`Al pasar el ${-S} al otro lado no le has cambiado el signo.`, -x1, -x2),
          err('Falta dividir entre 2.', 2 * x1, 2 * x2),
        ],
        pasos: [
          opc(
            '¿Qué dos ecuaciones salen?',
            [`$${dentro} = ${D}$ y $${dentro} = ${-D}$`, `$${dentro} = ${D}$ y $-${dentro} = ${D}$`, `Solo $${dentro} = ${D}$`],
            'Lo de dentro puede ser el número o su opuesto.',
            `$${dentro} = ${D}$ o bien $${dentro} = ${-D}$`,
          ),
          num(
            `Resuelve $${dentro} = ${D}$`,
            [['x', x1]],
            'Pasa el número y divide entre 2.',
            R`$2x = ${D} + ${par(S)} = ${2 * x1} \Rightarrow x = ${x1}$`,
          ),
          num(
            `Resuelve $${dentro} = ${-D}$`,
            [['x', x2]],
            'Igual que antes, con el número negativo.',
            R`$2x = ${-D} + ${par(S)} = ${2 * x2} \Rightarrow x = ${x2}$`,
          ),
        ],
      }
    }

    const c = noCero(-6, 6), r = ent(1, 7)
    const menor = Math.random() < 0.5, cerrado = Math.random() < 0.5
    const a = c - r, b = c + r
    const signo = menor ? (cerrado ? R`\leq` : '<') : cerrado ? R`\geq` : '>'
    const dentroDe = (cer: boolean, x = a, y = b) => (cer ? `$[${x}, ${y}]$` : `$(${x}, ${y})$`)
    const fueraDe = (cer: boolean, x = a, y = b) =>
      cer ? R`$(-\infty, ${x}] \cup [${y}, +\infty)$` : R`$(-\infty, ${x}) \cup (${y}, +\infty)$`
    const buena = menor ? dentroDe : fueraDe
    const mala = menor ? fueraDe : dentroDe
    const solucion = R`Centro ${c} y radio ${r}: los extremos son ${a} y ${b}. ` + (menor ? 'Menor: estar cerca, un solo intervalo.' : 'Mayor: estar lejos, dos trozos.')
    return {
      enunciado: `Resuelve: $|${xMenos(c)}| ${signo} ${r}$`,
      finalOpcion: finOpc(
        buena(cerrado),
        [
          [buena(!cerrado), cerrado ? 'El signo lleva «igual», así que los extremos entran: van con corchete.' : 'El signo no lleva «igual», así que los extremos no entran: van con paréntesis.'],
          [mala(cerrado), menor ? '«Menor que» es estar cerca del centro: un solo intervalo, no dos trozos.' : '«Mayor que» es estar lejos del centro: dos trozos, no el intervalo de en medio.'],
          [buena(cerrado, -b, -a), `El centro tiene el signo cambiado: $|${xMenos(c)}|$ es la distancia a $${c}$.`],
        ],
        'Busca el centro y el radio, y piensa si pide estar cerca o lejos.',
        solucion,
      ),
      pasos: [
        num(
          'Traduce a distancia: ¿cuáles son el centro y el radio?',
          [['Centro', c], ['Radio', r]],
          R`$|x - a|$ es la distancia a $a$. Fíjate en el signo.`,
          `$|${xMenos(c)}|$ es la distancia de $x$ a $${c}$, y el radio es ${r}.`,
        ),
        num('¿Cuáles son los extremos?', [['El menor', a], ['El mayor', b]], 'Centro menos radio y centro más radio.', `$${c} - ${r} = ${a}$ y $${c} + ${r} = ${b}$`),
        opc(
          'Escribe la solución',
          [buena(cerrado), mala(cerrado), buena(!cerrado)],
          '¿Cerca o lejos? ¿Entran los extremos?',
          (menor ? 'Menor: estar cerca. ' : 'Mayor: estar lejos. ') + `Solución: ${buena(cerrado)}`,
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      '¿Es verdad que $|-x| = x$ para cualquier número $x$?',
      ['No: si $x$ es negativo, falla', 'Sí, siempre', 'No es verdad nunca'],
      'Prueba con $x = -3$.',
      'Con $x = -3$: $|-(-3)| = 3$, que no es $-3$. Solo es cierto si $x$ es positivo o 0.',
    ),
    concepto(
      R`¿Qué es $[1, 5] \cap (3, 8)$, lo que tienen en común?`,
      ['$(3, 5]$', '$[1, 8)$', '$[3, 5]$'],
      'Dibuja los dos trozos y mira dónde coinciden.',
      'Coinciden de 3 a 5. El 3 no está en el segundo (paréntesis) y el 5 sí está en los dos (corchete).',
    ),
  ],
}
