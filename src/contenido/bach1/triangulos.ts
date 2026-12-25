import type { Leccion } from '../../tipos'
import { Q, elegir, ent } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, lineas, par, parrafos, tarjeta } from './util'
import { NOTABLES, razonTex } from './trigonometria'

/** Triángulos de lados enteros: b, c, lado opuesto al ángulo, ángulo */
const TRIANGULOS = [
  [3, 8, 7, 60], [5, 8, 7, 60], [7, 15, 13, 60], [8, 15, 13, 60], [5, 21, 19, 60], [16, 21, 19, 60],
  [3, 5, 7, 120], [7, 8, 13, 120], [5, 16, 19, 120], [7, 33, 37, 120],
]

export const triangulos: Leccion = {
  id: 'triangulos',
  simbolo: R`\triangle`,
  titulo: 'Teoremas del seno y del coseno',
  resumen: 'Resolver cualquier triángulo, aunque no tenga ángulo recto.',
  habilidades: ['Teorema del coseno: hallar un lado', 'Teorema del coseno: hallar un ángulo', 'Teorema del seno'],
  teoria: [
    tarjeta(
      'Nombres: cada ángulo, con su lado de enfrente',
      parrafos(
        'El lado $a$ está enfrente del ángulo $A$, el $b$ enfrente de $B$ y el $c$ enfrente de $C$. Haz siempre un dibujo con los datos.',
        'Los tres ángulos suman 180°: si conoces dos, tienes el tercero.',
        'Los senos y cosenos de los triángulos rectángulos **no** sirven aquí. Para eso están estos dos teoremas.',
      ),
      'En un triángulo, $A = 50°$ y $B = 60°$. ¿Cuál es el lado mayor?',
      ['$c$', '$b$', '$a$'],
      '$C = 180° - 110° = 70°$ es el ángulo mayor, y enfrente del ángulo mayor está el lado mayor.',
    ),
    tarjeta(
      'Teorema del coseno',
      parrafos(
        R`$$a^2 = b^2 + c^2 - 2bc\cos A$$`,
        'Es Pitágoras con una corrección. Si $A = 90°$, el coseno es 0 y queda Pitágoras.',
        lineas('**Úsalo cuando tengas:**', 'dos lados y el ángulo que forman, o los tres lados.'),
        R`Con los tres lados se despeja el ángulo: $\cos A = \frac{b^2 + c^2 - a^2}{2bc}$. El lado que resta es siempre el de enfrente.`,
      ),
      R`Si $A = 120°$, ¿cómo es $a^2$ comparado con $b^2 + c^2$?`,
      ['Mayor', 'Menor', 'Igual'],
      R`$\cos 120°$ es negativo, así que $-2bc\cos A$ suma.`,
    ),
    tarjeta(
      'Teorema del seno',
      parrafos(
        R`$$\frac{a}{\text{sen}\,A} = \frac{b}{\text{sen}\,B} = \frac{c}{\text{sen}\,C}$$`,
        'Cada lado, entre el seno de **su** ángulo de enfrente, da siempre lo mismo.',
        lineas('**Úsalo cuando tengas:**', 'una pareja completa (un lado y su ángulo de enfrente) y otro dato.'),
        'Al buscar un ángulo con el seno puede haber dos soluciones, $\\alpha$ y $180° - \\alpha$: comprueba cuál cabe en el triángulo.',
      ),
      'Conoces $b$, $c$ y el ángulo $A$. ¿Con qué teorema empiezas?',
      ['El del coseno', 'El del seno', 'Pitágoras'],
      'No tienes ninguna pareja completa de lado y ángulo de enfrente, pero sí dos lados y el ángulo que forman.',
    ),
  ],
  ejemplo: {
    enunciado: R`En un triángulo, $b = 5$, $c = 8$ y $A = 60°$. Calcula $a$ y el seno de $B$`,
    pasos: [
      '**Elegir**: dos lados y el ángulo que forman, así que teorema del coseno.',
      R`**Sustituir**: $a^2 = 5^2 + 8^2 - 2\cdot 5\cdot 8\cdot\cos 60° = 25 + 64 - 80\cdot\frac{1}{2}$`,
      R`**Calcular**: $a^2 = 89 - 40 = 49 \Rightarrow a = 7$`,
      R`**Ahora hay pareja** ($a$ y $A$), así que teorema del seno: $\text{sen}\,B = \frac{b\cdot\text{sen}\,A}{a} = \frac{5\sqrt{3}}{14}$`,
    ],
  },
  generar(nivel) {
    if (nivel < 3) {
      const t = elegir(TRIANGULOS), k = t[2] < 14 ? ent(1, 2) : 1
      const [x, y, a] = t.slice(0, 3).map((n) => n * k), A = t[3]
      const [b, c] = Math.random() < 0.5 ? [x, y] : [y, x]
      const cos = A === 60 ? R`\frac{1}{2}` : R`\left(-\frac{1}{2}\right)`
      const suma = b * b + c * c, dos = 2 * b * c, mitad = A === 60 ? b * c : -b * c

      if (nivel === 1) {
        return {
          enunciado: `En un triángulo, $b = ${b}$, $c = ${c}$ y $A = ${A}°$. Calcula el lado $a$`,
          final: fin([['a', a]]),
          errores: [
            err('Ese es $a^2$. Falta la raíz cuadrada.', a * a),
            err(A === 60 ? 'Has sumado el último término, pero $\\cos 60°$ es positivo: resta.' : R`$\cos 120° = -\frac{1}{2}$, negativo: al restarlo, suma.`, Math.sqrt(suma + mitad)),
            err('Has aplicado Pitágoras, que solo vale si el ángulo es de 90°.', Math.sqrt(suma)),
            err('Te has olvidado de multiplicar por el coseno.', Math.sqrt(Math.max(suma - dos, 0))),
          ],
          pasos: [
            opc(
              '¿Qué fórmula usas?',
              [R`$a^2 = b^2 + c^2 - 2bc\cos A$`, R`$a^2 = b^2 + c^2$`, R`$\frac{a}{\text{sen}\,A} = \frac{b}{\text{sen}\,B}$`],
              'Tienes dos lados y el ángulo que forman, que no es de 90°.',
              R`Teorema del coseno: $a^2 = b^2 + c^2 - 2bc\cos A$`,
            ),
            num(
              'Calcula los dos trozos',
              [['$b^2 + c^2$', suma], [R`$2bc\cos A$`, mitad]],
              R`$\cos ${A}° = ${A === 60 ? R`\frac{1}{2}` : R`-\frac{1}{2}`}$. Cuidado con el signo.`,
              lineas(R`$b^2 + c^2 = ${b * b} + ${c * c} = ${suma}$`, R`$2\cdot ${b}\cdot ${c}\cdot ${cos} = ${mitad}$`),
            ),
            num(
              '¿Cuánto mide $a$?',
              [['a', a]],
              'Resta los dos trozos y haz la raíz.',
              R`$a^2 = ${suma} - ${par(mitad)} = ${a * a} \Rightarrow a = ${a}$`,
            ),
          ],
        }
      }

      const n = suma - a * a
      return {
        enunciado: `Los lados de un triángulo miden $a = ${a}$, $b = ${b}$ y $c = ${c}$. ¿Cuántos grados mide el ángulo $A$?`,
        final: fin([['Grados', A]]),
        errores: [
          err(R`Revisa el signo del coseno: sale $${new Q(n, dos).tex}$, y el ángulo debe ser ${A === 60 ? 'agudo' : 'obtuso'}.`, 180 - A),
          err('Ese es el valor del coseno. Falta decir qué ángulo tiene ese coseno.', n / dos),
          err(R`$\cos 30°$ es $\frac{\sqrt{3}}{2}$. El que tiene coseno $\frac{1}{2}$ es 60°.`, A === 60 ? 30 : 150),
        ],
        pasos: [
          opc(
            R`Despeja $\cos A$ del teorema del coseno`,
            [R`$\cos A = \frac{b^2 + c^2 - a^2}{2bc}$`, R`$\cos A = \frac{a^2 - b^2 - c^2}{2bc}$`, R`$\cos A = \frac{b^2 + c^2 - a^2}{2a}$`],
            'El lado de enfrente de $A$ es el que resta.',
            R`$\cos A = \frac{b^2 + c^2 - a^2}{2bc}$`,
          ),
          num(
            R`¿Cuánto vale $\cos A$?`,
            [[R`$\cos A$`, n / dos]],
            `Arriba: $${b * b} + ${c * c} - ${a * a}$. Abajo: $2\\cdot ${b}\\cdot ${c}$.`,
            R`$\cos A = \frac{${b * b} + ${c * c} - ${a * a}}{2\cdot ${b}\cdot ${c}} = \frac{${n}}{${dos}} = ${new Q(n, dos).tex}$`,
          ),
          num(
            '¿Qué ángulo es?',
            [['Grados', A]],
            'Es uno de los notables. Si el coseno es negativo, el ángulo pasa de 90°.',
            R`$A = ${A}°$, porque $\cos ${A}° = ${new Q(n, dos).tex}$`,
          ),
        ],
      }
    }

    // a / sen A = b / sen B, con el resultado en la forma número por raíz
    const [A, B, raiz, factor, multiplo] = elegir([
      [30, 45, 2, new Q(1), 1], [30, 60, 3, new Q(1), 1], [45, 30, 2, new Q(1, 2), 2],
      [45, 60, 6, new Q(1, 2), 2], [60, 45, 6, new Q(1, 3), 3], [60, 30, 3, new Q(1, 3), 3],
    ] as const)
    const a = multiplo * ent(2, 9)
    const r = factor.por(new Q(a)).valor
    const sA = razonTex(NOTABLES[A].sen), sB = razonTex(NOTABLES[B].sen)
    const etiqueta = R`$\square\cdot\sqrt{${raiz}}$ · número de delante`
    const inverso = (a * Math.sin((A * Math.PI) / 180)) / Math.sin((B * Math.PI) / 180) / Math.sqrt(raiz)
    return {
      enunciado: R`En un triángulo, $a = ${a}$, $A = ${A}°$ y $B = ${B}°$. Calcula $b$ en la forma $\square\cdot\sqrt{${raiz}}$`,
      final: fin([[etiqueta, r]]),
      errores: [
        err(R`Has cambiado los senos de sitio: se multiplica por $\text{sen}\,B$ y se divide entre $\text{sen}\,A$.`, inverso),
        err('Los lados no son proporcionales a los ángulos, sino a sus senos.', (a * B) / A),
      ],
      pasos: [
        opc(
          'Despeja $b$ del teorema del seno',
          [R`$b = \frac{a\cdot\text{sen}\,B}{\text{sen}\,A}$`, R`$b = \frac{a\cdot\text{sen}\,A}{\text{sen}\,B}$`, R`$b = \frac{a\cdot B}{A}$`],
          R`Parte de $\frac{a}{\text{sen}\,A} = \frac{b}{\text{sen}\,B}$ y pasa $\text{sen}\,B$ multiplicando.`,
          R`$b = \frac{a\cdot\text{sen}\,B}{\text{sen}\,A}$`,
        ),
        opc(
          'Sustituye los senos',
          [R`$b = \frac{${a}\cdot ${sB}}{${sA}}$`, R`$b = \frac{${a}\cdot ${sA}}{${sB}}$`],
          R`$\text{sen}\,${A}° = ${sA}$ y $\text{sen}\,${B}° = ${sB}$.`,
          R`$b = \frac{${a}\cdot ${sB}}{${sA}}$`,
        ),
        num(
          R`Simplifica hasta la forma $\square\cdot\sqrt{${raiz}}$`,
          [[etiqueta, r]],
          A === 30 ? R`Dividir entre $\frac{1}{2}$ es multiplicar por 2.` : 'Los doses de abajo se van. Después racionaliza.',
          A === 30
            ? R`$b = 2\cdot ${a}\cdot ${sB} = ${r === 1 ? '' : r}\sqrt{${raiz}}$`
            : B === 30
              ? R`$b = \frac{${a}}{\sqrt{${A === 45 ? 2 : 3}}} = \frac{${a}\sqrt{${raiz}}}{${multiplo}} = ${r === 1 ? '' : r}\sqrt{${raiz}}$`
              : R`$b = \frac{${a}\sqrt{${B === 60 ? 3 : 2}}}{\sqrt{${A === 45 ? 2 : 3}}} = \frac{${a}\sqrt{${raiz}}}{${multiplo}} = ${r === 1 ? '' : r}\sqrt{${raiz}}$`,
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      'Un triángulo tiene lados 2, 3 y 7. ¿Qué pasa?',
      ['No existe', 'Es obtusángulo', 'Es rectángulo'],
      'Intenta dibujarlo: ¿llegan a tocarse los lados cortos?',
      '$2 + 3 = 5 < 7$: los dos lados cortos no llegan. Al hacer el teorema del coseno saldría un coseno menor que $-1$.',
    ),
    concepto(
      R`Conoces dos lados $b$, $c$ y el ángulo $A$ que forman. ¿Cuál es el área?`,
      [R`$\frac{1}{2}bc\,\text{sen}\,A$`, R`$\frac{1}{2}bc$`, R`$\frac{1}{2}bc\cos A$`],
      'Base por altura entre 2. ¿Cuánto mide la altura sobre $b$?',
      R`La altura sobre $b$ es $c\cdot\text{sen}\,A$. Por eso el área es $\frac{1}{2}bc\,\text{sen}\,A$.`,
    ),
  ],
}
