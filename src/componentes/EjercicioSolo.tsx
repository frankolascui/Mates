import { useEffect, useMemo, useRef, useState } from 'react'
import type { Ejercicio } from '../tipos'
import type { Causa } from '../progreso'
import type { Resultado } from '../practica'
import { corregirPaso, diagnosticar, preguntaFinal, textoRespuesta, type Respuesta } from '../respuesta'
import { useGuardado } from '../almacen'
import { Campos, Teclado, useAtajos } from './Campos'
import { Procedimiento } from './Procedimiento'
import { Tex } from './Tex'

type Estado = {
  valores: string[]
  elegida: number | null
  fase: 'respondiendo' | 'bien' | 'mal'
  /** Pistas abiertas (una por paso) */
  pistas: number
  /** La primera respuesta equivocada */
  primera: Respuesta | null
  causa?: Causa
}

const inicial = (): Estado => ({ valores: [], elegida: null, fase: 'respondiendo', pistas: 0, primera: null })

const CAUSAS: [Causa, string][] = [
  ['concepto', 'No sabía cómo hacerlo'],
  ['calculo', 'Cálculo o signo'],
  ['paso', 'Me salté un paso'],
  ['lectura', 'Leí mal'],
]

/**
 * Un ejercicio sin guía: lo resuelves en tu hoja y escribes solo el resultado.
 * Si fallas, te orienta y puedes corregirte antes de ver la solución.
 */
