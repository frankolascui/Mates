import type { Ejercicio, Leccion } from '../../tipos'
import { Q, elegir, ent, evaluar, noCero, poli, repetir, sig } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, lineas, par, parrafos, tarjeta } from './util'

const derivar = (c: number[]) => c.slice(0, -1).map((x, i) => x * (c.length - 1 - i))
const F = "f'(x)"

export const derivadas: Leccion = {
  id: 'derivadas',
  simbolo: "f'(x)",
  titulo: 'Derivadas',
  resumen: 'Qué mide una derivada y las reglas para calcularla.',
  habilidades: ['Derivar polinomios', 'Reglas del producto y del cociente', 'Regla de la cadena'],
  teoria: [
    tarjeta(
      'La derivada mide a qué ritmo cambia',
      parrafos(
        "$f'(a)$ es la **pendiente de la recta tangente** a la gráfica en $x = a$: cuánto sube la función en ese instante.",
        'Se obtiene con la pendiente entre dos puntos cada vez más cercanos:',
        R`$$f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}$$`,
        'Positiva: la función sube. Negativa: baja. Cero: la tangente es horizontal.',
      ),
      "Si $f'(3) = -2$, ¿qué hace la función en $x = 3$?",
      ['Baja', 'Vale $-2$', 'Corta el eje $x$'],
      'La derivada habla de la pendiente, no de la altura. Pendiente negativa: baja.',
      'tangente',
    ),
    tarjeta(
      'Las reglas básicas',
      parrafos(
        R`$$(x^n)' = n\,x^{n-1}$$`,
        'El exponente baja multiplicando y se le resta 1. Vale también para raíces y fracciones: escríbelas antes como potencia.',
        lineas(
          "- Número solo: $(5)' = 0$",
          "- Número por función: $(5x^3)' = 5\\cdot 3x^2 = 15x^2$",
          "- Suma: término a término.",
          R`- $(e^x)' = e^x \qquad (\ln x)' = \frac{1}{x}$`,
          R`- $(\text{sen}\,x)' = \cos x \qquad (\cos x)' = -\text{sen}\,x$`,
        ),
      ),
      '¿Cuál es la derivada de $x^4 - 3x + 7$?',
      ['$4x^3 - 3$', '$4x^3 - 3x$', '$4x^3 - 3 + 7$'],
      "$(x^4)' = 4x^3$, $(3x)' = 3$ y la derivada de un número es 0.",
    ),
    tarjeta(
      'Producto y cociente',
      parrafos(
        'La derivada de un producto **no** es el producto de las derivadas:',
        R`$$(f\cdot g)' = f'\cdot g + f\cdot g'$$`,
        R`$$\left(\frac{f}{g}\right)' = \frac{f'\cdot g - f\cdot g'}{g^2}$$`,
        'En el cociente el orden importa: empieza por derivar **el de arriba**.',
      ),
      R`¿Cuál es la derivada de $x\cdot e^x$?`,
      ['$e^x + x\\,e^x$', '$e^x$', '$x\\,e^x$'],
      "$x'\\cdot e^x + x\\cdot(e^x)' = 1\\cdot e^x + x\\,e^x$.",
    ),
    tarjeta(
      'Regla de la cadena: funciones dentro de funciones',
      parrafos(
        'Se deriva **la de fuera, dejando dentro lo mismo**, y se multiplica por **la derivada de lo de dentro**:',
        R`$$\left(f(g(x))\right)' = f'(g(x))\cdot g'(x)$$`,
        lineas(
          R`- $(u^n)' = n\,u^{n-1}\cdot u'$`,
          R`- $(e^u)' = e^u\cdot u'$`,
          R`- $(\ln u)' = \frac{u'}{u}$`,
          R`- $(\sqrt{u})' = \frac{u'}{2\sqrt{u}}$`,
          R`- $(\text{sen}\,u)' = \cos u\cdot u'$`,
        ),
      ),
      '¿Cuál es la derivada de $(3x + 1)^5$?',
      ['$15(3x + 1)^4$', '$5(3x + 1)^4$', '$5\\cdot 3^4$'],
      'Fuera: $5(3x + 1)^4$. Dentro: 3. Se multiplican.',
    ),
  ],
  ejemplo: {
    enunciado: R`Deriva $f(x) = x^2\cdot\ln(3x + 1)$`,
    pasos: [
      R`**Estructura**: es un producto, $x^2$ por $\ln(3x + 1)$, y en el logaritmo hay una cadena.`,
      "**Derivada del primero**: $(x^2)' = 2x$",
      R`**Derivada del segundo** (cadena): $\left(\ln(3x + 1)\right)' = \frac{3}{3x + 1}$`,
      R`**Producto**: $f'(x) = 2x\cdot\ln(3x + 1) + x^2\cdot\frac{3}{3x + 1}$`,
      R`**Limpio**: $f'(x) = 2x\ln(3x + 1) + \frac{3x^2}{3x + 1}$`,
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const { c, x0 } = repetir(
        () => ({ c: [noCero(-3, 3), noCero(-5, 5), noCero(-7, 7), noCero(-9, 9)], x0: elegir([-2, -1, 1, 2, 3]) }),
        ({ c, x0 }) => Math.abs(evaluar(derivar(c), x0)) <= 60,
      )
      const d = derivar(c), v = evaluar(d, x0)
      return {
        enunciado: `Si $f(x) = ${poli(c)}$, calcula $f'(${x0})$`,
        final: fin([[`$f'(${x0})$`, v]]),
        errores: [
          err(`Ese es $f(${x0})$. Primero hay que derivar y después sustituir.`, evaluar(c, x0)),
          err('La derivada de un número solo es 0: el término independiente desaparece.', v + c[3]),
          err('Al derivar, además de bajar el exponente hay que restarle 1.', 3 * c[0] * x0 ** 3 + 2 * c[1] * x0 ** 2 + c[2] * x0),
          err('Has restado 1 a los exponentes, pero falta que el exponente baje multiplicando.', c[0] * x0 ** 2 + c[1] * x0 + c[2]),
        ].filter((e) => e.valores[0] !== v),
        pasos: [
          num(
            R`Deriva: $f'(x) = \square\,x^2 + \square\,x + \square$`,
            [['Con $x^2$', d[0]], ['Con $x$', d[1]], ['Número', d[2]]],
            'El exponente baja multiplicando y se le resta 1.',
            `$${F} = ${poli(d)}$`,
          ),
          num(
            `Sustituye $x = ${x0}$`,
            [[`$f'(${x0})$`, v]],
            'Cuidado: el cuadrado de un negativo es positivo.',
            `$f'(${x0}) = ${d[0]}\\cdot ${x0 * x0} + ${par(d[1])}\\cdot ${par(x0)} + ${par(d[2])} = ${v}$`,
          ),
        ],
      }
    }

    if (nivel === 2) {
      const tipo = elegir(['cociente', 'cociente', 'exp', 'log'] as const)
      if (tipo === 'cociente') {
        const { a, b, d, x0 } = repetir(
          () => ({ a: noCero(-5, 5), b: noCero(-7, 7), d: noCero(-5, 5), x0: ent(-4, 4) }),
          ({ a, b, d, x0 }) => a * d !== b && x0 + d !== 0 && Math.abs(x0 + d) <= 4 && Math.abs(a * d - b) <= 25,
        )
        const k = a * d - b, g = x0 + d, r = new Q(k, g * g)
        return {
          enunciado: R`Si $f(x) = \frac{${poli([a, b])}}{${poli([1, d])}}$, calcula $f'(${x0})$`,
          final: fin([[`$f'(${x0})$`, r.valor]]),
          errores: [
            err('No se puede derivar arriba y abajo por separado: hay que usar la regla del cociente.', a),
            err('Falta dividir entre el denominador al cuadrado.', k),
            err('Abajo va el denominador **al cuadrado**.', k / g),
            err("El orden de la resta está cambiado: es $f'g - fg'$.", -r.valor),
          ].filter((e) => Math.abs(e.valores[0] - r.valor) > 1e-6),
          pasos: [
            opc(
              'Aplica la regla del cociente',
              [
                R`$\frac{${a}\cdot(${poli([1, d])}) - (${poli([a, b])})\cdot 1}{(${poli([1, d])})^2}$`,
                R`$\frac{(${poli([a, b])})\cdot 1 - ${par(a)}\cdot(${poli([1, d])})}{(${poli([1, d])})^2}$`,
                R`$\frac{${a}\cdot(${poli([1, d])}) + (${poli([a, b])})\cdot 1}{(${poli([1, d])})^2}$`,
              ],
              R`$\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^2}$`,
              'Derivada de arriba por abajo, menos arriba por derivada de abajo, entre abajo al cuadrado.',
            ),
            num('Simplifica la parte de arriba', [['Arriba', k]], 'Quita paréntesis: las $x$ se van.', `$${poli([a, a * d])} - (${poli([a, b])}) = ${k}$`),
            num(
              `Sustituye $x = ${x0}$`,
              [[`$f'(${x0})$`, r.valor]],
              R`$f'(x) = \frac{${k}}{(${poli([1, d])})^2}$`,
              R`$f'(${x0}) = \frac{${k}}{${par(g)}^2} = \frac{${k}}{${g * g}}${r.d === g * g ? '' : ` = ${r.tex}`}$`,
            ),
          ],
        }
      }
      // (ax + b)·e^x en 0, o (ax + b)·ln x en 1
      const { a, b } = repetir(() => ({ a: noCero(-6, 7), b: noCero(-7, 7) }), ({ a, b }) => a + b !== 0 && a !== b)
      const exp = tipo === 'exp'
      const x0 = exp ? 0 : 1
      const g = exp ? 'e^x' : R`\ln x`, dg = exp ? 'e^x' : R`\frac{1}{x}`
      const [f0, v1] = exp ? [b, a] : [a + b, 0]
      const v = v1 + f0
      return {
        enunciado: `Si $f(x) = (${poli([a, b])})\\cdot ${g}$, calcula $f'(${x0})$`,
        final: fin([[`$f'(${x0})$`, v]]),
        errores: [
          err('La derivada de un producto no es el producto de las derivadas: son dos sumandos.', a),
          err('Te falta uno de los dos sumandos de la regla del producto.', exp ? b : a + 2 * b),
          err('Los dos sumandos se suman; el signo menos es del cociente.', v1 - f0),
        ].filter((e) => e.valores[0] !== v),
        pasos: [
          opc(
            'Aplica la regla del producto',
            [`$${a}\\cdot ${g} + (${poli([a, b])})\\cdot ${dg}$`, `$${a}\\cdot ${dg}$`, `$${a}\\cdot ${g} - (${poli([a, b])})\\cdot ${dg}$`],
            "$(f\\cdot g)' = f'g + fg'$",
            `Derivada del primero por el segundo, más el primero por la derivada del segundo.`,
          ),
          num(
            `Sustituye $x = ${x0}$ en cada sumando`,
            [['Primero', v1], ['Segundo', f0]],
            exp ? '$e^0 = 1$' : R`$\ln 1 = 0$`,
            exp ? `$${a}\\cdot 1 = ${a}$ y $${b}\\cdot 1 = ${b}$` : `$${a}\\cdot 0 = 0$ y $(${a} ${sig(b)})\\cdot 1 = ${f0}$`,
          ),
          num('Suma', [[`$f'(${x0})$`, v]], 'Los dos sumandos juntos.', `$f'(${x0}) = ${v1} + ${par(f0)} = ${v}$`),
        ],
      }
    }

    // Regla de la cadena: lo de fuera, lo de dentro y un punto en el que sale limpio
    const cadena = (d: {
      f: string
      x0: number
      dentro: number[]
      fuera: [string, string, string]
      reglaTex: string
      sust: string
      v: Q
      sinDentro: number
    }): Ejercicio => {
      const u = derivar(d.dentro), u0 = evaluar(u, d.x0)
      return {
        enunciado: `Si $f(x) = ${d.f}$, calcula $f'(${d.x0})$`,
        final: fin([[`$f'(${d.x0})$`, d.v.valor]]),
        errores: [
          err('Falta multiplicar por la derivada de lo de dentro.', d.sinDentro),
          err('Falta derivar la función de fuera: solo has derivado lo de dentro.', u0),
          err('Revisa el signo.', -d.v.valor),
        ].filter((e) => Math.abs(e.valores[0] - d.v.valor) > 1e-6),
        pasos: [
          num(
            `Lo de dentro es $u = ${poli(d.dentro)}$. ¿Cuánto vale $u'(${d.x0})$?`,
            [["$u'$", u0]],
            'Deriva lo de dentro y sustituye.',
            `$u' = ${poli(u)}$, y en $x = ${d.x0}$ vale ${u0}`,
          ),
          opc('¿Cuál es la derivada completa?', d.fuera, 'La de fuera, dejando lo de dentro igual, por la derivada de lo de dentro.', d.reglaTex),
          num(`Sustituye $x = ${d.x0}$`, [[`$f'(${d.x0})$`, d.v.valor]], 'Calcula primero lo de dentro.', d.sust),
        ],
      }
    }
    const tipo = elegir(['potencia', 'log', 'raiz', 'exp'] as const)
    if (tipo === 'potencia') {
      const n = elegir([3, 4, 5])
      const { a, b, x0 } = repetir(() => ({ a: elegir([-3, -2, 2, 3, 4]), b: noCero(-7, 7), x0: ent(-3, 3) }), ({ a, b, x0 }) => [1, -1, 2, -2].includes(a * x0 + b))
      const u0 = a * x0 + b, U = poli([a, b]), pot = u0 ** (n - 1)
      return cadena({
        f: `(${U})^${n}`,
        x0,
        dentro: [a, b],
        fuera: [`$${n}(${U})^{${n - 1}}\\cdot ${par(a)}$`, `$${n}(${U})^{${n - 1}}$`, `$${n}\\cdot ${par(a)}^{${n - 1}}$`],
        reglaTex: `$f'(x) = ${n}(${U})^{${n - 1}}\\cdot ${par(a)} = ${n * a}(${U})^{${n - 1}}$`,
        sust: `Dentro queda ${u0}: $f'(${x0}) = ${n * a}\\cdot ${par(u0)}^{${n - 1}} = ${n * a * pot}$`,
        v: new Q(n * a * pot),
        sinDentro: n * pot,
      })
    }
    if (tipo === 'log') {
      const { c, x0 } = repetir(() => ({ c: ent(1, 9), x0: noCero(-4, 4) }), ({ c, x0 }) => new Q(2 * x0, x0 * x0 + c).d <= 13)
      const U = poli([1, 0, c]), u0 = x0 * x0 + c, v = new Q(2 * x0, u0)
      return cadena({
        f: R`\ln(${U})`,
        x0,
        dentro: [1, 0, c],
        fuera: [R`$\frac{2x}{${U}}$`, R`$\frac{1}{${U}}$`, R`$\frac{1}{2x}$`],
        reglaTex: R`$\left(\ln u\right)' = \frac{u'}{u}$, así que $f'(x) = \frac{2x}{${U}}$`,
        sust: R`$f'(${x0}) = \frac{${2 * x0}}{${u0}}${v.d === u0 ? '' : ` = ${v.tex}`}$`,
        v,
        sinDentro: 1 / u0,
      })
    }
    if (tipo === 'raiz') {
      const [x, c, h] = elegir([[4, 9, 5], [3, 16, 5], [6, 64, 10], [8, 36, 10], [12, 25, 13], [5, 144, 13]])
      const x0 = x * elegir([1, -1])
      const U = poli([1, 0, c])
      return cadena({
        f: R`\sqrt{${U}}`,
        x0,
        dentro: [1, 0, c],
        fuera: [R`$\frac{2x}{2\sqrt{${U}}}$`, R`$\frac{1}{2\sqrt{${U}}}$`, R`$\sqrt{2x}$`],
        reglaTex: R`$\left(\sqrt{u}\right)' = \frac{u'}{2\sqrt{u}}$, así que $f'(x) = \frac{2x}{2\sqrt{${U}}} = \frac{x}{\sqrt{${U}}}$`,
        sust: R`$f'(${x0}) = \frac{${x0}}{\sqrt{${h * h}}} = \frac{${x0}}{${h}}${new Q(x0, h).d === h ? '' : ` = ${new Q(x0, h).tex}`}$`,
        v: new Q(x0, h),
        sinDentro: 1 / (2 * h),
      })
    }
    // e^(x² + bx) en un punto donde el exponente vale 0
    const x0 = noCero(-5, 5), b = -x0
    const U = poli([1, b, 0])
    return cadena({
      f: `e^{${U}}`,
      x0,
      dentro: [1, b, 0],
      fuera: [`$e^{${U}}\\cdot(${poli([2, b])})$`, `$e^{${U}}$`, `$e^{${poli([2, b])}}$`],
      reglaTex: `$f'(x) = e^{${U}}\\cdot(${poli([2, b])})$: la exponencial se queda igual.`,
      sust: `El exponente vale 0 y $e^0 = 1$: $f'(${x0}) = 1\\cdot ${par(x0)} = ${x0}$`,
      v: new Q(x0),
      sinDentro: 1,
    })
  },
  conceptos: [
    concepto(
      R`¿Cuál es la derivada de $\frac{1}{x^2}$?`,
      [R`$-\frac{2}{x^3}$`, R`$\frac{1}{2x}$`, R`$-\frac{2}{x}$`],
      'Escríbelo como potencia: $x^{-2}$.',
      R`$(x^{-2})' = -2x^{-3} = -\frac{2}{x^3}$. Restar 1 a $-2$ da $-3$.`,
    ),
    concepto(
      '¿Es derivable $f(x) = |x|$ en $x = 0$?',
      ['No, tiene un pico', 'Sí, y vale 0', 'Sí, porque es continua'],
      '¿Qué pendiente tiene justo a la izquierda y justo a la derecha?',
      'La pendiente es $-1$ por la izquierda y $1$ por la derecha. Es continua, pero eso no basta para ser derivable.',
    ),
  ],
}
