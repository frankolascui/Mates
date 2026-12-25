import type { Leccion } from '../../tipos'
import { Q, ent, elegir, mcd, mcm, fr, simplificando, repetir, limpia } from '../../mates'
import { num, opc, fin, err } from '../ayudas'

// Parejas de denominadores que dan un mcm cómodo (como en un examen real)
const PAREJAS = [[2, 3], [3, 4], [2, 5], [4, 6], [3, 6], [2, 8], [4, 8], [6, 8], [3, 5], [4, 10], [6, 9], [5, 10], [3, 9], [2, 6], [4, 12], [6, 10]]

/** Fracción a/b ya simplificada, con a entre 1 y 9 */
function fraccion(b: number): Q {
  let a = ent(1, 9)
  while (mcd(a, b) !== 1) a = ent(1, 9)
  return new Q(a, b)
}

/** Pasos para sumar/restar dos fracciones con el método del mcm. Devuelve el resultado. */
function pasosSuma(a: Q, b: Q, suma: boolean) {
  const m = mcm(a.d, b.d)
  const ka = m / a.d, kb = m / b.d
  const na = a.n * ka, nb = b.n * kb
  const arriba = suma ? na + nb : na - nb
  const r = new Q(arriba, m)
  const s = suma ? '+' : '-'
  return {
    r,
    pasos: [
      num(
        `Denominador común: ¿cuál es el mcm de ${a.d} y ${b.d}?`,
        [['mcm', m]],
        `Escribe los múltiplos de ${Math.max(a.d, b.d)} (${[1, 2, 3, 4].map((i) => i * Math.max(a.d, b.d)).join(', ')}...) y quédate con el primero que también sea múltiplo de ${Math.min(a.d, b.d)}.`,
        `$\\text{mcm}(${a.d}, ${b.d}) = ${m}$`,
      ),
      num(
        `Pasa las dos fracciones a denominador ${m}. ¿Qué numeradores quedan?`,
        [['1ª fracción', na], ['2ª fracción', nb]],
        `Divide ${m} entre cada denominador y multiplica el numerador por lo que salga. Por ejemplo: $${m} : ${a.d} = ${ka}$, así que el numerador ${a.n} se multiplica por ${ka}.`,
        ([[a, ka], [b, kb]] as [Q, number][])
          .map(([f, k]) =>
            k === 1 ? `$${f.tex}$ ya tiene denominador ${m}` : `$${f.tex} = ${fr(f.n * k, m)}$ (arriba y abajo por ${k})`,
          )
          .join('\n'),
      ),
      num(
        'Opera los numeradores (el denominador se queda igual) y simplifica si se puede.',
        [['Resultado', r.valor]],
        `Calcula $${na} ${s} ${nb < 0 ? `(${nb})` : nb}$ y pon el resultado sobre ${m}. Después mira si numerador y denominador tienen algún divisor común.`,
        `$${fr(na, m)} ${s} ${fr(nb, m)} = ${fr(arriba, m)}${simplificando(arriba, m)}$`,
      ),
    ],
  }
}

