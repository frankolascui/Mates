// Funciones escritas por el alumno: leerlas, calcularlas, escribirlas en LaTeX y derivarlas.
// No se ejecuta nunca lo que se escribe: se analiza letra a letra.
import { Q } from './mates'

const FUNCIONES = ['sen', 'cos', 'tan', 'ln', 'log', 'abs'] as const
type Fn = (typeof FUNCIONES)[number]
const ALIAS: Record<string, Fn | 'raiz'> = { sin: 'sen', tg: 'tan', sqrt: 'raiz', raiz: 'raiz', raíz: 'raiz' }

/** Expresión ya ordenada: las restas son sumas de negativos y las divisiones, potencias negativas. */
export type Expr =
  | { t: 'num'; q: Q }
  | { t: 'x' }
  | { t: 'cte'; s: 'e' | 'pi' }
  | { t: 'suma'; xs: Expr[] }
  | { t: 'prod'; q: Q; xs: Expr[] }
  | { t: 'pot'; b: Expr; e: Expr }
  | { t: 'fn'; f: Fn; a: Expr }

const UNO = new Q(1)
export const num = (n: number, d = 1): Expr => ({ t: 'num', q: new Q(n, d) })
export const X: Expr = { t: 'x' }
const E: Expr = { t: 'cte', s: 'e' }
const clave = (e: Expr): string => JSON.stringify(e)
const esNum = (e: Expr, n: number) => e.t === 'num' && e.q.valor === n
const tieneX = (e: Expr): boolean =>
  e.t === 'x' || ((e.t === 'suma' || e.t === 'prod') && e.xs.some(tieneX)) || (e.t === 'pot' && (tieneX(e.b) || tieneX(e.e))) || (e.t === 'fn' && tieneX(e.a))

// ───── Construir juntando lo que se puede juntar ─────

/** Separa el número de delante: 3x² → 3 y x² */
const partir = (e: Expr): [Q, Expr | null] =>
  e.t === 'num' ? [e.q, null] : e.t === 'prod' ? [e.q, e.xs.length === 1 ? e.xs[0] : { ...e, q: UNO }] : [UNO, e]

/** Los términos que aporta a una suma: 2(x + 1) aporta 2x y 2 */
const sumandos = (e: Expr): Expr[] =>
  e.t === 'suma' ? e.xs : e.t === 'prod' && e.xs.length === 1 && e.xs[0].t === 'suma' ? e.xs[0].xs.map((x) => prod({ t: 'num', q: e.q }, x)) : [e]

export function suma(...xs: Expr[]): Expr {
  const terminos = new Map<string, { q: Q; e: Expr | null }>()
  for (const x of xs.flatMap(sumandos)) {
    const [q, e] = partir(x)
    const k = e ? clave(e) : ''
    const antes = terminos.get(k)
    terminos.set(k, { q: antes ? antes.q.mas(q) : q, e })
  }
  const r = [...terminos.values()].filter(({ q }) => q.n !== 0).map(({ q, e }) => (e ? prod({ t: 'num', q }, e) : ({ t: 'num', q } as Expr)))
  return r.length === 0 ? num(0) : r.length === 1 ? r[0] : { t: 'suma', xs: r }
}

export function prod(...xs: Expr[]): Expr {
  let q = UNO
  const factores = new Map<string, { b: Expr; e: Expr }>()
  for (const x of xs.flatMap((e) => (e.t === 'prod' ? [{ t: 'num', q: e.q } as Expr, ...e.xs] : [e]))) {
    if (x.t === 'num') q = q.por(x.q)
    else {
      const [b, e] = x.t === 'pot' ? [x.b, x.e] : [x, num(1)]
      const k = clave(b)
      const antes = factores.get(k)
      factores.set(k, { b, e: antes ? suma(antes.e, e) : e })
    }
  }
  if (q.n === 0) return num(0)
  const r: Expr[] = []
  for (const { b, e } of factores.values()) {
    const p = pot(b, e)
    if (p.t === 'num') q = q.por(p.q)
    else if (p.t === 'prod') {
      q = q.por(p.q)
      r.push(...p.xs)
    } else r.push(p)
  }
  if (!r.length) return { t: 'num', q }
  return q.valor === 1 && r.length === 1 ? r[0] : { t: 'prod', q, xs: r }
}

