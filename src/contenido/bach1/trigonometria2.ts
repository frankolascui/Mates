import type { Leccion } from '../../tipos'
import { Q, elegir, poli } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, lineas, parrafos, tarjeta } from './util'
import { FUNCION, NOTABLES, razonTex } from './trigonometria'

type F = 'sen' | 'cos' | 'tan'
/** Las soluciones en [0°, 360°) de f(x) = ± razón de un ángulo notable */
function soluciones(f: F, base: number, positivo: boolean): number[] {
  if (f === 'sen') return positivo ? [base, 180 - base] : [180 + base, 360 - base]
  if (f === 'cos') return positivo ? [base, 360 - base] : [180 - base, 180 + base]
  return positivo ? [base, 180 + base] : [180 - base, 360 - base]
}
/** Lo mismo cuando el valor es 1 o -1 */
const extremo = (f: 'sen' | 'cos', v: number) => (f === 'sen' ? (v > 0 ? 90 : 270) : v > 0 ? 0 : 180)

export const trigonometria2: Leccion = {
  id: 'trigonometria2',
  simbolo: R`2\alpha`,
  titulo: 'Identidades y ecuaciones trigonométricas',
  resumen: 'Ángulo doble, suma de ángulos y ecuaciones con senos y cosenos.',
  habilidades: ['Ángulo doble', 'Ecuaciones trigonométricas básicas', 'Ecuaciones de segundo grado en seno o coseno'],
  teoria: [
    tarjeta(
      'Suma de ángulos y ángulo doble',
      parrafos(
        R`$$\text{sen}(\alpha + \beta) = \text{sen}\,\alpha\cos\beta + \cos\alpha\,\text{sen}\,\beta$$`,
        R`$$\cos(\alpha + \beta) = \cos\alpha\cos\beta - \text{sen}\,\alpha\,\text{sen}\,\beta$$`,
        R`Con $\beta = \alpha$ salen las del ángulo doble:`,
        R`$$\text{sen}\,2\alpha = 2\,\text{sen}\,\alpha\cos\alpha \qquad \cos 2\alpha = \cos^2\alpha - \text{sen}^2\alpha$$`,
        R`Error típico: $\text{sen}\,2\alpha \neq 2\,\text{sen}\,\alpha$.`,
      ),
      R`¿A qué es igual $2\,\text{sen}\,15°\cos 15°$?`,
      [R`$\text{sen}\,30° = \frac{1}{2}$`, R`$\text{sen}\,15°$`, R`$\cos 30°$`],
      R`Es la fórmula del ángulo doble con $\alpha = 15°$, leída al revés.`,
    ),
    tarjeta(
      'Ecuaciones: casi siempre hay dos ángulos',
      parrafos(
        R`$\text{sen}\,x = \frac{1}{2}$ pregunta qué ángulos tienen altura $\frac{1}{2}$ en la circunferencia. Hay **dos** en cada vuelta: 30° y 150°.`,
        lineas(
          R`- **Seno**: $\alpha$ y $180° - \alpha$ (misma altura).`,
          R`- **Coseno**: $\alpha$ y $360° - \alpha$ (misma posición horizontal).`,
          R`- **Tangente**: $\alpha$ y $180° + \alpha$.`,
        ),
        R`Si no te limitan a una vuelta, añade $+360°k$, con $k$ entero (en la tangente basta $+180°k$).`,
      ),
      R`¿Qué otro ángulo de la primera vuelta cumple $\cos x = \cos 40°$?`,
      ['320°', '140°', '220°'],
      R`El coseno se repite en $360° - \alpha = 320°$.`,
      'circulo',
    ),
    tarjeta(
      'De segundo grado',
      parrafos(
        R`Si aparece $\text{sen}^2 x$ y $\text{sen}\,x$, trata el seno como una incógnita: $t = \text{sen}\,x$.`,
        R`Si hay senos y cosenos mezclados, pásalo todo a uno con $\text{sen}^2 x = 1 - \cos^2 x$.`,
        R`Al deshacer el cambio, descarta los valores de $t$ que no estén entre $-1$ y $1$.`,
      ),
      R`Al resolver sale $\cos x = 2$ y $\cos x = -1$. ¿Qué soluciones hay en una vuelta?`,
      ['Solo $x = 180°$', '$x = 0°$ y $x = 180°$', 'Ninguna'],
      R`$\cos x = 2$ es imposible. $\cos x = -1$ solo ocurre en 180°.`,
    ),
  ],
  ejemplo: {
    enunciado: R`Resuelve en $[0°, 360°)$: $2\cos^2 x + 3\,\text{sen}\,x = 3$`,
    pasos: [
      R`**Todo a seno**: $2(1 - \text{sen}^2 x) + 3\,\text{sen}\,x = 3$`,
      R`**Ordenar** con $t = \text{sen}\,x$: $2t^2 - 3t + 1 = 0$`,
      R`**Resolver**: $t = \frac{3 \pm 1}{4}$, es decir, $t = 1$ y $t = \frac{1}{2}$`,
      R`**Deshacer**: $\text{sen}\,x = 1 \Rightarrow x = 90°$`,
      R`$\text{sen}\,x = \frac{1}{2} \Rightarrow x = 30°$ y $x = 150°$. Tres soluciones.`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const [x, y, h] = elegir([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]])
      const [s, c] = Math.random() < 0.5 ? [x, y] : [y, x]
      const segundo = Math.random() < 0.5
      const sen = new Q(s, h), cos = new Q(segundo ? -c : c, h)
      const s2 = new Q(2 * sen.n * cos.n, h * h), c2 = new Q(c * c - s * s, h * h)
      return {
        enunciado: R`Si $\text{sen}\,\alpha = ${sen.tex}$ y $\alpha$ está en el ${segundo ? 'segundo' : 'primer'} cuadrante, calcula $\text{sen}\,2\alpha$ y $\cos 2\alpha$`,
        final: fin([[R`$\text{sen}\,2\alpha$`, s2.valor], [R`$\cos 2\alpha$`, c2.valor]]),
        errores: [
          err('El seno del doble no es el doble del seno: hay que usar la fórmula.', 2 * sen.valor, 2 * cos.valor),
          err('El coseno del doble es coseno al cuadrado **menos** seno al cuadrado, en ese orden.', s2.valor, -c2.valor),
          err(R`Falta el 2 en $\text{sen}\,2\alpha = 2\,\text{sen}\,\alpha\cos\alpha$.`, s2.valor / 2, c2.valor),
          err(R`Revisa el signo de $\cos\alpha$ en ese cuadrante.`, -s2.valor, c2.valor),
        ],
        pasos: [
          num(
            R`Primero necesitas $\cos\alpha$`,
            [[R`$\cos\alpha$`, cos.valor]],
            R`$\cos^2\alpha = 1 - \text{sen}^2\alpha$. El signo lo decide el cuadrante.`,
            R`$\cos^2\alpha = 1 - \frac{${s * s}}{${h * h}} = \frac{${c * c}}{${h * h}}$. En el ${segundo ? 'segundo cuadrante es negativo' : 'primer cuadrante es positivo'}: $\cos\alpha = ${cos.tex}$`,
          ),
          num(
            R`Calcula $\text{sen}\,2\alpha$`,
            [[R`$\text{sen}\,2\alpha$`, s2.valor]],
            R`$\text{sen}\,2\alpha = 2\,\text{sen}\,\alpha\cos\alpha$`,
            R`$\text{sen}\,2\alpha = 2\cdot ${sen.tex}\cdot ${cos.texP} = ${s2.tex}$`,
          ),
          num(
            R`Calcula $\cos 2\alpha$`,
            [[R`$\cos 2\alpha$`, c2.valor]],
            R`$\cos 2\alpha = \cos^2\alpha - \text{sen}^2\alpha$`,
            R`$\cos 2\alpha = \frac{${c * c}}{${h * h}} - \frac{${s * s}}{${h * h}} = ${c2.tex}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const f = elegir(['sen', 'cos', 'tan'] as const), base = elegir([30, 45, 60]), positivo = Math.random() < 0.5
      const { q, raiz } = NOTABLES[base][f]
      const valor = razonTex({ q: new Q(positivo ? q.n : -q.n, q.d), raiz })
      const [x1, x2] = soluciones(f, base, positivo)
      const F = FUNCION[f]
      const donde = {
        sen: positivo ? ['arriba: 1º y 2º cuadrante', `$${base}°$ y $180° - ${base}°$`] : ['abajo: 3º y 4º cuadrante', `$180° + ${base}°$ y $360° - ${base}°$`],
        cos: positivo ? ['a la derecha: 1º y 4º cuadrante', `$${base}°$ y $360° - ${base}°$`] : ['a la izquierda: 2º y 3º cuadrante', `$180° - ${base}°$ y $180° + ${base}°$`],
        tan: positivo ? ['1º y 3º cuadrante', `$${base}°$ y $180° + ${base}°$`] : ['2º y 4º cuadrante', `$180° - ${base}°$ y $360° - ${base}°$`],
      }[f]
      const otro = 90 - base
      const mal = soluciones(f, base, !positivo)
      return {
        enunciado: R`Resuelve en $[0°, 360°)$: $${F}\,x = ${valor}$`,
        final: fin([['Un ángulo', x1], ['Otro ángulo', x2]], true),
        errores: [
          err('Te falta la segunda solución: en una vuelta hay dos.', x1, x1),
          err('El ángulo de referencia está bien, pero no los cuadrantes. Fíjate en el signo.', mal[0], mal[1]),
          ...(otro !== base ? [err(`El ángulo de referencia no es ${otro}°, es ${base}°. Repasa la tabla de ángulos notables.`, ...soluciones(f, otro, positivo))] : []),
          ...(['sen', 'cos', 'tan'] as const)
            .filter((g) => g !== f)
            .map((g) => err(`Esos cuadrantes serían para ${{ sen: 'el seno', cos: 'el coseno', tan: 'la tangente' }[g]}.`, ...soluciones(g, base, positivo))),
        ],
        pasos: [
          num(
            R`Sin mirar el signo, ¿qué ángulo del primer cuadrante tiene $${F} = ${razonTex({ q, raiz })}$?`,
            [['Grados', base]],
            'Es uno de los notables: 30°, 45° o 60°.',
            R`$${F}\,${base}° = ${razonTex({ q, raiz })}$`,
          ),
          opc(
            `¿En qué cuadrantes es ${positivo ? 'positiv' : 'negativ'}${f === 'tan' ? 'a la tangente' : f === 'sen' ? 'o el seno' : 'o el coseno'}?`,
            [donde[0][0].toUpperCase() + donde[0].slice(1), ...['Arriba: 1º y 2º cuadrante', 'Abajo: 3º y 4º cuadrante', 'A la derecha: 1º y 4º cuadrante', 'A la izquierda: 2º y 3º cuadrante', '1º y 3º cuadrante', '2º y 4º cuadrante'].filter((t) => t.toLowerCase() !== donde[0]).slice(0, 2)],
            'Seno: altura. Coseno: posición horizontal. Tangente: positiva si tienen el mismo signo.',
            `Es ${donde[0]}.`,
          ),
          num(
            'Escribe los dos ángulos',
            [['Un ángulo', x1], ['Otro ángulo', x2]],
            `Coloca el ángulo de ${base}° respecto al eje horizontal en esos dos cuadrantes.`,
            `Son ${donde[1]}: $x = ${x1}°$ y $x = ${x2}°$`,
            true,
          ),
        ],
      }
    }

    // (2t - u)(t - v) = 0, con u y v iguales a 1 o -1
    const f = elegir(['sen', 'cos'] as const)
    const u = elegir([1, -1]), v = elegir([1, -1])
    const base = f === 'sen' ? 30 : 60
    const [x1, x2] = soluciones(f, base, u > 0)
    const x3 = extremo(f, v)
    const F = FUNCION[f]
    const c = [2, -(2 * v + u), u * v]
    const t = new Q(u, 2).tex
    const b = c[1]
    const ecuacion = R`2${F}^2 x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}${F}\,x ${c[2] < 0 ? '-' : '+'} 1 = 0`
    const mal = soluciones(f, base, u < 0)
    return {
      enunciado: `Resuelve en $[0°, 360°)$: $${ecuacion}$`,
      final: fin([['Un ángulo', x1], ['Otro', x2], ['Otro', x3]], true),
      errores: [
        err('Los signos de las dos soluciones en $t$ están cambiados. Revisa el $-b$ de la fórmula.', mal[0], mal[1], extremo(f, -v)),
        err(`Revisa los cuadrantes de $${F}\\,x = ${t}$.`, mal[0], mal[1], x3),
        err(`Revisa qué ángulo tiene $${F}\\,x = ${v}$.`, x1, x2, extremo(f, -v)),
      ],
      pasos: [
        num(
          `Con $t = ${F}\\,x$ queda $${poli(c, 't')} = 0$. Resuélvela`,
          [['$t_1$', u / 2], ['$t_2$', v]],
          'Fórmula de segundo grado con $a = 2$.',
          R`$t = \frac{${-b} \pm \sqrt{${b * b - 8 * c[2]}}}{4}$, así que $t = ${t}$ y $t = ${v}$`,
          true,
        ),
        num(
          `¿Qué dos ángulos cumplen $${F}\\,x = ${t}$?`,
          [['Un ángulo', x1], ['Otro ángulo', x2]],
          `El ángulo de referencia es ${base}°. Mira en qué cuadrantes toca por el signo.`,
          `$${F}\\,x = ${t} \\Rightarrow x = ${x1}°$ y $x = ${x2}°$`,
          true,
        ),
        num(
          `¿Y qué ángulo cumple $${F}\\,x = ${v}$?`,
          [['Ángulo', x3]],
          f === 'sen' ? 'El punto más alto o más bajo de la circunferencia.' : 'El punto más a la derecha o más a la izquierda.',
          `$${F}\\,x = ${v} \\Rightarrow x = ${x3}°$. En total, tres soluciones.`,
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      R`¿A qué es igual $\cos 2\alpha$ si $\cos\alpha = \text{sen}\,\alpha$?`,
      ['$0$', '$1$', R`$2\cos\alpha$`],
      R`$\cos 2\alpha = \cos^2\alpha - \text{sen}^2\alpha$`,
      R`Los dos cuadrados son iguales y se anulan. Encaja: $\alpha = 45°$ y $\cos 90° = 0$.`,
    ),
    concepto(
      R`En $\text{sen}\,2x = \text{sen}\,x$, un alumno escribe $2\,\text{sen}\,x\cos x = \text{sen}\,x$ y divide entre $\text{sen}\,x$. ¿Qué pierde?`,
      [R`Las soluciones con $\text{sen}\,x = 0$`, 'Nada, está bien', R`Las soluciones con $\cos x = 0$`],
      '¿Se puede dividir entre 0?',
      R`Al dividir supone que $\text{sen}\,x \neq 0$ y pierde 0° y 180°. Mejor pasar todo a un lado y sacar factor común.`,
    ),
  ],
}
