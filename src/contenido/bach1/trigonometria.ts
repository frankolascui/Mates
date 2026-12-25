import type { Leccion } from '../../tipos'
import { Q, elegir, ent, simplificando } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, lineas, parrafos, tarjeta } from './util'

/** Cateto, cateto, hipotenusa */
const TERNAS = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]

/** Razones de los ángulos notables: número racional por raíz */
type Razon = { q: Q; raiz: number }
export const NOTABLES: Record<number, Record<'sen' | 'cos' | 'tan', Razon>> = {
  30: { sen: { q: new Q(1, 2), raiz: 1 }, cos: { q: new Q(1, 2), raiz: 3 }, tan: { q: new Q(1, 3), raiz: 3 } },
  45: { sen: { q: new Q(1, 2), raiz: 2 }, cos: { q: new Q(1, 2), raiz: 2 }, tan: { q: new Q(1), raiz: 1 } },
  60: { sen: { q: new Q(1, 2), raiz: 3 }, cos: { q: new Q(1, 2), raiz: 1 }, tan: { q: new Q(1), raiz: 3 } },
}
export const razonTex = ({ q, raiz }: Razon) => {
  const s = q.n < 0 ? '-' : ''
  const n = Math.abs(q.n)
  const arriba = raiz === 1 ? String(n) : (n === 1 ? '' : n) + R`\sqrt{${raiz}}`
  return q.d === 1 ? s + arriba : `${s}\\frac{${arriba}}{${q.d}}`
}
export const FUNCION = { sen: R`\text{sen}`, cos: R`\cos`, tan: R`\tan` }

