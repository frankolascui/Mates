import type { Ejercicio, Leccion, Paso } from '../../tipos'
import { Q, ent, noCero, elegir, poli, multPoli, repetir } from '../../mates'
import { num, opc, cx, fin, err } from '../ayudas'

const p = (n: number) => (n < 0 ? `(${n})` : String(n))

/** Pasos de la fórmula general para ax² + bx + c = 0 con raíces r1 y r2 */
function pasosFormula([a, b, c]: number[], r1: Q, r2: Q): Paso[] {
  const D = b * b - 4 * a * c
  const raiz = Math.sqrt(D)
  return [
    num(
      'Identifica los coeficientes $a$, $b$ y $c$ (con su signo).',
      [['a', a], ['b', b], ['c', c]],
      '$a$ acompaña a $x^2$, $b$ acompaña a $x$ y $c$ es el número suelto. Si un término resta, su coeficiente es negativo.',
      `$a = ${a},\\ b = ${b},\\ c = ${c}$`,
    ),
    num(
      'Calcula el discriminante $\\Delta = b^2 - 4ac$.',
      [['Δ', D]],
      `Sustituye con paréntesis: $${p(b)}^2 - 4\\cdot ${p(a)}\\cdot ${p(c)}$. Primero la potencia, después la multiplicación.`,
      `$\\Delta = ${p(b)}^2 - 4\\cdot ${p(a)}\\cdot ${p(c)} = ${b * b} ${-4 * a * c < 0 ? '-' : '+'} ${Math.abs(4 * a * c)} = ${D}$\nComo $\\Delta > 0$, hay **dos soluciones**.`,
    ),
    num(
      `¿Cuánto vale $\\sqrt{\\Delta}$?`,
      [['√Δ', raiz]],
      `¿Qué número al cuadrado da ${D}?`,
      `$\\sqrt{${D}} = ${raiz}$`,
    ),
    num(
      'Aplica la fórmula y escribe las dos soluciones (en cualquier orden, puedes escribir fracciones como 3/2).',
      [['$x_1$', r1.valor], ['$x_2$', r2.valor]],
      `$x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a} = \\frac{${-b} \\pm ${raiz}}{${2 * a}}$. Haz una vez con $+$ y otra con $-$.`,
      `$x = \\frac{${-b} \\pm ${raiz}}{${2 * a}}$\n$x_1 = \\frac{${-b} + ${raiz}}{${2 * a}} = \\frac{${-b + raiz}}{${2 * a}} = ${new Q(-b + raiz, 2 * a).tex}$\n$x_2 = \\frac{${-b} - ${raiz}}{${2 * a}} = \\frac{${-b - raiz}}{${2 * a}} = ${new Q(-b - raiz, 2 * a).tex}$`,
      true,
    ),
  ]
}

/** Ejercicio completo resuelto con la fórmula general */
function conFormula(c: number[], r1: Q, r2: Q): Ejercicio {
  const [a, v1, v2] = [c[0], r1.valor, r2.valor]
  return {
    enunciado: `Resuelve: $${poli(c)} = 0$`,
    final: fin([['$x_1$', v1], ['$x_2$', v2]], true),
    errores: [
      err('Los números son correctos, pero con el signo cambiado. La fórmula empieza por $-b$: cambia el signo de $b$.', -v1, -v2),
      err(`Falta dividir entre $2a = ${2 * a}$ al final de la fórmula.`, 2 * a * v1, 2 * a * v2),
      ...(a !== 1
        ? [
            err('Has dividido solo entre $a$, pero el denominador de la fórmula es $2a$.', 2 * v1, 2 * v2),
            err('Has dividido entre 2, pero el denominador de la fórmula es $2a$.', a * v1, a * v2),
          ]
        : []),
    ],
    pasos: pasosFormula(c, r1, r2),
  }
}

