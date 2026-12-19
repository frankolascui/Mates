import { useEffect, useRef, useState } from 'react'
import type { Ejercicio as TEjercicio, Paso } from '../tipos'
import { leerNumero, iguales, Q } from '../mates'
import { Tex, TexLinea } from './Tex'

type Estado = 'respondiendo' | 'bien' | 'pista' | 'solucion'

/** ¿Es correcta la respuesta? null si falta algo o no se entiende. */
function corregir(p: Paso, valores: string[], elegida: number | null): boolean | string {
  if (p.tipo === 'opcion') {
    if (elegida === null) return 'Elige una opción.'
    return elegida === p.correcta
  }
  const leidos = p.campos.map((_, i) => leerNumero(valores[i] ?? ''))
  const malo = leidos.findIndex((v) => v === null)
  if (malo >= 0) {
    return valores[malo]?.trim()
      ? `No entiendo «${valores[malo]}». Escribe un número como 3, -2, 0,5 o 3/4.`
      : p.campos.length > 1
        ? 'Rellena todas las casillas.'
        : 'Escribe tu respuesta.'
  }
  const nums = leidos as number[]
  const esperados = p.campos.map((c) => c.valor)
  if (!p.sinOrden) return nums.every((v, i) => iguales(v, esperados[i]))
  const quedan = [...esperados]
  return nums.every((v) => {
    const i = quedan.findIndex((e) => iguales(e, v))
    if (i < 0) return false
    quedan.splice(i, 1)
    return true
  })
}

/** Muestra bajo la casilla cómo ha entendido la app lo que escribes (p. ej. 3/4 → ¾). */
function VistaPrevia({ texto }: { texto: string }) {
  const t = texto.trim()
  if (!t) return <div className="vista-previa" />
  const v = leerNumero(t)
  if (v === null) return <div className="vista-previa error">Formato no válido</div>
  const limpio = t.replace(/\s/g, '').replace(/−/g, '-').replace(/^[a-z]\w*=/i, '')
  const partes = limpio.split('/')
  let tex = limpio.replace(',', '{,}')
  if (partes.length === 2 && /^-?\d+$/.test(partes[0]) && /^\d+$/.test(partes[1])) {
    tex = new Q(Number(partes[0]), Number(partes[1])).tex
    const sinSimplificar = (Number(partes[0]) < 0 ? '-' : '') + `\\frac{${Math.abs(Number(partes[0]))}}{${partes[1]}}`
    if (tex !== sinSimplificar) tex = `${sinSimplificar} = ${tex}`
  }
  return (
    <div className="vista-previa">
      <TexLinea t={`$${tex}$`} />
    </div>
  )
}

/**
 * Un ejercicio que se resuelve paso a paso. Cada paso resuelto se queda escrito arriba,
 * así que al final tienes el procedimiento completo.
 * modo 'practica': si fallas, primero te da una pista y otro intento.
 * modo 'prueba': un solo intento por paso (prueba de nivel).
 */
