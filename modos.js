'use strict';
/* Primórdia, segunda parte: dons, mutações, terreno, eventos, modos, códice e menu vivo.
   Carregado depois do index.html e usa as mesmas variáveis globais. */

/* ---------- registros gerais (valem para todas as linhagens) ---------- */
const COD=Object.assign({v:{},k:{},f:{}},load('prim.cod',{})),REC=load('prim.rec',{});
const FEITOS={mordidas:['Sem respirar','Coma 12 vezes em sequência'],guarda:['Passagem aberta','Vença um guardião'],mae:['Filha da caldeira','Vença a Mãe-Obsidiana'],esporos:['Só esporos','Vença a Mãe-Obsidiana sem boca de carne'],hostil:['Água fervendo','Vença a campanha no Hostil'],
 onda10:['Quebra-mar','Chegue à onda 10 da Maré'],onda20:['Rochedo','Chegue à onda 20 da Maré'],lava3:['Pés quentes','Aguente 3 minutos na Erupção'],fren:['Fome antiga','Faça 25000 pontos no Frenesi'],guar:['Cinco nomes','Vença todos os guardiões seguidos'],guar5:['Sem cerimônia','Faça isso em menos de 5 minutos'],
 dia3:['Hábito','Jogue o desafio do dia 3 dias seguidos'],seres:['Naturalista','Encontre todas as espécies'],pecas:['Corpo completo','Descubra todas as peças'],nivel3:['Lapidada','Leve uma peça ao nível 3'],grud:['Sai de mim','Solte 3 Carrapichos de uma vez'],poca:['Dona da poça','Vença uma partida em sala com amigos'],rival:['Rixa antiga','Vença a sua rival'],ninho:['Casa vazia','Destrua um ninho'],missoes:['Prestativa','Cumpra 15 missões na mesma linhagem'],ciclo:['De novo, do lodo','Comece um novo ciclo'],reliq:['Colecionadora','Encontre todas as relíquias'],abismo:['Sem fundo','Chegue à câmara 8 do Abismo'],fusao:['Duas em uma','Faça uma fusão'],ouro:['Brilho rápido','Alcance uma Dourada']};
