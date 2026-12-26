'use strict';
/* Primórdia, terceira parte: o que muda de uma partida para outra.
   Objetivos por andar, passagens, missões, ninhos, aliadas, rival, marcadas, musgo, herança e modos de sala. */

/* ---------- passagens: risco e prêmio de cada descida ---------- */
const PASS={
 calma:{n:'Veio calmo',h:165,d:'Menos caçadoras, mas os minerais rendem pouco.',lim:-5,cz:-1,min:.65},
 infest:{n:'Passagem infestada',h:350,d:'Muito mais caçadoras. Vencer a guardiã dá um dom a mais.',lim:7,cz:2,fim:'dom'},
 breu:{n:'Fenda escura',h:265,d:'Quase sem luz. Os minerais rendem o dobro.',breu:1,min:2},
 cristal:{n:'Veio de cristal',h:190,d:'Cristais por toda parte, e o dobro de marcadas.',cri:4,el:2},
 ferv:{n:'Passagem fervente',h:14,d:'O chão explode sem parar. Vencer a guardiã dá uma mutação.',pl:14,fim:'mut'},
 torr:{n:'Correnteza',h:210,d:'A água nunca para. A comida alimenta 35% mais.',cor:1,com:1.35},
 gig:{n:'Berço de gigantes',h:46,d:'Todas são maiores e duram mais. O gel alimenta em dobro.',tam:1.28,gel:2}};
for(const o of[PASS])Object.setPrototypeOf(o,null);
const pas=()=>!net&&!run&&S&&PASS[S.pas]||{},ciclo=()=>!net&&!run&&S?S.cic||0:0;

/* ---------- herança: vale para todas as linhagens da Jornada ---------- */
const HER={vida:{n:'Membrana antiga',h:10,d:'Mais 4% de vida por nível.'},nado:{n:'Memória da corrente',h:195,d:'Nada 2% mais rápido por nível.'},dano:{n:'Fome herdada',h:350,d:'Causa 4% mais dano por nível.'},rec:{n:'Pulso herdado',h:285,d:'Dons recarregam 3% mais rápido por nível.'},cura:{n:'Raiz de musgo',h:130,d:'O musgo cura 12% mais por nível.'},ini:{n:'Berço mineral',h:46,d:'Novas linhagens começam com 6 minerais a mais por nível.'}};
const LEG=(()=>{const o=load('prim.leg',{}),n=v=>Number.isFinite(+v)?max(0,+v|0):0;return{e:n(o.e),u:Object.fromEntries(Object.keys(HER).map(k=>[k,min(5,n(o.u&&o.u[k]))])),m:o.m&&Array.isArray(o.m.p)?o.m:null}})();
const H1=k=>net||run?0:LEG.u[k],custo=k=>[8,16,28,44,64][LEG.u[k]],salvaLeg=()=>store('prim.leg',LEG);
function essencia(n){LEG.e+=n;salvaLeg()}
const METAS=[['come',150,'Coma 150 vezes'],['mata',20,'Vença 20 rivais'],['missao',3,'Cumpra 3 missões'],['ninho',2,'Destrua 2 ninhos'],['cri',6,'Quebre 6 cristais'],['marca',3,'Vença 3 marcadas'],['onda',8,'Vença 8 ondas na Maré'],['gd',2,'Vença 2 guardiões']];
function metas(){const d=hoje();if(!LEG.m||LEG.m.d!=d)LEG.m={d,p:[0,0,0]};const r=semente([...d].reduce((s,c)=>Math.imul(s,33)+c.charCodeAt(0)|0,5)),a=[...METAS],l=[];while(l.length<3)l.push(a.splice(r()*a.length|0,1)[0]);return l}
/* tudo que acontece passa por aqui: missão da vez e metas do dia */
function conta(e,n=1){if(net)return;if(mis&&MIS[mis.k].e==e&&!run){mis.p+=n;if(mis.p>=mis.q)cumpre()}
 metas().forEach((m,i)=>{const p=LEG.m.p;if(m[0]!=e||p[i]>=m[1])return;p[i]=min(m[1],p[i]+n);if(p[i]>=m[1]){essencia(10);toast(`Meta do dia: ${m[2].toLowerCase()}. +10 de essência.`,5000);FX.get()}});if(e!='come')salvaLeg()}
function comeu(f){conta('come');conta(f.k?'gel':'esp');const p=pas();return(p.com||1)*(f.k&&p.gel||1)}

/* ---------- missões curtas ---------- */
const come=t=>P.all.some(p=>p.t==t||p.t=='tromba');
const MIS={
 cac:{e:'mata',q:()=>4,t:140,n:'Vença 4 rivais'},
 esp:{e:'esp',q:()=>30,t:110,n:'Coma 30 esporos',ok:()=>come('filtro')},
 gel:{e:'gel',q:()=>16,t:140,n:'Coma 16 gotas de gel',ok:()=>come('anel')},
 cri:{e:'cri',q:()=>2,t:130,n:'Quebre 2 cristais'},
 int:{e:'tempo',q:()=>35,t:150,n:'Fique 35 s sem se ferir'},
 sem:{e:'mata',q:()=>2,t:140,n:'Vença 2 rivais sem usar o impulso'},
 mar:{e:'marca',q:()=>1,t:150,n:'Vença a célula marcada',ini(){const n=nasce(pick(POOL[S.stage][1]),1.05,{at:longe(500),tier:1});marca(n);n.fero=1;mis.a=n}},
 nin:{e:'ninho',q:()=>1,t:200,n:'Destrua um ninho',ok:()=>npc.some(n=>n.fx=='ninho')},
 fil:{e:'fil',q:()=>1,t:170,n:'Leve o filhote até uma fonte termal',ini(){let p,i=0;do p=longe(380);while(++i<25&&vents.some(v=>hypot(v.x-p.x,v.y-p.y)<560));mis.a=nasce(0,.5,{at:p,ami:1,fx:'filhote',tier:9});mis.a.sp=SPF;mis.a.hpM=mis.a.hp=60+25*S.stage}},
 cor:{e:'cor',q:()=>1,t:20,n:'Chegue à marca antes do tempo acabar',ini(){let p,i=0;do p=longe(520);while(++i<25&&hypot(p.x-P.x,p.y-P.y)>1000);mis.a={...p};mis.t=hypot(p.x-P.x,p.y-P.y)/P.st.v+5}}};
