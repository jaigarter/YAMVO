const W=1080,H=1920,C={ink:'#15130F',red:'#D3261C',bone:'#E8E2D4',petrol:'#17414B',teal:'#2C6A70',must:'#E0A32E',mid:'#B3AB98'};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pr=(t,a,d)=>cl((t-a)/d),eo=x=>1-Math.pow(1-x,3),eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,
back=x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},lerp=(a,b,k)=>a+(b-a)*k;
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,k)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k)))})`};
const num=(x,d=0)=>x.toFixed(d).replace('.',',');
let g,T,X_,TK,D,P,grain;
const F=(s,f='LG',w=400)=>`${w} ${s}px ${f}`;
function txt(s,x,y,size,col,o={}){g.save();g.font=F(size,o.f||'LG',o.w||400);g.textAlign=o.al||'center';g.textBaseline=o.bl||'alphabetic';g.fillStyle=col;g.letterSpacing=(o.ls||0)+'px';g.globalAlpha*=o.a??1;g.fillText(s,x,y);const w=g.measureText(s).width;g.restore();return w}
function fit(s,max,size,f='LG'){g.save();g.font=F(size,f);const w=g.measureText(s).width;g.restore();return w>max?size*max/w:size}
function ell(x,y,a,b,c,r=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
const SK=['#F0C9A6','#E7B78F','#F3D3B5','#DDA57D'],CL=['#D3261C','#E0A32E','#E8E2D4','#0F2A31','#7C2B3A','#5E8C7A'],YH=['#2B1B14','#4A2A18','#15110F','#6B3A1C'];
// retrato en recortes de papel; yo: 0 anciana, 1 niña
function face(x,y,s,id,yo,t,o={}){
 const r=k=>rnd(id*9.7+k),sk=SK[Math.floor(r(1)*4)],cloth=o.cloth||CL[Math.floor(r(2)*CL.length)],gray=['#D9D7D2','#BEBDBB','#EDEBE6','#A9A8A6'][Math.floor(r(3)*4)],hair=mix(gray,YH[Math.floor(r(4)*4)],yo),st=Math.floor(r(5)*3);
 g.save();g.translate(x,y);g.scale(s,s);g.rotate(Math.sin(t*1.1+id*2)*.025);
 // pelo trasero
 g.save();g.globalAlpha*=1-cl(yo*2);if(st==0)ell(0,-98,34,30,hair);if(st==1)ell(48,-70,26,26,hair);g.restore();
 ell(0,-22,72,74,hair);
 if(yo>.35){const k=cl((yo-.35)/.4);g.fillStyle=hair;g.beginPath();g.roundRect(-74,-30,148,30+66*k,26);g.fill()}
 // cuerpo
 g.fillStyle=cloth;g.beginPath();g.moveTo(-lerp(92,78,yo),150);g.quadraticCurveTo(-88,72,-26,64);g.lineTo(26,64);g.quadraticCurveTo(88,72,lerp(92,78,yo),150);g.closePath();g.fill();
 g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.moveTo(0,64);g.lineTo(26,64);g.quadraticCurveTo(88,72,lerp(92,78,yo),150);g.lineTo(0,150);g.fill();
 g.fillStyle=sk;g.fillRect(-17,38,34,34);g.beginPath();g.arc(0,68,17,0,Math.PI);g.fill();
 g.fillStyle='rgba(60,20,0,.18)';g.fillRect(-17,46,34,14);
 // cuello de niña
 if(yo>.5){g.globalAlpha=cl((yo-.5)*2)*(o.a??1);g.fillStyle='#F4EFE4';for(const d of[-1,1]){g.beginPath();g.moveTo(0,78);g.quadraticCurveTo(d*46,58,d*46,88);g.quadraticCurveTo(d*22,104,0,78);g.fill()}g.globalAlpha=o.a??1}
 // cara
 const hw=lerp(53,55,yo),hh=lerp(63,58,yo);ell(-hw,2,9,13,sk);ell(hw,2,9,13,mix(sk,'#7A3A1C',.22));ell(0,0,hw,hh,sk);
 g.save();g.beginPath();g.ellipse(0,0,hw,hh,0,0,7);g.clip();g.fillStyle='rgba(90,30,5,.13)';g.beginPath();g.moveTo(10,-90);g.quadraticCurveTo(26,0,0,90);g.lineTo(90,90);g.lineTo(90,-90);g.fill();
 // flequillo
 g.fillStyle=hair;g.beginPath();
 if(yo>.5){g.rect(-70,-80,140,54);}else{g.moveTo(-70,-10);g.quadraticCurveTo(-46,-46,(st-1)*22,-44);g.quadraticCurveTo(48,-46,70,-10);g.lineTo(70,-90);g.lineTo(-70,-90)}g.fill();g.restore();
 ell(-30,20,11,8,'rgba(211,60,40,.30)');ell(30,20,11,8,'rgba(211,60,40,.30)');
 // arrugas
 g.strokeStyle='rgba(110,55,25,.55)';g.lineWidth=2.4;g.lineCap='round';g.save();g.globalAlpha*=1-yo;
 for(const d of[-1,1]){g.beginPath();g.moveTo(d*42,-4);g.lineTo(d*48,-8);g.moveTo(d*42,1);g.lineTo(d*49,2);g.moveTo(d*19,17);g.quadraticCurveTo(d*27,27,d*23,37);g.moveTo(d*14,9);g.quadraticCurveTo(d*22,13,d*30,9);g.stroke()}
 g.beginPath();g.moveTo(-14,-30);g.quadraticCurveTo(0,-34,14,-30);g.stroke();g.restore();
 // ojos
 const bl=((t*.9+r(6)*5)%3.6)<.13;g.strokeStyle=g.fillStyle='#1D1410';g.lineWidth=3.6;
 for(const d of[-1,1]){if(bl){g.beginPath();g.moveTo(d*21-7,0);g.lineTo(d*21+7,0);g.stroke()}else{ell(d*21,0,lerp(4.6,6.6,yo),lerp(5.4,8,yo),'#1D1410');ell(d*21+1.8,-2.4,1.7,1.9,'#fff')}
  g.save();g.strokeStyle=mix(gray,'#3A2418',Math.max(yo,.35));g.lineWidth=3.4;g.beginPath();g.moveTo(d*12,-15);g.quadraticCurveTo(d*21,-20,d*31,-14);g.stroke();g.restore()}
 g.strokeStyle='rgba(110,45,20,.75)';g.lineWidth=3;g.beginPath();g.moveTo(1,4);g.quadraticCurveTo(8,15,-1,17);g.stroke();
 g.strokeStyle='#8E2A20';g.lineWidth=3.8;g.beginPath();g.moveTo(-13,32);g.quadraticCurveTo(0,lerp(41,46,Math.max(yo,o.smile||0)),13,32);g.stroke();
 if(r(7)>.52&&yo<.5){g.save();g.globalAlpha*=1-yo*2;g.strokeStyle=r(8)>.5?'#1D1410':C.must;g.lineWidth=3;for(const d of[-1,1]){g.beginPath();g.arc(d*21,1,15,0,7);g.stroke()}g.beginPath();g.moveTo(-6,0);g.lineTo(6,0);g.stroke();g.restore()}
 if(yo<.5&&r(9)>.4){ell(-hw-1,18,4,4,C.must);ell(hw+1,18,4,4,C.must)}
 if(yo>.55){const k=back(cl((yo-.55)/.4));g.save();g.translate(40,-72);g.scale(k,k);g.rotate(.3);g.fillStyle=C.red;for(const d of[-1,1]){g.beginPath();g.moveTo(0,0);g.lineTo(d*34,-19);g.lineTo(d*34,19);g.fill()}ell(0,0,8,8,'#9E1A12');g.restore()}
 g.restore()}
function bg(c){g.fillStyle=c;g.fillRect(-60,-60,W+120,H+120)}
function rays(cx,cy,n,rot,c,a=1){g.save();g.globalAlpha=a;g.fillStyle=c;for(let i=0;i<n;i++){const A=rot+i*2*Math.PI/n,B=A+Math.PI/n;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+2400*Math.cos(A),cy+2400*Math.sin(A));g.lineTo(cx+2400*Math.cos(B),cy+2400*Math.sin(B));g.fill()}g.restore()}
const ROW=[6,5,6,5,6];
function grid(t,n,app,yo=0,smile=0){let i=0;const rows=n==25?[5,5,5,5,5]:ROW;rows.forEach((m,r)=>{for(let c=0;c<m;c++,i++){const k=back(cl(app(i)));if(k<=0)continue;const x=W/2+(c-(m-1)/2)*162,y=555+r*178;g.save();g.beginPath();g.rect(x-81,y-140,162,230);g.clip();face(x,y,.86*k,i+(n==25?60:1),yo,t,{smile});g.restore()}})}
function src(s,c){txt(s,W/2,262,27,c,{f:'Archivo',w:700,ls:.5})}
function S1(t){bg(C.petrol);rays(W/2,980,18,t*.03,C.teal,.28);
 const q=pr(t,T.b[0]-.12,.35);src('Fuente: INE, datos a 1 de enero de 2025',C.bone);
 g.save();g.beginPath();g.rect(0,280,W,150);g.clip();
 g.save();g.translate(0,-170*eio(q));const w=txt('28 MUJERES SE LLAMAN',80,402,112,C.bone,{al:'left'});g.fillStyle=C.red;g.fillRect(80+w+24,314,W-160-w-24,92);
 for(let i=0;i<3;i++)txt('?',80+w+24+(W-160-w-24)*(i+.5)/3,392,84,C.bone,{a:.55+.45*Math.sin(t*6-i)});g.restore();
 g.save();g.translate(0,170*(1-eio(q)));const v=87.4*eo(pr(t,T.b[0],1.5));txt(num(v,1)+' AÑOS DE MEDIA',W/2,402,128,C.must);g.restore();g.restore();
 grid(t,28,i=>.55+pr(t,i*.045-.15,.3)*.45)}
function S2(t){bg(C.ink);const a=T.c[0]-.25,k=pr(t,a,1.5),z=eio(pr(t,a+1.5,1.35));
 const y0=1290,yt=330,sy=lerp(10.6,31,z),base=lerp(0,58,z);const Y=v=>y0-(v-base)*sy,XX=l=>lerp(110+(l-1.3)*200,150+(l-1.3)*430,z);
 src('63.440 nombres con 20 personas o más · INE, 2025',C.mid);
 for(const v of[0,20,40,60,80]){const y=Y(v);if(y>y0+5||y<300)continue;g.fillStyle='rgba(232,226,212,.14)';g.fillRect(90,y,900,2);txt(v+' años',990,y-12,30,C.mid,{al:'right',f:'Archivo',w:700})}
 g.save();g.beginPath();g.rect(0,290,W,y0-285);g.clip();
 const m=Math.floor(P.length*eo(k));for(let i=0;i<m;i++){const p=P[(i*7919)%P.length];const y=Y(p[1]);if(y>y0||y<300)continue;const j=(rnd(i)-.5)*.05;const x=XX(p[0]+j);if(x>1070)continue;g.fillStyle=p[2]?'rgba(224,163,46,.42)':'rgba(120,178,182,.38)';const s=lerp(3,7,z);g.fillRect(x,y,s,s)}g.restore();
 const e=pr(t,a+2.45,.35);if(z>.5){const x=XX(Math.log10(28)),y=Y(87.4);ell(x,y,13*back(e)||0,13*Math.max(0,back(e)),C.red);for(let i=0;i<2;i++){const q=((t*1.1+i*.5)%1);g.strokeStyle=C.red;g.globalAlpha=(1-q)*e;g.lineWidth=5;g.beginPath();g.arc(x,y,14+q*70,0,7);g.stroke()}g.globalAlpha=1;txt('EL MÁS ALTO: 87,4 AÑOS',x+60,y+22,72,C.bone,{al:'left',a:e})}
 g.globalAlpha=1-z;txt('CADA PUNTO ES UN NOMBRE',W/2,350,62,C.bone);txt('menos gente',110,1335,28,C.mid,{al:'left',f:'Archivo',w:700});txt('más gente',990,1335,28,C.mid,{al:'right',f:'Archivo',w:700});g.globalAlpha=1;
 txt('Altura = edad media de quienes llevan el nombre',W/2,1335,28,C.mid,{f:'Archivo',w:700,a:z})}
function S3(t){const a=T.d[0]+.42;const h=t<a;bg(h?C.ink:C.red);
 if(h){txt('SE LLAMAN',W/2,860,150,C.bone,{a:pr(t,T.d[0]-.1,.2)});return}
 const sh=Math.max(0,1-(t-a)*3.5)*20;g.save();g.translate(Math.sin(t*90)*sh,Math.cos(t*70)*sh);
 rays(W/2,860,22,t*.05,'#B71C14',.75);ell(W/2,870,330,330,C.ink);g.save();g.beginPath();g.rect(0,0,W,1130);g.clip();face(W/2,880,2.65,1,0,t,{cloth:C.must});g.restore();
 const e=pr(t,T.e[0]-.1,.45),sz=fit('ACRACIA',940,460);const s=lerp(1.35,1,eo(pr(t,a,.18)));
 g.save();g.translate(W/2,500);g.scale(s,s);txt('ACRACIA',0,0,sz,C.bone);g.restore();
 if(e>0){g.save();g.globalAlpha=e;const y=1130+40*(1-eo(e));g.fillStyle=C.ink;g.fillRect(70,y,300,170);g.fillStyle=C.bone;g.fillRect(390,y,620,170);txt('A-',220,y+66,62,C.must);txt('SIN',220,y+148,88,C.bone);txt('KRÁTOS',700,y+66,62,C.red);txt('GOBIERNO',700,y+148,88,C.ink);g.restore()}
 g.restore()}
function plane(x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.beginPath();g.ellipse(0,0,60,9,0,0,7);g.fill();g.beginPath();g.moveTo(18,0);g.lineTo(-8,-62);g.lineTo(-24,-62);g.lineTo(-14,0);g.lineTo(-24,62);g.lineTo(-8,62);g.fill();g.beginPath();g.moveTo(-46,0);g.lineTo(-60,-22);g.lineTo(-68,-22);g.lineTo(-60,0);g.lineTo(-68,22);g.lineTo(-60,22);g.fill();g.restore()}
function S4(t){const[a,b]=T.f,d=b-a,w=a+d*.66,k=eio(pr(t,a+.1,d*.42)),n=pr(t,w,.4);bg(mix(C.petrol,C.ink,n));
 if(n<1)rays(W/2,900,18,t*.05,C.teal,.3*(1-n));
 if(n>0){g.save();g.globalAlpha=.2*n;g.fillStyle=C.bone;for(const[i,x]of[[0,120],[1,960],[2,560]].entries()){const A=-Math.PI/2+Math.sin(t*.9+i*2)*.35;g.beginPath();g.moveTo(x[1],1500);g.lineTo(x[1]+2000*Math.cos(A-.07),1500+2000*Math.sin(A-.07));g.lineTo(x[1]+2000*Math.cos(A+.07),1500+2000*Math.sin(A+.07));g.fill()}g.restore();
  for(let i=0;i<5;i++)plane(-160+(t-w)*560-Math.abs(i-2)*95+150,760+(i-2)*105,.9,'#6E685B')}
 src(n>.5?'Año medio de nacimiento, estimado a partir de la edad media (INE)':'Fuente: INE, datos a 1 de enero de 2025',n>.5?C.mid:C.bone);
 txt(String(Math.round(lerp(2025,1937,k))),W/2,560,330,n>.5?C.red:C.bone);
 g.save();g.beginPath();g.rect(0,560,W,780);g.clip();face(W/2,980,2.9,1,k,t,{cloth:C.must});g.restore();
 if(n>0){const q=eo(n);g.fillStyle=C.red;g.fillRect(W/2-430*q,1215,860*q,130);txt('GUERRA CIVIL',W/2,1322,132,C.bone,{a:n,ls:6})}}
function S5(t){const a=T.g[0];bg(C.bone);g.save();g.fillStyle='rgba(23,65,75,.22)';for(let y=560;y<1340;y+=130)g.fillRect(70,y,940,3);g.fillStyle='rgba(211,38,28,.45)';g.fillRect(170,560,4,780);g.restore();
 src('Orden de 18 de mayo de 1938 (BOE, 21 de mayo)','#5C574B');txt('MAYO DE 1938',70,390,120,C.ink,{al:'left'});
 const it=[['Libertad',760,X_[0],.68],['Democracia',1090,X_[1],.85]],d=T.g[1]-a;
 const q=pr(t,a+d*.3,.35);txt('NOMBRES ABSTRACTOS: PROHIBIDOS',70,505,72,C.red,{al:'left',a:q});
 it.forEach(([s,y,x,f],i)=>{const k=pr(t,a+d*(.02+.17*i),.9);g.save();g.beginPath();g.rect(0,y-220,200+860*eio(k),330);g.clip();txt(s,205,y,114,C.petrol,{al:'left',f:'PF'});g.restore();const z=eo(pr(t,x,.22));if(z>0){g.strokeStyle=C.red;g.lineWidth=26;g.lineCap='round';g.beginPath();g.moveTo(190,y-22);g.lineTo(190+(i?730:510)*z,y-50);g.stroke()}});
}
function S6(t){const a=T.h[0];bg(C.ink);src('Orden de 9 de febrero de 1939',C.mid);let n=0;for(const z of TK)if(t>=z)n+=3;
 txt('1939',80,410,130,C.bone,{al:'left'});txt(60-n+' DÍAS',1000,410,130,n>=60?C.red:C.must,{al:'right'});
 for(let i=0;i<60;i++){const x=80+(i%8)*115.5,y=470+Math.floor(i/8)*106,on=i<n;g.fillStyle=on?C.red:'#2A2720';g.fillRect(x,y,104,94);txt(i+1,x+52,y+66,52,on?C.ink:C.mid);if(on){g.strokeStyle=C.ink;g.lineWidth=7;g.beginPath();g.moveTo(x+16,y+80);g.lineTo(x+88,y+14);g.stroke()}}}
function S7(t){const a=T.i[0]-.3;bg(C.red);rays(W/2,980,18,t*.03,'#B71C14',.7);src('Fuente: INE, datos a 1 de enero de 2025',C.bone);const s=lerp(1.2,1,eo(pr(t,a,.25)));g.save();g.translate(W/2,440);g.scale(s,s);txt('ACRACIA',0,0,200,C.bone,{ls:10});g.restore();grid(t,28,i=>.6+.4*pr(t,a+i*.02,.3),0,1)}
function S8(t){const[a,b]=T.j,w=a+(b-a)*.76,n=pr(t,w,.3);bg(C.petrol);rays(W/2,980,18,t*.03,C.teal,.28);src('Edad media por nombre (20 personas o más) · INE',C.bone);
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(70,300,940,130);txt('1',110,402,110,C.mid,{al:'left'});txt('ACRACIA',200,402,110,C.mid,{al:'left'});txt('87,4',970,402,110,C.mid,{al:'right'});
 g.fillStyle=n?C.must:C.bone;g.fillRect(70,450,940,170);txt('2',110,588,150,C.ink,{al:'left'});if(!n){for(let i=0;i<5;i++)txt('?',290+i*90,588,130,C.red,{a:.5+.5*Math.sin(t*8-i)})}else{const s=lerp(1.25,1,eo(n));g.save();g.translate(200,588);g.scale(s,s);txt('FRATERNIDAD',0,0,150,C.ink,{al:'left'});g.restore();txt('86,7',970,588,150,C.red,{al:'right'})}
 let i=0;for(let r=0;r<3;r++){const m=[8,9,8][r];for(let c=0;c<m;c++,i++){const k=back(pr(t,(n?w:a+1e9)+i*.012,.25));if(k<=0||!n)continue;const x=W/2+(c-(m-1)/2)*112,y=800+r*190;g.save();g.beginPath();g.rect(x-56,y-130,112,210);g.clip();face(x,y,.7*k,i+60,0,t);g.restore()}}
 if(!n){g.save();g.globalAlpha=.9;txt('?',W/2,1210,620,C.teal);g.restore()}else txt('25 MUJERES',W/2,1345,84,C.bone,{a:pr(t,w+.3,.3)})}
function S9(t){const a=T.l[0]-.35;bg(C.ink);rays(W/2,760,22,t*.05,'#24211A',1);const k=eo(pr(t,a,.4));
 g.save();g.beginPath();g.rect(0,0,W,1010);g.clip();ell(W/2,730,300*k,300*k,C.red);face(W/2,770,2.3*k,1,0,t,{cloth:C.must,smile:pr(t,a+2,.6)});g.restore();
 g.fillStyle=C.bone;g.fillRect(150,1000,780,150);const q=['Hortensia','Tomasa','Saturnino','Petra',''],i=Math.min(4,Math.floor(Math.max(0,t-a-.5)/.62));txt(q[i],W/2,1105,92,C.petrol,{f:'PF'});if(i==4&&(t*2%1)<.6){g.fillStyle=C.red;g.fillRect(W/2-3,1022,7,106)}
 txt('¿Y EN TU FAMILIA?',W/2,1290,140,C.must,{a:pr(t,a+1.2,.3)})}
const CAP=[['a',['En España','quedan'],['28 mujeres','veintiocho mujeres'],['con este nombre.']],['b',['Su edad media:'],['87 años.','ochenta y siete años']],['c',['Es el nombre'],['más envejecido'],['de todo el país.']],['e',['En griego:'],['sin gobierno.']],['f',['Nacieron, de media,'],['hacia 1937.','hacia mil novecientos treinta y siete ,,,'],['En plena Guerra Civil.']],['g',['En mayo del 38,','En mayo del treinta y ocho,,'],['el bando de Franco'],['prohibió los nombres'],['abstractos.','abstractos,,,'],['Como Libertad,','Como Libertad,,'],['o Democracia.']],['h',['Y en el 39,','Y en el treinta y nueve,,'],['dio 60 días','dio sesenta días'],['para cambiar'],['los ya inscritos.']],['i',['Pero estas 28 mujeres','Pero estas veintiocho mujeres'],['todavía se llaman así.']],['j',['¿Y el segundo nombre'],['más envejecido'],['de España?','de España,,,,'],['Fraternidad.']],['l',['Pregunta en casa:','Pregunta en casa,,,'],['¿qué nombre está'],['a punto de desaparecer'],['en tu familia?']]];
CAP[0].splice(1,1,['En España quedan']);
function caps(t){for(const[k,...ch]of CAP){const[a,b]=T[k];if(t<a-.05||t>b+.3)continue;const w=ch.map(c=>(c[1]||c[0]).replace(/,/g,'eee').length+1),S=w.reduce((x,y)=>x+y);let s=a;for(let i=0;i<ch.length;i++){const e=s+(b-a)*w[i]/S;if(t<e||i==ch.length-1){const q=eo(pr(t,s,.12));g.save();g.font=F(62,'Archivo',800);const m=g.measureText(ch[i][0]).width;g.translate(W/2,1462);g.scale(.9+.1*q,.9+.1*q);g.fillStyle='#0E0C09';g.beginPath();g.roundRect(-m/2-34,-62,m+68,104,14);g.fill();txt(ch[i][0],0,12,62,'#fff',{f:'Archivo',w:800});g.restore();return}s=e}}}
function draw(t){const c=[[S1,0],[S2,T.c[0]-.25],[S3,T.d[0]-.15],[S4,T.f[0]-.3],[S5,T.g[0]-.3],[S6,T.h[0]-.2],[S7,T.i[0]-.3],[S8,T.j[0]-.3],[S9,T.l[0]-.35]];let i=c.length-1;while(t<c[i][1])i--;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const z=1+.018*(t-c[i][1])/4;g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);c[i][0](t);g.restore();
 const n=c[i+1];if(n&&n[1]-t<.13&&i!=1){const q=1-(n[1]-t)/.13;g.fillStyle=[C.ink,0,C.petrol,C.bone,C.ink,C.red,C.petrol,C.ink][i];g.beginPath();g.moveTo(-200,H);g.lineTo(-200,H-H*1.25*q);g.lineTo(W+200,H-H*1.25*q+200);g.lineTo(W+200,H+300);g.fill()}
 caps(t);g.globalAlpha=.028;const f=Math.floor(t*6);g.drawImage(grain,-Math.floor(rnd(f)*200),-Math.floor(rnd(f+9)*200),1400,2300);g.globalAlpha=1}
window.init=async()=>{const j=await(await fetch('w_'+new URLSearchParams(location.search).get('v')+'/tl.json')).json();T=j.TL;X_=j.X;TK=j.TK;D=j.D;P=await(await fetch('pts.json')).json();g=document.querySelector('canvas').getContext('2d');grain=document.createElement('canvas');grain.width=700;grain.height=1150;const q=grain.getContext('2d'),d=q.createImageData(700,1150);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0);await Promise.all(['400 20px LG','400 20px PF','700 20px Archivo','800 20px Archivo'].map(f=>document.fonts.load(f)));return D};
window.shot=t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.94).slice(23)};
