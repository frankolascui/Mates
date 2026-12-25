// Leer, corregir y explicar lo que responde el alumno.
import type { Campo, Ejercicio, Paso } from './tipos'
import { Q, fr, iguales, leerNumero } from './mates'

/** Lo que se responde: textos en las casillas, una opción, o "no lo sé". */
export type Respuesta = { valores?: string[]; elegida?: number | null; nose?: boolean }

/** ¿Coinciden los números, en orden o (si sinOrden) en cualquier orden? */
export function coinciden(nums: number[], esperados: number[], sinOrden = false): boolean {
  if (nums.length !== esperados.length) return false
  if (!sinOrden) return nums.every((v, i) => iguales(v, esperados[i]))
  const quedan = [...esperados]
  return nums.every((v) => {
    const i = quedan.findIndex((e) => iguales(e, v))
    if (i < 0) return false
    quedan.splice(i, 1)
    return true
  })
}

/** Lee las casillas. Si falta algo o no se entiende, devuelve el aviso para el alumno. */
export function leerCampos(campos: Campo[], valores: string[] = []): number[] | string {
  const leidos = campos.map((_, i) => leerNumero(valores[i] ?? ''))
  const malo = leidos.findIndex((v) => v === null)
  if (malo < 0) return leidos as number[]
  if (valores[malo]?.trim()) return `No entiendo «${valores[malo]}». Escribe un número como 3, -2, 0,5 o 3/4.`
  return campos.length > 1 ? 'Rellena todas las casillas.' : 'Escribe tu respuesta.'
}

/** Corrige un paso. Devuelve un texto si la respuesta está incompleta. */
export function corregirPaso(p: Paso, valores: string[], elegida: number | null): boolean | string {
  if (p.tipo === 'opcion') return elegida === null ? 'Elige una opción.' : elegida === p.correcta
  const nums = leerCampos(p.campos, valores)
  return typeof nums === 'string' ? nums : coinciden(nums, p.campos.map((c) => c.valor), p.sinOrden)
}

/**
 * Lo que se pregunta en la prueba de nivel: el resultado final en una sola pregunta.
 * Las preguntas de concepto ya son de una sola pregunta (elegir opción).
 */
export function preguntaFinal(e: Ejercicio): Paso {
  if (e.finalOpcion) return e.finalOpcion
  if (!e.final) return e.pasos[e.pasos.length - 1]
  return { tipo: 'numero', pregunta: '', campos: e.final.campos, sinOrden: e.final.sinOrden, pista: '', solucion: '' }
}

/** Las preguntas de concepto tienen un solo paso y no piden resultado final */
export const esConcepto = (e: Ejercicio) => !e.final && !e.finalOpcion

export const estaRespondida = (e: Ejercicio, r?: Respuesta): boolean =>
  !!r && (!!r.nose || typeof corregirPaso(preguntaFinal(e), r.valores ?? [], r.elegida ?? null) === 'boolean')

export const esCorrecta = (e: Ejercicio, r?: Respuesta): boolean =>
  !!r && !r.nose && corregirPaso(preguntaFinal(e), r.valores ?? [], r.elegida ?? null) === true

/** Un número en LaTeX, como fracción exacta si no es entero. */
export function texDeNumero(v: number): string {
  for (let d = 1; d <= 5000; d++) {
    if (Math.abs(v * d - Math.round(v * d)) < 1e-7) return new Q(Math.round(v * d), d).tex
  }
  return String(v)
}

const decimalTex = (v: number) => String(Number(v.toFixed(6))).replace('.', '{,}')

/** Cómo entiende la app lo que escribes, en LaTeX (y simplificado). null si no se entiende. */
export function texDeEntrada(texto: string): string | null {
  if (leerNumero(texto) === null) return null
  const limpio = texto.replace(/\s/g, '').replace(/−/g, '-').replace(/^[a-z]\w*=/i, '')
  const m = limpio.match(/^([+-]?\d+)\/([+-]?\d+)$/)
  if (!m) return limpio.replace(/[.,]/, '{,}')
  const [n, d] = [Number(m[1]), Number(m[2])]
  const escrita = fr(n, d)
  const simple = new Q(n, d).tex
  return escrita === simple ? escrita : `${escrita} = ${simple}`
}

