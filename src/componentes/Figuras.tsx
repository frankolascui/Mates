// Dibujos que se tocan: mueves algo y ves qué cambia en la gráfica y en la fórmula.
import { useState, type ReactNode } from 'react'
import type { IdFigura } from '../tipos'
import { Area, Asa, Curva, Deslizador, Plano, Punto, Recta, Rotulo, Segmento, n2, t2, type Punto2 } from './Plano'
import { TexLinea } from './Tex'

const R = String.raw
const entre = (x: number, a: number, b: number) => Math.min(Math.max(x, a), b)
const a01 = (x: number, paso = 0.1) => Number((Math.round(x / paso) * paso).toFixed(6))
/** "= 1,5" si el valor es exacto y "≈ 1,58" si va redondeado */
const ig = (x: number, cifras = 2) => `${Math.abs(x - Number(x.toFixed(cifras))) < 1e-9 ? '=' : '\\approx'} ${t2(x, cifras)}`
/** El último término, que no se escribe si es 0 */
const masSi = (n: number) => (n === 0 ? '' : mas(n))
const mas = (n: number, cifras = 2) => (n < 0 ? `- ${t2(-n, cifras)}` : `+ ${t2(n, cifras)}`)

function Marco({ children, lectura, controles, prueba }: { children: ReactNode; lectura: string[]; controles?: ReactNode; prueba: string }) {
  return (
    <figure className="figura">
      {children}
      <div className="lectura" aria-live="off">
        {lectura.map((t, k) => (
          <TexLinea key={k} t={t} />
        ))}
      </div>
      {controles && <div className="controles">{controles}</div>}
      <figcaption>{prueba}</figcaption>
    </figure>
  )
}

const NOTABLES: Record<number, string> = { 0: '0', 30: R`\frac{1}{2}`, 45: R`\frac{\sqrt{2}}{2}`, 60: R`\frac{\sqrt{3}}{2}`, 90: '1' }
/** El seno con su signo: "= √2/2" en los ángulos notables, "≈ 0,777" en el resto */
const senoTex = (g: number) => {
  const a = ((g % 360) + 360) % 360
  const ref = a <= 180 ? Math.min(a, 180 - a) : Math.min(a - 180, 360 - a)
  const t = NOTABLES[ref]
  return t ? '= ' + (a > 180 && t !== '0' ? '-' : '') + t : ig(Math.sin((a * Math.PI) / 180), 3)
}

function Circulo() {
  const [g, setG] = useState(50)
  const r = (g * Math.PI) / 180
  const p: Punto2 = [Math.cos(r), Math.sin(r)]
  const mover = (x: number, y: number) => {
    const a = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
    const cerca = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360].find((n) => Math.abs(n - a) < 2.5)
    setG(Math.round(cerca ?? a) % 360)
  }
  const cuadrante = g % 90 === 0 ? 'Sobre un eje' : `${Math.floor(g / 90) + 1}º cuadrante`
  return (
    <Marco
      prueba="Arrastra el punto por la circunferencia. ¿En qué cuadrantes es negativo el coseno?"
      lectura={[`$\\alpha = ${g}°$`, `$\\text{sen}\\,\\alpha ${senoTex(g)}$`, `$\\cos\\alpha ${senoTex(g + 90)}$`, cuadrante]}
    >
      <Plano v={{ x0: -1.7, x1: 1.7, y0: -1.25, y1: 1.25 }} numeros={false} rejilla={false} descripcion="Circunferencia de radio 1">
        <Arco r={1} hasta={360} clase="tenue" />
        <Arco r={0.25} hasta={g} clase="angulo" />
        <Segmento de={[0, 0]} a={p} color="tinta" />
        <Segmento de={[0, 0]} a={[p[0], 0]} color="b" />
        <Segmento de={[p[0], 0]} a={p} color="c" />
        {Math.abs(p[0]) > 0.3 && <Rotulo en={[p[0] / 2, 0]} dy={p[1] >= 0 ? 18 : -8} color="b">cos</Rotulo>}
        {Math.abs(p[1]) > 0.2 && <Rotulo en={[p[0], p[1] / 2]} dx={p[0] >= 0 ? 8 : -8} dy={4} ancla={p[0] >= 0 ? 'start' : 'end'} color="c">sen</Rotulo>}
        <Asa
          en={p}
          onMover={mover}
          nombre="Ángulo"
          valor={`${g} grados`}
          paso={0.06}
        />
      </Plano>
    </Marco>
  )
}

