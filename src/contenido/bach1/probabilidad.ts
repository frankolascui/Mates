import type { Leccion } from '../../tipos'
import { Q, elegir, ent, limpia, repetir, simplificando } from '../../mates'
import { err, fin, num, opc } from '../ayudas'
import { R, concepto, dec, lineas, parrafos, tarjeta } from './util'

export const probabilidad: Leccion = {
  id: 'probabilidad',
  simbolo: R`A\cap B`,
  titulo: 'Probabilidad',
  resumen: 'Unión, condicionada, probabilidad total y Bayes.',
  habilidades: ['Unión de sucesos', 'Probabilidad condicionada', 'Probabilidad total y Bayes'],
  teoria: [
    tarjeta(
      'Unión, intersección y contrario',
      parrafos(
        lineas(
          R`- $A \cup B$: ocurre **al menos uno**.`,
          R`- $A \cap B$: ocurren **los dos**.`,
          R`- $\overline{A}$: **no** ocurre $A$. $P(\overline{A}) = 1 - P(A)$.`,
        ),
        R`$$P(A \cup B) = P(A) + P(B) - P(A \cap B)$$`,
        'Se resta la intersección porque, al sumar, los casos en que ocurren los dos se han contado dos veces.',
      ),
      R`$P(A) = 0{,}5$, $P(B) = 0{,}4$ y $P(A \cap B) = 0{,}2$. ¿Cuánto vale $P(A \cup B)$?`,
      ['$0{,}7$', '$0{,}9$', '$0{,}2$'],
      '$0{,}5 + 0{,}4 - 0{,}2 = 0{,}7$.',
    ),
    tarjeta(
      'Condicionada: cambia el total',
      parrafos(
        R`$P(A \mid B)$ es la probabilidad de $A$ **sabiendo que ha ocurrido $B$**. Ya solo cuentan los casos de $B$:`,
        R`$$P(A \mid B) = \frac{P(A \cap B)}{P(B)}$$`,
        R`En una tabla: quédate con la fila o columna de $B$ y divide dentro de ella.`,
        R`$A$ y $B$ son **independientes** si saber $B$ no cambia nada: $P(A \mid B) = P(A)$, o lo que es lo mismo, $P(A \cap B) = P(A)\cdot P(B)$.`,
      ),
      'De 10 alumnos con gafas, 4 son zurdos. En clase hay 30 personas. Si alguien lleva gafas, ¿qué probabilidad hay de que sea zurdo?',
      [R`$\frac{4}{10}$`, R`$\frac{4}{30}$`, R`$\frac{10}{30}$`],
      'Sabiendo que lleva gafas, el total ya no es 30, sino 10.',
    ),
    tarjeta(
      'Árboles: probabilidad total y Bayes',
      parrafos(
        'Cuando algo pasa por etapas, dibuja un árbol: **se multiplica a lo largo de una rama y se suman las ramas que interesan**.',
        '**Probabilidad total**: suma de todas las ramas que acaban en $D$.',
        R`$$P(D) = P(A)\cdot P(D \mid A) + P(B)\cdot P(D \mid B)$$`,
        '**Bayes**: ya ha pasado $D$ y preguntan de qué rama vino. Es esa rama entre el total:',
        R`$$P(A \mid D) = \frac{P(A)\cdot P(D \mid A)}{P(D)}$$`,
      ),
      'Las ramas que acaban en defecto valen 0,03 (máquina A) y 0,01 (máquina B). Una pieza sale defectuosa. ¿Probabilidad de que sea de A?',
      ['$0{,}75$', '$0{,}03$', '$0{,}04$'],
      R`$\frac{0{,}03}{0{,}03 + 0{,}01} = 0{,}75$.`,
    ),
  ],
  ejemplo: {
    enunciado: 'El 60 % de las piezas las hace la máquina A y el resto la B. Fallan el 2 % de las de A y el 7 % de las de B. Si una pieza falla, ¿qué probabilidad hay de que sea de A?',
    pasos: [
      R`**Rama A y falla**: $0{,}6\cdot 0{,}02 = 0{,}012$`,
      R`**Rama B y falla**: $0{,}4\cdot 0{,}07 = 0{,}028$`,
      R`**Total de fallos**: $0{,}012 + 0{,}028 = 0{,}04$`,
      R`**Bayes**: $P(A \mid \text{falla}) = \frac{0{,}012}{0{,}04} = 0{,}3$`,
      '**Leerlo**: A hace más piezas, pero solo el 30 % de las defectuosas.',
    ],
  },
  generar(nivel) {
    if (nivel === 1) {
      const { a, b, i } = repetir(
        () => ({ a: 5 * ent(4, 15), b: 5 * ent(4, 15), i: 5 * ent(1, 9) }),
        ({ a, b, i }) => i < a && i < b && a + b - i < 100 && a !== b && a + b - i !== 50,
      )
      const u = a + b - i
      const [A, B, I, U, N] = [a, b, i, u, 100 - u].map((x) => dec(x / 100, 2))
      const [x, y] = elegir([
        ['estudie inglés', 'estudie francés'],
        ['juegue al fútbol', 'juegue al baloncesto'],
        ['haya visto la película', 'haya leído el libro'],
      ])
      return {
        enunciado: `En un grupo, la probabilidad de que una persona ${x} ($A$) es $${A}$, de que ${y} ($B$) es $${B}$ y de las dos cosas, $${I}$. Calcula la probabilidad de que cumpla **al menos una** y la de que no cumpla **ninguna**`,
        final: fin([['Al menos una', u / 100, 'decimal'], ['Ninguna', (100 - u) / 100, 'decimal']]),
        errores: [
          err('Has contado dos veces a los que cumplen las dos cosas: hay que restar la intersección.', (a + b) / 100, (100 - a - b) / 100),
          err('Eso es cumplir exactamente una. «Al menos una» incluye también a los que cumplen las dos.', (a + b - 2 * i) / 100, (100 - a - b + 2 * i) / 100),
          err('Has multiplicado las probabilidades. La unión se calcula sumando y restando la intersección.', (a * b) / 10000, 1 - (a * b) / 10000),
        ],
        pasos: [
          opc(
            '¿Qué es «al menos una»?',
            [R`$P(A \cup B)$`, R`$P(A \cap B)$`, R`$P(\overline{A})$`],
            'Una, la otra o las dos.',
            R`$P(A \cup B) = P(A) + P(B) - P(A \cap B)$`,
          ),
          num('Calcúlala', [['Al menos una', u / 100]], 'Suma las dos y resta la intersección.', `$${A} + ${B} - ${I} = ${U}$`),
          num('¿Y ninguna?', [['Ninguna', (100 - u) / 100]], 'Es lo contrario de «al menos una».', `$1 - ${U} = ${N}$`),
        ],
      }
    }

    if (nivel === 2) {
      const { cA, cB, gA, gB } = repetir(
        () => ({ cA: ent(8, 30), cB: ent(8, 30), gA: ent(2, 20), gB: ent(2, 20) }),
        ({ cA, cB, gA, gB }) => gA < cA && gB < cB && (cA + cB) % 5 === 0 && limpia(new Q(cA - gA, cA + cB - gA - gB), 12, 15) && cA !== cB,
      )
      const N = cA + cB, g = gA + gB
      const sinG = N - g, sinA = cA - gA
      const r = new Q(sinA, sinG)
      return {
        enunciado: `En una clase de ${N} alumnos hay ${cA} chicas. Llevan gafas ${g} alumnos, y ${gA} de ellos son chicas. Se elige al azar a alguien que **no lleva gafas**. ¿Qué probabilidad hay de que sea chica?`,
        final: fin([['Probabilidad', r.valor]]),
        errores: [
          err('Has dividido entre toda la clase. Como ya sabes que no lleva gafas, el total son solo los que no llevan.', sinA / N),
          err('Está al revés: eso es la probabilidad de no llevar gafas sabiendo que es chica.', sinA / cA),
          err('Esa es la probabilidad de ser chica entre los que **sí** llevan gafas.', gA / g),
          err('Esa es la probabilidad de ser chica en toda la clase, sin usar que no lleva gafas.', cA / N),
        ].filter((e) => Math.abs(e.valores[0] - r.valor) > 1e-6),
        pasos: [
          num('¿Cuántos alumnos no llevan gafas?', [['Sin gafas', sinG]], 'El total menos los que llevan.', `$${N} - ${g} = ${sinG}$. Este es el nuevo total.`),
          num('¿Cuántas chicas no llevan gafas?', [['Chicas sin gafas', sinA]], 'Las chicas menos las que llevan gafas.', `$${cA} - ${gA} = ${sinA}$`),
          num(
            'Calcula la probabilidad (puedes escribir la fracción)',
            [['Probabilidad', r.valor]],
            'Chicas sin gafas entre todos los que no llevan gafas.',
            R`$P(\text{chica} \mid \text{sin gafas}) = \frac{${sinA}}{${sinG}}${simplificando(sinA, sinG)}$`,
          ),
        ],
      }
    }

    const { pA, dA, dB } = repetir(
      () => ({ pA: 10 * ent(2, 8), dA: ent(1, 10), dB: ent(1, 10) }),
      ({ pA, dA, dB }) => {
        const x = pA * dA, t = x + (100 - pA) * dB
        return dA !== dB && pA !== 50 && new Q(x, t).d <= 10
      },
    )
    const pB = 100 - pA, a = pA * dA, b = pB * dB, t = a + b
    const [PA, PB, DA, DB] = [pA, pB, dA, dB].map((x) => dec(x / 100, 2))
    const [RA, RB, T] = [a, b, t].map((x) => dec(x / 10000))
    const r = new Q(a, t)
    const [reparto, que, suceso] = elegir([
      ['de las piezas las hace la máquina A y el resto, la B', 'son defectuosas', 'una elegida al azar sea defectuosa'],
      ['de los pedidos los reparte la empresa A y el resto, la B', 'llegan tarde', 'uno elegido al azar llegue tarde'],
      ['de las bombillas vienen de la fábrica A y el resto, de la B', 'se funden el primer mes', 'una elegida al azar se funda el primer mes'],
    ])
    return {
      enunciado: `El ${pA} % ${reparto}. De A, el ${dA} % ${que}; de B, el ${dB} %. Calcula la probabilidad de que ${suceso} ($D$) y, si eso ha ocurrido, la de que venga de A`,
      final: fin([['$P(D)$', t / 10000, 'decimal'], [R`$P(A \mid D)$`, r.valor]]),
      errores: [
        err('En la segunda, falta dividir entre $P(D)$: solo cuentan los casos en que ha ocurrido $D$.', t / 10000, a / 10000),
        err('La segunda es al revés: te dan $P(D \\mid A)$ y piden $P(A \\mid D)$.', t / 10000, dA / 100),
        err('La segunda la has calculado para B.', t / 10000, b / t),
        err('No se suman los porcentajes sin más: cada uno se multiplica por el peso de su rama.', (dA + dB) / 100, dA / (dA + dB)),
      ].filter((e) => Math.abs(e.valores[1] - r.valor) > 1e-6 || Math.abs(e.valores[0] - t / 10000) > 1e-6),
      pasos: [
        num(
          'Multiplica a lo largo de cada rama',
          [['Es de A y ocurre $D$', a / 10000], ['Es de B y ocurre $D$', b / 10000]],
          `$${PA}\\cdot ${DA}$ y $${PB}\\cdot ${DB}$`,
          lineas(`A: $${PA}\\cdot ${DA} = ${RA}$`, `B: $${PB}\\cdot ${DB} = ${RB}$`),
        ),
        num('Probabilidad total de $D$', [['$P(D)$', t / 10000]], 'Suma las dos ramas.', `$P(D) = ${RA} + ${RB} = ${T}$`),
        num(
          R`Bayes: $P(A \mid D)$ (puedes escribir la fracción)`,
          [[R`$P(A \mid D)$`, r.valor]],
          'La rama de A entre el total.',
          R`$P(A \mid D) = \frac{${RA}}{${T}} = ${r.tex}$`,
        ),
      ],
    }
  },
  conceptos: [
    concepto(
      R`$P(A) = 0{,}5$, $P(B) = 0{,}4$ y $P(A \cap B) = 0{,}2$. ¿Son independientes?`,
      ['Sí', 'No', 'Son incompatibles'],
      R`Compara $P(A \cap B)$ con $P(A)\cdot P(B)$.`,
      R`$0{,}5\cdot 0{,}4 = 0{,}2$, justo la intersección. No son incompatibles, porque pueden ocurrir a la vez.`,
    ),
    concepto(
      'Has lanzado una moneda 5 veces y ha salido cara las 5. ¿Qué probabilidad hay de cara en la siguiente?',
      [R`$\frac{1}{2}$`, 'Menos de la mitad: ya toca cruz', R`$\frac{1}{64}$`],
      'La moneda no tiene memoria.',
      R`Los lanzamientos son independientes. $\frac{1}{64}$ sería la de seis caras seguidas **antes** de empezar.`,
    ),
  ],
}
