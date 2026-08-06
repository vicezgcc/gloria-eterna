# Validación de condición dorada — v4.4.3

## Regla comprobada

- La partida asigna una sola plaza dorada.
- Al acertarla, se aplica +3 a la valoración del jugador.
- Al fallar por posición o por condición, no se pierde vida.
- El estado `goldLost` queda activado y evita que esa plaza vuelva a generar una condición dorada.
- La plaza cambia inmediatamente a una condición común.
- Jugador inexistente, nombre ambiguo y jugador repetido no cuentan como fallo y no consumen la oportunidad dorada.
- Las tres condiciones plateadas siguen siendo independientes de esta regla.

## Resultado

Regla dorada verificada por inspección del flujo de selección, fallo, cambio de plaza y reingreso a la plaza original.
