import { useMemo, useState } from 'react'
import { leccionPorId, todasLecciones } from '../contenido/ruta'
import { elegir } from '../mates'
import { estaRespondida, leerCampos, preguntaFinal, type Respuesta } from '../respuesta'
import { clavesSesion, useGuardado } from '../almacen'
import { useCronometro } from '../cronometro'
import { Campos, Teclado, useAtajos } from './Campos'
import type { Item } from '../practica'
import { Cabecera } from './Sesion'
import { Tex } from './Tex'

export type EstadoPrueba = { i: number; respuestas: (Respuesta | null)[]; revisando: boolean }

/** 4 preguntas por tema: fácil, media, difícil y una de concepto. */
export const crearPrueba = (): Item[] =>
  todasLecciones.flatMap((l) => [
    { leccionId: l.id, nivel: 1, ejercicio: l.generar(1) },
    { leccionId: l.id, ejercicio: elegir(l.conceptos) },
    { leccionId: l.id, nivel: 2, ejercicio: l.generar(2) },
    { leccionId: l.id, nivel: 3, ejercicio: l.generar(3) },
  ])

export const PREGUNTAS_PRUEBA = todasLecciones.length * 4

/**
 * Prueba de nivel: solo se pide el resultado, sin pistas ni correcciones por el camino.
 * Se puede ir hacia atrás y cambiar respuestas hasta que se entrega.
 */
export function Prueba({
  items,
  onSalir,
  onTiempo,
  onFin,
}: {
  items: Item[]
  onSalir: () => void
  onTiempo: (ms: number) => void
  onFin: (r: (Respuesta | null)[]) => void
}) {
  const [{ i, respuestas, revisando }, setEstado] = useGuardado<EstadoPrueba>(clavesSesion('prueba').estado, () => ({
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

  if (revisando) {
    const faltan = items.length - hechas
    return (
      <div className="sesion">
        <Cabecera avance={hechas / items.length} onSalir={onSalir} />
        <h2 className="titulo-grande">{faltan ? `Te ${faltan === 1 ? 'falta 1 pregunta' : `faltan ${faltan} preguntas`}` : 'Has llegado al final'}</h2>
        <p className="sub">Toca una pregunta para revisarla. Al entregar verás tus errores explicados.</p>
        {todasLecciones.map((l) => (
          <div className="indice" key={l.id}>
            <span>{l.titulo}</span>
            <div>
              {items.map((it, k) => {
                if (it.leccionId !== l.id) return null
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