export function Ejercicio({
  ejercicio,
  modo,
  onFin,
}: {
  ejercicio: TEjercicio
  modo: 'practica' | 'prueba'
  onFin: (acierto: boolean) => void
}) {
  const [paso, setPaso] = useState(0)
  const [valores, setValores] = useState<string[]>([])
  const [elegida, setElegida] = useState<number | null>(null)
  const [estado, setEstado] = useState<Estado>('respondiendo')
  const [fallos, setFallos] = useState<boolean[]>([])
  const [aviso, setAviso] = useState('')
  const primerCampo = useRef<HTMLInputElement>(null)
  const botonSeguir = useRef<HTMLButtonElement>(null)

  const p = ejercicio.pasos[paso]
  const contestando = estado === 'respondiendo' || estado === 'pista'
  const ultimo = paso + 1 === ejercicio.pasos.length

  // Solo para las pruebas automáticas: expone la respuesta esperada.
  if (import.meta.env.VITE_TEST) (window as unknown as { __paso: Paso }).__paso = p

  useEffect(() => {
    if (contestando) primerCampo.current?.focus()
    else botonSeguir.current?.focus()
  }, [paso, contestando])

  function comprobar() {
    const r = corregir(p, valores, elegida)
    if (typeof r === 'string') return setAviso(r)
    setAviso('')
    if (r) return setEstado('bien')
    if (modo === 'practica' && estado === 'respondiendo') return setEstado('pista')
    setEstado('solucion')
    const f = [...fallos]
    f[paso] = true
    setFallos(f)
  }

  function seguir() {
    if (!ultimo) {
      setPaso(paso + 1)
      setValores([])
      setElegida(null)
      setEstado('respondiendo')
    } else onFin(!fallos.some(Boolean))
  }

  const hechos = ejercicio.pasos.slice(0, contestando ? paso : paso + 1)

  return (
    <div
      className="ejercicio"
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          if (contestando) comprobar()
          else seguir()
        } else if (p.tipo === 'opcion' && contestando && /^[1-9]$/.test(e.key)) {
          const i = Number(e.key) - 1
          if (i < p.opciones.length) setElegida(i)
        }
      }}
    >
      <Tex t={ejercicio.enunciado} className="enunciado" />

      {hechos.length > 0 && (
        <>
          <div className="titulo-procedimiento">Procedimiento</div>
          <div className="procedimiento">
            {hechos.map((h, i) => (
              <div className={'paso-hecho' + (fallos[i] ? ' fallado' : '')} key={i}>
                <span className="num-paso">{i + 1}</span>
                <Tex t={h.solucion} />
              </div>
            ))}
          </div>
        </>
      )}

      <div className={'paso' + (contestando ? '' : ' respondido')}>
        {ejercicio.pasos.length > 1 && (
          <div className="contador-pasos">
            Paso {paso + 1} de {ejercicio.pasos.length}
          </div>
        )}
        <Tex t={p.pregunta} className="pregunta" />

        {p.tipo === 'numero' ? (
          <>
            <div className="campos">
              {p.campos.map((c, i) => (
                <label key={i} className="campo">
                  <span>
                    <TexLinea t={c.etiqueta} />
                  </span>
                  <input
                    ref={i === 0 ? primerCampo : undefined}
                    id={`campo-${i}`}
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={!contestando}
                    value={valores[i] ?? ''}
                    onChange={(e) => {
                      const v = [...valores]
                      v[i] = e.target.value
                      setValores(v)
                      setAviso('')
                    }}
                  />
                  <VistaPrevia texto={valores[i] ?? ''} />
                </label>
              ))}
            </div>
            {p.sinOrden && <div className="formato">El orden no importa.</div>}
          </>
        ) : (
          <div className="opciones" role="radiogroup">
            {p.opciones.map((o, i) => (
              <button
                key={i}
                role="radio"
                aria-checked={elegida === i}
                className={
                  'opcion' +
                  (elegida === i ? ' elegida' : '') +
                  (!contestando && i === p.correcta ? ' correcta' : '') +
                  (!contestando && elegida === i && i !== p.correcta ? ' incorrecta' : '')
                }
                disabled={!contestando}
                onClick={() => {
                  setElegida(i)
                  setAviso('')
                }}
              >
                <span className="tecla">{i + 1}</span>
                <TexLinea t={o} />
              </button>
            ))}
          </div>
        )}
        {aviso && <div className="aviso">{aviso}</div>}
      </div>

      <div className={'barra-respuesta ' + estado} aria-live="polite">
        <div className="mensaje">
          {estado === 'respondiendo' && (
            <span className="nota">
              Pulsa <span className="tecla">Enter</span> para comprobar
            </span>
          )}
          {estado === 'bien' && (
            <>
              <strong>Correcto</strong>
              {ultimo ? 'Ejercicio resuelto.' : 'Lo tienes escrito arriba. Siguiente paso.'}
            </>
          )}
          {estado === 'pista' && (
            <>
              <strong>Todavía no. Una pista:</strong>
              <Tex t={p.pista} />
            </>
          )}
          {estado === 'solucion' && (
            <>
              <strong>Este paso no estaba bien</strong>
              Tienes arriba cómo se hace. Léelo con calma antes de seguir.
            </>
          )}
        </div>
        {contestando ? (
          <button className="boton principal" onClick={comprobar}>
            {estado === 'pista' ? 'Comprobar de nuevo' : 'Comprobar'}
          </button>
        ) : (
          <button ref={botonSeguir} className="boton principal" onClick={seguir}>
            {ultimo ? 'Siguiente ejercicio' : 'Siguiente paso'}
          </button>
        )}
      </div>
    </div>
  )
}
