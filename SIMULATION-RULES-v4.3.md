# Simulación v4.3

Cada oportunidad interactiva se resuelve en dos pasos:

1. El usuario elige una zona.
2. El juego muestra claramente uno de estos resultados antes de continuar:
   - ¡GOL!
   - GOL DEL RIVAL
   - ¡ATAJADA!
   - ¡FALLÓ!

El resultado se añade también al minuto a minuto y modifica el marcador antes de la siguiente jugada.

Los escudos rivales se buscan por el título exacto del club mediante la API PageImages de Wikipedia. Si la imagen no carga, aparece un escudo de respaldo con las iniciales del rival, no un símbolo genérico.
