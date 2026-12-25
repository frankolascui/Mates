import type { Leccion } from '../../tipos'
import { ent, noCero, mcm, repetir } from '../../mates'
import { num, opc, cx, lin, fin, err } from '../ayudas'

const p = (n: number) => (n < 0 ? `(${n})` : String(n))

export const sistemas: Leccion = {
  id: 'sistemas',
  simbolo: '\\{',
  titulo: 'Sistemas de ecuaciones lineales',
  resumen: 'Sustitución, igualación y reducción. Tipos de sistemas.',
  habilidades: ['Reducción directa', 'Reducción multiplicando', 'Reducción con las dos'],
  teoria: [
    {
      titulo: 'Qué es resolver un sistema',
      figura: 'sistema',
      texto:
        'Buscar los valores de $x$ e $y$ que cumplen **las dos ecuaciones a la vez**. Cada ecuación es una recta; la solución es el punto donde se cortan.\n\nIdea de todos los métodos: **eliminar una incógnita** para quedarte con una ecuación de primer grado, que ya sabes resolver.',
      comprueba: {
        pregunta: '¿Es $x = 2,\\ y = 1$ solución de $\\begin{cases} x + y = 3 \\\\ x - 2y = 1 \\end{cases}$?',
        opciones: ['No, solo cumple la primera', 'Sí, cumple las dos', 'No, no cumple ninguna'],
        porque: '$2 + 1 = 3$ sí, pero $2 - 2\\cdot 1 = 0$, no 1. Tiene que cumplir las dos a la vez.',
      },
    },
    {
      titulo: 'Reducción (el que más usarás)',
      texto:
        '1. Elige qué incógnita eliminar (por ejemplo, la $y$).\n2. Multiplica cada ecuación por un número para que los coeficientes de $y$ sean **opuestos** (como $6y$ y $-6y$). Usa el mcm.\n3. **Suma** las dos ecuaciones: la $y$ desaparece.\n4. Resuelve la $x$.\n5. **Sustituye** la $x$ en una ecuación original para sacar la $y$.\n\nEs el método que usarás en 2º de Bachillerato con 3 incógnitas (Gauss).',
      comprueba: {
        pregunta: 'Tienes $2y$ en una ecuación y $-3y$ en la otra. ¿Por qué multiplicas para eliminar la $y$?',
        opciones: ['La 1ª por 3 y la 2ª por 2', 'La 1ª por 2 y la 2ª por 3', 'Las dos por 6'],
        porque: 'Así quedan $6y$ y $-6y$, que al sumar se van. 6 es el mcm de 2 y 3.',
      },
    },
    {
      titulo: 'Ejemplo de reducción',
      texto:
        '$$\\begin{cases} 2x + 3y = 7 \\\\ x - y = 1 \\end{cases}$$\n\nQuiero eliminar la $y$: tengo $3y$ y $-y$. Multiplico la 2ª por 3: $3x - 3y = 3$.\n\nSumo con la 1ª: $(2x + 3x) + (3y - 3y) = 7 + 3 \\Rightarrow 5x = 10 \\Rightarrow x = 2$.\n\nSustituyo en $x - y = 1$: $2 - y = 1 \\Rightarrow y = 1$.',
      comprueba: {
        pregunta: 'Ya sabes que $x = 2$. ¿Qué falta?',
        opciones: ['Sustituir en una ecuación original para sacar la $y$', 'Nada, ya está resuelto', 'Volver a hacer reducción desde el principio'],
        porque: 'La solución de un sistema es una pareja: hacen falta $x$ e $y$.',
      },
    },
    {
      titulo: 'Sustitución e igualación',
      texto:
        '**Sustitución**: despeja una incógnita en una ecuación y sustitúyela en la otra. Cómodo cuando alguna incógnita tiene coeficiente 1.\n\n**Igualación**: despeja la misma incógnita en las dos y iguala.\n\nTodos los métodos dan la misma solución: elige el que dé cuentas más fáciles.',
      comprueba: {
        pregunta: 'En $\\begin{cases} y = 2x + 1 \\\\ 3x + y = 11 \\end{cases}$, ¿qué método sale solo?',
        opciones: ['Sustitución', 'Igualación', 'Ninguno'],
        porque: 'La $y$ ya está despejada: se mete en la segunda y queda $3x + 2x + 1 = 11$.',
      },
    },
    {
      titulo: 'Tipos de sistemas',
      texto:
        '- **Compatible determinado**: una solución (las rectas se cortan en un punto).\n- **Compatible indeterminado**: infinitas soluciones (es la misma recta).\n- **Incompatible**: ninguna solución (rectas paralelas). Al reducir te sale algo imposible como $0 = 5$.',
      comprueba: {
        pregunta: 'Al reducir un sistema te sale $0 = 0$. ¿Cómo es?',
        opciones: ['Compatible indeterminado', 'Incompatible', 'Compatible determinado'],
        porque: '$0 = 0$ siempre es verdad: las dos ecuaciones son la misma recta y hay infinitas soluciones.',
      },
    },
  ],
  ejemplo: {
    enunciado: 'Resuelve $\\begin{cases} 3x + 2y = 4 \\\\ 2x - y = 5 \\end{cases}$',
    pasos: [
      '**Elegir**: elimino la $y$. Tengo $2y$ y $-y$: multiplico la 2ª por 2.',
      '**Multiplicar**: $2\\cdot(2x - y) = 2\\cdot 5 \\Rightarrow 4x - 2y = 10$',
      '**Sumar** con la 1ª: $3x + 4x + 2y - 2y = 4 + 10 \\Rightarrow 7x = 14$',
      '**Resolver**: $x = 2$',
      '**Sustituir** en $2x - y = 5$: $4 - y = 5 \\Rightarrow y = -1$',
      '**Comprobar** en la 1ª: $3\\cdot 2 + 2\\cdot(-1) = 4$ ✓',
    ],
  },
  generar(nivel) {
    const x = ent(-5, 5), y = ent(-5, 5)
    if (nivel === 1) {
      return {
        enunciado: `Resuelve: $\\begin{cases} x + y = ${x + y} \\\\ x - y = ${x - y} \\end{cases}$`,
        final: fin([['$x$', x], ['$y$', y]]),
        errores: [
          err('Tienes los dos números, pero cambiados: has puesto la $x$ en la $y$.', y, x),
          err('Al sumar queda $2x$: falta dividir entre 2.', 2 * x, x + y - 2 * x),
        ],
        pasos: [
          opc(
            '¿Qué pasa si sumas las dos ecuaciones tal cual?',
            ['Se elimina la $y$', 'Se elimina la $x$', 'No se elimina nada'],
            'Mira los coeficientes de $y$: $+y$ y $-y$.',
            '$+y$ y $-y$ son opuestos: al sumar, la $y$ desaparece.',
          ),
          num(
            'Suma las dos ecuaciones. Queda $2x = \\square$',
            [['Número', 2 * x]],
            'Suma lo de la izquierda con lo de la izquierda y lo de la derecha con lo de la derecha.',
            `$(x + x) + (y - y) = ${x + y} + ${p(x - y)} \\Rightarrow 2x = ${2 * x}$`,
          ),
          num('¿Cuánto vale $x$?', [['x', x]], 'Divide entre 2.', `$x = \\frac{${2 * x}}{2} = ${x}$`),
          num(
            '¿Y la $y$?',
            [['y', y]],
            `Sustituye $x = ${x}$ en la primera ecuación.`,
            `$${x} + y = ${x + y} \\Rightarrow y = ${x + y} - ${p(x)} = ${y}$`,
          ),
        ],
      }
    }

    // Reducción. Nivel 2: basta multiplicar una ecuación. Nivel 3: hay que multiplicar las dos.
    const r = nivel === 2 ? 4 : 6
    const { a1, b1, a2, b2 } = repetir(
      () => ({ a1: noCero(-r, r), b1: noCero(-r, r), a2: noCero(-r, r), b2: noCero(-r, r) }),
      ({ a1, b1, a2, b2 }) => {
        const det = a1 * b2 - a2 * b1
        if (det === 0) return false
        const unaSola = Math.abs(b1) === 1 || Math.abs(b2) === 1 || b1 % b2 === 0 || b2 % b1 === 0
        return nivel === 2 ? unaSola : !unaSola && mcm(Math.abs(b1), Math.abs(b2)) <= 12
      },
    )
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y
    // Multiplicadores para que los coeficientes de y queden opuestos
    const L = mcm(Math.abs(b1), Math.abs(b2))
    let m1 = L / Math.abs(b1), m2 = L / Math.abs(b2)
    if (Math.sign(b1) === Math.sign(b2)) m2 = -m2
    const A = m1 * a1 + m2 * a2, C = m1 * c1 + m2 * c2
    const multi = (m: number, a: number, b: number, c: number) =>
      m === 1 ? `$${lin(a, b)} = ${c}$ (se queda igual)` : `$${p(m)}\\cdot(${lin(a, b)}) = ${p(m)}\\cdot ${p(c)} \\Rightarrow ${lin(m * a, m * b)} = ${m * c}$`
    return {
      enunciado: `Resuelve: $\\begin{cases} ${lin(a1, b1)} = ${c1} \\\\ ${lin(a2, b2)} = ${c2} \\end{cases}$`,
      final: fin([['$x$', x], ['$y$', y]]),
      errores: [err('Tienes los dos números, pero cambiados: has puesto la $x$ en la $y$.', y, x)],
      pasos: [
        num(
          `Vamos a eliminar la $y$. ¿Por qué número multiplicas cada ecuación para que la $y$ quede como $${cx(m1 * b1, 'y')}$ en la 1ª y $${cx(m2 * b2, 'y')}$ en la 2ª?`,
          [['1ª ecuación', m1], ['2ª ecuación', m2]],
          `Divide el coeficiente que quieres entre el que tienes: ${m1 * b1} : ${p(b1)} y ${m2 * b2} : ${p(b2)}. Si una ecuación no cambia, su número es 1.`,
          `Queremos $${cx(m1 * b1, 'y')}$ y $${cx(m2 * b2, 'y')}$ (${L} es el mcm de ${Math.abs(b1)} y ${Math.abs(b2)}):\n` + multi(m1, a1, b1, c1) + '\n' + multi(m2, a2, b2, c2),
        ),
        num(
          'Suma las dos ecuaciones nuevas. Queda $\\square\\, x = \\square$',
          [['Coeficiente de x', A], ['Número', C]],
          'Suma las $x$ con las $x$ y los números con los números. Las $y$ se van.',
          `$(${cx(m1 * a1)} ${m2 * a2 < 0 ? '-' : '+'} ${cx(Math.abs(m2 * a2))}) = ${m1 * c1} + ${p(m2 * c2)} \\Rightarrow ${cx(A)} = ${C}$`,
        ),
        num('¿Cuánto vale $x$?', [['x', x]], `Divide ${C} entre ${A}.`, `$x = \\frac{${C}}{${A}} = ${x}$`),
        num(
          '¿Y la $y$?',
          [['y', y]],
          `Sustituye $x = ${x}$ en la primera ecuación y despeja $y$.`,
          `$${a1}\\cdot ${p(x)} ${b1 < 0 ? '-' : '+'} ${cx(Math.abs(b1), 'y')} = ${c1} \\Rightarrow ${cx(b1, 'y')} = ${c1 - a1 * x} \\Rightarrow y = ${y}$`,
        ),
      ],
    }
  },
  conceptos: [
    {
      enunciado: '¿De qué tipo es $\\begin{cases} x + y = 3 \\\\ 2x + 2y = 5 \\end{cases}$?',
      pasos: [
        opc(
          'Elige',
          ['Incompatible (sin solución)', 'Compatible determinado', 'Compatible indeterminado'],
          'Multiplica la primera por 2 y compara con la segunda.',
          'La 1ª por 2 da $2x + 2y = 6$, pero la 2ª dice que $2x + 2y = 5$. Imposible: son rectas paralelas.',
        ),
      ],
    },
    {
      enunciado: '¿De qué tipo es $\\begin{cases} x - y = 2 \\\\ 3x - 3y = 6 \\end{cases}$?',
      pasos: [
        opc(
          'Elige',
          ['Compatible indeterminado', 'Incompatible', 'Compatible determinado'],
          'Compara la segunda con la primera multiplicada por 3.',
          'La 2ª es la 1ª multiplicada por 3: es la misma recta, infinitas soluciones.',
        ),
      ],
    },
  ],
}
