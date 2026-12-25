import { useEffect, useState } from 'react'
import type { Leccion } from '../tipos'
import { cajaDe, type Progreso } from '../progreso'
import { borrarSesion, clavesSesion, useGuardado } from '../almacen'
import { avanceLeccion, siguienteDeLeccion, type Item, type Resultado } from '../practica'
import { useCronometro } from '../cronometro'
import { Comprobacion } from './Comprobacion'
import { Dominio } from './Dominio'
import { Figura } from './Figuras'
import { Dialogo } from './Panel'
import { Procedimiento } from './Procedimiento'
import { Tex, TexLinea } from './Tex'
import { Sesion } from './Sesion'

type Fase = 'inicio' | 'teoria' | 'ejemplo' | 'practica'
export type EstadoFase = {
  fase: Fase
  tarjeta: number
  pasosVistos: number
  /** Opción elegida en la pregunta de cada tarjeta */
  comprobadas?: Record<number, number>
  /** Niveles que ya te salían al empezar: en esos no hace falta guía */
  sabidas?: boolean[]
}

export const idLeccion = (id: string) => `leccion-${id}`

export function LeccionVista({
  leccion,
  progreso,
  onSalir,
  onReiniciar,
  onTiempo,
  onEjercicio,
  onFin,
}: {
  leccion: Leccion
  progreso: Progreso
  onSalir: () => void
  onReiniciar: () => void
  onTiempo: (ms: number) => void
  onEjercicio: (item: Item, r: Resultado, ms: number) => void
  onFin: (items: Item[], r: Resultado[]) => void
}) {
  const claves = clavesSesion(idLeccion(leccion.id))
  const [{ fase, tarjeta, pasosVistos, comprobadas = {}, sabidas = [] }, setDonde] = useGuardado<EstadoFase>(claves.fase, () => ({
    fase: 'inicio',
    tarjeta: 0,
    pasosVistos: 1,
    sabidas: [1, 2, 3].map((n) => cajaDe(progreso, leccion.id, n) >= 0),
  }))
  const cronometro = useCronometro()
  const [reiniciar, setReiniciar] = useState(false)
  const setFase = (f: Fase) => setDonde((d) => ({ ...d, fase: f }))
  const setTarjeta = (t: number) => setDonde((d) => ({ ...d, tarjeta: t }))
  const setPasosVistos = (n: number) => setDonde((d) => ({ ...d, pasosVistos: n }))
  const nTeoria = leccion.teoria.length
  const nEjemplo = leccion.ejemplo.pasos.length

  const sinComprobar = fase === 'teoria' && comprobadas[tarjeta] === undefined

  function avanzar() {
    if (sinComprobar) return
    onTiempo(cronometro())
    if (fase === 'teoria') {
      if (tarjeta + 1 < nTeoria) setTarjeta(tarjeta + 1)
      else setFase('ejemplo')
    } else if (fase === 'ejemplo') {
      if (pasosVistos < nEjemplo) setPasosVistos(pasosVistos + 1)
      else setFase('practica')
    }
  }
  function retroceder() {
    if (fase === 'teoria' && tarjeta > 0) setTarjeta(tarjeta - 1)
    else if (fase === 'ejemplo') {
      setFase('teoria')
      setTarjeta(nTeoria - 1)
    }
  }

  // Flechas del teclado para pasar las tarjetas
  useEffect(() => {
    if (fase !== 'teoria' && fase !== 'ejemplo') return
    const f = (e: KeyboardEvent) => {
      // Dentro de una figura, las flechas mueven la figura
      if ((e.target as HTMLElement).closest?.('.figura')) return
      if (e.key === 'ArrowRight') avanzar()
      if (e.key === 'ArrowLeft') retroceder()
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [fase, tarjeta])

  if (fase === 'practica') {
    return (
      <Sesion
        id={idLeccion(leccion.id)}
        mostrarHabilidad
        crear={() => [siguienteDeLeccion(leccion, [], [], sabidas)!]}
        siguiente={(items, r) => siguienteDeLeccion(leccion, items, r, sabidas)}
        avance={avanceLeccion}
        onSalir={onSalir}
        onEjercicio={onEjercicio}
        onFin={onFin}
      />
    )
  }

  return (
    <div className="leccion">
      <div className="sesion-cabecera">
        <button className="icono" aria-label="Guardar y salir" title="Guardar y salir" onClick={onSalir}>
          ✕
        </button>
        <span className="leccion-nombre">{leccion.titulo}</span>
        {fase !== 'inicio' && (
          <button className="boton pequeno" onClick={() => setReiniciar(true)}>
            Reiniciar
          </button>
        )}
      </div>
      {reiniciar && (
        <Dialogo
          titulo="¿Empezar la lección de cero?"
          onCerrar={() => setReiniciar(false)}
          acciones={
            <>
              <button className="boton" onClick={() => setReiniciar(false)}>
                Seguir donde estaba
              </button>
              <button
                className="boton principal"
                onClick={() => {
                  borrarSesion(idLeccion(leccion.id))
                  onReiniciar()
                }}
              >
                Empezar de cero
              </button>
            </>
          }
        />
      )}

      {fase === 'inicio' && (
        <div className="tarjeta">
          <span className="simbolo grande" aria-hidden>
            <TexLinea t={`$${leccion.simbolo}$`} />
          </span>
          <h2>{leccion.titulo}</h2>
          <p className="nota" style={{ fontSize: 16, color: 'var(--suave)' }}>{leccion.resumen}</p>
          <div className="titulo-procedimiento" style={{ marginTop: 24 }}>
            Lo que vas a dominar
          </div>
          <ul className="detalle compacto">
            {leccion.habilidades.map((h, k) => (
              <li key={h}>
                <span>{h}</span>
                <Dominio caja={cajaDe(progreso, leccion.id, k + 1)} />
              </li>
            ))}
          </ul>
          <div className="titulo-procedimiento" style={{ marginTop: 24 }}>
            Cómo es la lección
          </div>
          <ol className="fases">
            <li>
              <b>Teoría</b>: {nTeoria} tarjetas, cada una con una pregunta rápida
            </li>
            <li>
              <b>Ejemplo resuelto</b>, paso a paso
            </li>
            <li>
              <b>Práctica</b>: primero guiada y después por tu cuenta. Subes de nivel con 2 aciertos sin ayuda
            </li>
          </ol>
          <p className="nota">Ten papel y boli. Se guarda todo: puedes parar cuando quieras.</p>
          <div className="botones">
            <button className="boton principal" autoFocus onClick={() => setFase('teoria')}>
              Empezar
            </button>
            <button className="boton" onClick={() => setFase('practica')}>
              Ir directo a practicar
            </button>
          </div>
        </div>
      )}

      {fase === 'teoria' && (
        <div className="tarjeta" key={tarjeta}>
          <div className="puntos" aria-hidden>
            {leccion.teoria.map((_, i) => (
              <span key={i} className={i <= tarjeta ? 'activo' : ''} />
            ))}
          </div>
          <div className="contador-pasos">
            Teoría · {tarjeta + 1} de {nTeoria}
          </div>
          <h2>{leccion.teoria[tarjeta].titulo}</h2>
          <Tex t={leccion.teoria[tarjeta].texto} />
          {leccion.teoria[tarjeta].figura && <Figura id={leccion.teoria[tarjeta].figura} />}
          <Comprobacion
            datos={leccion.teoria[tarjeta].comprueba}
            elegida={comprobadas[tarjeta]}
            onElegir={(k) => setDonde((d) => ({ ...d, comprobadas: { ...d.comprobadas, [tarjeta]: k } }))}
            onEnter={avanzar}
          />
          <div className="botones">
            <button className="boton principal" disabled={sinComprobar} onClick={avanzar}>
              {tarjeta + 1 < nTeoria ? 'Siguiente' : 'Ver un ejemplo resuelto'}
            </button>
            {tarjeta > 0 && (
              <button className="boton fantasma" onClick={retroceder}>
                Anterior
              </button>
            )}
          </div>
        </div>
      )}

      {fase === 'ejemplo' && (
        <div className="tarjeta ejemplo">
          <div className="contador-pasos">Ejemplo resuelto</div>
          <Tex t={leccion.ejemplo.enunciado} className="enunciado" />
          <Procedimiento pasos={leccion.ejemplo.pasos.slice(0, pasosVistos)} />
          {pasosVistos < nEjemplo && <p className="nota">Antes de ver el siguiente paso, intenta adivinarlo.</p>}
          <div className="botones">
            <button className="boton principal" autoFocus key={pasosVistos < nEjemplo ? 'a' : 'b'} onClick={avanzar}>
              {pasosVistos < nEjemplo ? `Siguiente paso (${pasosVistos + 1} de ${nEjemplo})` : 'Empezar a practicar'}
            </button>
            <button className="boton fantasma" onClick={retroceder}>
              Volver a la teoría
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