export function pot(b: Expr, e: Expr): Expr {
  if (esNum(e, 0)) return num(1)
  if (esNum(e, 1)) return b
  if (esNum(b, 1)) return b
  if (e.t === 'num' && e.q.d === 1 && Math.abs(e.q.n) <= 20) {
    const n = Math.abs(e.q.n)
    if (b.t === 'num' && Math.max(Math.abs(b.q.n), b.q.d) ** n < 1e9) {
      if (b.q.n === 0 && e.q.n < 0) return { t: 'pot', b, e }
      return { t: 'num', q: e.q.n > 0 ? new Q(b.q.n ** n, b.q.d ** n) : new Q(b.q.d ** n, b.q.n ** n) }
    }
    if (b.t === 'prod') return prod(...[{ t: 'num', q: b.q } as Expr, ...b.xs].map((x) => pot(x, e)))
    // (uᵃ)ⁿ = uᵃⁿ vale con n entero. Con n = 1/2 no: la raíz de x² es |x|
    if (b.t === 'pot') return pot(b.b, prod(b.e, e))
  }
  if (e.t === 'num' && e.q.d > 1 && b.t === 'num' && b.q.n > 0) {
    // Raíces exactas: √9 = 3
    const [n, d] = [b.q.n, b.q.d].map((v) => Math.round(v ** (1 / e.q.d)))
    if (n ** e.q.d === b.q.n && d ** e.q.d === b.q.d) return pot(num(n, d), num(e.q.n))
  }
  return { t: 'pot', b, e }
}

const fn = (f: Fn, a: Expr): Expr => {
  if (f === 'ln' && a.t === 'cte' && a.s === 'e') return num(1)
  if ((f === 'ln' || f === 'log') && esNum(a, 1)) return num(0)
  if (f === 'abs' && a.t === 'num') return num(Math.abs(a.q.n), a.q.d)
  if (f === 'ln' && a.t === 'pot' && a.b.t === 'cte' && a.b.s === 'e') return a.e
  return { t: 'fn', f, a }
}
const menos = (e: Expr) => prod(num(-1), e)
const entre = (a: Expr, b: Expr) => prod(a, pot(b, num(-1)))

// ───── Leer ─────

export class ErrorDeLectura extends Error {}

