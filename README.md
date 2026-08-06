# Gloria Eterna v4.10.2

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


## Instalación reproducible

`PUBLICAR-GITHUB.bat` genera y verifica `package-lock.json` antes de crear el commit. El workflow de GitHub Actions exige ese archivo, activa la caché de npm y usa `npm ci` para instalar exactamente las versiones bloqueadas. También puede generarse por separado con `GENERAR-PACKAGE-LOCK.bat`.

## Hotfix del publicador v4.10.2

Se corrigió la validación de `package-lock.json` en Windows. La versión anterior usaba el operador JavaScript `!==` dentro de un archivo BAT con expansión retardada, y CMD podía eliminar el signo `!` e invertir la comprobación. El publicador ahora valida nombre y versión sin depender de ese carácter.
