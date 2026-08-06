# Gloria Eterna v4.10.1

Juego web de draft histórico, conocimiento futbolístico y simulación eliminatoria, construido con React, TypeScript y Vite.

## Ejecutar en Windows

Descomprime el proyecto y abre `INICIAR.bat`. La primera ejecución instala las dependencias y luego abre el juego en el navegador.

También puede ejecutarse manualmente:

```bash
npm install
npm run dev
```

## Validar y compilar

```bash
npm run validate
npm run build
```

La compilación queda en `dist/`.

## Publicar en GitHub Pages

Ejecuta `PUBLICAR-GITHUB.bat` y conserva la URL del repositorio cuando la solicite. El archivo publica siempre el estado actual, incluso cuando no existe un commit nuevo.

Instrucciones detalladas: `docs/PUBLICAR-EN-GITHUB.md`.

## Datos principales

- 7.000 jugadores.
- Escala de valoración 70–99.
- Jude Bellingham: 88.
- Nicolás Otamendi: 83.
- Un nombre oficial exacto tiene prioridad sobre cualquier alias.
- Las búsquedas ambiguas muestran posición, nacionalidad y club.

## Estructura

- `src/`: aplicación y base de jugadores.
- `scripts/`: validaciones y herramientas de mantenimiento.
- `.github/workflows/`: publicación automática en GitHub Pages.
- `docs/`: políticas, reglas, historial y verificación vigente.

Los informes generados por las validaciones se escriben en `reports/` y no se suben al repositorio.
