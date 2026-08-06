# Cambios

## v4.10.2
- `package-lock.json` se genera y valida automáticamente antes de publicar.
- GitHub Actions requiere el lock, usa `npm ci` y habilita caché de npm de forma segura.
- Se añadió `GENERAR-PACKAGE-LOCK.bat`.
- `INICIAR.bat` usa `npm ci` cuando el lock está disponible.

# Historial reciente

## v4.10.1 — buscador corregido y repositorio limpio

- Los nombres oficiales exactos tienen prioridad sobre los alias.
- `Marcelo` selecciona directamente al lateral brasileño registrado con ese nombre.
- Las ambigüedades reales muestran posición, nacionalidad y club.
- La pantalla inicial muestra la versión desplegada.
- Se eliminaron informes, logs y changelogs obsoletos de versiones anteriores.
- Los informes generados por validaciones se guardan fuera del control de versiones.
- La publicación ya no sincroniza ni reescribe la base de jugadores durante el despliegue.

## v4.10.0 — valoración general

- Se recalibraron las medias de los 7.000 jugadores.
- Jude Bellingham quedó en 88 y Nicolás Otamendi en 83.
- El nivel individual pesa más que los títulos colectivos.
- La escala 90+ queda reservada para la élite y las grandes leyendas.