/** "2x^2 - sen(x)/3" → Expr. Lanza ErrorDeLectura con un aviso para el alumno. */
export function leerExpresion(texto: string): Expr {
  const s = texto
    .toLowerCase()
    .replace(/^\s*(y|f\(x\))\s*=/, '')
    .replace(/[−–]/g, '-')
    .replace(/[·×]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/√/g, 'raiz')
    .replace(/π/g, 'pi')
    .replace(/,/g, '.')
    .replace(/\*\*/g, '^')
    .replace(/\s+/g, '')
  if (!s) throw new ErrorDeLectura('Escribe una función, por ejemplo x^2 - 3x.')
  let i = 0
  let barras = 0
  const palabra = () => s.slice(i).match(/^(sen|sin|cos|tan|tg|ln|log|abs|raiz|raíz|sqrt|pi)/)?.[0]

  function sumas(): Expr {
    let r = productos()
    while (s[i] === '+' || s[i] === '-') r = s[i++] === '+' ? suma(r, productos()) : suma(r, menos(productos()))
    return r
  }
  function productos(): Expr {
    let r = signo()
    for (;;) {
      if (s[i] === '*') {
        i++
        r = prod(r, signo())
      } else if (s[i] === '/') {
        i++
        const d = signo()
        if (esNum(d, 0)) throw new ErrorDeLectura('No se puede dividir entre 0.')
        r = entre(r, d)
      } else if (empiezaFactor()) r = prod(r, potencias())
      else return r
    }
  }
  const empiezaFactor = () => i < s.length && (/[\d.(xe]/.test(s[i]) || !!palabra() || (s[i] === '|' && barras === 0))
  function signo(): Expr {
    if (s[i] === '-') {
      i++
      return menos(signo())
    }
    if (s[i] === '+') i++
    return potencias()
  }
  function potencias(): Expr {
    const b = atomo()
    if (s[i] !== '^') return b
    i++
    return pot(b, exponente())
  }
  // El exponente puede ser negativo, y las torres se leen de arriba abajo
  function exponente(): Expr {
    if (s[i] === '-') {
      i++
      return menos(exponente())
    }
    return potencias()
  }
  /** Lo que va detrás de sen, ln...: con paréntesis, o los factores pegados (sen 2x) */
  function argumento(): Expr {
    if (s[i] === '(') return atomo()
    if (!empiezaFactor()) throw new ErrorDeLectura('Falta lo que va dentro de la función. Escribe, por ejemplo, sen(x).')
    let r = potencias()
    while (i < s.length && /[\dx]/.test(s[i])) r = prod(r, potencias())
    return r
  }
  function atomo(): Expr {
    const n = s.slice(i).match(/^(\d+(\.\d+)?|\.\d+)/)?.[0]
    if (n) {
      i += n.length
      const cifras = (n.split('.')[1] ?? '').length
      if (n.length > 12) throw new ErrorDeLectura('Ese número es demasiado largo.')
      return num(Math.round(Number(n) * 10 ** cifras), 10 ** cifras)
    }
    const p = palabra()
    if (p) {
      i += p.length
      if (p === 'pi') return { t: 'cte', s: 'pi' }
      const f = ALIAS[p] ?? (p as Fn)
      let elevado: Expr | null = null
      if (s[i] === '^') {
        i++
        elevado = exponente()
      }
      const a = argumento()
      const r = f === 'raiz' ? pot(a, num(1, 2)) : fn(f, a)
      return elevado ? pot(r, elevado) : r
    }
    const c = s[i++]
    if (c === 'x') return X
    if (c === 'e') return E
    if (c === '(') {
      const antes = barras
      barras = 0
      const r = sumas()
      barras = antes
      if (s[i++] !== ')') throw new ErrorDeLectura('Falta cerrar un paréntesis.')
      return r
    }
    if (c === '|') {
      barras++
      const r = sumas()
      barras--
      if (s[i++] !== '|') throw new ErrorDeLectura('Falta cerrar el valor absoluto.')
      return fn('abs', r)
    }
    if (c === undefined) throw new ErrorDeLectura('La función está a medias.')
    if (c === ')') throw new ErrorDeLectura('Sobra un paréntesis o hay uno vacío.')
    if (/[a-zñ]/.test(c)) throw new ErrorDeLectura(`No conozco «${c}». La variable es x.`)
    throw new ErrorDeLectura(`No entiendo «${c}» ahí.`)
  }

  const r = sumas()
  if (i < s.length) throw new ErrorDeLectura(s[i] === ')' ? 'Sobra un paréntesis.' : `No entiendo «${s[i]}» ahí.`)
  return r
}

// ───── Calcular ─────

const REALES: Record<Fn, (v: number) => number> = {
  sen: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  ln: (v) => (v > 0 ? Math.log(v) : NaN),
  log: (v) => (v > 0 ? Math.log10(v) : NaN),
  abs: Math.abs,
}

/** Valor en x (ángulos en radianes). NaN donde no existe. */
export function calcular(e: Expr, x: number): number {
  switch (e.t) {
    case 'num':
      return e.q.valor
    case 'x':
      return x
    case 'cte':
      return e.s === 'e' ? Math.E : Math.PI
    case 'suma':
      return e.xs.reduce((s, y) => s + calcular(y, x), 0)
    case 'prod':
      return e.xs.reduce((s, y) => s * calcular(y, x), e.q.valor)
    case 'pot': {
      const b = calcular(e.b, x)
      // Las raíces de índice impar sí existen en los negativos
      if (e.e.t === 'num' && b < 0 && e.e.q.d % 2 === 1 && e.e.q.d > 1) return (e.e.q.n % 2 ? -1 : 1) * (-b) ** e.e.q.valor
      const r = b ** calcular(e.e, x)
      return Number.isFinite(r) ? r : NaN
    }
    case 'fn':
      return REALES[e.f](calcular(e.a, x))
  }
}

// ───── Escribir en LaTeX ─────

/** Coeficientes (de mayor a menor grado) si es un polinomio de grado razonable; si no, null. */
export function coeficientes(e: Expr): Q[] | null {
  const mas = (a: Q[], b: Q[]) => {
    const n = Math.max(a.length, b.length)
    const c = (p: Q[], k: number) => p[k - (n - p.length)] ?? new Q(0)
    return Array.from({ length: n }, (_, k) => c(a, k).mas(c(b, k)))
  }
  const por = (a: Q[], b: Q[]) => {
    const r = Array.from({ length: a.length + b.length - 1 }, () => new Q(0))
    a.forEach((x, i) => b.forEach((y, j) => (r[i + j] = r[i + j].mas(x.por(y)))))
    return r
  }
  switch (e.t) {
    case 'num':
      return [e.q]
    case 'x':
      return [UNO, new Q(0)]
    case 'suma':
    case 'prod': {
      const ps = e.xs.map(coeficientes)
      if (ps.some((p) => !p)) return null
      const r = e.t === 'suma' ? (ps as Q[][]).reduce(mas) : (ps as Q[][]).reduce(por, [e.q])
      return r.length > 7 ? null : r
    }
    case 'pot': {
      if (e.e.t !== 'num' || e.e.q.d !== 1 || e.e.q.n < 0 || e.e.q.n > 6) return null
      const b = coeficientes(e.b)
      if (!b) return null
      let r = [UNO]
      for (let k = 0; k < e.e.q.n; k++) r = por(r, b)
      return r.length > 7 ? null : r
    }
    default:
      return null
  }
}

const dePolinomio = (c: Q[]): Expr => suma(...c.map((q, k) => prod({ t: 'num', q }, pot(X, num(c.length - 1 - k)))))
/** Si es un polinomio sin desarrollar, lo desarrolla y ordena */
export const desarrollar = (e: Expr): Expr => {
  const c = coeficientes(e)
  return c ? dePolinomio(c) : e
}

const NOMBRE: Record<Exclude<Fn, 'abs'>, string> = { sen: '\\text{sen}', cos: '\\cos', tan: '\\tan', ln: '\\ln', log: '\\log' }
const parentesis = (t: string) => `\\left(${t}\\right)`
const negativo = (e: Expr) => (e.t === 'num' || e.t === 'prod') && e.q.n < 0

export function tex(e: Expr): string {
  switch (e.t) {
    case 'num':
      return e.q.tex
    case 'x':
      return 'x'
    case 'cte':
      return e.s === 'e' ? 'e' : '\\pi'
    case 'suma':
      return e.xs.map((x, k) => (k === 0 ? tex(x) : negativo(x) ? ` - ${tex(menos(x))}` : ` + ${tex(x)}`)).join('')
    case 'prod':
      return texProducto(e.q, e.xs)
    case 'pot':
      return e.e.t === 'num' && e.e.q.n < 0 ? texProducto(UNO, [e]) : texPotencia(e.b, e.e)
    case 'fn': {
      if (e.f === 'abs') return `\\left|${tex(e.a)}\\right|`
      return `${NOMBRE[e.f]}${parentesis(tex(e.a))}`
    }
  }
}

function texPotencia(b: Expr, e: Expr): string {
  if (e.t === 'num' && e.q.d > 1) {
    const dentro = tex(pot(b, num(e.q.n)))
    return e.q.d === 2 ? `\\sqrt{${dentro}}` : `\\sqrt[${e.q.d}]{${dentro}}`
  }
  if (b.t === 'fn' && b.f !== 'abs' && e.t === 'num' && e.q.d === 1 && e.q.n > 0) return `${NOMBRE[b.f]}^{${tex(e)}}${parentesis(tex(b.a))}`
  const simple = b.t === 'x' || b.t === 'cte' || (b.t === 'fn' && b.f === 'abs') || (b.t === 'num' && b.q.d === 1 && b.q.n >= 0)
  return `${simple ? tex(b) : parentesis(tex(b))}^{${tex(e)}}`
}

/** Escribe un producto como fracción si hay factores con exponente negativo */
function texProducto(q: Q, xs: Expr[]): string {
  const arriba: Expr[] = []
  const abajo: Expr[] = []
  for (const x of xs) {
    if (x.t === 'pot' && x.e.t === 'num' && x.e.q.n < 0) abajo.push(pot(x.b, num(-x.e.q.n, x.e.q.d)))
    else arriba.push(x)
  }
  // Primero lo sencillo (x, potencias) y al final las sumas y funciones: 2x·cos(x)
  const orden = (x: Expr) => (x.t === 'cte' ? 0 : x.t === 'x' || (x.t === 'pot' && x.b.t === 'x' && !tieneX(x.e)) ? 1 : x.t === 'suma' ? 2 : x.t === 'pot' ? 3 : 4)
  const juntar = (n: number, fs: Expr[], solo: boolean): string => {
    const partes = [...fs].sort((a, b) => orden(a) - orden(b)).map((f) => (f.t === 'suma' && !(solo && fs.length === 1 && n === 1) ? parentesis(tex(f)) : tex(f)))
    if (!partes.length) return String(n)
    const cuerpo = partes.reduce((r, p) => r + (/^[\d\\]/.test(p) && !p.startsWith('\\left(') ? (/^\d/.test(p) ? '\\cdot ' : '\\,') : '') + p)
    return n === 1 ? cuerpo : /^\d/.test(cuerpo) ? `${n}\\cdot ${cuerpo}` : `${n}${cuerpo}`
  }
  const signo = q.n < 0 ? '-' : ''
  const n = Math.abs(q.n)
  if (!abajo.length && q.d === 1) return signo + juntar(n, arriba, false)
  return `${signo}\\frac{${juntar(n, arriba, true)}}{${juntar(q.d, abajo, true)}}`
}

// ───── Derivar ─────

/** Numerador y denominador, si es un cociente con x abajo */
function cociente(e: Expr): [Expr, Expr] | null {
  const xs = e.t === 'prod' ? e.xs : e.t === 'pot' ? [e] : []
  const abajo = xs.filter((x) => x.t === 'pot' && x.e.t === 'num' && x.e.q.n < 0 && tieneX(x))
  if (!abajo.length) return null
  const g = prod(...abajo.map((x) => pot(x, num(-1))))
  return [prod(e, g), g]
}

export function derivar(e: Expr): Expr {
  if (!tieneX(e)) return num(0)
  switch (e.t) {
    case 'suma':
      return suma(...e.xs.map(derivar))
    case 'prod': {
      const c = cociente(e)
      if (c && tieneX(c[0])) {
        const [f, g] = c
        return entre(desarrollar(suma(prod(derivar(f), g), menos(prod(f, derivar(g))))), pot(g, num(2)))
      }
      return prod({ t: 'num', q: e.q }, desarrollar(suma(...e.xs.map((x, k) => prod(derivar(x), ...e.xs.filter((_, j) => j !== k))))))
    }
    case 'pot':
      if (!tieneX(e.e)) return prod(e.e, pot(e.b, suma(e.e, num(-1))), derivar(e.b))
      if (!tieneX(e.b)) return prod(e, fn('ln', e.b), derivar(e.e))
      return prod(e, suma(prod(derivar(e.e), fn('ln', e.b)), prod(e.e, derivar(e.b), pot(e.b, num(-1)))))
    case 'fn': {
      const { a } = e
      const fuera: Record<Fn, Expr> = {
        sen: fn('cos', a),
        cos: menos(fn('sen', a)),
        tan: pot(fn('cos', a), num(-2)),
        ln: pot(a, num(-1)),
        log: pot(prod(a, fn('ln', num(10))), num(-1)),
        abs: entre(a, fn('abs', a)),
      }
      return prod(fuera[e.f], derivar(a))
    }
    default:
      return num(1)
  }
}

const D = (t: string) => `\\left(${t}\\right)'`

/** La derivada contada por líneas: qué regla se usa en cada trozo. */
export function explicarDerivada(e: Expr): string[] {
  const lineas: string[] = []
  const poner = (regla: string, x: Expr) => lineas.push(`**${regla}**: $${D(tex(x))} = ${tex(derivar(x))}$`)

  function trozo(x: Expr) {
    if (!tieneX(x)) return
    const [q, resto] = partir(x)
    // Un número delante no cambia la regla
    if (q.valor !== 1 && resto && resto.t !== 'prod' && !(resto.t === 'pot' && resto.b.t !== 'x')) {
      if (resto.t === 'fn') trozo(resto)
      poner(resto.t === 'fn' ? 'Con el número delante' : 'Potencia', x)
      return
    }
    const c = cociente(x)
    if (c && (tieneX(c[0]) || c[1].t === 'suma')) {
      const [f, g] = c
      for (const p of [f, g]) if (esCompuesta(p)) trozo(p)
      lineas.push(`**Cociente**: $f = ${tex(f)}$, $g = ${tex(g)}$, con $f' = ${tex(derivar(f))}$ y $g' = ${tex(derivar(g))}$`)
      lineas.push(`$\\frac{f'g - fg'}{g^2} = ${tex(derivar(x))}$`)
      return
    }
    if (x.t === 'prod' && x.xs.filter(tieneX).length > 1) {
      const con = x.xs.filter(tieneX)
      const f = prod({ t: 'num', q: x.q }, ...x.xs.filter((y) => !tieneX(y)), con[0])
      const g = prod(...con.slice(1))
      for (const p of [f, g]) if (esCompuesta(p)) trozo(p)
      lineas.push(`**Producto**: $f = ${tex(f)}$, $g = ${tex(g)}$, con $f' = ${tex(derivar(f))}$ y $g' = ${tex(derivar(g))}$`)
      lineas.push(`$f'g + fg' = ${tex(derivar(x))}$`)
      return
    }
    const n = x.t === 'prod' ? x.xs.find(tieneX)! : x
    if (n.t === 'pot' && tieneX(n.b) && tieneX(n.e)) {
      lineas.push('**Función elevada a función**: se toman logaritmos, $\\ln y = g\\ln f$, y se deriva.')
      poner('Queda', x)
      return
    }
    const dentro = n.t === 'fn' ? n.a : n.t === 'pot' ? (tieneX(n.b) ? n.b : n.e) : null
    if (dentro && dentro.t !== 'x' && tieneX(dentro)) {
      if (esCompuesta(dentro)) trozo(dentro)
      lineas.push(`**Cadena**: dentro hay $u = ${tex(dentro)}$, con $u' = ${tex(derivar(dentro))}$`)
      lineas.push(`$${D(tex(x))} = ${tex(derivar(x))}$`)
      return
    }
    poner(n.t === 'fn' ? 'Tabla' : n.t === 'pot' && !tieneX(n.b) ? 'Exponencial' : n.t === 'pot' && n.e.t === 'num' && n.e.q.d > 1 ? 'Raíz, escrita como potencia' : 'Potencia', x)
  }
  /** Lo que merece su propia explicación antes de usarlo */
  const esCompuesta = (x: Expr): boolean => {
    const c = coeficientes(x)
    if (c) return false
    if (x.t === 'fn') return x.a.t !== 'x'
    if (x.t === 'pot') return (tieneX(x.b) ? x.b : x.e).t !== 'x'
    return x.t === 'suma' ? x.xs.some(esCompuesta) : x.t === 'prod' && (x.xs.filter(tieneX).length > 1 || x.xs.some(esCompuesta))
  }

  if (e.t === 'suma') {
    if (coeficientes(e)) lineas.push(`**Término a término**: el exponente baja multiplicando y se le resta 1. $${e.xs.map((x) => D(tex(x))).join(' + ')}$`)
    else {
      lineas.push('**Es una suma**: se deriva cada término por separado.')
      e.xs.forEach(trozo)
    }
  } else trozo(e)
  if (!tieneX(e)) lineas.push('**No hay $x$**: la derivada de un número es 0.')
  const resultado = tex(derivar(e))
  if (!lineas.at(-1)?.endsWith(`= ${resultado}$`)) lineas.push(`**Resultado**: $f'(x) = ${resultado}$`)
  return lineas
}

/** Polinomio con coeficientes enteros, o null (para factorizar) */
export function polinomioEntero(e: Expr): number[] | null {
  const c = coeficientes(e)
  if (!c || c.some((q) => q.d !== 1)) return null
  const n = c.map((q) => q.n)
  while (n.length > 1 && n[0] === 0) n.shift()
  return n
}
