import { useEffect, useState } from 'react'
import { Hoy, type EnCurso, type Tarea } from './componentes/Hoy'
import { Herramientas, type IdHerramienta } from './componentes/Herramientas'
import { CalculoRapido } from './componentes/herramientas/CalculoRapido'
import { Formulario } from './componentes/herramientas/Formulario'
import { Graficas } from './componentes/herramientas/Graficas'
import { PrepararExamen } from './componentes/herramientas/PrepararExamen'
import { Resolutor } from './componentes/herramientas/Resolutor'
import { Temario } from './componentes/Temario'
import { PantallaProgreso } from './componentes/PantallaProgreso'
import { Navegacion, type Pestana } from './componentes/Navegacion'
import { LeccionVista, idLeccion, type EstadoFase } from './componentes/LeccionVista'
import { Sesion } from './componentes/Sesion'
import { PREGUNTAS_PRUEBA, Prueba, crearPrueba, type EstadoPrueba } from './componentes/Prueba'
import { MINIMO_DOMINADO, ResultadoPrueba, ResumenSesion, porTema, type PruebaEntregada } from './componentes/Resultados'
import { leccionPorId, todasLecciones } from './contenido/ruta'
import {
  dia,
  erroresDeHoy,
  erroresPendientes,
  migrarHabilidades,
  progresoVacio,
  registrarEjercicio,
  registrarExamen,
  registrarPrueba,
  repasosDeHoy,
  sumarDia,
  sumarXP,
  type ErrorGuardado,
  type Progreso,
} from './progreso'
import {
  avanceLeccion,
  crearRepaso,
  migrarSesion,
  siguienteDeRepaso,
  type EstadoSesion,
  type Item,
  type Nivel,
  type Resultado,
} from './practica'
import { calificar, crearExamen, type ExamenEnCurso, type Nota } from './examen'
import { borrar, borrarSesion, clavesSesion, escribir, leer, sePuedeGuardar } from './almacen'
import { esCorrecta, estaRespondida, type Respuesta } from './respuesta'

/** Sesiones de ejercicios sueltos, además de las lecciones */
type IdSesion = 'repaso' | 'errores' | 'libre'
const TITULOS: Record<IdSesion, string> = { repaso: 'Repaso de hoy', errores: 'Rehacer errores', libre: 'Práctica' }
const SESIONES = Object.keys(TITULOS) as IdSesion[]

type Vista =
  | { tipo: 'mapa' }
  | { tipo: 'leccion'; id: string; n: number }
  | { tipo: 'prueba' }
  | { tipo: IdSesion }
  | { tipo: 'resultados' }
  | { tipo: 'herramienta'; id: IdHerramienta }
  | { tipo: 'examen' }
  | { tipo: 'nota' }
  | { tipo: 'resumen'; titulo: string; items: Item[]; resultados: Resultado[]; xp: number }

const XP_PREGUNTA = 10
const XP_EXAMEN = 15
const guardadoOk = sePuedeGuardar()

/** Con nivel y habilidad aunque la prueba sea de la versión anterior (el orden siempre fue 1, concepto, 2, 3) */
const preguntasDe = (p: PruebaEntregada) =>
  p.items.map((it, k) => ({
    item: { ...it, nivel: ([1, undefined, 2, 3] as const)[k % 4] },
    respuesta: p.respuestas[k],
    bien: esCorrecta(it.ejercicio, p.respuestas[k] ?? undefined),
  }))

/** Pasa al formato actual las sesiones que quedaron a medias en la versión anterior. */
function migrarSesiones() {
  for (const id of ['repaso', ...todasLecciones.map((l) => idLeccion(l.id))]) {
    const c = clavesSesion(id)
    const items = leer<Item[]>(c.items)
    if (!items) continue
    const estado = leer<{ i: number; resultados: { acierto: boolean }[] }>(c.estado)
    if (estado) escribir(c.estado, migrarSesion(items, estado, id !== 'repaso'))
    borrar(c.items)
  }
}

function cargarProgreso(): Progreso {
  const p = { ...progresoVacio(), ...leer<Progreso>('progreso') }
  if (p.habilidades) return p
  const n = migrarHabilidades(p)
  const prueba = leer<PruebaEntregada>('ultima-prueba')
  return prueba ? registrarPrueba(n, preguntasDe(prueba), prueba.fecha) : n
}

