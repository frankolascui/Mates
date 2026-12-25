import type { Leccion } from '../../tipos'
import { ent, noCero, poli, repetir } from '../../mates'
import { err, fin, num, opc, xMenos } from '../ayudas'
import { R, concepto, lineas, par, parrafos, tarjeta } from './util'

export const ecuaciones3: Leccion = {
  id: 'ecuaciones3',
  simbolo: 'x^4',
  titulo: 'Bicuadradas, irracionales y racionales',
  resumen: 'Tres tipos que se convierten en una ecuación de segundo grado.',
  habilidades: ['Bicuadradas', 'Con la x dentro de una raíz', 'Con la x en el denominador'],
  teoria: [
    tarjeta(
      'La idea: volver a segundo grado',
      parrafos(
        'Estas ecuaciones parecen nuevas, pero todas acaban igual: haces un cambio, resuelves una de segundo grado y **deshaces el cambio**.',
        lineas(
          '- **Bicuadrada**: cambio $t = x^2$.',
          '- **Irracional**: elevar al cuadrado.',
          '- **Racional**: multiplicar por los denominadores.',
        ),
        'En las dos últimas pueden aparecer **soluciones falsas**. Por eso hay que comprobar siempre.',
      ),
      '¿En cuál de estos tipos es obligatorio comprobar las soluciones?',
      ['En las que tienen raíces', 'En las de primer grado', 'En ninguna'],
      'Al elevar al cuadrado se pierde el signo y se cuelan soluciones que no cumplen la ecuación original.',
    ),
    tarjeta(
      'Bicuadradas',
      parrafos(
        'Tienen la forma $ax^4 + bx^2 + c = 0$: solo exponentes pares.',
        lineas(
          '1. Cambio $t = x^2$. Queda $at^2 + bt + c = 0$.',
          '2. Resuelve en $t$.',
          R`3. Deshaz el cambio: $x = \pm\sqrt{t}$ con cada $t$ positivo.`,
        ),
        R`Si un $t$ es negativo, de ahí no sale ninguna solución real. Puede haber 4, 3, 2, 1 o ninguna.`,
      ),
      'Al resolver en $t$ te sale $t = 9$ y $t = -4$. ¿Qué soluciones tiene la ecuación?',
      ['$x = 3$ y $x = -3$', '$x = 9$ y $x = -4$', R`$x = \pm 3$ y $x = \pm 2$`],
      R`$x^2 = 9$ da $\pm 3$. $x^2 = -4$ no tiene solución real.`,
    ),
    tarjeta(
      'Irracionales',
      parrafos(
        lineas(
          '1. **Aísla la raíz** en un lado.',
          '2. **Eleva al cuadrado** los dos lados, enteros.',
          '3. Resuelve.',
          '4. **Comprueba** cada solución en la ecuación original.',
        ),
        R`Al elevar, el otro lado es un binomio al cuadrado: $(x - 3)^2 = x^2 - 6x + 9$, no $x^2 - 9$ ni $x^2 + 9$.`,
      ),
      R`¿Es $x = 1$ solución de $\sqrt{x + 3} = x - 3$?`,
      ['No: sale $2 = -2$', 'Sí: sale $2 = 2$', 'No, porque la raíz no existe'],
      R`$\sqrt{4} = 2$ y $1 - 3 = -2$. Una raíz cuadrada nunca da un número negativo.`,
    ),
    tarjeta(
      'Racionales',
      parrafos(
        lineas(
          '1. Mira qué valores anulan algún denominador: **esos están prohibidos**.',
          '2. Multiplica todo por el producto de los denominadores.',
          '3. Resuelve la ecuación que queda.',
          '4. Descarta los valores prohibidos.',
        ),
        R`$$\frac{6}{x} = x - 1 \Rightarrow 6 = x(x-1) \Rightarrow x^2 - x - 6 = 0$$`,
      ),
      R`En $\frac{3}{x - 2} + \frac{1}{x} = 1$, ¿qué valores están prohibidos?`,
      ['$0$ y $2$', '$2$', '$0$ y $-2$'],
      'Los que hacen 0 un denominador: $x = 0$ y $x - 2 = 0$.',
    ),
  ],
  ejemplo: {
    enunciado: R`Resuelve $\sqrt{x + 7} = x + 1$`,
    pasos: [
      R`La raíz ya está sola. **Elevar al cuadrado**: $x + 7 = (x + 1)^2 = x^2 + 2x + 1$`,
      '**Ordenar**: $x^2 + x - 6 = 0$',
      '**Resolver**: $x = 2$ y $x = -3$',
      R`**Comprobar** $x = 2$: $\sqrt{9} = 3$ y $2 + 1 = 3$ ✓`,
      R`**Comprobar** $x = -3$: $\sqrt{4} = 2$ y $-3 + 1 = -2$ ✗. Solución: solo $x = 2$.`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const { p, q } = repetir(
        () => ({ p: ent(2, 6), q: ent(1, 5) }),
        ({ p, q }) => p > q,
      )
      const s = p * p + q * q, m = p * p * q * q
      return {
        enunciado: `Resuelve $${poli([1, 0, -s, 0, m])} = 0$ y escribe las dos soluciones **positivas**`,
        final: fin([['Una', p], ['Otra', q]], true),
        errores: [
          err('Esos son los valores de $t$. Falta deshacer el cambio: $x$ es la raíz cuadrada de $t$.', p * p, q * q),
          err('Los números son correctos, pero se piden las positivas.', -p, -q),
          err('Te falta la segunda solución: usa también el otro valor de $t$.', p, p),
          err('Te falta la segunda solución: usa también el otro valor de $t$.', q, q),
        ],
        pasos: [
          opc(
            'Haz el cambio $t = x^2$. ¿Qué queda?',
            [`$${poli([1, -s, m], 't')} = 0$`, `$${poli([1, 0, -s, 0, m], 't')} = 0$`, `$${poli([1, s, m], 't')} = 0$`],
            '$x^4 = (x^2)^2 = t^2$.',
            `$x^4 = t^2$, así que $${poli([1, -s, m], 't')} = 0$`,
          ),
          num(
            'Resuelve en $t$',
            [['$t_1$', p * p], ['$t_2$', q * q]],
            'Usa la fórmula de segundo grado, o busca dos números que sumen y multipliquen lo que toca.',
            R`$t = \frac{${s} \pm \sqrt{${s * s} - ${4 * m}}}{2} = \frac{${s} \pm ${p * p - q * q}}{2}$, así que $t = ${p * p}$ y $t = ${q * q}$`,
            true,
          ),
          num(
            'Deshaz el cambio y escribe las soluciones positivas',
            [['Una', p], ['Otra', q]],
            R`$x = \pm\sqrt{t}$ con cada valor de $t$.`,
            lineas(
              R`$x^2 = ${p * p} \Rightarrow x = \pm ${p}$`,
              R`$x^2 = ${q * q} \Rightarrow x = \pm ${q}$`,
              'Hay cuatro soluciones; las positivas son ' + `$${p}$ y $${q}$.`,
            ),
            true,
          ),
        ],
      }
    }

    if (nivel === 2) {
      // √(ax + b) = x - c con una solución buena (s) y otra falsa (f)
      const { a, b, c, s, f } = repetir(
        () => {
          const a = ent(1, 4), k = ent(1, 6), c = noCero(-4, 4)
          const s = c + k
          return { a, c, s, b: k * k - a * s, f: c + a - k }
        },
        ({ b, s, f, c }) => f < c && s !== f && Math.abs(b) <= 20 && b !== 0,
      )
      const B = -(2 * c + a), C = c * c - b
      return {
        enunciado: R`Resuelve: $\sqrt{${poli([a, b])}} = ${xMenos(c)}$`,
        final: fin([['x', s]]),
        errores: [
          err('Esa es la solución falsa: compruébala en la ecuación original y verás que el lado derecho sale negativo.', f),
          err('El número es correcto, pero el signo no. Revisa la fórmula de segundo grado.', -s),
        ],
        pasos: [
          opc(
            'Eleva los dos lados al cuadrado. ¿Qué queda?',
            [
              `$${poli([a, b])} = ${poli([1, -2 * c, c * c])}$`,
              `$${poli([a, b])} = ${poli([1, 0, c * c])}$`,
              `$${poli([a, b])} = ${poli([1, 0, -c * c])}$`,
            ],
            'El lado derecho es un binomio al cuadrado: no olvides el doble producto.',
            `$${poli([a, b])} = (${xMenos(c)})^2 = ${poli([1, -2 * c, c * c])}$`,
          ),
          num(
            `Pasa todo a un lado: $x^2 + \\square\\,x + \\square = 0$`,
            [['Número con $x$', B], ['Número solo', C]],
            'Resta el lado izquierdo del derecho.',
            `$${poli([1, B, C])} = 0$`,
          ),
          num(
            'Resuelve la ecuación',
            [['$x_1$', s], ['$x_2$', f]],
            'Usa la fórmula de segundo grado.',
            R`$x = \frac{${-B} \pm \sqrt{${B * B - 4 * C}}}{2}$, así que $x = ${s}$ y $x = ${f}$`,
            true,
          ),
          num(
            '¿Cuál es la solución de verdad?',
            [['x', s]],
            'Sustituye las dos en la ecuación original. La raíz nunca da negativo.',
            lineas(
              R`Con $x = ${s}$: $\sqrt{${a * s + b}} = ${s - c}$ y $${s} - ${par(c)} = ${s - c}$ ✓`,
              R`Con $x = ${f}$: $\sqrt{${a * f + b}} = ${c - f}$ pero $${f} - ${par(c)} = ${f - c}$ ✗`,
            ),
          ),
        ],
      }
    }

    // a/x + b/(x - m) = 1  →  x² - (m + a + b)x + am = 0
    const { a, b, m, r1, r2 } = repetir(
      () => {
        const a = ent(1, 12), b = ent(1, 12), m = noCero(-6, 6)
        const S = m + a + b, D = S * S - 4 * a * m
        const raiz = Math.sqrt(D)
        return { a, b, m, r1: (S + raiz) / 2, r2: (S - raiz) / 2 }
      },
      ({ r1, r2, m }) => Number.isInteger(r1) && Number.isInteger(r2) && r1 !== r2 && ![r1, r2].includes(0) && ![r1, r2].includes(m),
      5000,
    )
    const S = m + a + b
    return {
      enunciado: R`Resuelve: $\frac{${a}}{x} + \frac{${b}}{${xMenos(m)}} = 1$`,
      final: fin([['$x_1$', r1], ['$x_2$', r2]], true),
      errores: [
        err('Los números son correctos, pero con el signo cambiado. Revisa el $-b$ de la fórmula.', -r1, -r2),
        err('Te falta la segunda solución.', r1, r1),
        err('Te falta la segunda solución.', r2, r2),
      ],
      pasos: [
        opc(
          `Multiplica todo por $x(${xMenos(m)})$. ¿Qué queda?`,
          [
            `$${a}(${xMenos(m)}) + ${b}x = x(${xMenos(m)})$`,
            `$${a}x + ${b}(${xMenos(m)}) = x(${xMenos(m)})$`,
            `$${a}(${xMenos(m)}) + ${b}x = 1$`,
          ],
          'En cada fracción se va su denominador y queda el otro. El 1 también se multiplica.',
          `$${a}(${xMenos(m)}) + ${b}x = x(${xMenos(m)})$`,
        ),
        num(
          `Quita paréntesis y ordena: $x^2 + \\square\\,x + \\square = 0$`,
          [['Número con $x$', -S], ['Número solo', a * m]],
          'Pasa todo al lado donde está $x^2$, con el signo cambiado.',
          lineas(`$${poli([a + b, -a * m])} = ${poli([1, -m, 0])}$`, `$${poli([1, -S, a * m])} = 0$`),
        ),
        num(
          'Resuelve',
          [['$x_1$', r1], ['$x_2$', r2]],
          'Fórmula de segundo grado. Después comprueba que ninguna anula un denominador.',
          lineas(
            R`$x = \frac{${S} \pm \sqrt{${S * S - 4 * a * m}}}{2}$, así que $x = ${r1}$ y $x = ${r2}$`,
            `Ninguna es $0$ ni $${m}$: las dos valen ✓`,
          ),
          true,
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      '¿Cuántas soluciones reales tiene $x^4 + 5x^2 + 4 = 0$?',
      ['Ninguna', 'Dos', 'Cuatro'],
      'Resuelve en $t$ y mira el signo.',
      'Salen $t = -1$ y $t = -4$, los dos negativos: $x^2$ no puede ser negativo.',
    ),
    concepto(
      R`¿A qué es igual $(\sqrt{x} + 3)^2$?`,
      [R`$x + 6\sqrt{x} + 9$`, '$x + 9$', R`$x + 3\sqrt{x} + 9$`],
      'Es un cuadrado de una suma.',
      R`El doble producto es $2\cdot\sqrt{x}\cdot 3 = 6\sqrt{x}$. Por eso conviene aislar la raíz antes de elevar.`,
    ),
  ],
}