export function EjercicioSolo({
  ejercicio,
  clave,
  onFin,
}: {
  ejercicio: Ejercicio
  clave: string
  onFin: (r: Omit<Resultado, 'leccionId'>) => void
}) {
  const [e, setE] = useGuardado<Estado>(clave, inicial)
  const [aviso, setAviso] = useState('')
  const [activo, setActivo] = useState(0)
  const final = useRef<HTMLDivElement>(null)
  const p = useMemo(() => preguntaFinal(ejercicio), [ejercicio])
  const contestando = e.fase === 'respondiendo'
  const diagnostico = e.primera ? diagnosticar(ejercicio, e.primera, contestando) : null
  // En las de concepto, la pista es la de su única pregunta
  const totalPistas = ejercicio.pasos.length

  if (import.meta.env.VITE_TEST) Object.assign(window, { __paso: p })

  // Al pedir una pista o fallar, que se vea lo nuevo
  useEffect(() => {
    if (e.pistas > 0 || e.primera) final.current?.scrollIntoView({ block: contestando ? 'end' : 'nearest', behavior: 'smooth' })
  }, [e.pistas, e.primera, contestando])

  function comprobar() {
    const r = corregirPaso(p, e.valores, e.elegida)
    if (typeof r === 'string') return setAviso(r)
    setAviso('')
    if (r) return setE({ ...e, fase: 'bien' })
    const respuesta = { valores: e.valores, elegida: e.elegida }
    if (!e.primera) return setE({ ...e, primera: respuesta })
    // Repetir la misma respuesta no gasta el segundo intento
    if (JSON.stringify(e.primera) === JSON.stringify(respuesta)) return setAviso('Es la misma respuesta. Cambia algo o pide una pista.')
    setE({ ...e, fase: 'mal' })
  }

  function pedirPista() {
    setE({ ...e, pistas: e.pistas + 1 })
    // El foco vuelve a la casilla: si no, Enter pediría otra pista en vez de comprobar
    ;(document.activeElement as HTMLElement | null)?.blur()
    document.getElementById(`campo-${activo}`)?.focus({ preventScroll: true })
  }

  function seguir() {
    const nota = e.fase === 'mal' ? 'mal' : e.primera || e.pistas ? 'ayuda' : 'bien'
    onFin({ nota, acierto: nota === 'bien', fallos: [], respuestas: [], respuesta: e.primera, causa: e.causa })
  }

  const elegir = (i: number) => {
    if (!contestando || p.tipo !== 'opcion' || i >= p.opciones.length) return
    setAviso('')
    setE({ ...e, elegida: i })
  }
  const escribirValores = (valores: string[]) => {
    setAviso('')
    setE({ ...e, valores })
  }
  useAtajos(contestando ? comprobar : seguir, elegir)

  const quedanPistas = e.pistas < totalPistas
  return (
    <div className="ejercicio">
      <Tex t={ejercicio.enunciado} className="enunciado" />

      {contestando && (
        <div className="paso">
          <p className="instruccion">Resuélvelo en tu hoja y escribe el resultado.</p>
          <Campos
            paso={p}
            valores={e.valores}
            elegida={e.elegida}
            activo={activo}
            onActivo={setActivo}
            onValores={escribirValores}
            onElegir={elegir}
          />
        </div>
      )}

      {contestando && e.pistas > 0 && (
        <ol className="pistas">
          {ejercicio.pasos.slice(0, e.pistas).map((x, k) => (
            <li key={k} className="caja-pista">
              <Tex t={x.pregunta} className="pista-pregunta" />
              <Tex t={x.pista} />
            </li>
          ))}
        </ol>
      )}

      {contestando && diagnostico && (
        <div className="caja-pista fallo">
          <strong>No es correcto. Busca el fallo en tu hoja:</strong>
          <Tex t={diagnostico.texto} />
        </div>
      )}

      {contestando && (e.primera || e.pistas > 0) && (
        <button className="enlace" onClick={() => setE({ ...e, fase: 'mal' })}>
          No me sale: ver la solución
        </button>
      )}

      {!contestando && (
        <div className="solucion aparece">
          <div className="comparar">
            {e.fase === 'mal' && (
              <div className="no">
                <span>Tu respuesta</span>
                <Tex t={textoRespuesta(ejercicio, e.primera ?? {})} />
              </div>
            )}
            <div className="ok">
              <span>Correcta</span>
              <Tex t={textoRespuesta(ejercicio, 'correcta')} />
            </div>
          </div>
          {e.fase === 'mal' && (
            <div className="causas">
              <span id="causa">¿Qué te ha pasado?</span>
              <div role="radiogroup" aria-labelledby="causa">
                {CAUSAS.map(([id, texto]) => (
                  <button
                    key={id}
                    role="radio"
                    aria-checked={e.causa === id}
                    className={'ficha' + (e.causa === id ? ' elegida' : '')}
                    onClick={() => setE({ ...e, causa: id })}
                  >
                    {texto}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="titulo-procedimiento">
            {e.fase === 'mal' ? 'Busca la primera línea distinta a la tuya' : 'Compara con tu procedimiento'}
          </div>
          <Procedimiento pasos={ejercicio.pasos} />
        </div>
      )}
      <div ref={final} className="ancla" />

      <div className={'barra-respuesta ' + (e.fase === 'mal' ? 'solucion' : e.fase)} aria-live="polite">
        {contestando && <Teclado paso={p} valores={e.valores} activo={activo} onActivo={setActivo} onValores={escribirValores} />}
        {aviso && <div className="aviso">{aviso}</div>}
        <div className="barra-fila">
          {contestando ? (
            <>
              {quedanPistas ? (
                <button className="boton" onClick={pedirPista}>
                  {e.pistas ? 'Otra pista' : 'Pista'}
                </button>
              ) : (
                <span />
              )}
            </>
          ) : (
            <div className="mensaje">
              <strong>
                {e.fase === 'mal' ? 'Vuelve a salir mañana' : e.primera || e.pistas ? 'Correcto, con ayuda' : 'Correcto a la primera'}
              </strong>
            </div>
          )}
          <button className="boton principal" onClick={contestando ? comprobar : seguir}>
            {contestando ? 'Comprobar' : 'Continuar'}
          </button>
        </div>
      </div>
    </div>
  )
}
