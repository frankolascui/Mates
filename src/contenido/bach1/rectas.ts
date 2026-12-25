import type { Leccion } from '../../tipos'
import { Q, elegir, ent, noCero, repetir, sig } from '../../mates'
import { cx, err, fin, lin, num } from '../ayudas'
import { R, concepto, lineas, par, parrafos, tarjeta } from './util'

/** y = mx + n bien escrito, también con fracciones */
export const rectaTex = (m: Q, n: Q) => {
  const mx = m.n === 0 ? '' : m.d === 1 ? cx(m.n) : `${m.tex}x`
  if (n.n === 0) return `y = ${mx || '0'}`
  if (!mx) return `y = ${n.tex}`
  return `y = ${mx} ${n.n < 0 ? '-' : '+'} ${new Q(Math.abs(n.n), n.d).tex}`
}

export const rectas: Leccion = {
  id: 'rectas',
  simbolo: 'r',
  titulo: 'Rectas en el plano',
  resumen: 'Ecuaciones, paralelas, perpendiculares y distancias.',
  habilidades: ['Recta que pasa por dos puntos', 'Paralelas y perpendiculares', 'Distancia de un punto a una recta'],
  teoria: [
    tarjeta(
      'Pendiente y ordenada en el origen',
      parrafos(
        R`$$y = mx + n$$`,
        lineas(
          '- $m$, la **pendiente**: lo que sube $y$ cuando $x$ avanza 1.',
          '- $n$, la **ordenada en el origen**: la altura a la que corta el eje $y$.',
        ),
        R`Con dos puntos: $m = \frac{y_2 - y_1}{x_2 - x_1}$. Con un punto $(x_0, y_0)$ y la pendiente:`,
        R`$$y - y_0 = m(x - x_0)$$`,
      ),
      '¿Qué pendiente tiene la recta que pasa por $(1, 2)$ y $(3, 8)$?',
      ['$3$', R`$\frac{1}{3}$`, '$6$'],
      R`Sube 6 mientras avanza 2: $\frac{8 - 2}{3 - 1} = 3$.`,
      'recta',
    ),
    tarjeta(
      'Las otras formas de escribir una recta',
      parrafos(
        R`Con un punto $(x_0, y_0)$ y un **vector director** $\vec{d} = (d_1, d_2)$:`,
        lineas(
          R`- **Paramétricas**: $x = x_0 + d_1 t$, $\ y = y_0 + d_2 t$`,
          R`- **Continua**: $\frac{x - x_0}{d_1} = \frac{y - y_0}{d_2}$`,
          '- **General**: $Ax + By + C = 0$',
        ),
        R`En la general, $(A, B)$ es **perpendicular** a la recta, el director es $(-B, A)$ y la pendiente, $m = -\frac{A}{B}$.`,
      ),
      '¿Qué vector es perpendicular a la recta $3x - 2y + 7 = 0$?',
      ['$(3, -2)$', '$(2, 3)$', '$(-2, 7)$'],
      'Los coeficientes de $x$ e $y$ dan el vector normal. El $(2, 3)$ es el director.',
    ),
    tarjeta(
      'Paralelas, perpendiculares y distancia',
      parrafos(
        lineas(
          "- **Paralelas**: misma pendiente, $m' = m$.",
          R`- **Perpendiculares**: $m' = -\frac{1}{m}$. Se da la vuelta y se cambia el signo.`,
        ),
        'Distancia del punto $P(x_0, y_0)$ a la recta $Ax + By + C = 0$:',
        R`$$d = \frac{|Ax_0 + By_0 + C|}{\sqrt{A^2 + B^2}}$$`,
        'Arriba se sustituye el punto en la recta; abajo va el módulo del vector normal.',
      ),
      'Una recta tiene pendiente 2. ¿Qué pendiente tiene su perpendicular?',
      [R`$-\frac{1}{2}$`, '$-2$', R`$\frac{1}{2}$`],
      R`$2\cdot\left(-\frac{1}{2}\right) = -1$: el producto de las pendientes de dos perpendiculares es $-1$.`,
    ),
  ],
  ejemplo: {
    enunciado: 'Halla la recta perpendicular a $2x + y - 5 = 0$ que pasa por $P(4, 1)$',
    pasos: [
      '**Pendiente de la que te dan**: despeja $y = -2x + 5$, así que $m = -2$.',
      R`**Pendiente perpendicular**: se da la vuelta y se cambia el signo, $m' = \frac{1}{2}$.`,
      R`**Punto y pendiente**: $y - 1 = \frac{1}{2}(x - 4)$`,
      R`**Ordenar**: $y = \frac{1}{2}x - 2 + 1 = \frac{1}{2}x - 1$`,
      R`**Comprobar** con $P$: $\frac{1}{2}\cdot 4 - 1 = 1$ ✓`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const { m, n, x1, x2 } = repetir(
        () => ({ m: new Q(noCero(-5, 5), elegir([1, 1, 2, 3])), n: noCero(-7, 7), x1: ent(-6, 5), x2: ent(-5, 6) }),
        ({ m, x1, x2 }) => x2 > x1 && x1 % m.d === 0 && x2 % m.d === 0 && x1 !== 0 && x2 !== 0,
      )
      const y1 = m.valor * x1 + n, y2 = m.valor * x2 + n
      return {
        enunciado: `Halla la recta $y = mx + n$ que pasa por $A(${x1}, ${y1})$ y $B(${x2}, ${y2})$`,
        final: fin([['m', m.valor], ['n', n]]),
        errores: [
          err('Has puesto la pendiente al revés: es lo que cambia $y$ entre lo que cambia $x$.', 1 / m.valor, y1 - x1 / m.valor),
          err('El signo de la pendiente está mal. Resta los puntos en el mismo orden arriba y abajo.', -m.valor, y1 + m.valor * x1),
          err('La pendiente está bien. Al despejar $n$, revisa el signo: $n = y - mx$.', m.valor, y1 + m.valor * x1),
          err('$n$ no es la $y$ de un punto cualquiera, sino la altura cuando $x = 0$.', m.valor, y1),
        ],
        pasos: [
          num(
            'Calcula la pendiente',
            [['m', m.valor]],
            R`$m = \frac{y_2 - y_1}{x_2 - x_1}$`,
            R`$m = \frac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = \frac{${y2 - y1}}{${x2 - x1}} = ${m.tex}$`,
          ),
          num(
            'Usa uno de los puntos para hallar $n$',
            [['n', n]],
            `Sustituye $A$ en $y = mx + n$ y despeja.`,
            `$${y1} = ${m.texP}\\cdot ${par(x1)} + n \\Rightarrow n = ${y1} - ${par(m.valor * x1)} = ${n}$. La recta es $${rectaTex(m, new Q(n))}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const paralela = Math.random() < 0.4
      const { A, B, x0, y0 } = repetir(
        () => ({ A: ent(1, 5), B: noCero(-4, 4), x0: noCero(-6, 6), y0: noCero(-6, 6) }),
        ({ A, B, x0 }) => {
          const m = paralela ? new Q(-A, B) : new Q(B, A)
          return m.d <= 3 && Math.abs(A) !== Math.abs(B) && x0 % m.d === 0
        },
      )
      const C = noCero(-9, 9)
      const m0 = new Q(-A, B), m = paralela ? m0 : new Q(B, A)
      const n = new Q(y0).menos(m.por(new Q(x0)))
      const conPendiente = (k: number) => [k, y0 - k * x0]
      return {
        enunciado: `Halla la recta $y = mx + n$ **${paralela ? 'paralela' : 'perpendicular'}** a $${lin(A, B)} ${sig(C)} = 0$ que pasa por $P(${x0}, ${y0})$`,
        final: fin([['m', m.valor], ['n', n.valor]]),
        errores: [
          paralela
            ? err('Esa es la perpendicular. Las paralelas tienen la misma pendiente.', ...conPendiente(B / A))
            : err('Esa es la paralela. En la perpendicular la pendiente se da la vuelta y cambia de signo.', ...conPendiente(-A / B)),
          err(paralela ? 'Revisa el signo de la pendiente al despejar $y$.' : 'Le has dado la vuelta a la pendiente, pero falta cambiar el signo.', ...conPendiente(-m.valor)),
          ...(paralela ? [] : [err('Has cambiado el signo de la pendiente, pero falta darle la vuelta.', ...conPendiente(A / B))]),
          err('La pendiente está bien. Revisa el signo al despejar $n$.', m.valor, y0 + m.valor * x0),
        ],
        pasos: [
          num(
            '¿Qué pendiente tiene la recta que te dan?',
            [['Pendiente', m0.valor]],
            'Despeja $y$: lo que quede delante de $x$ es la pendiente.',
            R`$${cx(B, 'y')} = ${cx(-A)} ${sig(-C)} \Rightarrow m = \frac{${-A}}{${B}} = ${m0.tex}$`,
          ),
          num(
            `¿Y la ${paralela ? 'paralela' : 'perpendicular'}?`,
            [['m', m.valor]],
            paralela ? 'Las paralelas suben igual.' : R`$m' = -\frac{1}{m}$`,
            paralela ? `La misma: $m = ${m.tex}$` : `Se da la vuelta y se cambia el signo: $m = ${m.tex}$`,
          ),
          num(
            'Usa el punto $P$ para hallar $n$',
            [['n', n.valor]],
            `Sustituye $x = ${x0}$, $y = ${y0}$ en $y = mx + n$.`,
            `$${y0} = ${m.texP}\\cdot ${par(x0)} + n \\Rightarrow n = ${n.tex}$. La recta es $${rectaTex(m, n)}$`,
          ),
        ],
      }
    }

    const [a, b, h] = elegir([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]])
    const { A, B, x0, y0, d, C } = repetir(
      () => {
        const A = a, B = b * elegir([1, -1]), x0 = noCero(-5, 5), y0 = noCero(-5, 5), d = ent(1, 6)
        return { A, B, x0, y0, d, C: elegir([1, -1]) * d * h - A * x0 - B * y0 }
      },
      ({ C }) => C !== 0 && Math.abs(C) <= 60 && (h !== 10 || C % 2 !== 0 || Math.random() < 0.5),
    )
    const arriba = A * x0 + B * y0 + C
    return {
      enunciado: `Calcula la distancia del punto $P(${x0}, ${y0})$ a la recta $${lin(A, B)} ${sig(C)} = 0$`,
      final: fin([['Distancia', d]]),
      errores: [
        err('Una distancia no puede ser negativa: falta el valor absoluto.', -d),
        err(R`Has dividido entre $A^2 + B^2$. Falta la raíz.`, Math.abs(arriba) / (h * h)),
        err('Has dividido entre la suma de los coeficientes. Es la raíz de la suma de sus cuadrados.', Math.abs(arriba) / (Math.abs(A) + Math.abs(B))),
        err('Falta dividir entre el módulo del vector normal.', Math.abs(arriba)),
        err('Te has olvidado del término independiente $C$.', Math.abs(A * x0 + B * y0) / h),
      ],
      pasos: [
        num(
          'Sustituye el punto en la recta (parte de arriba, sin el valor absoluto)',
          [['Arriba', arriba]],
          `Cambia $x$ por ${x0} e $y$ por ${y0}.`,
          R`$${A}\cdot ${par(x0)} + ${par(B)}\cdot ${par(y0)} ${sig(C)} = ${arriba}$`,
        ),
        num(
          R`Calcula la parte de abajo, $\sqrt{A^2 + B^2}$`,
          [['Abajo', h]],
          'Solo cuentan los números que acompañan a $x$ y a $y$.',
          R`$\sqrt{${A * A} + ${B * B}} = \sqrt{${h * h}} = ${h}$`,
        ),
        num(
          'Divide',
          [['Distancia', d]],
          'Con valor absoluto: la distancia es positiva.',
          R`$d = \frac{|${arriba}|}{${h}} = ${d}$`,
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      '¿Cómo son las rectas $2x - 3y + 1 = 0$ y $4x - 6y + 5 = 0$?',
      ['Paralelas', 'La misma recta', 'Se cortan en un punto'],
      R`Compara $\frac{A}{A'}$, $\frac{B}{B'}$ y $\frac{C}{C'}$.`,
      R`$\frac{2}{4} = \frac{-3}{-6} \neq \frac{1}{5}$: misma dirección, pero no coinciden.`,
    ),
    concepto(
      '¿Qué recta **no** se puede escribir como $y = mx + n$?',
      ['$x = 3$', '$y = 3$', '$y = 3x$'],
      '¿Cuál no tiene pendiente?',
      'La recta $x = 3$ es vertical. Al calcular la pendiente se dividiría entre 0.',
    ),
  ],
}
