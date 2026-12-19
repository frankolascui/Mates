// Guarda el progreso: en la base de datos de Claude si está disponible
// (así no se pierde) y además en el navegador como copia.

export type EstadoLeccion = {
  completada: boolean
  /** Mejor porcentaje de aciertos (0-100) */
  mejor: number
  /** Caja de repaso espaciado: cuanto más alta, más días hasta el siguiente repaso */
  caja: number
  /** Fecha del próximo repaso (AAAA-MM-DD) */
  proxima: string
  diagnostico?: 'dominado' | 'reforzar'
}

export type Progreso = {
  xp: number
  racha: number
  ultimoDia: string
  pruebaHecha: boolean
  lecciones: Record<string, EstadoLeccion>
}

export const progresoVacio = (): Progreso => ({ xp: 0, racha: 0, ultimoDia: '', pruebaHecha: false, lecciones: {} })

/** Fecha local de hoy (+ días) como AAAA-MM-DD */
export function dia(masDias = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + masDias)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Días hasta el siguiente repaso según la caja (repetición espaciada) */
const INTERVALOS = [1, 2, 4, 7, 15, 30]

/** Actualiza una lección tras practicarla con cierto % de aciertos. */
export function registrarResultado(p: Progreso, id: string, porcentaje: number): Progreso {
  const prev = p.lecciones[id] ?? { completada: false, mejor: 0, caja: 0, proxima: dia() }
  const caja = porcentaje >= 80 ? Math.min(prev.caja + 1, INTERVALOS.length - 1) : 0
  return {
    ...p,
    lecciones: {
      ...p.lecciones,
      [id]: {
        ...prev,
        completada: prev.completada || porcentaje >= 60,
        mejor: Math.max(prev.mejor, porcentaje),
        caja,
        proxima: dia(INTERVALOS[caja]),
      },
    },
  }
}

/** Suma XP y actualiza la racha de días seguidos. */
export function sumarXP(p: Progreso, xp: number): Progreso {
  const hoy = dia()
  let racha = p.racha
  if (p.ultimoDia !== hoy) racha = p.ultimoDia === dia(-1) ? racha + 1 : 1
  return { ...p, xp: p.xp + xp, racha, ultimoDia: hoy }
}

/** Lecciones que toca repasar hoy */
export const pendientesHoy = (p: Progreso) =>
  Object.entries(p.lecciones)
    .filter(([, e]) => e.completada && e.proxima <= dia())
    .map(([id]) => id)

// ───── Guardado ─────
const CLAVE = 'mates-excelsior-progreso'
type Db = { doc: (ruta: string) => { get: () => Promise<{ exists: boolean; data: () => unknown; metadata?: { fromCache?: boolean } }>; set: (v: unknown) => Promise<void> } }
type ClaudeGlobal = { use?: (n: string) => Promise<unknown> }
let db: Db | null = null
const DOC = 'progreso/principal'

function leerLocal(): Progreso | null {
  try {
    const s = localStorage.getItem(CLAVE)
    return s ? { ...progresoVacio(), ...JSON.parse(s) } : null
  } catch {
    return null
  }
}

/** Carga el progreso. Llama a alListo cuando llega la versión de la base de datos. */
export function cargar(alListo: (p: Progreso) => void): Progreso {
  const local = leerLocal() ?? progresoVacio()
  const claude = (window as unknown as { claude?: ClaudeGlobal }).claude
  if (claude?.use) {
    claude
      .use('db')
      .then(async (d) => {
        if (!d) return
        db = d as Db
        const snap = await db.doc(DOC).get()
        if (snap.exists) {
          const remoto = { ...progresoVacio(), ...(snap.data() as Progreso) }
          // Nos quedamos con el que tenga más XP (el más avanzado)
          if (remoto.xp >= local.xp) alListo(remoto)
        }
      })
      .catch(() => {})
  }
  return local
}

let temporizador: number | undefined
export function guardar(p: Progreso) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(p))
  } catch {
    /* sin almacenamiento local */
  }
  clearTimeout(temporizador)
  temporizador = window.setTimeout(() => {
    db?.doc(DOC).set(JSON.parse(JSON.stringify(p))).catch(() => {})
  }, 800)
}
