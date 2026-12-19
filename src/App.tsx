import { useEffect, useRef, useState } from 'react'
import { Mapa } from './componentes/Mapa'
import { LeccionVista } from './componentes/LeccionVista'
import { Sesion, type Item, type Resultado } from './componentes/Sesion'
import { leccionPorId, todasLecciones } from './contenido/ruta'
import { cargar, guardar, registrarResultado, sumarXP, pendientesHoy, type Progreso } from './progreso'
import { mezclar } from './mates'

type Vista =
  | { tipo: 'mapa' }
  | { tipo: 'leccion'; id: string; directo: boolean }
  | { tipo: 'prueba'; items: Item[] }
  | { tipo: 'repaso'; items: Item[] }
  | { tipo: 'resumen'; titulo: string; aciertos: number; total: number; xp: number; detalle?: { titulo: string; ok: boolean }[] }

const XP_ACIERTO = 10

/** Porcentaje de aciertos por lección */
function porLeccion(r: Resultado[]) {
  const m: Record<string, { ok: number; n: number }> = {}
  for (const x of r) {
    m[x.leccionId] ??= { ok: 0, n: 0 }
    m[x.leccionId].n++
    if (x.acierto) m[x.leccionId].ok++
  }
  return m
}

export default function App() {
  const [progreso, setProgreso] = useState<Progreso>(() => cargar((p) => setProgreso(p)))
  const [vista, setVista] = useState<Vista>({ tipo: 'mapa' })
  const primera = useRef(true)

  useEffect(() => {
    if (primera.current) {
      primera.current = false
      return
    }
    guardar(progreso)
  }, [progreso])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [vista])

  const pendientes = pendientesHoy(progreso)
  const volver = () => setVista({ tipo: 'mapa' })

  function terminarLeccion(id: string, r: Resultado[]) {
    const ok = r.filter((x) => x.acierto).length
    const pct = Math.round((ok / r.length) * 100)
    const xp = ok * XP_ACIERTO + 20
    setProgreso((p) => sumarXP(registrarResultado(p, id, pct), xp))
    setVista({ tipo: 'resumen', titulo: leccionPorId(id)!.titulo, aciertos: ok, total: r.length, xp })
  }

  function empezarPrueba() {
    const items = todasLecciones.flatMap((l) => [
      { leccionId: l.id, ejercicio: l.generar(2) },
      { leccionId: l.id, ejercicio: l.generar(3) },
    ])
    setVista({ tipo: 'prueba', items })
  }

  function terminarPrueba(r: Resultado[]) {
    const m = porLeccion(r)
    const ok = r.filter((x) => x.acierto).length
    const xp = ok * XP_ACIERTO
    setProgreso((p) => {
      let n: Progreso = { ...p, pruebaHecha: true }
      for (const l of todasLecciones) {
        const dominado = m[l.id] && m[l.id].ok === m[l.id].n
        if (dominado) n = registrarResultado(n, l.id, 100)
        const e = n.lecciones[l.id] ?? { completada: false, mejor: 0, caja: 0, proxima: '9999-12-31' }
        n = { ...n, lecciones: { ...n.lecciones, [l.id]: { ...e, diagnostico: dominado ? 'dominado' : 'reforzar' } } }
      }
      return sumarXP(n, xp)
    })
    setVista({
      tipo: 'resumen',
      titulo: 'Prueba de nivel',
      aciertos: ok,
      total: r.length,
      xp,
      detalle: todasLecciones.map((l) => ({ titulo: l.titulo, ok: m[l.id]?.ok === m[l.id]?.n })),
    })
  }

  function empezarRepaso() {
    const ids = mezclar(pendientes)
    const items: Item[] = []
    for (let k = 0; items.length < 10; k++) {
      const l = leccionPorId(ids[k % ids.length])!
      items.push({ leccionId: l.id, ejercicio: l.generar(k % 2 === 0 ? 2 : 3) })
    }
    setVista({ tipo: 'repaso', items })
  }

  function terminarRepaso(r: Resultado[]) {
    const m = porLeccion(r)
    const ok = r.filter((x) => x.acierto).length
    const xp = ok * XP_ACIERTO
    setProgreso((p) => {
      let n = p
      for (const [id, v] of Object.entries(m)) n = registrarResultado(n, id, Math.round((v.ok / v.n) * 100))
      return sumarXP(n, xp)
    })
    setVista({ tipo: 'resumen', titulo: 'Repaso de hoy', aciertos: ok, total: r.length, xp })
  }

  switch (vista.tipo) {
    case 'mapa':
      return (
        <Mapa
          progreso={progreso}
          pendientes={pendientes}
          onLeccion={(id) => setVista({ tipo: 'leccion', id, directo: false })}
          onPrueba={empezarPrueba}
          onRepaso={empezarRepaso}
        />
      )
    case 'leccion':
      return (
        <LeccionVista
          leccion={leccionPorId(vista.id)!}
          estado={progreso.lecciones[vista.id]}
          practicarDirecto={vista.directo}
          onSalir={volver}
          onFin={(r) => terminarLeccion(vista.id, r)}
        />
      )
    case 'prueba':
      return <Sesion titulo="Prueba de nivel" items={vista.items} modo="prueba" onSalir={volver} onFin={terminarPrueba} />
    case 'repaso':
      return <Sesion titulo="Repaso de hoy" items={vista.items} modo="practica" onSalir={volver} onFin={terminarRepaso} />
    case 'resumen': {
      const pct = Math.round((vista.aciertos / vista.total) * 100)
      const mensaje =
        pct >= 90 ? 'Excelente. Esto ya lo dominas.' : pct >= 70 ? 'Buen trabajo. Un repaso más y quedará fijo.' : pct >= 50 ? 'Vas por buen camino, pero repítelo pronto.' : 'Toca repetir la teoría y volver a intentarlo. Es normal al principio.'
      const aReforzar = vista.detalle?.filter((d) => !d.ok) ?? []
      return (
        <div className="resumen">
          <div className="tarjeta">
            <div className="contador-pasos">{vista.titulo}</div>
            <div className="nota-grande">{pct}%</div>
            <p className="centro">
              {vista.aciertos} de {vista.total} ejercicios sin fallos · <b>+{vista.xp} XP</b>
            </p>
            <p className="centro">{mensaje}</p>
            {vista.detalle && (
              <>
                <ul className="detalle">
                  {vista.detalle.map((d) => (
                    <li key={d.titulo} className={d.ok ? 'ok' : 'mal'}>
                      <span>{d.ok ? 'Dominado' : 'A reforzar'}</span> {d.titulo}
                    </li>
                  ))}
                </ul>
                <p className="centro">
                  {aReforzar.length
                    ? `Tu siguiente paso: la lección «${aReforzar[0].titulo}».`
                    : 'Dominas las bases: puedes pasar a 1º de Bachillerato en cuanto esté listo.'}
                </p>
              </>
            )}
            <div className="botones centro">
              <button className="boton principal" onClick={volver}>
                Volver al mapa
              </button>
            </div>
          </div>
        </div>
      )
    }
  }
}
