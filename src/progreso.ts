// Lo que has avanzado: XP, racha y repaso espaciado. Se guarda con almacen.ts.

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