let mis=null,misT=20,misU='';
function novaMis(){const l=Object.keys(MIS).filter(k=>k!=misU&&(!MIS[k].ok||MIS[k].ok())),k=pick(l),m=MIS[k];misU=k;mis={k,p:0,q:m.q(),t:m.t};if(m.ini)m.ini();toast(`Missão: ${m.n.toLowerCase()}.`,4500);FX.glass()}
function cumpre(){const n=5+2*S.stage;const a=mis.a;mis=null;misT=rnd(16,28);S.min+=n;S.ms=(S.ms||0)+1;P.hp=min(P.hpM,P.hp+P.hpM*.2);essencia(2);FX.up();let t=`Missão cumprida. +${n} minerais.`;
 if(a&&a.fx=='filhote'){npc=npc.filter(q=>q!=a);if(ganhaAliada(a.x,a.y))t='Missão cumprida. O filhote cresceu e vai nadar com você.'}
 if(S.ms%3==0){muts++;t+=' Seu corpo vai mudar.'}toast(t,4500);if(S.ms>=15)feito('missoes');save();conta('missao')}
function falha(m){if(mis&&mis.a&&mis.a.fx=='filhote')npc=npc.filter(q=>q!=mis.a);mis=null;misT=rnd(14,24);toast(m,2600)}
const zeraMis=k=>{if(mis&&mis.k==k&&mis.p>0){mis.p=0;toast('A contagem da missão voltou ao começo.',1800)}};

/* ---------- objetivo próprio de cada andar ---------- */
const OBJ=[{q:0,n:'Coma e cresça'},{q:3,n:'Acenda as fontes apagadas'},{q:4,n:'Quebre os lacres de cristal'},{q:3,n:'Resista ao Sorvedouro'},{q:4,n:'Apague os nós de brasa'}];
const SPF={n:'Filhote',ia:'filhote'},SPN={n:'Ninho',ia:'ninho'},SPB={n:'Nó de brasa',ia:'no'},SPR={n:'Rival',ia:'rival'};
let alvs=[],sorv=null,musgos=[],nin=[],rivT=60,ninT=0,muts=0,legT=0,hudV=0;
function vidaZera(){alvs=[];sorv=null;musgos=[];nin=[];mis=null;muts=0;hudV=0}
const longe=(m,b=300)=>{let p,i=0;do p=spot(m,WR-190);while(++i<60&&(naRocha(p.x,p.y,110)||[...vents,...alvs,...npc.filter(n=>n.fixo)].some(o=>hypot(o.x-p.x,o.y-p.y)<b)));return p};
const pronta=()=>S.bio>=STG[S.stage].need&&(S.ob||0)>=OBJ[S.stage].q;
function chama(){if(pronta()&&adv<=0){if(S.stage<4){if(!guard)wakeG()}else if(!boss)wake()}}
function avanca(px,py){S.ob=(S.ob||0)+1;const q=OBJ[S.stage].q;S.min+=4;essencia(2);FX.up();shake=max(shake,.4);ondas.push({x:px,y:py,r:20,m:320,l:.7,h:40});toast(S.ob<q?`${S.ob} de ${q}. +4 minerais.`:S.bio<STG[S.stage].need?'Objetivo cumprido. Falta crescer para chamar a guardiã.':'Objetivo cumprido.',3500);save();chama()}
function cacadoras(n){for(let i=0;i<n;i++)nasce(pick(POOL[S.stage][2]),rnd(1.1,1.4),{at:spot(480,WR-120),fero:1,tier:2})}
function vidaEntra(){const f=OBJ[S.stage].q-(S.ob||0),p=pas();misT=22;rivT=rnd(50,80);ninT=0;
 for(let i=0;i<f;i++){if(S.stage==1)alvs.push({...longe(420),k:'fonte',v:0,r:115});if(S.stage==2)alvs.push({...longe(380),k:'lacre',v:3,r:50,s:i*2.1});
  if(S.stage==4){const q=longe(480),n=nasce(0,1.9,{at:q,fx:'no',fixo:1,tier:9});n.sp=SPB;n.g=G([1.1,1.1,1.1,1.1,1.1],16,3,[['placa',.7],['placa',2.3]]);n.all=build(n.g).all;n.cx=n.x;n.cy=n.y;n.hp=n.hpM=150*(1+.3*ciclo());for(let j=0;j<2;j++)nasce(pick(POOL[4][1]),1,{at:{x:q.x+rnd(-120,120),y:q.y+rnd(-120,120)},tier:1})}}
 if(S.stage==3&&f>0)sorv={t:18,on:0};
 for(let i=0;i<2;i++)musgos.push({...longe(250,240),v:1,t:0,r:95});for(let i=0;i<(S.stage?2:1);i++)poeNinho();
 for(const a of S.al||[])poeAliada(a,P.x-60,P.y+rnd(-60,60));
 for(let i=0;i<(p.cri||0);i++)addCrys();for(let i=0;i<(p.pl||0);i++)plumes.push({...spot(260),r:rnd(65,105),t:rnd(0,6)});
 if(p.breu)breu=.85}
