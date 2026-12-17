# Recursos sonoros

Los WAV de la raíz de esta carpeta son recursos sintéticos originales. La subcarpeta `windows/` contiene 17 archivos reales de Microsoft copiados de la instalación local de Windows; consulta su `LEEME.md` y `sources.json`. Melodía informática utiliza estos sonidos reales.

- `motif-a.wav`, `motif-b.wav`, `motif-c.wav`: secuencias musicales originales de referencia para el juego de memoria sonora. No representan sonidos históricos de inicio de sistemas operativos.
- `bios.wav`, `modem.wav`, `fan.wav`, `floppy.wav`: recreaciones didácticas orientativas, no grabaciones de equipos reales.

Formato de los recursos sintéticos de la raíz: PCM mono de 16 bits, 22 050 Hz. Los recursos reales de Windows conservan sus formatos originales. La biblioteca usa controles nativos; el desafío usa un reproductor accesible con volumen y repetición.

Los nueve archivos `code-*.wav` combinan las referencias A, B y C en secuencias de dos o tres patrones, para los niveles Difícil y Profesional. Se generaron a partir de los mismos recursos originales.
