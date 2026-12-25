// Resuelve los problemas que mete el alumno y cuenta el procedimiento línea a línea.
import { Q, mcd, mcm, poli } from './mates'
import { derivar, explicarDerivada, leerExpresion, polinomioEntero, tex } from './expresion'

export type Resuelto = { resultado: string; pasos: string[]; aviso?: string }

const R = String.raw
const cero = new Q(0)

/** Como leerNumero, pero sin perder exactitud: 0,1 es 1/10. null si no se entiende o es enorme. */
export function leerQ(texto: string): Q | null {
  const partes = texto.replace(/\s/g, '').replace(/−/g, '-').replace(/,/g, '.').split('/')
  if (partes.length > 2) return null
  const qs = partes.map((p) => {
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(p)) return null
    const cifras = p.split('.')[1]?.length ?? 0
    const n = Math.round(Number(p) * 10 ** cifras)
    return cifras > 4 || Math.abs(n) > 1e7 ? null : new Q(n, 10 ** cifras)
  })
  if (qs.some((q) => q === null)) return null
  const [a, b] = qs as Q[]
  if (!b) return a
  return b.n === 0 ? null : a.entre(b)
}

/** √n = fuera·√dentro */
export function sacarDeRaiz(n: number): [number, number] {
  let fuera = 1
  for (let k = 2; k * k <= n; k++) while (n % (k * k) === 0) [n, fuera] = [n / (k * k), fuera * k]
  return [fuera, n]
}
const raizTex = (fuera: number, dentro: number) => (dentro === 1 ? String(fuera) : `${fuera === 1 ? '' : fuera}\\sqrt{${dentro}}`)
const aprox = (x: number) => String(Number(x.toFixed(3))).replace('.', '{,}')
const frac = (n: string, d: number) => (d === 1 ? n : R`\frac{${n}}{${d}}`)

/** Quita denominadores y divide entre lo común */
function aEnteros(qs: Q[]): number[] {
  const m = qs.reduce((r, q) => mcm(r, q.d), 1)
  const ns = qs.map((q) => (q.n * m) / q.d)
  const g = ns.reduce((r, n) => mcd(r, n), 0) || 1
  return ns.map((n) => n / g)
}

/** Término con coeficiente fraccionario: + \frac{1}{2}x */
const termino = (q: Q, letra: string, primero: boolean) => {
  if (q.n === 0) return ''
  const abs = new Q(Math.abs(q.n), q.d)
  const cuerpo = letra && abs.valor === 1 ? letra : abs.tex + letra
  return (primero ? (q.n < 0 ? '-' : '') : q.n < 0 ? ' - ' : ' + ') + cuerpo
}
const juntar = (ts: [Q, string][]) => ts.reduce((s, [q, l]) => s + termino(q, l, s === ''), '') || '0'