const nF=()=>Object.keys(COD.f).length,padroes=()=>nF()>=9?2:nF()>=3?1:0,brilhos=()=>nF()>=12?3:nF()>=7?2:nF()>=5?1:0;
function feito(k){if(COD.f[k])return;COD.f[k]=1;store('prim.cod',COD);toast(`Feito: ${FEITOS[k][0]}. ${FEITOS[k][1]}.`,5000);FX.get()}
const semente=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mmss=v=>`${v/60|0}:${String(Math.floor(v%60)).padStart(2,'0')}`,sorteia=a=>{a=[...a];for(let i=a.length;i>1;){const j=random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- mutações ---------- */
const M=k=>net?0:S&&S.mut&&S.mut[k]||0;
function mutP(){P.hpM*=(1+.2*M('vig'))*(1+.04*H1('vida'));P.tv=(1+.1*M('vel'))*(1+.02*H1('nado'))*(run&&run.mods.tur?1.25:1);if(run&&run.mods.vid)P.hpM*=.5}
function ajuste(V,d,from,ang){if(from&&from.veu>0){d*=2;from.veu=0}if(from&&from.ven&&ang!=null)V.pois=3;if(net)return d;
 if(V.me)d*=.85**M('car');if(from&&from.me){d*=1+.2*M('for');if(random()<.18*M('cri')){d*=2;puff(V.x,V.y,12,48,190)}if(M('fri'))V.slow=max(V.slow||0,1.8)}return d}
function reflexo(V,d,from,ang){if(net)return;if(V.me&&from&&from.hp>0&&ang!=null&&M('esp'))hurt(from,d*.9*M('esp'),V);if(from&&from.me&&M('vam')&&!dead)P.hp=min(P.hpM,P.hp+d*.12*M('vam'))}
function cisto(V){if(!V.me||net||!M('fen'))return false;delete S.mut.fen;V.hp=V.hpM*.5;V.inv=2.5;ondas.push({x:V.x,y:V.y,r:V.R,m:260,l:.7,h:165});toast('O cisto se rompeu no seu lugar.');FX.up();return true}

/* ---------- dons (poderes ativos) ---------- */
let zonas=[],filh=[],tiros=[],iscas=[],ondas=[],rasgos=[],rochas=[],deco=[],evt=null,evT=50,col=null,breu=0,pm=0,run=null;
function zera(){zonas=[];filh=[];tiros=[];iscas=[];ondas=[];rasgos=[];rochas=[];deco=[];evt=col=null;evT=rnd(40,60);breu=pm=0;WR=1500;vidaZera()}
const alvos=c=>net?net.c.filter(o=>o&&o.pid!=c.pid&&!o.dead&&o.hp>0&&!(net.md&&lado(o)==lado(c))):c.me?npc.filter(n=>n.hp>0&&!n.preso&&!n.ami):dead?[]:[P];
/* fere os nós da Mãe-Obsidiana quando ela está aberta */
function ferirMae(px,py,r,d){const b=boss;if(!b||b.ph!=2||net)return false;let ok=false;d*=1+.2*M('for');for(let i=0;i<6;i++){const n=b.n[i],a=b.a+i*TAU/6,X=cos(a)*b.r,Y=sin(a)*b.r;if(n.hp<=0||hypot(X-px,Y-py)>r+33)continue;n.hp-=d;ok=true;b.fl=.1;puff(X,Y,8,24,150);if(n.hp<=0){FX.boom();if(b.n.every(q=>q.hp<=0)){win();return true}}}return ok}
function dom(c,k){const X=cos(c.a),Y=sin(c.a),R=c.R,fd=c.me?1+.3*nivD(k):1,pot=c.size**.6*fd;
 if(k=='pulso'){const m=215+R;ondas.push({x:c.x,y:c.y,r:R,m,l:.5,h:24});for(const o of alvos(c)){const dx=o.x-c.x,dy=o.y-c.y,d=hypot(dx,dy)||1;if(d<m+o.R){hurt(o,26*pot,c);const q=(1-d/(m+o.R+110))*640;o.vx+=dx/d*q;o.vy+=dy/d*q}}ferirMae(c.x,c.y,m,22);if(c.me)shake=max(shake,.4)}
 else if(k=='fenda'){const x0=c.x,y0=c.y;c.x+=X*290;c.y+=Y*290;const r=hypot(c.x,c.y),m=WR-40-R;if(r>m){c.x*=m/r;c.y*=m/r}if(c.net){c.nx=c.x;c.ny=c.y}c.inv=max(c.inv,.35);rasgos.push({x0,y0,x1:c.x,y1:c.y,l:.5});puff(x0,y0,12,265,130);puff(c.x,c.y,12,265,130);
  for(const o of alvos(c)){const t=clamp(((o.x-x0)*X+(o.y-y0)*Y)/290,0,1);if(hypot(x0+X*290*t-o.x,y0+Y*290*t-o.y)<o.R+16)hurt(o,16*pot,c)}}
 else if(k=='brasa')for(let i=-2;i<3;i++)tiros.push({x:c.x+X*R,y:c.y+Y*R,vx:cos(c.a+i*.17)*440,vy:sin(c.a+i*.17)*440,l:1.05,o:c,d:13*pot});
 else if(k=='casca')c.casca=2.8*fd;
 else if(k=='enxame')for(let i=0;i<5;i++)filh.push({o:c,x:c.x+cos(i*TAU/5)*R,y:c.y+sin(i*TAU/5)*R,f:i*TAU/5,a:0,l:9,cd:0,d:6*pot,h:c.g.h});
 else if(k=='remoinho')zonas.push({k,x:c.x+X*200,y:c.y+Y*200,r:230,l:4,o:c,d:5*pot,tk:.3});
 else if(k=='geada')zonas.push({k,x:c.x+X*110,y:c.y+Y*110,r:210,l:5,o:c,d:4*pot,tk:.3});
 else if(k=='veu')c.veu=5*fd;
 else if(k=='semente'){c.hp=min(c.hpM,c.hp+c.hpM*.15*fd);for(let i=0;i<14;i++){const a=i*2.4,r=R+30+i*9,q={x:c.x+cos(a)*r,y:c.y+sin(a)*r};if(!net)food.push({...q,k:0,v:1.6,s:random()*9,vx:0,vy:0});else if(net.host)poe(q.x,q.y,0,1.6)}ondas.push({x:c.x,y:c.y,r:R,m:170,l:.6,h:120})}
 else if(k=='muda'){iscas.push({me:1,x:c.x,y:c.y,a:c.a,R,size:.1,hp:1,st:{atk:0},g:c.g,all:c.all,o:c,l:6});c.veu=max(c.veu||0,1.2)}
 if(c.me||P&&hypot(c.x-P.x,c.y-P.y)<520)FX.dom(k)}
FX.dom=k=>({pulso:()=>{hiss(.5,240,.32);tone(82,.5,{to:38,v:.34,a:.01})},fenda:()=>{hiss(.24,820,.16);tone(230,.24,{to:610,v:.08,a:.02})},brasa:()=>{for(let i=0;i<4;i++)toca('p2',{r:.8+i*.12,v:.35,at:i*.03,f:2400});hiss(.25,480,.16)},casca:()=>[880,1318,1760].forEach((f,i)=>tone(f,.9,{at:i*.04,v:.06,a:.01})),
 enxame:()=>{for(let i=0;i<7;i++)toca(bolha(),{r:rnd(1.3,1.9),v:.3,at:i*.05})},remoinho:()=>{hiss(1.6,330,.2);tone(120,1.4,{to:60,v:.14,a:.2})},geada:()=>[1046,1396,1568,2093].forEach((f,i)=>tone(f,1.2,{at:i*.07,v:.045,a:.02})),veu:()=>{hiss(.7,420,.12);tone(340,.7,{to:150,v:.08,a:.08})},
 semente:()=>[392,494,587,784].forEach((f,i)=>{tone(f,.5,{at:i*.08,v:.08,a:.02});toca('p1',{r:1+i*.1,v:.3,at:i*.08})}),muda:()=>{toca('p3',{r:.5,v:.6});hiss(.3,700,.12)}})[k]();
const recarga=k=>DOM[k].cd*(1-.18*M('rec'))*(1-.03*H1('rec'))*(1-.1*nivD(k));
function lanca(c,k){dom(c,k);if(net&&net.host)net.ev.push(['d',c.pid,DK.indexOf(k),Math.round(c.a*100)])}
function usaDom(i){if(mode!='jogo'||dead>0||!P||P.hp<=0||net&&net.ph)return;const k=S.eq&&S.eq[i];if(!k||P.pc[i]>0)return;P.pc[i]=recarga(k);if(net&&!net.host){net.dp[i]++;return}lanca(P,k);fusUso();if(R1('eco')&&random()<.25)P.pc[i]=.4}
function solta(){const g=npc.filter(n=>n.preso);for(const n of g){n.preso=0;n.rest=3.5;const a=atan2(n.y-P.y,n.x-P.x);n.x+=cos(a)*20;n.y+=sin(a)*20;n.vx=cos(a)*620;n.vy=sin(a)*620;hurt(n,14,P)}if(g.length>2)feito('grud')}
/* tudo que os dons deixam na água; no online o convidado só desenha, quem fere é o anfitrião */
function dons(dt){
 zonas=zonas.filter(z=>{z.l-=dt;z.tk-=dt;const bate=z.tk<=0;if(bate)z.tk=.4;for(const o of alvos(z.o)){const dx=z.x-o.x,dy=z.y-o.y,d=hypot(dx,dy)||1;if(d>z.r+o.R*.4)continue;if(z.k=='geada')o.slow=.35;if(z.k=='remoinho'&&!o.gd){const f=135*dt/max(.8,o.size);o.x+=dx/d*f;o.y+=dy/d*f}if(bate)hurt(o,z.d,z.o)}
  if(z.k=='remoinho')for(const f of food){const d=hypot(z.x-f.x,z.y-f.y);if(d<z.r&&d>14){f.x+=(z.x-f.x)*dt*1.5;f.y+=(z.y-f.y)*dt*1.5}}if(bate)ferirMae(z.x,z.y,z.r*.7,z.d);return z.l>0});
 filh=filh.filter(f=>{f.l-=dt;f.cd-=dt;const o=f.o;let t=null,b=380;for(const q of alvos(o)){if(q.veu>0)continue;const d=hypot(q.x-o.x,q.y-o.y)-q.R;if(d<b){b=d;t=q}}if(boss&&boss.ph==2&&!t)for(let i=0;i<6;i++)if(boss.n[i].hp>0){const a=boss.a+i*TAU/6,q={x:cos(a)*boss.r,y:sin(a)*boss.r,R:20},d=hypot(q.x-o.x,q.y-o.y);if(d<b){b=d;t=q}}
  const g=t||{x:o.x+cos(f.f+T*2.2)*(o.R+34),y:o.y+sin(f.f+T*2.2)*(o.R+34),R:0},dx=g.x-f.x,dy=g.y-f.y,d=hypot(dx,dy)||1;f.a=atan2(dy,dx);const v=min(d*5,300)*dt;f.x+=dx/d*v;f.y+=dy/d*v;
  if(t&&d<t.R+13&&f.cd<=0){f.cd=.55;if(t.hp!=null)hurt(t,f.d,o);else ferirMae(f.x,f.y,8,f.d)}return f.l>0&&!o.dead&&(o.hp>0)});
 tiros=tiros.filter(t=>{t.x+=t.vx*dt;t.y+=t.vy*dt;t.l-=dt;if(naRocha(t.x,t.y,0)){puff(t.x,t.y,4,24,60,.4);return false}for(const o of alvos(t.o))if(hypot(o.x-t.x,o.y-t.y)<o.R+8){hurt(o,t.d,t.o);puff(t.x,t.y,5,24,90,.5);return false}if(ferirMae(t.x,t.y,8,t.d))return false;return t.l>0});
 iscas=iscas.filter(i=>(i.l-=dt)>0);ondas=ondas.filter(o=>(o.l-=dt)>0);rasgos=rasgos.filter(r=>(r.l-=dt)>0)}

/* ---------- terreno: colunas de basalto e vida presa ao fundo ---------- */
const naRocha=(px,py,m)=>rochas.some(q=>hypot(q.x-px,q.y-py)<q.r+m);
const desvia=(c,w)=>{for(const q of rochas){const dx=q.x-c.x,dy=q.y-c.y;if(abs(dx)<190+c.R&&abs(dy)<190+c.R&&hypot(dx,dy)<q.r+c.R+55){const b=atan2(dy,dx),k=norm(w-b);if(abs(k)<1)return b+(k<0?-1:1)*1.4}}return w};
const foraRocha=p=>{for(const q of rochas){const dx=p.x-q.x,dy=p.y-q.y,d=hypot(dx,dy)||1;if(d<q.r+12){p.x=q.x+dx/d*(q.r+14);p.y=q.y+dy/d*(q.r+14)}}return p};
function terreno(sd,n=9+(S.stage||0)*2){const r=semente(sd);rochas=[];deco=[];for(let i=0;i<n*8&&rochas.length<n;i++){const a=r()*TAU,d=Math.sqrt(r())*(WR-170),R=46+r()*62,q={x:cos(a)*d,y:sin(a)*d,r:R,h:[],s:r()*9};
  const livre=hypot(q.x,q.y)>480&&vents.every(v=>hypot(v.x-q.x,v.y-q.y)>R+210)&&rochas.every(o=>hypot(o.x-q.x,o.y-q.y)>o.r+R+90);const tons=[r(),r(),r(),r(),r(),r(),r()];if(!livre)continue;
  for(let j=0;j<7;j++){const b=j*TAU/6+.52,k=j<6?R*.6:0;q.h.push([cos(b)*k,sin(b)*k,R*.36*(.88+tons[j]*.22),tons[j]])}rochas.push(q)}
 for(let i=0;i<WR/19;i++){const a=r()*TAU,d=Math.sqrt(r())*(WR-60);deco.push({x:cos(a)*d,y:sin(a)*d,k:r()*3|0,z:.7+r()*.8,s:r()*9,a:r()*TAU})}}
function corpo(c,dt){for(const q of rochas){const dx=c.x-q.x,dy=c.y-q.y,m=q.r+c.R*.85;if(abs(dx)<m&&abs(dy)<m){const d=hypot(dx,dy)||1;if(d<m){c.x=q.x+dx/d*m;c.y=q.y+dy/d*m;const v=(c.vx*dx+c.vy*dy)/d;if(v<0){c.vx-=dx/d*v;c.vy-=dy/d*v}}}}
 if(evt&&evt.k=='corrente'&&!c.gd){c.x+=cos(evt.a)*62*dt;c.y+=sin(evt.a)*62*dt}
 if(c.pc){c.pc[0]-=dt;c.pc[1]-=dt}if(c.st.reg&&c.hp>0)c.hp=min(c.hpM,c.hp+c.hpM*c.st.reg*dt);if(c.pois>0){const q=c.hpM*.035*dt;if(c.hp>q+1)c.hp-=q}}
function hexa(c,px,py,r,g=0){c.beginPath();for(let i=0;i<6;i++)c.lineTo(px+cos(i*TAU/6+g)*r,py+sin(i*TAU/6+g)*r);c.closePath()}
const TOM=[165,72,262,345,20];
function fundo(vis){const h=TOM[S.stage]??165;x.lineCap='round';
 for(const d of deco)if(vis(d,90)){const z=d.z;if(d.k==0){x.lineWidth=3.2*z;for(let i=0;i<5;i++){const a=d.a+i*1.25,s=sin(T*.9+d.s+i)*.35;x.beginPath();x.moveTo(d.x,d.y);x.quadraticCurveTo(d.x+cos(a)*24*z,d.y+sin(a)*24*z,d.x+cos(a+s)*50*z,d.y+sin(a+s)*50*z);x.strokeStyle=`hsla(${h+i*7},45%,42%,.32)`;x.stroke();glow(x,d.x+cos(a+s)*50*z,d.y+sin(a+s)*50*z,9*z,h+20,.4)}}
  else if(d.k==1){x.lineWidth=1.4;x.strokeStyle=`hsla(${h+30},50%,62%,.24)`;for(let i=0;i<8;i++){const a=d.a+i*.24;x.beginPath();x.moveTo(d.x,d.y);x.lineTo(d.x+cos(a)*46*z,d.y+sin(a)*46*z);x.stroke()}for(let k=1;k<4;k++){x.beginPath();x.arc(d.x,d.y,k*15*z,d.a,d.a+1.68);x.stroke()}}
  else{for(let i=0;i<3;i++){const a=d.s+i*2.1,r=(9+i*4)*z;x.beginPath();x.arc(d.x+cos(a)*17*z,d.y+sin(a)*17*z,r,0,TAU);x.fillStyle=`hsla(${h-20},40%,24%,.4)`;x.fill();x.lineWidth=1.5;x.strokeStyle=`hsla(${h},50%,60%,.26)`;x.stroke();x.beginPath();x.arc(d.x+cos(a)*17*z,d.y+sin(a)*17*z,r*.45,0,TAU);x.stroke()}}}
 for(const q of rochas)if(vis(q,q.r+30)){glow(x,q.x,q.y,q.r*1.55,14,.16+.05*sin(T+q.s));for(const[a,b,r,t]of q.h){hexa(x,q.x+a,q.y+b+7,r);x.fillStyle='#0c0709';x.fill();hexa(x,q.x+a,q.y+b,r);const l=11+t*9;x.fillStyle=`hsl(340,14%,${l}%)`;x.fill();x.lineWidth=1.6;x.strokeStyle=t>.62?`rgba(255,122,60,${.3+.25*sin(T*1.3+t*20)})`:`hsla(20,18%,${l+17}%,.8)`;x.stroke();hexa(x,q.x+a-r*.08,q.y+b-r*.1,r*.62);x.strokeStyle=`hsla(20,18%,${l+12}%,.35)`;x.stroke()}}
 for(const z of zonas)if(vis(z,z.r)){const f=min(1,z.l*2);if(z.k=='geada'){glow(x,z.x,z.y,z.r*1.1,200,.5*f);x.strokeStyle=`rgba(205,240,255,${.4*f})`;x.lineWidth=1.6;for(let i=0;i<9;i++){const a=i*TAU/9+z.x,r=z.r*(.5+.42*sin(i*2.7)**2);x.beginPath();x.moveTo(z.x+cos(a)*r*.25,z.y+sin(a)*r*.25);x.lineTo(z.x+cos(a)*r,z.y+sin(a)*r);for(const s of[-.5,.5]){const X=z.x+cos(a)*r*.66,Y=z.y+sin(a)*r*.66;x.moveTo(X,Y);x.lineTo(X+cos(a+s)*r*.24,Y+sin(a+s)*r*.24)}x.stroke()}}
   else if(z.k=='remoinho'){x.lineWidth=3;for(let i=0;i<5;i++){x.beginPath();for(let j=0;j<16;j++){const r=z.r*(1-j/16),a=T*-3+i*TAU/5+j*.24;x.lineTo(z.x+cos(a)*r,z.y+sin(a)*r)}x.strokeStyle=`rgba(150,225,255,${.3*f})`;x.stroke()}glow(x,z.x,z.y,46,200,.7*f)}
   else glow(x,z.x,z.y,z.r*1.5,16,.7*f)}
 for(const i of iscas)if(vis(i,60)){x.save();x.globalAlpha=min(.6,i.l*.5);x.translate(i.x,i.y);x.rotate(i.a+sin(T*2)*.06);drawCell(x,i.g,i.all,i.R,{glow:.2});x.restore()}
 vidaFundo(vis);if(col)andarilhaDes()}
function frente(vis){vidaFrente(vis);
 for(const c of[P,...npc])if(c.casca>0&&vis(c,80)){x.save();x.translate(c.x,c.y);x.rotate(T*.4);hexa(x,0,0,c.R*1.75);x.fillStyle='rgba(190,240,255,.16)';x.fill();x.lineWidth=2.5;x.strokeStyle='rgba(225,250,255,.85)';x.stroke();for(let i=0;i<6;i++){x.beginPath();x.moveTo(0,0);x.lineTo(cos(i*TAU/6)*c.R*1.75,sin(i*TAU/6)*c.R*1.75);x.lineWidth=1;x.strokeStyle='rgba(225,250,255,.3)';x.stroke()}x.restore()}
 for(const c of[P,...npc])if(c.slow>0&&!c.preso&&vis(c,60))glow(x,c.x,c.y,c.R*1.9,205,.5);
 for(const o of ondas){const f=o.l/.5,r=lerp(o.m,o.r,clamp(f,0,1)**2);x.beginPath();x.arc(o.x,o.y,r,0,TAU);x.lineWidth=2+12*min(1,f);x.strokeStyle=`hsla(${o.h},95%,68%,${.75*min(1,f)})`;x.stroke()}
 for(const r of rasgos){x.beginPath();x.moveTo(r.x0,r.y0);x.lineTo(r.x1,r.y1);x.lineWidth=30*r.l;x.strokeStyle=`rgba(200,170,255,${r.l})`;x.stroke();x.lineWidth=8*r.l;x.strokeStyle=`rgba(255,250,255,${r.l*1.6})`;x.stroke()}
 for(const f of filh){x.save();x.translate(f.x,f.y);x.rotate(f.a);glow(x,0,0,20,f.h,.7);x.beginPath();x.ellipse(0,0,9,6.5,0,0,TAU);x.fillStyle=`hsla(${f.h},70%,50%,.8)`;x.fill();x.lineWidth=1.4;x.strokeStyle=`hsl(${f.h},90%,82%)`;x.stroke();x.beginPath();x.moveTo(-8,0);x.quadraticCurveTo(-15,sin(T*16+f.f)*6,-21,sin(T*16+f.f+1)*5);x.stroke();x.restore()}
 for(const t of tiros){glow(x,t.x,t.y,24,20,.95);x.beginPath();x.arc(t.x,t.y,5,0,TAU);x.fillStyle='#ffe3b8';x.fill()}
 if(evt&&evt.k=='corrente'){x.lineWidth=1.4;for(let i=0;i<26;i++){const l=W/cam.z+300,p=(i*377.7+T*(210+i%5*60))%l-l/2,q=((i*211.3)%1000/1000-.5)*(W+H)/cam.z,a=evt.a,X=cam.x+cos(a)*p-sin(a)*q,Y=cam.y+sin(a)*p+cos(a)*q;x.beginPath();x.moveTo(X,Y);x.lineTo(X-cos(a)*46,Y-sin(a)*46);x.strokeStyle='rgba(255,215,180,.17)';x.stroke()}}}
/* apagão: só se vê o que está perto; ocelos alargam o clarão */
function escuro(){if(breu<.01)return;const r=min(W,H)*(.23+.045*min(4,P.st.eye)),X=(P.x-cam.x)*cam.z+W/2,Y=(P.y-cam.y)*cam.z+H/2,g=x.createRadialGradient(X,Y,r*.35,X,Y,r*1.75);g.addColorStop(0,'rgba(5,2,8,0)');g.addColorStop(1,`rgba(5,2,8,${.95*breu})`);x.fillStyle=g;x.fillRect(0,0,W,H);
 for(const n of npc){if(n.veu>0||n.sp&&n.sp.ia=='embosca'&&!(n.desp>0))continue;glow(x,(n.x-cam.x)*cam.z+W/2,(n.y-cam.y)*cam.z+H/2,15*cam.z,n.g.h,.5*breu)}for(const c of crys)glow(x,(c.x-cam.x)*cam.z+W/2,(c.y-cam.y)*cam.z+H/2,18,185,.6*breu)}

/* ---------- eventos da poça ---------- */
const EVT={chuva:[10,'Chuva de esporos. Aproveite.'],corrente:[13,'Uma corrente quente arrasta a poça.'],apagao:[17,'As brasas se apagam. Fique perto da sua luz.'],colosso:[34,'Uma Andarilha atravessa a poça. Saia do caminho e recolha o rastro.'],plumas:[12,'Maré quente. O chão está fervendo.']};
function evento(k){evt={k,t:EVT[k][0],a:random()*TAU,c:0};toast(EVT[k][1],4500);if(k=='colosso'){const a=random()*TAU;col={a,t:0,o:rnd(-300,300),g:0};FX.boom()}else if(k=='apagao')tone(150,2,{to:44,v:.25,a:.1});else if(k=='corrente')hiss(2.4,360,.2);else FX.glass();vidaEvento(k)}
const segm=(c,i)=>{const s=c.t*135-WR-260-i*74,p=c.o+sin(s*.0052)*130;return{x:cos(c.a)*s-sin(c.a)*p,y:sin(c.a)*s+cos(c.a)*p,r:i?82-i*5.2:88}};
function eventos(dt){const esc=evt&&evt.k=='apagao'||run&&run.mods.esc?1:pas().breu?.85:0;breu+=(esc-breu)*min(1,dt*1.6);
 if(!evt){if(run&&(run.b=='erup'||run.b=='guar'||run.b=='vive'||run.b=='riva')||guard||boss||adv>0||dead||tip<9)return;if((evT-=dt)<=0)evento(pick(Object.keys(EVT)));if((run&&run.mods.cor||pas().cor)&&!evt)evt={k:'corrente',t:20,a:random()*TAU,c:0};return}
 evt.t-=dt;evt.c-=dt;const e=evt;
 if(e.k=='chuva'&&e.c<=0){e.c=.11;const p=foraRocha({x:P.x+rnd(-520,520),y:P.y+rnd(-380,380)});if(hypot(p.x,p.y)<WR-70)food.push({...p,k:0,v:1.6,s:random()*9,vx:0,vy:0})}
 if(e.k=='plumas'&&e.c<=0){e.c=.55;const p={x:P.x+rnd(-420,420),y:P.y+rnd(-330,330)};plumes.push({...p,r:rnd(60,100),t:3.5,tmp:1})}
 if(e.k=='colosso'&&col){col.t+=dt;col.g-=dt;for(let i=0;i<11;i++){const s=segm(col,i);for(const c of dead?npc:[P,...npc]){if(c.gd||c.preso)continue;const dx=c.x-s.x,dy=c.y-s.y,d=hypot(dx,dy)||1;if(d<s.r+c.R*.8){hurt(c,15,null);c.x=s.x+dx/d*(s.r+c.R*.8);c.y=s.y+dy/d*(s.r+c.R*.8)}}}
  const f=segm(col,11);if(col.g<=0&&hypot(f.x,f.y)<WR-60){col.g=.42;food.push({x:f.x+rnd(-30,30),y:f.y+rnd(-30,30),vx:0,vy:0,k:random()<.6?1:0,v:2.6,s:random()*9,l:40})}}
 if(e.t<=0){evt=col=null;evT=rnd(55,85)}}
function andarilhaDes(){for(let i=10;i>=0;i--){const s=segm(col,i),n=segm(col,i+1),a=atan2(s.y-n.y,s.x-n.x);x.save();x.translate(s.x,s.y);x.rotate(a);for(const l of[-1,1]){x.beginPath();x.moveTo(0,l*s.r*.8);x.quadraticCurveTo(-s.r*.5,l*s.r*1.5,-s.r*(1.1+.2*sin(T*2.4-i*.8+l)),l*s.r*(1.5+.18*sin(T*2.4-i*.8)));x.lineWidth=s.r*.1;x.strokeStyle='#4a3242';x.stroke()}
  x.beginPath();x.ellipse(0,0,s.r*.78,s.r,0,0,TAU);x.fillStyle='#1b1119';x.fill();x.lineWidth=5;x.strokeStyle='#59414f';x.stroke();for(let k=-1;k<2;k++){x.beginPath();x.ellipse(-s.r*.08,k*s.r*.42,s.r*.3,s.r*.09,0,0,TAU);x.fillStyle=`hsl(${28+k*8},95%,${58+10*sin(T*3-i*.6)}%)`;x.fill()}glow(x,0,0,s.r*1.1,24,.3);
  if(!i){for(const l of[-1,1]){x.beginPath();x.moveTo(s.r*.55,l*s.r*.35);x.quadraticCurveTo(s.r*1.6,l*s.r*.9,s.r*1.75,l*s.r*(.25+.12*sin(T*2)));x.lineWidth=11;x.strokeStyle='#59414f';x.stroke()}}x.restore()}}

/* ---------- seres com comportamento próprio ---------- */
const manso=o=>o.sp&&(o.sp.ia=='foge'||o.sp.ia=='cardume'||o.sp.ia=='cura');
const visivel=()=>!dead&&!(P.veu>0);
const isca=(n,r)=>iscas.find(i=>hypot(i.x-n.x,i.y-n.y)<r);
function cacada(n){if(n.sp.ia=='foge'){if(!n.fl&&P.st.isca&&!dead&&hypot(P.x-n.x,P.y-n.y)<300){n.tx=P.x;n.ty=P.y}return}const i=isca(n,600);if(i){n.tg=i;n.fl=null}else if(n.fero&&visivel()){n.tg=P;n.fl=null}}
const XIA={
 cardume(n,dt){let ax=0,ay=0,cx=0,cy=0,k=0;for(const o of npc)if(o!=n&&o.gr==n.gr){cx+=o.x;cy+=o.y;ax+=cos(o.a);ay+=sin(o.a);k++;const d=hypot(o.x-n.x,o.y-n.y);if(d<26){cx-=(o.x-n.x)*6;cy-=(o.y-n.y)*6}}
  let dx=cos(n.rumo??=n.a),dy=sin(n.rumo);n.rumo+=rnd(-1,1)*dt;if(k){dx+=ax/k*1.2+(cx/k-n.x)*.012;dy+=ay/k*1.2+(cy/k-n.y)*.012}if(hypot(n.x,n.y)>WR-200){dx-=n.x/WR*4;dy-=n.y/WR*4;n.rumo=atan2(-n.y,-n.x)}
  let m=.7;for(const o of[...(dead?[]:[P]),...npc])if(!manso(o)&&o.size>n.size*1.3){const d=hypot(o.x-n.x,o.y-n.y);if(d<150){dx+=(n.x-o.x)/d*5;dy+=(n.y-o.y)/d*5;m=1.25}}swim(n,atan2(dy,dx),m,dt)},
 embosca(n,dt){n.desp=(n.desp||0)-dt;const t=isca(n,200)||(visivel()?P:null),d=t?hypot(t.x-n.x,t.y-n.y):1e9;if(n.desp<=-1.4&&d<n.R+P.R+88){n.desp=1.7;n.dash=.42;n.a=atan2(t.y-n.y,t.x-n.x);hiss(.2,700,.16)}if(n.desp>0&&t)swim(n,atan2(t.y-n.y,t.x-n.x),.9,dt);else swim(n,null,0,dt)},
 cospe(n,dt){const t=isca(n,480)||(visivel()&&hypot(P.x-n.x,P.y-n.y)<(n.fero?3000:470)?P:null);n.cu=(n.cu??rnd(1,2.6))-dt;if(!t){think(n,dt);return}const d=hypot(t.x-n.x,t.y-n.y),w=atan2(t.y-n.y,t.x-n.x);swim(n,d<230?w+PI:d>340?w:w+1.35,d<230?1:.6,dt);
  if(n.cu<=.35)n.wind=.1;if(n.cu<=0&&d<460){n.cu=2.6;n.wind=0;for(const k of[-.13,.13])shards.push({x:n.x+cos(w)*n.R*1.4,y:n.y+sin(w)*n.R*1.4,vx:cos(w+k)*215,vy:sin(w+k)*215,l:2.3,d:9});hiss(.18,1200,.12)}else if(n.cu<=0)n.cu=.6},
 gruda(n,dt){n.rest-=dt;if(n.preso){if(dead){n.preso=0;return}n.x=P.x+cos(P.a+n.pa)*P.R*1.12;n.y=P.y+sin(P.a+n.pa)*P.R*1.12;n.a=norm(P.a+n.pa+PI);P.slow=.12;const q=P.hpM*.011*dt;if(P.hp>q+1)P.hp-=q;if(random()<dt*3)puff(n.x,n.y,2,350,40,.4);for(const k of['inv','flash','slow'])if(n[k]>0)n[k]-=dt;return}
  const d=hypot(P.x-n.x,P.y-n.y);if(visivel()&&n.rest<=0&&d<430){swim(n,atan2(P.y-n.y,P.x-n.x),1.15,dt);if(d<P.R+n.R+3&&!(P.dash>0)&&!(P.casca>0)){n.preso=1;n.pa=norm(atan2(n.y-P.y,n.x-P.x)-P.a);toast('Um Carrapicho grudou em você. Use o impulso para soltar.',2600);FX.gel()}}else think(n,dt)}};
function pensa(n,dt){if(run&&!n.mo){n.mo=1;const m=run.mods;if(m.gig){n.size*=1.3;n.R*=1.3;n.hpM*=1.3;n.hp=n.hpM}if(m.vid)n.hp=n.hpM*=.5;if(m.tur)n.tv=1.25}
 const nome=n.sp&&n.sp.n;if(nome&&!COD.v[nome]&&!dead&&hypot(n.x-P.x,n.y-P.y)<380&&(n.sp.ia!='embosca'||n.desp>0)){COD.v[nome]=1;store('prim.cod',COD);if(SPC.every(s=>COD.v[s.n]))feito('seres')}
 if(n.gd)thinkG(n,dt);else(XIA[n.sp.ia]||think)(n,dt)}
/* a Falsa-flor parece um punhado de esporos até você chegar perto */
function disfarce(n){if(n.fx=='ninho')return ninhoDes(n);if(!n.sp||n.sp.ia!='embosca'||n.desp>0||n.hp<n.hpM)return false;x.save();x.globalAlpha=.13;x.translate(n.x,n.y);x.rotate(n.a);drawCell(x,n.g,n.all,n.R,{glow:0});x.restore();for(let i=0;i<5;i++){const a=n.sd+i*1.26+T*.2,X=n.x+cos(a)*n.R*.75,Y=n.y+sin(a)*n.R*.75;glow(x,X,Y,15,144,.5);x.beginPath();x.arc(X,Y,3.2,0,TAU);x.fillStyle='#c9ffd0';x.fill()}return true}
function abate(V){if(!V.sp)return;if(V.by&&V.by.me){COD.k[V.sp.n]=(COD.k[V.sp.n]||0)+1;if(V.gd)feito('guarda');if(run&&run.b=='fren')runPonto(20*V.size,1)}}
const povo=()=>npc.reduce((s,n)=>s+(n.sp.ia=='cardume'?.3:n.gd||n.fx?0:1),0),limite=()=>run?run.lim:boss?9:20+(pas().lim||0);
function nasce(i,size,ex={}){const sp=SPC[i],g={...sp.g,h:(sp.g.h+rnd(-14,14)+360)%360},n=mk(g,size,ex.at||spot(560,WR-90),{sp,tier:0,ai:0,rest:0,wind:0,tx:0,ty:0,...ex});npc.push(n);return n}
function turma(n){n.gr=random();for(let i=0;i<5;i++)nasce(8,n.size*rnd(.85,1.1),{at:{x:n.x+rnd(-60,60),y:n.y+rnd(-60,60)},gr:n.gr,a:n.a})}

/* passo extra das partidas offline */
let guardaT=0;
function mais(dt){dons(dt);eventos(dt);if(mode!='jogo'||dead)return;
 if(M('reg'))P.hp=min(P.hpM,P.hp+P.hpM*.008*M('reg')*dt);if(P.dash>0&&M('ras')&&(P.rt=(P.rt||0)-dt)<=0){P.rt=.06;zonas.push({k:'calor',x:P.x-P.vx*.05,y:P.y-P.vy*.05,r:34,l:2.4,o:P,d:9,tk:0})}
 const im=130*M('ima')+100*(P.st.isca||0);if(im)for(const f of food){const dx=P.x-f.x,dy=P.y-f.y,d=hypot(dx,dy);if(d<im&&d>P.R){f.x+=dx/d*95*dt;f.y+=dy/d*95*dt}}
 if((guardaT-=dt)<=0){guardaT=.6;food.forEach(foraRocha);crys.forEach(foraRocha);if(combo>=12)feito('mordidas')}}
const tensao=()=>P&&!net&&mode=='jogo'&&npc.some(n=>n.tg==P&&!manso(n)&&hypot(n.x-P.x,n.y-P.y)<420);

/* ---------- escolha entre três: dom ou mutação ---------- */
let esco=null;
function escolha(tipo,cb,de){if(!de)sorteios=0;if(tipo=='pas'||tipo=='rel'){const l=itens(tipo);if(!l.length){cb();return}esco={it:l,cb,t:T}}else if(tipo=='mut'){const it=cartas();if(!it.length){S.min+=10;S.pend=false;cb();return}esco={it,cb,t:T,d:0}}else{const d=tipo=='dom'?sorteia(DK.filter(k=>!S.pw.includes(k))).slice(0,3).map(k=>({k,...DOM[k]})):[],m=cartas().filter(q=>!q.fus).slice(0,3-d.length),it=[...d,...m];if(!it.length){S.pend=false;cb();return}
 esco={it,cb,t:T,d:d.length}}esco.tipo=tipo;go('escolha');FX.up();botoesUp(tipo);const it=esco.it,pa=(tipo=='pas'||tipo=='rel')&&titulo(tipo);$('#eT').textContent=pa?pa[0]:esco.d?'Um dom desperta':run?'Seu corpo pode mudar':`Nível ${S.nv||0}: seu corpo pode mudar`;$('#eS').textContent=pa?pa[1]:esco.d?'Escolha o poder que esta linhagem vai guardar.':'Escolha uma mutação.';
 $('#eL').replaceChildren(...it.map((q,i)=>{const t=rotulo(q),b=el('button','cel'+(q.fus?' fus':q.up?' up':q.rar?' rar':'')),c=el('canvas');b.append(c,...(t?[el('em','',t)]:[]),el('strong','',nomeCarta(q)),el('span','',textoCarta(q)));b.onclick=()=>pega(i);return b}))}
function pega(i){if(!esco||mode!='escolha')return;const q=esco.it[i],cb=esco.cb;if(!q)return;esco=null;if(q.pas)S.pas=q.k;else if(q.rel)pegaRel(q.k);else if(q.up)sobeDom(q.k);else if(DOM[q.k]){S.pw.push(q.k);if(S.eq.length<2)S.eq.push(q.k)}else if(q.fus){S.fu={...(S.fu||{}),[q.k]:1};feito('fusao')}else pegaMut(q);if(P)P.inv=max(P.inv,1.2);
 S.pend=false;FX.get();save();cb()}

/* ---------- modos ---------- */
const MODOS={mare:{n:'Maré',h:200,d:'Ondas de caçadores, cada uma maior que a última. A cada 5 ondas chega um guardião.',r:v=>`onda ${v}`},erup:{n:'Erupção',h:14,d:'A lava fecha a poça aos poucos. Coma, desvie e aguente o quanto puder.',r:mmss},fren:{n:'Frenesi',h:130,d:'Três minutos para pontuar. Comer e vencer em sequência multiplica tudo.',r:v=>`${v} pontos`},
 guar:{n:'Guardiões',h:270,d:'Os quatro guardiões e a Mãe-Obsidiana, um atrás do outro. Vale o menor tempo.',r:mmss},dia:{n:'Desafio do dia',h:46,d:'',r:v=>v},vive:{n:'Viveiro',h:165,d:'Sem regras. Crie seres, teste formas e provoque eventos.',r:v=>v}};
const MODS={gig:'gigantes',vid:'todos frágeis',tur:'água veloz',esc:'escuridão',cor:'corrente sem fim',far:'fartura'};
/* forma de arena: usa o que você já descobriu em qualquer linhagem */
const cru=(k,g)=>{const o=load(k,{});return Object.assign(clean({name:'Arena',g:o.g||g,stage:4,min:170,unl:KEYS,pw:DK,eq:o.eq||['pulso','fenda'],mut:{},diff:1})||clean({name:'Arena',g,stage:4,min:170,unl:KEYS,pw:DK,eq:['pulso','fenda'],mut:{},diff:1}),{run:1})};
const base0=()=>G([1.15,1,1.05,1,1.1],165,1,[['tromba',0],['agulha',.6],['cilio',1.6],['fita',2.75]]),AR=cru('prim.arena',base0()),VV=cru('prim.vive',base0());VV.min=9999;VV.name='Viveiro';
function arena(){AR.unl=[...new Set(['filtro','anel','tromba','fita','cilio','agulha','placa',...SL.flatMap(s=>s?s.unl:[])])];AR.pw=[...new Set(['pulso','fenda',...SL.flatMap(s=>s?s.pw:[])])];AR.g.p=AR.g.p.filter(p=>AR.unl.includes(p.t));if(!AR.g.p.some(p=>PART[p.t].k=='boca'))AR.g=base0();AR.eq=AR.eq.filter(k=>AR.pw.includes(k));if(!AR.eq.length)AR.eq=['pulso','fenda'];AR.stage=4;AR.min=170}
const hoje=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function desafio(){const r=semente([...hoje()].reduce((s,c)=>Math.imul(s,31)+c.charCodeAt(0)|0,7)),um=a=>a[r()*a.length|0],b=um(['mare','erup','fren']),ms=Object.keys(MODS).sort(()=>r()-.5).slice(0,2),pt=['agulha','placa','cilio','fita','arco','ocelo','enxofre','leque','esporao','broto'];
 const g=refit({s:Array.from({length:5},()=>.8+r()*.6),h:r()*360|0,pat:r()*5|0,b:0,p:[{t:um(['filtro','anel','tromba']),a:0,l:2},...Array.from({length:7},()=>({t:um(pt),a:.4+r()*2.7,l:1+(r()>.6)}))]},7),k=[...DK].sort(()=>r()-.5).slice(0,2);return{b,m:Object.fromEntries(ms.map(q=>[q,1])),g,eq:k}}
function modos(){if(run){if(run.k=='vive'&&S.run){VV.g=S.g;VV.eq=S.eq;S=VV;save()}run=null;limpa();P=null}S=SL[cur];arena();go('modos');$('#mL').replaceChildren(...Object.keys(MODOS).map(k=>{const b=el('button','lente'),c=el('canvas');c.dataset.k=k;b.append(c,el('span','',MODOS[k].n));b.onclick=()=>{FX.ui();mostra(k)};b.ondblclick=()=>jogar(k);b.dataset.k=k;return b}));mostra(modos.k||'mare')}
function mostra(k){modos.k=k;document.querySelectorAll('.lente').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==k));const m=MODOS[k],r=REC[k];$('#mN').textContent=m.n;let d=m.d,t=r?`Seu recorde: ${m.r(r)}.`:'Ainda sem recorde.';
 if(k=='dia'){const q=desafio(),h=REC.dia&&REC.dia.d==hoje()?REC.dia:null;d=`Hoje: ${MODOS[q.b].n}, com ${Object.keys(q.m).map(a=>MODS[a]).join(' e ')}. O corpo e os dons são sorteados, iguais para todo mundo.`;t=h?`Seu melhor de hoje: ${MODOS[q.b].r(h.p)}. Sequência de ${h.s} ${h.s>1?'dias':'dia'}.`:'Você ainda não jogou hoje.'}if(k=='vive')t='Todas as peças e todos os dons liberados.';
 $('#mD').textContent=d;$('#mR').textContent=t;$('#mF').style.display=k=='dia'?'none':'';$('#mF').textContent=k=='vive'?'Mudar forma':'Forma de arena'}
