import { useEffect, useMemo, useRef, useState } from 'react'
import { leccionPorId } from '../contenido/ruta'
import { leccionesBase } from '../contenido/bases/index'
import { elegir } from '../mates'
import { estaRespondida, leerCampos, preguntaFinal, type Respuesta } from '../respuesta'
import { clavesSesion, useGuardado } from '../almacen'
import { useCronometro } from '../cronometro'
import { Campos, Teclado, useAtajos } from './Campos'
import type { Item } from '../practica'
import { Cabecera } from './Sesion'
import { Tex } from './Tex'

export type EstadoPrueba = { i: number; respuestas: (Respuesta | null)[]; revisando: boolean }

/** 4 preguntas por tema de las bases: fácil, media, difícil y una de concepto. */
export const crearPrueba = (): Item[] =>
  leccionesBase.flatMap((l) => [
    { leccionId: l.id, nivel: 1, ejercicio: l.generar(1) },
    { leccionId: l.id, ejercicio: elegir(l.conceptos) },
    { leccionId: l.id, nivel: 2, ejercicio: l.generar(2) },
    { leccionId: l.id, nivel: 3, ejercicio: l.generar(3) },
  ])

export const PREGUNTAS_PRUEBA = leccionesBase.length * 4

/** Cuenta atrás: minutos y segundos que quedan. Avisa una vez cuando se acaba. */
function Reloj({ fin, onAcabado }: { fin: number; onAcabado: () => void }) {
  const [ahora, setAhora] = useState(Date.now)
  const quedan = Math.max(0, Math.ceil((fin - ahora) / 1000))
  const acabado = useRef(false)
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 500)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (quedan > 0 || acabado.current) return
    acabado.current = true
    onAcabado()
  }, [quedan, onAcabado])
  return (
    <span className={'reloj' + (quedan <= 300 ? ' poco' : '')} role="timer" aria-label={`Quedan ${Math.ceil(quedan / 60)} minutos`}>
      {Math.floor(quedan / 60)}:{String(quedan % 60).padStart(2, '0')}
    </span>
  )
}

/**
 * Prueba de nivel o examen: solo se pide el resultado, sin pistas ni correcciones por el camino.
 * Se puede ir hacia atrás y cambiar respuestas hasta que se entrega.
 */