export const trigonometria: Leccion = {
  id: 'trigonometria',
  simbolo: R`\alpha`,
  titulo: 'Razones trigonométricas',
  resumen: 'Seno, coseno y tangente: del triángulo a la circunferencia.',
  habilidades: ['Razones en un triángulo rectángulo', 'De una razón a las demás', 'Ángulos de cualquier cuadrante'],
  teoria: [
    tarjeta(
      'Seno, coseno y tangente',
      parrafos(
        'En un triángulo rectángulo, para uno de los ángulos agudos:',
        R`$$\text{sen}\,\alpha = \frac{\text{opuesto}}{\text{hipotenusa}} \qquad \cos\alpha = \frac{\text{contiguo}}{\text{hipotenusa}} \qquad \tan\alpha = \frac{\text{opuesto}}{\text{contiguo}}$$`,
        'La **hipotenusa** es el lado mayor, enfrente del ángulo recto. El **opuesto** está enfrente de $\\alpha$ y el **contiguo** lo toca.',
        'Si falta un lado, usa Pitágoras: $h^2 = a^2 + b^2$.',
      ),
      R`En un triángulo con catetos 6 (opuesto a $\alpha$) y 8, ¿cuánto vale $\tan\alpha$?`,
      [R`$\frac{6}{8} = \frac{3}{4}$`, R`$\frac{6}{10} = \frac{3}{5}$`, R`$\frac{8}{6} = \frac{4}{3}$`],
      'La tangente es opuesto entre contiguo. No hace falta la hipotenusa.',
    ),
    tarjeta(
      'La circunferencia: ángulos de cualquier tamaño',
      parrafos(
        'En una circunferencia de radio 1, el punto que marca el ángulo $\\alpha$ tiene coordenadas $(\\cos\\alpha, \\text{sen}\\,\\alpha)$. **El coseno va en horizontal y el seno en vertical.**',
        'Por eso el signo depende del cuadrante:',
        lineas(
          '- 1º (0° a 90°): los dos positivos.',
          '- 2º (90° a 180°): seno positivo, coseno negativo.',
          '- 3º (180° a 270°): los dos negativos.',
          '- 4º (270° a 360°): seno negativo, coseno positivo.',
        ),
      ),
      '¿Qué signos tienen el seno y el coseno de 200°?',
      ['Los dos negativos', 'Seno positivo y coseno negativo', 'Seno negativo y coseno positivo'],
      '200° está en el tercer cuadrante: el punto queda abajo y a la izquierda.',
      'circulo',
    ),
    tarjeta(
      'Las dos identidades que más usarás',
      parrafos(
        R`$$\text{sen}^2\alpha + \cos^2\alpha = 1 \qquad \tan\alpha = \frac{\text{sen}\,\alpha}{\cos\alpha}$$`,
        'La primera es Pitágoras en la circunferencia de radio 1. Con ellas, si conoces una razón y el cuadrante, sacas las demás.',
        R`Al despejar aparece una raíz con $\pm$: **el cuadrante decide el signo**.`,
      ),
      R`Si $\text{sen}\,\alpha = \frac{4}{5}$ y $\alpha$ está en el segundo cuadrante, ¿cuánto vale $\cos\alpha$?`,
      [R`$-\frac{3}{5}$`, R`$\frac{3}{5}$`, R`$\frac{1}{5}$`],
      R`$\cos^2\alpha = 1 - \frac{16}{25} = \frac{9}{25}$. En el segundo cuadrante el coseno es negativo.`,
    ),
    tarjeta(
      'Ángulos notables y reducción',
      parrafos(
        lineas(
          R`- **30°**: $\text{sen} = \frac{1}{2}$, $\cos = \frac{\sqrt{3}}{2}$, $\tan = \frac{\sqrt{3}}{3}$`,
          R`- **45°**: $\text{sen} = \cos = \frac{\sqrt{2}}{2}$, $\tan = 1$`,
          R`- **60°**: $\text{sen} = \frac{\sqrt{3}}{2}$, $\cos = \frac{1}{2}$, $\tan = \sqrt{3}$`,
        ),
        'Para un ángulo mayor, mira cuánto se separa del eje horizontal:',
        R`$$2^{\text{o}}: 180° - \alpha \qquad 3^{\text{er}}: \alpha - 180° \qquad 4^{\text{o}}: 360° - \alpha$$`,
        'Las razones son las de ese ángulo pequeño, con el signo del cuadrante. Ejemplo: 150° se separa 30°, y $\\cos 150° = -\\frac{\\sqrt{3}}{2}$.',
      ),
      R`¿Cuánto vale $\text{sen}\,330°$?`,
      [R`$-\frac{1}{2}$`, R`$\frac{1}{2}$`, R`$-\frac{\sqrt{3}}{2}$`],
      '330° está en el cuarto cuadrante, a 30° del eje. El seno es negativo.',
    ),
  ],
  ejemplo: {
    enunciado: R`Si $\cos\alpha = -\frac{5}{13}$ y $\alpha$ está en el tercer cuadrante, calcula $\text{sen}\,\alpha$ y $\tan\alpha$`,
    pasos: [
      R`**Identidad**: $\text{sen}^2\alpha = 1 - \cos^2\alpha = 1 - \frac{25}{169} = \frac{144}{169}$`,
      R`**Raíz**: $\text{sen}\,\alpha = \pm\frac{12}{13}$`,
      R`**Signo**: en el tercer cuadrante el seno es negativo. $\text{sen}\,\alpha = -\frac{12}{13}$`,
      R`**Tangente**: $\tan\alpha = \frac{-12/13}{-5/13} = \frac{12}{5}$, positiva como toca en el tercero.`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const t = elegir(TERNAS), k = t[2] <= 17 ? ent(1, 2) : 1
      const [a, b] = Math.random() < 0.5 ? [t[0] * k, t[1] * k] : [t[1] * k, t[0] * k]
      const h = t[2] * k
      return {
        enunciado: R`En un triángulo rectángulo, el cateto opuesto a $\alpha$ mide ${a} y el contiguo ${b}. Calcula $\text{sen}\,\alpha$ y $\cos\alpha$`,
        final: fin([[R`$\text{sen}\,\alpha$`, a / h], [R`$\cos\alpha$`, b / h]]),
        errores: [
          err('Has intercambiado los catetos: el seno usa el opuesto y el coseno el contiguo.', b / h, a / h),
          err('Has dado la vuelta a las fracciones: la hipotenusa va abajo.', h / a, h / b),
          err('Has dividido un cateto entre el otro. El seno y el coseno llevan la hipotenusa abajo.', a / b, b / a),
        ],
        pasos: [
          num(
            '¿Cuánto mide la hipotenusa?',
            [['Hipotenusa', h]],
            'Pitágoras: $h^2 = a^2 + b^2$.',
            R`$h = \sqrt{${a}^2 + ${b}^2} = \sqrt{${a * a} + ${b * b}} = \sqrt{${h * h}} = ${h}$`,
          ),
          num(
            'Calcula las dos razones (puedes escribir la fracción)',
            [[R`$\text{sen}\,\alpha$`, a / h], [R`$\cos\alpha$`, b / h]],
            'Seno: opuesto entre hipotenusa. Coseno: contiguo entre hipotenusa.',
            lineas(
              R`$\text{sen}\,\alpha = \frac{${a}}{${h}}${simplificando(a, h)}$`,
              R`$\cos\alpha = \frac{${b}}{${h}}${simplificando(b, h)}$`,
            ),
          ),
        ],
      }
    }

    if (nivel === 2) {
      const [x, y, h] = elegir(TERNAS)
      const [s0, c0] = Math.random() < 0.5 ? [x, y] : [y, x]
      const cuadrante = elegir([2, 3, 4])
      const sS = cuadrante === 2 ? 1 : -1, sC = cuadrante === 4 ? 1 : -1
      const sen = new Q(sS * s0, h), cos = new Q(sC * c0, h), tan = new Q(sS * s0, sC * c0)
      const nombre = { 2: 'segundo', 3: 'tercer', 4: 'cuarto' }[cuadrante]
      const daSeno = Math.random() < 0.5
      const [dado, otro] = daSeno ? [sen, cos] : [cos, sen]
      const [nDado, nOtro] = daSeno ? [R`\text{sen}`, R`\cos`] : [R`\cos`, R`\text{sen}`]
      const espacio = R`\,\alpha`
      return {
        enunciado: R`Si $${nDado}${espacio} = ${dado.tex}$ y $\alpha$ está en el ${nombre} cuadrante, calcula $${nOtro}${espacio}$ y $\tan\alpha$`,
        final: fin([[`$${nOtro}${espacio}$`, otro.valor], [R`$\tan\alpha$`, tan.valor]]),
        errores: [
          err(`Los números están bien, pero no los signos. En el ${nombre} cuadrante, ${daSeno ? 'el coseno' : 'el seno'} es ${otro.n < 0 ? 'negativo' : 'positivo'}.`, -otro.valor, -tan.valor),
          err(R`La tangente es seno entre coseno, y tú la has puesto al revés.`, otro.valor, 1 / tan.valor),
          err('El signo de la tangente no cuadra: es seno entre coseno, cada uno con su signo.', otro.valor, -tan.valor),
          err('Te has olvidado de hacer la raíz cuadrada.', otro.valor ** 2, tan.valor),
        ],
        pasos: [
          num(
            R`Usa $\text{sen}^2\alpha + \cos^2\alpha = 1$. ¿Cuánto vale $${nOtro}^2\alpha$?`,
            [[`$${nOtro}^2\\alpha$`, otro.valor ** 2]],
            `Resta a 1 el cuadrado de ${dado.tex.startsWith('-') ? 'la razón que te dan (el cuadrado siempre es positivo)' : 'la razón que te dan'}.`,
            R`$${nOtro}^2\alpha = 1 - \frac{${dado.n ** 2}}{${h * h}} = \frac{${otro.n ** 2}}{${h * h}}$`,
          ),
          num(
            R`Haz la raíz y pon el signo. ¿Cuánto vale $${nOtro}${espacio}$?`,
            [[`$${nOtro}${espacio}$`, otro.valor]],
            `Piensa si ${daSeno ? 'el coseno (horizontal)' : 'el seno (vertical)'} es positivo o negativo en el ${nombre} cuadrante.`,
            `En el ${nombre} cuadrante es ${otro.n < 0 ? 'negativo' : 'positivo'}: $${nOtro}${espacio} = ${otro.tex}$`,
          ),
          num(
            R`¿Y $\tan\alpha$?`,
            [[R`$\tan\alpha$`, tan.valor]],
            'Seno entre coseno. Los denominadores se van.',
            R`$\tan\alpha = \frac{${sen.n}/${h}}{${cos.n}/${h}} = ${tan.tex}$`,
          ),
        ],
      }
    }

    const base = elegir([30, 45, 60] as const)
    const cuadrante = elegir([2, 3, 4])
    const f = elegir(['sen', 'cos', 'tan'] as const)
    const angulo = { 2: 180 - base, 3: 180 + base, 4: 360 - base }[cuadrante]!
    const signo = f === 'sen' ? (cuadrante === 2 ? 1 : -1) : f === 'cos' ? (cuadrante === 4 ? 1 : -1) : cuadrante === 3 ? 1 : -1
    const { q, raiz } = NOTABLES[base][f]
    const r = { q: new Q(signo * q.n, q.d), raiz }
    const etiqueta = raiz === 1 ? 'Resultado' : R`$\square\cdot\sqrt{${raiz}}$ · número de delante`
    const F = `${FUNCION[f]}\\,${angulo}°`
    const resta = { 2: `180° - ${angulo}°`, 3: `${angulo}° - 180°`, 4: `360° - ${angulo}°` }[cuadrante]
    const otras = [30, 45, 60].filter((b) => b !== base && NOTABLES[b][f].raiz === raiz)
    return {
      enunciado: `Calcula el valor exacto de $${F}$` + (raiz === 1 ? '' : R` en la forma $\square\cdot\sqrt{${raiz}}$`),
      final: fin([[etiqueta, r.q.valor]]),
      errores: [
        err('El valor está bien, pero el signo no. Mira en qué cuadrante cae el ángulo.', -r.q.valor),
        ...otras.map((b) => err(`Has usado el ángulo de ${b}°, pero ${angulo}° se separa ${base}° del eje horizontal.`, signo * NOTABLES[b][f].q.valor)),
      ],
      pasos: [
        num(
          `¿Cuántos grados se separa ${angulo}° del eje horizontal?`,
          [['Grados', base]],
          `Está en el ${{ 2: 'segundo', 3: 'tercer', 4: 'cuarto' }[cuadrante]} cuadrante. Compara con ${cuadrante === 4 ? '360°' : '180°'}.`,
          `$${resta} = ${base}°$`,
        ),
        opc(
          `¿Qué signo tiene ${f === 'sen' ? 'el seno' : f === 'cos' ? 'el coseno' : 'la tangente'} ahí?`,
          signo > 0 ? ['Positivo', 'Negativo'] : ['Negativo', 'Positivo'],
          'El seno es la altura; el coseno, la posición horizontal; la tangente, seno entre coseno.',
          `En el ${{ 2: 'segundo', 3: 'tercer', 4: 'cuarto' }[cuadrante]} cuadrante es ${signo > 0 ? 'positivo' : 'negativo'}.`,
        ),
        num(
          'Escribe el resultado',
          [[etiqueta, r.q.valor]],
          `Recuerda $${FUNCION[f]}\\,${base}°$ y ponle el signo.`,
          `$${F} = ${signo < 0 ? '-' : ''}${FUNCION[f]}\\,${base}° = ${razonTex(r)}$`,
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      R`¿Puede haber un ángulo con $\text{sen}\,\alpha = \frac{5}{4}$?`,
      ['No, el seno nunca pasa de 1', 'Sí, en el primer cuadrante', 'Sí, si el ángulo es mayor de 360°'],
      'El seno es la altura de un punto en una circunferencia de radio 1.',
      'La altura de ese punto va de $-1$ a $1$. Además, ningún cateto es mayor que la hipotenusa.',
    ),
    concepto(
      '¿Cuántos radianes son 60°?',
      [R`$\frac{\pi}{3}$`, R`$\frac{\pi}{6}$`, R`$3\pi$`],
      R`180° son $\pi$ radianes.`,
      R`60° es la tercera parte de 180°, así que son $\frac{\pi}{3}$ radianes.`,
    ),
  ],
}
