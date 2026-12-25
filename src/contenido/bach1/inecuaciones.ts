import type { Leccion } from '../../tipos'
import { Q, ent, noCero, poli, repetir } from '../../mates'
import { num, opc, xMenos } from '../ayudas'
import { R, concepto, finOpc, lineas, par, parrafos, tarjeta } from './util'

const SIGNOS = { '<': '<', '<=': R`\leq`, '>': '>', '>=': R`\geq` } as const
type Signo = keyof typeof SIGNOS
const signos = Object.keys(SIGNOS) as Signo[]
const girar = (s: Signo): Signo => (({ '<': '>', '<=': '>=', '>': '<', '>=': '<=' }) as const)[s]

const izq = (x: string | number, cerrado: boolean) => R`$(-\infty, ${x}${cerrado ? ']' : ')'}$`
const der = (x: string | number, cerrado: boolean) => R`$${cerrado ? '[' : '('}${x}, +\infty)$`

export const inecuaciones: Leccion = {
  id: 'inecuaciones',
  simbolo: 'x<a',
  titulo: 'Inecuaciones',
  resumen: 'De primer grado, de segundo grado y con cocientes.',
  habilidades: ['Inecuaciones de primer grado', 'Inecuaciones de segundo grado', 'Inecuaciones con cocientes'],
  teoria: [
    tarjeta(
      'Como una ecuación, con una trampa',
      parrafos(
        'Se resuelven igual que las ecuaciones, pero la solución es un **intervalo**.',
        R`La trampa: si multiplicas o divides por un **número negativo**, el signo de desigualdad **se da la vuelta**.`,
        R`$$-2x < 6 \Rightarrow x > -3$$`,
        '¿Por qué? $2 < 5$ es verdad, pero al cambiar de signo queda $-2 > -5$: en los negativos el orden se invierte.',
      ),
      R`¿Cuál es la solución de $-3x \geq 12$?`,
      [R`$x \leq -4$`, R`$x \geq -4$`, R`$x \leq 4$`],
      'Se divide entre $-3$, que es negativo: el signo se gira.',
    ),
    tarjeta(
      'Segundo grado: raíces y signos',
      parrafos(
        lineas(
          '1. Pasa todo a un lado, para comparar con 0.',
          '2. Halla las **raíces**: parten la recta en trozos.',
          '3. Prueba **un número de cada trozo** y anota el signo.',
          '4. Quédate con los trozos que cumplen.',
        ),
        R`Atajo: si $a > 0$, la parábola es negativa **entre** las raíces y positiva **fuera**.`,
      ),
      '¿Dónde es negativa la parábola $y = (x - 1)(x - 4)$?',
      ['Entre 1 y 4', 'Fuera de 1 y 4', 'En ningún sitio'],
      'Con $x = 2$ sale $1\\cdot(-2) = -2$, negativo.',
      'parabola',
    ),
    tarjeta(
      'Cocientes: el denominador nunca entra',
      parrafos(
        R`En $\frac{x - 1}{x - 4} \geq 0$ se hace lo mismo: el signo cambia en los números que anulan el numerador (1) o el denominador (4).`,
        R`Cuidado: **no multipliques por el denominador**, porque no sabes si es positivo o negativo.`,
        R`El que anula el denominador va **siempre con paréntesis**: ahí la fracción no existe. Aquí sale $(-\infty, 1] \cup (4, +\infty)$.`,
      ),
      R`En $\frac{x + 2}{x - 5} \leq 0$, ¿cuál de estos números es solución?`,
      ['$-2$', '$5$', '$6$'],
      'Con $-2$ el numerador es 0, y $0 \\leq 0$ se cumple. Con 5 no existe la fracción y con 6 es positiva.',
    ),
  ],
  ejemplo: {
    enunciado: R`Resuelve $x^2 - 2x > 8$`,
    pasos: [
      '**Todo a un lado**: $x^2 - 2x - 8 > 0$',
      R`**Raíces**: $x = \frac{2 \pm \sqrt{4 + 32}}{2} = \frac{2 \pm 6}{2}$, es decir, $4$ y $-2$`,
      '**Signos**: con $x = -3$ sale $7$ (+); con $x = 0$ sale $-8$ (−); con $x = 5$ sale $7$ (+)',
      R`**Elegir los positivos**: $(-\infty, -2) \cup (4, +\infty)$. Con $>$ los extremos no entran.`,
    ],
  },
  generar(nivel) {
    const signo = signos[ent(0, 3)]
    const cerrado = signo.length === 2
    const mayor = signo.startsWith('>')
    const S = SIGNOS[signo]

    if (nivel === 1) {
      // ax + b (signo) cx + d
      const { a, b, c, d } = repetir(
        () => {
          const a = noCero(-6, 6), c = noCero(-6, 6), b = noCero(-9, 9), x0 = ent(-6, 6)
          return { a, b, c, d: (a - c) * x0 + b }
        },
        ({ a, c, d, b }) => Math.abs(a - c) > 1 && d !== 0 && Math.abs(d) <= 30 && d !== b,
      )
      const k = a - c, n = d - b
      const x0 = new Q(n, k)
      const giro = k < 0
      const aDerecha = mayor !== giro
      const sol = aDerecha ? der : izq, otra = aDerecha ? izq : der
      const final = giro ? girar(signo) : signo
      return {
        enunciado: `Resuelve: $${poli([a, b])} ${S} ${poli([c, d])}$`,
        finalOpcion: finOpc(
          sol(x0.tex, cerrado),
          [
            [otra(x0.tex, cerrado), giro ? `Al dividir entre ${k}, que es negativo, el signo se gira.` : `Has girado el signo, pero divides entre ${k}, que es positivo.`],
            [sol(x0.tex, !cerrado), cerrado ? 'El signo lleva «igual»: el extremo entra, con corchete.' : 'El signo no lleva «igual»: el extremo no entra, con paréntesis.'],
            [sol(-x0.valor === 0 ? '1' : new Q(-n, k).tex, cerrado), 'El número de la frontera no es ese. Revisa los signos al pasar términos.'],
          ],
          'Resuelve como una ecuación y piensa si has dividido entre un negativo.',
          `$${k}x ${S} ${n}$`,
        ),
        pasos: [
          num(
            `Agrupa: $\\square\\,x ${S} \\square$`,
            [['Número con $x$', k], ['Número', n]],
            'Las $x$ a la izquierda y los números a la derecha. Al pasar, cambian de signo.',
            `$${a}x - ${par(c)}x ${S} ${d} - ${par(b)}$, es decir, $${k}x ${S} ${n}$`,
          ),
          opc(
            `Divide entre ${k}. ¿Qué queda?`,
            [`$x ${SIGNOS[final]} ${x0.tex}$`, `$x ${SIGNOS[girar(final)]} ${x0.tex}$`],
            '¿Es negativo el número entre el que divides?',
            `Dividimos entre ${k}, que es ${giro ? 'negativo: **el signo se gira**' : 'positivo: el signo no cambia'}. $x ${SIGNOS[final]} ${x0.tex}$`,
          ),
          opc(
            'Escríbelo como intervalo',
            [sol(x0.tex, cerrado), otra(x0.tex, cerrado), sol(x0.tex, !cerrado)],
            'Mayor va hacia $+\\infty$; menor, hacia $-\\infty$. ¿Entra el extremo?',
            `Solución: ${sol(x0.tex, cerrado)}`,
          ),
        ],
      }
    }

    const { p, q } = repetir(
      () => ({ p: ent(-6, 5), q: ent(-5, 6) }),
      ({ p, q }) => p < q && (nivel === 3 || p + q !== 0),
    )
    // Trozos con extremos independientes: en los cocientes solo entra el del numerador
    const entre = (cp: boolean, cq: boolean) => `$${cp ? '[' : '('}${p}, ${q}${cq ? ']' : ')'}$`
    const fuera = (cp: boolean, cq: boolean) => R`$(-\infty, ${p}${cp ? ']' : ')'} \cup ${cq ? '[' : '('}${q}, +\infty)$`

    if (nivel === 2) {
      const c = [1, -(p + q), p * q]
      const buena = mayor ? fuera : entre, mala = mayor ? entre : fuera
      const x = p + 1 < q ? p + 1 : (p + q) / 2
      const prueba = (v: number) => (v - p) * (v - q)
      const enTex = (v: number) => (Number.isInteger(v) ? String(v) : new Q(Math.round(v * 4), 4).tex)
      return {
        enunciado: `Resuelve: $${poli(c)} ${S} 0$`,
        finalOpcion: finOpc(
          buena(cerrado, cerrado),
          [
            [mala(cerrado, cerrado), mayor ? 'Ahí la parábola es negativa. Se piden los valores positivos, que están fuera de las raíces.' : 'Ahí la parábola es positiva. Se piden los valores negativos, que están entre las raíces.'],
            [buena(!cerrado, !cerrado), cerrado ? 'El signo lleva «igual»: las raíces entran, con corchete.' : 'El signo no lleva «igual»: las raíces no entran, con paréntesis.'],
            [mayor ? der(q, cerrado) : izq(q, cerrado), 'Has tratado la inecuación como si tuviera un solo punto de corte. Hay dos raíces y tres trozos.'],
          ],
          'Halla las raíces y prueba un número de cada trozo.',
          `Raíces: ${p} y ${q}`,
        ),
        pasos: [
          num(
            `Halla las raíces de $${poli(c)} = 0$`,
            [['Una', p], ['Otra', q]],
            'Usa la fórmula de segundo grado.',
            `Raíces: $x = ${p}$ y $x = ${q}$. Parten la recta en tres trozos.`,
            true,
          ),
          num(
            `¿Cuánto vale $${poli(c)}$ en $x = ${enTex(x)}$, que está entre las raíces?`,
            [['Valor', prueba(x)]],
            'Sustituye la $x$ por ese número.',
            `Sale $${enTex(prueba(x))}$, negativo. Entre las raíces es negativa y fuera, positiva.`,
          ),
          opc(
            `Se piden los trozos donde es ${mayor ? 'mayor' : 'menor'} que 0${cerrado ? ' o igual' : ''}. ¿Cuál es la solución?`,
            [buena(cerrado, cerrado), mala(cerrado, cerrado), buena(!cerrado, !cerrado)],
            'Elige el signo que toca y decide si entran las raíces.',
            `Solución: ${buena(cerrado, cerrado)}`,
          ),
        ],
      }
    }

    // (x - n) / (x - d) (signo) 0
    const numeradorPrimero = Math.random() < 0.5
    const n = numeradorPrimero ? p : q, d = numeradorPrimero ? q : p
    const cp = cerrado && numeradorPrimero, cq = cerrado && !numeradorPrimero
    const buena = mayor ? fuera : entre, mala = mayor ? entre : fuera
    const malas: [string, string][] = [
      [mala(cp, cq), 'Has elegido los trozos con el signo contrario. Prueba un número de cada trozo.'],
      cerrado
        ? [buena(true, true), `En $x = ${d}$ el denominador es 0 y la fracción no existe: ese extremo va siempre con paréntesis.`]
        : [buena(true, true), 'El signo no lleva «igual», y además el que anula el denominador nunca puede entrar.'],
      cerrado
        ? [buena(false, false), `En $x = ${n}$ la fracción vale 0, y el signo lleva «igual»: ese extremo sí entra.`]
        : [mayor ? der(d, false) : izq(d, false), 'Al multiplicar por el denominador has perdido un trozo: no sabes si es positivo o negativo.'],
    ]
    return {
      enunciado: R`Resuelve: $\frac{${xMenos(n)}}{${xMenos(d)}} ${S} 0$`,
      finalOpcion: finOpc(buena(cp, cq), malas, 'Busca los números que anulan arriba y abajo, y prueba cada trozo.', `Puntos: ${n} (arriba) y ${d} (abajo)`),
      pasos: [
        num(
          '¿Qué números anulan el numerador y el denominador?',
          [['Numerador', n], ['Denominador', d]],
          'Iguala cada uno a 0.',
          `El numerador se anula en $${n}$ y el denominador en $${d}$. Parten la recta en tres trozos.`,
        ),
        opc(
          `Entre ${p} y ${q}, ¿qué signo tiene la fracción?`,
          ['Negativo', 'Positivo'],
          'Prueba un número de en medio: uno de los dos es positivo y el otro negativo.',
          'Entre los dos números, uno es positivo y el otro negativo: la fracción es negativa. Fuera, los dos tienen el mismo signo: positiva.',
        ),
        opc(
          '¿Cuál es la solución?',
          [buena(cp, cq), mala(cp, cq), malas[1][0]],
          'El que anula el denominador nunca entra.',
          lineas(
            `Se pide ${mayor ? 'mayor' : 'menor'} que 0${cerrado ? ' o igual: entra ' + `$${n}$, pero nunca $${d}$` : ''}.`,
            `Solución: ${buena(cp, cq)}`,
          ),
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      '¿Cuál es la solución de $x^2 + 1 < 0$?',
      ['No tiene solución', 'Todos los números', '$(-1, 1)$'],
      '¿Puede ser negativo un cuadrado más 1?',
      '$x^2 + 1$ siempre vale al menos 1, así que nunca es negativo.',
    ),
    concepto(
      R`Un alumno resuelve $\frac{1}{x} > 1$ así: "multiplico por $x$ y queda $1 > x$". ¿Qué falla?`,
      ['$x$ puede ser negativo y el signo se giraría', 'Nada, está bien', 'Debía dividir en vez de multiplicar'],
      'Prueba con $x = -1$.',
      R`$x = -1$ cumple $1 > x$, pero $\frac{1}{-1} = -1$ no es mayor que 1. La solución correcta es $(0, 1)$.`,
    ),
  ],
}