export function segundoGrado(a: Q, b: Q, c: Q): Resuelto {
  const pasos = [`**Ecuación**: $${juntar([[a, 'x^2'], [b, 'x'], [c, '']])} = 0$`]
  if (a.n === 0) {
    if (b.n === 0) {
      const t = c.n === 0 ? 'Cualquier número es solución' : 'No tiene solución'
      return { resultado: t, pasos: [...pasos, `No queda ninguna $x$: $${c.tex} = 0$ ${c.n === 0 ? 'es siempre verdad' : 'es falso'}.`] }
    }
    const x = cero.menos(c).entre(b)
    return {
      resultado: `$x = ${x.tex}$`,
      aviso: 'Con $a = 0$ no es de segundo grado, sino de primero.',
      pasos: [...pasos, `**Despejar**: $${juntar([[b, 'x']])} = ${cero.menos(c).tex} \\Rightarrow x = ${x.tex}$`],
    }
  }
  let [A, B, C] = aEnteros([a, b, c])
  if (A < 0) [A, B, C] = [-A, -B, -C]
  if (A !== a.valor || B !== b.valor || C !== c.valor) pasos.push(`**Simplificar** (multiplicando o dividiendo todo por lo mismo): $${poli([A, B, C])} = 0$`)
  const D = B * B - 4 * A * C
  pasos.push(R`**Discriminante**: $\Delta = b^2 - 4ac = ${B < 0 ? `(${B})` : B}^2 - 4\cdot ${A}\cdot ${C < 0 ? `(${C})` : C} = ${D}$`)
  const g0 = (n: number) => (n === 0 ? 0 : n)
  if (D === 0) {
    const x = new Q(-B, 2 * A)
    return {
      resultado: `$x = ${x.tex}$ (doble)`,
      pasos: [...pasos, R`**Una sola solución**, porque $\Delta = 0$: $x = \frac{-b}{2a} = \frac{${g0(-B)}}{${2 * A}} = ${x.tex}$`],
    }
  }
  const [fuera, dentro] = sacarDeRaiz(Math.abs(D))
  if (D > 0 && dentro === 1) {
    const x1 = new Q(-B + fuera, 2 * A)
    const x2 = new Q(-B - fuera, 2 * A)
    return {
      resultado: `$x_1 = ${x1.tex}$ y $x_2 = ${x2.tex}$`,
      pasos: [
        ...pasos,
        R`**Fórmula**: $x = \frac{${g0(-B)} \pm \sqrt{${D}}}{${2 * A}} = \frac{${g0(-B)} \pm ${fuera}}{${2 * A}}$`,
        R`**Con +**: $x_1 = \frac{${-B + fuera}}{${2 * A}} = ${x1.tex}$`,
        R`**Con −**: $x_2 = \frac{${-B - fuera}}{${2 * A}} = ${x2.tex}$`,
        `**Factorizada**: $${A === 1 ? '' : A}${[x1, x2].map((x) => (x.n === 0 ? 'x' : R`\left(x ${x.n < 0 ? '+' : '-'} ${new Q(Math.abs(x.n), x.d).tex}\right)`)).join('')} = 0$`,
      ],
    }
  }
  // Radical que no es exacto, simplificando con el denominador
  const g = mcd(mcd(B, fuera), 2 * A)
  const [p, r, d] = [-B / g, fuera / g, (2 * A) / g]
  const i = D < 0 ? 'i' : ''
  const parte = raizTex(r, dentro)
  const conI = i ? (dentro === 1 ? (r === 1 ? 'i' : `${r}i`) : `${parte}\\,i`) : parte
  const x = frac(`${p === 0 ? '' : p} \\pm ${conI}`.trim(), d)
  if (D < 0) {
    return {
      resultado: 'Sin solución real',
      pasos: [
        ...pasos,
        R`**No hay solución real**: $\Delta$ es negativo y no existe $\sqrt{${D}}$ en los reales. La parábola no corta el eje $x$.`,
        R`**En los complejos** sí: $x = \frac{${g0(-B)} \pm \sqrt{${D}}}{${2 * A}} = ${x}$`,
      ],
    }
  }
  return {
    resultado: `$x = ${x}$`,
    pasos: [
      ...pasos,
      R`**Fórmula**: $x = \frac{${g0(-B)} \pm \sqrt{${D}}}{${2 * A}}$`,
      ...(fuera > 1 ? [R`**Sacar de la raíz**: $\sqrt{${D}} = ${raizTex(fuera, dentro)}$, y se simplifica: $x = ${x}$`] : []),
      R`**Con decimales**: $x_1 \approx ${aprox((-B + Math.sqrt(D)) / (2 * A))}$ y $x_2 \approx ${aprox((-B - Math.sqrt(D)) / (2 * A))}$`,
    ],
  }
}

