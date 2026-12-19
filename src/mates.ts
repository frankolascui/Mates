// Herramientas matemáticas para generar y corregir ejercicios.

/** Entero al azar entre a y b (ambos incluidos). */
export const ent = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a

/** Entero al azar entre a y b que no sea 0. */
export const noCero = (a: number, b: number) => {
  let x = 0
  while (x === 0) x = ent(a, b)
  return x
}

export const elegir = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)]

export const mezclar = <T,>(xs: T[]): T[] => {
  const r = [...xs]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

/** Máximo común divisor */
export const mcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : mcd(b, a % b))
/** Mínimo común múltiplo */
export const mcm = (a: number, b: number) => Math.abs(a * b) / mcd(a, b)

/** Fracción exacta (siempre simplificada y con el signo arriba). */
export class Q {
  n: number
  d: number
  constructor(n: number, d = 1) {
    if (d < 0) {
      n = -n
      d = -d
    }
    const g = mcd(n, d) || 1
    this.n = n / g
    this.d = d / g
  }
  mas(o: Q) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d) }
  menos(o: Q) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d) }
  por(o: Q) { return new Q(this.n * o.n, this.d * o.d) }
  entre(o: Q) { return new Q(this.n * o.d, this.d * o.n) }
  get valor() { return this.n / this.d }
  /** Escrito en LaTeX: 3, -\frac{3}{4}... */
  get tex() {
    if (this.d === 1) return String(this.n)
    return (this.n < 0 ? '-' : '') + `\\frac{${Math.abs(this.n)}}{${this.d}}`
  }
  /** Igual pero con paréntesis si es negativo (para meterlo en una operación). */
  get texP() { return this.n < 0 ? `\\left(${this.tex}\\right)` : this.tex }
}

/**
 * Lee lo que escribe el alumno: "3", "-2", "0,5", "3/4", "x = -1/2".
 * Devuelve null si no se entiende.
 */
export function leerNumero(texto: string): number | null {
  let s = texto.trim().toLowerCase().replace(/\s+/g, '').replace(/−/g, '-')
  s = s.replace(/^[a-z]\w*=/, '') // quita "x=" o "a=" delante
  s = s.replace(',', '.')
  if (s === '') return null
  const partes = s.split('/')
  if (partes.length > 2) return null
  const nums = partes.map((p) => (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(p) ? Number(p) : NaN))
  if (nums.some(Number.isNaN)) return null
  if (nums.length === 2) return nums[1] === 0 ? null : nums[0] / nums[1]
  return nums[0]
}

export const iguales = (a: number, b: number) => Math.abs(a - b) < 1e-6

/**
 * Escribe un polinomio en LaTeX a partir de sus coeficientes,
 * del grado más alto al más bajo: [2, -3, 0, 1] → 2x^3 - 3x^2 + 1
 */
export function poli(coefs: number[], x = 'x'): string {
  const g = coefs.length - 1
  let s = ''
  coefs.forEach((c, i) => {
    if (c === 0) return
    const e = g - i
    const signo = c < 0 ? '-' : s ? '+' : ''
    const abs = Math.abs(c)
    const num = abs === 1 && e > 0 ? '' : String(abs)
    const letra = e === 0 ? '' : e === 1 ? x : `${x}^{${e}}`
    s += (s ? ` ${signo} ` : signo) + num + letra
  })
  return s || '0'
}

/** Término "+ 3" / "- 3" para escribir detrás de otro término. */
export const sig = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`)

/** Multiplica dos polinomios (listas de coeficientes). */
export function multPoli(a: number[], b: number[]): number[] {
  const r = new Array(a.length + b.length - 1).fill(0)
  a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y)))
  return r
}

/** Valor de un polinomio en x (método de Horner). */
export const evaluar = (coefs: number[], x: number) => coefs.reduce((acc, c) => acc * x + c, 0)

/** Ruffini: divide entre (x - a). Devuelve cociente y resto. */
export function ruffini(coefs: number[], a: number) {
  const fila: number[] = []
  let acc = 0
  for (const c of coefs) {
    acc = acc * a + c
    fila.push(acc)
  }
  return { cociente: fila.slice(0, -1), resto: fila[fila.length - 1] }
}

/** Fracción en LaTeX SIN simplificar: fr(6, 8) → \frac{6}{8} */
export const fr = (n: number, d: number) =>
  d === 1 ? String(n) : (n * d < 0 ? '-' : '') + `\\frac{${Math.abs(n)}}{${Math.abs(d)}}`

/** "= \frac{6}{8} = \frac{3}{4}" solo si se puede simplificar (muestra la simplificación). */
export function simplificando(n: number, d: number): string {
  const q = new Q(n, d)
  if (q.n === n && q.d === d) return ''
  if (q.n === 0) return ' = 0'
  // Muestra entre qué número se divide arriba y abajo
  return ` \\overset{:${Math.abs(n / q.n)}}{=} ${q.tex}`
}

/** Repite un generador hasta que el resultado cumpla una condición (números "limpios"). */
export function repetir<T>(crear: () => T, vale: (t: T) => boolean, max = 500): T {
  let t = crear()
  for (let i = 0; i < max && !vale(t); i++) t = crear()
  return t
}

/** ¿Es una fracción "limpia"? (numerador y denominador pequeños) */
export const limpia = (q: Q, maxN = 30, maxD = 12) => Math.abs(q.n) <= maxN && q.d <= maxD
