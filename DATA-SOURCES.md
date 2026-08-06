# Fuentes y criterio de datos — v4.2

## Jugadores y trayectorias

La base combina registros curados con datasets públicos estructurados derivados de Transfermarkt para identidad, clubes, ligas, posición principal, posiciones secundarias e internacionalidades. Los casos históricos sin una posición secundaria comprobable conservan una sola posición representativa.

Los datos especiales se mantienen de forma conservadora:

- capitanía de club o selección solo cuando existe registro positivo;
- campeonatos solo cuando el título está cargado;
- goleadores y MVP solo para la competición indicada;
- one-club man solo para casos históricos conocidos y comprobados;
- registros mundialistas complementados con The Fjelstul World Cup Database.

## Valoraciones

Las valoraciones son una escala propia del juego, no una copia ni una clasificación oficial completa de EA.

- Jugadores actuales seleccionados usan EA SPORTS FC 26 como ancla cuando existe una referencia oficial curada.
- Figuras históricas usan una valoración de pico comparable con la escala del juego.
- El resto utiliza un modelo conservador basado en trayectoria y logros registrados.
- El rango es 65–99 y solo una fracción reducida alcanza 90 o más.
- Oro suma 3 y plata suma 1; nunca se supera 99.

Consulta `RATING-BALANCE-v4.2.md` y `RATING-AUDIT.json`.

## Validación durante la partida

El juego resuelve las condiciones con datos locales estructurados; no consulta internet mientras el usuario responde. Un jugador inexistente no quita vida. Un jugador registrado que no cumple una condición común sí resta vida y elimina una plaza de suplente. Los fallos de condiciones oro o plata están protegidos y cambian la condición.

## Escudos y logotipos

La aplicación consulta imágenes de Wikipedia/Wikimedia y guarda las URL en caché en el navegador. Si una imagen no está disponible, muestra un emblema genérico sin inventar un escudo oficial.

Los nombres, escudos y logotipos pueden estar protegidos como marcas y se utilizan únicamente para identificar equipos y competiciones dentro del juego.
