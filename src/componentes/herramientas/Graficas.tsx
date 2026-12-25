import { useEffect, useMemo, useRef, useState } from 'react'
import { ErrorDeLectura, calcular, derivar, leerExpresion, tex, type Expr } from '../../expresion'
import { ceros, notables, type Notable } from '../../analisis'
import { useGuardado } from '../../almacen'
import { Curva, Plano, Punto, Segmento, n2, t2, useAncho, type Ventana } from '../Plano'
import { TexLinea } from '../Tex'
import { CampoFuncion, TeclasFuncion } from './CampoFuncion'
import { MarcoHerramienta } from './Marco'

const COLORES = ['a', 'b', 'c'] as const
const NOMBRES = ['f', 'g', 'h'] as const
const EJEMPLOS = ['x^2 - 2x - 3', 'x^3/3 - 2x', '(2x+1)/(x-1)', 'sen(x)', 'ln(x)', 'e^(-x^2)']
const TIPOS: Record<Notable['tipo'], string> = { corte: 'Corta el eje x', maximo: 'Máximo', minimo: 'Mínimo', cruce: 'Se cruzan' }

type Estado = { textos: string[]; derivada: boolean; centro: [number, number]; escala: number }
/** escala: unidades que caben a lo ancho */
const inicial = (): Estado => ({ textos: [EJEMPLOS[0], '', ''], derivada: false, centro: [0, 0], escala: 14 })

function leerFuncion(t: string): { e?: Expr; error?: string } {
  if (!t.trim()) return {}
  try {
    return { e: leerExpresion(t) }
  } catch (x) {
    if (x instanceof ErrorDeLectura) return { error: x.message }
    throw x
  }
}

