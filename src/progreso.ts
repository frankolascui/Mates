// Lo que has avanzado: XP, racha, habilidades con repaso espaciado y cuaderno de errores.
// Aquí solo están las reglas; guardar es cosa de almacen.ts.
import type { Item, Resultado } from './practica'
import type { Respuesta } from './respuesta'

export type EstadoLeccion = {
  completada: boolean
  /** Mejor porcentaje de aciertos (0-100) */
  mejor: number
  diagnostico?: 'dominado' | 'reforzar'
  /** Repaso por lección de versiones anteriores: ahora se repasa por habilidad */
  caja?: number
  proxima?: string
}

export type EstadoHabilidad = {
  /** -1: por aprender. De 0 en adelante, cuantas más veces la aciertas en días distintos, más sube. */
  caja: number
  /** Fecha del próximo repaso (AAAA-MM-DD) */
  proxima: string
}

export type Causa = 'concepto' | 'calculo' | 'paso' | 'lectura'

/** Un ejercicio fallado, guardado para rehacerlo otro día */
export type ErrorGuardado = {
  id: string
  fecha: string
  item: Item
  respuesta: Respuesta | null
  causa?: Causa
  resuelto?: boolean
}

export type Dia = { ejercicios: number; aciertos: number; ms: number }

export type Progreso = {
  xp: number
  racha: number
  ultimoDia: string
  pruebaHecha: boolean
  lecciones: Record<string, EstadoLeccion>
  /** Clave: "leccion-nivel", p. ej. "fracciones-2" */
  habilidades?: Record<string, EstadoHabilidad>
  errores?: ErrorGuardado[]
  dias?: Record<string, Dia>
}

export const progresoVacio = (): Progreso => ({ xp: 0, racha: 0, ultimoDia: '', pruebaHecha: false, lecciones: {} })

export const META_MINUTOS = 25
/** Aciertos en días distintos para dar una habilidad por dominada */
export const CAJA_DOMINADA = 3
const MAX_ERRORES = 60

/** Fecha local de hoy (+ días) como AAAA-MM-DD */
export function dia(masDias = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + masDias)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Días hasta el siguiente repaso según la caja (repetición espaciada) */
const INTERVALOS = [1, 2, 4, 7, 15, 30]

export const claveHabilidad = (leccionId: string, nivel: number) => `${leccionId}-${nivel}`
export const cajaDe = (p: Progreso, leccionId: string, nivel: number) =>
  p.habilidades?.[claveHabilidad(leccionId, nivel)]?.caja ?? -1

/** Cómo queda una habilidad después de resolver un ejercicio sin guía. */
export function actualizarHabilidad(h: EstadoHabilidad | undefined, nota: Resultado['nota']): EstadoHabilidad {
  const caja = h?.caja ?? -1
  if (nota === 'mal') return { caja: 0, proxima: dia(1) }
  if (nota === 'ayuda') return { caja: Math.max(caja, 0), proxima: dia(1) }
  if (caja < 0) return { caja: 0, proxima: dia(1) }
  // Acertar varias seguidas el mismo día no cuenta más: lo que fija es recordarlo otro día
  if (h!.proxima > dia()) return h!
  const nueva = Math.min(caja + 1, INTERVALOS.length - 1)
  return { caja: nueva, proxima: dia(INTERVALOS[nueva]) }
}

/** Suma XP y actualiza la racha de días seguidos. */
export function sumarXP(p: Progreso, xp: number): Progreso {
  const hoy = dia()
  let racha = p.racha
  if (p.ultimoDia !== hoy) racha = p.ultimoDia === dia(-1) ? racha + 1 : 1
  return { ...p, xp: p.xp + xp, racha, ultimoDia: hoy }
}

/** La racha se pierde al pasar un día entero sin estudiar */
export const rachaActual = (p: Progreso) => (p.ultimoDia === dia() || p.ultimoDia === dia(-1) ? p.racha : 0)

export function sumarDia(p: Progreso, mas: Partial<Dia>): Progreso {
  const d = p.dias?.[dia()] ?? { ejercicios: 0, aciertos: 0, ms: 0 }
  const nuevo = {
    ejercicios: d.ejercicios + (mas.ejercicios ?? 0),
    aciertos: d.aciertos + (mas.aciertos ?? 0),
    ms: d.ms + (mas.ms ?? 0),
  }
  return { ...p, dias: { ...p.dias, [dia()]: nuevo } }
}

export const minutosDe = (p: Progreso, fecha: string) => Math.round((p.dias?.[fecha]?.ms ?? 0) / 60000)

const recortar = (errores: ErrorGuardado[]) => {
  // Si no caben todos, se van primero los más antiguos ya resueltos
  const sobran = errores.length - MAX_ERRORES
  if (sobran <= 0) return errores
  const fuera = new Set([...errores.filter((e) => e.resuelto), ...errores.filter((e) => !e.resuelto)].slice(0, sobran))
  return errores.filter((e) => !fuera.has(e))
}

const XP = { bien: 15, ayuda: 5, mal: 0 }