$('#mJ').onclick=()=>jogar(modos.k);$('#mF').onclick=()=>{S=modos.k=='vive'?VV:AR;openEdit(false)};
function jogar(k){audio();arena();const d=k=='dia'?desafio():null,b=d?d.b:k,B=k=='vive'?VV:AR;S={...B,g:d?d.g:JSON.parse(JSON.stringify(B.g)),eq:[...(d?d.eq:B.eq)],pw:[...B.pw],mut:{},fu:{},min:30,bio:0,time:0,kills:0,pend:false,stage:{mare:0,erup:4,fren:1,guar:3,vive:2,abis:0,riva:2}[b]};
 run={k,b,n:MODOS[k].n,t:0,pts:0,nv:0,xp:0,need:26,mods:d?d.m:{},on:0,esp:3,cb:0,cbT:0,i:0,lim:{mare:0,erup:9,fren:22,guar:3,vive:0,abis:5,riva:0}[b],food:{mare:60,erup:75,fren:125,guar:45,vive:70,abis:70,riva:55}[b]};if(run.mods.far){run.food*=2}
 limpa();P=null;WR={mare:1050,erup:1350,fren:1250,guar:980,vive:1150,abis:1050,riva:950}[b];vents=[b=='guar'?{x:0,y:WR*.72}:{x:0,y:0}];terreno(random()*1e9|0,{mare:7,erup:9,fren:9,guar:5,vive:7,abis:8,riva:6}[b]);
 if(b=='abis')Object.assign(S,{rel:[],dn:{},al:[],stage:0});if(b=='riva'){S.riv={a:random()*16|0,b:random()*16|0,h:random()*360|0,nv:0,st:-1};run.esp=3}
 makeP(b=='guar'?{x:0,y:WR*.55}:{x:0,y:120});P.inv=2;cam.x=P.x;cam.y=P.y;addFood(run.food);for(let i=0;i<3;i++)addCrys();if(b=='fren')for(let i=0;i<16;i++)spawn();go('jogo');toast(MODOS[b].d,6000);if(b=='guar'){const q=n=>n?escolha('mut',()=>q(n-1)):go('jogo');q(3)}$('#vive').classList.toggle('on',k=='vive')}
