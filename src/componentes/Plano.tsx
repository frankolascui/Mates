// Unos ejes que se adaptan al ancho disponible, y lo que se dibuja encima.
import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { TexLinea } from './Tex'

export type Ventana = { x0: number; x1: number; y0: number; y1: number }
export type Punto2 = [number, number]
type Escala = { v: Ventana; ancho: number; alto: number; X: (x: number) => number; Y: (y: number) => number; svg: React.RefObject<SVGSVGElement | null> }

const Contexto = createContext<Escala | null>(null)
export const useEscala = () => useContext(Contexto)!

/** Número con coma y sin ceros de más */
export const n2 = (x: number, cifras = 2) => {
  const s = String(Number(x.toFixed(cifras)))
  return (s === '-0' ? '0' : s).replace('.', ',')
}
/** Lo mismo, dentro de una fórmula */
export const t2 = (x: number, cifras = 2) => n2(x, cifras).replace(',', '{,}')

/** Separación de la cuadrícula: 1, 2 o 5 por una potencia de 10 */
function pasoBonito(rango: number, ancho: number) {
  const bruto = (rango * 56) / ancho
  const p = 10 ** Math.floor(Math.log10(bruto))
  return p * (bruto / p <= 1 ? 1 : bruto / p <= 2 ? 2 : bruto / p <= 5 ? 5 : 10)
}
const marcas = (a: number, b: number, paso: number) => {
  const r: number[] = []
  for (let k = Math.ceil(a / paso); k * paso <= b; k++) r.push(k * paso)
  return r
}

/** Ancho real del elemento, para dibujar en píxeles y que el texto no encoja en el móvil */
export function useAncho<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [ancho, setAncho] = useState(600)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = () => el.clientWidth && setAncho(el.clientWidth)
    medir()
    const o = new ResizeObserver(medir)
    o.observe(el)
    return () => o.disconnect()
  }, [])
  return [ref, ancho] as const
}

export function Plano({
  v,
  proporcion,
  alto: altoFijo,
  numeros = true,
  rejilla = true,
  descripcion,
  children,
}: {
  v: Ventana
  /** Alto entre ancho. Sin ella, la misma escala en los dos ejes */
  proporcion?: number
  alto?: number
  numeros?: boolean
  rejilla?: boolean
  descripcion: string
  children?: ReactNode
}) {
  const [caja, ancho] = useAncho<HTMLDivElement>()
  const svg = useRef<SVGSVGElement>(null)
  const alto = altoFijo ?? Math.round(ancho * (proporcion ?? (v.y1 - v.y0) / (v.x1 - v.x0)))
  const X = (x: number) => ((x - v.x0) / (v.x1 - v.x0)) * ancho
  const Y = (y: number) => alto - ((y - v.y0) / (v.y1 - v.y0)) * alto
  const px = pasoBonito(v.x1 - v.x0, ancho)
  const py = pasoBonito(v.y1 - v.y0, alto)
  const xs = marcas(v.x0, v.x1, px)
  const ys = marcas(v.y0, v.y1, py)
  // Si el eje queda fuera, los números van pegados al borde
  const ejeY = Math.min(Math.max(Y(0), 0), alto)
  const ejeX = Math.min(Math.max(X(0), 0), ancho)
  const abajo = ejeY + 18 < alto
  const izquierda = ejeX > 30
  const cifras = (p: number) => Math.max(0, -Math.floor(Math.log10(p) + 1e-9))
  return (
    <div className="plano" ref={caja}>
      <svg ref={svg} viewBox={`0 0 ${ancho} ${alto}`} width={ancho} height={alto} role="group" aria-label={descripcion}>
        {rejilla && (
          <g className="rejilla">
            {xs.map((x) => (
              <line key={x} x1={X(x)} x2={X(x)} y1={0} y2={alto} />
            ))}
            {ys.map((y) => (
              <line key={y} y1={Y(y)} y2={Y(y)} x1={0} x2={ancho} />
            ))}
          </g>
        )}
        <g className="ejes">
          <line x1={0} x2={ancho} y1={Y(0)} y2={Y(0)} />
          <line x1={X(0)} x2={X(0)} y1={0} y2={alto} />
        </g>
        {numeros && (
          <g className="numeros" aria-hidden>
            {xs.map((x) =>
              Math.abs(x) < px / 2 || X(x) < 10 || X(x) > ancho - 10 ? null : (
                <text key={x} x={X(x)} y={abajo ? ejeY + 15 : ejeY - 6} textAnchor="middle">
                  {n2(x, cifras(px)).replace('-', '−')}
                </text>
              ),
            )}
            {ys.map((y) =>
              Math.abs(y) < py / 2 || Y(y) < 10 || Y(y) > alto - 10 ? null : (
                <text key={y} y={Y(y) + 4} x={izquierda ? ejeX - 6 : ejeX + 6} textAnchor={izquierda ? 'end' : 'start'}>
                  {n2(y, cifras(py)).replace('-', '−')}
                </text>
              ),
            )}
          </g>
        )}
        <Contexto value={{ v, ancho, alto, X, Y, svg }}>{children}</Contexto>
      </svg>
    </div>
  )
}

