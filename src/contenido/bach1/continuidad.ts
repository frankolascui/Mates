import type { Leccion } from '../../tipos'
import { Q, elegir, ent, evaluar, noCero, poli, repetir } from '../../mates'
import { err, fin, num, opc, xMenos } from '../ayudas'
import { R, concepto, lineas, par, parrafos, tarjeta } from './util'

export const continuidad: Leccion = {
  id: 'continuidad',
  simbolo: R`\Rightarrow\!\mid`,
  titulo: 'Continuidad y asíntotas',
  resumen: 'Funciones a trozos, discontinuidades y rectas a las que se pega la gráfica.',
  habilidades: ['Continuidad con un parámetro', 'Asíntotas verticales y horizontales', 'Asíntotas oblicuas'],
  teoria: [
    tarjeta(
      'Continua: sin saltos ni agujeros',
      parrafos(
        '$f$ es continua en $x = a$ si se cumplen las tres a la vez:',
        lineas(
          '1. Existe $f(a)$.',
          R`2. Existe el límite: los dos laterales coinciden.`,
          R`3. Son iguales: $\lim_{x \to a} f(x) = f(a)$.`,
        ),
        'Los polinomios son continuos siempre. En una función a trozos, **el único punto dudoso es donde cambia de fórmula**.',
        'Si el límite existe pero no coincide con $f(a)$, es **evitable** (un agujero). Si los laterales son distintos, hay un **salto**.',
      ),
      R`$f(x) = \frac{x^2 - 4}{x - 2}$ no está definida en 2, pero su límite ahí es 4. ¿Qué discontinuidad es?`,
      ['Evitable', 'De salto finito', 'De salto infinito'],
      'El límite existe: basta con definir $f(2) = 4$ para tapar el agujero.',
    ),
    tarjeta(
      'Asíntotas verticales y horizontales',
      parrafos(
        'Una asíntota es una recta a la que la gráfica se pega cada vez más.',
        lineas(
          R`- **Vertical** $x = a$: donde se anula el denominador y el límite da $\pm\infty$.`,
          R`- **Horizontal** $y = L$: si $\lim_{x \to \infty} f(x) = L$, un número.`,
        ),
        'Cuidado: si en $x = a$ también se anula el numerador, puede ser solo un agujero. Comprueba el límite.',
      ),
      R`¿Qué asíntota horizontal tiene $f(x) = \frac{4x + 1}{2x - 6}$?`,
      ['$y = 2$', '$y = 3$', '$x = 3$'],
      R`Mismo grado: $\frac{4}{2} = 2$. La recta $x = 3$ es la vertical.`,
      'asintotas',
    ),
    tarjeta(
      'Asíntota oblicua',
      parrafos(
        'Si el numerador tiene **un grado más** que el denominador, la gráfica se pega a una recta inclinada $y = mx + n$:',
        R`$$m = \lim_{x \to \infty} \frac{f(x)}{x} \qquad n = \lim_{x \to \infty} \left(f(x) - mx\right)$$`,
        'Atajo: en una función racional, la oblicua es el **cociente de la división**.',
        'Si hay horizontal hacia un lado, no hay oblicua hacia ese lado.',
      ),
      R`¿Cuál tiene asíntota oblicua?`,
      [R`$\frac{x^2 + 1}{x - 3}$`, R`$\frac{x + 1}{x - 3}$`, R`$\frac{x^3 + 1}{x - 3}$`],
      'El numerador tiene que tener justo un grado más que el denominador.',
    ),
  ],
  ejemplo: {
    enunciado: R`Halla las asíntotas de $f(x) = \frac{x^2 + 3x}{x - 1}$`,
    pasos: [
      R`**Vertical**: el denominador se anula en $x = 1$ y arriba queda 4, así que el límite es $\pm\infty$. Asíntota $x = 1$.`,
      R`**Horizontal**: el grado de arriba es mayor, el límite es infinito. No hay.`,
      R`**Oblicua, $m$**: $\lim \frac{x^2 + 3x}{x(x - 1)} = \lim \frac{x^2 + 3x}{x^2 - x} = 1$`,
      R`**Oblicua, $n$**: $\lim \left(\frac{x^2 + 3x}{x - 1} - x\right) = \lim \frac{x^2 + 3x - x^2 + x}{x - 1} = \lim \frac{4x}{x - 1} = 4$`,
      '**Resultado**: $y = x + 4$',
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const enX = Math.random() < 0.5
      const { c, a, b, g, k } = repetir(
        () => {
          const c = enX ? noCero(-3, 3) : ent(-3, 3), a = noCero(-5, 5), b = noCero(-7, 7)
          const g = [1, ent(-4, 4), noCero(-6, 6)]
          const v = evaluar(g, c)
          return { c, a, b, g, k: enX ? (v - b) / c : v - a * c }
        },
        ({ k }) => Number.isInteger(k) && k !== 0 && Math.abs(k) <= 15,
      )
      const v = evaluar(g, c)
      const izq = enX ? `kx ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : `${poli([a, 0])} + k`
      return {
        enunciado: R`¿Cuánto vale $k$ para que $f$ sea continua en $x = ${c}$? $$f(x) = \begin{cases} ${izq} & \text{si } x < ${c} \\ ${poli(g)} & \text{si } x \geq ${c} \end{cases}$$`,
        final: fin([['k', k]]),
        errores: [
          err('Ese es el valor que tiene que alcanzar el primer trozo. Falta despejar $k$.', v),
          err('Revisa los signos al despejar $k$.', enX ? (v + b) / c : v + a * c),
          err('El signo del resultado está cambiado.', -k),
          ...(enX ? [err(`Falta dividir entre ${c}.`, v - b)] : [err(`Has sustituido la $k$, pero la $x$ también vale ${c}.`, v - a)]),
        ].filter((e) => !e.valores.includes(k)),
        pasos: [
          num(
            `Trozo de la derecha: ¿cuánto vale en $x = ${c}$?`,
            [['Valor', v]],
            `Sustituye en $${poli(g)}$, que es el trozo con el signo «igual».`,
            `$f(${c}) = ${par(c)}^2 + ${par(g[1])}\\cdot ${par(c)} + ${par(g[2])} = ${v}$`,
          ),
          opc(
            `Trozo de la izquierda: ¿a qué tiende cuando $x \\to ${c}^-$?`,
            enX
              ? [`$${poli([c, b], 'k')}$`, `$${poli([-c, b], 'k')}$`, `$${poli([c, -b], 'k')}$`]
              : [`$${poli([1, a * c], 'k')}$`, ...(c === 0 ? [`$k + ${par(a)}$`, `$${poli([a, 0], 'k')}$`] : [`$${poli([1, -a * c], 'k')}$`, `$${poli([1, a], 'k')}$`].filter((t) => t !== `$${poli([1, a * c], 'k')}$`))].filter((t, i, xs) => xs.indexOf(t) === i),
            `Sustituye $x$ por ${c} y deja la $k$.`,
            `$${enX ? poli([c, b], 'k') : poli([1, a * c], 'k')}$`,
          ),
          num(
            'Iguala los dos y despeja $k$',
            [['k', k]],
            'Para que no haya salto, los dos trozos deben llegar a la misma altura.',
            `$${enX ? poli([c, b], 'k') : poli([1, a * c], 'k')} = ${v} \\Rightarrow k = ${k}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const { a, b, c, p } = repetir(
        () => ({ a: noCero(-8, 8), b: noCero(-9, 9), c: elegir([1, 2, 3, 4]), p: noCero(-5, 5) }),
        ({ a, b, c, p }) => a * p + b !== 0 && a !== p * c,
      )
      const d = -c * p, h = new Q(a, c)
      return {
        enunciado: R`Halla las asíntotas de $f(x) = \frac{${poli([a, b])}}{${poli([c, d])}}$`,
        final: fin([['Vertical: $x =$', p], ['Horizontal: $y =$', h.valor]]),
        errores: [
          err('Las has intercambiado: la vertical es $x = \\ldots$ y la horizontal, $y = \\ldots$', h.valor, p),
          err('El signo de la vertical está cambiado: iguala el denominador a 0 y despeja.', -p, h.valor),
          err('La vertical sale del denominador, no del numerador.', -b / a, h.valor),
          err('La horizontal es el cociente de los números que llevan $x$, no de los independientes.', p, b / d),
        ],
        pasos: [
          num('Vertical: ¿dónde se anula el denominador?', [['x', p]], `Resuelve $${poli([c, d])} = 0$.`, R`$${poli([c, d])} = 0 \Rightarrow x = ${p}$. Ahí el numerador vale ${a * p + b}, que no es 0: el límite es $\pm\infty$.`),
          num(
            'Horizontal: ¿a qué tiende $f(x)$ en el infinito?',
            [['y', h.valor]],
            'Mismo grado: cociente de los coeficientes principales.',
            R`$\lim_{x \to \infty} f(x) = ${h.d === c && c !== 1 ? h.tex : R`\frac{${a}}{${c}} = ${h.tex}`}$, así que $y = ${h.tex}$`,
          ),
        ],
      }
    }

    const { a, b, c, p } = repetir(
      () => ({ a: noCero(-3, 4), b: ent(-6, 6), c: ent(-7, 7), p: noCero(-4, 4) }),
      ({ a, b, c, p }) => evaluar([a, b, c], p) !== 0 && b + a * p !== 0,
    )
    const n = b + a * p
    const abajo = xMenos(p)
    return {
      enunciado: R`Halla la asíntota oblicua $y = mx + n$ de $f(x) = \frac{${poli([a, b, c])}}{${abajo}}$`,
      final: fin([['m', a], ['n', n]]),
      errores: [
        err('La $m$ está bien. En $n$, cuidado con los signos al restar $mx$.', a, b - a * p),
        err('Falta tener en cuenta el denominador: $n$ no es directamente el coeficiente de $x$.', a, b),
        err('Ese es el resto de la división. La oblicua es el cociente.', a, evaluar([a, b, c], p)),
      ].filter((e) => e.valores[1] !== n),
      pasos: [
        num(
          R`Calcula $m = \lim_{x \to \infty} \frac{f(x)}{x}$`,
          [['m', a]],
          'Al dividir entre $x$, el denominador pasa a tener grado 2. Mismo grado: cociente de coeficientes.',
          R`$m = \lim \frac{${poli([a, b, c])}}{${poli([1, -p, 0])}} = ${a}$`,
        ),
        num(
          R`Calcula $f(x) - mx$. Arriba queda $\square\,x + \square$`,
          [['Número con $x$', n], ['Número', c]],
          `Pon $${poli([a, 0])}$ con denominador $${abajo}$ y resta: los $x^2$ se van.`,
          R`$\frac{${poli([a, b, c])} - (${poli([a, -a * p, 0])})}{${abajo}} = \frac{${poli([n, c])}}{${abajo}}$`,
        ),
        num('Calcula $n$, el límite de lo que ha quedado', [['n', n]], 'Mismo grado otra vez.', `$n = ${n}$. La asíntota es $y = ${poli([a, n])}$`),
      ],
    }
  },
  conceptos: [
    concepto(
      '¿Puede una gráfica cortar a su asíntota horizontal?',
      ['Sí, lo que importa es lo que pasa en el infinito', 'No, nunca la toca', 'Solo si es una recta'],
      R`Piensa en $f(x) = \frac{\text{sen}\,x}{x}$.`,
      'La asíntota horizontal habla de lo que ocurre muy lejos. Antes puede cortarla. Lo que no se puede es cortar una vertical donde la función no existe.',
    ),
    concepto(
      'Una función continua en $[1, 3]$ cumple $f(1) = -2$ y $f(3) = 5$. ¿Qué es seguro?',
      ['Que vale 0 en algún punto entre 1 y 3', 'Que siempre crece entre 1 y 3', 'Que $f(2) = 0$'],
      'Dibújala sin levantar el lápiz.',
      'Pasa de negativa a positiva sin saltos, así que cruza el 0 (teorema de Bolzano). No sabemos dónde, ni si siempre sube.',
    ),
  ],
}
