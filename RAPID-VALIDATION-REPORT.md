# Validación rápida de veracidad — Gloria Eterna

**Fecha:** 2026-08-05

- Jugadores procesados: **7000**
- Registros avanzados ligados a datos estructurados: **6843**
- Fichas curadas/revisadas: **157**
- Enlaces Transfermarkt utilizables: **6957**
- Fichas sin enlace utilizable: **43**
- Afirmaciones de verificación endurecidas: **1933**

## Identidades incorrectas corregidas
- **Carlos Alberto Torres**: se eliminó el ID 15783. El perfil enlazado correspondía a Carlos Alberto Gomes de Jesús.
- **Hugo Sánchez**: se eliminó el ID 1086479. El perfil enlazado correspondía a Hugo Omar Sánchez Barbosa.
- **Paolo Rossi**: se eliminó el ID 116757. El ID no existe en el extracto local y no era una vinculación comprobable.

## Pruebas estructurales
- duplicateIds: **0**
- invalidPositions: **0**
- invalidRatings: **0**
- playersWithMultiplePositions: **105**
- ambiguousNameOrAliasKeys: **171**

## Cambio de seguridad
- Los hechos positivos presentes se aceptan aunque el campo no tenga cobertura negativa completa.
- Cuando una combinación no está comprobada, la respuesta no quita vida y la condición cambia.
- Se eliminaron tres enlaces de identidad incorrectos para impedir que una sincronización sobrescriba fichas históricas con datos de homónimos.

## Alcance comprobado en masa
- identidad enlazada por ID
- posición principal
- clubes y ligas con apariciones
- internacionalidades disponibles
- Champions
- Libertadores
- Mundial
- goles en finales del Mundial
- premios del Mundial
- valoración dentro de 1-99

## Límites reales de esta revisión
- Las valoraciones son propias del juego; solo se validó su formato y rango, no una verdad objetiva.
- La extracción masiva aporta principalmente la posición principal. Las posiciones secundarias históricas no están completas para los 7.000 jugadores.
- Capitanías, Eurocopa, Copa América, Copa Africana, MVP no mundialistas y one-club-man no tienen una fuente masiva completa en el paquete actual.
- Esta es una auditoría automática rápida, no una lectura manual de 7.000 biografías.
- Los datos muy recientes pueden retrasarse respecto de fichajes o convocatorias del día.