/** La gráfica de una función. Se corta donde no existe y en las asíntotas. */
export function Curva({ f, color = 'a', de = -Infinity, a = Infinity, puntos }: { f: (x: number) => number; color?: string; de?: number; a?: number; puntos?: boolean }) {
  const { v, ancho, alto, X, Y } = useEscala()
  const d = (() => {
    const ini = Math.max(v.x0, de)
    const fin = Math.min(v.x1, a)
    const n = Math.max(2, Math.ceil((X(fin) - X(ini)) / 1.5))
    let s = ''
    let antes: number | null = null
    for (let k = 0; k <= n; k++) {
      const x = ini + ((fin - ini) * k) / n
      const y = f(x)
      const py = Y(y)
      if (!Number.isFinite(py)) {
        antes = null
        continue
      }
      const c = Math.min(Math.max(py, -alto), 2 * alto)
      // Un salto de lado a lado de la pantalla es una asíntota, no una línea
      const salto = antes !== null && Math.abs(c - antes) > alto && (antes < 0 || antes > alto || c < 0 || c > alto)
      s += `${antes === null || salto ? 'M' : 'L'}${X(x).toFixed(1)} ${c.toFixed(1)}`
      antes = c
    }
    return s
  })()
  return ancho > 0 ? <path className={`curva c-${color}` + (puntos ? ' a-puntos' : '')} d={d} /> : null
}

export function Segmento({ de, a, color = 'b', puntos, flecha }: { de: Punto2; a: Punto2; color?: string; puntos?: boolean; flecha?: boolean }) {
  const { X, Y } = useEscala()
  const [x1, y1, x2, y2] = [X(de[0]), Y(de[1]), X(a[0]), Y(a[1])]
  const largo = Math.hypot(x2 - x1, y2 - y1)
  const [ux, uy] = largo ? [(x2 - x1) / largo, (y2 - y1) / largo] : [0, 0]
  return (
    <g className={`c-${color}`}>
      <line className={'trazo' + (puntos ? ' a-puntos' : '')} x1={x1} y1={y1} x2={x2} y2={y2} />
      {flecha && largo > 14 && (
        <path className="punta" d={`M${x2} ${y2}L${x2 - 11 * ux - 5 * uy} ${y2 - 11 * uy + 5 * ux}L${x2 - 11 * ux + 5 * uy} ${y2 - 11 * uy - 5 * ux}Z`} />
      )}
    </g>
  )
}

/** Recta que cruza toda la pantalla: y = mx + n, o x = c */
export function Recta({ m, n, x, color = 'b', puntos }: { m?: number; n?: number; x?: number; color?: string; puntos?: boolean }) {
  const { v } = useEscala()
  return x !== undefined ? (
    <Segmento de={[x, v.y0]} a={[x, v.y1]} {...{ color, puntos }} />
  ) : (
    <Segmento de={[v.x0, m! * v.x0 + n!]} a={[v.x1, m! * v.x1 + n!]} {...{ color, puntos }} />
  )
}

