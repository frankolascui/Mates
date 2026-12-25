import type { Leccion } from '../../tipos'
import { Q, elegir, ent, limpia, multPoli, noCero, poli, repetir } from '../../mates'
import { cx, err, fin, num, opc, xMenos } from '../ayudas'
import { R, concepto, lineas, par, parrafos, tarjeta } from './util'

export const limites: Leccion = {
  id: 'limites',
  simbolo: R`\lim`,
  titulo: 'Límites',
  resumen: 'Qué son y cómo resolver las indeterminaciones.',
  habilidades: [R`Indeterminación 0/0`, 'Límites en el infinito', 'El número e y las raíces'],
  teoria: [
    tarjeta(
      'A qué valor se acerca',
      parrafos(
        R`$\lim_{x \to a} f(x)$ es el valor al que se acerca $f(x)$ cuando $x$ se acerca a $a$, **sin importar qué pasa justo en $a$**.`,
        'Primer paso, siempre: **sustituir**. Si sale un número, ya está.',
        lineas(
          'Si no, mira qué ha salido:',
          R`- $\frac{k}{0}$ con $k \neq 0$: tiende a $\pm\infty$. Mira el signo por cada lado.`,
          R`- $\frac{0}{0}$, $\frac{\infty}{\infty}$, $\infty - \infty$, $1^\infty$: **indeterminado**. Aún no sabes nada y hay que transformar.`,
        ),
      ),
      R`¿Cuánto vale $\lim_{x \to 2} (x^2 + 1)$?`,
      ['$5$', '$4$', 'No existe'],
      'Al sustituir sale $2^2 + 1 = 5$, un número normal.',
    ),
    tarjeta(
      R`0/0: hay un factor escondido`,
      parrafos(
        R`Si al sustituir $x = a$ sale $\frac{0}{0}$, arriba y abajo hay un factor $(x - a)$. **Factoriza, simplifica y vuelve a sustituir.**`,
        R`$$\lim_{x \to 3} \frac{x^2 - 9}{x - 3} = \lim_{x \to 3} \frac{(x - 3)(x + 3)}{x - 3} = \lim_{x \to 3} (x + 3) = 6$$`,
        'Se puede simplificar porque $x$ se acerca a 3, pero no es 3. Si hay raíces, multiplica por el conjugado.',
      ),
      R`En $\lim_{x \to 1} \frac{x^2 - 1}{x^2 + 3x - 4}$ sale $\frac{0}{0}$. ¿Qué factor se simplifica?`,
      ['$x - 1$', '$x + 1$', '$x + 4$'],
      'Los dos polinomios se anulan en $x = 1$, así que los dos llevan $(x - 1)$.',
    ),
    tarjeta(
      'En el infinito manda el grado mayor',
      parrafos(
        R`Cuando $x$ es enorme, el término de mayor grado aplasta a los demás. En $\frac{\infty}{\infty}$, compara grados:`,
        lineas(
          '- **Mismo grado**: cociente de los coeficientes principales.',
          '- **Mayor abajo**: 0.',
          R`- **Mayor arriba**: $\pm\infty$.`,
        ),
        R`$$\lim_{x \to +\infty} \frac{6x^2 - x}{2x^2 + 5} = \frac{6}{2} = 3$$`,
      ),
      R`¿Cuánto vale $\lim_{x \to +\infty} \frac{100x}{x^2 + 1}$?`,
      ['$0$', '$100$', R`$+\infty$`],
      'El grado de abajo es mayor. El 100 no puede evitarlo: con $x = 10\\,000$ ya vale cerca de 0,01.',
    ),
    tarjeta(
      'El número e',
      parrafos(
        R`$$\lim_{x \to \infty} \left(1 + \frac{1}{x}\right)^x = e \approx 2{,}718$$`,
        R`Base que se acerca a 1 y exponente que crece: compiten. Por eso $1^\infty$ es indeterminado.`,
        R`Si $\lim f(x)^{g(x)}$ es de tipo $1^\infty$:`,
        R`$$\lim f(x)^{g(x)} = e^{\lim g(x)\cdot(f(x) - 1)}$$`,
      ),
      R`¿Cuánto vale $\lim_{x \to \infty} \left(1 + \frac{1}{x}\right)^{3x}$?`,
      ['$e^3$', '$3e$', '$1$'],
      R`Es $\left(\left(1 + \frac{1}{x}\right)^x\right)^3$, así que tiende a $e^3$. Con la fórmula: $3x\cdot\frac{1}{x} = 3$.`,
      'numeroE',
    ),
  ],
  ejemplo: {
    enunciado: R`Calcula $\lim_{x \to 2} \frac{x^2 + x - 6}{x^2 - 4}$`,
    pasos: [
      R`**Sustituir**: $\frac{4 + 2 - 6}{4 - 4} = \frac{0}{0}$. Indeterminado.`,
      R`**Factorizar**: $\frac{(x - 2)(x + 3)}{(x - 2)(x + 2)}$`,
      R`**Simplificar**: $\frac{x + 3}{x + 2}$`,
      R`**Volver a sustituir**: $\frac{5}{4}$`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const { a, p, q } = repetir(
        () => ({ a: noCero(-5, 5), p: ent(-6, 6), q: ent(-6, 6) }),
        ({ a, p, q }) => p !== a && q !== a && p !== q && a + p !== 0 && !(p === 0 && q === 0),
      )
      const arriba = multPoli([1, -a], [1, -p]), abajo = multPoli([1, -a], [1, -q])
      const r = new Q(a - p, a - q)
      return {
        enunciado: R`Calcula: $\displaystyle\lim_{x \to ${a}} \frac{${poli(arriba)}}{${poli(abajo)}}$`,
        final: fin([['Límite', r.valor]]),
        errores: [
          err(R`$\frac{0}{0}$ no es 0 ni 1: es una indeterminación. Hay que factorizar y simplificar.`, 0),
          err(R`$\frac{0}{0}$ no es 1: es una indeterminación. Hay que factorizar y simplificar.`, 1),
          err('Has cambiado el signo de las raíces al escribir los factores: si la raíz es $r$, el factor es $(x - r)$.', (a + p) / (a + q)),
          err('Has dado la vuelta a la fracción.', 1 / r.valor),
        ],
        pasos: [
          num(
            `Sustituye $x = ${a}$ arriba y abajo`,
            [['Arriba', 0], ['Abajo', 0]],
            'Calcula cada polinomio en ese punto.',
            R`Sale $\frac{0}{0}$: indeterminado. Los dos llevan el factor $(${xMenos(a)})$.`,
          ),
          num(
            `Factoriza. ¿Qué otra raíz tiene cada polinomio, además de ${a}?`,
            [['Arriba', p], ['Abajo', q]],
            'El término independiente es el producto de las dos raíces. O divide con Ruffini.',
            R`$\frac{(${xMenos(a)})(${xMenos(p)})}{(${xMenos(a)})(${xMenos(q)})}$`,
          ),
          num(
            'Simplifica y sustituye otra vez',
            [['Límite', r.valor]],
            R`Queda $\frac{${xMenos(p)}}{${xMenos(q)}}$.`,
            R`$\frac{${a - p}}{${a - q}} = ${r.tex}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const igual = Math.random() < 0.7
      const g = elegir([2, 3]), gA = igual ? g : g - 1
      const { a, b } = repetir(() => ({ a: noCero(-9, 9), b: noCero(-6, 6) }), ({ a, b }) => limpia(new Q(a, b), 9, 6) && Math.abs(b) > 1)
      const resto = (n: number) => Array.from({ length: n }, () => ent(-7, 7))
      const cola = (n: number) => { const r = resto(n); if (n) r[n - 1] = noCero(-9, 9); return r }
      const A = [a, ...cola(gA)], B = [b, ...cola(g)]
      const r = igual ? new Q(a, b) : new Q(0)
      const infinito = elegir([R`+\infty`, R`-\infty`])
      return {
        enunciado: R`Calcula: $\displaystyle\lim_{x \to ${infinito}} \frac{${poli(A)}}{${poli(B)}}$`,
        final: fin([['Límite', r.valor]]),
        errores: igual
          ? [
              err('Has dado la vuelta: el coeficiente de arriba va arriba.', b / a),
              err('Los grados son iguales, así que el límite no es 0: es el cociente de los coeficientes principales.', 0),
              err('Has usado los términos independientes. En el infinito mandan los de mayor grado.', A[gA] / B[g]),
              err('Revisa los signos de los coeficientes principales.', -r.valor),
            ]
          : [a / b, A[gA] / B[g]].map((x) => err('El grado de abajo es mayor: el denominador crece mucho más y el cociente va a 0.', x)),
        pasos: [
          opc(
            '¿Qué indeterminación aparece?',
            [R`$\frac{\infty}{\infty}$`, R`$\frac{0}{0}$`, R`$\infty - \infty$`],
            'Un polinomio, cuando $x$ es enorme, también es enorme.',
            R`Arriba y abajo se hacen enormes: $\frac{\infty}{\infty}$ (sin mirar signos).`,
          ),
          num('¿Qué grado tiene cada polinomio?', [['Arriba', gA], ['Abajo', g]], 'El exponente más alto de $x$.', `Arriba, grado ${gA}. Abajo, grado ${g}.`),
          num(
            '¿Cuánto vale el límite?',
            [['Límite', r.valor]],
            igual ? 'Mismo grado: cociente de los coeficientes principales.' : 'Mayor grado abajo.',
            igual ? R`Mismo grado: $${new Q(a, b).d === 1 || new Q(a, b).n !== a ? R`\frac{${a}}{${b}} = ` : ''}${r.tex}$` : 'Mayor grado abajo: el límite es $0$.',
          ),
        ],
      }
    }

    if (Math.random() < 0.35) {
      const a = noCero(-9, 9), b = noCero(-9, 9)
      const r = new Q(a, 2)
      const rad = R`\sqrt{${poli([1, a, b])}}`
      return {
        enunciado: R`Calcula: $\displaystyle\lim_{x \to +\infty} \left(${rad} - x\right)$`,
        final: fin([['Límite', r.valor]]),
        errores: [
          err(R`$\infty - \infty$ no es 0: es una indeterminación. Multiplica por el conjugado.`, 0),
          err('Abajo quedan **dos** $x$: la raíz también se comporta como $x$. Falta dividir entre 2.', a),
          err('Revisa el signo.', -r.valor),
        ],
        pasos: [
          opc(
            R`Es $\infty - \infty$. ¿Qué se hace?`,
            [`Multiplicar y dividir por $${rad} + x$`, 'Restar los infinitos: da 0', `Multiplicar por $${rad} - x$`],
            'Con raíces que se restan se usa el conjugado.',
            'Se multiplica y divide por el conjugado: arriba queda una diferencia de cuadrados.',
          ),
          num(
            R`Arriba queda $(\sqrt{\ldots})^2 - x^2$. Simplifícalo: $\square\,x + \square$`,
            [['Número con $x$', a], ['Número', b]],
            'Los $x^2$ se van.',
            `$${poli([1, a, b])} - x^2 = ${poli([a, b])}$`,
          ),
          num(
            R`Queda $\frac{${poli([a, b])}}{${rad} + x}$. ¿Cuánto vale el límite?`,
            [['Límite', r.valor]],
            R`Para $x$ enorme, $${rad}$ se comporta como $x$: abajo hay $2x$.`,
            R`$\frac{${cx(a)}}{x + x} = \frac{${cx(a)}}{2x} \to ${r.tex}$`,
          ),
        ],
      }
    }

    // ((x + p)/(x + q))^(cx) → e^(c(p - q))
    const { p, q, c } = repetir(() => ({ p: ent(-6, 7), q: ent(-6, 6), c: elegir([1, 2, 3, 4, -1, -2]) }), ({ p, q }) => p !== q && p !== 0 && q !== 0)
    const dif = p - q, k = c * dif
    return {
      enunciado: R`$\displaystyle\lim_{x \to +\infty} \left(\frac{${poli([1, p])}}{${poli([1, q])}}\right)^{${cx(c)}} = e^{k}$. ¿Cuánto vale $k$?`,
      final: fin([['k', k]]),
      errores: [
        err(R`$1^\infty$ no es 1 (es decir, $k = 0$): es una indeterminación.`, 0),
        err('El signo está cambiado: al restar 1 se hace numerador menos denominador.', -k),
        err('Falta multiplicar por el número del exponente.', c === 1 ? NaN : dif),
        err('Has sumado los números en vez de restarlos.', c * (p + q)),
      ].filter((e) => e.valores.every((v) => !Number.isNaN(v))),
      pasos: [
        opc(
          '¿Qué tipo de límite es?',
          [R`$1^\infty$`, R`$\frac{\infty}{\infty}$`, R`$\infty^0$`],
          'Mira a qué tiende la base (mismo grado) y a qué tiende el exponente.',
          R`La base tiende a 1 y el exponente crece sin parar: $1^\infty$.`,
        ),
        num(
          R`Calcula base menos 1: $\frac{${poli([1, p])}}{${poli([1, q])}} - 1 = \frac{\square}{${poli([1, q])}}$`,
          [['Numerador', dif]],
          `Pon el 1 como $\\frac{${poli([1, q])}}{${poli([1, q])}}$ y resta.`,
          R`$\frac{${poli([1, p])} - (${poli([1, q])})}{${poli([1, q])}} = \frac{${dif}}{${poli([1, q])}}$`,
        ),
        num(
          R`Multiplica por el exponente y calcula el límite: $k = \lim \frac{${cx(c)}\cdot ${par(dif)}}{${poli([1, q])}}$`,
          [['k', k]],
          'Mismo grado arriba y abajo: cociente de coeficientes.',
          R`$k = \lim \frac{${cx(k)}}{${poli([1, q])}} = ${k}$. El límite es $e^{${k}}$.`,
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      R`$\lim_{x \to 2^-} f(x) = 3$ y $\lim_{x \to 2^+} f(x) = 5$. ¿Cuánto vale $\lim_{x \to 2} f(x)$?`,
      ['No existe', '$4$', 'Depende de cuánto valga $f(2)$'],
      '¿Se acerca al mismo sitio por los dos lados?',
      'Para que exista el límite, los dos laterales tienen que coincidir. $f(2)$ no influye.',
    ),
    concepto(
      R`¿Cuánto vale $\lim_{x \to 0} \frac{1}{x^2}$?`,
      [R`$+\infty$`, '$0$', R`$+\infty$ por la derecha y $-\infty$ por la izquierda`],
      'Prueba con 0,1 y con $-0{,}1$.',
      '$x^2$ es positivo por los dos lados y cada vez más pequeño, así que el cociente crece sin límite hacia arriba.',
    ),
  ],
}
