/* El sintetizador. Todo lo que tiene notas pasa por aquí si quieres: los sonidos hechos desde cero («y:»)
   y también los instrumentos grabados, a los que se les pone encima el mismo filtro, la misma envolvente y el mismo movimiento.
   Los golpes tienen lo suyo: tono, pegada, cola, clic y suciedad. */
(() => {
  const DEF = { w: 'saw', gro: 0, w2: '', st2: 12, m2: 0, sub: 0, fm: 0, fr: 1, fd: 0.2, fs: 0.12, air: 0, ft: 'lp', cut: 0.6, res: 0.1, env: 0, ed: 0.15, ea: 0, a: 0.004, d: 0.3, s: 0.7, r: 0.05, lr: 0.6, la: 0, lo: 'f', drv: 0, gl: 0, pe: 0, pd: 0.04, g: 1 };
  const LIMPIO = { ...DEF, cut: 1, res: 0, env: 0, ed: 0.15, a: 0, d: 0.5, s: 1, r: 0.1 }; // un instrumento grabado, sin tocar
  const NAMES = new Set(['w', 'w2', 'ft', 'lo']);
  const lee = s => Object.fromEntries((s || '').split(' ').filter(Boolean).map(x => { const [k, v] = x.split('='); return [k, NAMES.has(k) ? v : +v]; }));

  // id | nombre | cómo suena | parámetros. Bajos, acordes y melodías, por carpetas
  const TXT = {
    'bass:Sinte': `
warpgordo|Warp de garaje|abre y cierra en cada nota: garaje del 97|w=saw gro=.35 sub=.7 cut=.3 res=.42 env=.42 ea=.05 ed=.12 d=.3 s=.8 r=.03 drv=.25
warplento|Warp perezoso|se abre tarde y se queda|w=saw gro=.5 sub=.75 cut=.27 res=.35 env=.45 ea=.14 ed=.25 s=.9 r=.05 drv=.2
organoclub|Órgano de sótano|percusión arriba, cuerpo abajo|w=org sub=.35 cut=.62 env=.3 ed=.04 d=.16 s=.35 r=.03 drv=.15
organohondo|Órgano hondo|redondo, para dejar sitio|w=org sub=.6 cut=.42 env=.25 ed=.03 d=.3 s=.6 r=.03
donkito|Donk|madera y muelle: norte de Inglaterra|w=sin fm=.62 fr=2 fd=.045 sub=.45 cut=.8 d=.16 s=.4 r=.03 drv=.2
donkhueco|Donk hueco|tubo de plástico|w=sin fm=.5 fr=3 fd=.03 sub=.6 cut=.7 d=.12 s=.25 r=.03 drv=.1
acidoreal|Ácido|la caja plateada, con el codo chirriando|w=saw cut=.3 res=.72 env=.55 ed=.09 d=.35 s=.7 r=.02 drv=.45 gl=.03
acidocuadro|Ácido cuadrado|más hueco, más hipnótico|w=sqr cut=.28 res=.74 env=.5 ed=.12 d=.35 s=.7 r=.02 drv=.4 gl=.03
acidoloco|Ácido rabioso|distorsión a tope, no pide perdón|w=saw cut=.34 res=.8 env=.62 ed=.07 s=.75 r=.02 drv=.85 gl=.02
subpuro|Sub puro|solo grave, limpio|w=sin sub=.2 cut=.5 a=.006 d=.6 s=.9 r=.04
subcalido|Sub con dientes|se oye hasta en el móvil|w=tri sub=.6 cut=.42 a=.005 s=.9 r=.04 drv=.5
reese|Reese|dos sierras peleándose: jungle y dos pasos|w=saw gro=.75 sub=.6 cut=.36 res=.12 s=1 r=.05 drv=.35
reesemov|Reese que respira|el filtro va y viene cada compás|w=saw gro=.85 sub=.6 cut=.33 res=.25 lr=.1 la=.4 s=1 r=.06 drv=.35
wobble|Wobble|corcheas de filtro, dubstep de barrio|w=sqr gro=.4 sub=.7 cut=.3 res=.4 lr=.6 la=.75 s=1 r=.03 drv=.4
wobblelento|Wobble a tresillos|cojea, y por eso funciona|w=saw gro=.35 sub=.7 cut=.3 res=.42 lr=.48 la=.7 s=1 r=.03 drv=.35
mooglento|Transistores|gordo y cálido, tres osciladores|w=saw w2=sqr st2=0 m2=.6 gro=.3 sub=.4 cut=.36 res=.22 env=.35 ed=.14 d=.4 s=.6 r=.05 drv=.3
moogseco|Transistores, seco|el mismo, cortado a cuchillo|w=saw w2=sqr st2=0 m2=.5 gro=.2 sub=.45 cut=.32 res=.25 env=.42 ed=.06 d=.12 s=.2 r=.03 drv=.25
italo|Ítalo saltarín|octavas de discoteca de playa|w=saw gro=.2 cut=.38 res=.3 env=.45 ed=.07 d=.15 s=.3 r=.03 drv=.15 sub=.35
chicagojack|Jack de Chicago|seco, medio sucio|w=sqr cut=.38 res=.2 env=.4 ed=.05 d=.14 s=.35 r=.025 sub=.5 drv=.2
detroitfm|Metal de Detroit|cristal arriba, cemento abajo|w=sin fm=.4 fr=3 fd=.12 fs=.3 sub=.5 cut=.7 d=.3 s=.5 r=.04
fmslap|FM de púa|bajo eléctrico de los ochenta, de mentira|w=sin fm=.7 fr=1 fd=.07 fs=.25 sub=.35 cut=.8 d=.35 s=.45 r=.04
fmcaucho|FM de caucho|elástico, para dos pasos|w=sin fm=.55 fr=1 fd=.18 fs=.2 sub=.4 cut=.7 a=.006 d=.3 s=.6 r=.04 gl=.03
goma|Goma|entra desde arriba y rebota|w=tri sub=.5 cut=.5 pe=12 pd=.025 d=.18 s=.45 r=.03 drv=.25
techgroove|Rodillo|corto y subterráneo, no para|w=saw sub=.75 cut=.24 res=.15 env=.3 ed=.05 d=.1 s=.25 r=.03 drv=.3
retumbar|Retumbo|la cola del bombo hecha bajo|w=sin sub=.5 air=.12 cut=.3 res=.2 a=.03 s=.9 r=.12 drv=.6
hardbajo|Bajo de nave|cuadrado, saturado, para 145|w=sqr gro=.3 sub=.6 cut=.4 res=.2 env=.25 ed=.06 d=.2 s=.6 r=.025 drv=.8
ochoocho|Ocho cero ocho|largo, con golpe de tono delante|w=sin sub=.2 cut=.6 pe=14 pd=.02 d=1.6 s=.35 r=.09 drv=.35
ochoroto|Ocho cero ocho roto|saturado: se oye en cualquier altavoz|w=sin sub=.15 cut=.62 pe=16 pd=.018 d=1.4 s=.4 r=.08 drv=.9
deslizado|Drill que resbala|liga las notas solo|w=sin sub=.2 cut=.6 pe=10 pd=.02 d=1.4 s=.5 r=.07 drv=.55 gl=.07
contraaire|Contrabajo de aire|madera falsa, con soplo|w=tri fm=.12 fr=2 fd=.05 air=.08 cut=.4 env=.3 ed=.05 d=.4 s=.4 r=.05
dubredondo|Dub|muy abajo, muy lento|w=sin w2=tri st2=12 m2=.18 cut=.34 a=.012 d=.6 s=.85 r=.06 drv=.2
funkvocal|Bajo que habla|formantes de garganta|w=voz gro=.2 sub=.5 cut=.4 res=.45 env=.4 ed=.12 s=.6 r=.03 drv=.3
paloma|Pulso fino|estrecho, nasal, de máquina barata|w=pul sub=.6 cut=.48 env=.3 ed=.06 d=.15 s=.4 r=.03
electro|Electro|cuadrada con mordisco, 1983|w=sqr w2=saw st2=0 m2=.5 sub=.4 cut=.36 res=.35 env=.4 ed=.1 d=.25 s=.5 r=.03 drv=.2
hipersaw|Muro grave|siete capas de mala leche|w=saw w2=saw st2=7 m2=.4 gro=.9 sub=.7 cut=.42 res=.12 s=1 r=.04 drv=.55
burbuja|Burbuja|resonancia que salta|w=sin fm=.2 fr=2 fd=.03 sub=.5 cut=.34 res=.65 env=.5 ed=.04 d=.12 s=.3 r=.03`,
    'chords:Sinte, golpes': `
stabdeep|Stab de madrugada|menor, tapado, con cola|w=saw gro=.4 cut=.46 res=.18 env=.35 ed=.1 d=.2 s=.25 r=.09
stabdub|Stab dub|para tirarle eco|w=saw w2=sqr st2=0 m2=.4 gro=.3 cut=.42 res=.35 env=.32 ed=.09 d=.16 s=.1 r=.1
stabrave|Stab de rave|todo hacia delante|w=saw w2=saw st2=12 m2=.6 gro=.6 cut=.8 env=.2 ed=.1 d=.2 s=.45 r=.05 drv=.35
stabdetroit|Stab de Detroit|frío, bronce|w=saw w2=pul st2=7 m2=.35 gro=.45 cut=.55 res=.15 env=.3 ed=.14 d=.3 s=.3 r=.12
organogar|Órgano de garaje|clac y fuera|w=org gro=.2 fm=.18 fr=3 fd=.02 cut=.75 d=.22 s=.5 r=.03
organoespeed|Órgano con prisa|brillante, para 135|w=org w2=org st2=12 m2=.45 gro=.25 cut=.85 d=.14 s=.35 r=.03 drv=.15
pianohaus|Piano de goma|pianazo de plástico, del bueno|w=saw w2=sqr st2=12 m2=.25 gro=.25 fm=.12 fr=2 fd=.05 cut=.6 env=.3 ed=.12 d=.5 s=.1 r=.1
clavito|Clavinete falso|cuerda pellizcada|w=pul cut=.6 res=.2 env=.35 ed=.06 d=.22 s=.15 r=.03 drv=.2
vocalgolpe|Golpe de garganta|dice «ah» en acorde|w=voz gro=.4 cut=.6 res=.3 env=.25 ed=.12 d=.22 s=.3 r=.06
cristalgolpe|Golpe de cristal|FM corta|w=sin fm=.45 fr=3 fd=.09 gro=.3 cut=.85 d=.25 s=.12 r=.12
maderagolpe|Madera en acorde|marimba gorda|w=sin fm=.28 fr=4 fd=.03 cut=.75 d=.16 s=.05 r=.09 gro=.15
filtrofrances|Filtro francés|barrido que muerde en cada golpe|w=saw gro=.5 cut=.4 res=.4 env=.5 ed=.16 d=.4 s=.6 r=.05 drv=.25
cortado|Cortado a dieciseisavos|un acorde largo hecho pedazos|w=saw gro=.55 cut=.62 lo=v lr=.95 la=1 s=1 r=.06
bombeo|Bombeo de corcheas|respira solo, sin bombo|w=saw gro=.6 cut=.58 lo=v lr=.42 la=.8 s=1 r=.08
hardgolpe|Golpe de nave|sucio y corto|w=saw w2=sqr st2=0 m2=.5 gro=.5 cut=.6 res=.25 env=.35 ed=.07 d=.13 s=.2 r=.04 drv=.75`,
    'chords:Sinte, teclas': `
epcalido|Eléctrico cálido|campana suave, cuerpo de sobra|w=sin fm=.2 fr=1 fd=.35 fs=.3 gro=.22 cut=.75 d=.9 s=.3 r=.14
epcristal|Eléctrico de cristal|FM de los ochenta: balada y dos pasos|w=sin w2=sin st2=12 m2=.2 fm=.24 fr=7 fd=.12 fs=.05 gro=.25 cut=.9 d=1 s=.25 r=.18
epsucio|Eléctrico quemado|válvulas pidiendo auxilio|w=sin fm=.32 fr=1 fd=.25 fs=.35 gro=.15 cut=.62 d=.7 s=.35 r=.1 drv=.6
eptremolo|Eléctrico con trémolo|se mueve de lado a lado|w=sin fm=.2 fr=1 fd=.3 fs=.3 gro=.5 cut=.72 d=1 s=.4 r=.14 lo=v lr=.62 la=.4
fieltrosin|Fieltro sintético|martillos blandos|w=tri fm=.08 fr=2 fd=.04 air=.05 cut=.42 env=.25 ed=.1 d=.7 s=.12 r=.14
cajamusica|Caja de música|frágil|w=sin fm=.18 fr=5 fd=.06 cut=.9 d=.5 s=.02 r=.2 gro=.12
organoiglesia|Órgano de parroquia|góspel en pequeñito|w=org w2=org st2=12 m2=.35 gro=.35 cut=.7 a=.01 s=1 r=.06 lo=t lr=.7 la=.12
armonio|Armonio|fuelle, un poco desafinado|w=pul w2=voz st2=0 m2=.5 gro=.3 air=.05 cut=.52 a=.05 s=1 r=.1
tecla8|Consola de ocho bits|cuadrada sin complejos|w=sqr cut=.95 d=.25 s=.5 r=.02
teclatoy|Teclado de juguete|pilas gastadas|w=pul gro=.12 cut=.6 d=.4 s=.4 r=.05 lo=t lr=.4 la=.25`,
    'chords:Sinte, colchones': `
niebladentro|Niebla|entra sin que te enteres|w=saw gro=.8 cut=.42 res=.08 env=.15 ea=.6 ed=1 a=.35 s=1 r=.4
amanecer|Amanecer|se abre durante todo el acorde|w=saw w2=saw st2=12 m2=.3 gro=.75 cut=.4 env=.4 ea=1.4 ed=2 a=.25 s=1 r=.4
cuerdasvhs|Cuerdas de VHS|cinta estirada|w=saw gro=.6 cut=.5 a=.12 s=1 r=.25 lo=t lr=.15 la=.3
cuerdasoctava|Cuerdas de discoteca|agudas, de Filadelfia|w=saw w2=saw st2=12 m2=.7 gro=.65 cut=.72 a=.06 s=.95 r=.16
corohumo|Coro de humo|bocas cerradas|w=voz gro=.7 cut=.5 air=.06 a=.2 s=1 r=.35 lo=t lr=.6 la=.1
coroabierto|Coro abierto|aaah, con sala|w=voz w2=voz st2=12 m2=.35 gro=.7 cut=.68 a=.14 s=1 r=.3 lo=t lr=.6 la=.12
hielo|Hielo|FM lenta, quieta|w=sin w2=sin st2=19 m2=.12 fm=.16 fr=3 fd=1.2 fs=.5 gro=.6 cut=.85 a=.3 s=1 r=.5
polvoastros|Polvo de estrellas|aire y cristal|w=cri gro=.7 air=.1 cut=.75 a=.25 s=1 r=.5 lo=v lr=.48 la=.25
submarino|Submarino|todo por debajo del agua|w=saw gro=.7 cut=.32 res=.4 lr=.05 la=.45 a=.2 s=1 r=.4
marea|Marea|el filtro sube y baja cada compás|w=saw gro=.8 cut=.42 res=.25 lr=.12 la=.55 a=.12 s=1 r=.3
trance|Trance de verdad|ancho y brillante, para el drop|w=saw w2=saw st2=12 m2=.45 gro=1 cut=.85 a=.02 s=.95 r=.2
esperanza|Esperanza|para mirar por la ventana|w=tri w2=saw st2=12 m2=.22 gro=.7 cut=.55 env=.18 ea=.8 ed=1 a=.22 s=1 r=.45
colchonorgano|Órgano infinito|una nota puesta con cinta adhesiva|w=org gro=.6 cut=.55 a=.1 s=1 r=.25 lo=v lr=.3 la=.2
oscuro|Oscuro|tercera menor y poca luz|w=sqr gro=.6 cut=.36 res=.12 a=.25 s=1 r=.4 sub=.25
soplado|Soplado|aire con notas dentro|w=tri air=.35 gro=.5 cut=.55 res=.15 a=.18 s=1 r=.35
metalquieto|Metal quieto|campanas sin golpe|w=cri fm=.14 fr=3 fd=1 fs=.6 gro=.6 cut=.7 a=.3 s=1 r=.5
hoovercol|Aspiradora|rave holandesa, en acorde|w=pul w2=saw st2=-12 m2=.6 gro=.95 cut=.7 a=.03 s=1 r=.1 pe=-5 pd=.09 drv=.4`,
    'lead:Sinte, melodías': `
silbido|Silbido|para tararear|w=sin air=.05 cut=.8 a=.03 s=1 r=.08 gl=.04 lo=t lr=.6 la=.16
gfunk|Oeste|el silbato de la costa oeste|w=saw gro=.12 cut=.62 a=.02 s=1 r=.08 gl=.08 lo=t lr=.62 la=.2
moogsolo|Solo de transistores|gordo, ligado|w=saw w2=sqr st2=0 m2=.5 gro=.25 cut=.55 res=.25 env=.25 ed=.2 s=.9 r=.08 gl=.05 drv=.3
supersierra|Supersierra|el lead del hard, ancho como una nave|w=saw w2=saw st2=12 m2=.5 gro=1 cut=.92 s=1 r=.08 drv=.3
hooversolo|Aspiradora, sola|sube torcida: 1991|w=pul w2=saw st2=-12 m2=.7 gro=.9 cut=.75 s=1 r=.09 pe=-7 pd=.1 drv=.5
acidoagudo|Ácido agudo|chirría con cariño|w=saw cut=.42 res=.75 env=.5 ed=.1 d=.3 s=.6 r=.03 gl=.03 drv=.5
sirena|Sirena|sube y baja, para avisar|w=sqr gro=.2 cut=.7 s=1 r=.05 lo=t lr=.25 la=.8 drv=.3
bocina|Bocina|cuadrada con hambre|w=sqr w2=sqr st2=7 m2=.6 cut=.75 s=1 r=.04 drv=.5
violinfalso|Violín falso|vibra al sostener|w=saw cut=.66 a=.06 s=1 r=.1 lo=t lr=.62 la=.18 gro=.2
flautin|Flauta de aire|más soplo que nota|w=tri air=.22 cut=.62 a=.03 s=1 r=.08 lo=t lr=.6 la=.14
trompetasin|Trompeta de plástico|los labios son el filtro|w=saw cut=.42 env=.4 ea=.05 ed=.3 a=.02 s=.9 r=.06 res=.12
vozrobot|Garganta de robot|formantes, sin nadie dentro|w=voz gro=.3 cut=.65 res=.2 a=.015 s=1 r=.06 gl=.05
vocalina|Eco de cantante|voz lejana que no dice nada|w=voz air=.08 gro=.45 cut=.6 a=.05 s=1 r=.2 lo=t lr=.58 la=.14
pulsofino|Pulso fino|nasal, de videojuego caro|w=pul gro=.3 cut=.8 s=.8 r=.05 lo=t lr=.62 la=.1
funkbr|Flauta de baile|aguda y descarada|w=sqr air=.05 cut=.68 a=.008 d=.2 s=.7 r=.04 pe=3 pd=.03
theremin|Teremín|manos en el aire|w=sin gro=.08 cut=.8 a=.08 s=1 r=.15 gl=.14 lo=t lr=.6 la=.3
lloron|Llorón|triste, agudo y ancho|w=tri w2=saw st2=0 m2=.3 gro=.55 cut=.62 a=.04 s=1 r=.25 gl=.05 lo=t lr=.55 la=.14
nasal|Nasal|oboe de circuito|w=pul w2=voz st2=0 m2=.6 cut=.6 res=.15 a=.025 s=1 r=.06`,
    'lead:Sinte, púas': `
puadeep|Púa honda|seca, se cuela en cualquier hueco|w=saw gro=.3 cut=.45 res=.25 env=.4 ed=.06 d=.14 s=.1 r=.08
puacristal|Púa de cristal|brilla y se va|w=sin fm=.35 fr=3 fd=.05 gro=.25 cut=.95 d=.22 s=.03 r=.14
puaeco|Púa para eco|poca nota y mucha cola|w=tri w2=saw st2=12 m2=.2 cut=.55 res=.3 env=.35 ed=.05 d=.1 s=.02 r=.12 gro=.3
puaprog|Púa progresiva|a las seis de la mañana|w=saw w2=saw st2=7 m2=.25 gro=.5 cut=.5 res=.2 env=.42 ed=.12 d=.25 s=.12 r=.14
pizz|Pizzicato de tarjeta|orquesta de tarjeta de sonido|w=saw gro=.2 cut=.6 env=.3 ed=.04 d=.09 s=0 r=.07
kalimbasin|Kalimba|láminas y pulgar|w=sin fm=.22 fr=5.4 fd=.025 cut=.9 d=.28 s=0 r=.14
marimbasin|Marimba|madera hueca|w=sin fm=.2 fr=4 fd=.03 sub=.1 cut=.8 d=.2 s=0 r=.1
vibrafono|Vibráfono|con el motor encendido|w=sin fm=.1 fr=4 fd=.08 cut=.85 d=1.2 s=.1 r=.3 lo=v lr=.6 la=.45
campanalisa|Campana lisa|sin óxido|w=sin fm=.2 fr=3.5 fd=.3 fs=.05 cut=.85 d=.7 s=.05 r=.3 gro=.15
campanahonda|Campana honda|para el break|w=sin fm=.3 fr=1.4 fd=.6 fs=.1 cut=.7 d=1.1 s=.08 r=.45 gro=.2
gotas|Gotas|caen desde arriba|w=sin pe=9 pd=.02 cut=.9 d=.12 s=0 r=.12
madera|Palito|clave con nota|w=tri fm=.15 fr=7 fd=.012 cut=.75 d=.07 s=0 r=.05
arpafalsa|Arpa|cuerdas de seda|w=tri w2=cri st2=0 m2=.3 cut=.65 env=.3 ed=.1 d=.5 s=.02 r=.25 gro=.2
ochobits|Ocho bits|moneda, moneda|w=sqr cut=.95 d=.13 s=.15 r=.02
secuencia|Secuencia de Berlín|para dejarla puesta toda la noche|w=saw w2=sqr st2=-12 m2=.5 gro=.25 cut=.42 res=.35 env=.38 ed=.08 d=.16 s=.15 r=.07 drv=.2
bleep|Bleep|Sheffield, 1990: un pitido y ya|w=sin sub=.2 cut=.9 a=.002 d=.2 s=.7 r=.02
laser|Láser|dispara y calla|w=saw cut=.8 res=.3 pe=36 pd=.03 d=.16 s=0 r=.05
guitarrasin|Guitarra de laboratorio|cuerda muda|w=pul w2=saw st2=12 m2=.2 cut=.5 env=.42 ed=.05 d=.2 s=.05 r=.06 drv=.15
polvo|Polvo de hada|cristal arriba del todo|w=cri w2=sin st2=12 m2=.3 fm=.15 fr=7 fd=.05 cut=1 d=.4 s=0 r=.3 gro=.4
xilofono|Xilófono de huesos|corto y seco|w=sin fm=.3 fr=3 fd=.015 cut=.95 d=.08 s=0 r=.06`,
  };
  const PRE = {}, CARP = { bass: [], chords: [], lead: [] };
  for (const [k, x] of Object.entries(TXT)) { const [kind, n] = k.split(':'), it = x.trim().split('\n').map(l => { const [id, nm, d, p] = l.split('|'); PRE[id] = { n: nm, d, k: kind, p: { ...DEF, ...lee(p), g: Y.SINTE_G?.[id] || 0.3 } }; return ['y:' + id, nm, d]; }); CARP[kind].push({ n, items: it }); }

  // ---------- Ondas ----------
  const OND = [['saw', 'Sierra'], ['sqr', 'Cuadrada'], ['pul', 'Pulso'], ['tri', 'Triángulo'], ['sin', 'Seno'], ['org', 'Órgano'], ['cri', 'Cristal'], ['voz', 'Garganta']], NAT = { saw: 'sawtooth', sqr: 'square', tri: 'triangle', sin: 'sine' };
  const ARM = {
    pul: Array.from({ length: 40 }, (_, i) => Math.sin(Math.PI * 0.2 * (i + 1)) / (i + 1) * 1.6), org: [1, 0.75, 0.42, 0.3, 0, 0.16, 0, 0.1], cri: [1, 0, 0, 0.42, 0, 0, 0.3, 0, 0, 0.16, 0, 0.1, 0, 0, 0, 0.06],
    voz: Array.from({ length: 40 }, (_, i) => { const f = (i + 1) * 220, F = (c, w) => Math.exp(-(((f - c) / w) ** 2)); return (0.25 + F(760, 260) + 0.7 * F(1180, 240) + 0.35 * F(2700, 420)) / (i + 1) ** 0.75; }),
  }, tablas = new WeakMap();
  const onda = (ctx, w) => { if (NAT[w]) return NAT[w]; let m = tablas.get(ctx); if (!m) tablas.set(ctx, m = {}); return (m[w] ||= ctx.createPeriodicWave(new Float32Array(ARM[w].length + 1), new Float32Array([0, ...ARM[w]]))); };
  const curvas = {}, curva = d => { const k = Math.round(d * 20); return (curvas[k] ||= (() => { const g = 1 + (k / 20) ** 2 * 14, o = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; o[i] = Math.tanh(g * x + 0.06 * k / 20) / Math.tanh(g); } const z = o[512]; for (let i = 0; i < 1025; i++) o[i] -= z; return o; })()); };

  const hz = m => 440 * Math.pow(2, (m - 69) / 12), corte = c => 55 * Math.pow(2, c * 8.5), DIV = [16, 8, 6, 4, 3, 2, 4 / 3, 1]; // el vaivén va a compás: un compás, medio, negra con puntillo…
  const div = S => DIV[Math.min(7, Math.round(S.lr * 7))], vaiven = (S, sd) => (S.lo === 't' ? 2.5 + S.lr * 5 : 1 / (div(S) * sd));

  /* Lo común a todo: volumen, suciedad, filtro y movimiento. Devuelve dónde enchufar las fuentes */
  function cadena(V, ctx, S, { t, dur, v, nivel, sd, ref, out, viva }) {
    let to = V.amp(nivel, Math.max(0.0015, S.a), S.s < 0.995 ? S.d : 0, S.s, out); const det = [];
    const lfo = S.la > 0.01 ? V.osc('sine', vaiven(S, sd), 0, V.gain(0, to)) : null, por = g => { const x = ctx.createGain(); x.gain.setValueAtTime(0, t); if (S.lo === 't') x.gain.linearRampToValueAtTime(g, t + 0.25); else x.gain.setValueAtTime(g, t); lfo.connect(x); return x; };
    if (lfo && S.lo === 'v') { const m = V.gain(1 - S.la * 0.5, to), x = por(S.la * 0.5); x.connect(m.gain); to = m; }
    if (S.drv > 0.02) { const w = ctx.createWaveShaper(); w.curve = curva(S.drv); w.oversample = '2x'; w.connect(to); to = w; }
    if (S.cut < 0.995 || S.env > 0.01 || S.res > 0.02 || S.ft !== 'lp') {
      const base = Math.min(19000, corte(S.cut) * Math.pow(ref, 0.35)), pico = Math.min(19500, base * Math.pow(2, S.env * 6 * (0.35 + 0.65 * v))), Q = 0.5 + S.res * S.res * 17, tipo = { lp: 'lowpass', bp: 'bandpass', hp: 'highpass' }[S.ft] || 'lowpass', F = [V.filt(tipo, base, Q, to)]; if (tipo === 'lowpass') F.push(V.filt(tipo, base, 0.6, F[0]));
      for (const f of F) { if (S.env > 0.01) { if (S.ea) { f.frequency.setValueAtTime(base, t); f.frequency.linearRampToValueAtTime(pico, t + S.ea); f.frequency.setTargetAtTime(base, t + S.ea, S.ed); } else V.env(f.frequency, pico, base, S.ed); } if (lfo && S.lo === 'f') por(S.la * 2600).connect(f.detune); }
      to = F[F.length - 1]; if (viva) { viva.push({ F, ref, fin: t + dur + S.r * 7, desde: t }); while (viva.length > 24 || viva[0]?.fin < ctx.currentTime) viva.shift(); }
    }
    return { to, det, vib: lfo && S.lo === 't' ? por(S.la * S.la * 260) : null };
  }

  // Girar el filtro mientras suena: las notas que ya están en el aire también lo notan
  const vivas = (G, t) => ((G.viva ||= {})[t] ||= []), mueve = (G, t, S) => { const now = G.ctx.currentTime; for (const x of vivas(G, t)) if (x.fin > now) x.F.forEach((f, i) => { if (x.desde < now) { f.frequency.cancelScheduledValues(now); f.frequency.setTargetAtTime(Math.min(19000, corte(S.cut) * Math.pow(x.ref, 0.35)), now, 0.02); } if (!i) f.Q.setTargetAtTime(0.5 + S.res * S.res * 17, now, 0.02); }); };
  /* Un sonido desde cero */
  const NIV = { bass: 0.42, chords: 0.3, lead: 0.36, vox: 0.36 }, suyo = T => (T.syn?.de === T.snd ? T.syn : null), params = T => { const p = /^y:/.test(T.snd || '') && PRE[T.snd.slice(2)], s = suyo(T); return p ? (s ? { ...p.p, ...s } : p.p) : { ...LIMPIO, ...s }; }; // si le cambian el instrumento, tus mandos no se quedan puestos en otro
  function toca(H, G, P, e, t, d, out) {
    const { ctx } = G, T = P.tr[e.t], S = params(T), bajo = e.k === 'bass', sd = 15 / P.bpm, dur = Math.max(d, S.a + 0.05), V = H.voice(ctx, out, t, dur, S.r), notas = e.midi || [60], f0 = hz(notas[0]), solo = notas.length === 1;
    const { to, vib } = cadena(V, ctx, S, { t, dur, v: e.v, nivel: NIV[e.k] * S.g * Math.pow(e.v, 1.2), sd, ref: f0 / (bajo ? 55 : 330), out, viva: vivas(G, e.t) }), n = 1 / Math.sqrt(notas.length), dos = S.gro > 0.02, L = dos ? V.pan(bajo ? -S.gro * 0.25 : -S.gro * 0.85, to) : to, R = dos ? V.pan(bajo ? S.gro * 0.25 : S.gro * 0.85, to) : to, cents = S.gro * S.gro * 16 + S.gro * 6;
    const antes = solo && S.gl > 0 ? (G.ult ||= {})[e.t] : null; if (solo) (G.ult ||= {})[e.t] = f0;
    const tono = (o, f, m) => { const p = o.frequency; if (antes && antes !== f0) { p.setValueAtTime(antes * m, t); p.setTargetAtTime(f, t, S.gl); } else if (S.pe) { p.setValueAtTime(f * Math.pow(2, S.pe / 12), t); p.setTargetAtTime(f, t, S.pd); } if (e.g) { p.setTargetAtTime(f * Math.pow(2, e.g / 12), t + dur * 0.5, 0.04); } if (vib) vib.connect(o.detune); return o; };
    for (const m of notas) {
      const f = hz(m), k = f / f0; let mod = null; if (S.fm > 0.01) { mod = ctx.createGain(); const i = f * S.fr * S.fm * 5 * (0.4 + 0.6 * e.v) / Math.sqrt(S.fr); V.env(mod.gain, i, i * S.fs, S.fd); tono(V.osc('sine', f * S.fr, 0, mod), f * S.fr, k * S.fr); }
      const capa = (w, f, nivel, k) => { const g = nivel * n, W = onda(ctx, w), una = (cents, a, x) => { const o = tono(V.osc(W, f, cents, x === 1 ? a : V.gain(x, a)), f, k); mod?.connect(o.frequency); }; if (dos) { const x = V.gain(g * 0.6, L), y = V.gain(g * 0.6, R); una(-cents, x, 1); una(cents, y, 1); if (S.gro > 0.55) una(0, V.gain(g * 0.4, to), 1); } else una(0, V.gain(g, to), 1); };
      capa(S.w, f, 0.5, k); if (S.m2 > 0.01) capa(S.w2 || S.w, f * Math.pow(2, S.st2 / 12), 0.5 * S.m2, k * Math.pow(2, S.st2 / 12));
      if (S.sub > 0.01 && (bajo || m === notas[0])) { const s = bajo ? f : f / 2, a = V.amp(NIV[e.k] * S.g * Math.pow(e.v, 1.2) * S.sub * 0.75 * (S.drv > 0.02 ? 1.25 : 1), Math.max(0.003, S.a), S.s < 0.995 ? Math.max(0.12, S.d) : 0, S.s, out); tono(V.osc('sine', s, 0, a), s, bajo ? k : k / 2); }
    }
    if (S.air > 0.01) { const s = ctx.createBufferSource(); s.buffer = H.noise(ctx); s.loop = true; s.connect(V.gain(S.air * 0.4, to)); s.start(t, (t * 7.13) % 1.5); s.stop(t + dur + S.r * 7); }
  }

  /* El mismo filtro, la misma envolvente y el mismo movimiento, encima de una grabación */
  const tocado = T => !!suyo(T) && Object.keys(T.syn).some(k => k !== 'de' && k !== 'n');
  function molde(H, G, P, e, t, d, out) {
    const S = params(P.tr[e.t]), V = H.voice(G.ctx, out, t, Math.max(d, S.a + 0.05), S.r), f0 = hz((e.midi || [60])[0]), { to, vib } = cadena(V, G.ctx, S, { t, dur: d, v: e.v, nivel: 1 - S.drv * 0.25, sd: 15 / P.bpm, ref: f0 / (e.k === 'bass' ? 55 : 330), out, viva: vivas(G, e.t) });
    if (S.sub > 0.01) { const a = V.amp(NIV[e.k] * 0.5 * S.sub * e.v, Math.max(0.003, S.a), S.d, S.s, out); V.osc('sine', e.k === 'bass' ? f0 : f0 / 2, 0, a); }
    if (S.air > 0.01) { const s = G.ctx.createBufferSource(); s.buffer = H.noise(G.ctx); s.loop = true; s.connect(V.gain(S.air * 0.12, to)); s.start(t, (t * 7.13) % 1.5); s.stop(t + d + S.r * 7); }
    return { to, S, vib };
  }

  // ---------- Golpes ----------
  const GOLPE = { tono: 0.5, pega: 0.5, cola: 0.5, clic: 0.5, suc: 0 }, hechos = new WeakMap(), esGolpe = S => S && Object.keys(GOLPE).some(k => S[k] != null && Math.abs(S[k] - GOLPE[k]) > 0.012);
  function moldea(chs, sr, S) {
    S = { ...GOLPE, ...S }; const rate = Math.pow(2, (S.tono - 0.5) * 2), n = Math.max(64, Math.floor(chs[0].length / rate)), q = 1 - 1 / (sr * 0.02), corta = S.cola < 0.5 ? (0.5 - S.cola) * 46 : 0, larga = S.cola > 0.5 ? (S.cola - 0.5) * 14 : 0; let pk = 1e-6, pk2 = 1e-6;
    const out = chs.map(c => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * rate, a = p | 0, f = p - a; o[i] = (c[a] || 0) * (1 - f) + (c[a + 1] || 0) * f; pk = Math.max(pk, Math.abs(o[i])); } return o; }); let ini = 0; while (ini < n && out.every(o => Math.abs(o[ini]) < pk * 0.08)) ini++; ini = Math.max(0, ini - sr * 0.002 | 0);
    for (const o of out) {
      if (Math.abs(S.clic - 0.5) > 0.01) { const h = Y.dsp.biquad(o.slice(), sr, 'hp', 1500), g = S.clic < 0.5 ? S.clic * 2 - 1 : (S.clic - 0.5) * 5; for (let i = 0; i < n; i++) o[i] += h[i] * g * Math.exp(-Math.max(0, i - ini) / sr / 0.03); }
      for (let i = 0; i < n; i++) { const s = Math.max(0, i - ini) / sr; o[i] *= Math.exp(-corta * Math.max(0, s - 0.012)) * Math.min(3.5, Math.exp(larga * Math.max(0, s - 0.03))) * (1 + (S.pega - 0.5) * 1.8 * (Math.exp(-s / 0.022) - 0.35)); }
      if (S.suc > 0.01) { const g = 1 + S.suc * S.suc * 16, T = Math.tanh(g); for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] / pk * g) / T * pk; }
      for (let i = 0; i < n; i++) { if (n - i < 500) o[i] *= (n - i) / 500; pk2 = Math.max(pk2, Math.abs(o[i])); }
    }
    const g = Math.min(1, pk * 1.12 / pk2); if (g < 1) for (const o of out) for (let i = 0; i < n; i++) o[i] *= g; return out;
  }
  function golpe(ctx, b, S) { // cada combinación se hace una vez
    if (!esGolpe(S)) return b; const k = Object.keys(GOLPE).map(x => Math.round((S[x] ?? GOLPE[x]) * 50)).join(); let m = hechos.get(b); if (!m) hechos.set(b, m = new Map()); if (m.has(k)) return m.get(k);
    const y = moldea(Array.from({ length: b.numberOfChannels }, (_, c) => b.getChannelData(c)), b.sampleRate, S), o = ctx.createBuffer(y.length, y[0].length, b.sampleRate); y.forEach((x, c) => o.getChannelData(c).set(x)); if (m.size > 24) m.delete(m.keys().next().value); m.set(k, o); return o;
  }

  /* Un sonido que no existía: se parte de uno que funciona y se cruza con otro de su familia, sin salirse de lo que suena bien */
  function azar(kind) {
    const L = Object.values(PRE).filter(x => x.k === kind), al = () => L[Math.random() * L.length | 0].p, A = al(), B = al(), S = {}; for (const k in DEF) if (k !== 'g') S[k] = NAMES.has(k) || /^(st2|fr|pe|pd|gl|ea)$/.test(k) ? A[k] : (() => { const m = Math.random() * 0.6; return +(A[k] * (1 - m) + B[k] * m).toFixed(3); })();
    if (Math.random() < 0.4) S.w = OND[Math.random() * OND.length | 0][0]; S.cut = Math.min(1, Math.max(kind === 'bass' ? 0.24 : 0.38, S.cut)); if (kind === 'bass') { S.sub = Math.max(0.35, S.sub); S.gro = Math.min(0.6, S.gro); } S.g = (A.g + B.g) / 2; return S;
  }

  const N1 = 'Lava Cobre Farola Neón Ceniza Mármol Azufre Persiana Bruma Cemento Mercurio Uralita Ámbar Cristal Alquitrán Pizarra Tormenta Asfalto'.split(' '), N2 = 'de madrugada,a oscuras,del puerto,sin dormir,de nadie,en llamas,del extrarradio,bajo la lluvia,a cámara lenta,de garaje,sin permiso,del revés'.split(','), nombre = () => `${N1[Math.random() * N1.length | 0]} ${N2[Math.random() * N2.length | 0]}`;

  Y.sinte = { mueve, nombre, PRE, CARP, DEF, LIMPIO, OND, GOLPE, NIV, DIV, div, params, toca, molde, tocado, golpe, moldea, esGolpe, azar, corte, arm: ARM };
})();
