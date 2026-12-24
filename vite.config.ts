import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Genera sw.js con la lista de archivos de esta versión, para que la app funcione sin conexión. */
function sinConexion(): Plugin {
  return {
    name: 'sin-conexion',
    apply: 'build',
    generateBundle(_, bundle) {
      const generados = Object.keys(bundle).filter(
        // De las fuentes, solo lo que se usa: woff2 y alfabeto latino
        (f) => !/\.(woff|ttf)$/.test(f) && !/inter-(cyrillic|greek|vietnamese|latin-ext)/.test(f) && f !== 'index.html',
      )
      const archivos = ['./', ...generados, ...readdirSync('public')]
      const plantilla = readFileSync('src/sw.js', 'utf8')
      const version = createHash('sha256').update(archivos.join() + plantilla).digest('hex').slice(0, 10)
      const source = plantilla.replace('__VERSION__', version).replace('__ARCHIVOS__', JSON.stringify(archivos))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

// base './' para que funcione en GitHub Pages (https://frankolascui.github.io/Mates/)
export default defineConfig({
  base: './',
  plugins: [react(), sinConexion()],
})