/* vencida a guardiã: prêmio da passagem, nova passagem, dom e editor */
function desce(){const segue=()=>escolha('pas',()=>{S.stage++;S.bio=0;S.ob=0;const novo=S.stage>(S.top||0);S.top=max(S.top||0,S.stage);S.pend=novo;save();novo?escolha('dom',()=>openEdit(true)):openEdit(true)});const f=pas().fim;S.pas='';f?escolha(f,segue):segue()}
function objetivo(dt){
 for(const a of[...alvs]){const d=hypot(a.x-P.x,a.y-P.y);
  if(a.k=='fonte'){if(!dead&&d<a.r){if(!a.ch){a.ch=1;cacadoras(2);toast('A fonte está acordando. Fique dentro do círculo até ela acender.',4000)}a.v+=dt/6;if(random()<dt*8)puff(a.x+rnd(-30,30),a.y+rnd(-30,30),1,24,60)}else a.v=max(0,a.v-dt/14);
   if(a.v>=1){alvs=alvs.filter(q=>q!=a);vents.push({x:a.x,y:a.y});puff(a.x,a.y,40,24,220,1.3);avanca(a.x,a.y)}}
  else if(!dead&&d<P.R+a.r){const u=(P.x-a.x)/(d||1),v=(P.y-a.y)/(d||1);P.x=a.x+u*(P.R+a.r);P.y=a.y+v*(P.R+a.r);if(P.dash>0){a.v--;P.dash=0;P.vx=u*360;P.vy=v*360;puff(a.x+u*a.r,a.y+v*a.r,18,185,190,1);FX.glass();shake=max(shake,.4);
    if(a.v<=0){alvs=alvs.filter(q=>q!=a);for(let i=0;i<8;i++)food.push({x:a.x,y:a.y,vx:rnd(-110,110),vy:rnd(-110,110),k:i%2,v:2.4,s:random()*9,l:40});conta('cri');avanca(a.x,a.y)}
    else{const g=random()*TAU;for(let i=0;i<9;i++)shards.push({x:a.x+cos(g+i*TAU/9)*a.r,y:a.y+sin(g+i*TAU/9)*a.r,vx:cos(g+i*TAU/9)*165,vy:sin(g+i*TAU/9)*165,l:2.6,d:8+S.stage})}}
   else if(!a.dica){a.dica=1;toast('O lacre só cede ao impulso. São três golpes, e ele revida.',4000)}}}
 if(sorv&&S.stage==3&&!guard){const s=sorv;s.t-=dt;if(!s.on&&s.t<=0){s.on=1;s.t=9;s.f=0;hiss(3,150,.45);shake=max(shake,.5);toast('O Sorvedouro abriu no centro. Nade para longe.',3500)}
  else if(s.on){for(const c of dead?npc:[P,...npc]){if(c.fixo||c.gd)continue;const d=hypot(c.x,c.y)||1,f=(74+16*(S.ob||0)+46*max(0,1-d/600))*dt;c.x-=c.x/d*f;c.y-=c.y/d*f}
   for(const f of food){f.x-=f.x*dt*.12;f.y-=f.y*dt*.12}
   const d=hypot(P.x,P.y)||1;if(!dead&&d<118+P.R*.5&&!(P.inv>0)){s.f=1;hurt(P,P.hpM*.34,null);P.vx=P.x/d*760;P.vy=P.y/d*760;P.inv=max(P.inv,1.4);shake=1}
   if(s.t<=0){s.on=0;s.t=17;if(dead)return;if(s.f)toast('O Sorvedouro alcançou você. Essa não contou.',3500);else{avanca(P.x,P.y);if(S.ob>=OBJ[3].q)sorv=null}}}}}

/* ---------- musgo: cura quem fica dentro e murcha com o uso ---------- */
function musgo(dt,L){for(const m of musgos){if(m.t>0){m.t-=dt;if(m.t<=0){Object.assign(m,longe(0,240),{v:1,t:0});m.x|=0;m.y|=0;if(net)net.full=1}continue}let uso=0;
  for(const c of L)if(c.hp>0&&c.hp<c.hpM&&!c.ch&&hypot(c.x-m.x,c.y-m.y)<m.r+c.R*.3){c.hp=min(c.hpM,c.hp+c.hpM*.13*(c.me&&!net?1+.12*H1('cura'):1)*dt);uso++;if(random()<dt*5)puff(c.x+rnd(-20,20),c.y+rnd(-20,20),1,120,40,.8)}
  m.v=min(1,m.v+(uso?-dt*uso/7:dt/40));if(m.v<=0){m.v=0;m.t=net?7:14;if(net)net.full=1}}}

/* ---------- ninhos ---------- */
function poeNinho(){const n=nasce(0,2.1,{at:longe(520,340),fx:'ninho',fixo:1,tier:9});n.sp=SPN;n.cx=n.x;n.cy=n.y;n.hp=n.hpM=(85+55*S.stage)*(1+.3*ciclo());n.cu=2;n.id=random();for(let i=0;i<2;i++)cria(n)}
function cria(n){const a=random()*TAU,q=nasce(pick([...POOL[S.stage][1],...POOL[S.stage][2]]),rnd(.75,1),{at:foraRocha({x:n.x+cos(a)*110,y:n.y+sin(a)*110}),tier:1,nid:n.id});return q}
XIA.ninho=(n,dt)=>{parada(n,dt);const d=hypot(P.x-n.x,P.y-n.y);if(dead||d>560)return;if((n.cu-=dt)<=0){n.cu=6.5;if(npc.filter(q=>q.nid==n.id).length<4){const q=cria(n);q.fero=d<420?1:0;puff(q.x,q.y,14,q.g.h,120);FX.gel()}}};
const parada=(n,dt)=>{n.x=n.cx;n.y=n.cy;n.vx=n.vy=0;n.a=n.sd+sin(T*.4+n.sd)*.2;for(const k of['inv','flash','slow','wind'])if(n[k]>0)n[k]-=dt};
XIA.no=(n,dt)=>{parada(n,dt);if(dead||hypot(P.x-n.x,P.y-n.y)>540)return;n.cu=(n.cu??2)-dt;if(n.cu<.6)n.wind=.1;if(n.cu<=0){n.cu=3.1;n.gi=(n.gi||0)+.3;for(let i=0;i<9;i++){const a=n.gi+i*TAU/9;shards.push({x:n.x+cos(a)*n.R,y:n.y+sin(a)*n.R,vx:cos(a)*150,vy:sin(a)*150,l:3.2,d:11})}hiss(.2,1900,.2)}};