/** Arco centrado en el origen, desde 0° */
function Arco({ r, hasta, clase }: { r: number; hasta: number; clase: string }) {
  const n = Math.max(2, Math.ceil(hasta / 3))
  const pts = Array.from({ length: n + 1 }, (_, k) => ((hasta * k) / n / 180) * Math.PI)
  return <Trazo puntos={pts.map((t) => [r * Math.cos(t), r * Math.sin(t)])} clase={clase} />
}
function Trazo({ puntos, clase }: { puntos: Punto2[]; clase: string }) {
  return (
    <g className={clase}>
      {puntos.slice(1).map((p, k) => (
        <Segmento key={k} de={puntos[k]} a={p} color="" />
      ))}
    </g>
  )
}

function Parabola() {
  const [[a, b, c], set] = useState<number[]>([1, -2, -3])
  const D = b * b - 4 * a * c
  const xs = a === 0 ? [] : D > 0 ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)] : D === 0 ? [-b / (2 * a)] : []
  const cambiar = (k: number) => (v: number) => set((s) => s.map((x, j) => (j === k ? v : x)))
  return (
    <Marco
      prueba="Sube c poco a poco. ¿En qué momento se queda sin soluciones?"
      lectura={[
        `$y = ${a === 1 ? '' : a === -1 ? '-' : t2(a)}x^2 ${b === 0 ? '' : `${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : t2(Math.abs(b))}x`} ${masSi(c)}$`,
        R`$\Delta = b^2 - 4ac ${ig(D)}$`,
        D > 0 ? '2 cortes: 2 soluciones' : D === 0 ? 'Toca el eje: 1 solución' : 'No corta el eje: sin solución',
      ]}
      controles={
        <>
          <Deslizador nombre="$a$" valor={a} min={-2} max={2} paso={0.5} onCambiar={(v) => cambiar(0)(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} />
          <Deslizador nombre="$b$" valor={b} min={-6} max={6} onCambiar={cambiar(1)} />
          <Deslizador nombre="$c$" valor={c} min={-6} max={8} onCambiar={cambiar(2)} />
        </>
      }
    >
      <Plano v={{ x0: -7, x1: 7, y0: -7, y1: 9 }} proporcion={0.66} descripcion="Parábola">
        <Curva f={(x) => a * x * x + b * x + c} />
        {xs.map((x) => (
          <Punto key={x} en={[x, 0]} color="b" />
        ))}
      </Plano>
    </Marco>
  )
}

function RectaMN() {
  const [m, setM] = useState(2)
  const [n, setN] = useState(-1)
  return (
    <Marco
      prueba="Pon m en negativo. Después deja m quieta y mueve n: la recta no gira, solo sube."
      lectura={[`$y = ${m === 0 ? t2(n) : `${m === 1 ? '' : m === -1 ? '-' : t2(m)}x ${masSi(n)}`}$`, `Avanzas 1 y ${m >= 0 ? 'subes' : 'bajas'} ${n2(Math.abs(m))}`]}
      controles={
        <>
          <Deslizador nombre="$m$, pendiente" valor={m} min={-4} max={4} paso={0.5} onCambiar={setM} />
          <Deslizador nombre="$n$, corte con el eje $y$" valor={n} min={-4} max={4} onCambiar={setN} />
        </>
      }
    >
      <Plano v={{ x0: -7, x1: 7, y0: -5, y1: 5 }} descripcion="Recta">
        <Recta m={m} n={n} color="a" />
        <Segmento de={[0, n]} a={[1, n]} color="tinta" />
        {m !== 0 && <Segmento de={[1, n]} a={[1, n + m]} color="b" />}
        {Math.abs(m) >= 1 && <Rotulo en={[1, n + m / 2]} dx={7} dy={4} ancla="start" color="b">{n2(m).replace('-', '−')}</Rotulo>}
        <Punto en={[0, n]} color="c" />
      </Plano>
    </Marco>
  )
}

