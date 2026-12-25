import type { Leccion } from '../../tipos'
import { Q, elegir, ent, repetir } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, dec, lineas, parrafos, tarjeta } from './util'

/** P(Z ≤ z) con 4 decimales, como en la tabla */
export const TABLA: Record<string, number> = { 0.5: 0.6915, 1: 0.8413, 1.5: 0.9332, 2: 0.9772 }
const combinatorio = (n: number, k: number): number => (k === 0 ? 1 : (combinatorio(n, k - 1) * (n - k + 1)) / k)
const r4 = (x: number) => Math.round(x * 1e4) / 1e4

export const distribuciones: Leccion = {
  id: 'distribuciones',
  simbolo: R`\mu,\sigma`,
  titulo: 'Estadística, binomial y normal',
  resumen: 'Media, desviación típica y las dos distribuciones más importantes.',
  habilidades: ['Media y desviación típica', 'Distribución binomial', 'Distribución normal'],
  teoria: [
    tarjeta(
      'Media y desviación típica',
      parrafos(
        R`La **media** $\overline{x}$ es el valor central. La **desviación típica** $\sigma$ dice cuánto se alejan los datos de ella.`,
        R`$$\overline{x} = \frac{\sum x_i}{n} \qquad \sigma = \sqrt{\frac{\sum x_i^2}{n} - \overline{x}^2}$$`,
        'Se lee: **media de los cuadrados menos cuadrado de la media**, y raíz.',
        'Los datos 5, 5, 5 y los datos 0, 5, 10 tienen la misma media, pero los segundos están mucho más dispersos.',
      ),
      'Todos los datos de una lista valen 7. ¿Cuánto vale su desviación típica?',
      ['$0$', '$7$', '$1$'],
      'Ninguno se aleja de la media, así que no hay dispersión.',
    ),
    tarjeta(
      'Binomial: contar éxitos',
      parrafos(
        'Repites $n$ veces lo mismo, de forma independiente, y cada vez hay éxito con probabilidad $p$. Entonces $X$, el número de éxitos, es $B(n, p)$:',
        R`$$P(X = k) = \binom{n}{k}\,p^k\,(1 - p)^{n-k}$$`,
        R`$\binom{n}{k}$ cuenta en qué posiciones pueden caer los éxitos: $\binom{4}{2} = \frac{4\cdot 3}{2\cdot 1} = 6$.`,
        R`Media: $\mu = np$. Desviación: $\sigma = \sqrt{np(1 - p)}$.`,
      ),
      'Lanzas un dado 12 veces. ¿Cuántos seises esperas de media?',
      ['$2$', '$6$', '$1$'],
      R`$\mu = np = 12\cdot\frac{1}{6} = 2$.`,
    ),
    tarjeta(
      'Normal: la campana',
      parrafos(
        R`Muchas medidas (alturas, notas, errores) siguen una campana $N(\mu, \sigma)$: la probabilidad es el **área** bajo la curva.`,
        R`Para usar la tabla se **tipifica**: $Z = \frac{X - \mu}{\sigma}$. Dice a cuántas desviaciones estás de la media.`,
        R`La tabla da $P(Z \leq z)$, el área a la izquierda. Lo demás, por simetría:`,
        lineas(
          R`- $P(Z \geq z) = 1 - P(Z \leq z)$`,
          R`- $P(Z \leq -z) = 1 - P(Z \leq z)$`,
          R`- $P(a \leq Z \leq b) = P(Z \leq b) - P(Z \leq a)$`,
        ),
      ),
      R`En una $N(170, 10)$, ¿a qué $z$ corresponde $x = 185$?`,
      ['$1{,}5$', '$15$', '$0{,}15$'],
      R`$\frac{185 - 170}{10} = 1{,}5$ desviaciones por encima de la media.`,
      'normal',
    ),
  ],
  ejemplo: {
    enunciado: R`Las notas de un examen siguen una $N(6, 2)$. ¿Qué probabilidad hay de sacar entre 5 y 8? (Tabla: $P(Z \leq 0{,}5) = 0{,}6915$, $P(Z \leq 1) = 0{,}8413$)`,
    pasos: [
      R`**Tipificar**: $\frac{5 - 6}{2} = -0{,}5$ y $\frac{8 - 6}{2} = 1$`,
      R`**Restar áreas**: $P(-0{,}5 \leq Z \leq 1) = P(Z \leq 1) - P(Z \leq -0{,}5)$`,
      R`**El negativo, por simetría**: $P(Z \leq -0{,}5) = 1 - 0{,}6915 = 0{,}3085$`,
      R`**Resultado**: $0{,}8413 - 0{,}3085 = 0{,}5328$, algo más de la mitad.`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const xs = repetir(
        () => Array.from({ length: elegir([4, 5]) }, () => ent(1, 12)),
        (xs) => {
          const n = xs.length, m = xs.reduce((a, b) => a + b) / n
          const s = Math.sqrt(xs.reduce((a, b) => a + b * b, 0) / n - m * m)
          return Number.isInteger(m) && s > 0 && Math.abs(s - Math.round(s)) < 1e-9
        },
        20000,
      )
      const n = xs.length, suma = xs.reduce((a, b) => a + b), m = suma / n
      const s2 = xs.reduce((a, b) => a + b * b, 0), v = Math.round(s2 / n - m * m), s = Math.round(Math.sqrt(v))
      return {
        enunciado: `Calcula la media y la desviación típica de estos datos: ${xs.join(', ')}`,
        final: fin([['Media', m], ['Desviación típica', s]]),
        errores: [
          err('Esa es la varianza. Falta la raíz cuadrada.', m, v),
          err('Falta restar el cuadrado de la media.', m, Math.sqrt(s2 / n)),
          err('Has dado la suma: falta dividir entre el número de datos.', suma, s),
        ].filter((e) => Math.abs(e.valores[0] - m) > 1e-6 || Math.abs(e.valores[1] - s) > 1e-6),
        pasos: [
          num('Calcula la media', [['Media', m]], `Suma los datos y divide entre ${n}.`, R`$\overline{x} = \frac{${xs.join(' + ')}}{${n}} = \frac{${suma}}{${n}} = ${m}$`),
          num(
            'Calcula la suma de los cuadrados',
            [[R`$\sum x_i^2$`, s2]],
            'Eleva cada dato al cuadrado y suma.',
            `$${xs.map((x) => x * x).join(' + ')} = ${s2}$`,
          ),
          num(
            'Calcula la varianza: media de los cuadrados menos cuadrado de la media',
            [['Varianza', v]],
            R`$\frac{${s2}}{${n}} - ${m}^2$`,
            R`$\frac{${s2}}{${n}} - ${m}^2 = ${dec(s2 / n, 2)} - ${m * m} = ${v}$`,
          ),
          num('Y la desviación típica', [['Desviación típica', s]], 'La raíz de la varianza.', R`$\sigma = \sqrt{${v}} = ${s}$`),
        ],
      }
    }

    if (nivel === 2) {
      const n = ent(3, 5), k = ent(1, n - 1)
      const [pn, pd, texto] = elegir([
        [1, 2, 'Se lanza una moneda|cara'],
        [1, 3, 'Se lanza un dado|un 1 o un 2'],
        [2, 3, 'Se lanza un dado|más de un 2'],
        [1, 4, 'Se contesta al azar un test con 4 opciones por pregunta|la respuesta correcta'],
      ] as [number, number, string][])
      const [accion, exito] = texto.split('|')
      const C = combinatorio(n, k)
      const p = new Q(pn, pd), q = new Q(pd - pn, pd)
      const arriba = C * pn ** k * (pd - pn) ** (n - k), abajo = pd ** n
      const r = new Q(arriba, abajo)
      const test = pd === 4
      return {
        enunciado: test
          ? `Un test tiene ${n} preguntas con 4 opciones cada una. Si contestas todo al azar, ¿qué probabilidad hay de acertar exactamente ${k}? Escríbela como fracción`
          : `${accion} ${n} veces. ¿Qué probabilidad hay de que salga ${exito} exactamente ${k} ${k === 1 ? 'vez' : 'veces'}? Escríbela como fracción`,
        final: fin([['Probabilidad', r.valor]]),
        errores: [
          err('Falta el número combinatorio: los éxitos pueden caer en distintas posiciones.', arriba / C / abajo),
          err('Faltan los fracasos: las demás veces tiene que **no** ocurrir.', (C * pn ** k) / pd ** k),
          err('Has intercambiado la probabilidad de éxito y la de fracaso.', (C * (pd - pn) ** k * pn ** (n - k)) / abajo),
        ].filter((e) => Math.abs(e.valores[0] - r.valor) > 1e-6),
        pasos: [
          num(
            'Es una binomial. ¿Cuáles son $n$ y $p$?',
            [['n', n], ['p', p.valor]],
            'Número de repeticiones y probabilidad de éxito en cada una.',
            `$n = ${n}$, $p = ${p.tex}$. La de fracaso es $1 - p = ${q.tex}$.`,
          ),
          num(
            R`Calcula $\binom{${n}}{${k}}$`,
            [['Maneras', C]],
            `¿De cuántas formas se colocan ${k} ${k === 1 ? 'éxito' : 'éxitos'} en ${n} intentos?`,
            R`$\binom{${n}}{${k}} = ${C}$`,
          ),
          num(
            'Calcula la probabilidad (como fracción)',
            [['Probabilidad', r.valor]],
            R`$\binom{n}{k}\,p^k\,(1 - p)^{n-k}$`,
            R`$${C}\cdot\left(${p.tex}\right)^{${k}}\cdot\left(${q.tex}\right)^{${n - k}} = \frac{${arriba}}{${abajo}}${r.d === abajo ? '' : ` = ${r.tex}`}$`,
          ),
        ],
      }
    }

    const [mu, sigma, texto] = elegir([
      [170, 10, 'La altura en cm de un grupo'],
      [500, 20, 'El peso en gramos de unas bolsas'],
      [100, 16, 'La puntuación en una prueba'],
      [60, 8, 'El tiempo en minutos de un examen'],
      [30, 4, 'La duración en horas de una batería'],
    ] as [number, number, string][])
    const zs = [0.5, 1, 1.5, 2]
    const tipo = elegir(['mayor', 'menorNeg', 'entre'] as const)
    const fi = (z: number) => (z > 0 ? TABLA[z] : r4(1 - TABLA[-z]))
    const intro = `${texto} sigue una $N(${mu}, ${sigma})$.`
    if (tipo === 'entre') {
      const [za, zb] = repetir(() => [elegir([...zs, ...zs.map((z) => -z)]), elegir(zs)], ([a, b]) => a < b)
      const a = mu + za * sigma, b = mu + zb * sigma, r = r4(fi(zb) - fi(za))
      const datos = [...new Set([Math.abs(za), zb])].map((z) => R`$P(Z \leq ${dec(z)}) = ${dec(TABLA[z])}$`).join(' y ')
      return {
        enunciado: `${intro} Calcula $P(${a} \\leq X \\leq ${b})$, sabiendo que ${datos}`,
        final: fin([['Probabilidad', r, 'decimal']]),
        errores: [
          err('En un intervalo se restan las áreas, no se suman.', r4(fi(zb) + fi(za))),
          ...(za < 0 ? [err(R`El valor de abajo es negativo: $P(Z \leq -z) = 1 - P(Z \leq z)$.`, r4(fi(zb) - TABLA[-za]))] : []),
          err('Ese es solo el área hasta el valor de arriba. Falta restar la de abajo.', fi(zb)),
        ].filter((e) => Math.abs(e.valores[0] - r) > 1e-6),
        pasos: [
          num(
            'Tipifica los dos valores',
            [[`$z$ de ${a}`, za], [`$z$ de ${b}`, zb]],
            R`$z = \frac{x - \mu}{\sigma}$`,
            lineas(R`$\frac{${a} - ${mu}}{${sigma}} = ${dec(za)}$`, R`$\frac{${b} - ${mu}}{${sigma}} = ${dec(zb)}$`),
          ),
          num(
            '¿Qué área queda a la izquierda de cada uno?',
            [[R`$P(Z \leq ${dec(za)})$`, fi(za)], [R`$P(Z \leq ${dec(zb)})$`, fi(zb)]],
            za < 0 ? R`Para el negativo: $P(Z \leq -z) = 1 - P(Z \leq z)$` : 'Las dos están en el enunciado.',
            lineas(za < 0 ? R`$P(Z \leq ${dec(za)}) = 1 - ${dec(TABLA[-za])} = ${dec(fi(za))}$` : R`$P(Z \leq ${dec(za)}) = ${dec(fi(za))}$`, R`$P(Z \leq ${dec(zb)}) = ${dec(fi(zb))}$`),
          ),
          num('Resta las áreas', [['Probabilidad', r]], 'La grande menos la pequeña.', `$${dec(fi(zb))} - ${dec(fi(za))} = ${dec(r)}$`),
        ],
      }
    }
    const z = elegir(zs), mayor = tipo === 'mayor'
    const x = mu + (mayor ? z : -z) * sigma, r = r4(1 - TABLA[z])
    return {
      enunciado: `${intro} Calcula $P(X ${mayor ? R`\geq` : R`\leq`} ${x})$, sabiendo que $P(Z \\leq ${dec(z)}) = ${dec(TABLA[z])}$`,
      final: fin([['Probabilidad', r, 'decimal']]),
      errores: [
        err(mayor ? 'La tabla da el área de la izquierda, y aquí piden la de la derecha: resta a 1.' : 'El valor está por debajo de la media: la probabilidad tiene que ser menor que 0,5.', TABLA[z]),
        err('Ese es el valor de $z$. Falta buscar su área.', mayor ? z : -z),
      ],
      pasos: [
        num('Tipifica', [['z', mayor ? z : -z]], R`$z = \frac{x - \mu}{\sigma}$`, R`$z = \frac{${x} - ${mu}}{${sigma}} = ${dec(mayor ? z : -z)}$`),
        opc(
          '¿Cómo se obtiene con el dato que tienes?',
          [R`$1 - P(Z \leq ${dec(z)})$`, R`$P(Z \leq ${dec(z)})$`, R`$P(Z \leq ${dec(z)}) - 0{,}5$`],
          'Dibuja la campana y pinta la zona. ¿Es la grande o la pequeña?',
          mayor ? 'A la derecha queda lo que falta hasta 1.' : R`Por simetría, el área a la izquierda de $-${dec(z)}$ es la que hay a la derecha de $${dec(z)}$.`,
        ),
        num('Calcula', [['Probabilidad', r]], 'Resta a 1.', `$1 - ${dec(TABLA[z])} = ${dec(r)}$`),
      ],
    }
  },
  conceptos: [
    concepto(
      'En una normal, ¿qué porcentaje aproximado queda a menos de una desviación típica de la media?',
      ['68 %', '50 %', '95 %'],
      R`$P(-1 \leq Z \leq 1)$, con $P(Z \leq 1) = 0{,}8413$.`,
      R`$0{,}8413 - 0{,}1587 = 0{,}6826$. A menos de dos desviaciones ya es el 95 %.`,
    ),
    concepto(
      'El coeficiente de correlación entre dos variables es $r = -0{,}95$. ¿Qué significa?',
      ['Relación fuerte: cuando una sube, la otra baja', 'Relación muy débil', 'Una causa que la otra baje'],
      'El signo dice la dirección; el tamaño, la fuerza.',
      '$r$ va de $-1$ a $1$. Cerca de los extremos, los puntos casi forman una recta. Pero correlación no implica causa.',
    ),
  ],
}
