import type { Leccion } from '../../tipos'
import { ent, noCero, poli, evaluar, ruffini, multPoli, repetir } from '../../mates'
import { num, opc, xMenos, fin, err } from '../ayudas'

/** Dibuja la tabla de Ruffini en LaTeX */
function tablaRuffini(coefs: number[], a: number) {
  const { cociente, resto } = ruffini(coefs, a)
  const fila = [...cociente, resto]
  const medio = fila.slice(0, -1).map((v) => v * a)
  const col = coefs.length
  return (
    `$$\\begin{array}{c|${'r'.repeat(col)}}` +
    ` & ${coefs.join(' & ')} \\\\ ` +
    `${a} & & ${medio.join(' & ')} \\\\ \\hline` +
    ` & ${cociente.join(' & ')} & \\boxed{${resto}} \\end{array}$$`
  )
}

/** Valor numérico paso a paso: cada término por separado */
function terminos(coefs: number[], a: number) {
  const g = coefs.length - 1
  return coefs
    .map((c, i) => ({ c, e: g - i }))
    .filter((t) => t.c !== 0)
    .map(({ c, e }) => ({
      tex: e === 0 ? `${c}` : `${c}\\cdot(${a})${e > 1 ? `^{${e}}` : ''}`,
      valor: c * a ** e,
      etiqueta: e === 0 ? 'Término independiente' : `Término en $x${e > 1 ? `^{${e}}` : ''}$`,
    }))
}