/** Apunta un ejercicio terminado: XP, tiempo, habilidad y cuaderno de errores. */
export function registrarEjercicio(p: Progreso, item: Item, r: Resultado, ms: number): Progreso {
  const guiado = item.modo !== 'solo'
  let n = sumarXP(p, guiado && r.nota === 'bien' ? 10 : XP[r.nota])
  n = sumarDia(n, { ejercicios: 1, aciertos: r.nota === 'bien' ? 1 : 0, ms })
  if (guiado) return n

  if (item.nivel) {
    const k = claveHabilidad(item.leccionId, item.nivel)
    n = { ...n, habilidades: { ...n.habilidades, [k]: actualizarHabilidad(n.habilidades?.[k], r.nota) } }
  }
  const errores = n.errores ?? []
  if (item.errorId) {
    // Rehecho desde el cuaderno: si sale, resuelto; si no, vuelve a tocar mañana
    return {
      ...n,
      errores: errores.map((e) =>
        e.id !== item.errorId
          ? e
          : r.nota === 'bien'
            ? { ...e, resuelto: true }
            : { ...e, fecha: dia(), causa: r.causa ?? e.causa },
      ),
    }
  }
  if (r.nota !== 'mal') return n
  const nuevo: ErrorGuardado = { id: idNuevo(), fecha: dia(), item, respuesta: r.respuesta ?? null, causa: r.causa }
  return { ...n, errores: recortar([...errores, nuevo]) }
}

const idNuevo = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

/** Lleva el resultado de la prueba de nivel a las habilidades y al cuaderno de errores. */
export function registrarPrueba(
  p: Progreso,
  preguntas: { item: Item; respuesta: Respuesta | null; bien: boolean }[],
  fecha = dia(),
): Progreso {
  const habilidades = { ...p.habilidades }
  // Repasar lo fallado el mismo día no mide nada: mejor al día siguiente
  const manana = fecha < dia() ? dia() : dia(1)
  for (const { item, bien } of preguntas) {
    if (!item.nivel) continue
    const k = claveHabilidad(item.leccionId, item.nivel)
    const caja = habilidades[k]?.caja ?? -1
    // Lo fallado de una lección ya hecha toca repasarlo; lo de una sin hacer se aprenderá en ella
    if (bien) habilidades[k] = caja >= 1 ? habilidades[k] : { caja: 1, proxima: dia(INTERVALOS[1]) }
    else habilidades[k] = p.lecciones[item.leccionId]?.completada ? { caja: 0, proxima: manana } : { caja: -1, proxima: '' }
  }
  const nuevos = preguntas
    .filter((x) => !x.bien)
    .map(({ item, respuesta }): ErrorGuardado => ({
      id: idNuevo(),
      fecha,
      item: { ...item, modo: 'solo' },
      respuesta,
    }))
  return { ...p, habilidades, errores: recortar([...(p.errores ?? []), ...nuevos]) }
}

/** Un simulacro de examen: cuenta como repaso de cada habilidad, y lo fallado va al cuaderno de errores. */
export function registrarExamen(p: Progreso, preguntas: { item: Item; respuesta: Respuesta | null; bien: boolean }[]): Progreso {
  const habilidades = { ...p.habilidades }
  for (const { item, bien } of preguntas) {
    if (!item.nivel) continue
    const k = claveHabilidad(item.leccionId, item.nivel)
    // Fallar algo que aún no has estudiado no lo pone a repasar: antes toca aprenderlo
    if (bien || (habilidades[k]?.caja ?? -1) >= 0) habilidades[k] = actualizarHabilidad(habilidades[k], bien ? 'bien' : 'mal')
  }
  const nuevos = preguntas
    .filter((x) => !x.bien)
    .map(({ item, respuesta }): ErrorGuardado => ({ id: idNuevo(), fecha: dia(), item: { ...item, modo: 'solo' }, respuesta }))
  return { ...p, habilidades, errores: recortar([...(p.errores ?? []), ...nuevos]) }
}

/** Pasa a habilidades el progreso guardado por lecciones en versiones anteriores. */
export function migrarHabilidades(p: Progreso): Progreso {
  if (p.habilidades) return p
  const habilidades: Record<string, EstadoHabilidad> = {}
  for (const [id, e] of Object.entries(p.lecciones)) {
    if (!e.completada) continue
    for (const n of [1, 2, 3]) habilidades[claveHabilidad(id, n)] = { caja: e.caja ?? 0, proxima: e.proxima ?? dia() }
  }
  return { ...p, habilidades }
}

/** Habilidades que toca repasar hoy, primero las que llevan más tiempo esperando */
export const repasosDeHoy = (p: Progreso): { leccionId: string; nivel: 1 | 2 | 3 }[] =>
  Object.entries(p.habilidades ?? {})
    .filter(([, h]) => h.caja >= 0 && h.proxima <= dia())
    .sort(([, a], [, b]) => a.proxima.localeCompare(b.proxima))
    .map(([k]) => {
      const i = k.lastIndexOf('-')
      return { leccionId: k.slice(0, i), nivel: Number(k.slice(i + 1)) as 1 | 2 | 3 }
    })

export const erroresPendientes = (p: Progreso) => (p.errores ?? []).filter((e) => !e.resuelto)
/** Rehacer un error el mismo día es copiar de memoria: se ofrece a partir del día siguiente */
export const erroresDeHoy = (p: Progreso) => erroresPendientes(p).filter((e) => e.fecha < dia())