/** La respuesta del alumno (o la correcta), lista para mostrarse con <Tex>. */
export function textoRespuesta(e: Ejercicio, r: Respuesta | 'correcta'): string {
  const p = preguntaFinal(e)
  if (p.tipo === 'opcion') {
    const i = r === 'correcta' ? p.correcta : r.elegida
    return i === null || i === undefined ? 'Sin responder' : p.opciones[i]
  }
  if (r !== 'correcta' && (r.nose || !r.valores?.some((v) => v?.trim()))) return r.nose ? 'No lo sé' : 'Sin responder'
  return p.campos
    .map((c, i) => {
      const escrito = r === 'correcta' ? '' : (r.valores?.[i] ?? '')
      const t = r === 'correcta' ? (c.decimal ? decimalTex(c.valor) : texDeNumero(c.valor)) : texDeEntrada(escrito)
      const valor = t === null ? escrito.replace(/\$/g, '').trim() || '—' : `$${t}$`
      return p.campos.length > 1 ? `${c.etiqueta}: ${valor}` : valor
    })
    .join('\n')
}

/**
 * Explica qué ha fallado en una respuesta incorrecta.
 * Con reintento = true aún puede volver a probar: orienta sin dar el resultado.
 */
export function diagnosticar(e: Ejercicio, r?: Respuesta, reintento = false): { seguro: boolean; texto: string } {
  const p = preguntaFinal(e)
  if (!r || r.nose || !estaRespondida(e, r)) {
    return { seguro: true, texto: 'No la respondiste. Sigue el procedimiento de abajo línea a línea.' }
  }
  if (p.tipo === 'opcion' && p.motivos) return { seguro: false, texto: p.motivos[r.elegida ?? 0] }
  if (p.tipo === 'opcion') return { seguro: true, texto: reintento ? p.pista : p.solucion }
  const nums = leerCampos(p.campos, r.valores) as number[]
  const bien = p.campos.map((c) => c.valor)

  const tipico = e.errores?.find((x) => x.valores.every(Number.isFinite) && coinciden(nums, x.valores, p.sinOrden))
  if (tipico) return { seguro: false, texto: tipico.motivo }
  if (coinciden(nums, bien.map((v) => -v), p.sinOrden)) {
    return { seguro: false, texto: 'El número es correcto, pero el signo no. Repasa los signos de cada línea.' }
  }
  if (bien.length > 1) {
    if (p.sinOrden) {
      const quedan = [...bien]
      const buenas = nums.filter((v) => {
        const i = quedan.findIndex((b) => iguales(b, v))
        if (i >= 0) quedan.splice(i, 1)
        return i >= 0
      })
      if (buenas.length) {
        return {
          seguro: true,
          texto: `Tienes bien ${buenas.map((v) => `$${texDeNumero(v)}$`).join(' y ')}. ${reintento ? 'Revisa lo demás.' : `Falta ${quedan.map((v) => `$${texDeNumero(v)}$`).join(' y ')}.`}`,
        }
      }
    } else {
      const ok = p.campos.filter((_, i) => iguales(nums[i], bien[i]))
      const mal = p.campos.filter((_, i) => !iguales(nums[i], bien[i]))
      if (ok.length) {
        return {
          seguro: true,
          texto: `Bien: ${ok.map((c) => c.etiqueta).join(', ')}. El fallo está en: ${mal.map((c) => c.etiqueta).join(', ')}.`,
        }
      }
    }
  }
  return {
    seguro: true,
    texto: reintento
      ? 'No coincide con ningún fallo típico. Revisa tu hoja línea a línea: signos, paréntesis y orden de las operaciones.'
      : 'No coincide con ningún fallo típico. Compara tu hoja con el procedimiento y busca la primera línea distinta: ahí está el error.',
  }
}
