// Decide qué ejercicio toca ahora: guiado al principio, después por tu cuenta,
// y sube de nivel cuando demuestras que te sale solo.
import type { Ejercicio, Leccion } from './tipos'
import type { Causa } from './progreso'
import type { Respuesta } from './respuesta'
import { leccionPorId } from './contenido/ruta'
import { elegir, mezclar } from './mates'

export type Nivel = 1 | 2 | 3
export type Item = {
  leccionId: string
  ejercicio: Ejercicio
  /** Sin nivel: pregunta de concepto */
  nivel?: Nivel
  /** guiado: paso a paso. solo: en tu hoja, y escribes el resultado. */
  modo?: 'guiado' | 'solo'
  /** Si viene del cuaderno de errores */
  errorId?: string
}

export type Resultado = {
  leccionId: string
  /** bien: a la primera y sin ayuda. ayuda: con pista o al segundo intento. */
  nota: 'bien' | 'ayuda' | 'mal'
  acierto: boolean
  /** Solo en los guiados: pasos fallados y lo que se puso */
  fallos: boolean[]
  respuestas: string[]
  /** Solo en los de resolver por tu cuenta: la primera respuesta equivocada */
  respuesta?: Respuesta | null
  causa?: Causa
}

export type EstadoSesion = { i: number; items: Item[]; resultados: Resultado[] }

/** Aciertos por tu cuenta para pasar de nivel */
const PARA_SUBIR = 2
/** Tope por nivel: si no sale, mejor seguir otro día que atascarse */
const MAX_POR_NIVEL = 6
const NIVELES: Nivel[] = [1, 2, 3]

/** Un ejercicio que no haya salido ya en esta sesión */
function nuevo(l: Leccion, nivel: Nivel, modo: Item['modo'], usados: Item[]): Item {
  let ejercicio = l.generar(nivel)
  for (let k = 0; k < 20 && usados.some((u) => u.ejercicio.enunciado === ejercicio.enunciado); k++) ejercicio = l.generar(nivel)
  return { leccionId: l.id, nivel, modo, ejercicio }
}

/** Cómo va cada nivel de la lección */
function porNivel(items: Item[], resultados: Resultado[], nivel: Nivel) {
  const hechos = resultados.map((r, k) => ({ r, item: items[k] })).filter(({ item }) => item.nivel === nivel)
  const logrados = hechos.filter(({ r, item }) => item.modo === 'solo' && r.nota === 'bien').length
  return { hechos, logrados, superado: logrados >= PARA_SUBIR || hechos.length >= MAX_POR_NIVEL }
}

/** Siguiente ejercicio de una lección, o null si ya está. sabidas: niveles que ya dominabas (se saltan la guía). */
export function siguienteDeLeccion(l: Leccion, items: Item[], resultados: Resultado[], sabidas: boolean[]): Item | null {
  for (const nivel of NIVELES) {
    const { hechos, superado } = porNivel(items, resultados, nivel)
    if (!superado) {
      const ultimo = hechos.at(-1)
      const guiado = ultimo ? ultimo.item.modo === 'solo' && ultimo.r.nota === 'mal' : !sabidas[nivel - 1]
      return nuevo(l, nivel, guiado ? 'guiado' : 'solo', items)
    }
    // Entre nivel y nivel, una pregunta de concepto
    const vistos = resultados.flatMap((_, k) => (items[k].nivel ? [] : [items[k].ejercicio.enunciado]))
    if (nivel < 3 && vistos.length < nivel) {
      const quedan = l.conceptos.filter((c) => !vistos.includes(c.enunciado))
      if (quedan.length) return { leccionId: l.id, modo: 'guiado', ejercicio: elegir(quedan) }
    }
  }
  return null
}

/** Parte de la lección superada, de 0 a 1 */
export const avanceLeccion = (items: Item[], resultados: Resultado[]) =>
  NIVELES.reduce((n, nivel) => {
    const { logrados, superado } = porNivel(items, resultados, nivel)
    return n + (superado ? 1 : logrados / PARA_SUBIR)
  }, 0) / NIVELES.length

/** Repaso: un ejercicio por habilidad, mezclados (mezclar obliga a decidir qué método toca). */
export function crearRepaso(habilidades: { leccionId: string; nivel: Nivel }[], max = 10): Item[] {
  const items: Item[] = []
  for (const h of habilidades.slice(0, max)) {
    const l = leccionPorId(h.leccionId)
    if (l) items.push(nuevo(l, h.nivel, 'solo', items))
  }
  return mezclar(items)
}

/** En un repaso, lo que fallas vuelve a salir al final con otros números (una vez). */
export function siguienteDeRepaso(items: Item[], resultados: Resultado[]): Item | null {
  const k = resultados.length - 1
  const { leccionId, nivel, errorId } = items[k]
  const l = leccionPorId(leccionId)
  if (resultados[k].nota === 'mal' && nivel && l && !errorId) {
    const iguales = items.filter((x) => x.leccionId === leccionId && x.nivel === nivel).length
    if (iguales < 2) return nuevo(l, nivel, 'solo', items)
  }
  return null
}

/** Las sesiones a medias de la versión anterior tenían los ejercicios fijados: se siguen por donde iban. */
const NIVEL_ANTIGUO = [1, 1, 1, undefined, 2, 2, 2, undefined, 2, 3, 3, 3] as const
export function migrarSesion(
  items: Item[],
  antiguo: { i: number; resultados: { acierto: boolean }[] },
  esLeccion: boolean,
): EstadoSesion {
  const nivel = (it: Item, k: number) => (!it.ejercicio.final ? undefined : esLeccion ? NIVEL_ANTIGUO[k] : k % 2 ? 3 : 2)
  return {
    i: antiguo.i,
    // En las lecciones, lo que queda lo decide ya la práctica adaptativa
    items: (esLeccion ? items.slice(0, antiguo.i + 1) : items).map((it, k) => ({ ...it, nivel: nivel(it, k), modo: 'guiado' })),
    resultados: antiguo.resultados.map((r) => ({ fallos: [], respuestas: [], leccionId: '', ...r, nota: r.acierto ? 'bien' : 'mal' })),
  }
}