export function Graficas({ onSalir }: { onSalir: () => void }) {
  const [{ textos, derivada, centro, escala }, set] = useGuardado<Estado>('graficas', inicial)
  const [activa, setActiva] = useState(0)
  const [cursor, setCursor] = useState<number | null>(null)
  const campos = useRef<(HTMLInputElement | null)[]>([])
  const [caja, ancho] = useAncho<HTMLDivElement>()
  const alto = Math.round(Math.min(Math.max(ancho * 0.72, 300), 480))
  const v: Ventana = useMemo(() => {
    const [cx, cy] = centro
    const media = escala / 2
    const mediaY = (media * alto) / ancho
    return { x0: cx - media, x1: cx + media, y0: cy - mediaY, y1: cy + mediaY }
  }, [centro, escala, alto, ancho])

  const leidas = useMemo(() => textos.map(leerFuncion), [textos])
  const fs = useMemo(
    () =>
      leidas.map(({ e }) => {
        if (!e) return null
        const d = derivar(e)
        return { e, d, f: (x: number) => calcular(e, x), df: (x: number) => calcular(d, x) }
      }),
    [leidas],
  )
  const puntos = useMemo(() => {
    const visible = (p: Notable) => p.y >= v.y0 && p.y <= v.y1
    const de = fs.flatMap((g, k) => (g ? notables(g.f, g.df, v.x0, v.x1).filter(visible).map((p) => ({ ...p, k })) : []))
    const cruces = [[0, 1], [0, 2], [1, 2]].flatMap(([i, j]) => {
      const [p, q] = [fs[i], fs[j]]
      if (!p || !q) return []
      const xs = ceros((x) => p.f(x) - q.f(x), v.x0, v.x1)
      return xs.length > 40 ? [] : xs.map((x) => ({ tipo: 'cruce' as const, x, y: p.f(x), k: i, j })).filter(visible)
    })
    return [...de, ...cruces]
  }, [fs, v])

  const escribir = (k: number, t: string) => set((s) => ({ ...s, textos: s.textos.map((x, j) => (j === k ? t : x)) }))

  // Arrastrar para moverse, dos dedos o la rueda para acercar
  const dedos = useRef(new Map<number, [number, number]>())
  const mover = useRef<{ x: number; y: number; lejos: boolean } | null>(null)
  const zona = useRef<HTMLDivElement>(null)
  const acercar = (factor: number, px = ancho / 2, py = alto / 2) =>
    set((s) => {
      const nueva = Math.min(Math.max(s.escala * factor, 0.5), 2000)
      const real = nueva / s.escala
      const u = s.escala / ancho
      // El punto bajo el dedo se queda quieto
      const [mx, my] = [s.centro[0] + (px - ancho / 2) * u, s.centro[1] - (py - alto / 2) * u]
      return { ...s, escala: nueva, centro: [mx + (s.centro[0] - mx) * real, my + (s.centro[1] - my) * real] }
    })
  const acercarRef = useRef(acercar)
  useEffect(() => {
    acercarRef.current = acercar
  })
  useEffect(() => {
    const el = zona.current
    if (!el) return
    const rueda = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      acercarRef.current(Math.exp(Math.min(Math.max(e.deltaY, -100), 100) / 400), e.clientX - r.left, e.clientY - r.top)
    }
    el.addEventListener('wheel', rueda, { passive: false })
    return () => el.removeEventListener('wheel', rueda)
  }, [])
  const local = (e: React.PointerEvent): [number, number] => {
    const r = zona.current!.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const aX = (px: number) => v.x0 + (px / ancho) * escala

  function bajar(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId)
    const [x, y] = local(e)
    dedos.current.set(e.pointerId, [x, y])
    mover.current = dedos.current.size === 1 ? { x, y, lejos: false } : null
  }
  function arrastrar(e: React.PointerEvent) {
    const [x, y] = local(e)
    const antes = dedos.current.get(e.pointerId)
    if (!antes) {
      if (e.pointerType === 'mouse') setCursor(aX(x))
      return
    }
    if (dedos.current.size === 2) {
      const [id] = [...dedos.current.keys()].filter((k) => k !== e.pointerId)
      const otro = dedos.current.get(id)!
      const d0 = Math.hypot(antes[0] - otro[0], antes[1] - otro[1])
      const d1 = Math.hypot(x - otro[0], y - otro[1])
      if (d0 > 10 && d1 > 10) acercar(d0 / d1, (x + otro[0]) / 2, (y + otro[1]) / 2)
    } else if (mover.current) {
      if (!mover.current.lejos && Math.hypot(x - mover.current.x, y - mover.current.y) < 6) return
      mover.current.lejos = true
      set((s) => ({ ...s, centro: [s.centro[0] - ((x - antes[0]) * s.escala) / ancho, s.centro[1] + ((y - antes[1]) * s.escala) / ancho] }))
    }
    dedos.current.set(e.pointerId, [x, y])
  }
  function soltar(e: React.PointerEvent) {
    // Un toque sin arrastrar: leer el valor en ese punto
    if (e.type === 'pointerup' && mover.current && !mover.current.lejos) setCursor(aX(local(e)[0]))
    dedos.current.delete(e.pointerId)
    if (!dedos.current.size) mover.current = null
  }

  // El valor redondeado a lo que de verdad se distingue en pantalla
  const cx = cursor === null ? null : Number(cursor.toPrecision(3))
  const hayAlgo = fs.some(Boolean)
  return (
    <MarcoHerramienta titulo="Gráficas" ancho onSalir={onSalir}>
      <div className="graficas">
        <div ref={caja} className="lienzo">
          <div
            ref={zona}
            className="zona"
            onPointerDown={bajar}
            onPointerMove={arrastrar}
            onPointerUp={soltar}
            onPointerCancel={soltar}
            onPointerLeave={(e) => e.pointerType === 'mouse' && setCursor(null)}
          >
            <Plano v={v} alto={alto} descripcion={`Gráfica de ${textos.filter((t) => t.trim()).join(', ') || 'ninguna función'}`}>
              {derivada && fs.map((g, k) => g && <Curva key={k} f={g.df} color={COLORES[k]} puntos />)}
              {fs.map((g, k) => g && <Curva key={k} f={g.f} color={COLORES[k]} />)}
              {puntos.map((p, n) => (
                <Punto key={n} en={[p.x, p.y]} color={COLORES[p.k]} />
              ))}
              {cx !== null && (
                <>
                  <Segmento de={[cx, v.y0]} a={[cx, v.y1]} color="tinta" puntos />
                  {fs.map((g, k) => g && Number.isFinite(g.f(cx)) && <Punto key={k} en={[cx, g.f(cx)]} color={COLORES[k]} hueco />)}
                </>
              )}
            </Plano>
          </div>
          <div className="zoom">
            <button aria-label="Acercar" onClick={() => acercar(0.7)}>+</button>
            <button aria-label="Alejar" onClick={() => acercar(1 / 0.7)}>−</button>
            <button aria-label="Volver al centro" onClick={() => set((s) => ({ ...s, centro: [0, 0], escala: 14 }))}>
              <svg viewBox="0 0 24 24" className="trazo-icono" aria-hidden>
                <path d="M12 4v4 M12 16v4 M4 12h4 M16 12h4" />
              </svg>
            </button>
          </div>
        </div>
        <div className="lectura-valores" aria-live="polite">
          {cx === null ? (
            <span>{hayAlgo ? 'Toca la gráfica para leer valores. Arrastra para moverte.' : 'Escribe una función para dibujarla.'}</span>
          ) : (
            <>
              <TexLinea t={`$x = ${t2(cx, 3)}$`} />
              {fs.map((g, k) => {
                if (!g) return null
                const y = g.f(cx)
                return (
                  <span key={k} className={`c-${COLORES[k]}`}>
                    <TexLinea t={Number.isFinite(y) ? `$${NOMBRES[k]}(x) = ${t2(y, 3)}$` : `$${NOMBRES[k]}(x)$ no existe`} />
                  </span>
                )
              })}
            </>
          )}
        </div>
      </div>

      <div className="funciones">
        {textos.map((t, k) => (
          <div key={k} className={`funcion c-${COLORES[k]}`}>
            <span className="nombre-funcion">{NOMBRES[k]}(x) =</span>
            <CampoFuncion
              ref={(el) => {
                campos.current[k] = el
              }}
              etiqueta={`Función ${NOMBRES[k]}`}
              ejemplo={EJEMPLOS[k + 1]}
              valor={t}
              error={leidas[k].error}
              onCambiar={(x) => escribir(k, x)}
              onFoco={() => setActiva(k)}
            />
            {t && (
              <button className="icono" aria-label={`Borrar ${NOMBRES[k]}`} onClick={() => escribir(k, '')}>
                ✕
              </button>
            )}
          </div>
        ))}
        <TeclasFuncion campo={() => campos.current[activa]} onCambiar={(t) => escribir(activa, t)} />
        <label className="interruptor">
          <input type="checkbox" checked={derivada} onChange={(e) => set((s) => ({ ...s, derivada: e.target.checked }))} />
          Dibujar también la derivada, a puntos
        </label>
      </div>

      {derivada && hayAlgo && (
        <div className="lista-derivadas">
          {fs.map((g, k) => g && <TexLinea key={k} t={`$${NOMBRES[k]}'(x) = ${tex(g.d)}$`} />)}
        </div>
      )}

      {puntos.length > 0 && (
        <section className="bloque">
          <h2>Puntos que se ven</h2>
          <ul className="detalle compacto">
            {puntos.slice(0, 14).map((p, n) => (
              <li key={n}>
                <span className={`c-${COLORES[p.k]}`}>
                  {'j' in p ? `${NOMBRES[p.k]} y ${NOMBRES[p.j as number]}: se cruzan` : `${NOMBRES[p.k]}: ${TIPOS[p.tipo].toLowerCase()}`}
                </span>
                <span>
                  ({n2(p.x, 3)}; {n2(p.y, 3)})
                </span>
              </li>
            ))}
          </ul>
          <p className="nota">Calculados con decimales. En un examen se piden exactos: úsalos para comprobar.</p>
        </section>
      )}

      <div className="ejemplos">
        <span className="nota">Prueba con</span>
        {EJEMPLOS.map((e) => (
          <button key={e} className="ficha" onClick={() => escribir(activa, e)}>
            {e}
          </button>
        ))}
      </div>
    </MarcoHerramienta>
  )
}
