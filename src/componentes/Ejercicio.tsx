import { useEffect, useRef, useState } from 'react'
import type { Ejercicio as TEjercicio } from '../tipos'
import { leerNumero, iguales } from '../mates'
import { Tex, TexLinea } from './Tex'

type Estado = 'respondiendo' | 'bien' | 'pista' | 'solucion'

/**
 * Un ejercicio que se resuelve paso a paso.
 * modo 'practica': si fallas, primero te da una pista y otro intento.
 * modo 'prueba': un solo intento por paso (para la prueba de nivel).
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
  const fallado = fallos.some(Boolean)
  const [aviso, setAviso] = useState('')
  const primerCampo = useRef<HTMLInputElement>(null)
  const botonSeguir = useRef<HTMLButtonElement>(null)

  const p = ejercicio.pasos[paso]
  const contestando = estado === 'respondiendo' || estado === 'pista'

  useEffect(() => {
    if (contestando) primerCampo.current?.focus()
    else botonSeguir.current?.focus()
  }, [paso, contestando])

  function comprobar() {
    setAviso('')
    let correcto: boolean
    if (p.tipo === 'opcion') {
      if (elegida === null) return setAviso('Elige una opción.')
      correcto = elegida === p.correcta
    } else {
      const leidos = p.campos.map((_, i) => leerNumero(valores[i] ?? ''))
      const malo = leidos.findIndex((v) => v === null)
      if (malo >= 0) {
        return setAviso(
          valores[malo]?.trim()
            ? `No entiendo «${valores[malo]}». Escribe un número como 3, -2, 0,5 o 3/4.`
            : 'Rellena todas las casillas.',
        )
      }
      const nums = leidos as number[]
      const esperados = p.campos.map((c) => c.valor)
      if (p.sinOrden) {
        const quedan = [...esperados]
        correcto = nums.every((v) => {
          const i = quedan.findIndex((e) => iguales(e, v))
          if (i < 0) return false
          quedan.splice(i, 1)
          return true
        })
      } else {
        correcto = nums.every((v, i) => iguales(v, esperados[i]))
      }
    }
    if (correcto) setEstado('bien')
    else if (modo === 'practica' && estado === 'respondiendo') setEstado('pista')
    else {
      setEstado('solucion')
      const f = [...fallos]
      f[paso] = true
      setFallos(f)
    }
  }

  function seguir() {
    if (paso + 1 < ejercicio.pasos.length) {
      setPaso(paso + 1)
      setValores([])
      setElegida(null)
      setEstado('respondiendo')
    } else onFin(!fallado)
  }

  return (
    <div
      className="ejercicio"
      onKeyDown={(e) => {
        if (e.key !== 'Enter') return
        e.preventDefault()
        if (contestando) comprobar()
        else seguir()
      }}
    >
      <Tex t={ejercicio.enunciado} className="enunciado" />

      {ejercicio.pasos.length > 1 && (paso > 0 || !contestando) && <div className="titulo-procedimiento">Procedimiento</div>}
      {ejercicio.pasos.slice(0, contestando ? paso : paso + 1).map((h, i) => (
        <div className={'paso-hecho' + (fallos[i] ? ' fallado' : '')} key={i}>
          <span className="num-paso">{i + 1}</span>
          <Tex t={h.solucion} />
        </div>
      ))}

      <div className={'paso' + (contestando ? '' : ' respondido')}>
        {ejercicio.pasos.length > 1 && (
          <div className="contador-pasos">
            Paso {paso + 1} de {ejercicio.pasos.length}
          </div>
        )}
        <Tex t={p.pregunta} className="pregunta" />

        {p.tipo === 'numero' ? (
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
                  disabled={!contestando}
                  value={valores[i] ?? ''}
                  onChange={(e) => {
                    const v = [...valores]
                    v[i] = e.target.value
                    setValores(v)
                  }}
                />
              </label>
            ))}
          </div>
        ) : (
          <div className="opciones">
            {p.opciones.map((o, i) => (
              <button
                key={i}
                className={
                  'opcion' +
                  (elegida === i ? ' elegida' : '') +
                  (!contestando && i === p.correcta ? ' correcta' : '') +
                  (!contestando && elegida === i && i !== p.correcta ? ' incorrecta' : '')
                }
                disabled={!contestando}
                onClick={() => setElegida(i)}
              >
                <TexLinea t={o} />
              </button>
            ))}
          </div>
        )}
        {aviso && <div className="aviso">{aviso}</div>}
      </div>

      <div className={'barra-respuesta ' + estado}>
        <div className="mensaje">
          {estado === 'bien' && (
            <strong>{paso + 1 < ejercicio.pasos.length ? '¡Correcto! Siguiente paso.' : '¡Correcto! Ejercicio resuelto.'}</strong>
          )}
          {estado === 'pista' && (
            <>
              <strong>Casi. Pista:</strong>
              <Tex t={p.pista} />
            </>
          )}
          {estado === 'solucion' && (
            <>
              <strong>No pasa nada.</strong> Mira arriba cómo se hace este paso (en rojo) y sigue.
            </>
          )}
        </div>
        {contestando ? (
          <button className="boton principal" onClick={comprobar}>
            {estado === 'pista' ? 'Probar otra vez' : 'Comprobar'}
          </button>
        ) : (
          <button ref={botonSeguir} className="boton principal" onClick={seguir}>
            Continuar
          </button>
        )}
      </div>
    </div>
  )
}
