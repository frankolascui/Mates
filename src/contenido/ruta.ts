// La hoja de ruta completa: de las bases de la ESO a 2º de Bachillerato.
import type { Bloque } from '../tipos'
import { leccionesBase } from './bases/index'

export const ruta: Bloque[] = [
  {
    id: 'bases',
    titulo: 'Bases (repaso ESO)',
    cuando: 'Diciembre y enero',
    lecciones: leccionesBase,
    futuros: [],
  },
  {
    id: 'bach1',
    titulo: '1º de Bachillerato',
    cuando: 'Enero a marzo, a la par que clase',
    lecciones: [],
    futuros: [
      { titulo: 'Números reales, logaritmos e intervalos', resumen: 'Valor absoluto, intervalos, propiedades de los logaritmos.' },
      { titulo: 'Inecuaciones y ecuaciones exponenciales y logarítmicas', resumen: 'Bicuadradas, irracionales, exponenciales, logarítmicas, inecuaciones.' },
      { titulo: 'Trigonometría', resumen: 'Razones, identidades, ecuaciones trigonométricas, teoremas del seno y del coseno.' },
      { titulo: 'Números complejos', resumen: 'Forma binómica y polar, operaciones.' },
      { titulo: 'Vectores y geometría analítica del plano', resumen: 'Rectas, distancias, ángulos, posiciones relativas.' },
      { titulo: 'Funciones', resumen: 'Dominio, tipos de funciones, transformaciones, composición e inversa.' },
      { titulo: 'Límites y continuidad', resumen: 'Indeterminaciones, asíntotas, continuidad.' },
      { titulo: 'Derivadas', resumen: 'Reglas de derivación, recta tangente, crecimiento, máximos y mínimos.' },
      { titulo: 'Estadística y probabilidad', resumen: 'Regresión, probabilidad condicionada, binomial y normal.' },
    ],
  },
  {
    id: 'bach2',
    titulo: '2º de Bachillerato',
    cuando: 'Abril a julio',
    lecciones: [],
    futuros: [
      { titulo: 'Matrices', resumen: 'Operaciones, inversa, ecuaciones matriciales.' },
      { titulo: 'Determinantes y rango', resumen: 'Propiedades, cálculo, rango de una matriz.' },
      { titulo: 'Sistemas con matrices', resumen: 'Rouché-Frobenius, Cramer, discusión con parámetros.' },
      { titulo: 'Geometría en el espacio', resumen: 'Rectas y planos, producto vectorial y mixto, distancias.' },
      { titulo: 'Límites, continuidad y derivadas (2º)', resumen: "L'Hôpital, Bolzano, Rolle, optimización." },
      { titulo: 'Representación de funciones', resumen: 'Estudio completo de una función.' },
      { titulo: 'Integrales', resumen: 'Primitivas, métodos de integración, área bajo la curva.' },
      { titulo: 'Probabilidad y distribuciones', resumen: 'Bayes, binomial y normal.' },
    ],
  },
]

export const todasLecciones = ruta.flatMap((b) => b.lecciones)
export const leccionPorId = (id: string) => todasLecciones.find((l) => l.id === id)