function Sistema() {
  const [m, setM] = useState(-1)
  const [n, setN] = useState(4)
  // La primera recta es fija: y = x + 1
  const x = m === 1 ? null : (n - 1) / (1 - m)
  return (
    <Marco
      prueba="Pon la pendiente en 1, como la otra recta. ¿Qué pasa con la solución? ¿Y si además n vale 1?"
      lectura={[
        `$y = x + 1$`,
        `$y = ${m === 0 ? '' : (m === 1 ? '' : m === -1 ? '-' : t2(m)) + 'x '}${m === 0 ? t2(n) : masSi(n)}$`,
        x === null ? (n === 1 ? 'La misma recta: infinitas soluciones' : 'Paralelas: sin solución') : `Se cortan ${ig(x).startsWith('=') ? 'en' : 'cerca de'} $(${t2(x)},\\ ${t2(x + 1)})$`,
      ]}
      controles={
        <>
          <Deslizador nombre="Pendiente de la segunda" valor={m} min={-3} max={3} paso={0.5} onCambiar={setM} />
          <Deslizador nombre="$n$ de la segunda" valor={n} min={-4} max={5} onCambiar={setN} />
        </>
      }
    >
      <Plano v={{ x0: -6, x1: 8, y0: -4, y1: 6 }} descripcion="Dos rectas">
        <Recta m={1} n={1} color="a" />
        <Recta m={m} n={n} color="b" puntos={m === 1 && n === 1} />
        {x !== null && <Punto en={[x, x + 1]} color="c" />}
      </Plano>
    </Marco>
  )
}

const cubica = (x: number) => x ** 3 / 6 - x
const dCubica = (x: number) => (x * x) / 2 - 1

/** El punto se mueve por la curva y la tangente dibuja la derivada. También es la portada de «Hoy». */
export function Tangente({ portada }: { portada?: boolean }) {
  const [x, setX] = useState(-2.4)
  const m = dCubica(x)
  const y = cubica(x)
  const plana = Math.abs(m) < 0.06
  const largo = 1.3 / Math.hypot(1, m)
  const plano = (
    <Plano v={{ x0: -3.6, x1: 3.6, y0: -1.8, y1: 2 }} proporcion={portada ? 0.44 : 0.56} numeros={false} rejilla={!portada} descripcion="Curva con su recta tangente">
      <Curva f={dCubica} color="b" puntos />
      <Curva f={cubica} />
      <Segmento de={[x - largo, y - m * largo]} a={[x + largo, y + m * largo]} color="tinta" />
      <Punto en={[x, m]} color="b" />
      <Asa en={[x, y]} onMover={(nx) => setX(entre(a01(nx, 0.05), -3.2, 3.2))} nombre="Punto de la curva" valor={`x ${n2(x)}, pendiente ${n2(m)}`} paso={0.1} />
    </Plano>
  )
  const estado = plana ? (x < 0 ? 'Pendiente 0: es un máximo' : 'Pendiente 0: es un mínimo') : m > 0 ? 'La curva sube' : 'La curva baja'
  if (portada) {
    return (
      <figure className="figura portada">
        {plano}
        <figcaption>
          <span>Arrastra el punto</span>
          <b>{estado}</b>
        </figcaption>
      </figure>
    )
  }
  return (
    <Marco
      prueba="Arrastra el punto. La línea de puntos apunta la pendiente en cada x: esa es la derivada. Busca dónde vale 0."
      lectura={[`$x = ${t2(x)}$`, `$f'(x) ${ig(plana ? 0 : m)}$`, estado]}
    >
      {plano}
    </Marco>
  )
}

function Logaritmo() {
  const [b, setB] = useState(2)
  const [x, setX] = useState(4)
  const log = (v: number) => Math.log(v) / Math.log(b)
  return (
    <Marco
      prueba="Arrastra el punto. La curva de puntos es la exponencial: el logaritmo hace el camino de vuelta."
      lectura={[`$\\log_{${t2(b)}} ${t2(x)} ${ig(log(x))}$`, `$${t2(b)}^{${t2(log(x))}} ${ig(log(x)).startsWith('=') ? '=' : '\\approx'} ${t2(x)}$`]}
      controles={<Deslizador nombre="Base" valor={b} min={1.5} max={10} paso={0.5} onCambiar={setB} />}
    >
      <Plano v={{ x0: -3, x1: 11, y0: -3.5, y1: 5.5 }} descripcion="Logaritmo y exponencial">
        <Curva f={(v) => b ** v} color="b" puntos />
        <Curva f={(v) => (v > 0 ? log(v) : NaN)} />
        <Segmento de={[x, 0]} a={[x, log(x)]} color="c" />
        <Asa en={[x, log(x)]} onMover={(nx) => setX(entre(a01(nx, 0.25), 0.25, 10))} nombre="Punto de la curva" valor={`logaritmo de ${n2(x)}: ${n2(log(x))}`} paso={0.25} />
      </Plano>
    </Marco>
  )
}