export const polinomios: Leccion = {
  id: 'polinomios',
  simbolo: 'P(x)',
  titulo: 'Polinomios, Ruffini y factorización',
  resumen: 'Valor numérico, teorema del resto, Ruffini e identidades notables.',
  habilidades: ['Valor numérico', 'Dividir con Ruffini', 'Factorizar'],
  teoria: [
    {
      titulo: 'Valor numérico',
      texto:
        'Calcular $P(a)$ es sustituir la $x$ por el número $a$. Hazlo **término a término** y **siempre con paréntesis**, sobre todo si $a$ es negativo. Si $P(x) = x^2 - 3x + 1$:\n\n$$P(-2) = (-2)^2 - 3\\cdot(-2) + 1$$\n$$= 4 + 6 + 1 = 11$$',
      comprueba: {
        pregunta: 'Si $P(x) = -x^2$, ¿cuánto vale $P(-3)$?',
        opciones: ['$-9$', '$9$', '$6$'],
        porque: '$-(-3)^2 = -(9) = -9$. El cuadrado solo afecta al $-3$; el menos de delante se queda.',
      },
    },
    {
      titulo: 'Ruffini, paso a paso',
      texto:
        'Sirve para dividir un polinomio entre $(x - a)$. Ojo: si divides entre $(x + 2)$, entonces $a = -2$.\n\n1. Escribe los coeficientes en fila. **Si falta algún grado, pon un 0**.\n2. Pon $a$ a la izquierda.\n3. **Baja** el primer coeficiente.\n4. **Multiplica** por $a$, escríbelo debajo del siguiente y **suma**.\n5. Repite hasta el final.\n\nEl último número es el **resto**. Los demás son los coeficientes del **cociente**, que tiene un grado menos.',
      comprueba: {
        pregunta: 'Para dividir $x^3 - 4x + 1$ entre $(x + 2)$, ¿qué escribes?',
        opciones: ['Coeficientes $1, 0, -4, 1$ y a la izquierda $-2$', 'Coeficientes $1, -4, 1$ y a la izquierda $-2$', 'Coeficientes $1, 0, -4, 1$ y a la izquierda $2$'],
        porque: 'Falta el término en $x^2$, así que va un 0. Y $x + 2 = x - (-2)$, por eso se pone $-2$.',
      },
    },
    {
      titulo: 'Teorema del resto y raíces',
      texto:
        'El resto de dividir $P(x)$ entre $(x - a)$ es exactamente $P(a)$.\n\nSi $P(a) = 0$, decimos que $a$ es una **raíz** y $(x - a)$ es un **factor**: $P(x) = (x - a)\\cdot\\text{cociente}$.\n\nLas raíces enteras solo pueden ser **divisores del término independiente**. Así sabes qué números probar.',
      comprueba: {
        pregunta: 'Si $P(4) = 0$, ¿qué sabes seguro?',
        opciones: ['$(x - 4)$ es un factor de $P(x)$', '$(x + 4)$ es un factor de $P(x)$', '$P(x)$ vale siempre 0'],
        porque: 'Si $P(a) = 0$, el resto de dividir entre $(x - a)$ es 0, así que $(x - a)$ es un factor.',
      },
    },
    {
      titulo: 'Receta para factorizar',
      texto:
        '1. ¿Se puede sacar **factor común**? Hazlo primero.\n2. Busca una raíz entre los divisores del término independiente.\n3. Divide por **Ruffini** para bajar un grado.\n4. Cuando quede de **grado 2**, usa la fórmula de la ecuación de 2º grado.\n5. Escribe el resultado como producto de factores $(x - \\text{raíz})$.',
      comprueba: {
        pregunta: '¿Cuál es el primer paso para factorizar $x^3 - 5x^2 + 6x$?',
        opciones: ['Sacar factor común $x$', 'Hacer Ruffini con $a = 1$', 'Usar la fórmula de segundo grado'],
        porque: 'Todos los términos tienen $x$: $x(x^2 - 5x + 6)$. Después queda una de grado 2.',
      },
    },
    {
      titulo: 'Identidades notables',
      texto:
        '$$(a+b)^2 = a^2 + 2ab + b^2$$\n$$(a-b)^2 = a^2 - 2ab + b^2$$\n$$(a+b)(a-b) = a^2 - b^2$$\n\nError típico: $(a+b)^2 \\neq a^2 + b^2$. Falta el doble producto $2ab$.',
      comprueba: {
        pregunta: '¿A qué es igual $(x - 5)^2$?',
        opciones: ['$x^2 - 10x + 25$', '$x^2 - 25$', '$x^2 + 25$'],
        porque: 'El doble producto es $2\\cdot x\\cdot 5 = 10x$, con signo menos. El último término, $5^2$, siempre es positivo.',
      },
    },
  ],
  ejemplo: {
    enunciado: 'Factoriza $P(x) = x^3 - 2x^2 - 5x + 6$',
    pasos: [
      '**Candidatos**: divisores de 6, que son $\\pm1, \\pm2, \\pm3, \\pm6$.',
      '**Probar**: $P(1) = 1 - 2 - 5 + 6 = 0$. Entonces $x = 1$ es raíz.',
      '**Ruffini** con $a = 1$:' + tablaRuffini([1, -2, -5, 6], 1) + 'Cociente: $x^2 - x - 6$',
      '**Grado 2**: $x^2 - x - 6 = 0 \\Rightarrow x = \\frac{1 \\pm \\sqrt{1 + 24}}{2} = \\frac{1 \\pm 5}{2}$, así que $x = 3$ y $x = -2$.',
      '**Resultado**: $P(x) = (x - 1)(x - 3)(x + 2)$',
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const coefs = repetir(
        () => {
          const c = [noCero(-4, 4), ent(-6, 6), ent(-6, 6)]
          if (Math.random() < 0.5) c.unshift(noCero(-2, 2))
          return c
        },
        (c) => c.filter((x) => x !== 0).length >= 3,
      )
      const a = noCero(-3, 3)
      const ts = terminos(coefs, a)
      const total = evaluar(coefs, a)
      return {
        enunciado: `Si $P(x) = ${poli(coefs)}$, calcula $P(${a})$`,
        final: fin([[`$P(${a})$`, total]]),
        errores: [
          err(`Has calculado $P(${-a})$: el número que se sustituye es ${a}, con su signo.`, evaluar(coefs, -a)),
          ...(a < 0
            ? [err(`Fallo de signo en las potencias: $(${a})^2 = ${a * a}$ es positivo. Sustituye siempre con paréntesis.`, coefs.reduce((t, c, i) => t + c * -(Math.abs(a) ** (coefs.length - 1 - i)) * (i === coefs.length - 1 ? -1 : 1), 0))]
            : []),
        ],
        pasos: [
          num(
            `Sustituye $x = ${a}$ y calcula **cada término** por separado.`,
            ts.map((t) => [t.etiqueta, t.valor] as [string, number]),
            `Pon el ${a} entre paréntesis: $(${a})$. Primero la potencia, luego multiplica por el coeficiente. Cuidado con los signos.`,
            ts.map((t) => `$${t.tex} = ${t.valor}$`).join('\n'),
          ),
          num(
            `Suma los resultados. ¿Cuánto vale $P(${a})$?`,
            [['Valor', total]],
            'Suma todos los términos que acabas de calcular, con su signo.',
            `$P(${a}) = ${ts.map((t) => (t.valor < 0 ? `(${t.valor})` : t.valor)).join(' + ')} = ${total}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const { coefs, a } = repetir(
        () => ({ coefs: [noCero(-3, 3), ent(-6, 6), ent(-6, 6), ent(-9, 9)], a: noCero(-3, 3) }),
        ({ coefs, a }) => ruffini(coefs, a).cociente.every((v) => Math.abs(v) <= 20) && Math.abs(ruffini(coefs, a).resto) <= 40,
      )
      const { cociente, resto } = ruffini(coefs, a)
      return {
        enunciado: `Divide por Ruffini: $(${poli(coefs)}) : (${xMenos(a)})$`,
        final: fin([['Cociente: $x^2$', cociente[0]], ['Cociente: $x$', cociente[1]], ['Cociente: número', cociente[2]], ['Resto', resto]]),
        errores: [
          err(`Has puesto ${-a} a la izquierda en Ruffini. Al dividir entre $${xMenos(a)}$ se pone ${a}.`, ...ruffini(coefs, -a).cociente, ruffini(coefs, -a).resto),
        ],
        pasos: [
          opc(
            `¿Qué número pones a la izquierda de la tabla de Ruffini?`,
            [`$${a}$`, `$${-a}$`, 'Da igual el signo'],
            `Si divides entre $(x - a)$, el número es $a$. Fíjate en el signo: $${xMenos(a)} = x - (${a})$.`,
            `Divides entre $${xMenos(a)} = x - (${a})$, así que $a = ${a}$.`,
          ),
          num(
            `Haz la tabla. El cociente es $\\square x^2 + \\square x + \\square$: escribe sus coeficientes.`,
            [['$x^2$', cociente[0]], ['$x$', cociente[1]], ['Número', cociente[2]]],
            `Baja el ${coefs[0]}. Multiplícalo por ${a} y súmalo al ${coefs[1]}. Repite con lo que salga.`,
            tablaRuffini(coefs, a) + `Cociente: $${poli(cociente)}$`,
          ),
          num(
            '¿Cuál es el resto?',
            [['Resto', resto]],
            'Es el último número de la fila de abajo. También puedes comprobarlo con el teorema del resto.',
            `Resto $= ${resto}$. Comprobación con el teorema del resto: $P(${a}) = ${resto}$`,
          ),
        ],
      }
    }

    // Factorizar un polinomio de grado 3 con raíces enteras pequeñas
    const raices = repetir(
      () => [noCero(-3, 3), ent(-4, 4), ent(-4, 4)],
      ([r1, r2, r3]) => r2 !== r3 && r1 !== r2 && r1 !== r3 && r2 !== 0 && r3 !== 0,
    )
    const [r1, r2, r3] = raices
    const coefs = raices.reduce((p, r) => multPoli(p, [1, -r]), [1])
    const { cociente } = ruffini(coefs, r1)
    return {
      enunciado: `Factoriza $P(x) = ${poli(coefs)}$`,
      final: fin([['Raíz 1', r1], ['Raíz 2', r2], ['Raíz 3', r3]], true),
      errores: [err('Los números son correctos, pero con el signo cambiado: el factor $(x - 2)$ corresponde a la raíz $2$, y $(x + 2)$ a la raíz $-2$.', -r1, -r2, -r3)],
      pasos: [
        num(
          `Comprueba si $x = ${r1}$ es raíz: ¿cuánto vale $P(${r1})$?`,
          [[`$P(${r1})$`, 0]],
          `Sustituye $x$ por $(${r1})$. Si da 0, es raíz.`,
          `$P(${r1}) = 0$, así que $x = ${r1}$ es raíz y $(${xMenos(r1)})$ es un factor.`,
        ),
        num(
          `Divide por Ruffini entre $(${xMenos(r1)})$. El cociente es $\\square x^2 + \\square x + \\square$.`,
          [['$x^2$', cociente[0]], ['$x$', cociente[1]], ['Número', cociente[2]]],
          `Coeficientes: ${coefs.join(', ')}. Número de la izquierda: ${r1}.`,
          tablaRuffini(coefs, r1) + `$P(x) = (${xMenos(r1)})(${poli(cociente)})$`,
        ),
        num(
          `Resuelve $${poli(cociente)} = 0$. ¿Cuáles son sus dos raíces?`,
          [['$x_1$', r2], ['$x_2$', r3]],
          'Usa la fórmula: $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$',
          `$x = \\frac{${-cociente[1]} \\pm \\sqrt{${cociente[1] ** 2 - 4 * cociente[2]}}}{2} \\Rightarrow x = ${r2},\\ x = ${r3}$\n**Factorización**: $P(x) = (${xMenos(r1)})(${xMenos(r2)})(${xMenos(r3)})$`,
          true,
        ),
      ],
    }
  },
  conceptos: [
    {
      enunciado: '¿A qué es igual $(x + 3)^2$?',
      pasos: [opc('Elige', ['$x^2 + 6x + 9$', '$x^2 + 9$', '$x^2 + 3x + 9$'], 'Cuadrado de una suma: el primero al cuadrado, más el doble del primero por el segundo, más el segundo al cuadrado.', '$(x+3)^2 = x^2 + 2\\cdot x\\cdot 3 + 3^2 = x^2 + 6x + 9$')],
    },
    {
      enunciado: '¿A qué es igual $x^2 - 25$?',
      pasos: [opc('Elige', ['$(x+5)(x-5)$', '$(x-5)^2$', '$(x-25)(x+1)$'], 'Es una diferencia de cuadrados: $a^2 - b^2$.', '$x^2 - 25 = x^2 - 5^2 = (x+5)(x-5)$')],
    },
    {
      enunciado: 'Para dividir $x^3 + 1$ por Ruffini, ¿qué coeficientes escribes?',
      pasos: [opc('Elige', ['$1,\\ 0,\\ 0,\\ 1$', '$1,\\ 1$', '$1,\\ 3,\\ 1$'], 'Faltan los grados 2 y 1.', 'Hay que poner un 0 por cada grado que falte: $x^3 + 0x^2 + 0x + 1$.')],
    },
  ],
}
