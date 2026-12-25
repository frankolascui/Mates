import type { Leccion } from '../../tipos'
import { Q, elegir, noCero, repetir } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, par, parrafos, tarjeta } from './util'

const v = (x: number | string, y: number | string) => `(${x}, ${y})`

export const vectores: Leccion = {
  id: 'vectores',
  simbolo: R`\vec{u}`,
  titulo: 'Vectores',
  resumen: 'Operaciones, módulo, producto escalar y perpendicularidad.',
  habilidades: ['Vector entre dos puntos y módulo', 'Producto escalar', 'Perpendiculares y paralelos'],
  teoria: [
    tarjeta(
      'Un vector es un desplazamiento',
      parrafos(
        R`$\vec{u} = (3, -2)$ significa: 3 a la derecha y 2 hacia abajo. Da igual desde dónde salgas.`,
        R`Para ir de $A$ a $B$: **final menos inicio**.`,
        R`$$\overrightarrow{AB} = B - A$$`,
        R`Se suman y se multiplican por números coordenada a coordenada. El **módulo** es la longitud: $|\vec{u}| = \sqrt{x^2 + y^2}$ (Pitágoras).`,
      ),
      R`Si $A(1, 4)$ y $B(3, 1)$, ¿cuál es $\overrightarrow{AB}$?`,
      ['$(2, -3)$', '$(-2, 3)$', '$(4, 5)$'],
      'Final menos inicio: $(3 - 1, 1 - 4)$.',
    ),
    tarjeta(
      'Producto escalar',
      parrafos(
        'Multiplica primeras con primeras, segundas con segundas y suma. Sale **un número**, no un vector:',
        R`$$\vec{u}\cdot\vec{v} = u_1 v_1 + u_2 v_2$$`,
        'Mide cuánto apuntan hacia el mismo lado, y sirve para sacar el ángulo:',
        R`$$\cos\alpha = \frac{\vec{u}\cdot\vec{v}}{|\vec{u}|\cdot|\vec{v}|}$$`,
        'Positivo: ángulo agudo. Negativo: obtuso. **Cero: perpendiculares.**',
      ),
      '¿Cuánto es $(2, -1)\\cdot(3, 4)$?',
      ['$2$', '$(6, -4)$', '$10$'],
      '$2\\cdot 3 + (-1)\\cdot 4 = 6 - 4 = 2$. Es un número.',
      'vectores',
    ),
    tarjeta(
      'Perpendiculares y paralelos',
      parrafos(
        R`**Perpendiculares**: $\vec{u}\cdot\vec{v} = 0$.`,
        R`**Paralelos**: coordenadas proporcionales, $\frac{u_1}{v_1} = \frac{u_2}{v_2}$.`,
        'Truco: para sacar un perpendicular a $(a, b)$, cambia el orden y un signo: $(-b, a)$.',
      ),
      '¿Cuál es perpendicular a $(2, 5)$?',
      ['$(-5, 2)$', '$(5, 2)$', '$(4, 10)$'],
      '$2\\cdot(-5) + 5\\cdot 2 = 0$. El $(4, 10)$ es paralelo.',
    ),
  ],
  ejemplo: {
    enunciado: R`Halla el ángulo que forman $\vec{u} = (3, 1)$ y $\vec{v} = (1, 2)$`,
    pasos: [
      R`**Producto escalar**: $\vec{u}\cdot\vec{v} = 3\cdot 1 + 1\cdot 2 = 5$`,
      R`**Módulos**: $|\vec{u}| = \sqrt{9 + 1} = \sqrt{10}$ y $|\vec{v}| = \sqrt{1 + 4} = \sqrt{5}$`,
      R`**Coseno**: $\cos\alpha = \frac{5}{\sqrt{10}\cdot\sqrt{5}} = \frac{5}{\sqrt{50}} = \frac{5}{5\sqrt{2}} = \frac{\sqrt{2}}{2}$`,
      R`**Ángulo**: $\alpha = 45°$`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const t = elegir([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]])
      const [dx, dy] = (Math.random() < 0.5 ? [t[0], t[1]] : [t[1], t[0]]).map((n) => n * elegir([1, -1]))
      const ax = noCero(-6, 6), ay = noCero(-6, 6), bx = ax + dx, by = ay + dy
      return {
        enunciado: R`Dados $A(${ax}, ${ay})$ y $B(${bx}, ${by})$, calcula $\overrightarrow{AB}$ y su módulo`,
        final: fin([['Primera coordenada', dx], ['Segunda coordenada', dy], ['Módulo', t[2]]]),
        errores: [
          err('Has hecho inicio menos final. Es al revés: $B - A$.', -dx, -dy, t[2]),
          err('Has sumado los puntos. Hay que restarlos: $B - A$.', ax + bx, ay + by, t[2]),
          err('Falta la raíz cuadrada en el módulo.', dx, dy, t[2] ** 2),
          err('El módulo no es la suma de las coordenadas: es la raíz de la suma de sus cuadrados.', dx, dy, Math.abs(dx) + Math.abs(dy)),
        ],
        pasos: [
          num(
            R`Calcula $\overrightarrow{AB}$`,
            [['Primera coordenada', dx], ['Segunda coordenada', dy]],
            'Final menos inicio, en cada coordenada.',
            R`$\overrightarrow{AB} = (${bx} - ${par(ax)}, ${by} - ${par(ay)}) = ${v(dx, dy)}$`,
          ),
          num(
            '¿Cuánto mide?',
            [['Módulo', t[2]]],
            'Raíz de la suma de los cuadrados.',
            R`$|\overrightarrow{AB}| = \sqrt{${par(dx)}^2 + ${par(dy)}^2} = \sqrt{${dx * dx + dy * dy}} = ${t[2]}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const [u1, u2, v1, v2, w1, w2] = Array.from({ length: 6 }, () => noCero(-4, 5))
      const k = elegir([2, 3])
      const s1 = u1 + k * v1, s2 = u2 + k * v2, r = s1 * w1 + s2 * w2
      return {
        enunciado: R`Si $\vec{u} = ${v(u1, u2)}$, $\vec{v} = ${v(v1, v2)}$ y $\vec{w} = ${v(w1, w2)}$, calcula $(\vec{u} + ${k}\vec{v})\cdot\vec{w}$`,
        final: fin([['Resultado', r]]),
        errores: [
          err(`El ${k} solo multiplica a $\\vec{v}$, no a la suma entera.`, k * (u1 + v1) * w1 + k * (u2 + v2) * w2),
          err(`Te has olvidado de multiplicar $\\vec{v}$ por ${k}.`, (u1 + v1) * w1 + (u2 + v2) * w2),
          err('En el producto escalar los dos productos se suman.', s1 * w1 - s2 * w2),
          err('Has cruzado las coordenadas: primera con primera y segunda con segunda.', s1 * w2 + s2 * w1),
        ],
        pasos: [
          num(
            R`Primero el paréntesis: $\vec{u} + ${k}\vec{v}$`,
            [['Primera coordenada', s1], ['Segunda coordenada', s2]],
            R`Multiplica $\vec{v}$ por ${k} y suma coordenada a coordenada.`,
            `$${v(u1, u2)} + ${v(k * v1, k * v2)} = ${v(s1, s2)}$`,
          ),
          num(
            R`Ahora el producto escalar con $\vec{w}$`,
            [['Resultado', r]],
            'Primera por primera más segunda por segunda.',
            R`$${v(s1, s2)}\cdot ${v(w1, w2)} = ${par(s1)}\cdot ${par(w1)} + ${par(s2)}\cdot ${par(w2)} = ${s1 * w1} + ${par(s2 * w2)} = ${r}$`,
          ),
        ],
      }
    }

    const perpendicular = Math.random() < 0.5
    const { a, b, c, m } = repetir(
      () => {
        const a = noCero(-6, 6), b = noCero(-6, 6), c = noCero(-6, 6)
        // u = (a, m), v = (b, c)
        return { a, b, c, m: perpendicular ? new Q(-a * b, c) : new Q(a * c, b) }
      },
      ({ m, a, b }) => m.d <= 3 && a !== b,
    )
    const otro = perpendicular ? new Q(a * c, b) : new Q(-a * b, c)
    const producto = R`${par(a)}\cdot ${par(b)} + m\cdot ${par(c)} = 0`
    const proporcion = R`\frac{${a}}{${b}} = \frac{m}{${c}}`
    return {
      enunciado: R`¿Cuánto vale $m$ para que $\vec{u} = ${v(a, 'm')}$ y $\vec{v} = ${v(b, c)}$ sean **${perpendicular ? 'perpendiculares' : 'paralelos'}**?`,
      final: fin([['m', m.valor]]),
      errores: [
        err(perpendicular ? 'Has buscado que sean paralelos. Perpendiculares: producto escalar igual a 0.' : 'Has buscado que sean perpendiculares. Paralelos: coordenadas proporcionales.', otro.valor),
        err('El número es correcto, pero el signo no.', -m.valor),
        err('Has dividido al revés al despejar.', 1 / m.valor),
      ],
      pasos: [
        opc(
          '¿Qué condición tienen que cumplir?',
          perpendicular ? [`$${producto}$`, `$${proporcion}$`] : [`$${proporcion}$`, `$${producto}$`],
          perpendicular ? 'Perpendiculares: producto escalar 0.' : 'Paralelos: coordenadas proporcionales.',
          perpendicular ? `Producto escalar igual a 0: $${producto}$` : `Coordenadas proporcionales: $${proporcion}$`,
        ),
        num(
          'Despeja $m$',
          [['m', m.valor]],
          perpendicular ? 'Calcula el primer producto, pásalo al otro lado y divide.' : 'Multiplica en cruz y divide.',
          perpendicular
            ? R`$${a * b} + ${par(c)}m = 0 \Rightarrow m = \frac{${-a * b}}{${c}} = ${m.tex}$`
            : R`$${b}m = ${a * c} \Rightarrow m = \frac{${a * c}}{${b}} = ${m.tex}$`,
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      R`Si $\vec{u}\cdot\vec{v} < 0$, ¿cómo es el ángulo que forman?`,
      ['Mayor de 90°', 'Menor de 90°', 'Justo 90°'],
      'El signo del producto escalar es el signo del coseno.',
      'El coseno es negativo entre 90° y 180°: apuntan hacia lados contrarios.',
    ),
    concepto(
      '¿Cuál es el punto medio entre $A(2, -1)$ y $B(6, 5)$?',
      ['$(4, 2)$', '$(4, 6)$', '$(2, 3)$'],
      'Es la media de las coordenadas.',
      R`$\left(\frac{2 + 6}{2}, \frac{-1 + 5}{2}\right) = (4, 2)$. El $(4, 6)$ es el vector $\overrightarrow{AB}$.`,
    ),
  ],
}
