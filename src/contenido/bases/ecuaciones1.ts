import type { Leccion } from '../../tipos'
import { ent, noCero, mcm, poli, sig, repetir } from '../../mates'
import { num, opc, cx, fin, err } from '../ayudas'

/** Número entre paréntesis si es negativo */
const p = (n: number) => (n < 0 ? `(${n})` : String(n))

export const ecuaciones1: Leccion = {
  id: 'ecuaciones1',
  simbolo: 'x=',
  titulo: 'Ecuaciones de primer grado',
  resumen: 'Quitar paréntesis y denominadores, agrupar y despejar.',
  habilidades: ['Agrupar y despejar', 'Con paréntesis', 'Con denominadores'],
  teoria: [
    {
      titulo: 'La idea: una balanza',
      texto:
        'Una ecuación es una balanza en equilibrio. Puedes hacer lo que quieras **siempre que lo hagas en los dos lados**: sumar, restar, multiplicar o dividir por el mismo número.\n\n"Pasar al otro lado" es un atajo de eso:\n\n- Lo que está **sumando** pasa **restando** (y al revés).\n- Lo que está **multiplicando** pasa **dividiendo**, con su signo.',
      comprueba: {
        pregunta: 'En $5x = -20$, ¿qué haces para despejar $x$?',
        opciones: ['Dividir entre $5$', 'Restar $5$', 'Dividir entre $-5$'],
        porque: 'El 5 multiplica a la $x$, así que pasa dividiendo con su mismo signo: $x = \\frac{-20}{5} = -4$.',
      },
    },
    {
      titulo: 'El método, siempre en este orden',
      texto:
        '1. **Quitar denominadores**: multiplica todo por el mcm.\n2. **Quitar paréntesis**: multiplica lo de fuera por cada término de dentro.\n3. **Agrupar**: las $x$ a la izquierda, los números a la derecha.\n4. **Reducir**: suma lo de cada lado. Queda $ax = b$.\n5. **Despejar**: $x = \\frac{b}{a}$.\n6. **Comprobar**: sustituye en la ecuación original.\n\nEscribe una línea por paso. Así, si te equivocas, sabes dónde.',
      comprueba: {
        pregunta: 'En una ecuación con paréntesis y denominadores, ¿qué quitas antes?',
        opciones: ['Los denominadores', 'Los paréntesis', 'Las $x$ de la derecha'],
        porque: 'Según el método: denominadores, paréntesis, agrupar, reducir y despejar.',
      },
    },
    {
      titulo: 'Quitar paréntesis: cuidado con el signo',
      texto:
        'El número de fuera multiplica a **todos** los términos de dentro:\n\n$$3(x - 2) = 3x - 6$$\n\nSi delante hay un **menos**, cambia el signo de todo lo de dentro:\n\n$$-2(x - 4) = -2x + 8$$',
      comprueba: {
        pregunta: '¿A qué es igual $-(x - 7)$?',
        opciones: ['$-x + 7$', '$-x - 7$', '$x + 7$'],
        porque: 'El menos de fuera cambia el signo de todos los términos de dentro.',
      },
    },
    {
      titulo: 'Quitar denominadores',
      texto:
        'Multiplica **cada término** por el mcm de los denominadores, también los que no tienen denominador. Cada fracción se convierte en (mcm : denominador) por su numerador.\n\n$$\\frac{x}{2} + \\frac{x-1}{3} = 3 \\xrightarrow{\\ \\cdot 6\\ } 3x + 2(x-1) = 18$$\n\nEl numerador $(x-1)$ va **entre paréntesis**, porque el 2 multiplica a todo.',
      comprueba: {
        pregunta: 'Al multiplicar $\\frac{x}{4} + 1 = \\frac{x}{2}$ por 4, ¿qué queda?',
        opciones: ['$x + 4 = 2x$', '$x + 1 = 2x$', '$x + 4 = x$'],
        porque: 'Se multiplica cada término, también el 1: $4\\cdot 1 = 4$ y $4\\cdot\\frac{x}{2} = 2x$.',
      },
    },
  ],
  ejemplo: {
    enunciado: 'Resuelve $3(x - 2) - 4 = x + 6$',
    pasos: [
      '**Quitar paréntesis**: $3x - 6 - 4 = x + 6$',
      '**Agrupar**: $3x - x = 6 + 6 + 4$',
      '**Reducir**: $2x = 16$',
      '**Despejar**: $x = \\frac{16}{2} = 8$',
      '**Comprobar**: izquierda $3(8 - 2) - 4 = 14$; derecha $8 + 6 = 14$. ✓',
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const x = ent(-8, 8)
      const a = repetir(() => noCero(-7, 7), (v) => Math.abs(v) > 1)
      const b = noCero(-12, 12)
      const c = a * x + b
      return {
        enunciado: `Resuelve: $${poli([a, b])} = ${c}$`,
        final: fin([['$x$', x]]),
        errores: [
          err(`Al pasar el ${p(b)} al otro lado no le has cambiado el signo.`, (c + b) / a),
          err(`Te has parado en $${cx(a)} = ${c - b}$: falta dividir entre ${a}.`, c - b),
        ],
        pasos: [
          num(
            `Pasa el ${p(b)} al otro lado. Queda $${cx(a)} = \\square$`,
            [['Número', c - b]],
            `Está ${b > 0 ? 'sumando' : 'restando'}, así que pasa ${b > 0 ? 'restando' : 'sumando'}.`,
            `$${cx(a)} = ${c} ${sig(-b)} = ${c - b}$`,
          ),
          num(
            'Despeja $x$.',
            [['x', x]],
            `El ${a} está multiplicando a la $x$: pasa dividiendo, con su signo.`,
            `$x = \\frac{${c - b}}{${a}} = ${x}$\n**Comprobación**: $${a}\\cdot ${p(x)} ${sig(b)} = ${c}$ ✓`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const x = ent(-8, 8)
      const { a, b, c, d } = repetir(
        () => ({ a: noCero(-5, 5), b: noCero(-6, 6), c: ent(1, 9), d: noCero(-5, 5) }),
        ({ a, d }) => a !== d && Math.abs(a) > 1,
      )
      const e = a * (x + b) - c - d * x
      const A = a - d, B = e + c - a * b
      return {
        enunciado: `Resuelve: $${a}(${poli([1, b])}) - ${c} = ${poli([d, e])}$`,
        final: fin([['$x$', x]]),
        errores: [
          err(`Al quitar el paréntesis solo has multiplicado la $x$: el ${a} también multiplica al ${p(b)}.`, (e + c - b) / A),
          err(`Al pasar $${cx(d)}$ a la izquierda no le has cambiado el signo.`, B / (a + d)),
          err(`Al pasar $-${c}$ a la derecha no le has cambiado el signo.`, (e - c - a * b) / A),
          err('Al pasar el número que sale del paréntesis no le has cambiado el signo.', (e + c + a * b) / A),
        ],
        pasos: [
          num(
            `Quita el paréntesis: $${a}(${poli([1, b])}) = ${cx(a)} + \\square$. ¿Qué número sale?`,
            [['Número', a * b]],
            `Multiplica el ${a} por cada término de dentro: $${a}\\cdot x$ y $${a}\\cdot ${p(b)}$.`,
            `$${a}(${poli([1, b])}) = ${poli([a, a * b])}$\nLa ecuación queda: $${poli([a, a * b])} - ${c} = ${poli([d, e])}$`,
          ),
          num(
            'Agrupa (las $x$ a la izquierda, los números a la derecha) y reduce. Queda $\\square\\, x = \\square$',
            [['Coeficiente de x', A], ['Número', B]],
            `La $${cx(d)}$ pasa a la izquierda cambiando de signo. Los números ${p(a * b)} y $-${c}$ pasan a la derecha cambiando de signo.`,
            `$${cx(a)} ${d < 0 ? '+' : '-'} ${cx(Math.abs(d))} = ${e} ${sig(-a * b)} + ${c}$\n$${cx(A)} = ${B}$`,
          ),
          num(
            'Despeja $x$.',
            [['x', x]],
            `Divide ${B} entre ${A}.`,
            `$x = \\frac{${B}}{${A}} = ${x}$`,
          ),
        ],
      }
    }

    // x/p1 + (x - q)/p2 = s, con números elegidos para que todo sea entero
    // Elegimos la solución x = p1·k y q para que (x - q)/p2 = j sea entero
    const { p1, p2, q, s } = repetir(
      () => {
        const p1 = ent(2, 6), p2 = ent(2, 6)
        const k = noCero(-3, 3), j = ent(-3, 3)
        return { p1, p2, q: p1 * k - p2 * j, s: k + j }
      },
      ({ p1, p2, q }) => p1 !== p2 && q !== 0 && Math.abs(q) <= 12,
    )
    // la solución real de esta ecuación
    const m = mcm(p1, p2)
    const m1 = m / p1, m2 = m / p2
    const A = m1 + m2, B = m * s + m2 * q
    const sol = B / A
    return {
      enunciado: `Resuelve: $\\frac{x}{${p1}} + \\frac{${poli([1, -q])}}{${p2}} = ${s}$`,
      final: fin([['$x$', sol]]),
      errores: [
        err(`Al quitar denominadores no has multiplicado el ${s} de la derecha por ${m}.`, (s + m2 * q) / A),
        err('Al quitar denominadores no has puesto el numerador entre paréntesis: el número multiplica a los dos términos.', (m * s + q) / A),
        err('Al pasar el número al otro lado no le has cambiado el signo.', (m * s - m2 * q) / A),
      ],
      pasos: [
        num(
          'Quitar denominadores: ¿por qué número multiplicas toda la ecuación?',
          [['mcm', m]],
          `El mcm de los denominadores ${p1} y ${p2}.`,
          `$\\text{mcm}(${p1}, ${p2}) = ${m}$`,
        ),
        num(
          `Multiplica todo por ${m}. Queda $\\square\\, x + \\square\\,(${poli([1, -q])}) = \\square$`,
          [['Nº delante de x', m1], ['Nº delante del paréntesis', m2], ['Derecha', m * s]],
          `Cada fracción: ${m} entre su denominador. El ${s} de la derecha también se multiplica por ${m}.`,
          `$${m1 === 1 ? '' : m1}x + ${m2}(${poli([1, -q])}) = ${m * s}$`,
        ),
        num(
          'Quita el paréntesis, agrupa y reduce. Queda $\\square\\, x = \\square$',
          [['Coeficiente de x', A], ['Número', B]],
          `$${m2}(${poli([1, -q])}) = ${poli([m2, -m2 * q])}$. Luego pasa el número a la derecha.`,
          `$${poli([m1, 0])} + ${poli([m2, -m2 * q])} = ${m * s}$\n$${cx(A)} = ${m * s} ${sig(m2 * q)} = ${B}$`,
        ),
        num('Despeja $x$.', [['x', sol]], `Divide ${B} entre ${A}.`, `$x = \\frac{${B}}{${A}} = ${sol}$`),
      ],
    }
  },
  conceptos: [
    {
      enunciado: 'En $-3x = 12$, ¿cuánto vale $x$?',
      pasos: [opc('Elige', ['$-4$', '$4$', '$15$'], 'El $-3$ multiplica: pasa dividiendo, con su signo.', '$x = \\frac{12}{-3} = -4$')],
    },
    {
      enunciado: '¿A qué es igual $-2(x - 5)$?',
      pasos: [opc('Elige', ['$-2x + 10$', '$-2x - 10$', '$-2x - 5$'], 'El $-2$ multiplica a los dos términos, con su signo.', '$-2\\cdot x = -2x$ y $-2\\cdot(-5) = +10$')],
    },
  ],
}
