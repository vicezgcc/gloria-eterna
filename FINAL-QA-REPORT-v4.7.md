# Gloria Eterna v4.7 — verificación final

## Estado

**APROBADO**

## Interfaz y jugabilidad

- Pantalla de campeón rediseñada con el once titular en un panel izquierdo.
- Ancho máximo de la interfaz reducido a 1280 px en draft y torneo.
- Cronómetro visible durante la simulación.
- Resultado de cada oportunidad mostrado como gol, fallo, atajada o gol rival.
- Probabilidades de éxito y error visibles antes y después de cada oportunidad.
- Paleta dorada para Libertadores y azul para Champions.

## Simulación

- Cruce equilibrado probado en 8.000 partidos completos.
- Probabilidad de victoria del usuario: **39,66%**.
- Promedio total: **2,86 goles por partido**.
- La frecuencia observada de una oportunidad fue **32,56%**, frente a **32,80%** mostrado.
- Los equipos superiores ganan más, pero sin resultados garantizados.

## Base de jugadores

- Total: **7.000 jugadores**.
- Se conservaron **6.970 jugadores** de v4.6 sin modificar su valoración ni sus posiciones.
- Se sustituyeron **30 perfiles de relevancia mínima o nombres ambiguos** por 30 históricos de alta probabilidad de selección.
- Rango de valoraciones: **71–98**.
- Media general: **77,18**.
- Jugadores con 82+: **1.688**.
- Jugadores con 90+: **174**.
- Jugadores con más de una posición: **277**.

## Condiciones

- Las 10 formaciones generan exactamente **1 dorada, 3 plateadas y 12 comunes**.
- La dorada fallada se pierde y no reaparece.
- Comunes directas: **100%**.
- Plateadas directas: **88%**.
- 30 de 30 drafts de prueba terminaron sin repetir condiciones.
- Se añadieron condiciones de clubes y de nacionalidad + liga.
- Las últimas 40 condiciones quedan registradas localmente para reducir repeticiones entre partidas.

## Escudos

- 120 clubes y 32 rivales históricos enlazados.
- Correcciones explícitas para Vélez, Corinthians, César Vallejo y Liverpool.
- La caché se renovó para no conservar imágenes anteriores incorrectas.

## Pruebas

- Validación estructural de 7.000 jugadores: aprobada.
- Auditoría de posiciones y valoraciones: aprobada.
- Validación de condiciones y regla dorada: aprobada.
- Auditoría de escudos: aprobada.
- Suite funcional: **442 comprobaciones aprobadas**.
- Compilación TypeScript de motor, datos y componentes con tipos locales de comprobación: aprobada.

El empaquetado completo de Vite no pudo ejecutarse en este entorno porque el registro interno no dispone de `@types/react`. El código TypeScript sí fue compilado y las pruebas del motor fueron ejecutadas.
