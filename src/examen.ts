// Simulacros de examen: preguntas de los temas que elijas, con el tiempo de una clase.
import type { Leccion } from './tipos'
import type { Item, Nivel } from './practica'
import { mezclar } from './mates'

/** Minutos por pregunta según la dificultad */
const MINUTOS: Record<Nivel, number> = { 1: 3, 2: 5, 3: 7 }
/** De cada tres preguntas, una fácil, una media y una difícil */
const NIVELES: Nivel[] = [2, 1, 3]

/** Lo que se guarda mientras se hace */
export type ExamenEnCurso = { minutos: number; fin: number }
/** Una línea del historial */
export type Nota = { fecha: string; nota: number; preguntas: number; lecciones: string[] }

export function crearExamen(lecciones: Leccion[], n: number): { items: Item[]; minutos: number } {
  const orden = mezclar(lecciones)
  const items: Item[] = []
  for (let k = 0; k < n; k++) {
    const l = orden[k % orden.length]
    // Al volver a pasar por un tema, cambia la dificultad
    const nivel = NIVELES[(k + Math.floor(k / orden.length) * (orden.length % 3 === 0 ? 1 : 0)) % 3]
    let ejercicio = l.generar(nivel)
    for (let v = 0; v < 20 && items.some((it) => it.ejercicio.enunciado === ejercicio.enunciado); v++) ejercicio = l.generar(nivel)
    items.push({ leccionId: l.id, nivel, ejercicio })
  }
  // De menos a más dificultad, como suele venir un examen
  items.sort((a, b) => a.nivel! - b.nivel!)
  const minutos = items.reduce((s, it) => s + MINUTOS[it.nivel!], 0)
  return { items, minutos: Math.ceil(minutos / 5) * 5 }
}

/** Sobre 10, con un decimal */
export const calificar = (bien: number, total: number) => Math.round((bien / total) * 100) / 10