const runTam=()=>({guar:1.3,vive:1.1,fren:1}[run.b]||1.15)+min(.75,run.nv*.07);
function runGanho(v){if(run.b=='fren')runPonto(v*10,0);P.hp=min(P.hpM,P.hp+v*(run.b=='erup'?1.4:.7));run.xp+=v;if(run.xp>=run.need&&run.k!='vive'){run.xp-=run.need;run.need*=1.2;run.nv++;const s=runTam();P.hpM*=(s/P.size)**1.2;P.size=s;P.R=22*s;pm=1}}
const vezes=()=>min(8,1+(run.cb/5|0));
function runPonto(v,k){run.cb+=k?3:1;run.cbT=2.6;run.pts+=Math.round(v*vezes())}
const CACA=[[2],[2,3],[2,3,5],[3,5,10],[5,6,10,3],[6,7,10,5,3]];
function onda(){run.on++;const n=run.on;S.stage=min(4,(n-1)/3|0);if(n>=10)feito('onda10');if(n>=20)feito('onda20');if(n%5==0){wakeG((n/5-1)%4);guard.hp=guard.hpM*=1+.3*(n/5-1);return}
 const c=CACA[min(CACA.length-1,(n-1)/2|0)],q=min(3+n*.8|0,15);for(let i=0;i<q;i++)nasce(pick(c),rnd(.8,1.05)+min(.9,n*.035),{fero:1,tier:2,rest:rnd(0,1.5)});if(n>3)for(let i=0;i<n/3;i++)nasce(11,rnd(.4,.5),{fero:1});toast(`Onda ${n}`,2000);FX.boom()}
function runStep(dt){if(dead)return;run.t+=dt;const r=run;if(r.b=='abis'||r.b=='riva'){runNovo(dt);return}
 if(r.b=='mare'){if(r.esp>0){r.esp-=dt;if(r.esp<=0)onda()}else if(!guard&&!npc.some(n=>n.fero)){r.esp=4;P.hp=min(P.hpM,P.hp+P.hpM*.25);addFood(8);FX.up();conta('onda');toast(`Onda ${r.on} vencida. Respire.`,2600)}if(npc.filter(n=>!n.fero&&!n.gd).length<7&&random()<dt)nasce(pick([0,1,4]),rnd(.5,.75),{})}
 else if(r.b=='erup'){r.f=(r.f??13)-dt;if(r.f<=0){r.f=17;r.enc=6.5;toast('A lava avança.',2200);hiss(3,150,.4);shake=max(shake,.6)}if(r.enc>0&&WR>390){r.enc-=dt;WR-=15*dt;shake=max(shake,.12)}if(WR<=600&&random()<dt*.7)plumes.push({x:P.x+rnd(-240,240),y:P.y+rnd(-240,240),r:rnd(55,90),t:3.5,tmp:1});
  const d=hypot(P.x,P.y);if(d>WR-P.R-62){hurt(P,11,null);P.vx-=P.x/d*260;P.vy-=P.y/d*260}food=food.filter(f=>hypot(f.x,f.y)<WR-45);crys=crys.filter(f=>hypot(f.x,f.y)<WR-70);r.food=clamp(WR/15,34,90);r.lim=4+r.t/35;r.pl=min(4,r.t/45|0);{let q=0;for(const n of npc)if(n.fero)q++;for(const n of npc)if(!n.fero&&n.tier==2&&q<r.t/40-1){n.fero=1;q++}}if(r.t>=180)feito('lava3')}
 else if(r.b=='fren'){if((r.cbT-=dt)<=0&&r.cb)r.cb=max(0,r.cb-5),r.cbT=.5;if(r.t>=180){fimRun(true);return}}
 else if(r.b=='guar'&&r.esp>0&&!guard&&!boss){r.esp-=dt;if(r.esp<=0){if(r.i<4)wakeG(r.i);else wake()}}}
function runGuard(){pm=1;if(run.b=='guar'){run.i++;run.esp=3.2;P.hp=min(P.hpM,P.hp+P.hpM*.4)}}
function fimDaVez(){if(run.k=='vive')return false;fimRun(false);return true}
function registra(){const r=run,v=r.b=='mare'||r.b=='abis'?r.on:r.b=='riva'?r.i:r.b=='erup'||r.b=='guar'?r.t|0:r.pts;if(r.k=='vive')return;let novo=false;
 if(r.k=='dia'){const h=hoje(),a=REC.dia,o=new Date();o.setDate(o.getDate()-1);const ont=`${o.getFullYear()}-${o.getMonth()+1}-${o.getDate()}`;if(a&&a.d==h){if(v>a.p){a.p=v;novo=true}}else{REC.dia={d:h,p:v,s:a&&a.d==ont?a.s+1:1};novo=true}if(REC.dia.s>=3)feito('dia3')}
 else if(r.b=='guar'){if(r.ok&&(!REC.guar||v<REC.guar)){REC.guar=v;novo=true}}else if(!(REC[r.k]>=v)&&v>0){REC[r.k]=v;novo=true}store('prim.rec',REC);store('prim.cod',COD);return novo}
function fimRun(ok){run.ok=ok;const r=run,novo=registra();if(r.b=='fren'&&r.pts>=25000)feito('fren');if(ok&&r.b=='guar'){feito('guar');if(r.t<300)feito('guar5')}go('fimr');(ok||novo?FX.up:FX.die)();
 $('#fT').textContent=r.b=='abis'?`Você desceu até a câmara ${r.on}`:r.b=='riva'?`${r.i} ${r.i==1?'rival vencida':'rivais vencidas'}`:r.b=='mare'?`Você chegou à onda ${r.on}`:r.b=='erup'?`Você aguentou ${mmss(r.t)}`:r.b=='fren'?`${r.pts} pontos`:ok?`Todos vencidos em ${mmss(r.t)}`:`Você venceu ${r.i} de 5`;$('#fS').textContent=`${novo?'Novo recorde. ':''}${S.kills} rivais vencidos, ${r.nv} mutações.`;$('#fM').replaceChildren(...listaMut())}
const listaMut=()=>Object.keys(S.mut||{}).filter(k=>S.mut[k]).map(k=>el('li','',MUT[k].n+(S.mut[k]>1?` ${S.mut[k]}`:'')));
$('#fD').onclick=()=>jogar(run.k);$('#fO').onclick=()=>modos();
function cristal(){P.pc=[0,0];P.hp=min(P.hpM,P.hp+P.hpM*.2);toast('Dons recarregados.',1800);FX.get()}
/* ferramentas do viveiro */
$('#vS').replaceChildren(...SPC.map((s,i)=>btn(s.n,'sm',()=>{const n=nasce(i,s.z||rnd(.8,1.3),{at:spot(180,min(WR-90,900))});if(i==8)turma(n)})));
$('#vE').replaceChildren(btn('Chuva','sm',()=>evento('chuva')),btn('Corrente','sm',()=>evento('corrente')),btn('Apagão','sm',()=>evento('apagao')),btn('Andarilha','sm',()=>evento('colosso')),btn('Maré quente','sm',()=>evento('plumas')),btn('Guardião','sm',()=>{if(!guard)wakeG(random()*4|0)}),btn('Mutação','sm',()=>escolha('mut',()=>go('jogo'))),btn('Limpar','sm',()=>{npc=[];guard=null;shards=[];evt=col=null}));

/* ---------- peças novas ---------- */
const PX={
 lanterna(c,u,h,T,act,L,lit){const s=sin(T*2)*.09;c.beginPath();c.moveTo(-.08*u,0);c.quadraticCurveTo(.3*u,(-.2+s)*u,.52*u,s*u);L(.05,lit);glow(c,.6*u,s*u,.5*u,52,.75+.25*sin(T*3));c.beginPath();c.ellipse(.6*u,s*u,.12*u,.14*u,0,0,TAU);c.fillStyle='#ffe59a';c.fill();L(.025,'#fff8dc')},
 broto(c,u,h,T,act,L){for(const[a,l]of[[-.75,.36],[.75,.36],[0,.5]]){c.save();c.rotate(a+sin(T*1.6+a)*.07);c.beginPath();c.moveTo(-.06*u,0);c.quadraticCurveTo(l*.5*u,-.19*u,l*u,0);c.quadraticCurveTo(l*.5*u,.19*u,-.06*u,0);c.fillStyle='rgba(112,204,110,.75)';c.fill();L(.024,'#d5ffc4');c.beginPath();c.moveTo(0,0);c.lineTo(l*.8*u,0);L(.016,'#d5ffc4');c.restore()}glow(c,.1*u,0,.4*u,110,.35)},
 esporao(c,u,h,T,act,L,lit,mid){const s=sin(T*2.6)*.1;c.beginPath();c.moveTo(-.1*u,-.16*u);c.bezierCurveTo(.3*u,-.2*u,.5*u,(-.1+s)*u,.78*u,(.2+s)*u);c.bezierCurveTo(.5*u,(.12+s)*u,.25*u,.18*u,-.1*u,.16*u);c.closePath();c.fillStyle=mid;c.fill();L(.03,lit);c.beginPath();c.arc(.8*u,(.21+s)*u,.055*u,0,TAU);c.fillStyle='#b9ff5a';c.fill();glow(c,.8*u,(.21+s)*u,.22*u,84,.8)},
 leque(c,u,h,T,act,L,lit,mid){const p=[];for(let i=0;i<6;i++){const a=(i/5-.5)*(1.55+.16*sin(T*3)),r=.62+.05*sin(T*4+i);p.push([cos(a)*r*u,sin(a)*r*u])}c.beginPath();c.moveTo(-.08*u,0);for(let i=0;i<6;i++){const q=p[i];if(i){const o=p[i-1];c.quadraticCurveTo((o[0]+q[0])*.44,(o[1]+q[1])*.44,...q)}else c.lineTo(...q)}c.closePath();c.fillStyle=`hsla(${h},75%,60%,.3)`;c.fill();L(.022,lit);for(const q of p){c.beginPath();c.moveTo(-.05*u,0);c.lineTo(...q);L(.02,mid)}}};

/* ---------- ícones dos dons ---------- */
function drawDom(c,k,u,t){const h=DOM[k].h,cor=`hsl(${h},90%,76%)`,ar=(X,Y,r,a=0,b=TAU)=>{c.beginPath();c.arc(X*u,Y*u,r*u,a,b);c.stroke()},pt=(X,Y,r)=>{c.beginPath();c.arc(X*u,Y*u,r*u,0,TAU);c.fill()};c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=cor;c.lineWidth=u*.09;glow(c,0,0,u*1.15,h,.5);
 if(k=='pulso'){pt(0,0,.17);for(const r of[.42,.7])for(let i=0;i<3;i++)ar(0,0,r+.04*sin(t*4),i*TAU/3+r,i*TAU/3+r+1.5)}
 else if(k=='fenda'){ar(-.45,0,.27,.9,5.4);ar(.45,0,.27,-2.2,2.2);c.setLineDash([u*.1,u*.16]);c.lineDashOffset=-t*u;c.beginPath();c.moveTo(-.4*u,0);c.lineTo(.5*u,0);c.stroke()}
 else if(k=='brasa')for(let i=-2;i<3;i++){const a=i*.3-PI/2;pt(cos(a)*.62,.42+sin(a)*.95,.12);c.lineWidth=u*.05;c.beginPath();c.moveTo(cos(a)*.18*u,(.42+sin(a)*.25)*u);c.lineTo(cos(a)*.45*u,(.42+sin(a)*.7)*u);c.stroke()}
 else if(k=='casca'){hexa(c,0,0,u*.72,.52);c.stroke();c.lineWidth=u*.05;hexa(c,0,0,u*.36,.52);c.stroke();for(let i=0;i<6;i++){const a=i*TAU/6+.52;c.beginPath();c.moveTo(cos(a)*.36*u,sin(a)*.36*u);c.lineTo(cos(a)*.72*u,sin(a)*.72*u);c.stroke()}}
 else if(k=='enxame'){pt(0,0,.2);for(let i=0;i<5;i++){const a=i*TAU/5+t*.8;pt(cos(a)*.6,sin(a)*.6,.13)}}
 else if(k=='remoinho'){for(let i=0;i<3;i++){c.beginPath();for(let j=0;j<12;j++){const r=.75*(1-j/13),a=i*TAU/3-t*1.5+j*.32;c.lineTo(cos(a)*r*u,sin(a)*r*u)}c.stroke()}}
 else if(k=='geada'){c.lineWidth=u*.065;for(let i=0;i<6;i++){const a=i*TAU/6;c.beginPath();c.moveTo(0,0);c.lineTo(cos(a)*.75*u,sin(a)*.75*u);for(const s of[-.6,.6]){c.moveTo(cos(a)*.44*u,sin(a)*.44*u);c.lineTo((cos(a)*.44+cos(a+s)*.24)*u,(sin(a)*.44+sin(a+s)*.24)*u)}c.stroke()}}
 else if(k=='veu'){c.setLineDash([u*.16,u*.17]);c.lineDashOffset=t*u*.2;ar(0,0,.66);c.setLineDash([]);c.globalAlpha*=.6;ar(0,0,.36,.6,3.7);pt(0,0,.1)}
 else if(k=='semente'){c.beginPath();c.moveTo(0,.65*u);c.quadraticCurveTo(-.05*u,.1*u,0,-.1*u);c.stroke();pt(0,-.35,.2);pt(-.42,-.02,.15);pt(.42,-.02,.15);c.lineWidth=u*.05;c.beginPath();c.moveTo(0,.35*u);c.quadraticCurveTo(-.3*u,.3*u,-.4*u,.08*u);c.moveTo(0,.35*u);c.quadraticCurveTo(.3*u,.3*u,.4*u,.08*u);c.stroke()}
 else{ar(.2,-.05,.46);pt(.2,-.05,.13);c.globalAlpha*=.55;c.setLineDash([u*.12,u*.12]);ar(-.26,.1,.46)}c.restore()}
