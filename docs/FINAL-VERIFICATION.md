# Verificación final — Gloria Eterna v4.10.1

## Objetivo

Corregir la desambiguación del buscador para impedir que un nombre oficial exacto compita con alias de otros futbolistas y evitar mensajes inútiles como `Marcelo / Marcelo`.

## Cambios verificados

- El nombre oficial exacto tiene prioridad absoluta sobre los alias.
- Los alias normalizados idénticos al nombre oficial no se indexan por duplicado.
- `Marcelo` devuelve únicamente al jugador con ID `marcelo`.
- `Marcelo Antonio Guedes Filho` devuelve únicamente a Marcelo Antônio Guedes Filho.
- Las búsquedas ambiguas muestran nombre, posiciones, nacionalidad y club.
- La pantalla inicial muestra `v4.10.1` para comprobar qué despliegue está cargado.
- El publicador siempre ejecuta `git push`, aunque no exista un commit nuevo.
- El despliegue de Pages espera hasta 20 minutos antes de cancelar la confirmación.

## Resultados

- Pruebas funcionales: **463 aprobadas**.
- Jugadores: **7.000**, con **7.000 IDs únicos**.
- Posiciones registradas comprobadas: **7.327**.
- Condiciones funcionales: **108**, con **6.202 respuestas** comprobadas.
- Pruebas de accesibilidad de drafts: **30/30**.
- Valoraciones: rango **71–98**, media **75,21**.
- Firma de valoraciones sin cambios: `7f28dd60939bf4c2bc7882cc1ee1c6ffc59268a3b1e24ca908c6fc31c8491989`.

## Regresiones del buscador

- `Marcelo` → `Marcelo` (ID `marcelo`) — un único resultado.
- `Marcelo Antonio Guedes Filho` → `Marcelo Antônio Guedes Filho` — un único resultado.
- `Ronaldo` → múltiples opciones descritas con datos distintivos.

## Estado

**APROBADO PARA PUBLICACIÓN.**
