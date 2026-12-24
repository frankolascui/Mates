import { CAJA_DOMINADA } from '../progreso'

export const nombreDominio = (caja: number) =>
  caja < 0 ? 'Por aprender' : caja === 0 ? 'Aprendiendo' : caja < CAJA_DOMINADA ? 'En marcha' : 'Dominada'

/** Cuánto dominas una habilidad: 4 tramos y su nombre. */
export function Dominio({ caja, soloBarras = false }: { caja: number; soloBarras?: boolean }) {
  const llenos = Math.min(caja, CAJA_DOMINADA) + 1
  return (
    <span className={'dominio' + (caja >= CAJA_DOMINADA ? ' completo' : '')} aria-label={nombreDominio(caja)}>
      {!soloBarras && <small>{nombreDominio(caja)}</small>}
      <span className="tramos" aria-hidden>
        {[0, 1, 2, 3].map((k) => (
          <i key={k} className={k < llenos ? 'si' : ''} />
        ))}
      </span>
    </span>
  )
}