function pinta(c,f,w=64,h=w){if(c.width!=w*2){c.width=w*2;c.height=h*2}const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h);g.translate(w/2,h/2);f(g)}

/* ---------- HUD dos dons e do modo ---------- */
function hudMais(){vidaHud();for(let i=0;i<2;i++){const b=$('#d'+i),k=S.eq&&S.eq[i];if(b.k!=k){b.k=k;b.style.visibility=k?'':'hidden';if(k){pinta(b.firstChild,g=>drawDom(g,k,17,1),56);b.setAttribute('aria-label',DOM[k].n)}}if(k){const f=clamp(P.pc[i]/recarga(k),0,1);b.style.setProperty('--c',f*360+'deg');b.classList.toggle('ok',f<=0)}}
 const o=$('#obj');if(!run||run.k=='vive'){o.style.display='none';return}o.style.display='';const r=run,q=npc.reduce((s,n)=>s+(n.fero?1:0),0);$('#oA').textContent=r.b=='abis'?`Câmara ${r.on}`:r.b=='riva'?`${r.i}`:r.b=='mare'?r.on?`Onda ${r.on}`:'Prepare-se':r.b=='erup'?mmss(r.t):r.b=='fren'?`${r.pts}`:mmss(r.t);
 $('#oB').textContent=r.b=='abis'?r.tar=='aguenta'?`Aguente ${Math.ceil(max(0,r.k30))} s`:TAR[r.tar]||'':r.b=='riva'?r.i==1?'vitória':'vitórias':r.b=='mare'?guard?'Guardião':q?`${q} ${q>1?'caçadores':'caçador'}`:'':r.b=='erup'?'aguente':r.b=='fren'?`${mmss(max(0,180-r.t))}   ×${vezes()}`:`${r.i} de 5 vencidos`;$('#oC2').style.width=min(100,r.xp/r.need*100)+'%'}
document.querySelectorAll('#d0,#d1').forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();usaDom(i)});

/* dons equipados, dentro do editor: cada toque troca pelo próximo que você tem */
function donsUI(){const eq=S.eq||(S.eq=[]);$('#eDons').replaceChildren(...[0,1].map(i=>{const k=eq[i],b=el('button','dom'),c=el('canvas');b.type='button';if(k)pinta(c,g=>drawDom(g,k,14,1),44);b.append(c,el('span','',k?DOM[k].n+(nivD(k)?` ${algarismo(nivD(k)+1)}`:''):'Vazio'));b.onclick=()=>{const l=S.pw.filter(q=>q!=eq[1-i]);if(!l.length)return;const n=l[(l.indexOf(k)+1)%l.length];eq[i]=n;S.eq=eq.filter(q=>q);save();FX.ui();donsUI();$('#info').textContent=`${DOM[n].n}. ${DOM[n].d} Recarga: ${DOM[n].cd} s.`};return b}))}

/* ---------- códice ---------- */
const TXT={'Véu':'Pasta esporos em campo aberto. Foge devagar.','Gotícula':'Pequena, redonda e distraída.','Fiandeira':'Caça em linha reta e não desiste cedo.','Britador':'Prepara a investida e vem de frente.','Fumarola':'Ferida, solta uma nuvem que queima.','Lanceta':'Rápida e afiada. Saia da linha dela.','Tecelã de arco':'Descarrega em quem chega perto.','Mó':'Pesada, cheia de pontas e placas.','Cintila':'Vive em cardume e se espalha ao menor susto.','Falsa-flor':'Finge ser um punhado de esporos. Olhe duas vezes.','Cuspideira':'Mantém distância e cospe vidro.','Carrapicho':'Gruda, suga e atrasa. O impulso solta.','Ama':'Cura as caçadoras por perto. Vença-a primeiro.','Dobradeira':'Ao se romper, vira duas menores.','Rendeira':'Guardiã da Película. Solta anéis de vidro.','Bigorna':'Guardiã do Lodo. Só abre depois de investir.','Prisma':'Guardiã do Jardim. Gira cuspindo estilhaços.','Goela':'Guardiã da Garganta. Puxa a água e acende o chão.','Tecedeira':'Outra guardiã da Película. Deixa o chão fervendo.','Gêmea':'Outra guardiã do Lodo. Investe três vezes e chama as irmãs.','Miragem':'Outra guardiã do Jardim. Some e reaparece.','Vazante':'Outra guardiã da Garganta. Suas ondas têm uma brecha.'};
let aba=0;
function codice(){go('codice');opts('#cdA',['Seres','Peças','Dons','Mutações','Feitos','Herança','Relíquias'],()=>aba,i=>{aba=i;codLista()});codLista()}
function codLista(){const unl=new Set(SL.flatMap(s=>s?s.unl:[])),pw=new Set(['pulso',...SL.flatMap(s=>s?s.pw:[])]),it=(on,c,n,d)=>{const e=el('div',on?'':'off'),t=el('span','',on?n:'Desconhecido');t.append(el('small','',d));e.append(c,t);return e},cv2=f=>{const c=el('canvas');pinta(c,f,70,62);return c};let l,t;
 if(aba==0){const a=[...SPC,...GD,...GDB];l=a.map(s=>it(COD.v[s.n],cv2(g=>drawCell(g,s.g,build(s.g).all,15,{})),s.n,COD.v[s.n]?`${TXT[s.n]}${COD.k[s.n]?` Vencidos: ${COD.k[s.n]}.`:''}`:'Ainda não visto.'));t=`${a.filter(s=>COD.v[s.n]).length} de ${a.length} encontrados.`}
 else if(aba==1){l=KEYS.map(k=>it(unl.has(k),icon(k),PART[k].n,unl.has(k)?PART[k].d:'Quebre cristais e vença rivais.'));t=`${KEYS.filter(k=>unl.has(k)).length} de ${KEYS.length} descobertas.`}
 else if(aba==2){l=DK.map(k=>it(pw.has(k),cv2(g=>drawDom(g,k,20,1)),DOM[k].n,pw.has(k)?`${DOM[k].d} Recarga: ${DOM[k].cd} s.`:'Vença guardiões na Jornada.'));t='Na Jornada, cada guardião vencido desperta um dom. Leve dois por vez.'}
 else if(aba==3){l=[...Object.keys(MUT).map(k=>it(1,cv2(g=>celMut(g,k,17)),MUT[k].n,`${MUT[k].d} Máximo: ${algarismo(MUT[k].m)}.`)),...Object.keys(FUS).map(k=>it(1,cv2(g=>fusDes(g,FUS[k],58)),`Fusão ${FUS[k].n}`,`${FUS[k].d} Pede ${Object.entries(FUS[k].r).map(([m,n])=>MUT[m].n+' '+algarismo(n)).join(' e ')}.`))];t='A cada nível você escolhe uma carta. Duas mutações certas liberam uma fusão.'}
 else if(aba==6){l=Object.keys(REL).map(k=>it(COD.r[k],cv2(g=>relDes(g,{k,...REL[k]},66)),REL[k].n,COD.r[k]?REL[k].d:'Vença guardiãs e a rival, ou desça o Abismo.'));t=`${Object.keys(COD.r).length} de ${l.length} encontradas. Você leva até três, e cada linhagem tem as suas.`}
 else if(aba==5){l=heranca(it,cv2);t=`Você tem ${LEG.e} de essência. Ela vem de missões, ninhos, marcadas, guardiãs e metas do dia, e melhora todas as suas linhagens na Jornada.`}
 else{l=Object.keys(FEITOS).map(k=>{const e=it(1,cv2(g=>{const on=COD.f[k];hexa(g,0,0,22,.52);g.fillStyle=on?'#ff8a4c':'#2b2026';g.fill();hexa(g,0,0,13,.52);g.fillStyle=on?'#ffe0b0':'#3a2b33';g.fill()}),FEITOS[k][0],FEITOS[k][1]+'.');if(!COD.f[k])e.className='off';return e});t=`${nF()} de ${Object.keys(FEITOS).length}. Feitos liberam padrões e brilhos para o corpo: em 3, 5, 7, 9 e 12.`}
 $('#cdT').textContent=t;$('#cdL').replaceChildren(...l)}
const celMut=(g,k,r)=>{const m=MUT[k],i=Object.keys(MUT).indexOf(k);drawCell(g,{s:[1+.3*sin(i),1+.25*cos(i*2),1,1+.25*sin(i*3),1+.2*cos(i)],h:m.h,pat:i%5,b:0,p:[]},[],r,{sd:i*7,glow:.6})};

/* ---------- menu vivo: uma colônia em filamento, cada célula é uma opção ---------- */
const NOS=[['bCont',1.45],['bMod',1.12],['bOn',1.12],['bLin',1],['bCod',1],['bSet',.92]];let nos=[],quente=-1,colunas=null,lg1=null,lg2=null;const bicho={x:0,y:0,a:0,vx:0,vy:0,g:0},rato={x:0,y:0,on:0};let migalhas=[];
function arrumaMenu(){const m=(W<760&&W<H);nos=NOS.map(([id,k],i)=>{const r=(m?min(W*.072,H*.041):min(H*.071,W*.04))*k,px=m?W*.15+sin(i*1.4)*W*.035:W*(.115+i*.154),py=m?H*(.435+i*.09):H*((H<480?.66:.735)+sin(i*1.25+.5)*.05),lg=min(172,W*.15),b=$('#'+id);b.className='no'+(m?' lado':'');b.style.cssText=m?`left:${px-r}px;top:${py-r}px;height:${r*2}px;padding-left:${r*2+16}px`:`left:${px-lg/2}px;top:${py-r}px;width:${lg}px;padding-top:${r*2+9}px`;return{x:px,y:py,r,e:nos[i]?nos[i].e:1}});
 if(!bicho.x){bicho.x=W*.72;bicho.y=H*.36}
 colunas=document.createElement('canvas');colunas.width=W;const ah=colunas.height=H*.3|0,c=colunas.getContext('2d'),q=semente(41),l=max(26,W/38);for(const f of[0,1])for(let i=-1;i<W/l+1;i++){const X=i*l+f*l*.5,d=abs(X/W-.5)*2,al=ah*(f?.16+.42*d**1.6+q()*.14:.3+.5*d**1.4+q()*.18),Y=ah-al,t=f?8+q()*4:12+q()*5;c.beginPath();c.moveTo(X,ah);c.lineTo(X,Y+l*.16);c.lineTo(X+l*.25,Y);c.lineTo(X+l*.75,Y);c.lineTo(X+l,Y+l*.16);c.lineTo(X+l,ah);c.closePath();const g=c.createLinearGradient(0,Y,0,ah);g.addColorStop(0,`hsl(345,16%,${t+(f?3:6)}%)`);g.addColorStop(1,`hsl(12,45%,${f?6:9}%)`);c.fillStyle=g;c.fill();c.lineWidth=1.5;c.strokeStyle=f?'rgba(255,120,60,.2)':'rgba(255,130,70,.12)';c.stroke();c.beginPath();c.moveTo(X+l*.25,Y);c.lineTo(X+l*.25,ah);c.moveTo(X+l*.75,Y);c.lineTo(X+l*.75,ah);c.strokeStyle='rgba(0,0,0,.28)';c.stroke()}}
NOS.forEach(([id],i)=>{const b=$('#'+id);b.onpointerenter=b.onfocus=()=>{if(quente!=i){quente=i;if(ac)toca('p1',{r:.9+i*.09,v:.22,x:0})}};b.onpointerleave=b.onblur=()=>{if(quente==i)quente=-1}});
/* o nome do jogo é feito de células: membrana, citoplasma e organelas em movimento */
function logo(){const m=(W<760&&W<H),t='Primórdia',s=min(m?W*.172:W*.108,H*.24);if(!lg1){lg1=document.createElement('canvas');lg2=document.createElement('canvas')}const a=lg1.getContext('2d'),b=lg2.getContext('2d'),w=min(W,s*7.2)|0,h=s*1.75|0;if(lg1.width!=w||lg1.height!=h)for(const c of[lg1,lg2]){c.width=w;c.height=h}
 for(const c of[a,b]){c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.font=`${s}px Filamento`;c.textBaseline='alphabetic';c.lineJoin='round'}const y0=s*1.22;let X=s*.1;const ps=[...t].map((l,i)=>{const p=[l,X,y0+sin(T*1.1+i*.8)*s*.022];X+=a.measureText(l).width;return p});
 b.fillStyle='#000';for(const p of ps)b.fillText(...p);b.globalCompositeOperation='source-in';const g=b.createLinearGradient(0,s*.2,0,s*1.3);g.addColorStop(0,'rgba(60,170,150,.62)');g.addColorStop(.55,'rgba(38,96,98,.7)');g.addColorStop(1,'rgba(255,112,48,.85)');b.fillStyle=g;b.fillRect(0,0,w,h);b.globalCompositeOperation='source-atop';
 for(let i=0;i<30;i++){const px=(i*97.3+sin(T*.4+i)*s*.2+T*4*(i%3-1)+w*4)%w,py=s*(.35+((i*.377+T*.03*(1+i%3))%1)*.95);b.beginPath();b.arc(px,py,s*(.02+.018*(i%4)),0,TAU);b.fillStyle=i%4?'rgba(200,255,238,.3)':'rgba(255,214,150,.75)';b.fill()}
 a.lineWidth=s*.075;a.strokeStyle='rgba(176,250,230,.95)';for(const p of ps)a.strokeText(...p);a.globalCompositeOperation='destination-out';for(const p of ps)a.fillText(...p);
 const LX=m?W*.045:W*.05,LY=m?H*.035:H*.045;x.globalAlpha=.5;x.globalCompositeOperation='lighter';x.filter='none';glow(x,LX+w*.45,LY+h*.55,s*2.6,165,.35);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(lg2,LX,LY);x.drawImage(lg1,LX,LY);$('#msub').style.cssText=`left:${LX+s*.12}px;top:${LY+s*1.5}px`}