/** Si cerraste la app a mitad de algo, vuelve justo ahí. */
function vistaInicial(): Vista {
  const v = leer<Vista>('vista')
  if (!v) return { tipo: 'mapa' }
  if (v.tipo === 'leccion' && leccionPorId(v.id)) return v
  if (v.tipo === 'prueba' && leer(clavesSesion('prueba').items)) return v
  if (v.tipo === 'examen' && leer(clavesSesion('examen').items)) return v
  if (v.tipo === 'nota' && leer('ultimo-examen')) return v
  if (v.tipo === 'herramienta') return v
  if ((SESIONES as string[]).includes(v.tipo) && leer(clavesSesion(v.tipo).estado)) return v
  // Los resúmenes de la versión anterior no traen nota
  if (v.tipo === 'resumen' && v.resultados.every((r) => r.nota)) return v
  if (v.tipo === 'resultados' && leer('ultima-prueba')) return v
  return { tipo: 'mapa' }
}

export default function App() {
  const [progreso, setProgreso] = useState<Progreso>(() => {
    migrarSesiones()
    return cargarProgreso()
  })
  const [vista, setVista] = useState<Vista>(vistaInicial)
  const [pestana, setPestana] = useState<Pestana>(() => leer<Pestana>('pestana') ?? 'hoy')
  // Sirve para volver a pintar cuando se descarta una sesión
  const [, refrescar] = useState(0)

  useEffect(() => {
    escribir('progreso', progreso)
  }, [progreso])
  useEffect(() => {
    escribir('vista', vista)
    escribir('pestana', pestana)
    window.scrollTo(0, 0)
  }, [vista, pestana])
  useEffect(() => {
    // Pide al navegador que no borre los datos por falta de espacio
    navigator.storage?.persist?.().catch(() => {})
    // Al volver a la app otro día, que el plan sea el de hoy
    const f = () => document.visibilityState === 'visible' && refrescar((x) => x + 1)
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])

  const volver = () => setVista({ tipo: 'mapa' })
  const abrirLeccion = (id: string) => setVista({ tipo: 'leccion', id, n: Date.now() })
  const apuntarTiempo = (ms: number) => setProgreso((p) => sumarDia(p, { ms }))
  const apuntarEjercicio = (item: Item, r: Resultado, ms: number) => setProgreso((p) => registrarEjercicio(p, item, r, ms))

  function empezarPrueba() {
    borrarSesion('prueba')
    escribir(clavesSesion('prueba').items, crearPrueba())
    setVista({ tipo: 'prueba' })
  }

  function terminarPrueba(items: Item[], respuestas: (Respuesta | null)[]) {
    const entregada: PruebaEntregada = { fecha: dia(), items, respuestas }
    const temas = porTema(entregada)
    const preguntas = preguntasDe(entregada)
    const ok = preguntas.filter((x) => x.bien).length
    escribir('ultima-prueba', entregada)
    borrarSesion('prueba')
    setProgreso((p) => {
      const lecciones = { ...p.lecciones }
      for (const t of temas) {
        const dominado = t.ok >= MINIMO_DOMINADO
        const e = lecciones[t.leccion.id] ?? { completada: false, mejor: 0 }
        lecciones[t.leccion.id] = {
          ...e,
          completada: e.completada || dominado,
          mejor: Math.max(e.mejor, Math.round((t.ok / t.n) * 100)),
          diagnostico: dominado ? 'dominado' : 'reforzar',
        }
      }
      const respondidas = items.filter((it, k) => estaRespondida(it.ejercicio, respuestas[k] ?? undefined)).length
      const n = registrarPrueba({ ...p, pruebaHecha: true, lecciones }, preguntas)
      return sumarDia(sumarXP(n, ok * XP_PREGUNTA), { ejercicios: respondidas, aciertos: ok })
    })
    setVista({ tipo: 'resultados' })
  }

  // Con un examen empezado, se vuelve a él
  const abrirHerramienta = (id: IdHerramienta) =>
    setVista(id === 'examen' && leer(clavesSesion('examen').fase) ? { tipo: 'examen' } : { tipo: 'herramienta', id })

  function empezarExamen(temas: string[], n: number) {
    const lecciones = temas.map(leccionPorId).filter((l) => l !== undefined)
    if (!lecciones.length) return
    const { items, minutos } = crearExamen(lecciones, n)
    borrarSesion('examen')
    const c = clavesSesion('examen')
    escribir(c.items, items)
    escribir(c.fase, { minutos, fin: Date.now() + minutos * 60_000 } satisfies ExamenEnCurso)
    setVista({ tipo: 'examen' })
  }

  function terminarExamen(items: Item[], respuestas: (Respuesta | null)[]) {
    const entregado: PruebaEntregada = { fecha: dia(), items, respuestas }
    const preguntas = items.map((item, k) => ({ item, respuesta: respuestas[k], bien: esCorrecta(item.ejercicio, respuestas[k] ?? undefined) }))
    const ok = preguntas.filter((x) => x.bien).length
    const nota: Nota = { fecha: dia(), nota: calificar(ok, items.length), preguntas: items.length, lecciones: [...new Set(items.map((it) => it.leccionId))] }
    escribir('ultimo-examen', entregado)
    escribir('examenes', [...(leer<Nota[]>('examenes') ?? []), nota].slice(-30))
    borrarSesion('examen')
    const respondidas = items.filter((it, k) => estaRespondida(it.ejercicio, respuestas[k] ?? undefined)).length
    setProgreso((p) => sumarDia(sumarXP(registrarExamen(p, preguntas), ok * XP_EXAMEN), { ejercicios: respondidas, aciertos: ok }))
    setVista({ tipo: 'nota' })
  }

  function empezarSesion(id: IdSesion, items: Item[]) {
    if (!items.length) return
    borrarSesion(id)
    const estado: EstadoSesion = { i: 0, items, resultados: [] }
    escribir(clavesSesion(id).estado, estado)
    setVista({ tipo: id })
  }
  const rehacer = (errores: ErrorGuardado[]) =>
    empezarSesion('errores', errores.slice(0, 5).map((e) => ({ ...e.item, modo: 'solo', errorId: e.id })))
  const practicar = (leccionId: string, nivel: Nivel) =>
    empezarSesion('libre', crearRepaso(Array.from({ length: 5 }, () => ({ leccionId, nivel }))))

  /** Fin de una lección (leccionId) o de una sesión suelta. Los ejercicios ya se han ido apuntando. */
  function terminarSesion(id: string, titulo: string, items: Item[], resultados: Resultado[], leccionId?: string) {
    borrarSesion(id)
    if (leccionId) {
      const pct = Math.round((resultados.filter((r) => r.acierto).length / resultados.length) * 100)
      setProgreso((p) => {
        const e = p.lecciones[leccionId]
        return {
          ...p,
          lecciones: { ...p.lecciones, [leccionId]: { ...e, completada: true, mejor: Math.max(e?.mejor ?? 0, pct), diagnostico: undefined } },
        }
      })
    }
    const xp = resultados.reduce((n, r, k) => n + (items[k].modo === 'solo' ? { bien: 15, ayuda: 5, mal: 0 }[r.nota] : r.acierto ? 10 : 0), 0)
    setVista({ tipo: 'resumen', titulo, items, resultados, xp })
  }

  /** Sesiones empezadas y sin terminar */
  function sesionesEnCurso(): EnCurso[] {
    const lista: EnCurso[] = []
    const prueba = leer<EstadoPrueba>(clavesSesion('prueba').estado)
    const itemsPrueba = leer<Item[]>(clavesSesion('prueba').items)
    if (prueba && itemsPrueba) {
      const hechas = itemsPrueba.filter((it, k) => estaRespondida(it.ejercicio, prueba.respuestas[k] ?? undefined)).length
      lista.push({
        id: 'prueba',
        titulo: 'Prueba de nivel',
        detalle: `${hechas} de ${itemsPrueba.length} preguntas respondidas`,
        avance: hechas / itemsPrueba.length,
        abrir: () => setVista({ tipo: 'prueba' }),
      })
    }
    const examen = leer<ExamenEnCurso>(clavesSesion('examen').fase)
    if (examen) {
      const quedan = Math.ceil((examen.fin - Date.now()) / 60_000)
      lista.push({
        id: 'examen',
        titulo: 'Simulacro de examen',
        detalle: quedan > 0 ? `El reloj sigue corriendo: ${quedan === 1 ? 'queda 1 minuto' : `quedan ${quedan} minutos`}.` : 'Se ha acabado el tiempo. Entra para ver tu nota.',
        avance: Math.min(1, 1 - quedan / examen.minutos),
        abrir: () => setVista({ tipo: 'examen' }),
      })
    }
    for (const id of SESIONES) {
      const s = leer<EstadoSesion>(clavesSesion(id).estado)
      if (!s) continue
      lista.push({
        id,
        titulo: TITULOS[id],
        detalle: `Ejercicio ${s.i + 1} de ${s.items.length}`,
        avance: s.i / s.items.length,
        abrir: () => setVista({ tipo: id }),
      })
    }
    for (const l of todasLecciones) {
      const c = clavesSesion(idLeccion(l.id))
      const donde = leer<EstadoFase>(c.fase)
      if (!donde || donde.fase === 'inicio') continue
      const s = leer<EstadoSesion>(c.estado)
      const nivel = s?.items[s.i]?.nivel
      lista.push({
        id: idLeccion(l.id),
        titulo: l.titulo,
        detalle:
          donde.fase === 'teoria'
            ? `Teoría, tarjeta ${donde.tarjeta + 1} de ${l.teoria.length}`
            : donde.fase === 'ejemplo'
              ? 'Ejemplo resuelto'
              : `Práctica${nivel ? `: ${l.habilidades[nivel - 1].toLowerCase()}` : ''}`,
        avance: s ? avanceLeccion(s.items, s.resultados) : 0,
        abrir: () => abrirLeccion(l.id),
      })
    }
    return lista
  }

  /** El plan del día, por orden: primero recordar lo aprendido, después lo nuevo. */
  function planDeHoy(enCurso: EnCurso[]): Tarea[] {
    const abierta = (id: string) => enCurso.some((s) => s.id === id)
    const tareas: Tarea[] = []
    if (!progreso.pruebaHecha && !abierta('prueba')) {
      tareas.push({
        id: 'prueba',
        etiqueta: 'Empieza aquí',
        titulo: 'Prueba de nivel',
        detalle: `${PREGUNTAS_PRUEBA} preguntas y solo escribes el resultado. Al final ves cada error explicado y por qué tema empezar.`,
        boton: 'Hacer la prueba',
        abrir: empezarPrueba,
      })
    }
    const errores = erroresDeHoy(progreso)
    if (errores.length && !abierta('errores')) {
      const n = Math.min(errores.length, 5)
      tareas.push({
        id: 'errores',
        etiqueta: 'Primero, tus errores',
        titulo: n === 1 ? 'Rehaz 1 ejercicio que fallaste' : `Rehaz ${n} ejercicios que fallaste`,
        detalle: 'Desde cero y en tu hoja. Es lo que más te hace avanzar.',
        boton: 'Rehacer',
        abrir: () => rehacer(errores),
      })
    }
    const repasos = repasosDeHoy(progreso).filter((h) => leccionPorId(h.leccionId))
    if (repasos.length && !abierta('repaso')) {
      const n = Math.min(repasos.length, 10)
      tareas.push({
        id: 'repaso',
        etiqueta: 'Repaso de hoy',
        titulo: n === 1 ? 'Repasa 1 habilidad' : `Repasa ${n} habilidades`,
        detalle: n === 1 ? 'Sin guía, justo antes de que se te olvide.' : 'Mezcladas y sin guía, justo antes de que se te olviden.',
        boton: 'Repasar',
        abrir: () => empezarSesion('repaso', crearRepaso(repasos)),
      })
    }
    const sig = todasLecciones.find((l) => !progreso.lecciones[l.id]?.completada && !abierta(idLeccion(l.id)))
    if (sig) {
      tareas.push({
        id: sig.id,
        etiqueta: progreso.lecciones[sig.id]?.diagnostico === 'reforzar' ? 'Siguiente lección, según tu prueba' : 'Siguiente lección',
        titulo: sig.titulo,
        detalle: sig.resumen,
        boton: 'Empezar',
        abrir: () => abrirLeccion(sig.id),
      })
    }
    return tareas
  }

  switch (vista.tipo) {
    case 'leccion':
      return (
        <LeccionVista
          key={vista.n}
          leccion={leccionPorId(vista.id)!}
          progreso={progreso}
          onSalir={volver}
          onReiniciar={() => abrirLeccion(vista.id)}
          onTiempo={apuntarTiempo}
          onEjercicio={apuntarEjercicio}
          onFin={(items, r) => terminarSesion(idLeccion(vista.id), leccionPorId(vista.id)!.titulo, items, r, vista.id)}
        />
      )
    case 'prueba': {
      const items = leer<Item[]>(clavesSesion('prueba').items)
      if (items) return <Prueba id="prueba" items={items} onSalir={volver} onTiempo={apuntarTiempo} onFin={(r) => terminarPrueba(items, r)} />
      break
    }
    case 'repaso':
    case 'errores':
    case 'libre': {
      const id = vista.tipo
      return (
        <Sesion
          key={id}
          id={id}
          crear={() => []}
          siguiente={siguienteDeRepaso}
          avance={(items, r) => r.length / items.length}
          mostrarHabilidad={id === 'libre'}
          onSalir={volver}
          onEjercicio={apuntarEjercicio}
          onFin={(items, r) => terminarSesion(id, TITULOS[id], items, r)}
        />
      )
    }
    case 'examen': {
      const items = leer<Item[]>(clavesSesion('examen').items)
      const examen = leer<ExamenEnCurso>(clavesSesion('examen').fase)
      if (items && examen)
        return <Prueba id="examen" items={items} fin={examen.fin} onSalir={volver} onTiempo={apuntarTiempo} onFin={(r) => terminarExamen(items, r)} />
      break
    }
    case 'nota': {
      const examen = leer<PruebaEntregada>('ultimo-examen')
      if (examen) return <ResultadoPrueba examen prueba={examen} onVolver={volver} onLeccion={abrirLeccion} onRepetir={() => abrirHerramienta('examen')} />
      break
    }
    case 'herramienta':
      switch (vista.id) {
        case 'graficas':
          return <Graficas onSalir={volver} />
        case 'resolutor':
          return <Resolutor onSalir={volver} />
        case 'calculo':
          return <CalculoRapido onSalir={volver} onTiempo={apuntarTiempo} />
        case 'formulario':
          return <Formulario onSalir={volver} onLeccion={abrirLeccion} />
        case 'examen':
          return <PrepararExamen progreso={progreso} onSalir={volver} onEmpezar={empezarExamen} onVerUltimo={() => setVista({ tipo: 'nota' })} />
      }
      break
    case 'resultados': {
      const prueba = leer<PruebaEntregada>('ultima-prueba')
      if (prueba) return <ResultadoPrueba prueba={prueba} onVolver={volver} onLeccion={abrirLeccion} onRepetir={empezarPrueba} />
      break
    }
    case 'resumen': {
      const { titulo, items, resultados, xp } = vista
      return <ResumenSesion {...{ titulo, items, resultados, xp }} progreso={progreso} onVolver={volver} />
    }
  }

  const enCurso = sesionesEnCurso()
  const ultima = leer<PruebaEntregada>('ultima-prueba')
  return (
    <>
      <Navegacion actual={pestana} onCambiar={setPestana} />
      {pestana === 'hoy' && (
        <Hoy
          progreso={progreso}
          enCurso={enCurso}
          tareas={planDeHoy(enCurso)}
          guardadoOk={guardadoOk}
          onTemario={() => setPestana('temario')}
          onDescartar={(id) => {
            borrarSesion(id)
            refrescar((x) => x + 1)
          }}
        />
      )}
      {pestana === 'temario' && (
        <Temario progreso={progreso} aMedias={(id) => enCurso.some((s) => s.id === idLeccion(id))} onLeccion={abrirLeccion} />
      )}
      {pestana === 'herramientas' && <Herramientas onAbrir={abrirHerramienta} />}
      {pestana === 'progreso' && (
        <PantallaProgreso
          progreso={progreso}
          ultimaPrueba={ultima && { ok: porTema(ultima).reduce((n, t) => n + t.ok, 0), total: ultima.items.length }}
          onPracticar={practicar}
          onRehacer={() => rehacer(erroresPendientes(progreso))}
          onPrueba={empezarPrueba}
          onResultados={() => setVista({ tipo: 'resultados' })}
        />
      )}
    </>
  )
}
