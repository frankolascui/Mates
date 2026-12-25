import type { Leccion } from '../../tipos'
import { Q, ent, elegir } from '../../mates'
import { num, opc, fin, err } from '../ayudas'

const CUADRADOS = '4, 9, 16, 25, 36, 49, 64, 81, 100'

/** Pasos para extraer factores de √(k²·r). */
function pasosExtraer(k: number, r: number, cual = '') {
  const N = k * k * r
  return [
    num(
      `${cual}Busca el **mayor cuadrado perfecto** que divide a ${N}. ¿Cuál es?`,
      [['Cuadrado perfecto', k * k]],
      `Prueba a dividir ${N} entre los cuadrados perfectos (${CUADRADOS}...) empezando por los grandes.`,
      `$${N} = ${k * k}\\cdot ${r}$, y ${k * k} es cuadrado perfecto.`,
    ),
    num(
      `Sácalo fuera de la raíz: $\\sqrt{${N}} = \\square\\sqrt{${r}}$`,
      [['Número de fuera', k]],
      `$\\sqrt{${k * k}\\cdot ${r}} = \\sqrt{${k * k}}\\cdot\\sqrt{${r}}$`,
      `$\\sqrt{${N}} = \\sqrt{${k * k}\\cdot ${r}} = \\sqrt{${k * k}}\\cdot\\sqrt{${r}} = ${k}\\sqrt{${r}}$`,
    ),
  ]
}

