"""fichas2.py : lo que cuenta la página de cada canción limpia (techno.py y pianos.py). Escribe obra.json, que es lo que lee monta.py."""
import json,os
from pianos import P,PAR
from fichas import PR,FD,BP,KC,LH,IZ,SS,JX,NU,OS,MN
BOMBO=('El bombo','Está desde el primer compás y manda siempre. Son tres capas del mismo golpe: el ataque de un 909 grabado, un grave limpio que lleva el peso y otro saturado que le da voz, para que el PUM se oiga también en un móvil. Detrás rueda su propio eco, solo en lo grave.')
HUECO=('El hueco','Se midió compás a compás en Inferno: con cada golpe todo lo demás baja y vuelve a contratiempo. Así el bombo nunca compite con nadie.')
def te(n,est,art,enc,riff,seg,**nm):return dict(n=n,est=est,art=art,enc=enc,apr=[JX,IZ],pasos=[BOMBO,HUECO,('El riff',riff),('Lo de encima',seg)],rit='Bombo en las cuatro negras, siempre. Charles abierto justo en medio, palma en el dos y el cuatro, y timbales graves rodando por debajo.',nm=dict(d='Platos, palmas y timbales',o='Riff',s='Niebla',r='Sala y ecos',p='Piano'),nc=dict(o='riff',s='niebla',r='sala',p='piano'))
PI=dict(steinway='un Steinway de cola',yamaha='un Yamaha de cola',sala='un piano de pared antiguo, de sala pequeña',vertical='un piano vertical de estudio, suave');EC=dict(r77='Rhodes de fondo',wur='Wurlitzer de fondo',or2='Órgano de fondo')
HIP='Bombo en el uno y caja en el dos y el cuatro, como en los discos de los noventa. El balanceo es el mismo para todos los músicos, así que nadie llega tarde.'
HOU='Bombo a negras, palma en el dos y el cuatro, charles abierto en medio y congas. La batería se calla solo donde la canción lo pide.'
CIF=lambda t:', '.join(t.split())
def ma(i,art,enc,banda,apr):
    p=P[i];h=p['est'] in('house','deep');o=PAR[p['de']] if 'de' in p else None
    ob=('La partitura',f"Es de {o['autor']}: {o['obra']}. Lleva más de un siglo siendo de todos, así que se puede usar y vender. Se toca con sus notas exactas; no se ha añadido ninguna.") if o else ('Los acordes','Escrita aquí con acordes de jazz, cada uno colocado lo más cerca posible del anterior. Un revisor comprueba que no suenen a la vez dos teclas pegadas.')
    return dict(n=p['n'],est=p['est'],art=art,enc=enc,apr=apr,pasos=[ob,('Las manos','La melodía canta por encima y el acompañamiento va flojo. La frase crece y se recoge cada cuatro compases, y el pedal cambia cuando cambia el acorde.'),('La banda',banda),('El piano',f"Es {PI[p['piano']]}, grabado tecla a tecla con cuatro fuerzas y afinado al centésimo antes de tocar.")],rit=HOU if h else HIP,nm=dict(p='Piano',b='Bajo con dedos' if h else 'Contrabajo',o='Rhodes que dobla la melodía',d='Platos, palmas y congas' if h else 'Caja y platos'),nc=dict(p='piano',o='Rhodes',b='bajo' if h else 'contrabajo'))
CB='El contrabajo lee la mano izquierda de la partitura, y la batería entra cuando el piano ya ha contado de qué va.'
M=dict(
pu1=te('Brasa','duro','fundicion','Bombo, bombo y bombo. Un riff de una nota y una niebla que asoma por detrás.','Una nota y su octava, dieciséis casillas. No cambia de notas: cambia cuánto se abre el filtro, y eso es lo que engancha.','Cuatro acordes muy abiertos y una melodía de cinco notas sin nada de brillo. En la parte más fuerte van el doble de deprisa.'),
pu2=te('Preludio negro','duro','sheffield','Rachmaninov a 142: el grave en el golpe y los acordes en el hueco. Parece escrito para una nave.','No repite una nota: sigue la mano izquierda del piano, la, sol sostenido y do sostenido.','El piano es de Rachmaninov, Preludio op. 3 n.º 2 (1892), con sus notas exactas. En el corte se queda solo.'),
pu3=te('Ceniza','niebla','niebla','El bombo más redondo de las seis, con una melodía nublosa por encima.','Una nota con acentos que cambian de sitio, y una octava suelta al final.','Cuatro acordes menores y una melodía lenta que baja y vuelve a subir.'),
pu4=te('Puerta de atrás','niebla','detroit','Techno de madrugada: grave, desnudo y con una melodía triste al fondo.','Empieza a contrapié, justo después del bombo: por eso empuja.','Acordes que se funden unos con otros y una frase de dos notas que va cayendo.'),
pu5=te('Contrapunto','duro','pirata','Bach en una nave: su preludio en do menor, a toda velocidad, encima del bombo.','Seis compases clavado en do y dos en si bemol, como el bajo de la partitura.','El piano es de Bach, el Preludio en do menor de El clave bien temperado (1722), con sus notas exactas.'),
pu6=te('Lluvia en el parking','niebla','marea','Techno bonito para un edit: bombo duro y un piano que da pena.','Una nota y una octava suelta al final de la vuelta.','La melodía la toca un Steinway con mucha sala, doblada por la niebla.'),
ma1=ma('ma1','tienda','Chopin con bombo y caja: un preludio solemne que ya sonaba a hip hop.',CB,[PR,BP]),
ma2=ma('ma2','escalera','Satie en hip hop: una frase de seis notas que da vueltas y no te suelta.',CB,[PR,MN]),
ma3=ma('ma3','buhardilla','La parte oscura de «La gota de agua»: una nota que gotea y una melodía por debajo.',CB,[PR,FD]),
ma4=ma('ma4','lofi','El «Claro de luna» en lofi, para un vídeo de noche.',CB+' El charles va a tresillos, como el piano.',[NU,OS]),
ma5=ma('ma5','ventana','Un nocturno que Chopin escribió con diecisiete años, con batería floja.',CB+' El charles va a tresillos, como el piano.',[NU,OS]),
ma6=ma('ma6','jersey','House de piano con el preludio más triste de Chopin.','Los acordes del autor, tocados con la figura corta del house de los noventa. En el medio, el piano solo, tal como lo escribió.',[KC,SS]),
ma7=ma('ma7','azotea','Deep house con Satie: la melodía flota al doble de lento que el bombo.','El bajo sigue la mano izquierda, y el piano entra a contratiempo.',[LH,IZ]),
jz1=ma('jz1','carta','Hip hop con jazz: acordes grandes y una melodía de ocho compases que contesta al acorde.','Contrabajo y batería de los noventa, sin correr.',[FD,BP]),
jz2=ma('jz2','cascos','Lofi de madrugada: el piano va abriendo acordes y la melodía flota.','La mano abre el acorde en corcheas, muy flojo, y el contrabajo apenas pisa.',[NU,MN]))
ORDEN='pu1 ma1 ma4 pu2 ma6 ma2 pu3 ma5 ma3 pu5 ma7 jz1 pu4 jz2 pu6'.split()
json.dump([dict(id=i,**M[i]) for i in ORDEN],open(os.path.dirname(os.path.abspath(__file__))+'/obra.json','w'),ensure_ascii=False,indent=0)
