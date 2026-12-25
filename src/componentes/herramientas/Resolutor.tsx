import { useRef, useState } from 'react'
import type { Paso } from '../../tipos'
import { ErrorDeLectura } from '../../expresion'
import { derivada, factorizar, leerQ, segundoGrado, sistema, triangulo, type Resuelto } from '../../resolver'
import { Q } from '../../mates'
import { Campos, Teclado, esTactil, useAtajos } from '../Campos'
import { Procedimiento } from '../Procedimiento'
import { Tex } from '../Tex'
import { CampoFuncion, TeclasFuncion } from './CampoFuncion'
import { MarcoHerramienta } from './Marco'

type Tipo = {
  nombre: string
  forma: string
  /** Casillas de números, o nada si se escribe una expresión */
  campos?: string[]
  ejemplo: string[]
  nota?: string
  resolver: (textos: string[]) => Resuelto
}
const R = String.raw
const falla = (aviso: string): Resuelto => ({ resultado: '', pasos: [], aviso })

/** Lee todas las casillas; una vacía vale 0 */
function conNumeros(textos: string[], n: number, f: (qs: Q[]) => Resuelto): Resuelto {
  if (textos.every((t) => !t?.trim())) return falla('Rellena las casillas.')
  const qs = Array.from({ length: n }, (_, k) => (textos[k]?.trim() ? leerQ(textos[k]) : new Q(0)))
  const malo = qs.findIndex((q) => q === null)
  return malo >= 0 ? falla(`No entiendo «${textos[malo]}». Escribe un número como 3, -2, 0,5 o 3/4.`) : f(qs as Q[])
}

const TIPOS: Tipo[] = [
  {
    nombre: '2º grado',
    forma: '$ax^2 + bx + c = 0$',
    campos: ['$a$', '$b$', '$c$'],
    ejemplo: ['2', '-4', '-1'],
    resolver: (t) => conNumeros(t, 3, ([a, b, c]) => segundoGrado(a, b, c)),
  },
  {
    nombre: 'Sistema 2×2',
    forma: R`$$\begin{cases} a\,x + b\,y = c \\ d\,x + e\,y = f \end{cases}$$`,
    campos: ['$a$', '$b$', '$c$', '$d$', '$e$', '$f$'],
    ejemplo: ['3', '2', '7', '5', '-3', '-1'],
    resolver: (t) => conNumeros(t, 6, sistema),
  },
  {
    nombre: 'Factorizar',
    forma: 'Un polinomio con números enteros',
    ejemplo: ['x^3 - 4x^2 + x + 6'],
    resolver: ([t]) => factorizar(t),
  },
  {
    nombre: 'Derivar',
    forma: 'Cualquier función de $x$',
    ejemplo: ['x^2 · ln(3x+1)'],
    resolver: ([t]) => derivada(t),
  },
  {
    nombre: 'Triángulo',
    forma: 'Escribe tres datos y deja vacío el resto. El lado $a$ está enfrente del ángulo $A$.',
    campos: ['Lado $a$', 'Lado $b$', 'Lado $c$', 'Ángulo $A$ (grados)', 'Ángulo $B$ (grados)', 'Ángulo $C$ (grados)'],
    ejemplo: ['', '5', '8', '60', '', ''],
    nota: 'Los resultados van redondeados a dos decimales.',
    resolver: (t) => {
      const qs = Array.from({ length: 6 }, (_, k) => (t[k]?.trim() ? leerQ(t[k]) : undefined))
      const malo = qs.findIndex((q) => q === null)
      return malo >= 0 ? falla(`No entiendo «${t[malo]}».`) : triangulo(qs.map((q) => q?.valor ?? null))
    },
  },
]