/* ---------- aliadas: no máximo duas ---------- */
const NOMES=['Faísca','Pérola','Seixo','Lúmen','Bruma','Cinza','Âmbar','Gota','Fagulha','Musgo'],TIPOS=[2,3,4,5,6];
function poeAliada(a,px,py){const s=SPC[a.i],n=nasce(a.i,.85+.09*S.stage,{at:{x:px,y:py},ami:1,fx:'ami',tier:9,al:a});n.sp={...s,ia:'aliada'};n.g.h=150;n.hp=n.hpM*=1.5+.25*S.stage;n.inv=1.5;return n}
function ganhaAliada(px,py){S.al=S.al||[];if(S.al.length>=2)return false;const a={i:pick(TIPOS),n:pick(NOMES.map((_,i)=>i).filter(i=>!S.al.some(q=>q.n==i)))};S.al.push(a);poeAliada(a,px,py);save();return NOMES[a.n]}
XIA.aliada=(n,dt)=>{n.hp=min(n.hpM,n.hp+n.hpM*.012*dt);n.ai-=dt;const dp=hypot(P.x-n.x,P.y-n.y);if(dp>1300){n.x=P.x-70;n.y=P.y}
 if(n.ai<=0){n.ai=.4;n.tg=null;let b=330;if(!dead&&n.hp>n.hpM*.3)for(const q of npc){if(q.ami||q.gd||q.hp<=0||q.preso||q.size>n.size*1.9&&!q.fixo)continue;const d=hypot(q.x-P.x,q.y-P.y);if(d<b){b=d;n.tg=q}}}
 if(n.tg&&n.tg.hp>0){const d=hypot(n.tg.x-n.x,n.tg.y-n.y);if(d<150&&n.cd<=0){n.dash=.3;n.cd=3}swim(n,atan2(n.tg.y-n.y,n.tg.x-n.x),1.25,dt)}else{const a=n.sd+T*.3,X=P.x+cos(a)*(P.R+62),Y=P.y+sin(a)*(P.R+62),d=hypot(X-n.x,Y-n.y);swim(n,d<16?null:atan2(Y-n.y,X-n.x),d>200?1.7:min(1.2,d/70),dt)}};
XIA.filhote=(n,dt)=>{const d=hypot(P.x-n.x,P.y-n.y);if(!n.vem&&!dead&&d<130){n.vem=1;toast('O filhote segue você. Proteja-o até uma fonte termal.',3500);FX.glass()}n.vem&&!dead&&d>P.R+n.R+22?swim(n,atan2(P.y-n.y,P.x-n.x),d>240?1.9:1.45,dt):swim(n,null,0,dt);
 if(n.vem&&mis&&mis.a==n&&vents.some(v=>hypot(v.x-n.x,v.y-n.y)<120))setTimeout(()=>mis&&mis.a==n&&conta('fil'))};

/* ---------- a rival: foge, evolui e volta em outro andar ---------- */
const DR=['brasa','pulso','fenda','casca','geada','enxame','remoinho'],nomeR=()=>nomeN(S.riv.a,S.riv.b);
function chegaRival(){const r=S.riv||(S.riv={a:random()*16|0,b:random()*16|0,h:random()*360|0,nv:0,st:-1}),v=r.nv,l=v>7?3:v>3?2:1,g=refit(G([1.25,1,1.05,1,1.15],r.h,[1,2,3,4][v%4],[['anel',0],['agulha',.6],['fita',PI],...[['cilio',1.6],['placa',1.1],['sifao',2.7],['arco',2.1],['esporao',.95]].slice(0,1+v)],l),4+v);
 const n=nasce(0,1,{at:spot(620,WR-120),fx:'rival',tier:9,cdD:3}),s=1.1+.07*v+.1*S.stage,b=build(g);Object.assign(n,b,{g,sp:SPR,size:s,R:22*s,riv:1,don:DR[v%DR.length]});n.hp=n.hpM=b.st.hp*s**1.2*(1.3+.16*v)*(1+.3*ciclo());r.st=S.stage;save();
 toast(v?`${nomeR()} voltou, mais forte do que antes.`:`${nomeR()}, de uma linhagem rival, encontrou você.`,5000);FX.boom()}
XIA.rival=(n,dt)=>{if(n.hp<=0)return;const dx=P.x-n.x,dy=P.y-n.y,d=hypot(dx,dy)||1,w=atan2(dy,dx);n.tg=P;n.cdD-=dt;
 if(n.fg>0||n.hp<n.hpM*.3){if(!n.fg){n.fg=8;toast(`${nomeR()} está fugindo. Não a deixe escapar.`,3200)}n.fg-=dt;n.tg=null;const r=hypot(n.x,n.y);swim(n,r>WR-220?atan2(-n.y,-n.x)+1.2:w+PI,1.3,dt);if(n.fg<=0||d>1000){n.hp=0;puff(n.x,n.y,30,n.g.h,150,1);S.riv.nv=min(12,S.riv.nv+1);toast(`${nomeR()} escapou e vai aprender com isso.`,4000);save()}return}
 if(!visivel()){swim(n,n.a+.6,.4,dt);return}
 if(n.wind>0){n.wind-=dt;if(n.wind<=0){if(n.gol){n.gol=0;n.a=w;dom(n,n.don)}else{n.dash=.4;n.cd=3.6}}swim(n,w,.06,dt);return}
 if(d<430&&n.cdD<=0){n.cdD=max(4,7-.25*S.riv.nv);n.gol=1;n.wind=.55}else if(d<240&&n.cd<=0)n.wind=.45;swim(n,d<150&&n.cd>1.5?w+1.9:w,1.02,dt)};