export const fracciones: Leccion = {
  id: 'fracciones',
  simbolo: '\\frac{a}{b}',
  titulo: 'Fracciones y operaciones combinadas',
  resumen: 'Sumar, multiplicar y dividir fracciones respetando el orden de las operaciones.',
  habilidades: ['Sumar y restar', 'Combinadas con multiplicación', 'Paréntesis y división'],
  teoria: [
    {
      titulo: 'Qué es simplificar',
      texto:
        'Una fracción no cambia si multiplicas o divides **arriba y abajo por el mismo número**. Simplificar es dividir ambos por su **máximo común divisor** hasta que ya no compartan ningún divisor.\n\n$$\\frac{12}{18} = \\frac{12:6}{18:6} = \\frac{2}{3}$$\n\nEl resultado final siempre se da simplificado.',
      comprueba: {
        pregunta: '¿Cuál es $\\frac{20}{30}$ simplificada del todo?',
        opciones: ['$\\frac{2}{3}$', '$\\frac{10}{15}$', '$\\frac{4}{6}$'],
        porque: 'El máximo común divisor de 20 y 30 es 10: $\\frac{20:10}{30:10} = \\frac{2}{3}$. Las otras dos valen lo mismo, pero aún se pueden reducir.',
      },
    },
    {
      titulo: 'Sumar y restar: el método del mcm',
      texto:
        'Solo se pueden sumar fracciones que tengan el **mismo denominador** (no puedes sumar cuartos con sextos, igual que no sumas metros con centímetros sin convertir).\n\n1. Calcula el **mcm** de los denominadores.\n2. Pasa cada fracción a ese denominador: divide el mcm entre su denominador y **multiplica arriba por lo que salga**.\n3. Suma o resta los numeradores. El denominador **no se toca**.\n4. Simplifica.\n\n$$\\frac{1}{4} + \\frac{5}{6} = \\frac{3}{12} + \\frac{10}{12} = \\frac{13}{12}$$',
      comprueba: {
        pregunta: 'Para sumar $\\frac{1}{4} + \\frac{1}{6}$, ¿en qué se convierte $\\frac{1}{6}$?',
        opciones: ['$\\frac{2}{12}$', '$\\frac{1}{12}$', '$\\frac{3}{12}$'],
        porque: 'El mcm es 12 y $12 : 6 = 2$, así que se multiplica por 2 arriba y abajo. $\\frac{1}{12}$ cambia el denominador pero olvida el numerador.',
      },
    },
    {
      titulo: 'Multiplicar y dividir',
      texto:
        '**Multiplicar**: numerador por numerador y denominador por denominador. Truco: simplifica **antes** de multiplicar, cruzando números, y las cuentas salen más pequeñas.\n\n$$\\frac{2}{3}\\cdot\\frac{9}{4} = \\frac{2\\cdot 9}{3\\cdot 4} = \\frac{18}{12} = \\frac{3}{2}$$\n\n**Dividir** es multiplicar por la **inversa** (dar la vuelta a la segunda fracción):\n\n$$\\frac{2}{3} : \\frac{4}{5} = \\frac{2}{3}\\cdot\\frac{5}{4} = \\frac{10}{12} = \\frac{5}{6}$$',
      comprueba: {
        pregunta: '¿A qué es igual $\\frac{3}{5} : \\frac{2}{7}$?',
        opciones: ['$\\frac{3}{5}\\cdot\\frac{7}{2}$', '$\\frac{5}{3}\\cdot\\frac{2}{7}$', '$\\frac{3}{5}\\cdot\\frac{2}{7}$'],
        porque: 'Se da la vuelta solo a la segunda, la que divide. La primera se queda igual.',
      },
    },
    {
      titulo: 'El orden de las operaciones',
      texto:
        'Cuando hay varias operaciones, se hacen **siempre** en este orden:\n\n1. **Paréntesis**\n2. **Potencias y raíces**\n3. **Multiplicaciones y divisiones**, de izquierda a derecha\n4. **Sumas y restas**\n\nError típico: en $2 + 3\\cdot 4$ sumar primero. Lo correcto es $2 + 12 = 14$, no $5\\cdot 4 = 20$.\n\nConsejo: antes de calcular nada, **subraya qué va primero**. Escribe una línea por cada operación que hagas.',
      comprueba: {
        pregunta: 'En $10 - 6 : 2$, ¿qué haces primero?',
        opciones: ['$6 : 2$', '$10 - 6$', 'Da igual el orden'],
        porque: 'La división va antes que la resta: $10 - 3 = 7$. Si restas primero sale $4 : 2 = 2$, que está mal.',
      },
    },
  ],
  ejemplo: {
    enunciado: 'Calcula $\\frac{2}{3} - \\frac{1}{4}\\cdot\\frac{2}{5}$',
    pasos: [
      '**Qué va primero**: hay una resta y una multiplicación. La multiplicación va antes.',
      '**Multiplicación**: $\\frac{1}{4}\\cdot\\frac{2}{5} = \\frac{1\\cdot 2}{4\\cdot 5} = \\frac{2}{20} = \\frac{1}{10}$',
      '**Denominador común** de $\\frac{2}{3} - \\frac{1}{10}$: $\\text{mcm}(3, 10) = 30$.',
      '**Pasar a denominador 30**: $\\frac{2}{3} = \\frac{20}{30}$ (por 10) y $\\frac{1}{10} = \\frac{3}{30}$ (por 3).',
      '**Restar numeradores**: $\\frac{20}{30} - \\frac{3}{30} = \\frac{17}{30}$. 17 es primo, así que no se simplifica.',
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const [d1, d2] = elegir(PAREJAS).sort(() => Math.random() - 0.5)
      const suma = Math.random() < 0.5
      const a = fraccion(d1), b = fraccion(d2)
      const { pasos, r } = pasosSuma(a, b, suma)
      const s = suma ? 1 : -1
      return {
        enunciado: `Calcula y simplifica: $${a.tex} ${suma ? '+' : '-'} ${b.tex}$`,
        final: fin([['Resultado', r.valor]]),
        errores: [
          err('Has operado también los denominadores. Solo se operan los numeradores, y antes hay que tener un denominador común.', (a.n + s * b.n) / (a.d + s * b.d)),
          err('Has sumado o restado los denominadores. El denominador común es el mcm, no la suma.', (a.n + s * b.n) / (a.d + b.d)),
          err('Has cambiado el denominador al mcm, pero sin multiplicar los numeradores por lo mismo.', (a.n + s * b.n) / mcm(a.d, b.d)),
          err(suma ? 'Has restado en vez de sumar.' : 'Has sumado en vez de restar.', a.valor - s * b.valor),
        ],
        pasos,
      }
    }

    if (nivel === 2) {
      // a ± b·c, eligiendo números para que todo salga limpio
      const { a, b, c, p } = repetir(
        () => {
          const a = fraccion(elegir([2, 3, 4, 5, 6]))
          const b = fraccion(elegir([2, 3, 4, 5, 6, 8]))
          const c = fraccion(elegir([2, 3, 4, 5, 6, 9]))
          return { a, b, c, p: b.por(c) }
        },
        ({ a, p }) => limpia(p, 12, 10) && p.d !== 1 && p.d !== a.d && mcm(a.d, p.d) <= 30,
      )
      const suma = Math.random() < 0.5
      const s = suma ? '+' : '-'
      const resto = pasosSuma(a, p, suma)
      return {
        enunciado: `Calcula: $${a.tex} ${s} ${b.tex}\\cdot ${c.tex}$`,
        final: fin([['Resultado', resto.r.valor]]),
        errores: [
          err(`Has hecho la ${suma ? 'suma' : 'resta'} antes que la multiplicación. La multiplicación va siempre primero.`, (a.valor + (suma ? 1 : -1) * b.valor) * c.valor),
          err('La multiplicación está bien, pero al final has operado también los denominadores.', (a.n + (suma ? 1 : -1) * p.n) / (a.d + p.d)),
          err('La multiplicación está bien, pero has puesto el denominador común sin multiplicar los numeradores.', (a.n + (suma ? 1 : -1) * p.n) / mcm(a.d, p.d)),
          err('Has calculado bien la multiplicación, pero falta la otra operación.', p.valor),
        ],
        pasos: [
          opc(
            '¿Qué operación se hace primero?',
            ['La multiplicación', `La ${suma ? 'suma' : 'resta'}`, 'Da igual el orden'],
            'Recuerda el orden: paréntesis, potencias, multiplicaciones y divisiones, sumas y restas.',
            `Primero la **multiplicación**: va antes que la ${suma ? 'suma' : 'resta'}.`,
          ),
          num(
            `Calcula $${b.tex}\\cdot ${c.tex}$ y simplifica.`,
            [['Producto', p.valor]],
            'Arriba por arriba y abajo por abajo. Si puedes, simplifica cruzando antes de multiplicar.',
            `$${b.tex}\\cdot ${c.tex} = \\frac{${b.n}\\cdot ${c.n}}{${b.d}\\cdot ${c.d}} = ${fr(b.n * c.n, b.d * c.d)}${simplificando(b.n * c.n, b.d * c.d)}$\nAhora queda: $${a.tex} ${s} ${p.tex}$`,
          ),
          ...resto.pasos,
        ],
      }
    }

    // (a - b) : c
    const { a, b, c, par, r } = repetir(
      () => {
        const [d1, d2] = elegir(PAREJAS)
        const a = fraccion(d1), b = fraccion(d2)
        const c = fraccion(elegir([2, 3, 4, 5]))
        const par = a.menos(b)
        return { a, b, c, par, r: par.entre(c) }
      },
      ({ par, r }) => par.n !== 0 && limpia(r, 20, 12),
    )
    const res = pasosSuma(a, b, false)
    const inv = new Q(c.d, c.n)
    return {
      enunciado: `Calcula: $\\left(${a.tex} - ${b.tex}\\right) : ${c.tex}$`,
      final: fin([['Resultado', r.valor]]),
      errores: [
        err('El paréntesis está bien, pero has multiplicado en vez de dividir: falta dar la vuelta a la segunda fracción.', par.por(c).valor),
        err('El paréntesis está bien, pero has dado la vuelta a la fracción equivocada. Se invierte la segunda, la que divide.', c.valor / par.valor),
        err('Has hecho la división antes que el paréntesis. El paréntesis va siempre primero.', a.valor - b.valor / c.valor),
        err('El paréntesis está bien, pero falta la división.', par.valor),
      ],
      pasos: [
        ...res.pasos.map((p, i) =>
          i === 0 ? { ...p, pregunta: 'Primero el **paréntesis**. ' + p.pregunta } : p,
        ),
        num(
          `Dividir es multiplicar por la inversa. ¿Cuál es la inversa de $${c.tex}$?`,
          [['Inversa', inv.valor]],
          'La inversa es la misma fracción dada la vuelta.',
          `La inversa de $${c.tex}$ es $${inv.tex}$`,
        ),
        num(
          `Calcula $${par.texP}\\cdot ${inv.tex}$ y simplifica.`,
          [['Resultado', r.valor]],
          'Arriba por arriba, abajo por abajo, y simplifica.',
          `$${par.texP} : ${c.tex} = ${par.texP}\\cdot ${inv.tex} = ${fr(par.n * inv.n, par.d * inv.d)}${simplificando(par.n * inv.n, par.d * inv.d)}$`,
        ),
      ],
    }
  },
  conceptos: [
    {
      enunciado: '¿Cuánto vale $5 - 2\\cdot 3$?',
      pasos: [opc('Elige el resultado', ['$-1$', '$9$', '$3$'], 'La multiplicación va antes que la resta.', '$5 - 2\\cdot 3 = 5 - 6 = -1$')],
    },
    {
      enunciado: '¿Cuál de estas igualdades es correcta?',
      pasos: [
        opc(
          'Elige la correcta',
          ['$\\frac{a+b}{a} = 1 + \\frac{b}{a}$', '$\\frac{a+b}{a} = b$', '$\\frac{1}{a}+\\frac{1}{b} = \\frac{1}{a+b}$'],
          'Una fracción cuyo numerador es una suma se puede separar en dos fracciones. Al revés no funciona.',
          '$\\frac{a+b}{a} = \\frac{a}{a} + \\frac{b}{a} = 1 + \\frac{b}{a}$\nLas otras dos son errores típicos: no se puede "tachar" un sumando.',
        ),
      ],
    },
    {
      enunciado: 'Al sumar $\\frac{1}{2} + \\frac{1}{3}$, un alumno escribe $\\frac{2}{5}$. ¿Qué ha hecho mal?',
      pasos: [
        opc(
          'Elige',
          ['Ha sumado los denominadores', 'Nada, está bien', 'No ha simplificado'],
          'Los denominadores nunca se suman.',
          'Ha sumado arriba con arriba y abajo con abajo. Lo correcto: $\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$',
        ),
      ],
    },
  ],
}
