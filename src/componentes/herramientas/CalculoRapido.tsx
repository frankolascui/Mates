import { useEffect, useRef, useState } from 'react'
import { MODOS, apuntarMarca, leerMarcas, otraCuenta, type Cuenta, type Marcas, type Modo } from '../../calculo'
import { escribir } from '../../almacen'
import { iguales, leerNumero } from '../../mates'
import { esTactil } from '../Campos'
import { TexLinea } from '../Tex'
import { MarcoHerramienta } from './Marco'

const SEGUNDOS = 60
const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0', '⌫']
type Hecha = Cuenta & { ms: number }

/** Últimas partidas de un modo, como barras */
function Evolucion({ marcas }: { marcas: NonNullable<Marcas[Modo]> }) {
  return (
    <div className="evolucion" role="img" aria-label={`Últimas partidas: ${marcas.ultimas.map((m) => m.n).join(', ')}`}>
      {marcas.ultimas.map((m, k) => (
        <span key={k}>
          <small>{m.n}</small>
          <i style={{ height: `${Math.max(4, (m.n / Math.max(marcas.mejor, 1)) * 64)}px` }} className={m.n === marcas.mejor ? 'mejor' : ''} />
        </span>
      ))}
    </div>
  )
}

function Partida({ modo, onFin }: { modo: Modo; onFin: (hechas: Hecha[]) => void }) {
  const [cuenta, setCuenta] = useState(() => otraCuenta(modo))
  const [texto, setTexto] = useState('')
  const [hechas, setHechas] = useState<Hecha[]>([])
  const [quedan, setQuedan] = useState(SEGUNDOS)
  const fin = useRef(0)
  const desde = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const tactil = esTactil()

  useEffect(() => {
    desde.current = Date.now()
    fin.current = Date.now() + SEGUNDOS * 1000
    const id = setInterval(() => setQuedan(Math.max(0, Math.ceil((fin.current - Date.now()) / 1000))), 200)
    return () => clearInterval(id)
  }, [])
  const terminar = useRef(onFin)
  useEffect(() => {
    terminar.current = onFin
  })
  useEffect(() => {
    if (quedan === 0) terminar.current(hechas)
  }, [quedan, hechas])

  if (import.meta.env.VITE_TEST) Object.assign(window, { __cuenta: cuenta })

  // Se da por buena en cuanto está completa: sin pulsar Enter
  function probar(t: string) {
    if (quedan === 0) return
    const v = leerNumero(t)
    if (v === null || !iguales(v, cuenta.valor)) return setTexto(t)
    setHechas([...hechas, { ...cuenta, ms: Date.now() - desde.current }])
    desde.current = Date.now()
    setCuenta(otraCuenta(modo, cuenta))
    setTexto('')
  }
  function saltar() {
    desde.current = Date.now()
    setCuenta(otraCuenta(modo, cuenta))
    setTexto('')
    input.current?.focus()
  }
  return (
    <div className="partida">
      <div className="partida-datos">
        <span className={quedan <= 10 ? 'poco' : ''}>
          <b>{quedan}</b> s
        </span>
        <span>
          <b>{hechas.length}</b> bien
        </span>
      </div>
      <div className="progreso-barra" aria-hidden>
        <div style={{ width: `${(quedan / SEGUNDOS) * 100}%` }} />
      </div>
      <div className="cuenta" key={hechas.length} aria-live="polite">
        <TexLinea t={`$${cuenta.texto}$`} />
      </div>
      <input
        ref={input}
        autoFocus
        className="cuenta-respuesta"
        aria-label="Resultado"
        inputMode={tactil ? 'none' : 'numeric'}
        autoComplete="off"
        value={texto}
        onChange={(e) => probar(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && setTexto('')}
      />
      {tactil && (
        <div className="teclado tres-columnas">
          {TECLAS.map((t) => (
            <button
              key={t}
              className={/\d/.test(t) ? 't-num' : 't-op'}
              aria-label={t === '⌫' ? 'Borrar' : t === '-' ? 'Menos' : t}
              onPointerDown={(e) => {
                e.preventDefault()
                probar(t === '⌫' ? texto.slice(0, -1) : texto + t)
              }}
            >
              {t === '-' ? '−' : t}
            </button>
          ))}
        </div>
      )}
      <button className="boton fantasma" onClick={saltar}>
        Saltar esta
      </button>
    </div>
  )
}

export function CalculoRapido({ onSalir, onTiempo }: { onSalir: () => void; onTiempo: (ms: number) => void }) {
  const [marcas, setMarcas] = useState(leerMarcas)
  const [modo, setModo] = useState<Modo>('signos')
  const [n, setN] = useState(0)
  const [estado, setEstado] = useState<{ fase: 'elegir' | 'jugando' } | { fase: 'fin'; hechas: Hecha[]; record: boolean }>({ fase: 'elegir' })

  function acabar(hechas: Hecha[]) {
    const record = hechas.length > (marcas[modo]?.mejor ?? 0)
    const nuevas = apuntarMarca(marcas, modo, hechas.length)
    escribir('calculo', nuevas)
    setMarcas(nuevas)
    onTiempo(SEGUNDOS * 1000)
    setEstado({ fase: 'fin', hechas, record })
  }
  function empezar(m: Modo) {
    setModo(m)
    setN(n + 1)
    setEstado({ fase: 'jugando' })
  }

  return (
    <MarcoHerramienta titulo={estado.fase === 'elegir' ? 'Cálculo rápido' : MODOS[modo].nombre} onSalir={estado.fase === 'elegir' ? onSalir : () => setEstado({ fase: 'elegir' })}>
      {estado.fase === 'elegir' && (
        <>
          <p className="sub">60 segundos, de cabeza. Cuando el resultado está bien, pasa solo a la siguiente. Con las cuentas automáticas, en los ejercicios piensas en el método.</p>
          <ol className="lista">
            {(Object.keys(MODOS) as Modo[]).map((m) => (
              <li key={m}>
                <button className="fila sin-anillo" onClick={() => empezar(m)}>
                  <span className="t">
                    <b>{MODOS[m].nombre}</b>
                    <small>{MODOS[m].detalle}</small>
                  </span>
                  <span className="marca">{marcas[m] ? <><b>{marcas[m]!.mejor}</b> récord</> : 'Empezar'}</span>
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
      {estado.fase === 'jugando' && <Partida key={n} modo={modo} onFin={acabar} />}
      {estado.fase === 'fin' && (
        <div className="aparece">
          <div className="nota-grande">{estado.hechas.length}</div>
          <p className="sub">
            {estado.hechas.length === 1 ? 'cuenta' : 'cuentas'} en un minuto{estado.record ? ' · récord nuevo' : ` · tu récord es ${marcas[modo]?.mejor}`}
          </p>
          {(marcas[modo]?.ultimas.length ?? 0) > 1 && <Evolucion marcas={marcas[modo]!} />}
          {estado.hechas.length > 2 && (
            <>
              <h2 className="titulo-menor">Las que más te costaron</h2>
              <ul className="detalle compacto">
                {[...estado.hechas]
                  .sort((a, b) => b.ms - a.ms)
                  .slice(0, 3)
                  .map((h, k) => (
                    <li key={k}>
                      <TexLinea t={`$${h.texto} = ${h.valor}$`} />
                      <span className="nota">{(h.ms / 1000).toFixed(1).replace('.', ',')} s</span>
                    </li>
                  ))}
              </ul>
            </>
          )}
          <div className="botones">
            <button className="boton principal" autoFocus onClick={() => empezar(modo)}>
              Otra vez
            </button>
            <button className="boton" onClick={() => setEstado({ fase: 'elegir' })}>
              Cambiar de tipo
            </button>
          </div>
        </div>
      )}
    </MarcoHerramienta>
  )
}
