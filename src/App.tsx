import { useEffect, useState } from 'react'
import { Mapa, type EnCurso } from './componentes/Mapa'
import { LeccionVista, idLeccion, type EstadoFase } from './componentes/LeccionVista'
import { Sesion, type EstadoSesion, type Item, type Resultado } from './componentes/Sesion'
import { Prueba, crearPrueba, type EstadoPrueba } from './componentes/Prueba'
import { MINIMO_DOMINADO, ResultadoPrueba, ResumenSesion, porTema, type PruebaEntregada } from './componentes/Resultados'
import { leccionPorId, todasLecciones } from './contenido/ruta'
import { dia, pendientesHoy, progresoVacio, registrarResultado, sumarXP, type Progreso } from './progreso'
import { borrarSesion, clavesSesion, escribir, leer, sePuedeGuardar } from './almacen'
import { mezclar } from './mates'
import type { Respuesta } from './respuesta'

type Vista =
  | { tipo: 'mapa' }
  | { tipo: 'leccion'; id: string; n: number }
  | { tipo: 'prueba' }
  | { tipo: 'repaso' }
  | { tipo: 'resultados' }
  | { tipo: 'resumen'; titulo: string; items: Item[]; resultados: Resultado[]; xp: number; leccionId?: string }

const XP_ACIERTO = 10
const guardadoOk = sePuedeGuardar()

/** Porcentaje de aciertos de cada lección en una tanda de ejercicios */
function porcentajes(r: Resultado[]): [string, number][] {
  return [...new Set(r.map((x) => x.leccionId))].map((id) => {
    const suyos = r.filter((x) => x.leccionId === id)
    return [id, Math.round((suyos.filter((x) => x.acierto).length / suyos.length) * 100)]
  })
}

/** Si cerraste la app a mitad de algo, vuelve justo ahí. */
function vistaInicial(): Vista {
  const v = leer<Vista>('vista')
  if (v?.tipo === 'leccion' && leccionPorId(v.id)) return v
  if ((v?.tipo === 'prueba' || v?.tipo === 'repaso') && leer(clavesSesion(v.tipo).items)) return v
  if (v?.tipo === 'resumen') return v
  if (v?.tipo === 'resultados' && leer('ultima-prueba')) return v
  return { tipo: 'mapa' }
}