/* ---------- marcadas: rivais comuns com uma vantagem ---------- */
const MAR={vel:{h:180},cou:{h:40},ven:{h:80},est:{h:15},vam:{h:335}};
function marca(n,k=pick(Object.keys(MAR))){n.mar=k;n.size*=1.2;n.R*=1.2;n.hp=n.hpM*=1.75;if(k=='vel')n.tv=1.35;if(k=='ven')n.st={...n.st,sul:max(1,n.st.sul)}}
function vidaSpawn(n){const p=pas(),c=ciclo(),t=(p.tam||1)*(1+.04*c);n.size*=t;n.R*=t;n.hp=n.hpM*=t**1.2*(1+.3*c);if(n.tier&&n.sp.ia!='cardume'&&n.sp.ia!='embosca'&&random()<(.05+.02*S.stage)*(p.el||1))marca(n)}

/* espécies novas: a Ama cura as outras, a Dobradeira se parte em duas */
XIA.cura=(n,dt)=>{n.cu=(n.cu??2)-dt;const d=hypot(P.x-n.x,P.y-n.y);if(n.cu<=0){n.cu=3;let u=0;for(const o of npc)if(o!=n&&!o.ami&&!o.fixo&&!o.gd&&o.hp<o.hpM&&hypot(o.x-n.x,o.y-n.y)<230){o.hp=min(o.hpM,o.hp+o.hpM*.2);u=1}if(u)ondas.push({x:n.x,y:n.y,r:n.R,m:230,l:.5,h:130})}
 if(!dead&&d<210){swim(n,atan2(n.y-P.y,n.x-P.x),1.05,dt);return}n.ai-=dt;if(n.ai<=0){n.ai=1;n.am=null;let b=600;for(const o of npc)if(o.tier==2){const q=hypot(o.x-n.x,o.y-n.y);if(q<b){b=q;n.am=o}}}const a=n.am;a&&a.hp>0&&hypot(a.x-n.x,a.y-n.y)>110?swim(n,atan2(a.y-n.y,a.x-n.x),.9,dt):swim(n,n.a+.3,.3,dt)};
XIA.divide=(n,dt)=>think(n,dt);

/* ---------- ligações com o combate ---------- */
/* falso: esse golpe não vale */
function valeGolpe(V,from){if(net)return!(from&&from.net&&V.net&&from!=V&&net.md&&lado(from)==lado(V));
 if(V.ami&&from&&(from.me||from.ami)||V.me&&from&&from.ami)return false;if((V.fixo||V.riv)&&!(from&&(from.me||from.ami)))return false;return true}
function danoVida(V,d,from){if(net)return from&&from.ch?d*.5:V.ch&&from&&from.bot?d*.25:d;if(from&&from.me)d*=1+.04*H1('dano');if(V.mar=='cou')d*=.6;if(V.me){d*=1+.15*ciclo();zeraMis('int')}if(from&&from.mar=='vam')from.hp=min(from.hpM,from.hp+d);return d}
function vidaAbate(V){if(net)return;const eu=V.by&&(V.by.me||V.by.ami);
 if(V.me){if(V.by&&V.by.riv){S.riv.nv=min(12,S.riv.nv+1);setTimeout(()=>toast(`${nomeR()} venceu e ficou mais forte.`,3000),900)}if(mis)falha('Missão perdida.');return}
 if(V.sp.ia=='divide'&&!V.meia)for(const s of[-1,1])nasce(SPC.indexOf(V.sp),V.size*.66,{at:{x:V.x+s*18,y:V.y+s*12},meia:1,tier:1,inv:.5});
 if(V.mar=='est')for(let i=0;i<10;i++)shards.push({x:V.x,y:V.y,vx:cos(i*TAU/10)*190,vy:sin(i*TAU/10)*190,l:1.9,d:10});
 if(V.fx=='ami'){S.al=(S.al||[]).filter(a=>a!=V.al);toast(`${NOMES[V.al.n]} se desfez.`,3200);if(!run)save();return}
 if(V.fx=='filhote'){if(mis&&mis.a==V)falha('O filhote não resistiu.');return}
 if(!eu)return;if(!V.fixo)conta('mata');if(V.gd){conta('gd');essencia(run?1:4)}
 if(V.mar){S.min+=run?0:4;essencia(1);conta('marca');for(let i=0;i<5;i++)food.push({x:V.x,y:V.y,vx:rnd(-90,90),vy:rnd(-90,90),k:1,v:2.4,s:random()*9,l:40});if(run&&run.b=='fren')runPonto(60,1)}
 if(V.fx=='no')avanca(V.x,V.y);
 if(V.fx=='ninho'){S.min+=8;essencia(3);ninT=75;FX.boom();shake=max(shake,.6);for(let i=0;i<9;i++)food.push({x:V.x,y:V.y,vx:rnd(-130,130),vy:rnd(-130,130),k:1,v:2.4,s:random()*9,l:45});conta('ninho');feito('ninho');
  const a=random()<.5&&ganhaAliada(V.x,V.y),l=locked()[0];if(a)toast(`${a} estava presa no ninho e agora nada com você. +8 minerais.`,5000);else if(l&&random()<.6){frag.push({x:V.x,y:V.y,t:l,w:.5});toast('Ninho destruído. +8 minerais e uma peça nova.',4000)}else{cristal();toast('Ninho destruído. +8 minerais, e seus dons recarregaram.',4000)}}
 if(V.riv){S.riv.nv=min(12,S.riv.nv+1);S.riv.v=(S.riv.v||0)+1;S.min+=12;essencia(6);muts++;feito('rival');const a=S.stage==4&&ganhaAliada(V.x,V.y);toast(a?`${nomeR()} se rendeu e deixou ${a} com você para a última luta.`:`${nomeR()} caiu. +12 minerais, e seu corpo vai mudar.`,5500);save()}}

