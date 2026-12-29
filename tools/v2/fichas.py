# Lo que cuenta la página de cada encargo: nombre, portada, qué se pidió, de quién se aprendió y con qué kit se refuerza (varios: gana el que prefiera el oído)
PR=['Pete Rock monta la canción por capas: cortes, metales y bajo encima de la batería.','https://create.routenote.com/blog/producer-profile-pete-rock/','Su método']
FD=['Frank Dukes no busca samples: los compone y los toca con músicos, y luego los corta.','https://www.thefader.com/2016/02/04/frank-dukes-producer-interview','Entrevista en The Fader']
BP=['Bob Power hizo del bajo el centro del sonido de aquellos discos.','https://www.theroot.com/10-essential-tracks-engineered-by-bob-power-the-white-2000092697','Sus mezclas']
KC=['Kerri Chandler trata cada elemento como una capa que se rehace en el momento.','https://xlr8r.com/features/interview-kerri-chandler/','Entrevista en XLR8R']
LH=['Larry Heard hace que las máquinas suenen a grupo tocando junto.','https://www.dazeddigital.com/music/article/45158/1/larry-heard-chicago-deep-house-music-interview','Entrevista en Dazed']
IZ=['Para que algo repetido no canse, cada vuelta cambia una cosa pequeña.','https://www.izotope.com/en/learn/how-to-keep-repetition-in-music-interesting','iZotope']
SS=['Las capas que casi no se notan son las que hacen crecer un estribillo.','https://www.soundonsound.com/techniques/mix-rescue-strong-arrangements','Sound on Sound']
JX=['Abrir el filtro poco a poco y rematar cada dos compases mantiene la tensión.','https://www.attackmagazine.com/technique/deconstructed/jamie-xx-girl/','Attack Magazine']
NU=['Nujabes juntaba hip hop con soul y jazz: de ahí sale casi todo el lofi.','https://en.wikipedia.org/wiki/Nujabes','Su historia']
KX=['Knxwledge parte de golpes sueltos de batería, algunos de bateristas amigos como Karriem Riggins.','https://www.ableton.com/en/blog/knxwledge-staying-in-go-mode/','Entrevista en Ableton']
OS=['Dos bombos en capa, la palma un pelo tarde y la música agachándose cuando pegan bombo y caja.','https://splice.com/blog/lo-fi-beat-origin-sound/','Origin Sound en Splice']
MN=['Mndsgn aparta el bajo cuando entra el bombo, para que no se pisen.','https://daily.redbullmusicacademy.com/2018/06/modern-approaches-hip-hop-mixing','Red Bull Music Academy']
HF=['Harry Fraud junta bombo y caja y los aprieta entre 3 y 6 dB, nunca más.','https://daily.redbullmusicacademy.com/2018/06/modern-approaches-hip-hop-mixing','Red Bull Music Academy']
def F(n,est,art,enc,apr,kits,**k):return dict(n=n,est=est,art=art,enc=enc,apr=apr,kits=kits,**k)
FI=dict(
hh0=F('Humo de trompeta','hiphop','buhardilla','Boom bap de Nueva York: contrabajo que canta, Rhodes con humo, trompeta con sordina y saxo contestándose, y una guitarra que se cuela.',[PR,BP],['h90','ess','dmx']),
hh1=F('Orgullo de barrio','hiphop','escalera','Hip hop con alma: batería que golpea, órgano y teclas como de un disco viejo, bajo gordo y tapado, y golpes de metal.',[PR,FD],['h90','dmx','ess']),
hh2=F('Lluvia en el parabrisas','hiphop','tienda','Hip hop de madrugada: contrabajo caminando, guitarra de jazz con cinta que tiembla y una trompeta lejos.',[FD,BP],['h90','ess','so2']),
ho0=F('Las tres en Jersey','house','jersey','House con alma: bombo redondo, bajo tocado con los dedos, acordes de Rhodes y piano, guitarra rítmica y metales.',[KC,SS],['909','jak','main']),
ho1=F('Sótano C','house','chicago','House de sótano: caja de ritmos cruda, bajo de órgano, acordes menores y ecos de dub.',[KC,LH],['909','jak','rho']),
ho2=F('Confianza','house','filtro','House moderno: guitarra disco tapada, bajo que rueda, acordes de Juno y una melodía de Moog grave.',[JX,IZ],['909','main','jak']),
de0=F('Terciopelo','deep','azotea','Deep house lento de cocer: sub suave, golpes de acorde con eco de cinta, Rhodes improvisando y un saxo que casi solo respira.',[LH,IZ],['dha','dhb','909']),
de1=F('Autovía','deep','marea','Deep house para conducir de noche: guitarra apagada, bajo elástico y una melodía con nostalgia.',[LH,SS],['dhb','dha','909']),
ni0=F('Nave en la niebla','niebla','niebla','Techno con el bombo duro y una melodía bonita muy al fondo, metida en niebla.',[SS,IZ],['jmx','909','tr8']),
ni1=F('Lejos del piano','niebla','detroit','Techno de bombo seco con acordes borrosos, como un piano a cien metros, y un coro que casi no se ve.',[IZ,JX],['jmx','909','tr8']),
ni2=F('Turno de noche','niebla','deep','Techno de nave: bombo saturado, un motivo gastado por la cinta y platos que empujan.',[SS,JX],['jmx','909','tr8']),
du0=F('Chapa','duro','fundicion','Hard techno con bajo a contratiempo, un golpe de sinte oscuro y subidas con mala leche.',[JX,IZ],['jmx','909','tr8']),
du1=F('Motor frío','duro','sheffield','Hard house techno: 909 pasada de vueltas, sinte que gruñe y acordes menores.',[JX,SS],['909','jmx','tr8']),
ga0=F('Dos pasos','garage','bloque','UK garage a dos pasos: batería que salta, sub con meneo, Rhodes y órgano de madrugada.',[KC,IZ],['nga','909','jak'],key=11),
ga1=F('Bus nocturno','garage','pirata','Garage oscuro: bajo reese que se retuerce, acordes tristes y guitarra troceada bajo la lluvia.',[JX,SS],['nga','909','dhb']),
lf0=F('Las dos y media','lofi','lofi','Lofi con peso de hip hop: guitarra de jazz con los dedos, contrabajo que le contesta, un Rhodes debajo y una batería que mueve la cabeza.',[NU,OS],['h90','so2','ess']),
lf1=F('Cenicero','lofi','cascos','Lofi oscuro: acordes de novena en un Rhodes gastado, sub gordo, golpes con notas fantasma y un saxo grave que pasa lejos.',[KX,MN],['h90','dus','ess']),
lf2=F('Ventana al patio','lofi','ventana','Lofi de lluvia: guitarra eléctrica limpia con eco largo, bajo de Moog, colchones con niebla y una trompeta tapada.',[NU,OS],['h90','so2','dus']),
lf3=F('Trío de guardia','lofi','farola','Un trío de jazz sampleado: contrabajo caminando, piano grave con intención, fiscorno y una batería con plato tocado a mano.',[NU,KX],['h90','jaz','ess']),
lf4=F('De lado','lofi','buhardilla','Compás borracho: caja perezosa, bajo que resbala, órgano con alma y una guitarra cortada a trozos.',[KX,OS],['h90','dus','so2']),
hh3=F('Callejón','hiphop','carta','Boom bap de película: batería enorme, contrabajo rasposo, metales graves y una guitarra que tiembla.',[PR,HF],['h90','dmx','ess']),
hh4=F('Verano en Queens','hiphop','parque','Hip hop con jazz de verano: el bajo lleva la canción, Rhodes cálido, saxo con aire y guitarra apagada.',[BP,MN],['h90','ess','so2']),
ho3=F('Quinto sin ascensor','house','ukg','House de Nueva York: bajo tocado con carácter, órgano Hammond, guitarra de jazz, congas y pandereta.',[KC,SS],['jak','909','main']),
ho4=F('Se hace de noche','house','rimini','House para cuando cae el sol: bombo limpio, bajo que rueda y acordes anchos que se abren muy despacio.',[JX,IZ],['jak','909','main']),
ni3=F('Tren nocturno','niebla','marea','Techno triste y bonito: bombo seco y duro, sub que ruge y acordes borrosos con una guitarra lejos.',[SS,IZ],['tr8','909','jmx']),
ni4=F('Hormigón','niebla','deep','Techno de nave: bombo saturado, bajo oscuro que rueda y una melodía grave entre la bruma.',[JX,SS],['tr8','909','jmx']),
de2=F('Sordina azul','deep','azotea','Deep house con humo: Rhodes con fase lenta, trompeta con sordina, escobillas y un sub con meneo.',[LH,IZ],['dha','dhb','909']),
# encargos rehechos porque los primeros salían repetitivos: van por la toma exacta
**{'hh2-4':F('Lluvia en el parabrisas','hiphop','tienda','Hip hop de madrugada que cambia todo el rato: guitarra de jazz sola al empezar, contrabajo, trompeta con sordina, y un puente donde la batería se calla. Se pidió otra vez porque las dos primeras eran casi un bucle.',[FD,BP],['h90','ess','so2']),
'du1-3':F('Motor frío','duro','sheffield','Hard techno con historia: 909 pasada de vueltas, un bajo que gruñe y una melodía triste entre la niebla que se queda sola antes de la caída.',[JX,SS],['909','jmx','tr8']),
'du1-5':F('Chapa','duro','fundicion','Hard techno más lento y más bonito: el bombo manda, la melodía viene de lejos y cada parte quita o pone algo.',[IZ,JX],['909','jmx','tr8'],neg=[[16,48,32],[56,64,56]],par=[[0,'Entrada'],[16,'Entra el bombo'],[32,'Entra el bajo'],[48,'Respiro'],[56,'Vuelve el bombo'],[66,'Cumbre'],[80,'Salida']],
  mez='La toma no traía batería hasta el minuto y medio: hasta ahí se la pusimos nosotros.')})
