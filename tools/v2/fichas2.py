"""fichas2.py : lo que cuenta la página de cada canción limpia (techno.py y pianos.py). Escribe obra.json, que es lo que lee monta.py."""
import json,os
from fichas import PR,FD,BP,KC,LH,IZ,SS,JX,NU,OS,MN
PI=dict(cola='un Yamaha de cola, grabado tecla a tecla',pared='un piano de pared Yamaha',salon='un piano de pared antiguo, de sala pequeña')
MOLDE=('El molde: Inferno','Se midió compás a compás cómo está montada: bombo en cada negra, el grave que retumba detrás y se calla justo antes del siguiente golpe, un riff de casi una sola nota que asoma en ese hueco, y ocho compases sin nada de grave antes de la caída. Ese esqueleto es el mismo. El riff, los acordes y la melodía son nuestros.')
def te(n,est,art,enc,riff,seg,nm='Segunda voz'):return dict(n=n,est=est,art=art,enc=enc,apr=[JX,IZ],pasos=[MOLDE,('El riff',riff),('Lo de encima',seg)],rit='Bombo en las cuatro negras, siempre. Charles abierto justo en medio, palma en el dos y el cuatro, y timbales graves rodando por debajo.',nm=dict(d='Platos, palmas y timbales',b='Bajo',o='Riff',s=nm,r='Sala y ecos'),nc=dict(o='riff',s='melodía' if est=='niebla' else 'segunda voz',r='sala'))
EC=dict(r77='Rhodes de fondo',wur='Wurlitzer de fondo',or2='Órgano de fondo');Q2=dict(cola='Piano de pared, contestando',pared='Piano de cola, contestando',salon='Piano de cola, contestando')
HIP='Bombo en el uno y caja en el dos y el cuatro, como en los discos de los noventa. El balanceo es el mismo para todos los músicos, así que nadie llega tarde.'
HOU='Bombo a negras, palma en el dos y el cuatro, charles abierto en medio y congas. La batería se calla solo donde la canción lo pide.'
def pi(n,est,art,piano,eco,enc,mel,otro,apr,g=0):
    h=est in('house','deep');nm=dict(p='Piano',b='Bajo con dedos' if h else 'Contrabajo',o=EC[eco],s=Q2[piano]+('' if h or g is None else ' y guitarra'),d='Platos, palmas y congas' if h else 'Caja y platos');
    if g:nm['g']='Rhodes, la melodía de arriba'
    return dict(n=n,est=est,art=art,enc=enc,apr=apr,pasos=[('La melodía',mel),('El piano',f'La toca {PI[piano]}, con la fuerza de cada nota: flojo suena oscuro y fuerte suena abierto. Se apaga del todo antes de que se oiga el soplido de la grabación.'),('El resto del grupo',otro)],rit=HOU if h else HIP,nm=nm,nc=dict(p='piano',o='órgano' if eco=='or2' else 'Rhodes' if eco=='r77' else 'Wurlitzer',s='segundo piano',b='bajo' if h else 'contrabajo',g='Rhodes'))