/* ---------- passo da Jornada ---------- */
function vida(dt){if((legT+=dt)>9){legT=0;salvaLeg()}if(run)return;
 if(muts>0&&!dead&&pm<=0&&adv<=0){muts--;escolha('mut',()=>{save();go('jogo')});return}
 musgo(dt,dead?npc.filter(n=>n.ami):[P,...npc.filter(n=>n.ami)]);objetivo(dt);
 if(boss&&!boss.ref&&boss.n.filter(n=>n.hp>0).length<=3){boss.ref=1;cacadoras(3);toast('A Mãe-Obsidiana chamou as filhas.',3500)}
 if(ninT>0&&!guard&&!boss&&(ninT-=dt)<=0&&npc.filter(n=>n.fx=='ninho').length<2)poeNinho();
 if(dead||guard||boss||adv>0||tip<9)return;
 if(mis){mis.t-=dt;if(mis.k=='int')conta('tempo',dt);if(mis&&mis.k=='cor'&&hypot(mis.a.x-P.x,mis.a.y-P.y)<P.R+46)conta('cor');if(mis&&mis.t<=0)falha('O tempo da missão acabou.')}else if((misT-=dt)<=0)novaMis();
 if((!S.riv||S.riv.st!=S.stage)&&S.time>90&&(rivT-=dt)<=0)chegaRival()}

/* ---------- desenho ---------- */
function vidaFundo(vis){
 for(const m of musgos)if(m.v>0&&vis(m,m.r+30)){const f=.25+.75*m.v;glow(x,m.x,m.y,m.r*1.5,120,.42*f);x.lineCap='round';for(let i=0;i<26;i++){const a=i*2.4,r=m.r*Math.sqrt((i+.5)/26),X=m.x+cos(a)*r,Y=m.y+sin(a)*r,h=(9+i%4*4)*f,s=sin(T*1.4+i)*3;x.lineWidth=3;x.strokeStyle=`hsla(${105+i%5*9},55%,${38+i%3*9}%,${.8*f})`;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+s*.4,Y-h*.6,X+s,Y-h);x.stroke();x.beginPath();x.arc(X+s,Y-h,2.6*f,0,TAU);x.fillStyle=`rgba(214,255,170,${.9*f})`;x.fill()}
  x.beginPath();x.arc(m.x,m.y,m.r,-PI/2,-PI/2+TAU*m.v);x.lineWidth=2.5;x.strokeStyle='rgba(190,255,150,.45)';x.stroke()}
 for(const a of alvs)if(vis(a,180)){if(a.k=='fonte'){glow(x,a.x,a.y,110,24,.12+.6*a.v);for(let i=0;i<9;i++){const b=i/9*TAU;x.beginPath();x.ellipse(a.x+cos(b)*46,a.y+sin(b)*46,17,12,b+.4,0,TAU);x.fillStyle='#1a1318';x.fill();x.lineWidth=1.5;x.strokeStyle=i/9<a.v?'#ff8a4c':'#54434c';x.stroke()}x.setLineDash([9,9]);x.beginPath();x.arc(a.x,a.y,a.r,0,TAU);x.lineWidth=2;x.strokeStyle='rgba(255,170,110,.4)';x.stroke();x.setLineDash([]);x.beginPath();x.arc(a.x,a.y,a.r,-PI/2,-PI/2+TAU*a.v);x.lineWidth=5;x.strokeStyle='#ff9a5a';x.stroke()}
  else{glow(x,a.x,a.y,120,285,.5+.15*sin(T*2+a.s));hexa(x,a.x,a.y,a.r,.52);x.fillStyle='rgba(24,14,30,.9)';x.fill();x.lineWidth=3;x.strokeStyle='hsl(285,60%,72%)';x.stroke();crystal(a,42,285);for(let i=0;i<a.v;i++){x.beginPath();x.arc(a.x+(i-(a.v-1)/2)*15,a.y+a.r+15,4,0,TAU);x.fillStyle='#e9c6ff';x.fill()}}}
 if(sorv&&S.stage==3){const o=sorv.on,q=o?1:clamp(1-sorv.t/6,0,1)*.6+.15;glow(x,0,0,260,350,.5*q);x.lineWidth=4;for(let i=0;i<7;i++){x.beginPath();for(let j=0;j<18;j++){const r=(o?520:210)*(1-j/19),a=T*(o?-2.6:-.6)+i*TAU/7+j*.2;x.lineTo(cos(a)*r,sin(a)*r)}x.strokeStyle=`rgba(255,150,170,${.3*q})`;x.stroke()}x.beginPath();x.arc(0,0,118*(.5+.5*q),0,TAU);x.fillStyle='#0a0508';x.fill();x.lineWidth=5;x.strokeStyle=o?'#ff6a5a':'#5e3a44';x.stroke();if(o)for(let i=0;i<14;i++){const a=i*TAU/14+sin(T*3)*.1;x.beginPath();x.moveTo(cos(a-.12)*118,sin(a-.12)*118);x.lineTo(cos(a)*78,sin(a)*78);x.lineTo(cos(a+.12)*118,sin(a+.12)*118);x.fillStyle='#f3d9c8';x.fill()}}
 if(mis&&mis.k=='cor'){const a=mis.a;glow(x,a.x,a.y,90,48,.7);x.beginPath();x.arc(a.x,a.y,40+5*sin(T*6),0,TAU);x.lineWidth=4;x.strokeStyle='#ffd98a';x.stroke()}}
