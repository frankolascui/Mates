// Puntos interesantes de una gráfica en el trozo que se ve: cortes, máximos y mínimos.

export type Notable = { tipo: 'corte' | 'maximo' | 'minimo' | 'cruce'; x: number; y: number }

/** Dónde vale 0 una función entre a y b */
export function ceros(f: (x: number) => number, a: number, b: number, muestras = 800): number[] {
  const r: number[] = []
  const paso = (b - a) / muestras
  const nuevo = (x: number) => {
    // -0 y 2,0000000001 se dejan limpios
    const limpio = Math.abs(x) < paso * 1e-6 ? 0 : Math.abs(x - Math.round(x * 1000) / 1000) < 1e-9 ? Math.round(x * 1000) / 1000 : x
    if (!r.length || Math.abs(r[r.length - 1] - limpio) > paso / 2) r.push(limpio)
  }
  let x0 = a
  let y0 = f(a)
  for (let k = 1; k <= muestras; k++) {
    const x1 = a + k * paso
    const y1 = f(x1)
    if (y0 === 0) nuevo(x0)
    else if (Number.isFinite(y0) && Number.isFinite(y1) && y0 * y1 < 0) {
      let [l, h, yl] = [x0, x1, y0]
      for (let n = 0; n < 60; n++) {
        const m = (l + h) / 2
        const ym = f(m)
        if (ym === 0) {
          l = h = m
          break
        }
        if (ym * yl < 0) h = m
        else [l, yl] = [m, ym]
      }
      // En una asíntota también cambia de signo, pero ahí la función se dispara
      if (Math.abs(f((l + h) / 2)) < Math.max(Math.abs(y0), Math.abs(y1)) + 1e-9) nuevo((l + h) / 2)
    }
    ;[x0, y0] = [x1, y1]
  }
  if (y0 === 0) nuevo(b)
  return r
}

export function notables(f: (x: number) => number, df: (x: number) => number, a: number, b: number): Notable[] {
  // Una función constante "vale 0 en todas partes": no son puntos que señalar
  const h = (b - a) / 400
  const cortes = ceros(f, a, b)
  const planos = ceros(df, a, b)
  const cumbres = planos.length > 40 ? [] : planos
  const extremos = cumbres.flatMap((x): Notable[] => {
    const [antes, y, despues] = [f(x - h), f(x), f(x + h)]
    if (![antes, y, despues].every(Number.isFinite)) return []
    if (y > antes && y > despues) return [{ tipo: 'maximo', x, y }]
    if (y < antes && y < despues) return [{ tipo: 'minimo', x, y }]
    return []
  })
  // Donde solo toca el eje no hay cambio de signo: lo dan los extremos con altura 0
  const toques = extremos.filter((e) => Math.abs(e.y) < 1e-9 && !cortes.some((x) => Math.abs(x - e.x) < h)).map((e) => e.x)
  const todos = [...cortes, ...toques].sort((p, q) => p - q)
  return [...(todos.length > 40 ? [] : todos.map((x): Notable => ({ tipo: 'corte', x, y: 0 }))), ...extremos]
}
