# Gloria Eterna v4.10 — valoración general revisada

Juego web gratuito de draft histórico, conocimiento futbolístico y simulación eliminatoria, construido con React, TypeScript y Vite.

## Ejecutar

Abre `INICIAR.bat`. La primera vez instala las dependencias y luego abre el servidor local.

También puedes ejecutar:

```bash
npm install
npm run validate
npm run dev
```

## Draft

- 5 minutos.
- 11 titulares.
- 5 suplentes iniciales, todos generales y sin posición obligatoria.
- Cada fallo común elimina una vida y una plaza de suplente.
- Con 2 vidas quedan 4 suplentes; con 1 vida quedan 3.
- Un jugador inexistente no pierde vida ni cuenta como intento.
- No se puede repetir un futbolista.
- Modo normal: posición histórica registrada.
- Modo híbrido: posiciones de la misma familia táctica.

## Rarezas

- Cada partida contiene 1 condición de oro y 3 de plata.
- Oro: 1-5 respuestas y +3 de media al acertar. Si se falla, no quita vida, se pierde definitivamente y la plaza continúa como común.
- Plata: 6-10 respuestas, fallo protegido y +1 de media al acertar.
- Común: 11+ respuestas, sin bonificación y fallo con pérdida de vida.
- La media final nunca supera 99.

## Valoraciones

La escala es 70-99. Para futbolistas activos representa su nivel general reciente; para retirados, su pico y jerarquía histórica. Los títulos colectivos son un ajuste secundario y ya no elevan automáticamente la media. Se recalcularon los 7.000 perfiles: 6.449 medias cambiaron, 596 jugadores quedaron con 82+ y 185 con 90+. Jude Bellingham queda en 88 y Nicolás Otamendi en 83. Consulta `RATING-AUDIT-v4.10.json` y `RATING-AUDIT-FINAL.json`.

## Torneo y simulación

Completar el draft clasifica al torneo:

- octavos, cuartos y semifinales a ida y vuelta;
- final a partido único y sede neutral;
- rivales históricos y dificultad progresiva;
- simulación natural probabilística;
- cuatro oportunidades interactivas por partido, con probabilidad visible de éxito/error y mensaje de gol, falla o atajada;
- portería de nueve zonas;
- cooling break y hasta tres cambios;
- lesiones, tarjetas, expulsiones y VAR;
- prórroga y tanda de penales mediante tres en raya.

La media influye, pero no garantiza la victoria. Consulta `SIMULATION-RULES-v4.3.md` y `SIMULATION-AUDIT.json`.

## Validación

```bash
npm run validate
```

Comprueba estructura, posiciones, fuentes y distribución de valoraciones.

## Publicar

```bash
npm run build
```

La carpeta `dist` puede publicarse gratuitamente en GitHub Pages.

## v4.4.4

Los escudos con corrección manual usan primero el archivo exacto aprobado; el resto se resuelve desde el logotipo P154 de Wikidata y después desde Wikipedia. Al cambiar de club o rival, la imagen se reinicia para impedir que quede el escudo anterior. Si todas las fuentes remotas fallan, aparece un distintivo con las iniciales en lugar de un espacio vacío.

`VALIDAR.bat` revisa la base, las posiciones, las valoraciones, la generación funcional de condiciones, la regla dorada y los identificadores de imágenes.
## v4.5.0

- Condiciones comunes directas y plateadas mayormente directas.
- Exactamente 1 dorada y 3 plateadas por partida.
- La dorada fallada se pierde y no reaparece.
- Probabilidad estimada de éxito/error antes de elegir una zona.
- Probabilidad exacta aplicada después de la jugada.
- Escudos corregidos para Vélez Sarsfield, Corinthians y César Vallejo.
- Caché de imágenes renovada para no conservar escudos incorrectos.
- Valoraciones preservadas y verificadas mediante firma SHA-256.
- Pruebas finales de datos, condiciones, draft, simulación, probabilidades y logos.

Consulta `FINAL-VERIFICATION-REPORT-v4.5.md`, `RATING-AUDIT-FINAL.json` y `ACCESSIBLE-CONDITIONS-REPORT-v4.5.json`.




## v4.10.0 — valoración general revisada

- Nueva fórmula que prioriza nivel individual y jerarquía futbolística sobre títulos colectivos.
- 6.449 de 7.000 medias fueron recalibradas.
- Jude Bellingham: 82 → 88.
- Nicolás Otamendi: 92 → 83.
- Se corrigieron figuras actuales infravaloradas como Saka, Palmer, Raphinha, Wirtz, Musiala, Pedri y Kvaratskhelia.
- Se redujeron casos sobrevalorados por palmarés, como Danilo, Pavard, Giroud y otros ganadores de títulos con rol secundario.
- Duplicados probables comparten la misma media para evitar contradicciones.
- La regeneración es reproducible mediante `rating-baseline-v4.9.1.json`, `rating-anchors.json` y `npm run balance:ratings`.

## v4.8.0 — bloqueo de condición, goleadores y revisión de jugadores

- La posición activa queda bloqueada hasta responder la condición; volver a pulsarla o elegir otra no genera un reto nuevo.
- La simulación muestra goleadores del equipo del usuario y goleadores históricos de cada rival.
- Se añadieron Xavi Simons, Benjamin Šeško, Pau Cubarsí, Nico Williams, Kenan Yıldız, Leny Yoro, Estêvão, Jhon Durán y Sepp Maier.
- Se sustituyeron nueve perfiles de muy baja probabilidad de selección manteniendo exactamente 7.000 jugadores.
- Se revalidaron posiciones, valoraciones, condiciones, regla dorada, escudos y simulación.

Consulta `FINAL-QA-REPORT-v4.8.md` y `FINAL-VERIFICATION-REPORT-v4.8.md`.

## v4.7.0 — campeón, variedad y simulación realista

- Pantalla final de campeón rediseñada con el once titular a la izquierda.
- Interfaz completa más compacta y centrada.
- Cronómetro visible durante la simulación del partido.
- Marcadores ajustados a un promedio cercano a 2,9 goles por partido.
- Catálogo de condiciones ampliado con clubes y combinaciones de nacionalidad + liga.
- Historial local de 40 condiciones recientes para reducir repeticiones entre partidas.
- Se mantienen exactamente 1 dorada y 3 plateadas; una dorada fallada se pierde y no reaparece.
- 30 perfiles de relevancia mínima sustituidos por 30 históricos de alta probabilidad de selección.
- Escudo de Liverpool fijado con fuentes manuales y caché renovada.

Consulta `FINAL-QA-REPORT-v4.7.md` y `FINAL-VERIFICATION-REPORT-v4.7.md`.

## v4.6.0 — ajuste final

- Probabilidad de victoria aumentada aproximadamente 10 puntos porcentuales en cruces equilibrados.
- 58 perfiles de relevancia mínima sustituidos por 58 jugadores de alta probabilidad de selección.
- 200 mediocampistas conservados reciben una posición central secundaria de alta confianza.
- Libertadores activa una paleta dorada.
- Champions League activa una paleta azul.
- Se mantienen 7.000 jugadores, 1 dorada, 3 plateadas, vidas, suplentes, simulación y escudos.

Consulta `FINAL-QA-REPORT-v4.6.md`, `FINAL-VERIFICATION-REPORT-v4.6.md`, `PLAYER-SELECTION-REBALANCE-v4.6.json` y `WIN-PROBABILITY-AUDIT-v4.6.json`.