const campana = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)
/** Área bajo la campana hasta z (regla de Simpson) */
export function areaNormal(z: number): number {
  const n = 200
  const h = z / n
  let s = campana(0) + campana(z)
  for (let k = 1; k < n; k++) s += (k % 2 ? 4 : 2) * campana(k * h)
  return 0.5 + (s * h) / 3
}
function Normal() {
  const [[p, q], set] = useState<number[]>([-1, 1])
  const [a, b] = p < q ? [p, q] : [q, p]
  const area = areaNormal(b) - areaNormal(a)
  const mover = (k: number) => (x: number) => set((s) => s.map((v, j) => (j === k ? entre(a01(x), -3.4, 3.4) : v)))
  return (
    <Marco
      prueba="Mueve los dos extremos. Prueba de −1 a 1 y de −2 a 2: son los porcentajes que conviene saber de memoria."
      lectura={[`$P(${t2(a)} \\leq Z \\leq ${t2(b)}) ${ig(area, 4)}$`, `${n2(area * 100, 1)} % de los casos`]}
    >
      <Plano v={{ x0: -3.7, x1: 3.7, y0: -0.09, y1: 0.45 }} proporcion={0.48} rejilla={false} descripcion="Campana de la normal">
        <Area f={campana} de={a} a={b} />
        <Curva f={campana} />
        <Asa en={[p, 0]} onMover={mover(0)} nombre="Un extremo" valor={n2(p)} color="b" />
        <Asa en={[q, 0]} onMover={mover(1)} nombre="Otro extremo" valor={n2(q)} color="b" />
      </Plano>
    </Marco>
  )
}

function Complejo() {
  const [[a, b], set] = useState<Punto2>([3, 2])
  const g = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
  return (
    <Marco
      prueba="Arrastra z. El otro punto es i·z: siempre girado 90° y a la misma distancia del centro."
      lectura={[`$z = ${t2(a)} ${mas(b)}i$`, `$|z| ${ig(Math.hypot(a, b))}$`, `Argumento $${t2(g, 1)}°$`, `$i\\cdot z = ${t2(-b)} ${mas(a)}i$`]}
    >
      <Plano v={{ x0: -7, x1: 7, y0: -5, y1: 5 }} descripcion="Plano de los números complejos">
        <Segmento de={[a, 0]} a={[a, b]} color="tinta" puntos />
        <Segmento de={[0, 0]} a={[-b, a]} color="b" flecha />
        <Segmento de={[0, 0]} a={[a, b]} color="a" />
        <Rotulo en={[-b, a]} dy={a >= 0 ? -10 : 20} color="b">i·z</Rotulo>
        <Rotulo en={[a, b]} dx={0} dy={b >= 0 ? -20 : 30} color="a">z</Rotulo>
        <Asa en={[a, b]} onMover={(x, y) => set([entre(a01(x, 0.5), -4.5, 4.5), entre(a01(y, 0.5), -4.5, 4.5)])} nombre="Número z" valor={`${n2(a)} más ${n2(b)} i`} paso={0.5} />
      </Plano>
    </Marco>
  )
}

function Vectores() {
  const [u, setU] = useState<Punto2>([4, 1])
  const [w, setW] = useState<Punto2>([1, 3])
  const p = u[0] * w[0] + u[1] * w[1]
  const nulo = !(Math.hypot(...u) && Math.hypot(...w))
  const g = nulo ? 0 : (Math.acos(entre(p / Math.hypot(...u) / Math.hypot(...w), -1, 1)) * 180) / Math.PI
  const cuadrar = (x: number, y: number): Punto2 => [entre(Math.round(x), -6, 6), entre(Math.round(y), -4, 4)]
  return (
    <Marco
      prueba="Mueve las puntas hasta que el producto escalar valga 0. ¿Cómo quedan los vectores?"
      lectura={[
        `$\\vec{u} = (${u.join(', ')})$, $\\ \\vec{v} = (${w.join(', ')})$`,
        `$\\vec{u}\\cdot\\vec{v} = ${p}$`,
        nulo ? 'Un vector nulo no tiene dirección' : p === 0 ? 'Perpendiculares: 90°' : `Ángulo: ${n2(g, 1)}°`,
      ]}
    >
      <Plano v={{ x0: -7, x1: 7, y0: -5, y1: 5 }} numeros={false} descripcion="Dos vectores">
        <Segmento de={[0, 0]} a={u} color="a" />
        <Segmento de={[0, 0]} a={w} color="b" />
        <Asa en={u} onMover={(x, y) => setU(cuadrar(x, y))} nombre="Vector u" valor={u.join(', ')} paso={1} />
        <Asa en={w} onMover={(x, y) => setW(cuadrar(x, y))} nombre="Vector v" valor={w.join(', ')} paso={1} color="b" />
        <Rotulo en={u} dy={u[1] >= 0 ? -20 : 30} color="a">u</Rotulo>
        <Rotulo en={w} dy={w[1] >= 0 ? -20 : 30} color="b">v</Rotulo>
      </Plano>
    </Marco>
  )
}

