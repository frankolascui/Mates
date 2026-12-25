import type { Leccion } from '../../tipos'
import { logaritmos } from './logaritmos'
import { absoluto } from './absoluto'
import { ecuaciones3 } from './ecuaciones3'
import { inecuaciones } from './inecuaciones'
import { trigonometria } from './trigonometria'
import { triangulos } from './triangulos'
import { trigonometria2 } from './trigonometria2'
import { complejos } from './complejos'
import { vectores } from './vectores'
import { rectas } from './rectas'
import { funciones } from './funciones'
import { limites } from './limites'
import { continuidad } from './continuidad'
import { derivadas } from './derivadas'
import { aplicaciones } from './aplicaciones'
import { probabilidad } from './probabilidad'
import { distribuciones } from './distribuciones'

/** 1º de Bachillerato, en el orden en que se apoya un tema en otro */
export const leccionesBach1: Leccion[] = [
  logaritmos, absoluto, ecuaciones3, inecuaciones,
  trigonometria, triangulos, trigonometria2, complejos,
  vectores, rectas,
  funciones, limites, continuidad, derivadas, aplicaciones,
  probabilidad, distribuciones,
]
