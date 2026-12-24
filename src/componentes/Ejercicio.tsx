import { useEffect, useRef, useState } from 'react'
import type { Ejercicio as TEjercicio, Paso } from '../tipos'
import { corregirPaso, texDeEntrada } from '../respuesta'
import { useGuardado } from '../almacen'
import type { Resultado } from '../practica'
import { Campos, Teclado, esTactil, useAtajos } from './Campos'
import { Procedimiento } from './Procedimiento'
import { Tex } from './Tex'

type Estado = {
  paso: number
  valores: string[]
  elegida: number | null
  fase: 'respondiendo' | 'bien' | 'pista' | 'solucion'
  /** Pasos fallados y lo que se respondió en ellos (para verlo al final) */
  fallos: boolean[]
  respuestas: string[]
}

const inicial = (): Estado => ({ paso: 0, valores: [], elegida: null, fase: 'respondiendo', fallos: [], respuestas: [] })

/** Lo que ha respondido el alumno en un paso, para enseñárselo después */
function escrito(p: Paso, e: Estado): string {
  if (p.tipo === 'opcion') return e.elegida === null ? '' : p.opciones[e.elegida]
  return p.campos
    .map((c, i) => {
      const v = `$${texDeEntrada(e.valores[i] ?? '') ?? ''}$`
      return p.campos.length > 1 ? `${c.etiqueta}: ${v}` : v
    })
    .join('\n')
}

/**
 * Un ejercicio que se resuelve paso a paso. Cada paso resuelto se queda escrito arriba,
 * así que al final tienes el procedimiento completo.
 * Si fallas, primero te da una pista y otro intento.
 */
export function Ejercicio({
  ejercicio,
  clave,
  onFin,
}: {
  ejercicio: TEjercicio
  /** Dónde se guarda por dónde vas */
  clave: string
  onFin: (r: Omit<Resultado, 'leccionId'>) => void
}) {
  const [e, setE] = useGuardado<Estado>(clave, inicial)
  const [aviso, setAviso] = useState('')
  const [activo, setActivo] = useState(0)
  const tarjeta = useRef<HTMLDivElement>(null)

  const p = ejercicio.pasos[e.paso]
  const contestando = e.fase === 'respondiendo' || e.fase === 'pista'
  const ultimo = e.paso + 1 === ejercicio.pasos.length

  // Solo para las pruebas automáticas: expone la respuesta esperada.
  if (import.meta.env.VITE_TEST) (window as unknown as { __paso: Paso }).__paso = p

  // Que el paso actual quede siempre a la vista
  useEffect(() => {
    if (e.paso > 0 || e.fase !== 'respondiendo') tarjeta.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [e.paso, e.fase])

  function comprobar() {
    const r = corregirPaso(p, e.valores, e.elegida)
    if (typeof r === 'string') return setAviso(r)
    setAviso('')
    if (r) return setE({ ...e, fase: 'bien' })
    if (e.fase === 'respondiendo') return setE({ ...e, fase: 'pista' })
    const fallos = ejercicio.pasos.map((_, i) => (i === e.paso ? true : !!e.fallos[i]))
    const respuestas = ejercicio.pasos.map((_, i) => (i === e.paso ? escrito(p, e) : (e.respuestas[i] ?? '')))
    setE({ ...e, fase: 'solucion', fallos, respuestas })
  }

  function seguir() {
    const acierto = !e.fallos.some(Boolean)
    if (ultimo) return onFin({ acierto, nota: acierto ? 'bien' : 'mal', fallos: e.fallos, respuestas: e.respuestas })
    setActivo(0)
    setE({ ...inicial(), paso: e.paso + 1, fallos: e.fallos, respuestas: e.respuestas })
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

  const hechos = ejercicio.pasos.slice(0, contestando ? e.paso : e.paso + 1)

  return (
    <div className="ejercicio">
      <Tex t={ejercicio.enunciado} className="enunciado" />

      {hechos.length > 0 && <Procedimiento pasos={hechos} fallos={e.fallos} />}

      <div ref={tarjeta} className="ancla">
        {contestando && (
          <div className="paso" key={e.paso}>
            {ejercicio.pasos.length > 1 && (
              <div className="contador-pasos">
                Paso {e.paso + 1} de {ejercicio.pasos.length}
              </div>
            )}
            <Tex t={p.pregunta} className="pregunta" />
            <Campos
              paso={p}
              valores={e.valores}
              elegida={e.elegida}
              activo={activo}
              onActivo={setActivo}
              onValores={escribirValores}
              onElegir={elegir}
            />
            {e.fase === 'pista' && (
              <div className="caja-pista">
                <strong>Todavía no. Una pista:</strong>
                <Tex t={p.pista} />
              </div>
            )}
          </div>
        )}
      </div>

      <div className={'barra-respuesta ' + e.fase} aria-live="polite">
        {contestando && (
          <Teclado paso={p} valores={e.valores} activo={activo} onActivo={setActivo} onValores={escribirValores} />
        )}
        <div className="barra-fila">
          <div className="mensaje">
            {aviso && <span className="aviso">{aviso}</span>}
            {!aviso && contestando && !esTactil() && (
              <span className="nota">
                <span className="tecla">Enter</span> para comprobar
              </span>
            )}
            {e.fase === 'bien' && <strong>{ultimo ? 'Correcto. Ejercicio resuelto.' : 'Correcto'}</strong>}
            {e.fase === 'solucion' && (
              <>
                <strong>Este paso no estaba bien</strong>
                Arriba, en rojo, tienes cómo se hace.
              </>
            )}
          </div>
          <button className="boton principal" onClick={contestando ? comprobar : seguir}>
            {contestando ? 'Comprobar' : ultimo ? 'Continuar' : 'Siguiente paso'}
          </button>
        </div>
      </div>
    </div>
  )
}