const ENES = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 50, 100, 1000, 10000, 100000]
function NumeroE() {
  const [k, setK] = useState(0)
  const n = ENES[k]
  const v = (1 + 1 / n) ** n
  return (
    <Marco
      prueba="Haz crecer n. El número crece cada vez menos y no pasa de cierto valor."
      lectura={[R`$\left(1 + \frac{1}{${n}}\right)^{${n}} ${ig(v, 5)}$`, `Faltan ${n2(Math.E - v, 5)} para llegar a $e$`]}
      controles={<Deslizador nombre="$n$" valor={k} min={0} max={ENES.length - 1} texto={n.toLocaleString('es')} onCambiar={setK} />}
    >
      <Plano v={{ x0: -1.5, x1: 31, y0: -0.4, y1: 3.2 }} proporcion={0.5} descripcion="Valores de la sucesión que define e">
        <Recta m={0} n={Math.E} color="b" puntos />
        {Array.from({ length: 30 }, (_, j) => j + 1).map((j) => (
          <g key={j} className={j <= n ? '' : 'apagado'}>
            <Punto en={[j, (1 + 1 / j) ** j]} />
          </g>
        ))}
        <Rotulo en={[3, Math.E]} dy={-8} color="b">e</Rotulo>
      </Plano>
    </Marco>
  )
}

function Optimizar() {
  const [x, setX] = useState(4)
  const y = 20 - x
  const A = x * y
  const lado = 5.2 / 20
  return (
    <Marco
      prueba="Con 40 m de valla, busca el rectángulo de mayor área. Fíjate en la curva cuando lo encuentres."
      lectura={[`Lados: ${n2(x)} m y ${n2(y)} m`, `$A(x) = x(20 - x) = ${t2(A)}$ m²`, x === 10 ? 'Área máxima: tangente horizontal' : `$A'(x) = ${t2(20 - 2 * x)}$`]}
      controles={<Deslizador nombre="Lado $x$" valor={x} min={1} max={19} paso={0.5} texto={`${n2(x)} m`} onCambiar={setX} />}
    >
      <div className="figura-doble">
        <Plano v={{ x0: -0.2, x1: 5.4, y0: -0.2, y1: 5.4 }} numeros={false} rejilla={false} descripcion={`Rectángulo de ${n2(x)} por ${n2(y)}`}>
          <Caja ancho={x * lado} alto={y * lado} />
        </Plano>
        <Plano v={{ x0: -2.6, x1: 21, y0: -14, y1: 112 }} proporcion={1} descripcion="Área según el lado">
          <Curva f={(t) => t * (20 - t)} de={0} a={20} />
          <Segmento de={[x - 3, A - 3 * (20 - 2 * x)]} a={[x + 3, A + 3 * (20 - 2 * x)]} color="tinta" />
          <Punto en={[x, A]} color="b" />
        </Plano>
      </div>
    </Marco>
  )
}
function Caja({ ancho, alto }: { ancho: number; alto: number }) {
  const p: Punto2[] = [[0, 0], [ancho, 0], [ancho, alto], [0, alto], [0, 0]]
  return (
    <g>
      <Area f={() => alto} de={0} a={ancho} />
      {p.slice(1).map((q, k) => (
        <Segmento key={k} de={p[k]} a={q} color="a" />
      ))}
    </g>
  )
}

