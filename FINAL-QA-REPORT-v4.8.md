# Gloria Eterna v4.8 — revisión final

## Estado

**APROBADO**

## Correcciones de jugabilidad

- La posición seleccionada y su condición quedan bloqueadas hasta que se envía una respuesta.
- Volver a pulsar la misma posición no genera otra condición.
- Intentar abrir otra plaza mantiene el reto actual y devuelve el foco al buscador.
- El comodín **Cambiar** continúa siendo la única forma voluntaria de reemplazar una condición pendiente.
- Las reglas de rareza se mantienen: exactamente **1 dorada**, **3 plateadas** y **12 comunes** por partida.
- Una dorada fallada se pierde definitivamente y no reaparece.

## Goleadores en la simulación

- Los goles naturales del usuario muestran el futbolista de la plantilla que marcó.
- Las oportunidades interactivas muestran el goleador y registran su ID para la tabla de máximos anotadores.
- Los **32 rivales históricos** tienen una lista de goleadores correspondiente a su temporada.
- El marcador, cronómetro, probabilidades y minuto a minuto se conservan.

## Revisión de jugadores

- Total final: **7000 jugadores** y **7000 IDs únicos**.
- Añadidos: Xavi Simons, Benjamin Šeško, Pau Cubarsí, Nico Williams, Kenan Yıldız, Leny Yoro, Estêvão, Jhon Durán, Sepp Maier.
- Sustituidos por baja probabilidad de selección: Jérémy Sorbon, Grégory Tafforeau, Jonathan Brison, Cédric Lécluse, Rudy Mater, Pantxi Sirieix, Grégory Leca, Arnaud Le Lan, Guillaume Lacour.
- Perfiles revisados manualmente: **254**.
- Perfiles con ID de Transfermarkt: **6874**.
- Jugadores con más de una posición: **281**.

## Valoraciones

- Rango: **71–98**.
- Promedio: **77.2**.
- Jugadores con 82+: **1697**.
- Jugadores con 90+: **175**.
- Firma final: `52e058d38b9ceb80476161341c5d1c42912619e002d4cf4d387ae664585673d9`.

## Validación

- Suite funcional: **458 comprobaciones aprobadas**.
- Posiciones individuales verificadas: **7327**.
- Formaciones con 1 dorada y 3 plateadas: **10/10**.
- Draft completo automatizado: **aprobado**.
- Condiciones comunes directas: **100%**.
- Plateadas directas: **94%**.
- Drafts sin condiciones repetidas: **30/30**.
- Probabilidad de victoria en cruce equilibrado: **38.99%**.
- Promedio de goles por partido: **2.85**.
- TypeScript de motor, datos y componentes: **aprobado**.
- Errores finales: **ninguno**.

La validación estructural y automatizada no equivale a una auditoría biográfica manual de los 7.000 futbolistas. Los nueve perfiles añadidos sí fueron revisados individualmente para esta versión.
