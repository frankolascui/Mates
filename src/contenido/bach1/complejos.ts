import type { Leccion } from '../../tipos'
import { elegir, ent, noCero, repetir } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, lineas, par, parrafos, tarjeta } from './util'

/** a + bi bien escrito */
export const cTex = (a: number, b: number) => {
  const im = Math.abs(b) === 1 ? 'i' : `${Math.abs(b)}i`
  if (b === 0) return String(a)
  if (a === 0) return (b < 0 ? '-' : '') + im
  return `${a} ${b < 0 ? '-' : '+'} ${im}`
}

export const complejos: Leccion = {
  id: 'complejos',
  simbolo: 'i',
  titulo: 'Números complejos',
  resumen: 'Forma binómica y polar, y cómo operar con cada una.',
  habilidades: ['Multiplicar complejos', 'Dividir complejos', 'Módulo y argumento'],
  teoria: [
    tarjeta(
      'El número i',
      parrafos(
        R`Ningún número real cumple $x^2 = -1$, así que se inventa uno: $i$, con $i^2 = -1$.`,
        'Un **complejo** es $z = a + bi$: $a$ es la parte real y $b$ la imaginaria.',
        R`Gracias a él, todas las ecuaciones de segundo grado tienen solución: $\sqrt{-9} = 3i$.`,
        R`Las potencias de $i$ se repiten de 4 en 4: $i,\ -1,\ -i,\ 1,\ i\ldots$`,
      ),
      '¿Cuánto vale $i^6$?',
      ['$-1$', '$1$', '$-i$'],
      'De 4 en 4: 6 entre 4 da resto 2, así que $i^6 = i^2 = -1$.',
    ),
    tarjeta(
      'Sumar, multiplicar y dividir',
      parrafos(
        '**Sumar**: reales con reales, imaginarias con imaginarias.',
        '**Multiplicar**: como dos paréntesis normales, y al final cambia $i^2$ por $-1$.',
        R`**Dividir**: multiplica arriba y abajo por el **conjugado** del denominador (el mismo, con el signo de $i$ cambiado). Abajo queda un número real, porque $(c + di)(c - di) = c^2 + d^2$.`,
      ),
      '¿Cuánto es $(3 + 2i)(3 - 2i)$?',
      ['$13$', '$5$', '$9 - 4i$'],
      '$9 - 4i^2 = 9 + 4 = 13$. Es la suma de los cuadrados.',
    ),
    tarjeta(
      'En el plano: módulo y argumento',
      parrafos(
        '$z = a + bi$ es el punto $(a, b)$. También se puede decir cómo llegar a él con una distancia y un ángulo:',
        R`$$\text{módulo: } |z| = \sqrt{a^2 + b^2} \qquad \text{argumento: } \tan\alpha = \frac{b}{a}$$`,
        R`Se escribe $z = |z|_{\alpha}$. Cuidado con el argumento: la calculadora solo da ángulos del 1º y 4º cuadrante. **Dibuja el punto** antes de decidir.`,
      ),
      '¿En qué cuadrante está $z = -3 + i$?',
      ['Segundo', 'Cuarto', 'Tercero'],
      'Real negativa (izquierda) e imaginaria positiva (arriba).',
      'complejo',
    ),
    tarjeta(
      'Multiplicar en forma polar',
      parrafos(
        'En polar, multiplicar es facilísimo: **los módulos se multiplican y los argumentos se suman**.',
        R`$$r_\alpha\cdot s_\beta = (rs)_{\alpha + \beta} \qquad \frac{r_\alpha}{s_\beta} = \left(\frac{r}{s}\right)_{\alpha - \beta} \qquad (r_\alpha)^n = (r^n)_{n\alpha}$$`,
        'Es decir: multiplicar por un complejo es **girar y estirar**. Multiplicar por $i = 1_{90°}$ gira 90°.',
      ),
      R`¿Cuánto es $2_{30°}\cdot 3_{50°}$?`,
      [R`$6_{80°}$`, R`$5_{80°}$`, R`$6_{1500°}$`],
      'Módulos multiplicados, $2\\cdot 3 = 6$, y argumentos sumados, $30° + 50° = 80°$.',
    ),
  ],
  ejemplo: {
    enunciado: R`Calcula $\frac{7 + i}{2 - i}$`,
    pasos: [
      '**Conjugado** del denominador: $2 + i$. Multiplica arriba y abajo por él.',
      R`**Arriba**: $(7 + i)(2 + i) = 14 + 7i + 2i + i^2 = 13 + 9i$`,
      '**Abajo**: $(2 - i)(2 + i) = 4 + 1 = 5$',
      R`**Resultado**: $\frac{13 + 9i}{5} = \frac{13}{5} + \frac{9}{5}i$`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const a = noCero(-5, 5), b = noCero(-4, 4), c = noCero(-5, 5), d = noCero(-4, 4)
      const re = a * c - b * d, im = a * d + b * c
      return {
        enunciado: `Calcula: $(${cTex(a, b)})(${cTex(c, d)})$`,
        final: fin([['Parte real', re], ['Número que multiplica a $i$', im]]),
        errores: [
          err(R`$i^2 = -1$, no $1$: ese término cambia de signo.`, a * c + b * d, im),
          err('Has multiplicado solo real por real e imaginaria por imaginaria. Faltan los dos productos cruzados.', a * c, b * d),
          err('El resultado de la parte real está bien. En la imaginaria hay dos productos cruzados que se suman.', re, a * d - b * c),
        ],
        pasos: [
          num(
            'Multiplica todos por todos: $\\square + \\square\\,i + \\square\\,i^2$',
            [['Sin $i$', a * c], ['Con $i$', im], ['Con $i^2$', b * d]],
            'Primero por primero, los dos cruzados (se suman) y último por último.',
            `$${a * c} + ${par(a * d)}i + ${par(b * c)}i + ${par(b * d)}i^2 = ${a * c} + ${par(im)}i + ${par(b * d)}i^2$`,
          ),
          num(
            'Cambia $i^2$ por $-1$ y junta',
            [['Parte real', re], ['Número que multiplica a $i$', im]],
            'El término con $i^2$ pasa a la parte real con el signo cambiado.',
            `$${a * c} - ${par(b * d)} = ${re}$. Resultado: $${cTex(re, im)}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const { p, q, c, d } = repetir(
        () => ({ p: ent(-4, 4), q: ent(-4, 4), c: noCero(-4, 4), d: noCero(-3, 3) }),
        ({ p, q }) => p !== 0 && q !== 0,
      )
      // numerador = (p + qi)(c + di)
      const a = p * c - q * d, b = p * d + q * c, N = c * c + d * d
      return {
        enunciado: R`Calcula: $\frac{${cTex(a, b)}}{${cTex(c, d)}}$`,
        final: fin([['Parte real', p], ['Número que multiplica a $i$', q]]),
        errores: [
          err('Te falta dividir entre el denominador.', p * N, q * N),
          err('Has multiplicado por el denominador en vez de por su conjugado.', (a * c - b * d) / N, (a * d + b * c) / N),
          err('Has dividido por separado las partes. Un cociente de complejos no funciona así.', a / c, b / d),
        ],
        pasos: [
          opc(
            '¿Por qué multiplicas arriba y abajo?',
            [`$${cTex(c, -d)}$`, `$${cTex(c, d)}$`, `$${cTex(-c, d)}$`],
            'Por el conjugado: se cambia solo el signo de la parte imaginaria.',
            `Por el conjugado del denominador: $${cTex(c, -d)}$`,
          ),
          num(
            'Calcula el denominador nuevo',
            [['Denominador', N]],
            R`$(c + di)(c - di) = c^2 + d^2$`,
            `$(${cTex(c, d)})(${cTex(c, -d)}) = ${c * c} + ${d * d} = ${N}$`,
          ),
          num(
            `Calcula el numerador: $(${cTex(a, b)})(${cTex(c, -d)})$`,
            [['Parte real', p * N], ['Número que multiplica a $i$', q * N]],
            'Todos por todos, y $i^2 = -1$.',
            `$(${cTex(a, b)})(${cTex(c, -d)}) = ${cTex(p * N, q * N)}$`,
          ),
          num(
            `Divide las dos partes entre ${N}`,
            [['Parte real', p], ['Número que multiplica a $i$', q]],
            'Cada parte por separado.',
            R`$\frac{${cTex(p * N, q * N)}}{${N}} = ${cTex(p, q)}$`,
          ),
        ],
      }
    }

    const k = ent(1, 6), sx = elegir([1, -1]), sy = elegir([1, -1])
    const base = elegir([30, 60])
    const arg = sx > 0 ? (sy > 0 ? base : 360 - base) : sy > 0 ? 180 - base : 180 + base
    const cuadrante = sx > 0 ? (sy > 0 ? 'primer' : 'cuarto') : sy > 0 ? 'segundo' : 'tercer'
    const kk = k === 1 ? '' : String(k)
    const raiz = R`${kk}\sqrt{3}`
    const signoX = sx < 0 ? '-' : '', signoY = sy < 0 ? '-' : '+'
    // Con 30° la parte real lleva la raíz; con 60°, la imaginaria
    const z = base === 30 ? `${signoX}${raiz} ${signoY} ${kk}i` : `${signoX}${k} ${signoY} ${raiz}\\,i`
    const calculadora = sx > 0 ? arg : sy > 0 ? 360 - base : base
    return {
      enunciado: `Escribe en forma polar: $z = ${z}$`,
      final: fin([['Módulo', 2 * k], ['Argumento (de 0° a 360°)', arg]]),
      errores: [
        err('El módulo está bien, pero el argumento no cae en el cuadrante del punto. Dibújalo.', 2 * k, calculadora === arg ? 180 + base : calculadora),
        err(`El ángulo de referencia es ${base}°, no ${90 - base}°: la tangente es imaginaria entre real.`, 2 * k, sx > 0 ? (sy > 0 ? 90 - base : 270 + base) : sy > 0 ? 90 + base : 270 - base),
        err('Falta hacer la raíz cuadrada en el módulo.', 4 * k * k, arg),
      ],
      pasos: [
        num(
          'Calcula el módulo',
          [['Módulo', 2 * k]],
          R`$|z| = \sqrt{a^2 + b^2}$, y $(${raiz})^2 = ${3 * k * k}$.`,
          R`$|z| = \sqrt{${base === 30 ? `${3 * k * k} + ${k * k}` : `${k * k} + ${3 * k * k}`}} = \sqrt{${4 * k * k}} = ${2 * k}$`,
        ),
        opc(
          '¿En qué cuadrante está el punto?',
          [cuadrante[0].toUpperCase() + cuadrante.slice(1), ...['Primer', 'Segundo', 'Tercer', 'Cuarto'].filter((x) => x.toLowerCase() !== cuadrante)],
          'Mira los signos: la parte real es horizontal y la imaginaria, vertical.',
          `Real ${sx > 0 ? 'positiva' : 'negativa'} e imaginaria ${sy > 0 ? 'positiva' : 'negativa'}: ${cuadrante} cuadrante.`,
        ),
        num(
          'Calcula el argumento, de 0° a 360°',
          [['Argumento', arg]],
          R`Sin signos, $\tan = ${base === 30 ? R`\frac{1}{\sqrt{3}}` : R`\sqrt{3}`}$: el ángulo con el eje horizontal es de ${base}°. Colócalo en su cuadrante.`,
          lineas(
            `Ángulo con el eje: ${base}°. En el ${cuadrante} cuadrante: $${sx > 0 ? (sy > 0 ? `${base}°` : `360° - ${base}° = ${arg}°`) : sy > 0 ? `180° - ${base}° = ${arg}°` : `180° + ${base}° = ${arg}°`}$`,
            `$z = ${2 * k}_{${arg}°}$`,
          ),
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      '¿Qué soluciones tiene $x^2 + 4 = 0$ en los complejos?',
      ['$2i$ y $-2i$', 'Ninguna', '$2$ y $-2$'],
      R`$x = \pm\sqrt{-4}$`,
      R`$(2i)^2 = 4i^2 = -4$, y lo mismo con $-2i$.`,
    ),
    concepto(
      'Al multiplicar un complejo por $i$, ¿qué le pasa a su punto en el plano?',
      ['Gira 90° alrededor del origen', 'Se refleja en el eje horizontal', 'Se aleja 1 del origen'],
      'Prueba con $z = 1$: $1\\cdot i = i$.',
      '$1$ está a la derecha e $i$ arriba: ha girado 90°, sin cambiar de tamaño.',
    ),
  ],
}