export function Prueba({
  id,
  items,
  fin,
  onSalir,
  onTiempo,
  onFin,
}: {
  id: 'prueba' | 'examen'
  items: Item[]
  /** Hora a la que se acaba el tiempo, si lo hay */
  fin?: number
  onSalir: () => void
  onTiempo: (ms: number) => void
  onFin: (r: (Respuesta | null)[]) => void
}) {
  const [{ i, respuestas, revisando }, setEstado] = useGuardado<EstadoPrueba>(clavesSesion(id).estado, () => ({
    i: 0,
    respuestas: items.map(() => null),
    revisando: false,
  }))
  const [activo, setActivo] = useState(0)
  const cronometro = useCronometro()
  const [aviso, setAviso] = useState('')

  const { ejercicio, leccionId } = items[i]
  const p = useMemo(() => preguntaFinal(ejercicio), [ejercicio])
  const r = respuestas[i] ?? {}
  const ultima = i + 1 === items.length
  const hechas = items.filter((it, k) => estaRespondida(it.ejercicio, respuestas[k] ?? undefined)).length

  if (import.meta.env.VITE_TEST) Object.assign(window, { __paso: p })

  function irA(k: number, extra: Partial<EstadoPrueba> = {}) {
    setAviso('')
    setActivo(0)
    onTiempo(cronometro())
    // Si el foco se quedara en «No lo sé», el próximo Enter lo volvería a pulsar
    ;(document.activeElement as HTMLElement | null)?.blur()
    setEstado({ i: k, respuestas, revisando: false, ...extra })
    window.scrollTo(0, 0)
  }
  function responder(nueva: Respuesta) {
    setAviso('')
    setEstado({ i, revisando: false, respuestas: respuestas.map((x, k) => (k === i ? nueva : x)) })
  }
  const avanzar = (rs = respuestas) => (ultima ? irA(i, { respuestas: rs, revisando: true }) : irA(i + 1, { respuestas: rs }))

  function siguiente() {
    if (revisando) return
    if (!estaRespondida(ejercicio, r)) {
      const falta = p.tipo === 'opcion' ? 'Elige una opción' : leerCampos(p.campos, r.valores)
      return setAviso(`${String(falta).replace(/\.$/, '')}, o pulsa «No lo sé».`)
    }
    avanzar()
  }
  const elegirOpcion = (k: number) => {
    if (!revisando && p.tipo === 'opcion' && k < p.opciones.length) responder({ elegida: k })
  }
  useAtajos(siguiente, elegirOpcion)

  // El ejercicio que llevas a medias también cuenta
  const reloj = fin !== undefined && <Reloj fin={fin} onAcabado={() => onFin(respuestas)} />
  const temas = [...new Set(items.map((it) => it.leccionId))]

  if (revisando) {
    const faltan = items.length - hechas
    return (
      <div className="sesion">
        <Cabecera avance={hechas / items.length} onSalir={onSalir}>
          {reloj}
        </Cabecera>
        <h2 className="titulo-grande">{faltan ? `Te ${faltan === 1 ? 'falta 1 pregunta' : `faltan ${faltan} preguntas`}` : 'Has llegado al final'}</h2>
        <p className="sub">Toca una pregunta para revisarla. Al entregar verás tus errores explicados.</p>
        {temas.map((tema) => (
          <div className="indice" key={tema}>
            <span>{leccionPorId(tema)?.titulo}</span>
            <div>
              {items.map((it, k) => {
                if (it.leccionId !== tema) return null
                const resp = respuestas[k]
                const clase = resp?.nose ? 'nose' : estaRespondida(it.ejercicio, resp ?? undefined) ? 'hecha' : ''
                return (
                  <button key={k} className={clase} aria-label={`Pregunta ${k + 1}`} onClick={() => irA(k)}>
                    {k + 1}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
        <p className="leyenda">
          <i className="hecha" /> Respondida <i className="nose" /> No lo sé <i /> Sin responder
        </p>
        <div className="botones">
          <button className="boton principal" onClick={() => onFin(respuestas)}>
            Entregar y ver resultados
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="sesion">
      <Cabecera avance={i / items.length} onSalir={onSalir}>
        {reloj}
        <button className="boton pequeno" onClick={() => irA(i, { revisando: true })} aria-label="Ver todas las preguntas">
          {i + 1}/{items.length}
        </button>
      </Cabecera>
      <div className="sesion-titulo">
        <span>{leccionPorId(leccionId)?.titulo}</span>
      </div>
      <div key={i} className="aparece">
        <Tex t={ejercicio.enunciado} className="enunciado" />
        <div className="paso">
          <Campos
            paso={p}
            valores={r.valores ?? []}
            elegida={r.elegida ?? null}
            activo={activo}
            onActivo={setActivo}
            onValores={(valores) => responder({ valores })}
            onElegir={elegirOpcion}
          />
          {r.nose && <div className="formato">Marcada como «No lo sé». Puedes responderla si cambias de idea.</div>}
        </div>
      </div>

      <div className="barra-respuesta">
        <Teclado
          paso={p}
          valores={r.valores ?? []}
          activo={activo}
          onActivo={setActivo}
          onValores={(valores) => responder({ valores })}
        />
        {aviso && (
          <div className="aviso" role="alert">
            {aviso}
          </div>
        )}
        <div className="barra-fila">
          <button className="boton fantasma" disabled={i === 0} onClick={() => irA(i - 1)}>
            Anterior
          </button>
          <button
            className="boton"
            onClick={() => avanzar(respuestas.map((x, k) => (k === i ? { nose: true } : x)))}
          >
            No lo sé
          </button>
          <button className="boton principal" onClick={siguiente}>
            {ultima ? 'Terminar' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  )
}