function ninhoDes(n){x.save();x.translate(n.x,n.y);if(n.flash>0)x.globalAlpha=.6;glow(x,0,0,n.R*2.2,350,.45);for(let i=0;i<11;i++){const a=i*TAU/11+n.sd,r=n.R*1.05;x.save();x.rotate(a);x.beginPath();x.moveTo(r*.55,-12);x.quadraticCurveTo(r*1.1,-9,r*(1.38+.06*sin(T*2+i)),0);x.quadraticCurveTo(r*1.1,9,r*.55,12);x.closePath();x.fillStyle='#2b1a24';x.fill();x.lineWidth=2;x.strokeStyle='#93506a';x.stroke();x.restore()}
 x.beginPath();x.arc(0,0,n.R*.82,0,TAU);x.fillStyle='#1c1018';x.fill();x.lineWidth=3;x.strokeStyle='#c26a80';x.stroke();for(let i=0;i<6;i++){const a=i*2.4,r=n.R*.17*Math.sqrt(i)*1.4,s=n.R*(.2+.025*sin(T*3+i*2));glow(x,cos(a)*r,sin(a)*r,s*2,350,.5);x.beginPath();x.arc(cos(a)*r,sin(a)*r,s,0,TAU);x.fillStyle='rgba(255,140,160,.55)';x.fill();x.strokeStyle='#ffd0d8';x.lineWidth=1.3;x.stroke()}x.restore();
 if(n.hp<n.hpM){x.fillStyle='rgba(0,0,0,.5)';x.fillRect(n.x-n.R,n.y-n.R*1.7,n.R*2,5);x.fillStyle='#ff8a6a';x.fillRect(n.x-n.R,n.y-n.R*1.7,n.R*2*n.hp/n.hpM,5)}return true}
const CT=['#ff9a5e','#7fe3ff'];
function vidaFrente(vis){x.textAlign='center';x.font='15px Filamento';
 for(const n of npc){if(!vis(n,n.R*2.4))continue;if(n.mar&&!(n.veu>0)){const h=MAR[n.mar].h;x.save();x.translate(n.x,n.y);x.rotate(T*.8);for(let i=0;i<3;i++){x.beginPath();x.arc(0,0,n.R*1.62,i*TAU/3,i*TAU/3+1.3);x.lineWidth=3;x.strokeStyle=`hsla(${h},95%,68%,.85)`;x.stroke()}x.restore()}
  if(n.fx=='ami'||n.riv||n.fx=='filhote'){x.fillStyle=n.riv?'#ff9c86':'#bdf5b0';x.fillText(n.riv?nomeR():n.al?NOMES[n.al.n]:'Filhote',n.x,n.y-n.R*1.8-7)}}
 if(net&&net.md==1)for(const c of[P,...npc])if(c&&!c.dead&&vis(c,90)&&!(c.veu>0&&c!=P)){x.beginPath();x.arc(c.x,c.y,c.R*1.55,0,TAU);x.lineWidth=2.5;x.globalAlpha=.6;x.strokeStyle=CT[lado(c)];x.stroke();x.globalAlpha=1}}
function perto(l){return l.reduce((a,b)=>!a||hypot(b.x-P.x,b.y-P.y)<hypot(a.x-P.x,a.y-P.y)?b:a,null)}
function vidaSetas(){const a=!net&&!run&&!guard&&!boss&&perto(S.stage==4?npc.filter(n=>n.fx=='no'):alvs);if(a)arrow(a.x,a.y,285);if(mis&&mis.a&&mis.a.x!=null)arrow(mis.a.x,mis.a.y,50);const r=npc.find(n=>n.riv);if(r)arrow(r.x,r.y,350);if(P.hp<P.hpM*.65){const m=perto(musgos.filter(m=>m.v>.1));if(m)arrow(m.x,m.y,115)}const c=net&&net.c[8];if(c&&!c.dead)arrow(c.x,c.y,0);if(sorv&&sorv.on)arrow(0,0,350)}
/* ícone de uma passagem na tela de escolha */
function pasDes(g,q,w){glow(g,0,0,w*.5,q.h,.6);for(let i=0;i<9;i++){const a=i*TAU/9+T*.05;hexa(g,cos(a)*w*.3,sin(a)*w*.3,w*.105,i);g.fillStyle='#241820';g.fill();g.lineWidth=2;g.strokeStyle=`hsla(${q.h},60%,${48+8*sin(T*2+i)}%,.9)`;g.stroke()}g.beginPath();g.arc(0,0,w*.2,0,TAU);g.fillStyle='#0b0609';g.fill();for(let i=0;i<4;i++){const k=(T*.25+i/4)%1;g.beginPath();g.arc(0,0,w*.2*(1-k),0,TAU);g.lineWidth=2;g.strokeStyle=`hsla(${q.h},90%,70%,${k*.8})`;g.stroke()}}

/* ---------- textos na tela ---------- */
function vidaHud(){if(T-hudV<.25&&T>=hudV)return;hudV=T;let a='',b='';
 if(net){if(net.md==1){const s=somas();a=`Time Brasa ${s[0]}`;b=`Time Gelo ${s[1]}`}else if(net.md==2)a='Vençam a Matriarca juntos'}
 else if(!run){const o=OBJ[S.stage];a=guard?'Vença a guardiã':boss?'Fira os nós quando ela se abrir':(S.ob||0)<o.q?`${o.n}: ${S.ob||0} de ${o.q}`:S.bio<STG[S.stage].need?`Coma e cresça: ${S.bio/STG[S.stage].need*100|0}%`:'';if(mis){const m=MIS[mis.k];b=`${m.n}${mis.q>1?`: ${mis.p|0} de ${mis.q}`:''}. ${Math.ceil(mis.t)} s`}}
 $('#mO').textContent=a;$('#mM').textContent=b;$('#mis').className=net?'t':''}
