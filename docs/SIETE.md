# Los siete: qué usaban, cómo lo hacían y qué se copia aquí

Dos clases de dato, y no se mezclan: **[leído]** viene de una entrevista o un artículo, con su enlace; **[medido]** sale de analizar los avances oficiales de 30 segundos (122 temas de los siete). Los avances solo se miden: ni se guardan en el repositorio, ni suenan en la app, ni se samplean.

## Qué fallaba
1. El juez anterior premiaba nuestras canciones por parecerse a nuestras canciones. Ahora se compara con los discos de ellos, todo al mismo volumen (`j7.py`): entre ellos se parecen 0,78–0,84. La tanda anterior sacaba 0,60–0,75 en hip hop y 0,72–0,85 en house; la de ahora, 0,74–0,87 y 0,80–0,89.
2. Se sampleaban discos inventados por una máquina. Ellos sampleaban discos tocados por personas, y ahí está casi todo el sonido.
3. La mezcla estaba del revés: demasiada batería y subgrave, pocos medios.
4. Encima se tapaba el disco con un filtro. Prueba con el mismo disco: entero 0,79–0,84; con batería programada encima y filtro cerrado 0,65; sin su batería 0,42.

## A Tribe Called Quest (Q-Tip, Ali Shaheed Muhammad; mezcla Bob Power)
- **[leído]** Batería en la SP-1200 y bucles en el Akai S950; en *Midnight Marauders* entra la MPC. [Gearnews](https://www.gearnews.com/barons-of-boom-bap-how-to-sound-like-a-tribe-called-quest), [Reverb](https://reverb.com/news/when-hip-hop-went-hi-fi), [Wikipedia](https://en.wikipedia.org/wiki/Midnight_Marauders)
- **[leído]** Bob Power pasaba las capas a cinta sincronizada, limpiaba un sample hasta dejar solo la flauta, y doblaba la batería del disco con golpes más duros por detrás. [Red Bull Music Academy](https://daily.redbullmusicacademy.com/2014/07/bob-power-interview/)
- **[medido]** «Electric Relaxation»: 98,2. Bombo `9..7..9...9.....`, caja en 2 y 4, platos en corcheas. Mediana de tempo 95,8.
- **Aquí:** manda el batería del disco; nuestro bombo y nuestra caja van 5–7 dB por debajo, solo para dar cuerpo.

## Pete Rock
- **[leído]** SP-1200, S950 y MPC3000, con decenas de miles de discos. Pone el disco a 45 y lo frena después; ecualiza antes de samplear; usa los canales 1 y 2 de la SP como filtro; toca líneas de bajo propias en la SP. [Entrevista de 2001](https://www.mpc-forums.com/viewtopic.php?p=135152), [entrevista de 2009](http://theboombapaddicts.blogspot.com/2009/11/dope-pete-rock-interview.html), [Dubmatix](https://bassculture.substack.com/p/pete-rock-explains-how-he-makes-beats)
- **[medido]** Mediana de tempo 90,4.
- **Aquí:** `sp12()` acelera el golpe 5,3 semitonos, lo pasa a 26 kHz y 12 bits saltando muestras, y lo frena. `s950()` es el filtro de 36 dB por octava.

## Nas (Premier, Pete Rock, Large Professor, Q-Tip, L.E.S.)
- **[leído]** «N.Y. State of Mind»: DJ Premier la montó desde cero con Nas delante; el piano es de Joe Chambers y hay un trozo de Donald Byrd. [Wikipedia](https://en.wikipedia.org/wiki/N.Y._State_of_Mind), [Music Week](https://www.musicweek.com/public_html/index.php/interviews/read/50-years-of-hip-hop-dj-premier-on-jay-z-nas-notorious-b-i-g-more/088367)
- **[medido]** «The World Is Yours»: 87,3 con balanceo de 63. Caja en 2 y 4 llena de golpes flojos. Batería −3 dB, bajo −8,7, música −12,3, voz −6.

## The Pharcyde (J-Swift, J Dilla)
- **[leído]** J-Swift tocaba piano, bajo y Rhodes encima de los samples. [Wikipedia](https://en.wikipedia.org/wiki/Bizarre_Ride_II_the_Pharcyde), [SPIN](https://www.spin.com/?p=472496). «Runnin'» es de J Dilla, sobre guitarra y saxo de Getz y Bonfá. [MusicRadar](https://www.musicradar.com/news/pioneers-j-dilla), [Splice](https://splice.com/blog/around-the-world-jay-dee-part-1/)
- **[medido]** «Runnin'»: 94. Batería −0,6 dB, música −10,5, bajo −14,5; caja con síncopas. El bombo no repite dibujo entre un compás y el siguiente.

## Chris Stussy
- **[leído]** FL Studio y nada fuera del ordenador. 909, 808 y 707 emuladas, Omnisphere, Juno-106; filtro, LFO y resonancia moviéndose en los bucles; chorus. Empieza por un bombo limpio. [Sample Market](https://samplemarket.co.uk/blog/artist-interview-chris-stussy), [feeder.ro](https://www.feeder.ro/2019/07/31/interview-with-chris-stussy/)
- **[medido]** Mediana de tempo 122,5. Un tema desmontado (130): bombo a negras con golpes flojos pegados, platos en 1, 5, 7, 9, 13 y 15, y el bajo siempre a contratiempo (casillas 3, 5, 6, 8, 11 y 15), cinco notas por compás. La batería lo es casi todo: −0,4 dB, bajo −12,7.

## Grant Nelson y Klaus Veen
- **[leído]** De Grant Nelson solo se encontró carrera e influencias. [Wikipedia](https://en.wikipedia.org/wiki/Grant_Nelson_(DJ)). De Klaus Veen, nada fiable sobre máquinas. **No se sabe, y no se inventa.**
- **[leído]** Del house de esa familia sí: Organ 2 y Piano 16 del Korg M1. [MusicRadar](https://www.musicradar.com/news/how-to-create-classic-house-sounds-with-the-korg-m1-and-when-to-use-them)
- **[medido]** Medianas de tempo: Nelson 125,5, Veen 127,4.

## Los discos que se samplean ahora
- **Cosmic Analog Ensemble**, *Deltas of Matacumbo* (Charif Megarbane, toca y graba todo él). CC BY 4.0. Se parece a los siete 0,82–0,84.
- **Revolution Void** (Jonah Dempcy con músicos de jazz). CC BY 3.0. Para el house.
- Los dos se citan en la app con enlace, licencia y qué se ha cambiado.

## Reglas
1. Un disco por canción. Se gira entero a otra velocidad en semitonos justos: no puede desafinarse consigo mismo.
2. El bajo es el del músico.
3. Manda su batería; la nuestra dobla.
4. Los filtros son para entrar y salir, no para toda la canción.
5. El parecido es una medida, no un gusto: los votos antiguos del usuario casi no siguen esta nota. Quien decide es su oído.

## Por qué sonaba desafinado
Cada nota estaba en su sitio; lo que fallaba era el encaje. `choque.py` mide cuánto tiempo el bajo pisa una nota vecina (a un semitono) del acorde que suena encima:

| | bajo contra acordes |
|---|---|
| Nas, Pharcyde, Tribe (tres temas) | 0–4 % |
| Nuestra tanda anterior (cinco temas) | 4–16 % |

Regla 6: se mide en todas y se mira compás a compás (`croma.py`) qué notas suenan antes de juntar dos trozos. Un bajo que resbala de paso puede subir la cifra sin sonar mal; una nota larga, no.

## Por qué sonaba a destiempo
Cada disco traía el uno corrido entre 3 y 36 ms, y un batería humano mueve cada golpe. Ahora:
- la rejilla se corrige sola hasta que el dos y el cuatro del batería caen en su sitio (`Vinilo._fase`);
- en hip hop, cada golpe nuestro se pone encima del golpe real de ESE compás (`Mesa.t`), no en una rejilla;
- en house el bombo va recto. Si el batería del disco se adelanta mucho en la caja (30 ms en «Telluric Undercurrent»), se usa la batería de otro disco.

## Notas de la tanda
| canción | parecido | bajo contra acordes |
|---|---|---|
| Doble seis | 0,87 | 8 % (bajo cromático, notas de paso) |
| Última estación | 0,89 | 0 % |
| Bajar andando | 0,74 | 3 % |
| Taxi libre | 0,87 | 6 % |
| Onda media | 0,79 | 12 % (resbala de paso) |
| Farmacia de guardia | 0,80 | 0 % |
| Ceniza | 0,77 | 3 % |

Descartadas: «In Matacumbo» (la melodía roza el bajo), «How Exciting» (bajo a saltos de tritono) y un tramo de «Effects of Elevation».
