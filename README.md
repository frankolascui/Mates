# Mates Excelsior

App para aprender matemáticas de Bachillerato al estilo Duolingo, con lecciones de unos 25 minutos.
Primero practicas **guiado, paso a paso**, y después **por tu cuenta**: subes de nivel cuando aciertas sin ayuda.
Lo que fallas vuelve otro día (cuaderno de errores) y lo aprendido se repasa con repetición espaciada. Funciona sin conexión.

Web: https://frankolascui.github.io/Mates/

## Probarla en tu ordenador

```bash
npm install
npm run dev
```

## Cómo está organizado

- `src/contenido/bases/`: una lección por archivo (teoría, ejemplo resuelto y generador de ejercicios).
- `src/contenido/bach1/`: las 17 lecciones de 1º de Bachillerato, igual organizadas.
- `src/contenido/formulas.ts`: el formulario, con cada fórmula enlazada a su lección.
- `src/contenido/ruta.ts`: la hoja de ruta completa (bases → 1º → 2º Bach).
- `src/componentes/`: las pantallas (Hoy, Temario, Progreso, lección, ejercicios, prueba de nivel, resultados).
- `src/almacen.ts`: guarda todo en el dispositivo (localStorage), también las sesiones a medias.
- `src/respuesta.ts`: corrige las respuestas y explica el error más probable.
- `src/practica.ts`: decide qué ejercicio toca (guiado o por tu cuenta, y cuándo subir de nivel).
- `src/progreso.ts`: XP, racha, habilidades con repaso espaciado y cuaderno de errores.
- `src/componentes/Plano.tsx` y `Figuras.tsx`: ejes, curvas y puntos que se arrastran; las figuras de la teoría.
- `src/componentes/herramientas/`: gráficas, resolutor, cálculo rápido, formulario y simulacro de examen.
- `src/expresion.ts`: lee funciones escritas a mano, las evalúa y las deriva. `src/resolver.ts`: las resuelve por pasos.
- `src/examen.ts` y `src/calculo.ts`: preguntas, tiempo y nota del simulacro, y cuentas contra el reloj.
- `src/sw.js`: copia de la app en el dispositivo para usarla sin conexión.
- `.github/workflows/pages.yml`: cada push a `main` publica la web en GitHub Pages.