function miolo(i,r,t){const c=x,p=(X,Y,q,h)=>{c.beginPath();c.arc(X*r,Y*r,q*r,0,TAU);c.fillStyle=`hsla(${h},85%,72%,.85)`;c.fill()};c.lineWidth=r*.07;c.lineCap='round';
 if(i==0){const g=S?S.g:demo;c.save();c.rotate(sin(t*.7)*.3);drawCell(c,g,build(g).all,r*.42,{glow:.5});c.restore()}
 else if(i==1)for(let k=0;k<6;k++){const a=k*TAU/6+t*.25;p(cos(a)*.48,sin(a)*.48,.17,[200,14,130,270,46,165][k])}
 else if(i==2){c.strokeStyle='rgba(190,235,255,.5)';for(let k=0;k<8;k++){const a=k*TAU/8+t*.2,b=(k+3)*TAU/8+t*.2;c.beginPath();c.moveTo(cos(a)*r*.55,sin(a)*r*.55);c.lineTo(cos(b)*r*.55,sin(b)*r*.55);c.lineWidth=r*.025;c.stroke();p(cos(a)*.55,sin(a)*.55,.1,k?195:24)}}
 else if(i==3)SL.forEach((s,k)=>{const a=k*TAU/3-PI/2,X=cos(a)*.38,Y=sin(a)*.38;if(s)p(X,Y,.24,s.g.h);else{c.beginPath();c.arc(X*r,Y*r,.22*r,0,TAU);c.setLineDash([r*.1,r*.1]);c.strokeStyle='rgba(246,231,211,.6)';c.lineWidth=r*.04;c.stroke();c.setLineDash([])}});
 else if(i==4){for(let k=1;k<4;k++){c.beginPath();c.ellipse(0,0,r*.2*k,r*.13*k+r*.05,t*.15*(k%2?1:-1),0,TAU);c.strokeStyle=`hsla(${40+k*12},85%,74%,.8)`;c.lineWidth=r*.045;c.stroke()}p(0,0,.12,24)}
 else{for(let k=0;k<9;k++){const a=k*TAU/9+t*.5;c.beginPath();c.moveTo(cos(a)*r*.3,sin(a)*r*.3);c.quadraticCurveTo(cos(a+.2)*r*.5,sin(a+.2)*r*.5,cos(a+.1+.12*sin(t*4+k))*r*.68,sin(a+.1+.12*sin(t*4+k))*r*.68);c.strokeStyle='rgba(200,255,238,.75)';c.lineWidth=r*.05;c.stroke()}p(0,0,.2,165)}}
function colonia(dt){const P2=nos.map((n,i)=>({x:n.x+sin(T*.8+i)*3,y:n.y+cos(T*.9+i*1.7)*4,r:n.r*n.e}));
 for(let i=0;i<nos.length;i++){const n=nos[i];n.e+=((quente==i?1.17:1)-n.e)*min(1,dt*9)}
 for(let i=0;i<5;i++){const a=P2[i],b=P2[i+1],mx=(a.x+b.x)/2+((W<760&&W<H)?sin(T+i)*8:0),my=(a.y+b.y)/2+((W<760&&W<H)?0:14+sin(T+i)*5);for(const[w,c]of[[.5,'rgba(150,240,215,.6)'],[.41,'rgba(16,40,42,.92)'],[.14,'rgba(255,138,76,.35)']]){x.beginPath();x.moveTo(a.x,a.y);x.quadraticCurveTo(mx,my,b.x,b.y);x.lineWidth=min(a.r,b.r)*w;x.strokeStyle=c;x.stroke()}}
 P2.forEach((n,i)=>{const q=quente==i,h=i?165:S?S.g.h:168;x.save();x.translate(n.x,n.y);glow(x,0,0,n.r*(q?2.6:1.9),q?24:h,q?.85:.4);
  if(q){x.strokeStyle='rgba(255,190,140,.8)';x.lineWidth=2;for(let k=0;k<26;k++){const a=k*TAU/26,s=sin(T*8+k)*.12;x.beginPath();x.moveTo(cos(a)*n.r,sin(a)*n.r);x.lineTo(cos(a+s)*n.r*1.24,sin(a+s)*n.r*1.24);x.stroke()}}
  x.beginPath();for(let k=0;k<=24;k++){const a=k*TAU/24,r=n.r*(1+.03*sin(T*2+a*3+i)+.02*sin(T*1.4-a*5));x.lineTo(cos(a)*r,sin(a)*r)}x.closePath();const g=x.createRadialGradient(-n.r*.3,-n.r*.35,n.r*.1,0,0,n.r*1.05);g.addColorStop(0,`hsla(${h},50%,34%,.92)`);g.addColorStop(.75,`hsla(${h},55%,14%,.95)`);g.addColorStop(1,q?'rgba(255,130,62,.95)':`hsla(${h},70%,46%,.95)`);x.fillStyle=g;x.fill();x.lineWidth=max(2,n.r*.055);x.strokeStyle=q?'#ffd2a6':`hsla(${h},80%,80%,.95)`;x.stroke();miolo(i,n.r,T);x.restore()})}
function nadaBicho(dt){const m=(W<760&&W<H),R=min(W,H)*(m?.075:.088),b=bicho,x0=m?W*.42:W*.42,y1=m?H*.4:H*.62;migalhas=migalhas.filter(f=>{f.y+=9*dt;f.x+=sin(T+f.s)*7*dt;f.l-=dt;if(hypot(f.x-b.x,f.y-b.y)<R*1.15){puff2(f.x,f.y);FX.eat();b.g=min(.35,b.g+.025);return false}return f.l>0});b.g=max(0,b.g-dt*.008);
 if(random()<dt*.35&&migalhas.length<7)migalhas.push({x:rnd(x0,W*.95),y:rnd(H*.08,y1*.8),s:random()*9,l:22});
 let t=null,d0=1e9;for(const f of migalhas){const d=hypot(f.x-b.x,f.y-b.y);if(d<d0){d0=d;t=f}}if(!t)t=rato.on&&rato.y<y1?rato:{x:W*.72+sin(T*.31)*W*.13,y:H*(m?.26:.36)+cos(T*.43)*H*.1};
 const w=atan2(t.y-b.y,t.x-b.x),d=hypot(t.x-b.x,t.y-b.y),v=min(150,d*1.1)*(d<R*.9&&t==rato?0:1);b.a=norm(b.a+clamp(norm(w-b.a),-2.4*dt,2.4*dt));b.vx+=(cos(b.a)*v-b.vx)*min(1,dt*2.4);b.vy+=(sin(b.a)*v-b.vy)*min(1,dt*2.4);b.x=clamp(b.x+b.vx*dt,m?R:W*.3,W-R);b.y=clamp(b.y+b.vy*dt,R,m?H*.42:H*.66);
 for(const f of migalhas){glow(x,f.x,f.y,17,144,.6);x.beginPath();x.arc(f.x,f.y,3.6,0,TAU);x.fillStyle='#c9ffd0';x.fill()}const g=S?S.g:demo;x.save();x.translate(b.x,b.y);x.rotate(b.a);drawCell(x,g,build(g).all,R*(1+b.g),{act:min(1,v/120),glow:.55});x.restore();
 bolhinhas=bolhinhas.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;glow(x,p.x,p.y,7,144,p.l*2);return(p.l-=dt)>0})}
let bolhinhas=[];const puff2=(X,Y)=>{for(let i=0;i<8;i++){const a=random()*TAU;bolhinhas.push({x:X,y:Y,vx:cos(a)*70,vy:sin(a)*70,l:.5})}};
function drawMenu(dt){if(mode=='hist'){historia();return}
 water(T*14,0,1,9e4,S&&!S.run?S.stage:1,dt);
 for(let i=0;i<30;i++){const px=(i*173.7+T*(4+i%5)*3)%(W+40)-20,py=H-((i*97.3+T*(9+i%7*3))%(H+40))+20;glow(x,px,py,4+i%4*2,24+i%3*12,.4)}
 if(colunas){glow(x,W*.5,H*1.02,W*.42,18,.35+.06*sin(T));x.drawImage(colunas,0,H-colunas.height+1)}
 if(mode=='menu'){logo();nadaBicho(dt);colonia(dt)}
 if(mode=='online')document.querySelectorAll('#online canvas').forEach(c=>{const w=c.clientWidth,am=c.dataset.o=='1';if(w)pinta(c,g=>poco(g,w*.5,am?165:200,()=>{const r=w*.36;for(let i=0;i<(am?2:7);i++){const s=SPC[[0,2,1,5,6,3,8][i]],a=am?i*PI+T*.3:i*TAU/7+T*.15,d=am?.42:.68;g.save();g.translate(cos(a)*r*d,sin(a)*r*d);g.rotate(am?a+PI:a+PI/2);drawCell(g,s.g,build(s.g).all,r*(am?.25:.13),{sd:i*5,glow:.5});g.restore()}},am?4:8,am),w)});
 if(mode=='linhas'||mode=='celula')document.querySelectorAll('.card canvas').forEach(c=>{const i=+c.dataset.i,s=i==3?NP:SL[i],w=c.clientWidth;if(w&&i>=0)pinta(c,g=>poco(g,w*.5,s?TOM[s.stage]:200,()=>{if(!s){g.fillStyle='rgba(246,231,211,.55)';g.font=`${w*.3}px Filamento`;g.textAlign='center';g.fillText('+',0,w*.1);return}g.rotate(sin(T*.5+i)*.25);drawCell(g,s.g,build(s.g).all,w*.15,{sd:i*3,glow:.5})},i),w)});
 if(mode=='modos')document.querySelectorAll('.lente canvas').forEach(c=>{const w=c.clientWidth,k=c.dataset.k;if(w)pinta(c,g=>poco(g,w*.5,MODOS[k].h,()=>cenaModo(g,k,w*.36),k.length*3,c.parentNode.getAttribute('aria-pressed')=='true'),w)})}
/* poço redondo cercado de basalto, usado nas linhagens e nos modos */
function poco(g,R,h,f,s=0,q=false){const r=R*.76;g.save();g.beginPath();g.arc(0,0,r,0,TAU);const d=g.createRadialGradient(0,-r*.2,r*.1,0,0,r);d.addColorStop(0,`hsl(${h},42%,25%)`);d.addColorStop(1,`hsl(${h},48%,7%)`);g.fillStyle=d;g.fill();g.save();g.clip();for(let i=0;i<4;i++){g.beginPath();g.ellipse(sin(T*.3+i*2)*r*.4,cos(T*.23+i)*r*.5,r*.7,r*.16,T*.05+i,0,TAU);g.strokeStyle=`hsla(${h},70%,65%,.13)`;g.lineWidth=r*.03;g.stroke()}f();g.restore();
 const n=17,rr=semente(9+s*13|0);for(let i=0;i<n;i++){const a=i*TAU/n+.1,z=r*(.17+rr()*.05),t=rr();hexa(g,cos(a)*r*1.07,sin(a)*r*1.07+2,z);g.fillStyle='#0a0608';g.fill();hexa(g,cos(a)*r*1.07,sin(a)*r*1.07,z);g.fillStyle=`hsl(343,15%,${12+t*8}%)`;g.fill();g.lineWidth=1.3;g.strokeStyle=q||t>.8?`rgba(255,130,66,${q?.95:.5})`:'rgba(200,170,160,.3)';g.stroke()}if(q)glow(g,0,0,R,24,.2);g.restore()}
function cenaModo(g,k,r){const cel=(i,X,Y,a,R)=>{g.save();g.translate(X*r,Y*r);g.rotate(a);drawCell(g,SPC[i].g,build(SPC[i].g).all,R*r,{sd:i+X,glow:.4});g.restore()},eu=(R=.24)=>{g.save();g.rotate(sin(T)*.4);drawCell(g,AR.g,build(AR.g).all,R*r,{glow:.6});g.restore()};
 if(k=='abis'){for(let i=0;i<4;i++){hexa(g,0,0,(.95-.22*i+.03*sin(T*2-i))*r,.52+i*.3+T*.1);g.lineWidth=2;g.strokeStyle=`hsla(320,70%,${70-i*10}%,.8)`;g.stroke()}eu(.13)}
 else if(k=='riva'){eu(.2);cel(5,cos(T*.7)*.7,sin(T*.7)*.7,T*.7+PI,.2)}
 else if(k=='mare'){eu(.2);for(let i=0;i<5;i++){const a=i*TAU/5+T*.35,d=.78+.12*sin(T*1.5+i);cel([2,3,5,2,6][i],cos(a)*d,sin(a)*d,a+PI,.13)}}
 else if(k=='erup'){const d=.72+.14*sin(T*.8);g.beginPath();g.arc(0,0,r*2,0,TAU);g.arc(0,0,r*d,0,TAU,true);g.fillStyle='rgba(28,14,14,.95)';g.fill();g.lineWidth=r*.07;g.strokeStyle='#ff7a35';g.stroke();for(let i=0;i<9;i++){const a=i*TAU/9+.3;g.beginPath();g.moveTo(cos(a)*r*d,sin(a)*r*d);g.lineTo(cos(a+.12)*r*1.4,sin(a+.12)*r*1.4);g.lineWidth=r*.03;g.strokeStyle='rgba(255,120,50,.75)';g.stroke()}eu(.2)}
 else if(k=='fren'){for(let i=0;i<16;i++){const f=(T*.5+i/16)%1,a=i*2.4;glow(g,cos(a)*r*1.1*(1-f),sin(a)*r*1.1*(1-f),r*.12,i%3?130:28,.9*f+.2)}eu(.3)}
 else if(k=='guar'){for(let j=0;j<3;j++){for(let i=0;i<6-j;i++){const a=T*(j%2?-.4:.4)+i*TAU/(6-j),w=TAU/(6-j)*.4;g.beginPath();g.arc(0,0,r*(.8-j*.25),a-w,a+w);g.lineWidth=r*.15;g.strokeStyle=['#43304a','#57384a','#6a4038'][j];g.stroke()}}glow(g,0,0,r*.6,24,1);for(let i=0;i<6;i++){const a=T*.4+i*TAU/6;glow(g,cos(a)*r*.8,sin(a)*r*.8,r*.2,28,1)}}
 else if(k=='dia'){for(let i=0;i<12;i++){const a=i*TAU/12+T*.1;g.beginPath();g.moveTo(cos(a)*r*.62,sin(a)*r*.62);g.lineTo(cos(a)*r*.84,sin(a)*r*.84);g.lineWidth=r*.07;g.lineCap='round';g.strokeStyle='#ffcf7a';g.stroke()}g.fillStyle='#ffe3b0';g.font=`${r*.62}px Filamento`;g.textAlign='center';g.fillText(new Date().getDate(),0,r*.2)}
 else{cel(0,-.45,-.35,T*.3,.2);cel(6,.45,-.25,2+T*.2,.17);cel(11,-.35,.5,-T*.4,.15);cel(9,.42,.45,T*.15,.2);}}