MUS='La compuso el músico artificial de Yamvo tocando el piano solo. De esa toma se sacó cada nota, se quitaron las fantasma y se eligieron los ocho compases que mejor funcionan como tema y como segunda parte.'
ESC='Está escrita nota a nota: una frase que pregunta, otra que contesta, y la segunda vez cambia el final.'
CB='Un contrabajo que sigue la mano izquierda, un teclado muy al fondo y un segundo piano, distinto, que contesta donde la melodía respira.'
HB='Un bajo tocado con los dedos que responde al bombo, un fondo que casi no se nota y un segundo piano que contesta.'
M=dict(
te1=te('Brasa','duro','fundicion','Techno de bombo a negras, lo más cerca posible de Inferno: un riff de una nota y un salto de octava.','Una nota y su octava, dieciséis casillas. No cambia de notas: cambia cuánto se abre el filtro en cada una, y eso es lo que engancha.','Una campana grave, muy ancha, que contesta en la segunda mitad.'),
te2=te('Turbina','duro','sheffield','Más tensa y un punto más rápida: el riff se tuerce al final de cada cuatro compases.','El mismo dibujo tres veces, y a la cuarta baja un tono. Esa caída es lo que esperas.','Dos notas largas que se responden de un compás al siguiente.'),
te5=te('Garaje vacío','duro','pirata','Techno seco de nave: el riff casi no se mueve y los timbales empujan.','Una nota martilleando con acentos que van cambiando de sitio, y un giro hacia abajo cada cuatro vueltas.','Una voz grave que resbala medio tono y se va.'),
te3=te('Ceniza','niebla','niebla','El mismo bombo duro con una melodía nublosa por encima.','Más redondo y con menos filo, para dejar sitio a los acordes.','Cuatro acordes muy abiertos que duran dos compases cada uno, y una melodía lenta sin nada de brillo.','Melodía con niebla'),
te4=te('Puerta de atrás','niebla','detroit','Techno de madrugada: grave, desnudo y con una melodía triste al fondo.','Empieza a contrapié, justo después del bombo: por eso empuja.','Acordes que se funden unos con otros y una frase de tres notas que va cayendo.','Melodía con niebla'),
te6=te('Lluvia en el parking','niebla','marea','Techno bonito para un edit: bombo duro y una melodía larga que da pena.','Una nota y una octava suelta al final de la vuelta.','La melodía más larga de las seis: ocho compases sin repetirse, sobre cuatro acordes menores.','Melodía con niebla'),
pj1=pi('Humo y corbata','hiphop','buhardilla','cola','r77','Boom bap elegante llevado por un piano de jazz con acordes grandes.',MUS,CB,[PR,FD]),
pj3=pi('Medio cigarro','hiphop','escalera','pared','r77','Hip hop con jazz: el piano pregunta y el contrabajo contesta.',MUS,CB,[FD,BP]),
pi1=pi('Traje negro','hiphop','tienda','cola','r77','Una melodía de piano seria y con clase sobre una batería de los noventa.',ESC,'Un contrabajo, un Rhodes al fondo, y una guitarra y otro piano que contestan en los huecos.',[PR,BP]),
pi2=pi('Catorce escalones','hiphop','carta','pared','wur','Piano con chulería: frases cortas, sincopadas, y un final que sube.',ESC,'Un contrabajo, un Wurlitzer al fondo, y una guitarra y otro piano que contestan en los huecos.',[PR,MN]),
pj2=pi('Cama de hotel','lofi','ventana','salon','wur','Lofi con peso de hip hop: pocas notas y mucho aire.',MUS,CB,[NU,OS]),
pj4=pi('Nadie llama','lofi','cascos','cola','r77','Triste y moderno, para un vídeo de noche.',MUS,CB,[NU,MN]),
pi3=pi('Carta sin enviar','lofi','lofi','salon','r77','Lofi con alma: una melodía que se queda en la cabeza y un piano viejo.',ESC,'Un contrabajo, un Rhodes al fondo, y una guitarra y otro piano que contestan en los huecos.',[NU,OS]),
pi4=pi('El último tranvía','lofi','farola','cola','wur','Lofi de madrugada: el piano sube despacio y vuelve a caer.',ESC,'Un contrabajo, un Wurlitzer al fondo, y una guitarra y otro piano que contestan en los huecos.',[NU,MN]),
pi5=pi('Suelo de madera','house','jersey','cola','or2','House de piano de los noventa, pero en serio: acordes cortos y la melodía en la nota de arriba.','Está escrita nota a nota: la mano derecha son golpes de acorde, y la melodía es la nota más alta de cada golpe.',HB,[KC,SS],1),
pi6=pi('Persianas','house','filtro','pared','r77','House de piano de pared, a contratiempo y con tristeza.','Está escrita nota a nota: los acordes caen fuera del bombo, y la melodía es la nota más alta de cada golpe.',HB,[KC,IZ]),
pj6=pi('Antes de que amanezca','house','rimini','cola','or2','House con emoción: acordes que se abren y una frase que vuelve.',MUS,HB,[LH,SS]),
pj7=pi('Tercer piso','house','ukg','pared','or2','House movido, con un riff de piano que no para.',MUS,HB,[KC,JX]),
pj5=pi('Agua negra','deep','azotea','cola','r77','Deep house de noche: el piano se mete entre los golpes del bombo.',MUS,HB,[LH,IZ]))
ORDEN='te1 pj1 pj6 te3 pj3 pi3 pj5 te2 pi1 pj2 te4 pi2 pi5 te5 te6'.split()   # las que se quedan: el oído dejó fuera pi4, pi6, pj4 y pj7
json.dump([dict(id=i,**M[i]) for i in ORDEN],open(os.path.dirname(os.path.abspath(__file__))+'/obra.json','w'),ensure_ascii=False,indent=0)