/** a₁x + b₁y = c₁, a₂x + b₂y = c₂, por reducción */
export function sistema([a1, b1, c1, a2, b2, c2]: Q[]): Resuelto {
  const ec = (a: Q, b: Q, c: Q) => `${juntar([[a, 'x'], [b, 'y']])} = ${c.tex}`
  const dos = (x: string, y: string) => R`$$\begin{cases} ${x} \\ ${y} \end{cases}$$`
  const pasos = [`**Sistema**:${dos(ec(a1, b1, c1), ec(a2, b2, c2))}`]
  const vacia = [[a1, b1, c1], [a2, b2, c2]].find(([a, b]) => a.n === 0 && b.n === 0)
  if (vacia) {
    const falsa = vacia[2].n !== 0
    return {
      resultado: falsa ? 'Sin solución' : 'Infinitas soluciones',
      pasos: [...pasos, falsa ? `Una ecuación dice $0 = ${vacia[2].tex}$, que es falso.` : 'Una ecuación dice $0 = 0$: no aporta nada, así que solo queda la otra.'],
    }
  }
  const p = aEnteros([a1, b1, c1])
  const q = aEnteros([a2, b2, c2])
  const E = ([a, b, c]: number[]) => ec(new Q(a), new Q(b), new Q(c))
  if (E(p) !== ec(a1, b1, c1) || E(q) !== ec(a2, b2, c2)) pasos.push(`**Con números enteros y simplificadas**:${dos(E(p), E(q))}`)
  const det = p[0] * q[1] - q[0] * p[1]
  if (det === 0) {
    const mismas = p[0] * q[2] === q[0] * p[2] && p[1] * q[2] === q[1] * p[2]
    return {
      resultado: mismas ? 'Infinitas soluciones' : 'Sin solución',
      pasos: [
        ...pasos,
        mismas
          ? '**Son la misma ecuación** multiplicada por un número: las dos rectas coinciden. Compatible indeterminado.'
          : '**Las $x$ y las $y$ son proporcionales, pero los números no**: las rectas son paralelas. Incompatible.',
        ...(mismas && p[1] ? [`**Todas las soluciones**: elige $x$ y calcula $y = ${juntar([[new Q(-p[0], p[1]), 'x'], [new Q(p[2], p[1]), '']])}$`] : []),
      ],
    }
  }
  const x = new Q(p[2] * q[1] - q[2] * p[1], det)
  const y = new Q(p[0] * q[2] - q[0] * p[2], det)
  const final = `**Comprobar** en la primera: $${a1.texP}\\cdot ${x.texP} + ${b1.texP}\\cdot ${y.texP} = ${a1.por(x).mas(b1.por(y)).tex}$ ✓`
  if (p[1] === 0 || q[1] === 0) {
    // Una ya solo tiene x
    const [sola, otra] = p[1] === 0 ? [p, q] : [q, p]
    pasos.push(`**Despejar $x$** de la que solo tiene $x$: $${E(sola)} \\Rightarrow x = ${x.tex}$`)
    pasos.push(`**Sustituir** en la otra: $${E(otra)}$, con $x = ${x.tex}$, da $y = ${y.tex}$`)
  } else {
    const m = mcm(p[1], q[1])
    let [f, h] = [m / p[1], -m / q[1]]
    if (f < 0) [f, h] = [-f, -h]
    const P = p.map((n) => n * f)
    const S = q.map((n) => n * h)
    pasos.push(`**Reducción**: para que se vayan las $y$, ${[[f, 'primera'], [h, 'segunda']].filter(([n]) => n !== 1).map(([n, cual]) => `la ${cual} por ${n}`).join(' y ') || 'ya están listas'}:${dos(E(P), E(S))}`)
    const [sx, sc] = [P[0] + S[0], P[2] + S[2]]
    pasos.push(`**Sumar**: $${juntar([[new Q(sx), 'x']])} = ${sc}${sx === 1 ? '' : ` \\Rightarrow x = ${x.tex}`}$`)
    pasos.push(`**Sustituir** $x$ en la primera: $${juntar([[new Q(p[1]), 'y']])} = ${p[2]} - ${p[0] < 0 ? `(${p[0]})` : p[0]}\\cdot ${x.texP} = ${new Q(p[2]).menos(new Q(p[0]).por(x)).tex}${p[1] === 1 ? '' : ` \\Rightarrow y = ${y.tex}`}$`)
  }
  return { resultado: `$x = ${x.tex}$, $\\ y = ${y.tex}$`, pasos: [...pasos, final] }
}

const divisores = (n: number) => {
  const r: number[] = []
  for (let k = 1; k <= Math.abs(n) && k <= 2000; k++) if (n % k === 0) r.push(k)
  return r
}

