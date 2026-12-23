# Mates Excelsior

App para aprender matemáticas de Bachillerato al estilo Duolingo, con lecciones de unos 25 minutos.
Cada ejercicio se resuelve **paso a paso**: la app corrige cada paso y va escribiendo el procedimiento.

Web: https://frankolascui.github.io/Mates/

## Probarla en tu ordenador

```bash
npm install
npm run dev
```

## Cómo está organizado

- `src/contenido/bases/`: una lección por archivo (teoría, ejemplo resuelto y generador de ejercicios).
- `src/contenido/ruta.ts`: la hoja de ruta completa (bases → 1º → 2º Bach).
- `src/componentes/`: las pantallas (mapa, lección, ejercicio paso a paso, prueba de nivel, resultados).
- `src/almacen.ts`: guarda todo en el dispositivo (localStorage), también las sesiones a medias.
- `src/respuesta.ts`: corrige las respuestas y explica el error más probable.
- `src/progreso.ts`: XP, racha y repaso espaciado.
- `.github/workflows/pages.yml`: cada push a `main` publica la web en GitHub Pages.