export function Punto({ en, color = 'a', hueco }: { en: Punto2; color?: string; hueco?: boolean }) {
  const { X, Y } = useEscala()
  return <circle className={`punto c-${color}` + (hueco ? ' hueco' : '')} cx={X(en[0])} cy={Y(en[1])} r={4.5} />
}

export function Rotulo({ en, children, color = '', dx = 0, dy = 0, ancla = 'middle' }: { en: Punto2; children: ReactNode; color?: string; dx?: number; dy?: number; ancla?: 'start' | 'middle' | 'end' }) {
  const { X, Y } = useEscala()
  return (
    <text className={`rotulo c-${color}`} x={X(en[0]) + dx} y={Y(en[1]) + dy} textAnchor={ancla}>
      {children}
    </text>
  )
}

/** Un punto que se arrastra con el dedo, el ratón o las flechas del teclado. */
export function Asa({
  en,
  onMover,
  nombre,
  valor,
  color = 'a',
  paso = 0.1,
}: {
  en: Punto2
  onMover: (x: number, y: number) => void
  nombre: string
  /** Dónde está, para quien no ve el dibujo */
  valor: string
  color?: string
  paso?: number
}) {
  const { v, ancho, alto, X, Y, svg } = useEscala()
  const [movido, setMovido] = useState(false)
  function alPunto(e: PointerEvent) {
    const r = svg.current!.getBoundingClientRect()
    onMover(v.x0 + ((e.clientX - r.left) / ancho) * (v.x1 - v.x0), v.y1 - ((e.clientY - r.top) / alto) * (v.y1 - v.y0))
  }
  function tecla(e: KeyboardEvent) {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
    if (!d) return
    e.preventDefault()
    setMovido(true)
    onMover(en[0] + d[0] * paso, en[1] + d[1] * paso)
  }
  return (
    <g
      className={`asa c-${color}` + (movido ? ' movido' : '')}
      transform={`translate(${X(en[0])} ${Y(en[1])})`}
      tabIndex={0}
      role="slider"
      aria-label={nombre}
      aria-valuenow={Number(en[0].toFixed(2))}
      aria-valuetext={valor}
      onKeyDown={tecla}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setMovido(true)
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && alPunto(e)}
    >
      <circle className="halo" r={24} />
      <circle className="aro" r={13} />
      <circle className="nucleo" r={7} />
    </g>
  )
}

/** Un número que se cambia deslizando */
export function Deslizador({
  nombre,
  valor,
  min,
  max,
  paso = 1,
  texto,
  onCambiar,
}: {
  /** Puede llevar $fórmulas$ */
  nombre: string
  valor: number
  min: number
  max: number
  paso?: number
  texto?: string
  onCambiar: (v: number) => void
}) {
  const lleno = ((valor - min) / (max - min)) * 100
  return (
    <label className="deslizador">
      <span>
        <TexLinea t={nombre} />
        <b>{texto ?? n2(valor).replace('-', '−')}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={paso}
        value={valor}
        style={{ '--lleno': `${lleno}%` } as React.CSSProperties}
        onChange={(e) => onCambiar(Number(e.target.value))}
      />
    </label>
  )
}

/** Zona bajo una curva */
export function Area({ f, de, a, color = 'a' }: { f: (x: number) => number; de: number; a: number; color?: string }) {
  const { X, Y } = useEscala()
  const d = useMemo(() => {
    const n = 80
    const ps = Array.from({ length: n + 1 }, (_, k) => de + ((a - de) * k) / n).map((x) => `L${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`)
    return `M${X(de)} ${Y(0)}${ps.join('')}L${X(a)} ${Y(0)}Z`
  }, [X, Y, f, de, a])
  return <path className={`area c-${color}`} d={d} />
}