/** Tabla de Ruffini con la raíz r */
function tablaRuffini(c: Q[], r: Q): { cociente: Q[]; resto: Q; tabla: string } {
  const abajo: Q[] = []
  const medio: string[] = ['']
  c.forEach((q, k) => {
    if (k === 0) return abajo.push(q)
    const s = abajo[k - 1].por(r)
    medio.push(s.tex)
    abajo.push(q.mas(s))
  })
  const fila = (xs: string[]) => xs.join(' & ')
  return {
    cociente: abajo.slice(0, -1),
    resto: abajo[abajo.length - 1],
    tabla: R`$$\begin{array}{r|${'r'.repeat(c.length)}} & ${fila(c.map((q) => q.tex))} \\ ${r.tex} & ${fila(medio)} \\ \hline & ${fila(abajo.map((q) => q.tex))} \end{array}$$`,
  }
}

/** Factoriza un polinomio con coeficientes enteros y halla sus raíces reales */
export function factorizar(texto: string): Resuelto {
  let c = polinomioEntero(leerExpresion(texto))
  if (!c) return { resultado: '', pasos: [], aviso: 'Escribe un polinomio con números enteros, por ejemplo x^3 - 4x^2 + x + 6.' }
  if (c.length === 1) return { resultado: '', pasos: [], aviso: 'Eso es un número: no hay $x$ que sacar.' }
  if (c.some((n) => Math.abs(n) > 1e6)) return { resultado: '', pasos: [], aviso: 'Los números son demasiado grandes para factorizarlo a mano.' }
  const original = poli(c)
  const pasos = [`**Polinomio**: $P(x) = ${original}$`]
  const factores: string[] = []
  const raices: string[] = []
  const g = c.reduce((r, n) => mcd(r, n), 0) * (c[0] < 0 ? -1 : 1)
  let k = 0
  while (c[c.length - 1 - k] === 0) k++
  if (g !== 1 || k) {
    c = c.slice(0, c.length - k).map((n) => n / g)
    const comun = (g === 1 ? '' : g === -1 ? '-' : String(g)) + (k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`)
    pasos.push(`**Factor común**: $${comun}\\left(${poli(c)}\\right)$`)
    if (k) {
      factores.push(k === 1 ? 'x' : `x^{${k}}`)
      raices.push('0')
    }
  }
  const veces = new Map<string, number>()
  const orden: Q[] = []
  // Con grado 3 o más, Ruffini hasta llegar a uno de segundo grado
  let dicho = false
  while (c.length > 3) {
    const actual: number[] = c
    const candidatos = divisores(actual[actual.length - 1])
      .flatMap((p) => divisores(actual[0]).map((q) => new Q(p, q)))
      .sort((a, b) => a.d - b.d || a.n - b.n)
      .flatMap((q) => [q, new Q(-q.n, q.d)])
    const r = candidatos.find((q) => tablaRuffini(actual.map((n) => new Q(n)), q).resto.n === 0)
    if (!r) break
    if (!dicho) pasos.push(`**Posibles raíces enteras**: los divisores de ${Math.abs(actual[actual.length - 1])}, con los dos signos. Se prueba hasta que el resto sea 0.`)
    dicho = true
    const t = tablaRuffini(actual.map((n) => new Q(n)), r)
    pasos.push(`**Ruffini con ${r.d === 1 ? r.n : `$${r.tex}$`}**: resto 0, así que es raíz.${t.tabla}`)
    // Con raíz p/q el cociente es múltiplo de q: el factor queda (qx − p)
    c = t.cociente.map((q) => q.n / q.d / r.d)
    orden.push(r)
  }
  if (c.length === 3) {
    const D = c[1] ** 2 - 4 * c[0] * c[2]
    const s = Math.round(Math.sqrt(Math.max(D, 0)))
    if (D >= 0 && s * s === D) {
      const rs = [new Q(-c[1] + s, 2 * c[0]), new Q(-c[1] - s, 2 * c[0])]
      pasos.push(R`**Queda uno de segundo grado**, $${poli(c)}$. Con la fórmula: ${D === 0 ? `$x = ${rs[0].tex}$, doble` : `$x = ${rs[0].tex}$ y $x = ${rs[1].tex}$`}`)
      orden.push(...rs)
      c = [1]
    } else if (D > 0) {
      const sol = segundoGrado(new Q(c[0]), new Q(c[1]), new Q(c[2]))
      pasos.push(`**Queda** $${poli(c)}$, que tiene raíces, pero no exactas: ${sol.resultado}. Se deja sin separar.`)
      raices.push(sol.resultado.replace(/^\$x = (.*)\$$/, '$1'))
    } else pasos.push(R`**Queda** $${poli(c)}$, con $\Delta = ${D} < 0$: no se puede descomponer más.`)
  } else if (c.length > 3) pasos.push(`**Queda** $${poli(c)}$, que no tiene raíces enteras ni fraccionarias.`)
  else if (c.length === 2) {
    orden.push(new Q(-c[1], c[0]))
    c = [1]
  }
  for (const r of orden) {
    const f = poli([r.d, -r.n])
    veces.set(f, (veces.get(f) ?? 0) + 1)
    if (!raices.includes(r.tex)) raices.push(r.tex)
  }
  for (const [f, n] of veces) factores.push(`\\left(${f}\\right)${n > 1 ? `^{${n}}` : ''}`)
  if (c.length > 1) factores.push(`\\left(${poli(c)}\\right)`)
  // (x − 3) solo no necesita paréntesis
  const solo = factores.length === 1 && Math.abs(g) === 1 && g > 0 && !/\^\{\d+\}$/.test(factores[0].replace(/\\left\(.*\\right\)/, ''))
  const numero = g === 1 ? '' : g === -1 ? '-' : String(g)
  const resultado = numero + (solo ? factores[0].replace(/^\\left\(|\\right\)$/g, '') : factores.join(''))
  return {
    resultado: `$${resultado}$`,
    pasos: [...pasos, `**Resultado**: $P(x) = ${resultado}$`, raices.length ? `**Raíces**: ${raices.map((r) => `$x = ${r}$`).join(', ')}` : '**Raíces**: ninguna real'],
    aviso: solo && c.length > 1 ? 'Es irreducible: no se puede factorizar con números enteros.' : undefined,
  }
}

export function derivada(texto: string): Resuelto {
  const e = leerExpresion(texto)
  return { resultado: `$f'(x) = ${tex(derivar(e))}$`, pasos: [`**Función**: $f(x) = ${tex(e)}$`, ...explicarDerivada(e)] }
}

/** Resuelve un triángulo con tres datos (lados a, b, c y ángulos A, B, C en grados). null = no se sabe. */
export function triangulo(datos: (number | null)[]): Resuelto {
  const no = (aviso: string): Resuelto => ({ resultado: '', pasos: [], aviso })
  const L = datos.slice(0, 3)
  const G = datos.slice(3, 6)
  const cuantos = datos.filter((d) => d !== null).length
  if (cuantos !== 3) return no(`Escribe exactamente tres datos (ahora hay ${cuantos}) y deja vacío lo que buscas.`)
  if (L.every((x) => x === null)) return no('Con tres ángulos no basta: hay infinitos triángulos con esa forma. Hace falta algún lado.')
  if (datos.some((d) => d !== null && d <= 0)) return no('Los lados y los ángulos tienen que ser positivos.')
  if (G.reduce((s: number, g) => s + (g ?? 0), 0) >= 180) return no('Los ángulos de un triángulo suman 180°: esos ya se pasan.')
  const N = ['a', 'b', 'c']
  const M = ['A', 'B', 'C']
  const rad = (g: number) => (g * Math.PI) / 180
  const arc = (c: number) => (Math.acos(Math.min(1, Math.max(-1, c))) * 180) / Math.PI
  const d = (x: number) => String(Number(x.toFixed(2))).replace('.', '{,}')
  const l = [...L] as number[]
  const g = [...G] as number[]
  const pasos: string[] = []
  const fin = (l: number[], g: number[]) => `${N.map((n, k) => `$${n} = ${d(l[k])}$`).join(', ')}; ${M.map((n, k) => `$${n} = ${d(g[k])}°$`).join(', ')}`
  const angulo = (k: number) => {
    const [i, j] = [0, 1, 2].filter((x) => x !== k)
    const c = (l[i] ** 2 + l[j] ** 2 - l[k] ** 2) / (2 * l[i] * l[j])
    g[k] = arc(c)
    pasos.push(R`**Teorema del coseno**: $\cos ${M[k]} = \frac{${N[i]}^2 + ${N[j]}^2 - ${N[k]}^2}{2${N[i]}${N[j]}} = ${String(Number(c.toFixed(4))).replace('.', '{,}')} \Rightarrow ${M[k]} = ${d(g[k])}°$`)
  }
  const tercero = () => {
    const k = g.findIndex((x) => x === null || x === undefined)
    if (k < 0) return
    g[k] = 180 - g.reduce((s, x) => s + (x ?? 0), 0)
    pasos.push(`**Los ángulos suman 180°**: $${M[k]} = ${d(g[k])}°$`)
  }
  const lados = L.filter((x) => x !== null).length

  if (lados === 3) {
    const [x, y, z] = [...l].sort((p, q) => p - q)
    if (x + y <= z) return no('Ese triángulo no existe: un lado no puede medir tanto como los otros dos juntos.')
    angulo(0)
    angulo(1)
    tercero()
    return { resultado: fin(l, g), pasos }
  }
  if (lados === 1) {
    tercero()
    const k = L.findIndex((x) => x !== null)
    for (const j of [0, 1, 2].filter((x) => x !== k)) {
      l[j] = (l[k] * Math.sin(rad(g[j]))) / Math.sin(rad(g[k]))
      pasos.push(R`**Teorema del seno**: $${N[j]} = \frac{${N[k]}\cdot\text{sen}\,${M[j]}}{\text{sen}\,${M[k]}} = ${d(l[j])}$`)
    }
    return { resultado: fin(l, g), pasos }
  }
  const k = G.findIndex((x) => x !== null)
  const [i, j] = [0, 1, 2].filter((x) => x !== k)
  if (L[k] === null) {
    // Dos lados y el ángulo que forman
    l[k] = Math.sqrt(l[i] ** 2 + l[j] ** 2 - 2 * l[i] * l[j] * Math.cos(rad(g[k])))
    pasos.push(R`**Teorema del coseno**: $${N[k]}^2 = ${N[i]}^2 + ${N[j]}^2 - 2${N[i]}${N[j]}\cos ${M[k]} = ${d(l[k] ** 2)} \Rightarrow ${N[k]} = ${d(l[k])}$`)
    angulo(i)
    tercero()
    return { resultado: fin(l, g), pasos }
  }
  // Dos lados y un ángulo que no forman: puede haber 0, 1 o 2 triángulos
  const s = L[i] !== null ? i : j
  const t = s === i ? j : i
  const sen = (l[s] * Math.sin(rad(g[k]))) / l[k]
  pasos.push(R`**Teorema del seno**: $\text{sen}\,${M[s]} = \frac{${N[s]}\cdot\text{sen}\,${M[k]}}{${N[k]}} = ${String(Number(sen.toFixed(4))).replace('.', '{,}')}$`)
  if (sen > 1 + 1e-9) return { resultado: 'No existe ese triángulo', pasos: [...pasos, 'Un seno no puede ser mayor que 1: el lado no llega a cerrar el triángulo.'] }
  const agudo = (Math.asin(Math.min(1, sen)) * 180) / Math.PI
  const posibles = [agudo, 180 - agudo].filter((x, n) => x + g[k] < 180 - 1e-9 && (n === 0 || 180 - 2 * agudo > 1e-6))
  if (!posibles.length) return { resultado: 'No existe ese triángulo', pasos: [...pasos, `Los dos ángulos posibles, sumados a $${M[k]}$, pasan de 180°.`] }
  if (posibles.length === 2) pasos.push(`**Dos ángulos tienen ese seno** y los dos caben: $${d(agudo)}°$ y $${d(180 - agudo)}°$. Hay dos triángulos.`)
  else pasos.push(`**Solo cabe uno**: $${M[s]} = ${d(posibles[0])}°$`)
  const soluciones = posibles.map((x) => {
    const G2 = [...g]
    const L2 = [...l]
    G2[s] = x
    G2[t] = 180 - x - g[k]
    L2[t] = (l[k] * Math.sin(rad(G2[t]))) / Math.sin(rad(g[k]))
    return fin(L2, G2)
  })
  if (posibles.length === 1) pasos.push(`**El tercer ángulo y el lado que falta**: $${M[t]} = 180° - ${M[k]} - ${M[s]}$ y otra vez el teorema del seno para $${N[t]}$.`)
  return { resultado: soluciones.map((x, n) => (soluciones.length > 1 ? `**${n + 1}.** ` : '') + x).join('\n'), pasos }
}
