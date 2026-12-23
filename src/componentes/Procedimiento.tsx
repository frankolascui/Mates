import type { Paso } from '../tipos'
import { Tex } from './Tex'

/** La resolución escrita paso a paso. Los pasos fallados salen en rojo, con lo que se respondió. */
export function Procedimiento({ pasos, fallos = [], respuestas = [] }: { pasos: (Paso | string)[]; fallos?: boolean[]; respuestas?: string[] }) {
  return (
    <div className="procedimiento">
      {pasos.map((h, i) => (
        <div className={'paso-hecho' + (fallos[i] ? ' fallado' : '')} key={i}>
          <span className="num-paso">{i + 1}</span>
          {fallos[i] && respuestas[i] && (
            <div className="tu-respuesta">
              <span>Respondiste</span>
              <Tex t={respuestas[i]} />
            </div>
          )}
          <Tex t={typeof h === 'string' ? h : h.solucion} />
        </div>
      ))}
    </div>
  )
}