export default function App() {
  const [progreso, setProgreso] = useState<Progreso>(() => ({ ...progresoVacio(), ...leer<Progreso>('progreso') }))
  const [vista, setVista] = useState<Vista>(vistaInicial)
  // Sirve para volver a pintar el mapa cuando se descarta una sesión
  const [, refrescar] = useState(0)

  useEffect(() => {
    escribir('progreso', progreso)
  }, [progreso])
  useEffect(() => {
    escribir('vista', vista)
    window.scrollTo(0, 0)
  }, [vista])
  useEffect(() => {
    // Pide al navegador que no borre los datos por falta de espacio
    navigator.storage?.persist?.().catch(() => {})
  }, [])

  const volver = () => setVista({ tipo: 'mapa' })
  const abrirLeccion = (id: string) => setVista({ tipo: 'leccion', id, n: Date.now() })

  function empezarPrueba() {
    borrarSesion('prueba')
    escribir(clavesSesion('prueba').items, crearPrueba())
    setVista({ tipo: 'prueba' })
  }

  function terminarPrueba(items: Item[], respuestas: (Respuesta | null)[]) {
    const entregada: PruebaEntregada = { fecha: dia(), items, respuestas }
    const temas = porTema(entregada)
    escribir('ultima-prueba', entregada)
    borrarSesion('prueba')
    setProgreso((p) => {
      let n: Progreso = { ...p, pruebaHecha: true }
      for (const t of temas) {
        const dominado = t.ok >= MINIMO_DOMINADO
        if (dominado) n = registrarResultado(n, t.leccion.id, Math.round((t.ok / t.n) * 100))
        const e = n.lecciones[t.leccion.id] ?? { completada: false, mejor: 0, caja: 0, proxima: '9999-12-31' }
        n = { ...n, lecciones: { ...n.lecciones, [t.leccion.id]: { ...e, diagnostico: dominado ? 'dominado' : 'reforzar' } } }
      }
      return sumarXP(n, temas.reduce((s, t) => s + t.ok, 0) * XP_ACIERTO)
    })
    setVista({ tipo: 'resultados' })
  }

  function empezarRepaso() {
    const ids = mezclar(pendientesHoy(progreso).filter(leccionPorId))
    if (!ids.length) return
    const items = Array.from({ length: 10 }, (_, k): Item => {
      const l = leccionPorId(ids[k % ids.length])!
      return { leccionId: l.id, ejercicio: l.generar(k % 2 === 0 ? 2 : 3) }
    })
    borrarSesion('repaso')
    escribir(clavesSesion('repaso').items, items)
    setVista({ tipo: 'repaso' })
  }

  /** Fin de una lección (leccionId) o de un repaso */
  function terminarSesion(items: Item[], resultados: Resultado[], leccionId?: string) {
    const xp = resultados.filter((r) => r.acierto).length * XP_ACIERTO + (leccionId ? 20 : 0)
    borrarSesion(leccionId ? idLeccion(leccionId) : 'repaso')
    setProgreso((p) => sumarXP(porcentajes(resultados).reduce((n, [id, pct]) => registrarResultado(n, id, pct), p), xp))
    const titulo = leccionId ? leccionPorId(leccionId)!.titulo : 'Repaso de hoy'
    setVista({ tipo: 'resumen', titulo, items, resultados, xp, leccionId })
  }

  /** Sesiones empezadas y sin terminar, para ofrecer "Continuar" en el mapa */
  function sesionesEnCurso(): EnCurso[] {
    const lista: EnCurso[] = []
    const prueba = leer<EstadoPrueba>(clavesSesion('prueba').estado)
    if (prueba && leer(clavesSesion('prueba').items)) {
      const hechas = prueba.respuestas.filter((r) => r && (r.nose || r.elegida !== undefined || r.valores?.some((v) => v))).length
      lista.push({
        id: 'prueba',
        titulo: 'Prueba de nivel',
        detalle: `${hechas} de ${prueba.respuestas.length} preguntas respondidas`,
        avance: hechas / prueba.respuestas.length,
        abrir: () => setVista({ tipo: 'prueba' }),
      })
    }
    const repaso = leer<EstadoSesion>(clavesSesion('repaso').estado)
    const itemsRepaso = leer<Item[]>(clavesSesion('repaso').items)
    if (repaso && itemsRepaso) {
      lista.push({
        id: 'repaso',
        titulo: 'Repaso de hoy',
        detalle: `Ejercicio ${repaso.i + 1} de ${itemsRepaso.length}`,
        avance: repaso.i / itemsRepaso.length,
        abrir: () => setVista({ tipo: 'repaso' }),
      })
    }
    for (const l of todasLecciones) {
      const c = clavesSesion(idLeccion(l.id))
      const donde = leer<EstadoFase>(c.fase)
      const total = leer<Item[]>(c.items)?.length
      if (!donde || donde.fase === 'inicio' || !total) continue
      const i = leer<EstadoSesion>(c.estado)?.i ?? 0
      lista.push({
        id: idLeccion(l.id),
        titulo: l.titulo,
        detalle:
          donde.fase === 'teoria'
            ? `Teoría, tarjeta ${donde.tarjeta + 1} de ${l.teoria.length}`
            : donde.fase === 'ejemplo'
              ? 'Ejemplo resuelto'
              : `Ejercicio ${i + 1} de ${total}`,
        avance: donde.fase === 'practica' ? i / total : 0,
        abrir: () => abrirLeccion(l.id),
      })
    }
    return lista
  }

  switch (vista.tipo) {
    case 'leccion':
      return (
        <LeccionVista
          key={vista.n}
          leccion={leccionPorId(vista.id)!}
          estado={progreso.lecciones[vista.id]}
          onSalir={volver}
          onReiniciar={() => abrirLeccion(vista.id)}
          onFin={(r, items) => terminarSesion(items, r, vista.id)}
        />
      )
    case 'prueba': {
      const items = leer<Item[]>(clavesSesion('prueba').items)
      if (items) return <Prueba items={items} onSalir={volver} onFin={(r) => terminarPrueba(items, r)} />
      break
    }
    case 'repaso': {
      const items = leer<Item[]>(clavesSesion('repaso').items)
      if (items)
        return <Sesion titulo="Repaso de hoy" id="repaso" items={items} onSalir={volver} onFin={(r) => terminarSesion(items, r)} />
      break
    }
    case 'resultados': {
      const prueba = leer<PruebaEntregada>('ultima-prueba')
      if (prueba)
        return <ResultadoPrueba prueba={prueba} onVolver={volver} onLeccion={abrirLeccion} onRepetir={empezarPrueba} />
      break
    }
    case 'resumen': {
      const { leccionId, ...resto } = vista
      return (
        <ResumenSesion
          {...resto}
          onVolver={volver}
          onRepetir={leccionId ? () => abrirLeccion(leccionId) : undefined}
        />
      )
    }
  }

  const ultima = leer<PruebaEntregada>('ultima-prueba')
  return (
    <Mapa
      progreso={progreso}
      pendientes={pendientesHoy(progreso).filter(leccionPorId)}
      enCurso={sesionesEnCurso()}
      guardadoOk={guardadoOk}
      ultimaPrueba={ultima && { ok: porTema(ultima).reduce((n, t) => n + t.ok, 0), total: ultima.items.length }}
      onLeccion={abrirLeccion}
      onPrueba={empezarPrueba}
      onRepaso={empezarRepaso}
      onResultados={() => setVista({ tipo: 'resultados' })}
      onDescartar={(id) => {
        borrarSesion(id)
        refrescar((x) => x + 1)
      }}
    />
  )
}
