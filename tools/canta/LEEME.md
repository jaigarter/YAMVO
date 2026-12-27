# Voces que cantan

Hace la voz de una canción con [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5) (MIT). Se ejecuta fuera de la página, en un ordenador con unos 16 GB de memoria; cada toma de 20 segundos tarda alrededor de un minuto sin tarjeta gráfica.

Carpeta de trabajo (`YAMVO_VOZ`, o la carpeta donde estés):

- `base/` y `xl/`: los modelos `Runware/acestep-v15-base-diffusers` y, del otro, solo `vae`, `text_encoder`, `tokenizer`, `audio_tokenizer` y `audio_token_detokenizer` de `ACE-Music/acestep-v15-xl-turbo-diffusers`.
- `base/N.json` y `base/N.flac`: la canción sin voz, con su plan de partes (`Y.letra.monta` sin `voz`).
- `guias/N-voz.flac` y `guias/N.json`: una voz guía con la letra en su sitio. Vale cualquiera, también una grabada con el móvil.
- `clap/` (laion/clap-htsat-unfused) y `asr/` (Whisper para sherpa-onnx): para medir las tomas.

Pasos:

1. `guia.py` corta la guía de la cantante; `guiar.py` hace la del rapero y le dibuja la entonación: el doble de subidas y bajadas y los acentos marcados.
2. `gen.py trabajos.json base` canta cada trabajo. Los trabajos llevan la guía en `src`, `t: "cover"`, `c: 1`, la letra y una descripción de la voz. Con la misma semilla sale siempre la misma persona.
3. `ficha.py trabajos.json carpeta` mide cada toma: letra entendida, entonación, notas en la escala y a qué suena.
4. `junta.py` monta las tomas elegidas, con sus dobles.
5. `tools/voces_yamvo.py` las mete en el banco.

Lo aprendido: darle una muestra de voz lo ancla en una sola nota, así que no se le da. Un rapero de verdad se mueve unos ocho semitonos en cada par de segundos; sin la entonación dibujada, el modelo se queda en cuatro.
