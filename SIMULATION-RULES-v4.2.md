# Simulación de torneo v4.2

## Cuadro

- Octavos, cuartos y semifinales: ida y vuelta.
- Final: partido único en sede neutral.
- Rivales históricos con temporada, valoración, ataque, medio, defensa y formación.
- La dificultad aumenta por ronda.

## Motor probabilístico

La media influye, pero no decide automáticamente. El motor calcula goles naturales mediante un modelo de goles esperados y muestreo de Poisson. Considera:

- media y composición del once;
- fuerza ofensiva, media y defensiva del rival;
- formación;
- localía;
- instancia;
- cansancio de la vuelta;
- lesiones, expulsiones y suplentes disponibles.

La auditoría de 20.000 partidos por escenario mostró que un equipo 10 puntos superior todavía pierde alrededor del 11% de los partidos naturales. No existe un ganador predeterminado.

## Interacción

- Cuatro oportunidades por partido.
- Nunca hay más oportunidades en contra que a favor.
- Portería dividida en nueve zonas.
- Cooling break al minuto 60 con hasta tres cambios.
- Los suplentes son generales y no exigen posición.
- En prórroga hay exactamente una oportunidad a favor y una en contra.
- Si persiste el empate, la tanda se resuelve con tres en raya; empatarlo cuenta como derrota.

## Vidas y banco

- 3 vidas y 5 suplentes al comenzar.
- Cada vida perdida elimina una plaza de suplente.
- Con 2 vidas quedan 4 suplentes.
- Con 1 vida quedan 3 suplentes.
- Con 0 vidas termina la partida antes del torneo.