function Absoluto() {
  const [c, setC] = useState(2)
  const [r, setR] = useState(3)
  return (
    <Marco
      prueba="Mueve el centro y la distancia. Los puntos de la zona marcada son los que están a menos de esa distancia."
      lectura={[`$|x ${c < 0 ? '+' : '-'} ${Math.abs(c)}| < ${r}$`, `$x \\in (${c - r}, ${c + r})$`]}
      controles={<Deslizador nombre="Distancia" valor={r} min={1} max={5} onCambiar={setR} />}
    >
      <Plano v={{ x0: -10, x1: 10, y0: -1, y1: 1.2 }} alto={120} rejilla={false} descripcion="Recta numérica">
        <g className="gruesa">
          <Segmento de={[c - r, 0]} a={[c + r, 0]} color="b" />
        </g>
        <Punto en={[c - r, 0]} color="b" hueco />
        <Punto en={[c + r, 0]} color="b" hueco />
        <Segmento de={[c, 0.55]} a={[c + r, 0.55]} color="tinta" flecha />
        <Rotulo en={[c + r / 2, 0.55]} dy={-8}>{r}</Rotulo>
        <Asa en={[c, 0]} onMover={(x) => setC(entre(Math.round(x), -5, 5))} nombre="Centro" valor={String(c)} paso={1} />
      </Plano>
    </Marco>
  )
}

function Transformar() {
  const [h, setH] = useState(2)
  const [k, setK] = useState(1)
  const [e, setE] = useState(1)
  const dentro = h === 0 ? 'x^2' : `(x ${mas(h)})^2`
  return (
    <Marco
      prueba="La de puntos es y = x². Pon h en 2: la gráfica se va a la izquierda, no a la derecha."
      lectura={[`$y = ${e === 1 ? '' : e === -1 ? '-' : t2(e)}${dentro}${k === 0 ? '' : ` ${mas(k)}`}$`, `Vértice en $(${-h || 0}, ${k})$`]}
      controles={
        <>
          <Deslizador nombre="$h$, dentro del paréntesis" valor={h} min={-4} max={4} onCambiar={setH} />
          <Deslizador nombre="$k$, fuera" valor={k} min={-3} max={4} onCambiar={setK} />
          <Deslizador nombre="Número que multiplica" valor={e} min={-3} max={3} paso={0.5} onCambiar={(v) => setE(v === 0 ? (e > 0 ? -0.5 : 0.5) : v)} />
        </>
      }
    >
      <Plano v={{ x0: -7, x1: 7, y0: -4, y1: 6 }} descripcion="Parábola movida">
        <Curva f={(x) => x * x} color="tinta" puntos />
        <Curva f={(x) => e * (x + h) ** 2 + k} />
        <Punto en={[-h, k]} color="b" />
      </Plano>
    </Marco>
  )
}

function Asintotas() {
  const [a, setA] = useState(2)
  const [p, setP] = useState(1)
  // Se elige el numerador para que nunca se simplifique con el denominador
  const b = 2 - a * p
  const f = (x: number) => (a * x + b) / (x - p)
  return (
    <Marco
      prueba="Mueve p y a. La gráfica se pega a las rectas de puntos, pero al acercarse a la vertical se dispara."
      lectura={[
        `$f(x) = \\frac{${a === 0 ? '' : `${a === 1 ? '' : a === -1 ? '-' : a}x`}${a === 0 ? b : b === 0 ? '' : ` ${mas(b)}`}}{${p === 0 ? 'x' : `x ${mas(-p)}`}}$`,
        `Vertical: $x = ${p}$`,
        `Horizontal: $y = ${a}$`,
      ]}
      controles={
        <>
          <Deslizador nombre="$p$, anula el denominador" valor={p} min={-4} max={4} onCambiar={setP} />
          <Deslizador nombre="$a$, coeficiente de $x$ arriba" valor={a} min={-3} max={3} onCambiar={setA} />
        </>
      }
    >
      <Plano v={{ x0: -9, x1: 9, y0: -6, y1: 6 }} descripcion="Función con asíntotas">
        <Recta x={p} color="b" puntos />
        <Recta m={0} n={a} color="c" puntos />
        <Curva f={f} a={p - 1e-6} />
        <Curva f={f} de={p + 1e-6} />
      </Plano>
    </Marco>
  )
}

const FIGURAS: Record<IdFigura, () => ReactNode> = {
  circulo: Circulo,
  parabola: Parabola,
  recta: RectaMN,
  sistema: Sistema,
  tangente: Tangente as () => ReactNode,
  logaritmo: Logaritmo,
  normal: Normal,
  complejo: Complejo,
  vectores: Vectores,
  numeroE: NumeroE,
  optimizar: Optimizar,
  absoluto: Absoluto,
  transformar: Transformar,
  asintotas: Asintotas,
}

export function Figura({ id }: { id: IdFigura }) {
  const F = FIGURAS[id]
  return <F />
}
