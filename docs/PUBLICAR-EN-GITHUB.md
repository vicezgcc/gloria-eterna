# Publicar Gloria Eterna v4.10.1

1. Descomprime el ZIP completo.
2. Abre la carpeta extraída.
3. Ejecuta `PUBLICAR-GITHUB.bat`.
4. Conserva el repositorio actual cuando aparezca:
   `https://github.com/vicezgcc/gloria-eterna.git`
5. Espera el mensaje `PUBLICACION v4.10.1 LIMPIA ENVIADA CORRECTAMENTE`.
6. Abre **Actions** en GitHub y espera el nuevo proceso.
7. En **Settings → Pages**, la fuente debe ser **GitHub Actions**.
8. Abre el juego y confirma que aparezca `v4.10.1`.

El publicador elimina del repositorio los informes y logs obsoletos que ya no están incluidos en esta carpeta. También conserva automáticamente el `package-lock.json` existente en GitHub.