/* ---------- celular: joystick quase fixo no canto esquerdo ---------- */
const JR=46,JR2=56,joyE=$('#joy');let ficaEmPe=false;
/* a base cede só um pouco (até 24 px) na direção do primeiro toque e depois fica parada */
function joga(e,move){if(!move){if(inp.j||e.clientX>W*.5)return;const q=joyE.getBoundingClientRect(),X=q.left+JR2,Y=q.top+JR2,a=e.clientX-X,b=e.clientY-Y,f=min(1,24/(hypot(a,b)||1));inp.on=0;inp.j={id:e.pointerId,x:X+a*f,y:min(H-JR2,Y+b*f),dx:0,dy:0};joyE.classList.add('on')}const j=inp.j;if(!j||j.id!=e.pointerId)return;
 j.dx=e.clientX-j.x;j.dy=e.clientY-j.y;const d=hypot(j.dx,j.dy);if(d>JR){j.dx*=JR/d;j.dy*=JR/d}
 joyE.style.cssText=`left:${j.x-JR2}px;top:${j.y-JR2}px;bottom:auto`;joyE.firstChild.style.transform=`translate(${j.dx}px,${j.dy}px)`}
function solta1(e){if(!inp.j||e&&e.pointerId!=inp.j.id)return;inp.j=null;joyE.classList.remove('on');joyE.style.cssText=joyE.firstChild.style.transform=''}
const emPe=()=>TOQ&&W<H&&!ficaEmPe;
/* Android entra em tela cheia deitada; onde não existe (iPhone), o aviso pede para virar */
function deita(){const d=document.documentElement;if(TOQ&&!ficaEmPe&&!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation.lock('landscape')).catch(()=>{})}
document.addEventListener('click',()=>{if(mode=='jogo'||mode=='hist')deita()});
$('#vP').onclick=()=>{ficaEmPe=true};
function extra(){const v=mode=='jogo'&&emPe();if($('#vire').hidden==v){$('#vire').hidden=!v;if(v)solta1()}if(mode=='escolha'&&esco)document.querySelectorAll('#eL canvas').forEach((c,i)=>{const q=esco.it[i],w=c.clientWidth;if(q&&w)pinta(c,g=>{g.translate(0,sin(T*1.6+i*2)*4);if(q.pas)pasDes(g,q,w);else if(q.rel)relDes(g,q,w);else if(q.fus)fusDes(g,q,w);else if(DOM[q.k]){drawCell(g,{s:[1,1,1,1,1],h:DOM[q.k].h,pat:5,b:0,p:[]},[],w*.3,{sd:i*5,glow:.5});drawDom(g,q.k,w*.19,T)}else celMut(g,q.k,w*.27)},w)})}

/* ---------- história de abertura: seis cenas, toca ao criar uma linhagem ---------- */
const HIST=[[6,'Antes de qualquer vida, este mundo era só pedra e fogo.'],[6,'Então choveu por mil anos. A água encheu a cratera e ficou.'],[7,'No fundo dormia a Mãe-Obsidiana. Do calor do seu sono nasceram os primeiros seres.'],[7,'Quatro guardiãs fecharam os caminhos até ela, para que nada a acordasse.'],[6.5,'Mas o sono está acabando. A cada dia a poça ferve um pouco mais.'],[7.5,'']];
let his=null;
function abertura(){his={i:-1,t:0,r:performance.now()};go('hist');cenaH(0)}
function cenaH(i){if(!his)return;if(i>=HIST.length){fimH();return}his.i=i;his.t=0;$('#hT').textContent=HIST[i][1]||`Uma bolha se fechou em volta de uma brasa. Assim nasceu ${S.name}. Coma, mude e desça.`;const c=$('#hT');c.style.animation='none';c.offsetWidth;c.style.animation='';
 if(i==0)hiss(3,120,.22);else if(i==1)hiss(4,2600,.1);else if(i==4)FX.boom();else if(i==5)FX.up();else tone(70,2.4,{to:52,v:.2,a:.5})}
function fimH(){if(!his)return;his=null;start()}
function historia(){const h=his,n=performance.now();if(!h)return;h.t+=min(.25,(n-h.r)/1000);h.r=n;const d=HIST[h.i][0];if(h.t>=d){cenaH(h.i+1);if(!his)return}
 const i=his.i,t=his.t,D=HIST[i][0],u=calm?.75:t/D,e=u*u*(3-2*u),M=min(W,H),cy=H*.42;x.save();
 if(i<2)cratera(i,u,e,M);else{water(T*10,i==3?e*1400:i*500,1,9e4,[0,0,4,min(3,u*4|0),4,0][i],1/60);bolhasH();
 if(i==2){mae(W/2,cy+(1-e)*M*.25,M*(.2+.06*e),0);for(let k=0;k<9;k++){const f=clamp(u*2.2-.5-k*.1,0,1),a=k*2.4;if(f>0){const s=SPC[k%SPC.length],r=M*(.3+.05*(k%3))*(.5+.5*f);x.save();x.globalAlpha=f;x.translate(W/2+cos(a+T*.08)*r*1.25,cy+sin(a+T*.08)*r);x.rotate(a+T*.2);drawCell(x,s.g,build(s.g).all,M*.022*f+1,{sd:k*4,glow:.6});x.restore()}}}
 else if(i==3){const w=W<H;GD.forEach((s,k)=>{const f=clamp(u*4.4-k*.9,0,1),X=w?W*(k%2?.7:.3):W*(.17+k*.22),Y=w?H*(k<2?.24:.52):cy+(k%2?.07:-.07)*H,R=min(M*.1,W*(w?.12:.055));if(!f)return;x.save();x.globalAlpha=f;x.translate(X,Y+(1-f)*M*.12);x.rotate(PI/2+sin(T*.6+k)*.25);drawCell(x,s.g,build(s.g).all,R,{sd:k*7,glow:.6});x.restore();x.globalAlpha=f;x.fillStyle='#ffd2a6';x.font=`${max(16,M*.032)}px Filamento`;x.textAlign='center';x.fillText(s.n,X,Y+R*2.5);x.globalAlpha=1})}
 else if(i==4){const k=calm?0:e*M*.007;x.translate(sin(T*41)*k,cos(T*37)*k);glow(x,W/2,cy,M*(.5+.5*e),18,.35+.5*e);mae(W/2,cy,M*.26,u>.45?2:1);for(let j=0;j<4;j++){const f=(T*.35+j/4)%1;x.beginPath();x.arc(W/2,cy,M*(.28+f*.5),0,TAU);x.lineWidth=3*(1-f);x.strokeStyle=`rgba(255,140,70,${.6*(1-f)*e})`;x.stroke()}}
 else{const f=clamp(u*2.4-.2,0,1),z=clamp((u-.42)*4,0,1),b=1-(1-z)**3,R=M*.115;for(let k=0;k<46;k++){const a=k*2.4+f*2,r=M*(.6+.02*(k%9))*(1-f)**1.4+R*.8*(k%5)/5;if(z<1)glow(x,W/2+cos(a)*r,cy+sin(a)*r,M*.02,k%3?150:24,.8*(1-z)+.05)}
  glow(x,W/2,cy,M*(.08+.24*f),24,.5+.4*sin(z*PI));if(z){x.translate(W/2,cy);x.rotate(-PI/2*(1-b)+sin(T*.7)*.15);drawCell(x,S.g,build(S.g).all,R*b+1,{glow:.7})}}}
 x.restore();const v=calm?0:max(0,1-t/.7,1-(D-t)/.7);if(v>0){x.fillStyle=`rgba(13,7,10,${min(1,v)})`;x.fillRect(0,0,W,H)}}
function bolhasH(){for(let k=0;k<26;k++){const f=(k*.137+T*(.03+.01*(k%4)))%1;glow(x,(k*211.7+sin(T+k)*18)%W,H*(1-f),4+k%5*2,k%3?24:150,.45)}}
function mae(X,Y,r,ph){const o=boss;boss={r:210,a:T*(ph==2?.5:.12),ph,fl:0,n:Array.from({length:6},()=>({hp:1}))};x.save();x.translate(X,Y);x.scale(r/210,r/210);drawBoss();x.restore();boss=o}
/* superfície do mundo: a montanha é esculpida ponto a ponto uma vez por tamanho de tela; lava, cinza e chuva correm por cima */
const RIOS=[[-.7,.02,.5],[-.3,0,1],[.02,.03,.62],[.3,0,1],[.68,.02,.72],[0,.3,1],[0,.3,1]];let montes=null;
const ru=(a,b)=>{const h=(X,Y)=>{let n=Math.imul(X,374761393)+Math.imul(Y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},X=Math.floor(a),Y=Math.floor(b),u=a-X,v=b-Y,p=u*u*(3-2*u),q=v*v*(3-2*v);return lerp(lerp(h(X,Y),h(X+1,Y),p),lerp(h(X,Y+1),h(X+1,Y+1),p),q)};
const geoV=()=>{const M=min(W,H),L=min(M*.21,W*.17);return{M,L,cx:W/2,by:H*.4,ry:L*.2,w:v=>L*(1+1.25*v+2.3*v*v)}},rio0=(k,v)=>RIOS[k][0]*(1+v*.15)+(ru(v*6+k*9,k*3.7)-.5)*.34*min(1,v*4),rioS=(k,v)=>k<5?rio0(k,v):rio0(k==5?1:3,v)+(k==5?-1:1)*(v-.3)*.55;/* os dois últimos são ramos do 2º e do 4º */
function esculpe(){const g=geoV(),k=min(1,700/W),w=W*k|0,h=(H-g.by)*k|0,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},A=[mk(),mk(),mk()],C=A.map(c=>c.getContext('2d')),D=C.map(c=>c.createImageData(w,h)),rel=(s,v)=>{let z=0,a=.6;for(let o=0,f=1;o<3;o++,f*=2.1,a*=.5)z+=a*(1-abs(2*ru((s+3)*5*f+ru(v*5,o)*1.2,v*3.2*f)-1));return z};
 for(let j=0;j<h;j++){const v=j/h,hw=g.w(v)*k;for(let i=0;i<w;i++){const s=(i-w/2)/hw,bo=1+.1*(ru(v*16,s>0?5:9)-.5)+.05*(ru(v*50,s>0?2:7)-.5);if(abs(s)>bo)continue;const n=(j*w+i)*4,z=rel(s,v),lu=clamp(.42+(z-rel(s+.03,v))*2.6-s*.2+(z-.55)*.5,.04,1),q=Math.exp(-v*4.5)*(1-abs(s)*.4),al=255*clamp((bo-abs(s))*hw,0,1),P0=[[30+62*lu+120*q*lu,14+28*lu+42*q*lu,20+26*lu+10*q*lu],[20+56*lu,24+64*lu,28+70*lu]];
  for(let m=0;m<2;m++){for(let c=0;c<3;c++)D[m].data[n+c]=P0[m][c];D[m].data[n+3]=al}
  let f=0;for(let r=0;r<RIOS.length;r++){const[,a,b]=RIOS[r];if(v<a-.02||v>b)continue;const lar=(.05+.035*v)*g.L*k*min(1,(b-v)*5+.15)*(r>4?clamp((v-a)*7,0,1):1)*(.75+.5*ru(v*18,r)),d=abs(s-rioS(r,v))*hw;f=max(f,1-d/(lar*2.4))}
  if(f>0){const t=f<.55?f/.55*.5:.5+(f-.55)/.45*.5;D[2].data[n]=255;D[2].data[n+1]=t<.5?50+150*t:125+230*(t-.5);D[2].data[n+2]=t<.5?14:14+230*(t-.5);D[2].data[n+3]=255*clamp(t<.5?t*t*2.4:1,0,1)}}}
 C.forEach((c,m)=>c.putImageData(D[m],0,0));
 const nuv=rgb=>{const c=document.createElement('canvas');c.width=c.height=96;const q=c.getContext('2d');for(let i=0;i<14;i++){const a=i*2.4,r=i*2,X=48+cos(a)*r,Y=48+sin(a)*r,d=q.createRadialGradient(X,Y,0,X,Y,20);d.addColorStop(0,`rgba(${rgb},.3)`);d.addColorStop(1,`rgba(${rgb},0)`);q.fillStyle=d;q.fillRect(0,0,96,96)}return c};
 montes={W,H,A,cinza:nuv('92,62,66'),brasa:nuv('190,70,34'),vapor:nuv('196,214,214')}}
