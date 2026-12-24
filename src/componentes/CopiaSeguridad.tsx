import { useState } from 'react'
import { exportarTodo, importarTodo } from '../almacen'
import { Dialogo } from './Panel'

/** Llevar el progreso de un dispositivo a otro copiando un texto. */
export function CopiaSeguridad({ onCerrar }: { onCerrar: () => void }) {
  const [texto, setTexto] = useState('')
  const [mensaje, setMensaje] = useState('')
  return (
    <Dialogo
      titulo="Pasar tu progreso a otro dispositivo"
      onCerrar={onCerrar}
      acciones={
        <>
          <button className="boton fantasma" onClick={onCerrar}>
            Cerrar
          </button>
          <button
            className="boton principal"
            disabled={!texto.trim()}
            onClick={() => {
              if (importarTodo(texto)) location.reload()
              else setMensaje('Ese texto no es una copia válida. No se ha cambiado nada.')
            }}
          >
            Restaurar
          </button>
        </>
      }
    >
      <p>1. En este dispositivo, copia tu progreso y envíatelo (por ejemplo, en una nota).</p>
      <button
        className="boton"
        style={{ margin: '12px 0 18px' }}
        onClick={() => {
          const copia = exportarTodo()
          Promise.resolve()
            .then(() => navigator.clipboard.writeText(copia))
            .then(() => setMensaje('Copiado. Ya puedes pegarlo donde quieras.'))
            .catch(() => {
              setTexto(copia)
              setMensaje('No se pudo copiar solo: selecciona el texto de la casilla y cópialo a mano.')
            })
        }}
      >
        Copiar mi progreso
      </button>
      <p>2. En el otro, pégalo aquí y pulsa Restaurar. Sustituye a lo que haya guardado allí.</p>
      <textarea id="copia" value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Pega aquí tu copia" placeholder="Pega aquí tu copia" />
      {mensaje && (
        <p role="status" className="mensaje-copia">
          {mensaje}
        </p>
      )}
    </Dialogo>
  )
}