# lo que se oye en cada pista, según el oído (texto contra audio): nombre de la pista y cómo se llama en el mapa
NOM={'hh0-1':({'o':'Trompeta y saxo'},{'o':'trompeta'}),'hh2-4':({'o':'Trompeta y teclas','g':'Guitarra de jazz'},{'o':'trompeta'}),'hh1-1':({'o':'Vientos y guitarra'},{}),
 'ho0-1':({'o':'Teclas y guitarra funk'},{'o':'guitarra'}),'ho1-2':({'o':'Rhodes con eco'},{'o':'Rhodes'}),'ho2-1':({'o':'Guitarra disco y sintes'},{'o':'guitarra'}),
 'ni0-2':({'o':'Melodía con niebla'},{}),'ni1-2':({'o':'Colchón y coro lejano'},{'o':'colchón'}),'du1-3':({'o':'Melodía lejana','g':'Sinte punteado'},{'g':'sinte'}),'du1-5':({'o':'Colchón y órgano'},{}),
 'de1-1':({'o':'Sintes de carretera'},{}),'de0-2':({'o':'Acordes con cinta'},{}),'ga0-2':({'o':'Acordes de madrugada'},{})}
def ficha(i):
    f=dict(FI.get(i) or FI[i[:3]]);a,b=NOM.get(i,({},{}))
    if a:f['nm']=dict(a,**(f.get('nm') or {}))
    if b:f['nc']=dict(b,**(f.get('nc') or {}))
    return f