function cratera(i,u,e,M){if(!montes||montes.W!=W||montes.H!=H)esculpe();const{L,cx,by,ry,w}=geoV(),q=semente(12),A=montes.A,puf=(c,X,Y,r,a)=>{x.globalAlpha=a;x.drawImage(c,X-r,Y-r,r*2,r*2);x.globalAlpha=1};
 /* céu, estrelas, luas e serras com névoa */
 const g=x.createLinearGradient(0,0,0,H*.75);for(const[p,a,b]of[[0,'#0c0710','#0b1116'],[.45,'#2e1019','#1c282e'],[.8,'#7a2a18','#3b4a4e'],[1,'#b8481f','#4c5a5b']])g.addColorStop(p,i?b:a);x.fillStyle=g;x.fillRect(0,0,W,H);
 const z=calm?1:1+.09*e;x.translate(cx,by);x.scale(z,z);x.translate(-cx,-by);
 for(let k=0;k<90;k++){const a=q(),b=q(),c=q();if(!i){x.fillStyle=`rgba(255,226,200,${(.15+.55*c)*(1-b)*(.75+.25*sin(T*2+k))})`;x.fillRect(a*W,b*H*.4,1+c*1.5,1+c*1.5)}}
 for(const[a,b,r]of[[.82,.17,.06],[.92,.28,.024]]){const X=W*a,Y=H*b,R=M*r,d=x.createRadialGradient(X-R*.4,Y-R*.3,R*.1,X,Y,R);d.addColorStop(0,i?'#66767a':'#f4cfa6');d.addColorStop(1,i?'#334147':'#8a4a3a');if(!i)glow(x,X,Y,R*2.2,24,.35);x.beginPath();x.arc(X,Y,R,0,TAU);x.fillStyle=d;x.fill();x.fillStyle='rgba(60,24,26,.22)';for(let n=0;n<4;n++){x.beginPath();x.arc(X+cos(n*2.1)*R*.5,Y+sin(n*2.1)*R*.45,R*(.1+.05*(n%3)),0,TAU);x.fill()}}
 [[.16,.13,'#5a2019','#364448'],[.24,.17,'#3b1518','#253136']].forEach(([f,am,a,b],n)=>{x.beginPath();x.moveTo(-9,H*1.1);for(let k=0;k<=90;k++){const X=k/90;x.lineTo(X*(W+18)-9,by+H*f-am*H*(ru(X*(4+n*2)+n*20,1)*.8+ru(X*17+n*9,2)*.22))}x.lineTo(W+9,H*1.1);x.fillStyle=i?b:a;x.fill()});
 /* coluna de fumaça atrás da boca */
 for(let k=0;k<30;k++){const f=(k/30+T*(i?.035:.05))%1,X=cx+sin(k*2.4)*L*(.35+f*.9)+f*f*L*1.6,Y=by-f*H*.52,r=L*(.45+f*1.5),a=min(1,f*7)*(1-f);if(i)puf(montes.vapor,X,Y,r*.8,a*(.25+.3*e));else{puf(montes.cinza,X,Y,r,a*.95);if(f<.45)puf(montes.brasa,X-L*.08,Y+r*.35,r*.75,a*(.45-f)*1.7)}}
 if(!i)glow(x,cx,by-L*.2,L*2.6,18,.6+.08*sin(T*3));
 /* boca: beirada de trás, parede interna, lago */
 const boca=(k,dy,c)=>{x.beginPath();for(let n=0;n<=48;n++){const a=n/48*TAU,r=k*(1+.07*(ru(cos(a)*3+9,sin(a)*3+9)-.5));x.lineTo(cx+cos(a)*L*r,by+dy+sin(a)*ry*r)}x.closePath();if(c){x.fillStyle=c;x.fill()}};
 const corpo=()=>{x.drawImage(A[i],0,by,W,H-by);if(!i){x.save();x.beginPath();x.rect(0,by,W,(H-by)*min(1,.3+e*1.1));x.clip();x.drawImage(A[2],0,by,W,H-by);x.restore();const lim=min(1,.3+e*1.1);for(let r=0;r<RIOS.length;r++)for(let n=0;n<4;n++){const[,a,b]=RIOS[r],v=a+(b-a)*((n/4+T*.07+r*.13)%1);if(v<lim)glow(x,cx+rioS(r,v)*w(v),by+v*(H-by),L*(.13+.14*v),24,.5)}}};
 corpo();boca(.985,0,i?'#3d4a4e':'#6b3024');boca(.93,ry*.1,i?'#10171a':'#22090b');
 x.save();boca(.93,ry*.1);x.clip();
 if(!i){const d=x.createRadialGradient(cx,by+ry*.4,0,cx,by+ry*.4,L*.9);d.addColorStop(0,'#fff0b8');d.addColorStop(.35,'#ffb347');d.addColorStop(1,'#d63d12');x.save();x.translate(0,ry*.32);boca(.84,0,d);x.restore();for(let k=0;k<9;k++){const a=k*2.4+T*.12,r=.2+.07*k;x.beginPath();x.ellipse(cx+cos(a)*L*r,by+ry*.35+sin(a)*ry*r,L*(.09+.02*(k%3)),ry*.09,a*.2,0,TAU);x.fillStyle='rgba(120,28,12,.6)';x.fill()}}
 else{const r=.3+.58*e,Y=by+ry*(.75-.55*e),d=x.createLinearGradient(0,Y-ry*r,0,Y+ry*r);d.addColorStop(0,'#123f47');d.addColorStop(1,'#4fc0b2');x.save();x.translate(0,Y-by);boca(r,0,d);boca(r);x.clip();for(let k=0;k<12;k++){const f=(k*.37+T*.9)%1,X=cx+(q()-.5)*L*1.7*r,V=by+(q()-.5)*ry*1.7*r;x.beginPath();x.ellipse(X,V,L*.12*f+1,ry*.13*f+.5,0,0,TAU);x.lineWidth=1.2;x.strokeStyle=`rgba(214,255,246,${.7*(1-f)})`;x.stroke()}x.restore()}
 x.restore();
 if(!i){/* fonte de lava: cada gota segue uma parábola */
  x.save();x.globalCompositeOperation='lighter';x.lineCap='round';for(let k=0;k<110;k++){const a=ru(k*7.3,1),b=ru(k*3.1,8),d=1.5+b*.9,f=(T/d+a)%1,vx=(ru(k*5.7,3)+ru(k*2.3,6)+ru(k*9.1,4)-1.5)*L*2.2,vy=H*(.3+.36*b*(1-abs(vx)/L/1.6)),P1=n=>{const t=max(0,n)*d;return[cx+vx*t*.8,by+ry*.2-vy*t+H*.21*t*t]},A1=P1(f),B1=P1(f-.028);if(A1[1]>by+H*.3)continue;x.beginPath();x.moveTo(...B1);x.lineTo(...A1);x.lineWidth=M*(.003+.005*a)*(1-f*.5);x.strokeStyle=f<.3?'#ffe9a8':f<.6?'#ff9a3c':'#d8431a';x.stroke();if(k%4==0)glow(x,...A1,M*.022,24,.7*(1-f))}x.restore();
  glow(x,cx,by+ry*.1,L*1.25,30,.75);for(let k=0;k<34;k++){const f=(k*.171+T*.06)%1;x.fillStyle=`rgba(255,${120+k%3*40},70,${.5*(1-f)})`;x.fillRect((k*197.3+T*22+sin(T+k)*24)%W,H*(.95-f*.95),2,2)}}
 else{for(const[n,vel,c,l]of[[110,620,'rgba(170,205,212,.2)',15],[70,1050,'rgba(214,238,242,.36)',30]]){x.beginPath();for(let k=0;k<n;k++){const Y=(k*71.3+(calm?0:T*vel*(1+k%5*.07)))%(H+80)-60,X=(k*137.5+n*31-Y*.2+W)%(W+80);x.moveTo(X,Y);x.lineTo(X-l*.2,Y+l)}x.lineWidth=l/17;x.strokeStyle=c;x.stroke()}
  for(let k=0;k<5;k++){const f=(T*.03+k/5)%1;puf(montes.vapor,W*(f*1.3-.15),H*(.66+.05*(k%3)),M*.3,.3*sin(f*PI))}}}
$('#hP').onclick=()=>{FX.ui();fimH()};
$('#hist').onclick=e=>{if(his&&e.target.id!='hP'&&his.t>.4)cenaH(his.i+1)};
addEventListener('keydown',e=>{if(mode!='hist'||e.repeat)return;if(e.key=='Escape')fimH();else if([' ','Enter','ArrowRight'].includes(e.key)&&e.target.id!='hP'&&his.t>.4){e.preventDefault();cenaH(his.i+1)}});

/* ---------- sala com amigos sem servidor próprio: quem cria repassa as mensagens (mesmas regras de servidor/worker.js).
   O PeerJS público só apresenta os navegadores; depois os dados vão direto por WebRTC. ---------- */
const GELO={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]};
function sinal(id,f){const tk=Math.random().toString(36).slice(2);let w,fim=0,hb;const abre=()=>{w=new WebSocket(`wss://0.peerjs.com/peerjs?key=peerjs&id=${id}&token=${tk}&version=1.5.4`);w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}f(m)};w.onclose=()=>{if(!fim){f({type:'CAIU'});setTimeout(()=>fim||abre(),3000)}}};abre();
 hb=setInterval(()=>{if(w.readyState==1)w.send('{"type":"HEARTBEAT"}')},5000);return{manda:(type,dst,payload)=>w.readyState==1&&w.send(JSON.stringify({type,dst,payload})),close(){fim=1;clearInterval(hb);w.close()}}}
/* espera juntar os caminhos de rede e manda tudo de uma vez */
const junta=pc=>new Promise(ok=>{if(pc.iceGatheringState=='complete')return ok();pc.addEventListener('icegatheringstatechange',()=>pc.iceGatheringState=='complete'&&ok());setTimeout(ok,2500)});
/* o serviço só repassa ofertas neste formato */
const carta=(pc,id)=>({sdp:{type:pc.localDescription.type,sdp:pc.localDescription.sdp},type:'data',connectionId:id,label:id,reliable:true,serialization:'raw',browser:'chrome'});
function direto(sala,criou){const nome='primordia-sala-'+sala,s={readyState:0,hub:criou},pcs=new Set;let sg;
 const fecha=(code=1006)=>{if(s.readyState==3)return;s.readyState=3;sg.close();for(const p of pcs)p.close();setTimeout(()=>s.onclose&&s.onclose({code}))};s.close=()=>{s.onclose=null;fecha()};
 const pega=m=>setTimeout(()=>s.readyState==1&&s.onmessage&&s.onmessage({data:m}));
 if(!criou){const pc=new RTCPeerConnection(GELO),dc=pc.createDataChannel('p');pcs.add(pc);const lim=setTimeout(()=>fecha(4005),20000);let foi=0;
  s.send=m=>{if(dc.readyState=='open')dc.send(m)};dc.onopen=()=>{clearTimeout(lim);s.readyState=1;sg.close()};dc.onmessage=e=>e.data=='x'?fecha(4001):pega(e.data);dc.onclose=()=>fecha();pc.onconnectionstatechange=()=>{if(pc.connectionState=='failed')fecha(s.readyState?1006:4005)};
  sg=sinal('primordia-'+crypto.randomUUID(),async m=>{try{if(m.type=='OPEN'&&!foi){foi=1;await pc.setLocalDescription(await pc.createOffer());await junta(pc);sg.manda('OFFER',nome,carta(pc,'dc_'+Math.random().toString(36).slice(2)))}else if(m.type=='ANSWER'&&m.src==nome&&pc.signalingState=='have-local-offer')await pc.setRemoteDescription({type:'answer',sdp:String(m.payload.sdp.sdp)});else if(m.type=='EXPIRE'&&!s.readyState)fecha(4004)}catch(e){console.warn('conexão',e);fecha(4005)}});return s}
 const v=new Map([[0,{z:0,o:0,t:{i:0,n:0}}]]);let visto=0;const chefe=()=>[...v].reduce((a,b)=>b[1].z<a[1].z||b[1].z==a[1].z&&b[1].o<a[1].o?b:a)[0],poeN=(i,m)=>{if(!i)pega(m);else{const d=v.get(i).dc;if(d.readyState=='open')try{d.send(m)}catch{}}};
 const avisa=()=>{visto=Date.now();const h=chefe(),ids=[...v.keys()];for(const i of ids)poeN(i,JSON.stringify({t:'sala',eu:i,h,ids}))},tira=i=>{if(v.delete(i))avisa()};
 const chega=(i,m)=>{const a=v.get(i),n=Date.now();if(!a||typeof m!='string')return;if(i){if(n-a.t.i>1000)a.t={i:n,n:0};if(++a.t.n>60){a.dc.close();tira(i);return}}
  if(m=='z1'||m=='z0'){a.z=+m[1];if(!a.z)a.o=n;avisa();return}const h=chefe();if(h==i){visto=n;if(m.length<=24000)for(const j of v.keys())if(j!=i)poeN(j,'h'+m);return}if(m.length>1200)return;if(n-visto>5000){v.get(h).z=1;avisa();return}poeN(h,i+'|'+m)};
 s.send=m=>chega(0,m);const lim=setTimeout(()=>fecha(4005),15000);
 sg=sinal(nome,async m=>{if(m.type=='OPEN'){if(!s.readyState){clearTimeout(lim);s.readyState=1;avisa()}}else if(m.type=='ID-TAKEN'){if(!s.readyState)fecha(4006)}else if(m.type=='OFFER'&&pcs.size<16){const pc=new RTCPeerConnection(GELO);pcs.add(pc);let id=0;const some=()=>{pc.close();pcs.delete(pc);if(id)tira(id)};setTimeout(()=>id||some(),25000);pc.onconnectionstatechange=()=>{if(pc.connectionState=='failed')some()};
  pc.ondatachannel=e=>{const dc=e.channel,entra=()=>{if(id)return;if(v.size>=8){dc.send('x');return}id=1;while(v.has(id))id++;v.set(id,{dc,z:0,o:Date.now(),t:{i:0,n:0}});avisa()};dc.onmessage=q=>id&&chega(id,q.data);dc.onclose=some;dc.readyState=='open'?entra():dc.onopen=entra};
  try{await pc.setRemoteDescription({type:'offer',sdp:String(m.payload.sdp.sdp)});await pc.setLocalDescription(await pc.createAnswer());await junta(pc);sg.manda('ANSWER',m.src,carta(pc,String(m.payload.connectionId)))}catch(er){console.warn('conexão',er);some()}}});return s}

/* ---------- pele de basalto: recortes e textura gerados ao abrir ---------- */
(function pele(){const r=semente(77),R=(a,b)=>a+r()*(b-a),poli=(nx,ny,am,ct)=>{const p=[];p.push(`${ct}px ${R(0,am)}px`);for(let i=1;i<nx;i++)p.push(`${(i/nx*100+R(-3,3)).toFixed(1)}% ${R(0,am).toFixed(1)}px`);p.push(`calc(100% - ${ct*R(.7,1.4)}px) ${R(0,am).toFixed(1)}px`);for(let i=1;i<ny;i++)p.push(`calc(100% - ${R(0,am).toFixed(1)}px) ${(i/ny*100+R(-4,4)).toFixed(1)}%`);p.push(`calc(100% - ${R(0,am)}px) calc(100% - ${ct}px)`,`calc(100% - ${ct*1.2}px) calc(100% - ${R(0,am)}px)`);for(let i=nx-1;i>0;i--)p.push(`${(i/nx*100+R(-3,3)).toFixed(1)}% calc(100% - ${R(0,am).toFixed(1)}px)`);p.push(`${ct*R(.7,1.4)}px calc(100% - ${R(0,am)}px)`,`${R(0,am)}px calc(100% - ${ct*R(.8,1.3)}px)`);for(let i=ny-1;i>0;i--)p.push(`${R(0,am).toFixed(1)}px ${(i/ny*100+R(-4,4)).toFixed(1)}%`);p.push(`${R(0,am)}px ${ct}px`);return`polygon(${p.join(',')})`},e=document.documentElement.style;
 for(let i=1;i<4;i++){e.setProperty('--l'+i,poli(4,2,4,9));e.setProperty('--p'+i,poli(7,6,8,24))}
 const c=document.createElement('canvas');c.width=c.height=220;const g=c.getContext('2d');for(let i=0;i<1500;i++){const v=r();g.fillStyle=v>.5?`rgba(255,226,200,${r()*.05})`:`rgba(0,0,0,${r()*.16})`;g.beginPath();g.arc(r()*220,r()*220,r()*1.7,0,TAU);g.fill()}e.setProperty('--tex',`url(${c.toDataURL()})`)})();

/* ---------- entradas ---------- */
$('#bMod').onclick=()=>{audio();modos()};$('#bCod').onclick=()=>{audio();codice()};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(mode=='menu')migalhas.push({x:e.clientX,y:e.clientY,s:random()*9,l:22})});
addEventListener('pointermove',e=>{rato.x=e.clientX;rato.y=e.clientY;rato.on=1});
addEventListener('keydown',e=>{if(mode=='escolha'&&'123'.includes(e.key)&&!e.repeat)pega(+e.key-1)});
addEventListener('resize',arrumaMenu);
if(!document.documentElement.requestFullscreen)$('#vD').hidden=true;if(TOQ)$('#use').textContent='Transformar-se';if(TOQ)$('#pausa p').textContent='Encoste o polegar no lado esquerdo e arraste para nadar. À direita, Impulso atravessa e quebra, e os dois botões ao lado usam seus dons. Na fonte termal aparece o botão de mudar a forma. O musgo verde cura.';