/** Resuelve lo que le des, pero enseñando el camino: los pasos se abren de uno en uno. */
export function Resolutor({ onSalir }: { onSalir: () => void }) {
  const [k, setK] = useState(0)
  const [textos, setTextos] = useState<string[]>([])
  const [activo, setActivo] = useState(0)
  const [r, setR] = useState<Resuelto | null>(null)
  const [vistos, setVistos] = useState(1)
  const campo = useRef<HTMLInputElement>(null)
  const salida = useRef<HTMLDivElement>(null)
  const tipo = TIPOS[k]
  const [paso, setPaso] = useState<Paso>(() => crearPaso(TIPOS[0]))

  function crearPaso(t: Tipo): Paso {
    return { tipo: 'numero', pregunta: '', campos: (t.campos ?? []).map((etiqueta) => ({ etiqueta, valor: 0 })), pista: '', solucion: '' }
  }
  function cambiar(ts: string[]) {
    setTextos(ts)
    setR(null)
  }
  function elegirTipo(n: number) {
    setK(n)
    setPaso(crearPaso(TIPOS[n]))
    setActivo(0)
    cambiar([])
  }
  function resolver(ts = textos) {
    let x: Resuelto
    try {
      x = tipo.resolver(tipo.campos ? ts : [ts[0] ?? ''])
    } catch (e) {
      if (!(e instanceof ErrorDeLectura)) throw e
      x = falla(e.message)
    }
    setR(x)
    setVistos(1)
    if (x.pasos.length) {
      ;(document.activeElement as HTMLElement | null)?.blur()
      requestAnimationFrame(() => salida.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
    }
  }
  const resuelto = r !== null && r.pasos.length > 0
  const quedan = resuelto && vistos < r.pasos.length
  useAtajos(() => (quedan ? setVistos(vistos + 1) : resolver()))

  return (
    <MarcoHerramienta titulo="Resolutor paso a paso" onSalir={onSalir}>
      <div className="fichas" role="tablist" aria-label="Qué quieres resolver">
        {TIPOS.map((t, n) => (
          <button key={t.nombre} role="tab" aria-selected={n === k} className={'ficha' + (n === k ? ' elegida' : '')} onClick={() => elegirTipo(n)}>
            {t.nombre}
          </button>
        ))}
      </div>
      <div className="paso">
        <Tex t={tipo.forma} className="pregunta" />
        {tipo.campos ? (
          <div className={tipo.campos.length % 3 === 0 ? 'de-tres' : undefined}>
            <Campos paso={paso} valores={textos} elegida={null} activo={activo} onActivo={setActivo} onValores={cambiar} onElegir={() => {}} />
          </div>
        ) : (
          <>
            <CampoFuncion ref={campo} etiqueta="Expresión" ejemplo={tipo.ejemplo[0]} valor={textos[0] ?? ''} onCambiar={(t) => cambiar([t])} onEnter={() => resolver()} />
            <TeclasFuncion campo={() => campo.current} onCambiar={(t) => cambiar([t])} />
          </>
        )}
        {tipo.campos && !resuelto && <Teclado paso={paso} valores={textos} activo={activo} onActivo={setActivo} onValores={cambiar} />}
        {r?.aviso && <p className="aviso" role="alert"><Tex t={r.aviso} /></p>}
        <div className="botones junto">
          <button className="boton principal" onClick={() => resolver()}>
            Resolver
          </button>
          <button
            className="boton fantasma"
            onClick={() => {
              cambiar(tipo.ejemplo)
              resolver(tipo.ejemplo)
            }}
          >
            Ver un ejemplo
          </button>
          {textos.some((t) => t?.trim()) && (
            <button className="boton fantasma" onClick={() => cambiar([])}>
              Borrar
            </button>
          )}
        </div>
      </div>

      <div ref={salida} className="ancla-corta">
        {resuelto && (
          <section className="resuelto aparece">
            <Procedimiento pasos={r.pasos.slice(0, vistos)} />
            {quedan ? (
              <>
                <p className="nota">Haz tú el siguiente paso en la hoja antes de abrirlo.{!esTactil() && ' Enter lo abre.'}</p>
                <div className="botones junto">
                  <button className="boton principal" onClick={() => setVistos(vistos + 1)}>
                    Siguiente paso ({vistos + 1} de {r.pasos.length})
                  </button>
                  <button className="boton" onClick={() => setVistos(r.pasos.length)}>
                    Ver todo
                  </button>
                </div>
              </>
            ) : (
              <div className="comparar">
                <div className="ok">
                  <span>Resultado</span>
                  <Tex t={r.resultado} />
                </div>
              </div>
            )}
            {tipo.nota && !quedan && <p className="nota">{tipo.nota}</p>}
          </section>
        )}
      </div>
    </MarcoHerramienta>
  )
}
