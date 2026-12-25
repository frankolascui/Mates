import type { Leccion } from '../../tipos'
import { Q, elegir, ent, evaluar, noCero, poli, repetir } from '../../mates'
import { err, fin, num, opc, xMenos } from '../ayudas'
import { R, concepto, finOpc, lineas, par, parrafos, tarjeta } from './util'

const der = (x: string, cerrado: boolean) => R`$${cerrado ? '[' : '('}${x}, +\infty)$`
const izq = (x: string, cerrado: boolean) => R`$(-\infty, ${x}${cerrado ? ']' : ')'}$`

export const funciones: Leccion = {
  id: 'funciones',
  simbolo: 'f(x)',
  titulo: 'Funciones',
  resumen: 'Dominio, transformaciones, composición e inversa.',
  habilidades: ['Dominio de una función', 'Composición de funciones', 'Función inversa'],
  teoria: [
    tarjeta(
      'Dominio: dónde se puede calcular',
      parrafos(
        'El dominio son los valores de $x$ que se pueden meter en la función. Solo hay tres cosas prohibidas:',
        lineas(
          R`- **Fracciones**: el denominador no puede ser 0.`,
          R`- **Raíces cuadradas** (o de índice par): lo de dentro debe ser $\geq 0$.`,
          R`- **Logaritmos**: lo de dentro debe ser $> 0$, sin el 0.`,
        ),
        'Si no aparece nada de eso (por ejemplo, un polinomio), el dominio es $\\mathbb{R}$.',
      ),
      R`¿Cuál es el dominio de $f(x) = \sqrt{x - 3}$?`,
      [R`$[3, +\infty)$`, R`$(3, +\infty)$`, R`$\mathbb{R} - \{3\}$`],
      R`$x - 3 \geq 0 \Rightarrow x \geq 3$. El 3 entra, porque $\sqrt{0} = 0$ existe.`,
    ),
    tarjeta(
      'Mover una gráfica sin calcular puntos',
      parrafos(
        'A partir de la gráfica de $f(x)$:',
        lineas(
          '- $f(x) + k$: **sube** $k$.',
          '- $f(x + k)$: va a la **izquierda** $k$. Al revés de lo que parece.',
          '- $-f(x)$: se da la vuelta respecto al eje $x$.',
          '- $k\\cdot f(x)$ con $k > 1$: se estira en vertical.',
        ),
        '¿Por qué a la izquierda? En $f(x + 2)$, para obtener lo que antes salía en 0 basta con $x = -2$.',
      ),
      '¿Dónde está el vértice de $y = (x - 3)^2 + 1$?',
      ['$(3, 1)$', '$(-3, 1)$', '$(3, -1)$'],
      'Es $y = x^2$ movida 3 a la derecha y 1 hacia arriba.',
      'transformar',
    ),
    tarjeta(
      'Componer: una función dentro de otra',
      parrafos(
        R`$(g \circ f)(x) = g(f(x))$: **primero $f$, después $g$**. Se lee de derecha a izquierda.`,
        R`Con $f(x) = x + 1$ y $g(x) = x^2$:`,
        lineas(R`- $(g \circ f)(x) = (x + 1)^2$`, R`- $(f \circ g)(x) = x^2 + 1$`),
        'El orden importa: salen funciones distintas.',
      ),
      R`Si $f(x) = 2x$ y $g(x) = x + 3$, ¿cuánto vale $(g \circ f)(5)$?`,
      ['$13$', '$16$', '$80$'],
      'Primero $f(5) = 10$; después $g(10) = 13$.',
    ),
    tarjeta(
      'Inversa: el camino de vuelta',
      parrafos(
        R`$f^{-1}$ deshace lo que hace $f$: si $f(2) = 7$, entonces $f^{-1}(7) = 2$.`,
        lineas('Para hallarla:', '1. Escribe $y = f(x)$.', '2. Despeja $x$.', '3. Intercambia los nombres de $x$ e $y$.'),
        R`Cuidado: $f^{-1}(x)$ **no** es $\frac{1}{f(x)}$. Las gráficas de $f$ y $f^{-1}$ son simétricas respecto a la recta $y = x$.`,
      ),
      '¿Cuál es la inversa de $f(x) = 2x - 6$?',
      [R`$\frac{x + 6}{2}$`, R`$\frac{1}{2x - 6}$`, R`$\frac{x}{2} - 6$`],
      R`$y = 2x - 6 \Rightarrow x = \frac{y + 6}{2}$. Se deshace en orden contrario: primero sumar 6, luego dividir entre 2.`,
    ),
  ],
  ejemplo: {
    enunciado: R`Halla la inversa de $f(x) = \frac{3x - 1}{x + 2}$ y calcula $f^{-1}(2)$`,
    pasos: [
      R`**Escribir**: $y = \frac{3x - 1}{x + 2}$`,
      '**Quitar el denominador**: $y(x + 2) = 3x - 1 \\Rightarrow xy + 2y = 3x - 1$',
      '**Juntar las $x$** en un lado: $xy - 3x = -1 - 2y$',
      R`**Factor común**: $x(y - 3) = -1 - 2y \Rightarrow x = \frac{-1 - 2y}{y - 3} = \frac{2y + 1}{3 - y}$`,
      R`**Cambiar los nombres**: $f^{-1}(x) = \frac{2x + 1}{3 - x}$, y $f^{-1}(2) = 5$`,
      R`**Comprobar**: $f(5) = \frac{14}{7} = 2$ ✓`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const tipo = elegir(['fraccion', 'raiz', 'log', 'raizAbajo'] as const)
      if (tipo === 'fraccion') {
        const { p, q } = repetir(() => ({ p: ent(-6, 5), q: ent(-5, 6) }), ({ p, q }) => p < q && p !== -q && p !== 0 && q !== 0)
        const c = [1, -(p + q), p * q], arriba = poli([1, noCero(-7, 7)])
        return {
          enunciado: R`Halla el dominio de $f(x) = \frac{${arriba}}{${poli(c)}}$`,
          finalOpcion: finOpc(
            R`$\mathbb{R} - \{${p}, ${q}\}$`,
            [
              [R`$\mathbb{R} - \{${-q}, ${-p}\}$`, 'Has cambiado el signo de las raíces del denominador.'],
              [R`$(${p}, ${q})$`, 'En una fracción solo se quitan los puntos que anulan el denominador, no un trozo entero.'],
              [R`$\mathbb{R}$`, 'Hay valores que anulan el denominador, y no se puede dividir entre 0.'],
            ],
            'Iguala el denominador a 0.',
            `El denominador se anula en ${p} y en ${q}.`,
          ),
          pasos: [
            opc('¿Qué condición hay que poner?', ['El denominador distinto de 0', 'El denominador mayor que 0', 'El numerador distinto de 0'], 'Es una fracción.', 'No se puede dividir entre 0.'),
            num('¿Qué valores de $x$ anulan el denominador?', [['Uno', p], ['Otro', q]], `Resuelve $${poli(c)} = 0$.`, `$${poli(c)} = (${xMenos(p)})(${xMenos(q)}) = 0$, así que $x = ${p}$ y $x = ${q}$`, true),
            opc('Escribe el dominio', [R`$\mathbb{R} - \{${p}, ${q}\}$`, `$(${p}, ${q})$`, `$\\{${p}, ${q}\\}$`], 'Todos los números menos esos dos.', R`$D = \mathbb{R} - \{${p}, ${q}\}$`),
          ],
        }
      }
      const a = elegir([1, 2, 3, -1, -2, -3]), x0 = noCero(-6, 6), b = -a * x0
      const dentro = poli([a, b])
      const cerrado = tipo === 'raiz'
      const [buena, mala] = a > 0 ? [der, izq] : [izq, der]
      const f = { raiz: R`\sqrt{${dentro}}`, log: R`\ln(${dentro})`, raizAbajo: R`\frac{1}{\sqrt{${dentro}}}` }[tipo]
      const s = cerrado ? R`\geq` : '>'
      const cond = {
        raiz: [`$${dentro} \\geq 0$`, 'Lo de dentro de una raíz cuadrada puede ser 0 o positivo.'],
        log: [`$${dentro} > 0$`, 'El logaritmo solo existe para números positivos, sin el 0.'],
        raizAbajo: [`$${dentro} > 0$`, 'La raíz pide $\\geq 0$ y el denominador pide que no sea 0. Las dos juntas: mayor que 0.'],
      }[tipo]
      return {
        enunciado: `Halla el dominio de $f(x) = ${f}$`,
        finalOpcion: finOpc(
          buena(String(x0), cerrado),
          [
            [buena(String(x0), !cerrado), cerrado ? 'El extremo sí entra: $\\sqrt{0} = 0$ existe.' : tipo === 'log' ? 'El extremo no entra: el logaritmo de 0 no existe.' : 'El extremo no entra: quedaría 0 en el denominador.'],
            [mala(String(x0), cerrado), a < 0 ? 'Al dividir entre un negativo, la desigualdad se gira.' : 'La desigualdad está al revés: prueba con un número grande.'],
            [R`$\mathbb{R} - \{${x0}\}$`, 'Aquí no se quita solo un punto: hay una zona entera en la que lo de dentro es negativo.'],
          ],
          cond[1],
          `Condición: ${cond[0]}`,
        ),
        pasos: [
          opc('¿Qué condición hay que poner?', [cond[0], cerrado ? `$${dentro} > 0$` : `$${dentro} \\geq 0$`, `$${dentro} \\neq 0$`], cond[1], cond[1]),
          num('Halla el número de la frontera', [['x', x0]], `Resuelve $${dentro} = 0$.`, `$${dentro} = 0 \\Rightarrow x = ${x0}$`),
          opc(
            'Escribe el dominio',
            [buena(String(x0), cerrado), mala(String(x0), cerrado), buena(String(x0), !cerrado)],
            a < 0 ? 'Al dividir entre un negativo, el signo se gira.' : '¿Hacia dónde va «mayor»? ¿Entra el extremo?',
            `$x ${a > 0 ? s : cerrado ? R`\leq` : '<'} ${x0}$, es decir, ${buena(String(x0), cerrado)}`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const { a, b, c, d, k } = repetir(
        () => ({ a: elegir([-3, -2, 2, 3]), b: noCero(-5, 5), c: noCero(-4, 4), d: noCero(-6, 6), k: ent(-3, 4) }),
        ({ a, b, c, d, k }) => {
          const fk = a * k + b, gk = k * k + c * k + d
          return Math.abs(fk) <= 9 && fk !== 0 && gk !== 0 && fk * fk + c * fk + d !== a * gk + b
        },
      )
      const f = [a, b], g = [1, c, d]
      const alReves = Math.random() < 0.4 // (f ∘ g)
      const [p, q, nP, nQ] = alReves ? [g, f, 'g', 'f'] : [f, g, 'f', 'g']
      const medio = evaluar(p, k), r = evaluar(q, medio)
      const sust = (coefs: number[], x: number) =>
        coefs.length === 2 ? `${coefs[0]}\\cdot ${par(x)} + ${par(coefs[1])}` : `${par(x)}^2 + ${par(coefs[1])}\\cdot ${par(x)} + ${par(coefs[2])}`
      return {
        enunciado: R`Si $f(x) = ${poli(f)}$ y $g(x) = ${poli(g)}$, calcula $(${nQ} \circ ${nP})(${k})$`,
        final: fin([['Resultado', r]]),
        errores: [
          err(`Lo has hecho en el otro orden. En $(${nQ} \\circ ${nP})$ primero actúa $${nP}$, la que está más cerca de $x$.`, evaluar(p, evaluar(q, k))),
          err('Componer no es multiplicar: el resultado de una función se mete dentro de la otra.', medio * evaluar(q, k)),
          err(`Ese es solo $${nP}(${k})$. Falta aplicar $${nQ}$.`, medio),
          err('Componer no es sumar: el resultado de una función se mete dentro de la otra.', medio + evaluar(q, k)),
        ],
        pasos: [
          opc('¿Qué función se aplica primero?', [`$${nP}$`, `$${nQ}$`], 'La que está más cerca de la $x$.', `$(${nQ} \\circ ${nP})(${k}) = ${nQ}(${nP}(${k}))$: primero $${nP}$.`),
          num(`Calcula $${nP}(${k})$`, [[`$${nP}(${k})$`, medio]], `Cambia $x$ por ${k}.`, `$${nP}(${k}) = ${sust(p, k)} = ${medio}$`),
          num(`Mete ese resultado en $${nQ}$`, [['Resultado', r]], `Cambia la $x$ de $${nQ}$ por ${medio}.`, `$${nQ}(${medio}) = ${sust(q, medio)} = ${r}$`),
        ],
      }
    }

    const { a, d, x0, k, b } = repetir(
      () => {
        const a = noCero(-4, 5), d = noCero(-5, 5), x0 = ent(-5, 6), k = ent(-5, 6)
        return { a, d, x0, k, b: k * (x0 + d) - a * x0 }
      },
      ({ a, d, x0, k, b }) => k !== a && x0 + d !== 0 && b !== 0 && b !== a * d && Math.abs(b) <= 15 && k !== 0 && x0 !== k && k + d !== 0,
    )
    const fk = (a * k + b) / (k + d)
    return {
      enunciado: R`Si $f(x) = \frac{${poli([a, b])}}{${poli([1, d])}}$, calcula $f^{-1}(${k})$`,
      final: fin([[R`$f^{-1}(${k})$`, x0]]),
      errores: [
        err(`Eso es $f(${k})$. Se busca al revés: qué $x$ da ${k}.`, fk),
        err(R`$f^{-1}$ es la función inversa, no $\frac{1}{f(x)}$.`, 1 / fk),
        err('Revisa los signos al despejar la $x$.', -x0),
      ],
      pasos: [
        opc(
          `$f^{-1}(${k})$ es el valor de $x$ que cumple…`,
          [`$f(x) = ${k}$`, `$x = f(${k})$`, R`$\frac{1}{f(x)} = ${k}$`],
          'La inversa hace el camino de vuelta.',
          `Buscamos la $x$ que da ${k}: $\\frac{${poli([a, b])}}{${poli([1, d])}} = ${k}$`,
        ),
        num(
          R`Quita el denominador y agrupa: $\square\,x = \square$`,
          [['Número con $x$', a - k], ['Número', k * d - b]],
          `Multiplica: $${poli([a, b])} = ${k}(${poli([1, d])})$. Deja las $x$ a la izquierda.`,
          `$${poli([a, b])} = ${poli([k, k * d])} \\Rightarrow ${poli([a - k, 0])} = ${k * d - b}$`,
        ),
        num('Despeja', [['x', x0]], 'Divide.', `$x = ${new Q(k * d - b, a - k).tex}$, así que $f^{-1}(${k}) = ${x0}$. Comprueba que $f(${x0}) = ${k}$.`),
      ],
    }
  },
  conceptos: [
    concepto(
      '$f(-x) = f(x)$ para todo $x$. ¿Qué simetría tiene la gráfica?',
      ['Respecto al eje $y$ (función par)', 'Respecto al origen (función impar)', 'Respecto al eje $x$'],
      'Piensa en $y = x^2$.',
      'Da lo mismo a la izquierda que a la derecha, así que el eje $y$ hace de espejo.',
    ),
    concepto(
      '¿Qué función tiene inversa en todo su dominio?',
      ['$y = x^3$', '$y = x^2$', R`$y = \cos x$`],
      'Tiene inversa si nunca repite un valor de $y$.',
      '$x^2$ y $\\cos x$ repiten valores ($2^2 = (-2)^2$): al volver no sabrías a cuál ir. $x^3$ no repite.',
    ),
  ],
}
