import katex from 'katex'
import { useMemo } from 'react'

const escapar = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Convierte una línea con $fórmulas$ y **negritas** en HTML. */
function enLinea(linea: string): string {
  return linea
    // "($D$)" pasa a "$(D)$": así el paréntesis no se queda solo al final de una línea
    .replace(/\((\$)([^$]{1,12})\$\)/g, '$1($2)$1')
    .split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g)
    .map((trozo) => {
      if (trozo.startsWith('$$')) {
        return katex.renderToString(trozo.slice(2, -2), { displayMode: true, throwOnError: false })
      }
      if (trozo.startsWith('$') && trozo.length > 1) {
        return katex.renderToString('\\displaystyle ' + trozo.slice(1, -1), { throwOnError: false })
      }
      return escapar(trozo).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    })
    .join('')
}

/** Texto con fórmulas: párrafos separados por línea en blanco, listas con "- " o "1. ". */
export function renderizar(texto: string): string {
  return texto
    .split(/\n\n/)
    .map((bloque) => {
      const lineas = bloque.split('\n')
      if (lineas.every((l) => l.startsWith('- '))) {
        return '<ul>' + lineas.map((l) => `<li>${enLinea(l.slice(2))}</li>`).join('') + '</ul>'
      }
      if (lineas.every((l) => /^\d+\. /.test(l))) {
        return '<ol>' + lineas.map((l) => `<li>${enLinea(l.replace(/^\d+\. /, ''))}</li>`).join('') + '</ol>'
      }
      if (lineas.length === 1) return `<p>${enLinea(bloque)}</p>`
      return `<p>${lineas.map((l) => `<span class="linea">${enLinea(l)}</span>`).join('')}</p>`
    })
    .join('')
}

export function Tex({ t, className }: { t: string; className?: string }) {
  const html = useMemo(() => renderizar(t), [t])
  return <div className={'tex ' + (className ?? '')} dangerouslySetInnerHTML={{ __html: html }} />
}

/** Igual pero en una sola línea, sin párrafo (para botones y etiquetas). */
export function TexLinea({ t }: { t: string }) {
  const html = useMemo(() => enLinea(t), [t])
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}
