import type { Leccion } from '../../tipos'
import { elegir, ent, noCero, poli, repetir } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, lineas, par, parrafos, tarjeta } from './util'

/** b^e en LaTeX, como fracción si el exponente es negativo */
const potencia = (b: number, e: number) => (e < 0 ? R`\frac{1}{${b ** -e}}` : String(b ** e))

export const logaritmos: Leccion = {
  id: 'logaritmos',
  simbolo: R`\log`,
  titulo: 'Logaritmos',
  resumen: 'Qué son, sus propiedades y las ecuaciones exponenciales y logarítmicas.',
  habilidades: ['Calcular logaritmos', 'Propiedades de los logaritmos', 'Ecuaciones exponenciales y logarítmicas'],
  teoria: [
    tarjeta(
      'Un logaritmo es un exponente',
      parrafos(
        R`$\log_b N$ responde a una pregunta: **¿a qué exponente elevo $b$ para que salga $N$?**`,
        R`$$\log_b N = x \iff b^x = N$$`,
        R`Ejemplo: $\log_2 8 = 3$, porque $2^3 = 8$.`,
        lineas(
          R`- $\log$ sin base es en base 10: $\log 1000 = 3$.`,
          R`- $\ln$ es en base $e \approx 2{,}718$.`,
          R`- Solo existe si $N > 0$: ninguna potencia de $b$ da 0 ni un negativo.`,
        ),
      ),
      R`¿Cuánto vale $\log_3 \frac{1}{9}$?`,
      ['$-2$', '$2$', '$-3$'],
      R`$3^{-2} = \frac{1}{3^2} = \frac{1}{9}$. Si el número es menor que 1 (y la base mayor que 1), el logaritmo es negativo.`,
      'logaritmo',
    ),
    tarjeta(
      'Las tres propiedades',
      parrafos(
        'Son las de las potencias, porque un logaritmo es un exponente:',
        R`$$\log(A\cdot B) = \log A + \log B$$`,
        R`$$\log\frac{A}{B} = \log A - \log B$$`,
        R`$$\log(A^n) = n\cdot\log A$$`,
        R`Dos valores que salen siempre: $\log_b 1 = 0$ y $\log_b b = 1$.`,
        R`Error típico: $\log(A + B) \neq \log A + \log B$. No hay ninguna fórmula para el logaritmo de una suma.`,
      ),
      R`¿A qué es igual $\log(x^3 y)$?`,
      [R`$3\log x + \log y$`, R`$3(\log x + \log y)$`, R`$3\log x\cdot\log y$`],
      'Primero el producto, que se separa en suma. El exponente 3 solo afecta a la $x$.',
    ),
    tarjeta(
      'Cambiar de base',
      parrafos(
        R`La calculadora trae $\log$ y $\ln$. Para otra base:`,
        R`$$\log_b N = \frac{\log N}{\log b}$$`,
        R`Ejemplo: $\log_4 8 = \frac{\log_2 8}{\log_2 4} = \frac{3}{2}$. Puedes elegir la base que te venga mejor, siempre que sea la misma arriba y abajo.`,
      ),
      R`¿Cómo calculas $\log_5 7$ con la calculadora?`,
      [R`$\frac{\log 7}{\log 5}$`, R`$\frac{\log 5}{\log 7}$`, R`$\log\frac{7}{5}$`],
      'El número va arriba y la base abajo.',
    ),
    tarjeta(
      'Ecuaciones: deja la x libre',
      parrafos(
        R`**Exponencial** (la $x$ está en el exponente): escribe los dos lados con la misma base e iguala exponentes.`,
        R`$$2^{x+1} = 16 = 2^4 \Rightarrow x + 1 = 4 \Rightarrow x = 3$$`,
        R`**Logarítmica** (la $x$ está dentro del logaritmo): usa la definición.`,
        R`$$\log_3(x - 1) = 2 \Rightarrow x - 1 = 3^2 \Rightarrow x = 10$$`,
        'Comprueba siempre que lo de dentro de cada logaritmo queda **positivo**. Si no, esa solución se descarta.',
      ),
      R`Si $\log_2(x + 3) = 5$, ¿qué ecuación queda?`,
      ['$x + 3 = 2^5$', '$x + 3 = 5^2$', R`$x + 3 = 2\cdot 5$`],
      'La base se eleva al resultado del logaritmo.',
    ),
  ],
  ejemplo: {
    enunciado: R`Resuelve $\log x + \log(x - 3) = 1$`,
    pasos: [
      R`**Juntar** con la propiedad del producto: $\log\left(x(x-3)\right) = 1$`,
      R`**Definición** (base 10): $x(x - 3) = 10^1 = 10$`,
      '**Ordenar**: $x^2 - 3x - 10 = 0$',
      R`**Resolver**: $x = \frac{3 \pm \sqrt{9 + 40}}{2} = \frac{3 \pm 7}{2}$, es decir, $x = 5$ y $x = -2$`,
      R`**Comprobar**: con $x = -2$ aparece $\log(-2)$, que no existe: se descarta. Solución: $x = 5$.`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const b = elegir([2, 3, 5, 10])
      const e = noCero(-3, b === 2 ? 6 : b === 3 ? 4 : 3)
      const N = potencia(b, e)
      const log = b === 10 ? R`\log ${N}` : R`\log_{${b}} ${N}`
      return {
        enunciado: `Calcula $${log}$`,
        final: fin([['Resultado', e]]),
        errores: [
          err(R`El número es correcto, pero el signo no. $\log_b N$ es negativo solo cuando $N$ es menor que 1.`, -e),
          err('Has dividido entre la base. Un logaritmo busca un exponente, no un cociente.', b ** e / b),
        ],
        pasos: [
          opc(
            '¿Qué pregunta hay que responder?',
            [`$${b}^x = ${N}$`, `$x^{${b}} = ${N}$`, `$${b}x = ${N}$`],
            'La base del logaritmo es la base de la potencia.',
            (b === 10 ? 'Sin base escrita, es base 10. ' : '') + `Buscamos el exponente: $${b}^x = ${N}$`,
          ),
          num(
            `¿Qué exponente cumple $${b}^x = ${N}$?`,
            [['x', e]],
            e < 0 ? `Es una fracción, así que el exponente es negativo. Escribe ${b ** -e} como potencia de ${b}.` : `Ve multiplicando ${b} por sí mismo hasta llegar a ${N}.`,
            e < 0 ? `$${N} = \\frac{1}{${b}^{${-e}}} = ${b}^{${e}}$, así que $${log} = ${e}$` : `$${N} = ${b}^{${e}}$, así que $${log} = ${e}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const A = ent(2, 5), B = ent(2, 5), p = ent(2, 4), q = ent(1, 3), r = ent(1, 3)
      const bq = q === 1 ? 'b' : `b^{${q}}`
      const diez = 10 ** r
      const total = p * A - q * B - r
      return {
        enunciado: R`Si $\log a = ${A}$ y $\log b = ${B}$, calcula $\log\frac{a^{${p}}}{${diez}\,${bq}}$`,
        final: fin([['Resultado', total]]),
        errores: [
          err(R`El denominador entero resta: también el $\log ${diez}$.`, p * A - q * B + r),
          err('Lo que está dividiendo se resta, y tú lo has sumado.', p * A + q * B - r, ),
          err('Lo que está dividiendo se resta, y tú lo has sumado.', p * A + q * B + r),
          err(R`El exponente sale multiplicando: $\log a^{${p}} = ${p}\log a$, no $(\log a)^{${p}}$.`, A ** p - B ** q - r),
          err(R`Falta tener en cuenta el ${diez}: $\log ${diez} = ${r}$.`, p * A - q * B),
          err('Has olvidado bajar los exponentes delante del logaritmo.', A - B - r),
        ],
        pasos: [
          opc(
            'Separa el logaritmo. ¿Cuál es correcta?',
            [
              R`$\log a^{${p}} - \log ${diez} - \log ${bq}$`,
              R`$\log a^{${p}} - \log ${diez} + \log ${bq}$`,
              R`$\frac{\log a^{${p}}}{\log ${diez} + \log ${bq}}$`,
            ],
            'Cociente es resta. Todo lo que está en el denominador resta.',
            R`$\log\frac{a^{${p}}}{${diez}\,${bq}} = \log a^{${p}} - \log ${diez} - \log ${bq}$`,
          ),
          num(
            'Calcula cada trozo',
            [[R`$\log a^{${p}}$`, p * A], [R`$\log ${diez}$`, r], [R`$\log ${bq}$`, q * B]],
            R`El exponente sale multiplicando. Y $\log ${diez}$ pregunta a qué elevar 10 para obtener ${diez}.`,
            lineas(
              R`$\log a^{${p}} = ${p}\cdot ${A} = ${p * A}$`,
              R`$\log ${diez} = ${r}$`,
              q === 1 ? R`$\log b = ${B}$` : R`$\log b^{${q}} = ${q}\cdot ${B} = ${q * B}$`,
            ),
          ),
          num('Junta los trozos', [['Resultado', total]], 'El primero menos los otros dos.', `$${p * A} - ${r} - ${q * B} = ${total}$`),
        ],
      }
    }

    const b = elegir([2, 3, 5])
    if (Math.random() < 0.5) {
      const { k, c, e, x } = repetir(
        () => {
          const k = ent(1, 3), x = ent(-3, 5), c = noCero(-5, 5)
          return { k, c, x, e: k * x + c }
        },
        ({ e }) => e !== 0 && e >= -3 && e <= (b === 2 ? 6 : b === 3 ? 4 : 3),
      )
      const N = potencia(b, e)
      return {
        enunciado: `Resuelve: $${b}^{${poli([k, c])}} = ${N}$`,
        final: fin([['x', x]]),
        errores: [
          err(R`Al pasar el ${c} al otro lado no le has cambiado el signo.`, (e + c) / k),
          err(`$${N}$ es $${b}^{${e}}$: revisa ese exponente.`, (-e - c) / k),
          ...(k > 1 ? [err(`Falta dividir entre ${k} al final.`, e - c)] : []),
        ],
        pasos: [
          num(
            `Escribe $${N}$ como potencia de ${b}. ¿Qué exponente tiene?`,
            [['Exponente', e]],
            e < 0 ? 'Uno partido por una potencia es la misma potencia con exponente negativo.' : `Multiplica ${b} por sí mismo hasta llegar.`,
            `$${N} = ${b}^{${e}}$`,
          ),
          opc(
            'Las bases ya son iguales. ¿Qué queda?',
            [`$${poli([k, c])} = ${e}$`, `$${poli([k, c])} = ${N}$`, `$${b}(${poli([k, c])}) = ${e}$`],
            'Si las bases son iguales, los exponentes también.',
            `Igualamos exponentes: $${poli([k, c])} = ${e}$`,
          ),
          num(
            '¿Cuánto vale $x$?',
            [['x', x]],
            'Es una ecuación de primer grado.',
            k === 1 ? `$x = ${e} - ${par(c)} = ${x}$` : R`$${k}x = ${e} - ${par(c)} = ${e - c} \Rightarrow x = ${x}$`,
          ),
        ],
      }
    }
    const { k, c, x, e } = repetir(
      () => {
        const k = ent(1, 3), e = ent(1, b === 2 ? 5 : 3), x = ent(-8, 20)
        return { k, e, x, c: b ** e - k * x }
      },
      ({ c }) => c !== 0 && Math.abs(c) <= 20,
    )
    const N = b ** e
    return {
      enunciado: R`Resuelve: $\log_{${b}}(${poli([k, c])}) = ${e}$`,
      final: fin([['x', x]]),
      errores: [
        err('Has elevado al revés: la base es la que se eleva al resultado.', (e ** b - c) / k),
        err('Has multiplicado la base por el resultado. Hay que elevarla.', (b * e - c) / k),
        err('Has quitado el logaritmo sin más. Hay que usar la definición: la base elevada al resultado.', (e - c) / k),
        err(`Al pasar el ${c} al otro lado no le has cambiado el signo.`, (N + c) / k),
        ...(k > 1 ? [err(`Falta dividir entre ${k} al final.`, N - c)] : []),
      ],
      pasos: [
        opc(
          'Usa la definición de logaritmo. ¿Qué queda?',
          [
            `$${poli([k, c])} = ${b}^{${e}}$`,
            `$${poli([k, c])} = ${e}$`,
            // Con algunos números, cambiar la base por el exponente da lo mismo
            ...(e ** b !== N ? [`$${poli([k, c])} = ${e}^{${b}}$`] : []),
          ],
          R`$\log_b N = x$ significa $b^x = N$.`,
          `$${poli([k, c])} = ${b}^{${e}}$`,
        ),
        num(`¿Cuánto es $${b}^{${e}}$?`, [['Resultado', N]], `Multiplica ${b} por sí mismo ${e} veces.`, `$${b}^{${e}} = ${N}$`),
        num(
          '¿Cuánto vale $x$?',
          [['x', x]],
          `Resuelve $${poli([k, c])} = ${N}$.`,
          lineas(
            k === 1 ? `$x = ${N} - ${par(c)} = ${x}$` : R`$${k}x = ${N} - ${par(c)} = ${N - c} \Rightarrow x = ${x}$`,
            `**Comprobación**: dentro del logaritmo queda ${N}, que es positivo ✓`,
          ),
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      R`¿A qué es igual $\log(100 + 1000)$?`,
      [R`$\log 1100$, y no se puede separar`, '$2 + 3 = 5$', R`$2\cdot 3 = 6$`],
      '¿Hay alguna propiedad para el logaritmo de una suma?',
      R`El logaritmo de una suma no se separa. $\log 100 + \log 1000$ sería $\log(100\cdot 1000)$.`,
    ),
    concepto(
      R`¿Cuál de estos no existe?`,
      [R`$\log_2(-4)$`, R`$\log_2 \frac{1}{4}$`, R`$\log_2 1$`],
      '¿Qué números pueden salir de elevar 2 a algo?',
      R`$2^x$ siempre es positivo, así que nunca da $-4$. Los otros valen $-2$ y $0$.`,
    ),
  ],
}
