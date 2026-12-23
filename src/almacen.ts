// Todo lo que la app recuerda se guarda aquí, en el propio dispositivo (localStorage).
// Se escribe en el momento: si cierras la app a mitad de algo, no se pierde nada.
import { useEffect, useState } from 'react'

const PREFIJO = 'mates-excelsior-'

export function leer<T>(clave: string): T | null {
  try {
    const s = localStorage.getItem(PREFIJO + clave)
    return s ? (JSON.parse(s) as T) : null
  } catch {
    return null
  }
}

/** Devuelve false si el navegador no deja guardar (p. ej. sin espacio). */
export function escribir(clave: string, valor: unknown): boolean {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor))
    return true
  } catch {
    return false
  }
}

export function borrar(clave: string) {
  try {
    localStorage.removeItem(PREFIJO + clave)
  } catch {
    /* sin almacenamiento */
  }
}

/** ¿Se puede guardar en este navegador? */
export function sePuedeGuardar(): boolean {
  const ok = escribir('comprobacion', 1)
  borrar('comprobacion')
  return ok
}

/** Igual que useState, pero el valor se guarda solo y se recupera al volver. */
export function useGuardado<T>(clave: string, inicial: () => T) {
  const [valor, setValor] = useState<T>(() => leer<T>(clave) ?? inicial())
  useEffect(() => {
    escribir(clave, valor)
  }, [clave, valor])
  return [valor, setValor] as const
}

// ───── Sesiones a medias (prueba, repaso y lecciones) ─────
// Cada sesión son tres claves: los ejercicios, por dónde vas y el ejercicio abierto.

export const clavesSesion = (id: string) => ({
  items: `sesion-${id}-items`,
  estado: `sesion-${id}-estado`,
  ejercicio: `sesion-${id}-ejercicio`,
  fase: `sesion-${id}-fase`,
})

export function borrarSesion(id: string) {
  Object.values(clavesSesion(id)).forEach(borrar)
}

// ───── Copia de seguridad ─────

function clavesGuardadas(): string[] {
  return Object.keys(localStorage).filter((k) => k.startsWith(PREFIJO))
}

export function exportarTodo(): string {
  const datos: Record<string, unknown> = {}
  for (const k of clavesGuardadas()) {
    const clave = k.slice(PREFIJO.length)
    if (clave !== 'vista') datos[clave] = leer(clave)
  }
  return JSON.stringify({ version: 2, datos })
}

const esProgreso = (p: unknown): boolean => {
  const o = p as { xp?: unknown; lecciones?: unknown } | null
  return typeof o === 'object' && o !== null && typeof o.xp === 'number' && typeof o.lecciones === 'object' && o.lecciones !== null
}

/** Sustituye lo guardado por la copia. Devuelve false (sin tocar nada) si el texto no vale. */
export function importarTodo(texto: string): boolean {
  let copia: { datos?: Record<string, unknown> }
  try {
    copia = JSON.parse(texto)
  } catch {
    return false
  }
  // Las copias antiguas eran solo el progreso
  const datos = copia?.datos ?? { progreso: copia }
  if (!esProgreso(datos.progreso)) return false
  clavesGuardadas().forEach((k) => localStorage.removeItem(k))
  return Object.entries(datos).every(([k, v]) => escribir(k, v))
}
