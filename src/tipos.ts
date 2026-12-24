// Tipos que comparte toda la app.
// En los textos, lo que va entre $...$ se dibuja como fórmula (KaTeX).

/** Una casilla donde el alumno escribe un número (vale 3/4, -2, 0,5...). */
export type Campo = { etiqueta: string; valor: number }

/** Un paso de un ejercicio: o escribir números, o elegir una opción. */
export type Paso =
  | {
      tipo: 'numero'
      pregunta: string
      campos: Campo[]
      /** true si las respuestas valen en cualquier orden (p. ej. las 2 raíces) */
      sinOrden?: boolean
      pista: string
      solucion: string
    }
  | {
      tipo: 'opcion'
      pregunta: string
      opciones: string[]
      correcta: number
      pista: string
      solucion: string
    }

/** Pregunta rápida sobre una tarjeta de teoría. La primera opción es la correcta (al mostrarla se baraja). */
export type Comprueba = { pregunta: string; opciones: string[]; porque: string }

/** Un fallo típico: si la respuesta coincide con estos valores, sabemos qué ha pasado. */
export type ErrorTipico = { valores: number[]; motivo: string }

export type Ejercicio = {
  enunciado: string
  pasos: Paso[]
  /** Lo que se pregunta en la prueba de nivel: solo el resultado, sin pasos. */
  final?: { campos: Campo[]; sinOrden?: boolean }
  errores?: ErrorTipico[]
}

/** Crea un ejercicio nuevo al azar. nivel: 1 (fácil), 2 (medio), 3 (difícil). */
export type Generador = (nivel: 1 | 2 | 3) => Ejercicio

export type Leccion = {
  id: string
  titulo: string
  resumen: string
  /** Las 3 habilidades que se entrenan, una por nivel de dificultad */
  habilidades: [string, string, string]
  /** Tarjetas de teoría, cada una con una pregunta para comprobar que se ha entendido */
  teoria: { titulo: string; texto: string; comprueba: Comprueba }[]
  /** Ejemplo resuelto que se descubre paso a paso */
  ejemplo: { enunciado: string; pasos: string[] }
  generar: Generador
  /** Preguntas de concepto (errores típicos) */
  conceptos: Ejercicio[]
}

/** Tema de la hoja de ruta que todavía no tiene lecciones. */
export type TemaFuturo = { titulo: string; resumen: string }

export type Bloque = {
  id: string
  titulo: string
  cuando: string
  lecciones: Leccion[]
  futuros: TemaFuturo[]
}