function vidaPausa(){const l=metas().map((m,i)=>`${m[2]}: ${LEG.m.p[i]|0} de ${m[1]}`);const p=pas();$('#pI').replaceChildren(...(net?[]:[...(!run&&p.n?[el('li','',`${p.n}. ${p.d}`)]:[]),el('li','',`Metas do dia. ${l.join('. ')}.`),el('li','',`Essência: ${LEG.e}. Gaste no Códice, em Herança.`)]))}
/* aba Herança do códice */
function heranca(it,cv2){const ms=metas();return[...Object.keys(HER).map(k=>{const n=LEG.u[k],e=it(1,cv2(g=>celMut2(g,k)),`${HER[k].n} ${n} de 5`,HER[k].d),b=btn(n>4?'No máximo':`${custo(k)} de essência`,'sm',()=>{if(n>4||LEG.e<custo(k))return;LEG.e-=custo(k);LEG.u[k]++;salvaLeg();FX.up();codLista()});b.disabled=n>4||LEG.e<custo(k);e.lastChild.append(b);return e}),
 ...ms.map((m,i)=>it(1,cv2(g=>{const f=LEG.m.p[i]/m[1];hexa(g,0,0,22,.52);g.fillStyle='#2b2026';g.fill();g.beginPath();g.arc(0,0,15,-PI/2,-PI/2+TAU*f);g.lineWidth=6;g.strokeStyle='#ff8a4c';g.stroke()}),'Meta do dia',`${m[2]}. ${LEG.m.p[i]|0} de ${m[1]}. Vale 10 de essência.`))]}
const celMut2=(g,k)=>drawCell(g,{s:[1.1,1,1.1,1,1.1],h:HER[k].h,pat:4,b:0,p:[]},[],16,{sd:k.length,glow:.6});
/* novo ciclo: recomeça do primeiro andar com tudo que já é seu, em uma poça mais dura */
$('#fCic').onclick=()=>{audio();FX.up();S.cic=(S.cic||0)+1;Object.assign(S,{stage:0,bio:0,ob:0,mm:0,pas:'',endless:false});if(S.riv)S.riv.st=-1;feito('ciclo');save();start();toast(`Ciclo ${S.cic+1}. A poça se refez, mais dura do que antes.`,5000)};

/* ---------- salas: modos, times, chefe e troca de célula ---------- */
const SALAM=[{n:'Maior célula',d:'Oito minutos. Vence quem terminar maior.'},{n:'Times',d:'4 contra 4. Vence o time com mais massa.'},{n:'Contra a Matriarca',d:'Todos juntos contra uma chefe gigante.'}];
let salaM=0;
const lado=c=>net.md==1?c.pid&1:net.md==2?+(c.pid==8):c.pid,somas=()=>[0,1].map(t=>Math.round(net.c.reduce((s,c)=>s+(c&&c.pid<8&&lado(c)==t?c.bio:0),0)));
const GCH=G([1.3,1.3,1.2,1.25,1.35],12,2,[['anel',0],['agulha',.7],['placa',1.35],['fita',2.7]],2);
const vidaCh=()=>4000+1800*net.ids.length;
function poeChefe(){if(net.md!=2){net.c.length=8;return}net.bh=vidaCh();const c=net.c[8]=cel(8,{g:JSON.parse(JSON.stringify(GCH)),bot:1,eq:[],at:{x:0,y:0}});c.hp=c.hpM;c.tb=6}
const ATQ=['anel','pulso','fenda','remoinho','anel','geada','enxame'];
function chefeNet(c,dt){const h=vidaCh();if(h>net.bh){c.hp+=h-net.bh;net.bh=c.hpM=h;net.full=1}let t=null,b=1e9;for(const o of net.c)if(o&&o!=c&&!o.dead&&!(o.veu>0)){const d=hypot(o.x-c.x,o.y-c.y)*(o.bot?1.5:1);if(d<b){b=d;t=o}}const is=isca(c,600);if(is)t=is;if(!t)return[null,0];const w=atan2(t.y-c.y,t.x-c.x),bravo=c.hp<c.hpM*.5;c.tv=bravo?1.1:.85;
 if(c.wind>0){c.wind-=dt;if(c.wind<=0){const a=c.a;if(c.gol=='anel')for(let i=0;i<(bravo?7:5);i++){c.a=norm(w+i*TAU/(bravo?7:5));lanca(c,'brasa')}else{if(c.gol!='pulso')c.a=w;lanca(c,c.gol)}c.a=a}return[w,.05]}
 if((c.tb-=dt)<=0){c.tb=bravo?2.3:3.4;c.wind=.85;c.gol=ATQ[c.iq=((c.iq??-1)+1)%ATQ.length];if(c.gol=='pulso'&&b>330)c.gol='fenda'}
 if(b<300&&random()<dt*.5)impulso(c);return[w,.85]}
function trocaCel(i,o){const v=net.c[i],c=cel(i,{...o,bot:0,bio:v.bio,k:v.k,at:{x:v.x,y:v.y}});Object.assign(c,{a:v.a,me:v.me,dead:v.dead,pc:v.pc,dp:v.dp,ds:v.ds,cd:v.cd,in:v.in,edT:v.edT,inv:1.2,hp:v.dead?0:c.hpM*clamp(v.hp/v.hpM,.05,1)});v.hp=0;net.c[i]=c;net.full=1;if(P==v)P=c}
/* chamada ao emergir do editor durante uma partida de sala */
function emerge(){FX.get();if(net.host)trocaCel(net.eu,{g:S.g,eq:S.eq,na:NP.na,nb:NP.nb});else apresenta();go(net.ph?'placar':'jogo')}
/* quem está no editor fica protegido, mas só por 15 segundos */
function noEditor(c,ed,dt){c.edT=clamp((c.edT??15)+(ed?-dt:dt/4),0,15);if(ed&&c.edT>0)c.inv=max(c.inv,.8)}
function textoFim(r,i){if(net.md==1){const s=somas(),m=lado(P),g=s[m]>=s[1-m];return[g?'Seu time venceu':'Seu time perdeu',g]}if(net.md==2)return net.ph==2?['Vocês venceram a Matriarca',true]:['A Matriarca resistiu',false];return[i?`Você ficou em ${i+1}º`:'Você dominou a poça',!i]}
function abreSala(){const o=$('#oModo');o.style.display=criei?'':'none';if(criei)opts('#oModo',SALAM,()=>salaM,i=>salaM=i)}

resize();arrumaMenu();go('menu');requestAnimationFrame(frame);
