import type { Leccion } from '../../tipos'
import { Q, ent, noCero, elegir, repetir } from '../../mates'
import { num, opc, fin, err } from '../ayudas'

/** Exponente entre paréntesis si es negativo, para que las cuentas se lean bien */
const par = (n: number) => (n < 0 ? `(${n})` : String(n))

export const potencias: Leccion = {
  id: 'potencias',
  simbolo: 'a^n',
  titulo: 'Potencias y sus propiedades',
  resumen: 'Exponentes negativos, producto y cociente de potencias, potencia de potencia.',
  habilidades: ['Producto y cociente', 'Exponente negativo', 'Cambiar a la misma base'],
  teoria: [
    {
      titulo: 'Por qué funcionan las propiedades',
      texto:
        'Una potencia es una multiplicación repetida: $2^3 = 2\\cdot 2\\cdot 2$. Por eso:\n\n$$2^3\\cdot 2^2 = (2\\cdot 2\\cdot 2)\\cdot(2\\cdot 2) = 2^5$$\n\nSe han **sumado** los exponentes. No hay que memorizar sin más: si dudas, escríbelo en forma de multiplicación y lo verás.',
      comprueba: {
        pregunta: '¿Qué es $5^4$?',
        opciones: ['$5\\cdot 5\\cdot 5\\cdot 5$', '$5\\cdot 4$', '$4\\cdot 4\\cdot 4\\cdot 4\\cdot 4$'],
        porque: 'El exponente dice cuántas veces se multiplica la base por sí misma.',
      },
    },
    {
      titulo: 'Las propiedades (misma base)',
      texto:
        '$$a^m\\cdot a^n = a^{m+n} \\qquad \\frac{a^m}{a^n} = a^{m-n} \\qquad (a^m)^n = a^{m\\cdot n}$$\n\n- Multiplicar → **sumar** exponentes.\n- Dividir → **restar** exponentes (el de arriba menos el de abajo).\n- Potencia de potencia → **multiplicar** exponentes.\n- $a^0 = 1$ y $a^1 = a$.\n\nSolo funcionan con la **misma base**. Si las bases son distintas pero "parientes" (4, 8, 16 son potencias de 2), primero escríbelas con la misma base.',
      comprueba: {
        pregunta: '¿A qué es igual $(3^2)^4$?',
        opciones: ['$3^8$', '$3^6$', '$9^8$'],
        porque: 'Potencia de potencia: los exponentes se multiplican, $2\\cdot 4 = 8$. Se suman solo cuando multiplicas dos potencias.',
      },
    },
    {
      titulo: 'Exponente negativo',
      texto:
        'Un exponente negativo **no hace negativo el número**: significa dar la vuelta.\n\n$$a^{-n} = \\frac{1}{a^n} \\qquad \\left(\\frac{a}{b}\\right)^{-n} = \\left(\\frac{b}{a}\\right)^{n}$$\n\nEjemplo: $\\left(\\frac{2}{3}\\right)^{-2} = \\left(\\frac{3}{2}\\right)^2 = \\frac{9}{4}$',
      comprueba: {
        pregunta: '¿Cuánto vale $5^{-2}$?',
        opciones: ['$\\frac{1}{25}$', '$-25$', '$-10$'],
        porque: 'El menos del exponente da la vuelta a la base: $\\frac{1}{5^2} = \\frac{1}{25}$. El resultado es positivo.',
      },
    },
    {
      titulo: 'Cuidado con los signos',
      texto:
        '$(-2)^2 = 4$ pero $-2^2 = -4$: sin paréntesis, el exponente solo afecta al 2, no al signo.\n\nBase negativa con exponente **par** → positivo. Con exponente **impar** → negativo: $(-2)^3 = -8$.',
      comprueba: {
        pregunta: '¿Cuánto vale $(-1)^7$?',
        opciones: ['$-1$', '$1$', '$-7$'],
        porque: 'Base negativa y exponente impar: el resultado es negativo.',
      },
    },
  ],
  ejemplo: {
    enunciado: 'Calcula $\\frac{4^3\\cdot 8^{-1}}{2^5}$',
    pasos: [
      '**Misma base**: 4 y 8 son potencias de 2. $4 = 2^2$ y $8 = 2^3$.',
      '**Potencia de potencia**: $4^3 = (2^2)^3 = 2^{6}$ y $8^{-1} = (2^3)^{-1} = 2^{-3}$',
      '**Producto** (sumar): $2^6\\cdot 2^{-3} = 2^{6+(-3)} = 2^3$',
      '**Cociente** (restar): $\\frac{2^3}{2^5} = 2^{3-5} = 2^{-2}$',
      '**Valor**: $2^{-2} = \\frac{1}{2^2} = \\frac{1}{4}$',
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const b = ent(2, 7), m = ent(-3, 5), n = noCero(-3, 5), p = noCero(-3, 5)
      return {
        enunciado: `Escribe como una sola potencia de base ${b}: $${b}^{${m}}\\cdot ${b}^{${n}} : ${b}^{${p}}$`,
        final: fin([[`Exponente de ${b}`, m + n - p]]),
        errores: [
          err('Al dividir potencias de la misma base los exponentes se restan, y tú los has sumado.', m + n + p),
          err('Al multiplicar potencias de la misma base los exponentes se suman, no se multiplican.', m * n - p),
        ],
        pasos: [
          num(
            `Primero el producto: $${b}^{${m}}\\cdot ${b}^{${n}} = ${b}^{\\square}$. ¿Qué exponente queda?`,
            [['Exponente', m + n]],
            'Al multiplicar potencias de la misma base, los exponentes se **suman**.',
            `$${b}^{${m}}\\cdot ${b}^{${n}} = ${b}^{${m} + ${par(n)}} = ${b}^{${m + n}}$`,
          ),
          num(
            `Ahora divide entre $${b}^{${p}}$. ¿Qué exponente queda al final?`,
            [['Exponente', m + n - p]],
            'Al dividir, los exponentes se **restan**: el de arriba menos el de abajo. Cuidado si el que restas es negativo.',
            `$${b}^{${m + n}} : ${b}^{${p}} = ${b}^{${m + n} - ${par(p)}} = ${b}^{${m + n - p}}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const base = repetir(
        () => new Q(ent(1, 5), ent(2, 5)),
        (q) => q.d !== 1 && q.n !== q.d,
      )
      const n = ent(1, 3)
      const inv = new Q(base.d, base.n)
      const r = new Q(inv.n ** n, inv.d ** n)
      // Si la inversa es un número entero, no hace falta paréntesis
      const invP = inv.d === 1 ? `${inv.n}^{${n}}` : `\\left(${inv.tex}\\right)^{${n}}`
      return {
        enunciado: `Calcula $\\left(${base.tex}\\right)^{-${n}}$`,
        final: fin([['Resultado', r.valor]]),
        errores: [
          err('Has ignorado el signo menos del exponente: significa dar la vuelta a la base.', base.valor ** n),
          ...[base, inv].map((q) =>
            err('Un exponente negativo no hace negativo el resultado: significa dar la vuelta a la base.', -(q.valor ** n)),
          ),
          ...[inv.valor, base.valor, -base.valor].map((q) =>
            err('Has multiplicado por el exponente. Una potencia es multiplicar la base por sí misma.', q * n),
          ),
        ],
        pasos: [
          opc(
            `¿A qué es igual $\\left(${base.tex}\\right)^{-${n}}$?`,
            [`$${invP}$`, `$-\\left(${base.tex}\\right)^{${n}}$`, `$\\left(-${base.tex}\\right)^{${n}}$`],
            'Un exponente negativo NO hace negativo el número: le da la vuelta.',
            `Exponente negativo = dar la vuelta a la base y cambiar el signo del exponente:\n$\\left(${base.tex}\\right)^{-${n}} = ${invP}$`,
          ),
          num(
            `Calcula $${invP}$`,
            [['Resultado', r.valor]],
            `Eleva el numerador y el denominador a ${n} por separado.`,
            inv.d === 1 ? `$${invP} = ${r.tex}$` : `$${invP} = \\frac{${inv.n}^{${n}}}{${inv.d}^{${n}}} = ${r.tex}$`,
          ),
        ],
      }
    }

    // Bases distintas que se pasan a la misma base: (b^k1)^m · (b^k2)^n / b^p
    const b = elegir([2, 3])
    const opciones = b === 2 ? [[4, 2], [8, 3], [16, 4]] : [[9, 2], [27, 3]]
    const [[B1, k1], [B2, k2]] = repetir(
      () => [elegir(opciones), elegir(opciones)],
      ([x, y]) => x[0] !== y[0],
    )
    const { m, n, p, e } = repetir(
      () => {
        const m = ent(1, 3), n = noCero(-2, 2), p = ent(1, 6)
        return { m, n, p, e: k1 * m + k2 * n - p }
      },
      ({ e }) => Math.abs(e) <= 3,
    )
    const e1 = k1 * m, e2 = k2 * n
    const valor = e >= 0 ? new Q(b ** e) : new Q(1, b ** -e)
    return {
      enunciado: `Calcula $\\frac{${B1}^{${m}}\\cdot ${B2}^{${n}}}{${b}^{${p}}}$`,
      final: fin([['Resultado', valor.valor]]),
      errores: [
        err(`Al pasar a base ${b} has sumado los exponentes. En una potencia de potencia se multiplican.`, b ** (k1 + m + (k2 + n) - p)),
        err('Has sumado el exponente del denominador. Al dividir se resta.', b ** (e1 + e2 + p)),
        err('El exponente final tiene el signo cambiado: recuerda que es el de arriba menos el de abajo.', b ** -e),
        err('Has dado el exponente, no el valor de la potencia.', e),
        err('Un exponente negativo no hace negativo el resultado: significa uno partido por la potencia.', -(b ** Math.abs(e))),
      ],
      pasos: [
        num(
          `Pasa todo a base ${b}. ¿Qué exponente tienen $${B1}^{${m}}$ y $${B2}^{${n}}$ escritos como potencia de ${b}?`,
          [[`Exponente de $${B1}^{${m}}$`, e1], [`Exponente de $${B2}^{${n}}$`, e2]],
          `$${B1} = ${b}^{${k1}}$ y $${B2} = ${b}^{${k2}}$. Luego usa potencia de potencia: se **multiplican** los exponentes.`,
          `$${B1}^{${m}} = (${b}^{${k1}})^{${m}} = ${b}^{${e1}}$\n$${B2}^{${n}} = (${b}^{${k2}})^{${n}} = ${b}^{${e2}}$`,
        ),
        num(
          `Junta todo en una sola potencia de ${b}. ¿Qué exponente queda?`,
          [['Exponente', e]],
          'Arriba se suman los exponentes (producto). Luego restas el de abajo (cociente).',
          `$\\frac{${b}^{${e1}}\\cdot ${b}^{${e2}}}{${b}^{${p}}} = ${b}^{${e1} + ${par(e2)} - ${p}} = ${b}^{${e}}$`,
        ),
        num(
          `¿Cuánto vale $${b}^{${e}}$? (puedes escribir una fracción como 1/8)`,
          [['Valor', valor.valor]],
          e < 0 ? 'Exponente negativo: uno partido por la potencia positiva.' : 'Multiplica la base tantas veces como diga el exponente.',
          `$${b}^{${e}} = ${e < 0 ? `\\frac{1}{${b}^{${-e}}} = ` : ''}${valor.tex}$`,
        ),
      ],
    }
  },
  conceptos: [
    {
      enunciado: '¿Cuánto vale $-3^2$?',
      pasos: [opc('Elige', ['$-9$', '$9$', '$-6$'], 'Sin paréntesis, el exponente solo afecta al 3.', '$-3^2 = -(3\\cdot 3) = -9$. Sería 9 solo si fuera $(-3)^2$.')],
    },
    {
      enunciado: '¿Cuánto vale $2^{-3}$?',
      pasos: [opc('Elige', ['$\\frac{1}{8}$', '$-8$', '$-6$'], 'Exponente negativo: dar la vuelta.', '$2^{-3} = \\frac{1}{2^3} = \\frac{1}{8}$')],
    },
    {
      enunciado: '¿A qué es igual $2^3\\cdot 3^2$?',
      pasos: [
        opc(
          'Elige',
          ['$72$', '$6^5$', '$6^6$'],
          'Las propiedades solo valen con la misma base. Aquí hay que calcular.',
          'Bases distintas: no se pueden juntar. $2^3\\cdot 3^2 = 8\\cdot 9 = 72$',
        ),
      ],
    },
  ],
}
