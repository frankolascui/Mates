import type { Leccion } from '../../tipos'
import { elegir, ent, evaluar, noCero, poli, repetir } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, lineas, par, parrafos, tarjeta } from './util'

export const aplicaciones: Leccion = {
  id: 'aplicaciones',
  simbolo: R`\max`,
  titulo: 'Aplicaciones de la derivada',
  resumen: 'Recta tangente, máximos y mínimos, y problemas de optimización.',
  habilidades: ['Recta tangente', 'Máximos y mínimos', 'Problemas de optimización'],
  teoria: [
    tarjeta(
      'Recta tangente',
      parrafos(
        'Toda recta se escribe con un punto y una pendiente. Aquí los dos los da la función:',
        lineas('- Punto: $(a, f(a))$, con la función **original**.', "- Pendiente: $f'(a)$, con la **derivada**."),
        R`$$y - f(a) = f'(a)\cdot(x - a)$$`,
      ),
      "Si $f(2) = 5$ y $f'(2) = 3$, ¿cuál es la tangente en $x = 2$?",
      ['$y = 3x - 1$', '$y = 5x + 3$', '$y = 3x + 5$'],
      '$y - 5 = 3(x - 2) \\Rightarrow y = 3x - 1$. Comprueba: en $x = 2$ vale 5.',
      'tangente',
    ),
    tarjeta(
      'Crecimiento, máximos y mínimos',
      parrafos(
        lineas("- $f'(x) > 0$: la función **crece**.", "- $f'(x) < 0$: **decrece**.", "- $f'(x) = 0$: posible máximo o mínimo."),
        "Para saber cuál es, mira la segunda derivada en ese punto:",
        lineas("- $f''(a) > 0$: la curva se abre hacia arriba ∪, **mínimo**.", "- $f''(a) < 0$: se abre hacia abajo ∩, **máximo**."),
        "Si $f''(a) = 0$ no decide: estudia el signo de $f'$ a cada lado.",
      ),
      "$f'(1) = 0$ y $f''(1) = -6$. ¿Qué hay en $x = 1$?",
      ['Un máximo', 'Un mínimo', 'Un corte con el eje $x$'],
      'Tangente horizontal y curva abierta hacia abajo: es la cima.',
    ),
    tarjeta(
      'Optimizar: el método',
      parrafos(
        lineas(
          '1. **Nombra** las incógnitas (haz un dibujo).',
          '2. Escribe **lo que quieres** hacer máximo o mínimo.',
          '3. Usa el **dato** del enunciado para dejar una sola incógnita.',
          '4. **Deriva e iguala a 0.**',
          '5. Comprueba con la segunda derivada y responde a lo que preguntan.',
        ),
        'La derivada es la parte fácil. Lo que decide el problema son los pasos 2 y 3.',
      ),
      'Quieres el área máxima con 20 m de valla. ¿Qué función derivas?',
      ['La del área', 'La del perímetro', 'Las dos, y las igualas'],
      'Se deriva lo que quieres hacer máximo. El perímetro es el dato que sirve para quitar una incógnita.',
      'optimizar',
    ),
  ],
  ejemplo: {
    enunciado: 'Con 40 m de valla se cierra un rectángulo. ¿Qué medidas dan el área máxima?',
    pasos: [
      '**Incógnitas**: lados $x$ e $y$.',
      R`**Quiero máxima**: $A = x\cdot y$`,
      R`**Dato**: $2x + 2y = 40 \Rightarrow y = 20 - x$`,
      '**Una incógnita**: $A(x) = x(20 - x) = 20x - x^2$',
      "**Derivar e igualar a 0**: $A'(x) = 20 - 2x = 0 \\Rightarrow x = 10$, y entonces $y = 10$",
      "**Comprobar**: $A''(x) = -2 < 0$, es máximo. Un cuadrado de 10 m de lado.",
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const { c, x0 } = repetir(
        () => ({ c: Math.random() < 0.6 ? [elegir([-2, -1, 1, 2, 3]), noCero(-6, 6), noCero(-7, 7)] : [1, 0, noCero(-5, 5), noCero(-7, 7)], x0: noCero(-3, 3) }),
        ({ c, x0 }) => evaluar(c.slice(0, -1).map((x, i) => x * (c.length - 1 - i)), x0) !== 0,
      )
      const d = c.slice(0, -1).map((x, i) => x * (c.length - 1 - i))
      const y0 = evaluar(c, x0), m = evaluar(d, x0), n = y0 - m * x0
      return {
        enunciado: `Halla la recta tangente $y = mx + n$ a $f(x) = ${poli(c)}$ en $x = ${x0}$`,
        final: fin([['m', m], ['n', n]]),
        errores: [
          err('La pendiente está bien. Revisa el signo al despejar $n$.', m, y0 + m * x0),
          err(`La pendiente está bien, pero $n$ no es $f(${x0})$: falta restar $m\\cdot x$.`, m, y0),
          err("Has usado $f(a)$ como pendiente. La pendiente es $f'(a)$.", y0, m),
        ].filter((e) => e.valores[0] !== m || e.valores[1] !== n),
        pasos: [
          num(`Punto: ¿cuánto vale $f(${x0})$?`, [[`$f(${x0})$`, y0]], 'Con la función original.', `$f(${x0}) = ${y0}$. El punto es $(${x0}, ${y0})$.`),
          num(`Pendiente: ¿cuánto vale $f'(${x0})$?`, [['m', m]], 'Deriva y sustituye.', `$f'(x) = ${poli(d)}$, así que $m = f'(${x0}) = ${m}$`),
          num('Halla $n$', [['n', n]], 'Sustituye el punto en $y = mx + n$.', `$${y0} = ${m}\\cdot ${par(x0)} + n \\Rightarrow n = ${n}$. La tangente es $y = ${poli([m, n])}$`),
        ],
      }
    }

    if (nivel === 2) {
      // f' = 6s(x - p)(x - q)
      const { p, q, s, k } = repetir(() => ({ p: ent(-4, 3), q: ent(-3, 5), s: elegir([1, 1, -1]), k: ent(-6, 6) }), ({ p, q }) => p < q && p + q !== 0)
      const c = [2 * s, -3 * s * (p + q), 6 * s * p * q, k]
      const [max, min] = s > 0 ? [p, q] : [q, p]
      const f2 = [12 * s, -6 * s * (p + q)]
      return {
        enunciado: `Halla la $x$ del máximo y la del mínimo relativos de $f(x) = ${poli(c)}$`,
        final: fin([['Máximo en $x =$', max], ['Mínimo en $x =$', min]]),
        errores: [
          err("Los puntos son esos, pero están intercambiados. $f'' < 0$ es máximo y $f'' > 0$, mínimo.", min, max),
          err("Revisa los signos al resolver $f'(x) = 0$.", -max, -min),
          err("Revisa los signos al resolver $f'(x) = 0$ y cuál es el máximo.", -min, -max),
        ].filter((e) => e.valores[0] !== max || e.valores[1] !== min),
        pasos: [
          num(
            R`Deriva: $f'(x) = \square\,x^2 + \square\,x + \square$`,
            [['Con $x^2$', 6 * s], ['Con $x$', -6 * s * (p + q)], ['Número', 6 * s * p * q]],
            'Término a término.',
            `$f'(x) = ${poli([6 * s, -6 * s * (p + q), 6 * s * p * q])}$`,
          ),
          num(
            "Resuelve $f'(x) = 0$",
            [['Una', p], ['Otra', q]],
            `Divide todo entre ${6 * s} antes de resolver.`,
            `$${poli([1, -(p + q), p * q])} = 0 \\Rightarrow x = ${p}$ y $x = ${q}$`,
            true,
          ),
          num(
            `Calcula $f''$ en cada punto`,
            [[`$f''(${p})$`, evaluar(f2, p)], [`$f''(${q})$`, evaluar(f2, q)]],
            `$f''(x) = ${poli(f2)}$`,
            `$f''(${p}) = ${evaluar(f2, p)}$ y $f''(${q}) = ${evaluar(f2, q)}$`,
          ),
          num(
            '¿Cuál es cuál?',
            [['Máximo en $x =$', max], ['Mínimo en $x =$', min]],
            "$f'' < 0$: ∩, máximo. $f'' > 0$: ∪, mínimo.",
            `Máximo en $x = ${max}$ y mínimo en $x = ${min}$`,
          ),
        ],
      }
    }

    const tipo = elegir(['pared', 'caja', 'precio'] as const)
    if (tipo === 'pared') {
      const x = 5 * ent(1, 8), L = 4 * x, y = 2 * x
      return {
        enunciado: `Con ${L} m de valla se cierra un terreno rectangular pegado a un muro (en el lado del muro no hace falta valla). ¿Qué medidas dan el área máxima?`,
        final: fin([['Lados que salen del muro (m)', x], ['Lado paralelo al muro (m)', y]]),
        errores: [
          err('Has puesto valla en los cuatro lados. En el lado del muro no hace falta.', L / 4, L / 4),
          err('Las medidas están intercambiadas.', y, x),
          err('Has repartido la valla en tres partes iguales. Prueba a calcular esa área y compárala.', L / 3, L / 3),
        ],
        pasos: [
          opc(
            'Llama $x$ a los dos lados que salen del muro e $y$ al paralelo. ¿Qué dice el dato de la valla?',
            [`$2x + y = ${L}$`, `$2x + 2y = ${L}$`, `$x\\cdot y = ${L}$`],
            '¿Cuántos lados llevan valla?',
            `Hay valla en tres lados: $2x + y = ${L}$, así que $y = ${L} - 2x$`,
          ),
          num(
            R`Escribe el área con una sola incógnita: $A(x) = \square\,x + \square\,x^2$`,
            [['Con $x$', L], ['Con $x^2$', -2]],
            '$A = x\\cdot y$, y ya sabes cuánto es $y$.',
            `$A(x) = x(${L} - 2x) = ${L}x - 2x^2$`,
          ),
          num("Deriva e iguala a 0", [['x', x]], `$A'(x) = ${L} - 4x$`, `$${L} - 4x = 0 \\Rightarrow x = ${x}$. Es máximo, porque $A'' = -4 < 0$.`),
          num('¿Y el otro lado?', [['y', y]], `$y = ${L} - 2x$`, `$y = ${L} - ${2 * x} = ${y}$. Área máxima: ${x * y} m².`),
        ],
      }
    }
    if (tipo === 'caja') {
      const x = ent(1, 6), L = 6 * x
      return {
        enunciado: `A una lámina cuadrada de ${L} cm de lado se le recorta un cuadrado de lado $x$ en cada esquina y se dobla para hacer una caja sin tapa. ¿Qué $x$ da el volumen máximo, y cuál es ese volumen?`,
        final: fin([['x (cm)', x], ['Volumen (cm³)', 16 * x ** 3]]),
        errores: [
          err(`Con $x = ${L / 2}$ no queda base: el volumen sería 0. Es la otra solución de $V' = 0$.`, L / 2, 0),
          err('El valor de $x$ está bien. El volumen es base por altura: $(L - 2x)^2\\cdot x$.', x, 4 * x * x),
          err('El valor de $x$ está bien, pero a cada lado se le quitan dos esquinas, $2x$, no una.', x, 25 * x ** 3),
        ],
        pasos: [
          opc(
            '¿Cuánto mide la base y cuánto la altura de la caja?',
            [`Base de lado $${L} - 2x$, altura $x$`, `Base de lado $${L} - x$, altura $x$`, `Base de lado $${L}$, altura $x$`],
            'En cada lado se quitan dos esquinas.',
            `$V(x) = (${L} - 2x)^2\\cdot x$`,
          ),
          num(
            R`Desarrolla: $V(x) = \square\,x^3 + \square\,x^2 + \square\,x$`,
            [['$x^3$', 4], ['$x^2$', -4 * L], ['$x$', L * L]],
            `$(${L} - 2x)^2 = ${L * L} - ${4 * L}x + 4x^2$`,
            `$V(x) = ${poli([4, -4 * L, L * L, 0])}$`,
          ),
          num(
            "Resuelve $V'(x) = 0$ y quédate con la solución que tiene sentido",
            [['x', x]],
            `$V'(x) = ${poli([12, -8 * L, L * L])}$. Una de las dos deja la base sin tamaño.`,
            `Salen $x = ${L / 2}$, que no deja base, y $x = ${x}$, que es la buena.`,
          ),
          num('Calcula el volumen', [['Volumen (cm³)', 16 * x ** 3]], `$(${L} - ${2 * x})^2\\cdot ${x}$`, `$${4 * x}^2\\cdot ${x} = ${16 * x ** 3}$ cm³`),
        ],
      }
    }
    // Beneficio: (x - c)(A - Bx)
    const { B, c, x, A } = repetir(
      () => {
        const B = elegir([2, 5, 10, 20]), c = ent(2, 12), x = c + ent(3, 15)
        return { B, c, x, A: B * (2 * x - c) }
      },
      ({ A }) => A <= 800,
    )
    const ventas = A - B * x, ben = (x - c) * ventas
    return {
      enunciado: `Hacer una camiseta cuesta ${c} €. Si se vende a $x$ euros, se venden $${A} - ${B}x$ al mes. ¿Qué precio da el beneficio máximo, y cuál es ese beneficio?`,
      final: fin([['Precio (€)', x], ['Beneficio (€)', ben]]),
      errores: [
        err('El precio es correcto, pero ese es el ingreso. Falta restar lo que cuesta hacerlas.', x, x * ventas),
        err('Has maximizado los ingresos sin tener en cuenta el coste.', A / (2 * B), (A / (2 * B)) * (A / 2)),
        err('Has maximizado los ingresos: el precio que da el beneficio máximo es más alto.', A / (2 * B), (A / (2 * B) - c) * (A / 2)),
      ],
      pasos: [
        opc(
          '¿Cuál es la función del beneficio?',
          [`$(x - ${c})(${A} - ${B}x)$`, `$x(${A} - ${B}x)$`, `$x(${A} - ${B}x) - ${c}$`],
          'Lo que ganas con cada camiseta, por el número de camisetas.',
          `Cada camiseta deja $x - ${c}$ euros: $B(x) = (x - ${c})(${A} - ${B}x)$`,
        ),
        num(
          R`Desarrolla: $B(x) = \square\,x^2 + \square\,x + \square$`,
          [['$x^2$', -B], ['$x$', A + B * c], ['Número', -A * c]],
          'Todos por todos.',
          `$B(x) = ${poli([-B, A + B * c, -A * c])}$`,
        ),
        num('Deriva e iguala a 0', [['Precio (€)', x]], `$B'(x) = ${poli([-2 * B, A + B * c])}$`, `$x = \\frac{${A + B * c}}{${2 * B}} = ${x}$ €. Es máximo, porque $B'' = ${-2 * B} < 0$.`),
        num('¿Cuánto es el beneficio?', [['Beneficio (€)', ben]], `Sustituye en $(x - ${c})(${A} - ${B}x)$.`, `$(${x} - ${c})\\cdot(${A} - ${B * x}) = ${x - c}\\cdot ${ventas} = ${ben}$ €`),
      ],
    }
  },
  conceptos: [
    concepto(
      "¿Es verdad que si $f'(a) = 0$ hay un máximo o un mínimo en $a$?",
      ['No siempre: puede ser una inflexión', 'Sí, siempre', 'Solo si $f(a) = 0$'],
      'Piensa en $y = x^3$ en $x = 0$.',
      "En $x^3$, $f'(0) = 0$, pero la función sigue creciendo por los dos lados.",
    ),
    concepto(
      "Si $f'(x) < 0$ en todo un intervalo, ¿qué es seguro ahí?",
      ['Que $f$ decrece', 'Que $f$ es negativa', 'Que hay un mínimo'],
      'La derivada habla de la pendiente.',
      'La pendiente es negativa, así que baja. Puede bajar siendo positiva: de 10 a 8, por ejemplo.',
    ),
  ],
}
