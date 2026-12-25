// Cálculo rápido: operaciones de un vistazo contra el reloj. Todas dan un número entero.
import { elegir, ent, noCero } from './mates'
import { dia } from './progreso'
import { leer } from './almacen'

const R = String.raw
export type Cuenta = { texto: string; valor: number }
const par = (n: number) => (n < 0 ? `(${n})` : String(n))

export const MODOS = {
  signos: {
    nombre: 'Signos',
    detalle: 'Sumas, restas y productos con negativos',
    crear: (): Cuenta => {
      const a = noCero(-12, 12), b = noCero(-12, 12)
      return elegir([
        { texto: `${a} + ${par(b)}`, valor: a + b },
        { texto: `${a} - ${par(b)}`, valor: a - b },
        { texto: `${par(a)}\\cdot ${par(b)}`, valor: a * b },
        { texto: `${a * b} : ${par(b)}`, valor: a },
      ])
    },
  },
  tablas: {
    nombre: 'Multiplicar',
    detalle: 'Tablas hasta el 15 y divisiones exactas',
    crear: (): Cuenta => {
      const a = ent(3, 15), b = ent(3, 12)
      return Math.random() < 0.7 ? { texto: `${a}\\cdot ${b}`, valor: a * b } : { texto: `${a * b} : ${b}`, valor: a }
    },
  },
  cuadrados: {
    nombre: 'Cuadrados y raíces',
    detalle: 'Los que salen en todas las ecuaciones',
    crear: (): Cuenta => {
      const a = ent(2, 16), c = ent(2, 5)
      return elegir([
        { texto: `${a}^2`, valor: a * a },
        { texto: R`\sqrt{${a * a}}`, valor: a },
        { texto: `(-${a})^2`, valor: a * a },
        { texto: `-${a}^2`, valor: -a * a },
        { texto: `${c}^3`, valor: c ** 3 },
        { texto: `(-${c})^3`, valor: -(c ** 3) },
        { texto: R`\sqrt[3]{${c ** 3}}`, valor: c },
      ])
    },
  },
  logaritmos: {
    nombre: 'Potencias y logaritmos',
    detalle: 'Exponentes y logaritmos exactos',
    crear: (): Cuenta => {
      const [b, max] = elegir([[2, 8], [3, 4], [5, 3], [10, 5]])
      const e = ent(1, max), n = ent(1, 5)
      return elegir([
        { texto: `${b}^{${e}}`, valor: b ** e },
        { texto: b === 10 ? `\\log ${b ** e}` : `\\log_{${b}} ${b ** e}`, valor: e },
        { texto: b === 10 ? `\\log ${10 ** -e === 0.1 ? '0{,}1' : `10^{-${e}}`}` : R`\log_{${b}} \frac{1}{${b ** e}}`, valor: -e },
        { texto: `\\ln e^{${n}}`, valor: n },
        { texto: `${b}^0`, valor: 1 },
      ])
    },
  },
  fracciones: {
    nombre: 'Fracciones y porcentajes',
    detalle: 'La parte de un número, de cabeza',
    crear: (): Cuenta => {
      const [n, d] = elegir([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8]])
      const k = ent(2, 12)
      const [p, base] = elegir([[10, 10], [20, 5], [25, 4], [50, 2], [75, 4], [5, 20], [30, 10]])
      const m = base * ent(2, 12)
      return Math.random() < 0.6
        ? { texto: R`\frac{${n}}{${d}}\text{ de }${d * k}`, valor: n * k }
        : { texto: R`${p}\,\%\text{ de }${m}`, valor: (p * m) / 100 }
    },
  },
}
export type Modo = keyof typeof MODOS

/** Sin repetir la que acaba de salir */
export function otraCuenta(modo: Modo, antes?: Cuenta): Cuenta {
  let c = MODOS[modo].crear()
  for (let k = 0; k < 10 && c.texto === antes?.texto; k++) c = MODOS[modo].crear()
  return c
}

export type Marca = { fecha: string; n: number }
export type Marcas = Partial<Record<Modo, { mejor: number; ultimas: Marca[] }>>
export const leerMarcas = () => leer<Marcas>('calculo') ?? {}
export function apuntarMarca(m: Marcas, modo: Modo, n: number): Marcas {
  const antes = m[modo]
  return { ...m, [modo]: { mejor: Math.max(antes?.mejor ?? 0, n), ultimas: [...(antes?.ultimas ?? []), { fecha: dia(), n }].slice(-10) } }
}