export const radicales: Leccion = {
  id: 'radicales',
  simbolo: '\\sqrt{a}',
  titulo: 'Raíces y radicales',
  resumen: 'Extraer factores, sumar radicales, racionalizar y exponentes fraccionarios.',
  habilidades: ['Extraer factores', 'Sumar radicales', 'Racionalizar y exponentes fraccionarios'],
  teoria: [
    {
      titulo: 'Extraer factores',
      texto:
        'La raíz de un producto es el producto de las raíces: $\\sqrt{a\\cdot b} = \\sqrt{a}\\cdot\\sqrt{b}$.\n\nPor eso, si dentro hay un **cuadrado perfecto** ($' + CUADRADOS.replace(/, /g, ',\\ ') + '$), puedes sacarlo:\n\n$$\\sqrt{72} = \\sqrt{36\\cdot 2} = \\sqrt{36}\\cdot\\sqrt{2} = 6\\sqrt{2}$$\n\nBusca siempre el cuadrado perfecto **más grande**. Si eliges uno pequeño ($\\sqrt{72} = 2\\sqrt{18}$) tendrás que repetir.',
      comprueba: {
        pregunta: 'Para simplificar $\\sqrt{48}$, ¿qué descomposición te conviene?',
        opciones: ['$16\\cdot 3$', '$4\\cdot 12$', '$6\\cdot 8$'],
        porque: '16 es el cuadrado perfecto más grande que divide a 48: $\\sqrt{48} = 4\\sqrt{3}$. Con $4\\cdot 12$ tendrías que repetir.',
      },
    },
    {
      titulo: 'Sumar radicales',
      texto:
        'Solo se suman radicales **semejantes** (el mismo número dentro). Funcionan como una letra: $2\\sqrt{3} + 5\\sqrt{3} = 7\\sqrt{3}$, igual que $2x + 5x = 7x$.\n\nPor eso, **primero extrae factores** de cada raíz y después mira cuáles son semejantes:\n\n$$\\sqrt{12} + \\sqrt{27} = 2\\sqrt{3} + 3\\sqrt{3} = 5\\sqrt{3}$$\n\nError típico: $\\sqrt{4} + \\sqrt{9} \\neq \\sqrt{13}$. La raíz NO se reparte en una suma.',
      comprueba: {
        pregunta: '¿Cuánto es $\\sqrt{5} + \\sqrt{5}$?',
        opciones: ['$2\\sqrt{5}$', '$\\sqrt{10}$', '$5$'],
        porque: 'Son semejantes: igual que $x + x = 2x$. Las raíces no se juntan en una suma.',
      },
    },
    {
      titulo: 'Racionalizar',
      texto:
        'Consiste en quitar la raíz del denominador. Si abajo hay $\\sqrt{a}$, multiplica **arriba y abajo** por $\\sqrt{a}$, porque $\\sqrt{a}\\cdot\\sqrt{a} = a$:\n\n$$\\frac{6}{\\sqrt{3}} = \\frac{6\\cdot\\sqrt{3}}{\\sqrt{3}\\cdot\\sqrt{3}} = \\frac{6\\sqrt{3}}{3} = 2\\sqrt{3}$$',
      comprueba: {
        pregunta: 'Para racionalizar $\\frac{2}{\\sqrt{7}}$, ¿por qué multiplicas?',
        opciones: ['Arriba y abajo por $\\sqrt{7}$', 'Solo abajo por $\\sqrt{7}$', 'Arriba y abajo por $7$'],
        porque: 'Hay que multiplicar arriba y abajo por lo mismo para que la fracción no cambie, y $\\sqrt{7}\\cdot\\sqrt{7} = 7$ quita la raíz.',
      },
    },
    {
      titulo: 'Exponentes fraccionarios',
      texto:
        'Una raíz se puede escribir como potencia: el **denominador** es el índice de la raíz y el **numerador** el exponente.\n\n$$a^{\\frac{m}{n}} = \\sqrt[n]{a^m} = \\left(\\sqrt[n]{a}\\right)^m$$\n\nTruco: haz **primero la raíz** (sale un número pequeño) y después la potencia.\n\n$8^{\\frac{2}{3}} = \\left(\\sqrt[3]{8}\\right)^2 = 2^2 = 4$',
      comprueba: {
        pregunta: '¿Cómo se escribe $\\sqrt[3]{x^5}$ como potencia?',
        opciones: ['$x^{\\frac{5}{3}}$', '$x^{\\frac{3}{5}}$', '$x^{15}$'],
        porque: 'El índice de la raíz va abajo y el exponente arriba.',
      },
    },
  ],
  ejemplo: {
    enunciado: 'Simplifica $\\sqrt{50} - \\sqrt{8} + \\sqrt{18}$',
    pasos: [
      '**Extraer** del primero: $50 = 25\\cdot 2$, así que $\\sqrt{50} = 5\\sqrt{2}$',
      '**Extraer** del segundo: $8 = 4\\cdot 2$, así que $\\sqrt{8} = 2\\sqrt{2}$',
      '**Extraer** del tercero: $18 = 9\\cdot 2$, así que $\\sqrt{18} = 3\\sqrt{2}$',
      '**Son semejantes** (todos $\\sqrt{2}$): $5\\sqrt{2} - 2\\sqrt{2} + 3\\sqrt{2} = (5 - 2 + 3)\\sqrt{2} = 6\\sqrt{2}$',
    ],
  },
  generar(nivel) {
    const r = elegir([2, 3, 5, 6, 7])
    if (nivel === 1) {
      const k = ent(2, 7)
      return {
        enunciado: `Extrae factores: $\\sqrt{${k * k * r}}$`,
        final: fin([[`$\\square\\sqrt{${r}}$ · número de fuera`, k]]),
        errores: [err(`Has sacado el ${k * k} tal cual. Al salir de la raíz hay que hacer su raíz cuadrada: ${k}.`, k * k)],
        pasos: pasosExtraer(k, r),
      }
    }

    if (nivel === 2) {
      const a = ent(2, 5)
      let b = ent(2, 6)
      while (b === a) b = ent(2, 6)
      let c = ent(1, 4)
      // Que no se anule con otra raíz
      while (c === a || c === b) c = ent(1, 4)
      const tot = a + b - c
      const coef = tot === 1 ? '' : tot === -1 ? '-' : String(tot)
      const N = (k: number) => k * k * r
      return {
        enunciado: `Simplifica: $\\sqrt{${N(a)}} + \\sqrt{${N(b)}} - \\sqrt{${c === 1 ? r : N(c)}}$`,
        final: fin([[`$\\square\\sqrt{${r}}$ · número de fuera`, tot]]),
        errores: [
          err('Has sacado los cuadrados sin hacer su raíz.', a * a + b * b - c * c),
          err('Has sumado la última raíz, pero tiene un menos delante.', a + b + c),
          err('Las dos primeras raíces están bien, pero falta restar la última.', a + b),
        ],
        pasos: [
          num(
            `Extrae factores de cada raíz. Todas quedan como $\\square\\sqrt{${r}}$: ¿qué número va delante en cada una?`,
            [[`$\\sqrt{${N(a)}}$`, a], [`$\\sqrt{${N(b)}}$`, b], [`$\\sqrt{${N(c)}}$`, c]],
            `Busca en cada una el cuadrado perfecto que multiplicado por ${r} da el número de dentro.`,
            [a, b, c].map((k) => (k === 1 ? `$\\sqrt{${r}}$ se queda igual` : `$\\sqrt{${N(k)}} = \\sqrt{${k * k}\\cdot ${r}} = ${k}\\sqrt{${r}}$`)).join('\n'),
          ),
          num(
            `Ahora son semejantes. Opera los números de delante: resultado $\\square\\sqrt{${r}}$`,
            [['Número', tot]],
            'Funciona igual que sumar $2x + 3x - x$.',
            `$${a}\\sqrt{${r}} + ${b}\\sqrt{${r}} - ${c === 1 ? '' : c}\\sqrt{${r}} = (${a} + ${b} - ${c})\\sqrt{${r}} = ${coef}\\sqrt{${r}}$`,
          ),
        ],
      }
    }

    if (Math.random() < 0.5) {
      // Racionalizar: elegimos el numerador múltiplo de r casi siempre, para que salga limpio
      const k = Math.random() < 0.7 ? r * ent(1, 4) : ent(1, 9)
      const c = new Q(k, r)
      return {
        enunciado: `Racionaliza: $\\frac{${k}}{\\sqrt{${r}}}$`,
        final: fin([[`$\\square\\sqrt{${r}}$ · número de delante`, c.valor]]),
        errores: [
          err(`Has multiplicado arriba, pero falta dividir entre ${r}: abajo queda $\\sqrt{${r}}\\cdot\\sqrt{${r}} = ${r}$.`, k),
          err('La fracción está al revés.', r / k),
        ],
        pasos: [
          opc(
            '¿Por qué multiplicas arriba y abajo?',
            [`$\\sqrt{${r}}$`, `$${r}$`, `$${k}$`],
            'Quieres que la raíz de abajo desaparezca. ¿Qué número multiplicado por sí mismo quita una raíz?',
            `Por $\\sqrt{${r}}$, porque $\\sqrt{${r}}\\cdot\\sqrt{${r}} = ${r}$`,
          ),
          num(
            `Después de multiplicar queda $\\frac{${k}\\sqrt{${r}}}{\\square}$. ¿Qué número queda abajo?`,
            [['Denominador', r]],
            `Abajo: $\\sqrt{${r}}\\cdot\\sqrt{${r}}$`,
            `$\\frac{${k}}{\\sqrt{${r}}} = \\frac{${k}\\cdot\\sqrt{${r}}}{\\sqrt{${r}}\\cdot\\sqrt{${r}}} = \\frac{${k}\\sqrt{${r}}}{${r}}$`,
          ),
          num(
            `Simplifica. El resultado es $\\square\\sqrt{${r}}$: ¿qué número va delante? (puede ser fracción, como 2/3)`,
            [['Número', c.valor]],
            `Simplifica la fracción $\\frac{${k}}{${r}}$; la raíz se queda igual.`,
            `$\\frac{${k}\\sqrt{${r}}}{${r}} = ${c.tex}\\sqrt{${r}}$`,
          ),
        ],
      }
    }

    const [base, m, n, raiz] = elegir([
      [8, 2, 3, 2], [27, 2, 3, 3], [16, 3, 4, 2], [32, 3, 5, 2], [4, 3, 2, 2], [9, 3, 2, 3], [25, 3, 2, 5], [81, 3, 4, 3], [64, 2, 3, 4],
    ])
    return {
      enunciado: `Calcula $${base}^{\\frac{${m}}{${n}}}$`,
      final: fin([['Resultado', raiz ** m]]),
      errores: [
        err('Has multiplicado la base por la fracción. Un exponente fraccionario es una raíz y una potencia.', (base * m) / n),
        err(`Has hecho bien la raíz, pero falta elevar a ${m}.`, raiz),
        err(`Has elevado a ${m}, pero falta hacer la raíz.`, base ** m),
      ],
      pasos: [
        opc(
          `¿A qué es igual $${base}^{\\frac{${m}}{${n}}}$?`,
          [`$\\left(\\sqrt[${n}]{${base}}\\right)^{${m}}$`, `$\\left(\\sqrt[${m}]{${base}}\\right)^{${n}}$`, `$\\frac{${base}^{${m}}}{${n}}$`],
          'El denominador de la fracción es el índice de la raíz.',
          `$${base}^{\\frac{${m}}{${n}}} = \\left(\\sqrt[${n}]{${base}}\\right)^{${m}}$: el ${n} (abajo) es el índice de la raíz.`,
        ),
        num(
          `Primero la raíz: ¿cuánto es $\\sqrt[${n}]{${base}}$?`,
          [['Raíz', raiz]],
          `¿Qué número multiplicado ${n} veces por sí mismo da ${base}?`,
          `$\\sqrt[${n}]{${base}} = ${raiz}$, porque $${raiz}^{${n}} = ${base}$`,
        ),
        num(
          `Ahora eleva a ${m}.`,
          [['Resultado', raiz ** m]],
          `Calcula $${raiz}^{${m}}$`,
          `$${base}^{\\frac{${m}}{${n}}} = ${raiz}^{${m}} = ${raiz ** m}$`,
        ),
      ],
    }
  },
  conceptos: [
    {
      enunciado: '¿Cuánto vale $\\sqrt{9 + 16}$?',
      pasos: [opc('Elige', ['$5$', '$7$', '$25$'], 'Primero lo de dentro: la raíz no se reparte en la suma.', '$\\sqrt{9 + 16} = \\sqrt{25} = 5$\nSi repartes la raíz ($3 + 4$) sale 7, que está mal.')],
    },
    {
      enunciado: '¿Se pueden sumar $\\sqrt{2} + \\sqrt{3}$?',
      pasos: [opc('Elige', ['No, no son semejantes', 'Sí, da $\\sqrt{5}$', 'Sí, da $2\\sqrt{5}$'], 'Solo se suman si tienen el mismo número dentro.', 'No se pueden juntar: el resultado se deja como $\\sqrt{2} + \\sqrt{3}$.')],
    },
  ],
}