export const ecuaciones2: Leccion = {
  id: 'ecuaciones2',
  simbolo: 'x^2',
  titulo: 'Ecuaciones de segundo grado',
  resumen: 'Fórmula, discriminante y ecuaciones incompletas.',
  habilidades: ['Incompletas', 'Completas sencillas', 'Completas con a distinto de 1'],
  teoria: [
    {
      titulo: 'Antes de nada: ordenar',
      texto:
        'La forma general es $ax^2 + bx + c = 0$. Antes de aplicar nada:\n\n1. Pasa **todo a un lado**, para que al otro quede 0.\n2. Ordena: $x^2$, luego $x$, luego el número.\n3. Identifica $a$, $b$ y $c$ **con su signo**.\n\nEn $3x - x^2 = -4$ ordenado queda $-x^2 + 3x + 4 = 0$: $a = -1$, $b = 3$, $c = 4$.',
      comprueba: {
        pregunta: 'En $x^2 = 7x - 10$, ¿cuánto valen $a$, $b$ y $c$?',
        opciones: ['$a = 1,\\ b = -7,\\ c = 10$', '$a = 1,\\ b = 7,\\ c = -10$', '$a = 1,\\ b = -7,\\ c = -10$'],
        porque: 'Primero todo a un lado: $x^2 - 7x + 10 = 0$. Los signos cambian al pasar.',
      },
    },
    {
      titulo: 'La fórmula',
      texto:
        '$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n\nPara no liarte, hazla **por partes**:\n\n1. Calcula $\\Delta = b^2 - 4ac$ aparte.\n2. Calcula $\\sqrt{\\Delta}$.\n3. Escribe $x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$ con los números.\n4. Saca $x_1$ con $+$ y $x_2$ con $-$.',
      comprueba: {
        pregunta: 'En $2x^2 - 5x + 3 = 0$, ¿cuánto vale $-b$?',
        opciones: ['$5$', '$-5$', '$-2$'],
        porque: '$b = -5$, así que $-b = 5$. Es el fallo de signo más común de la fórmula.',
      },
    },
    {
      titulo: 'El discriminante',
      figura: 'parabola',
      texto:
        '$\\Delta = b^2 - 4ac$ te dice cuántas soluciones hay **antes de resolver**:\n\n- $\\Delta > 0$: dos soluciones distintas.\n- $\\Delta = 0$: una solución (doble).\n- $\\Delta < 0$: ninguna solución real (no existe la raíz de un negativo).\n\nCuidado: $b^2$ siempre es positivo. $(-3)^2 = 9$, no $-9$.',
      comprueba: {
        pregunta: 'Si $\\Delta = 0$, ¿cuántas soluciones distintas hay?',
        opciones: ['Una (doble)', 'Dos', 'Ninguna'],
        porque: '$\\pm\\sqrt{0}$ no suma ni resta nada: las dos soluciones coinciden.',
      },
    },
    {
      titulo: 'Incompletas: más rápido sin fórmula',
      texto:
        '**Falta $c$** ($ax^2 + bx = 0$): saca factor común $x$.\n$$2x^2 - 6x = 0 \\Rightarrow 2x(x - 3) = 0 \\Rightarrow x = 0 \\text{ o } x = 3$$\n\n**Falta $b$** ($ax^2 + c = 0$): despeja $x^2$ y haz la raíz, **con $\\pm$**.\n$$x^2 - 9 = 0 \\Rightarrow x^2 = 9 \\Rightarrow x = \\pm 3$$\n\nErrores típicos: olvidar la solución negativa, o dividir entre $x$ y perder el $x = 0$.',
      comprueba: {
        pregunta: '¿Cuáles son las soluciones de $x^2 - 4x = 0$?',
        opciones: ['$x = 0$ y $x = 4$', 'Solo $x = 4$', '$x = 2$ y $x = -2$'],
        porque: 'Factor común: $x(x - 4) = 0$. Si divides entre $x$, pierdes la solución $x = 0$.',
      },
    },
  ],
  ejemplo: {
    enunciado: 'Resuelve $2x^2 - 3x - 2 = 0$',
    pasos: [
      '**Coeficientes**: $a = 2$, $b = -3$, $c = -2$.',
      '**Discriminante**: $\\Delta = (-3)^2 - 4\\cdot 2\\cdot(-2) = 9 + 16 = 25$. Positivo: dos soluciones.',
      '**Raíz**: $\\sqrt{25} = 5$',
      '**Fórmula**: $x = \\frac{3 \\pm 5}{4}$',
      '**Soluciones**: $x_1 = \\frac{3 + 5}{4} = 2$ y $x_2 = \\frac{3 - 5}{4} = -\\frac{1}{2}$',
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const a = repetir(() => noCero(-3, 3), (v) => v !== -1)
      if (Math.random() < 0.5) {
        const r = noCero(-6, 6)
        const b = -a * r
        return {
          enunciado: `Resuelve: $${poli([a, b, 0])} = 0$`,
          final: fin([['$x_1$', 0], ['$x_2$', r]], true),
          errores: [
            err('La solución 0 está bien, pero la otra tiene el signo cambiado: iguala el paréntesis a 0 y despeja.', 0, -r),
            err('Te falta la solución $x = 0$. Se pierde si divides entre $x$ en vez de sacar factor común.', r, r),
          ],
          pasos: [
            opc(
              '¿Qué método es el más rápido aquí?',
              ['Sacar factor común $x$', 'Despejar $x^2$', 'La fórmula general'],
              'Falta el término independiente ($c = 0$). Los dos términos tienen $x$.',
              'Como $c = 0$, los dos términos tienen $x$: se saca **factor común**.',
            ),
            num(
              `Saca factor común: $${cx(a)}(x + \\square) = 0$`,
              [['Número', -r]],
              `Divide $${b}x$ entre $${cx(a)}$.`,
              `$${poli([a, b, 0])} = ${cx(a)}(${poli([1, -r])}) = 0$`,
            ),
            num(
              'Un producto es 0 si alguno de sus factores es 0. Escribe las dos soluciones.',
              [['$x_1$', 0], ['$x_2$', r]],
              `Iguala a 0 cada factor: $${cx(a)} = 0$ y $${poli([1, -r])} = 0$.`,
              `$${cx(a)} = 0 \\Rightarrow x = 0$\n$${poli([1, -r])} = 0 \\Rightarrow x = ${r}$`,
              true,
            ),
          ],
        }
      }
      const k = ent(1, 7)
      return {
        enunciado: `Resuelve: $${poli([a, 0, -a * k * k])} = 0$`,
        final: fin([['$x_1$', k], ['$x_2$', -k]], true),
        errores: [
          err(`Te falta la solución negativa: $(-${k})^2$ también es ${k * k}.`, k, k),
          err(`Te falta hacer la raíz: $x^2 = ${k * k}$, así que $x = \\pm ${k}$.`, k * k, -k * k),
        ],
        pasos: [
          opc(
            '¿Qué método es el más rápido aquí?',
            ['Despejar $x^2$', 'Sacar factor común $x$', 'La fórmula general'],
            'Falta el término en $x$ ($b = 0$).',
            'Como $b = 0$, se **despeja** $x^2$ y se hace la raíz.',
          ),
          num(
            'Despeja: $x^2 = \\square$',
            [['Número', k * k]],
            a === 1 ? `Pasa el ${-k * k} al otro lado.` : `Pasa el ${-a * k * k} al otro lado y divide entre ${a}.`,
            a === 1
              ? `$x^2 = ${k * k}$`
              : `$${cx(a, 'x^2')} = ${a * k * k} \\Rightarrow x^2 = \\frac{${a * k * k}}{${a}} = ${k * k}$`,
          ),
          num(
            'Haz la raíz. Escribe las dos soluciones.',
            [['$x_1$', k], ['$x_2$', -k]],
            '¡No olvides el $\\pm$! Hay dos números cuyo cuadrado es ese.',
            `$x = \\pm\\sqrt{${k * k}} = \\pm ${k}$`,
            true,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const [r1, r2] = repetir(() => [ent(-7, 7), ent(-7, 7)], ([x, y]) => x !== y)
      const c = multPoli([1, -r1], [1, -r2])
      return conFormula(c, new Q(r1), new Q(r2))
    }

    // a ≠ 1 y una solución fraccionaria: (a x - q)(x - r)
    const { a, q, r } = repetir(
      () => ({ a: elegir([2, 3, -2, 4]), q: noCero(-5, 5), r: ent(-4, 4) }),
      ({ a, q }) => q % a !== 0,
    )
    const c = multPoli([a, -q], [1, -r])
    return conFormula(c, new Q(r), new Q(q, a))
  },
  conceptos: [
    {
      enunciado: '¿Cuántas soluciones tiene $x^2 + 2x + 5 = 0$?',
      pasos: [opc('Elige', ['Ninguna real', 'Una', 'Dos'], 'Calcula $\\Delta = b^2 - 4ac$ y mira su signo.', '$\\Delta = 2^2 - 4\\cdot 1\\cdot 5 = 4 - 20 = -16 < 0$: ninguna solución real.')],
    },
    {
      enunciado: '¿Cuáles son las soluciones de $x^2 = 16$?',
      pasos: [opc('Elige', ['$x = 4$ y $x = -4$', 'Solo $x = 4$', '$x = 8$'], 'Hay dos números cuyo cuadrado es 16.', '$x = \\pm 4$, porque $4^2 = 16$ y $(-4)^2 = 16$. Olvidar el negativo es el error más típico.')],
    },
    {
      enunciado: 'En $5 - x^2 + 2x = 0$, ¿cuánto vale $a$?',
      pasos: [opc('Elige', ['$-1$', '$5$', '$1$'], 'Ordena primero: $x^2$, luego $x$, luego el número.', 'Ordenada: $-x^2 + 2x + 5 = 0$, así que $a = -1$, $b = 2$, $c = 5$.')],
    },
  ],
}
