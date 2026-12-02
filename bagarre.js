'use strict';
/* ==========================================================================
   BAGARRE AU SALOON — on reprend tel quel le moteur de « Baffes ivres au
   saloon » (Rapier : corps rigides, articulations pilotées en PD, marche
   active, ivresse, muscles, baffes, objets) et on le dessine en papier.
   L'hôte fait tourner toute la physique ; les autres envoient leurs
   commandes et reçoivent les positions de chaque morceau de corps.
   ========================================================================== */
REGLAGES.bagarre=[
  {c:'duree',n:'Durée de la manche',min:60,max:900,pas:30,d:240,u:'temps'},
  {c:'ivresse',n:'Ivresse de départ',min:0,max:1,pas:.05,d:.5,u:'×'},
  {c:'spectateurs',n:'Spectateurs debout',min:0,max:4,pas:1,d:2},
  {c:'attables',n:'Clients attablés',min:0,max:6,pas:1,d:3},
  {c:'botsCognent',n:'Les bots cognent',choix:['non','oui'],d:1}
];
const BF={pret:false,attente:false,R:null,M:null,monde:null,h:[],lacet:Math.PI,tangage:.32,dist:4.2,camD:4.2,camC:null,
  acc:0,souris:{l:false,r:false,lTap:false,rTap:false},entrees:{},ko:[],bulles:[],nBulle:0,cibles:null,gui:null,
  guiVisible:false,dernierT:0,koAvant:[],epaule:.45,sens:.0025};
const moiBF=()=>ligne?ligne.moi:0;

/* ---------- chargement du moteur (4 Mo : on le lance en avance) ---------- */
function chargerMoteur(){
  if(BF.charge)return BF.charge;
  BF.charge=Promise.all([import('./lib/rapier.mjs'),import('./baffes-moteur.js')]).then(async([r,m])=>{
    const R=r.default;await R.init();BF.R=R;BF.M=m;
    BF.F0=JSON.parse(JSON.stringify(m.F));BF.L0=JSON.parse(JSON.stringify(m.Lg));
    lireReglagesPhysiques();BF.pret=true;
    if(BF.attente){BF.attente=false;construireMonde();}
  }).catch(e=>{console.error('moteur bagarre',e);BF.erreur=e;});
  return BF.charge;
}
setTimeout(chargerMoteur,1200);

/* ---------- réglages physiques gardés dans le navigateur (comme dans le jeu d'origine) ---------- */
const CLE_REGLAGES='baffes-ivres-reglages';
function lireReglagesPhysiques(){
  let q=null;try{q=JSON.parse(localStorage.getItem(CLE_REGLAGES)||'null');}catch(e){}
  if(!q)return;
  const {F,Lg}=BF.M;
  for(const k in q.CFG||{})if(k in F)F[k]=q.CFG[k];
  for(const k in q.JOINTS||{})if(Lg[k])Object.assign(Lg[k],q.JOINTS[k]);
  for(const k in q.opts||{})if(k==='sens')BF.sens=q.opts[k];else if(k==='epaule')BF.epaule=q.opts[k];
}
function differences(){
  const {F,Lg}=BF.M,q={CFG:{},JOINTS:{},opts:{}};
  for(const k in F)if(typeof F[k]!=='object'&&F[k]!==BF.F0[k])q.CFG[k]=F[k];
  for(const a in Lg)for(const b in Lg[a])if(Lg[a][b]!==BF.L0[a][b])(q.JOINTS[a]=q.JOINTS[a]||{})[b]=Lg[a][b];
  if(BF.sens!==.0025)q.opts.sens=BF.sens;if(BF.epaule!==.45)q.opts.epaule=BF.epaule;
  return q;
}
function ecrireReglagesPhysiques(){try{localStorage.setItem(CLE_REGLAGES,JSON.stringify(differences()));}catch(e){}}

/* ---------- le monde ---------- */
const PLACES=[[0,-1.5,0],[-1.5,2,2.6],[2,1.2,-2.2],[.8,-3.2,.3],[-3,-1,1.2],[3.2,-1.8,-1],[-2.5,-3.5,.6],[3,3,-2.5],[-.5,3.5,3]];
const COULEURS_BF=[0xe0302a,0x2a2a2e,0x2f4fb0,0xe08a1a,0x2a8a44,0x8a2a8a,0xd8d0c0,0x6a4a2a,0xe86a8a];
const hexRGB=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
function construireMonde(){
  const {zS,NB,Kk,F}=BF.M,R=BF.R,Rg=BF.reg;
  F.drunk=Rg.ivresse;
  const w=new zS(R);BF.monde=w;BF.h=[];BF.ko=[];BF.koAvant=[];BF.bulles=[];BF.acc=0;BF.recu=null;
  const presents=ligne?ligne.presents:[true],ici=presents.map((p,i)=>p?i:-1).filter(i=>i>=0);
  ici.forEach((i,k)=>{
    const [x,z,c]=PLACES[k%PLACES.length];
    const h=w.addHuman({position:{x,y:0,z},heading:c,color:COULEURS_BF[i%COULEURS_BF.length]});
    h.role=ligne&&estBot(i)?'fighter':'player';h.qui=i;BF.h[i]=h;BF.ko[i]=0;
  });
  /* le saloon peuplé, comme dans l'original : quelques spectateurs, des clients attablés */
  const alea=Kk((ligne?ligne.graine:7)*31+5);
  const coul={spectator:[9071162,6978138,8010298,5921402],seated:[10127978,5925514,9067082,6982250,8022682,10514496]};
  const ajoute=(role,x,z,c,k,y=0)=>{const h=w.addHuman({position:{x,y,z},heading:c,color:coul[role][k%coul[role].length]});h.role=role;return h;};
  [[-1.6,5.6,Math.PI,1],[2.4,5.7,Math.PI,1],[3.6,.5,-1.4,0],[-3.6,-4.4,1,0]].slice(0,Rg.spectateurs)
    .forEach(([x,z,c,haut],k)=>{const h=ajoute('spectator',x,z,c,k,haut?NB.h:0);h.floor=haut;});
  const chaises=w.props.filter(p=>p.kind==='chaise'&&p.seatTop);
  [...chaises.filter(p=>p.table===1),...chaises.filter(p=>p.table===4).slice(0,2),...chaises.filter(p=>p.table===0).slice(0,1)]
    .slice(0,Math.max(0,Math.min(Rg.attables,14-w.humans.length))).forEach((p,k)=>{
      const t=p.rb.translation(),f={x:Math.sin(p.seatYaw),z:Math.cos(p.seatYaw)};
      ajoute('seated',t.x+f.x*.55,t.z+f.z*.55,p.seatYaw,k).sitOn(p,w.world,R);
    });
  alea();
  /* le décor fixe : murs, sol, comptoir, escalier, balcon */
  libererDecor(DECORS.bagarre);fixes=[];decorBF();DECORS.bagarre=fixes;
  const moi=BF.h[moiBF()];
  if(moi){BF.lacet=moi.heading+Math.PI;BF.camC=null;}
  majHudBF();
}
function demarrerBF(R){
  BF.reg=R;BF.monde=null;
  if(BF.pret)construireMonde();else{BF.attente=true;chargerMoteur();}
  BF.souris={l:false,r:false,lTap:false,rTap:false};BF.entrees={};
}

/* ---------- commandes ---------- */
function commandesLocales(){
  const k=n=>COMMANDES.some(c=>touches[c[n]])?1:0,av=k('haut')-k('bas'),lat=k('d')-k('g');
  const g={x:-Math.sin(BF.lacet),z:-Math.cos(BF.lacet)},c={x:-g.z,z:g.x},S=BF.souris;
  const e={x:g.x*av+c.x*lat,z:g.z*av+c.z*lat,aimYaw:Math.atan2(g.x,g.z),aimPitch:.32-BF.tangage,
    jump:!!touches.Space||!!BF.saut,getup:!!touches.KeyF,sprint:!!(touches.ShiftLeft||touches.ShiftRight),
    attack:S.l||S.lTap,grab:S.r||S.rTap||!!touches.KeyE,drink:!!touches.KeyB,push:!!touches.KeyC,slapL:false,slapR:false};
  S.lTap=S.rTap=false;BF.saut=false;
  if(BF.geste){e.shove=BF.geste;BF.geste=null;}
  return e;
}
/* la poussée par geste : clic gauche maintenu en traînant un gros objet, on secoue la souris */
function gesteSouris(dx,dy){
  const g=BF.gesteEnCours||(BF.gesteEnCours={x:0,y:0,s:[],pic:0,t0:performance.now()});
  const n=performance.now();g.x+=dx;g.y+=dy;g.s.push({t:n,x:g.x,y:g.y});while(g.s.length&&n-g.s[0].t>120)g.s.shift();
  const a=g.s[0],b=g.s[g.s.length-1];if(a&&b&&b.t>a.t)g.pic=Math.max(g.pic,Math.hypot(b.x-a.x,b.y-a.y)/((b.t-a.t)/1e3));
}
function finirGeste(){
  const g=BF.gesteEnCours;BF.gesteEnCours=null;if(!g)return;
  const l=Math.hypot(g.x,g.y);if(l<=15)return;
  const f={x:-Math.sin(BF.lacet),z:-Math.cos(BF.lacet)},c={x:-f.z,z:f.x};
  BF.geste={x:c.x*g.x-f.x*g.y,z:c.z*g.x-f.z*g.y,amp:Math.min(1,l/300),speed:Math.min(1,g.pic/2000)};
}
const paquetEntree=e=>({x:r2(e.x),z:r2(e.z),ay:r2(e.aimYaw),ap:r2(e.aimPitch),
  b:(e.jump?1:0)|(e.getup?2:0)|(e.sprint?4:0)|(e.attack?8:0)|(e.grab?16:0)|(e.drink?32:0)|(e.push?64:0),sh:e.shove||null});
const entreeDePaquet=p=>({x:p.x,z:p.z,aimYaw:p.ay,aimPitch:p.ap,jump:!!(p.b&1),getup:!!(p.b&2),sprint:!!(p.b&4),attack:!!(p.b&8),
  grab:!!(p.b&16),drink:!!(p.b&32),push:!!(p.b&64),slapL:false,slapR:false,shove:p.sh||undefined});

/* ---------- la boucle : l'hôte fait tourner Rapier à 60 Hz (180 Hz à l'intérieur) ---------- */
function simulerBF(dt){
  if(etat!=='jeu'||!BF.monde)return;
  if(!arbitre())return;
  BF.acc+=dt;
  while(BF.acc>=1/60){BF.acc-=1/60;pas60();}
  if(t>=BF.reg.duree){
    const max=Math.max(0,...BF.ko.filter(v=>v!==undefined));
    terminer({q:max>0?BF.ko.map((v,i)=>v===max?i:-1).filter(i=>i>=0):[],raison:'temps'});
  }
}
function pas60(){
  const w=BF.monde,{Yk,F}=BF.M,dt=1/60;
  const moi=BF.h[moiBF()];
  for(const [i,h] of BF.h.entries()){
    if(!h)continue;
    if(i===moiBF())Object.assign(h.input,commandesLocales());
    else if(h.role==='player'){const p=BF.entrees[i];if(p){Object.assign(h.input,entreeDePaquet(p));if(p.sh)p.sh=null;}}
  }
  /* les bots et les figurants : le cerveau d'origine */
  const cible=moi||BF.h.find(Boolean);
  for(const h of w.humans){
    if(h.role==='player')continue;
    if(h.role==='fighter'&&!BF.reg.botsCognent)Object.assign(h.input,{x:0,z:0,slapL:false,slapR:false,attack:false,aimYaw:null});
    else Yk(h,w,dt,Math.random,cible);
  }
  w.tick(dt);
  /* qui a mis qui K.O. */
  for(const [i,h] of BF.h.entries()){
    if(!h)continue;
    if(h.ko&&!BF.koAvant[i]){const par=h.lastHitBy&&h.lastHitBy.qui;if(par!==undefined&&par!==i){BF.ko[par]=(BF.ko[par]||0)+1;majHudBF();}}
    BF.koAvant[i]=!!h.ko;
  }
  /* les événements deviennent des bulles de BD */
  for(const e of w.events.splice(0))bulleDe(e);
}
const BULLES={small:['Pif !','Paf !','Bim !'],mid:['Bam !','Vlan !','Paf !','Bim !'],big:['Boum !','Bam !','Vlan !'],
  react:['Ouf !','Dah !','Gloups !','Areuh !'],combat:["C'est le crochet !",'La châtaigne !','Le marron !','Le bourre-pif !','Coup de gnole !',"C'est la zipette !"]};
const auHasard=l=>l[Math.floor(Math.random()*l.length)];
function bulleDe(e){
  const w=BF.monde,tete=k=>{const h=w.humans[k];if(!h)return null;const p=h.parts.head.rb.translation();return [p.x,p.y+.3,p.z];};
  let p=null,txt=null;
  if(e.type==='shout'){p=tete(e.who);txt=e.text;}
  else if(e.type==='slap'){const c=e.power||0;p=[e.pos.x,e.pos.y,e.pos.z];
    txt=e.projectile==='bouteille'||e.projectile==='verre'?(Math.random()<.6?'Schling !':auHasard(BULLES.mid)):auHasard(c<.3?BULLES.small:c<.65?BULLES.mid:BULLES.big);
    if(e.ko){const q=tete(e.to);if(q)ajouterBulle(q,'Areuh !');}
    else if(c>.65&&Math.random()<.4){const q=tete(e.from);if(q)ajouterBulle(q,auHasard(BULLES.combat));}}
  else if(e.type==='drink'){p=tete(e.who);txt=Math.random()<.35?'Gloups !':'Glou glou…';}
  else if(e.type==='break'){p=[e.pos.x,e.pos.y,e.pos.z];txt='Schling !';}
  else if(e.type==='shoveObj'){p=[e.pos.x,e.pos.y,e.pos.z];txt=e.J>150?auHasard(['Vlan !','Boum !']):'Han !';}
  else if(e.type==='railBreak'&&e.pos){p=[e.pos.x,e.pos.y,e.pos.z];txt='Crac !';}
  if(p&&txt)ajouterBulle(p,txt);
}
function ajouterBulle(p,txt){
  BF.bulles.push([r2(p[0]),r2(p[1]),r2(p[2]),txt]);
  crier(p[0],-p[2],txt,p[1]);
  if(/Bam|Boum|Vlan|Paf|Pif|Bim/.test(txt))bip(140,.12,'square',.15,.5);
}

/* ---------- réseau : positions compactées (entiers 16 bits, en base64) ---------- */
const Q_POS=400,Q_ROT=32767;
function versBase64(a){const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);}
function deBase64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Int16Array(u.buffer);}
function etatHoteBF(){
  const w=BF.monde;if(!w)return null;
  const corps=[];for(const h of w.humans)for(const p of h.list)corps.push(p.rb);
  const bouges=[];w.props.forEach((o,k)=>{const t=o.rb.translation(),d=o._env;if(!d||Math.abs(d[0]-t.x)+Math.abs(d[1]-t.y)+Math.abs(d[2]-t.z)>.002||o._etat!==(o.broken?1:0)+(o.full?2:0)){bouges.push(k);}});
  const n=corps.length+bouges.length,a=new Int16Array(n*7);
  const ecr=(rb,k)=>{const t=rb.translation(),q=rb.rotation();a.set([t.x*Q_POS,t.y*Q_POS,t.z*Q_POS,q.x*Q_ROT,q.y*Q_ROT,q.z*Q_ROT,q.w*Q_ROT].map(Math.round),k*7);};
  corps.forEach(ecr);
  bouges.forEach((k,n)=>{const o=w.props[k];ecr(o.rb,corps.length+n);const t=o.rb.translation();o._env=[t.x,t.y,t.z];o._etat=(o.broken?1:0)+(o.full?2:0);});
  const H=w.humans.map(h=>[{'debout':0,"en l'air":1,'au sol':2,'se relève':3,'assis':4}[h.state]??0,h.ko?1:0,Math.round(h.hp),Math.round(h.energy),Math.round(h.dk()*100),Math.round((h.muscle??1)*100),
    Math.round(Math.max(0,...h.arms.map(b=>b.phase==='charge'?b.c:0))*100)]);
  const b=BF.bulles.splice(0);
  return {T:versBase64(a),P:bouges.map(k=>[k,(w.props[k].broken?1:0)+(w.props[k].full?2:0)]),H,b:b.length?b:undefined,k:BF.ko};
}
function recuEtatBF(j){
  if(!j||!BF.monde)return;
  const w=BF.monde,a=deBase64(j.T);
  const corps=[];for(const h of w.humans)for(const p of h.list)corps.push(p);
  const cible=(o,k)=>{o._cible=[a[k*7]/Q_POS,a[k*7+1]/Q_POS,a[k*7+2]/Q_POS,a[k*7+3]/Q_ROT,a[k*7+4]/Q_ROT,a[k*7+5]/Q_ROT,a[k*7+6]/Q_ROT];};
  corps.forEach((p,k)=>{if(k*7<a.length)cible(p,k);});
  (j.P||[]).forEach(([k,f],n)=>{const o=w.props[k];if(!o)return;cible(o,corps.length+n);o.broken=!!(f&1);o.full=!!(f&2);});
  (j.H||[]).forEach((m,k)=>{const h=w.humans[k];if(!h)return;h._meta=m;h.ko=!!m[1];h.hp=m[2];h.energy=m[3];h.state=["debout","en l'air","au sol","se relève","assis"][m[0]];});
  for(const [x,y,z,txt] of j.b||[])crier(x,-z,txt,y);
  if(j.k){BF.ko=j.k;}
}
/* chez les invités : chaque morceau glisse vers sa dernière position connue */
function lisserDistant(dt){
  const w=BF.monde,k=1-Math.exp(-dt*20);
  const glisse=o=>{const c=o._cible;if(!c)return;const t=o.rb.translation(),q=o.rb.rotation();
    const saut=Math.abs(c[0]-t.x)+Math.abs(c[1]-t.y)+Math.abs(c[2]-t.z)>2,u=saut?1:k;
    o.rb.setTranslation({x:t.x+(c[0]-t.x)*u,y:t.y+(c[1]-t.y)*u,z:t.z+(c[2]-t.z)*u},false);
    let s=q.x*c[3]+q.y*c[4]+q.z*c[5]+q.w*c[6],g=s<0?-1:1;
    const r=[q.x+(c[3]*g-q.x)*u,q.y+(c[4]*g-q.y)*u,q.z+(c[5]*g-q.z)*u,q.w+(c[6]*g-q.w)*u],l=Math.hypot(...r)||1;
    o.rb.setRotation({x:r[0]/l,y:r[1]/l,z:r[2]/l,w:r[3]/l},false);};
  for(const h of w.humans)for(const p of h.list)glisse(p);
  for(const o of w.props)glisse(o);
}

/* ==========================================================================
   DESSIN : chaque collisionneur Rapier devient un volume de papier
   ========================================================================== */
const PAPIER_BF=[.955,.95,.94];
function matRB(t,q){
  const {x,y,z,w}=q,xx=x*x,yy=y*y,zz=z*z,xy=x*y,xz=x*z,yz=y*z,wx=w*x,wy=w*y,wz=w*z;
  return new Float32Array([1-2*(yy+zz),2*(xy+wz),2*(xz-wy),0, 2*(xy-wz),1-2*(xx+zz),2*(yz+wx),0, 2*(xz+wy),2*(yz-wx),1-2*(xx+yy),0, t.x,t.y,t.z,1]);
}
function matCol(base,c){
  let m=base;
  if(c.off)m=M.mul(m,M.tr(c.off[0],c.off[1],c.off[2]));
  if(c.rotY)m=M.mul(m,M.ry(c.rotY));
  if(c.rotX)m=M.mul(m,M.rx(c.rotX));
  if(c.rotZ)m=M.mul(m,M.rz(c.rotZ));
  return m;
}
/* un volume : boîte, boule, cylindre ou gélule ; couleur, matière, contour */
function volume(sortie,m,c,col,mat){
  const s=c.size;
  const pose=(g,mm)=>sortie(g,mm,col,mat);
  if(c.shape==='box')pose('cube',M.mul(m,M.ech(2*s[0],2*s[1],2*s[2])));
  else if(c.shape==='ball')pose('boule',M.mul(m,M.ech(s[0],s[0],s[0])));
  else if(c.shape==='cyl')pose('cyl',M.mul(m,M.ech(s[1],2*s[0],s[1])));
  else if(c.shape==='capsule'){const h=s[0],r=s[1];pose('cyl',M.mul(m,M.ech(r,2*h,r)));pose('boule',M.mul(m,M.trs(0,h,0,r,r,r)));pose('boule',M.mul(m,M.trs(0,-h,0,r,r,r)));}
}
/* les couleurs d'origine, passées au papier : on garde la valeur, on enlève presque toute la teinte */
function papierDe(hex,kind){
  if(kind==='bouteille'||kind==='verre')return null;
  const [r,g,b]=hexRGB(hex??0xcccccc),l=.3*r+.59*g+.11*b,v=.8+.17*Math.min(1,l*1.6);
  return [v*PAPIER_BF[0]/.955,v*PAPIER_BF[1]/.955,v*PAPIER_BF[2]/.955].map(x=>Math.min(.97,x));
}
function decorBF(){
  const w=BF.monde;if(!w)return;
  const avecOmbre=[],sansOmbre=[],contours=[];
  const sortie=ombre=>(g,m,col,mat)=>{(ombre?avecOmbre:sansOmbre).push([g,m,col,mat]);contours.push([g,m]);};
  for(const s of w.statics){
    const base=matRB(s.rb.translation(),s.rb.rotation());
    const mur=s.kind==='wall'||s.kind==='floor';
    if(s.cols)for(const c of s.cols)volume(sortie(!mur),matCol(base,c),c,papierDe(c.color,s.kind)||[.85,.15,.12],0);
    else volume(sortie(!mur),base,{shape:'box',size:s.size},s.kind==='floor'?[.93,.925,.915]:PAPIER_BF,0);
  }
  /* des lattes de plancher au crayon */
  for(let i=-15;i<=15;i++)sansOmbre.push(['cube',M.trs(i*.5,.002,0,.012,.002,15),[.82,.81,.79],4]);
  const geo={cube:G_.cube,boule:G_.sphere,cyl:G_.cyl};
  for(const g of ['cube','boule','cyl']){
    const a=avecOmbre.filter(x=>x[0]===g),b=sansOmbre.filter(x=>x[0]===g),c=contours.filter(x=>x[0]===g);
    if(a.length)fixeLot(geo[g],a.map(([,m,col,mat])=>[m,col,mat]),true);
    if(b.length)fixeLot(geo[g],b.map(([,m,col,mat])=>[m,col,mat]),false);
    if(c.length)fixeLot(geo[g],c.map(([,m])=>[m,C_NOIR,7,.008]),false);
  }
}
function lotsBF(){mob('bfCube',G_.cube,true);mob('bfCubeC',G_.cube);mob('bfBoule',G_.sphere,true);mob('bfBouleC',G_.sphere);mob('bfCyl',G_.cyl,true);mob('bfCylC',G_.cyl);mob('bfPetit',G_.sphere);}
function scenoBF(L,dt){
  const w=BF.monde;if(!w)return;
  if(!arbitre())lisserDistant(dt);
  const lots={cube:[L.bfCube,L.bfCubeC],boule:[L.bfBoule,L.bfBouleC],cyl:[L.bfCyl,L.bfCylC]};
  const sortie=(g,m,col,mat)=>{ajouter(lots[g][0],m,col,mat);ajouter(lots[g][1],m,C_NOIR,7,.008);};
  /* les objets qui bougent : chaises, tables, verres, bouteilles… */
  for(const o of w.props){
    if(o.broken)continue;
    const base=matRB(o.rb.translation(),o.rb.rotation());
    for(const c of o.cols){
      let col=papierDe(c.color,o.kind);
      if(!col)col=o.full?[.86,.07,.06]:[.78,.76,.74];  /* un verre plein est rouge, vide il pâlit */
      volume(sortie,matCol(base,c),c,col,o.kind==='bouteille'||o.kind==='verre'?3:0);
    }
  }
  /* les bonshommes */
  for(const [k,h] of w.humans.entries())dessinerHumain(L,h,k,sortie);
}
function dessinerHumain(L,h,k,sortie){
  const coul=hexRGB(h.color),blanc=[.965,.958,.945],charge=h._meta?h._meta[6]/100:Math.max(0,...h.arms.map(b=>b.phase==='charge'?b.c:0));
  for(const p of h.list){
    const base=matRB(p.rb.translation(),p.rb.rotation());
    const corps=p.name==='trunk'||p.name==='chest',tete=p.name==='head';
    for(const c of p.cols){
      let col=corps||tete?coul:blanc;
      if(c.color==='hand'&&charge>0)col=[1,1-.55*charge,1-.6*charge];  /* la main rougit quand on arme */
      volume(sortie,matCol(base,c),c,col,tete?3:0);
    }
    if(tete)dessinerVisage(L,h,base,p.cols[0].size[0]);
  }
}
/* deux yeux qui louchent avec l'alcool, des croix au K.O. */
function dessinerVisage(L,h,base,r){
  const ivre=Math.min(1,(h._meta?h._meta[4]/100:h.dk())/1.2);
  for(const c of [-1,1]){
    const o=M.pt(base,[c*r*.38,r*.18,r*.86]),re=r*.3;
    if(h.ko){ajouter(L.croix,M.mul(base,M.tout(M.tr(c*r*.38,r*.18,r*.98),M.rz(.78),M.ech(re*1.6,re*.35,re*.2))),C_NOIR,4);
      ajouter(L.croix,M.mul(base,M.tout(M.tr(c*r*.38,r*.18,r*.98),M.rz(-.78),M.ech(re*1.6,re*.35,re*.2))),C_NOIR,4);continue;}
    ajouter(L.yeux,M.trs(o[0],o[1],o[2],re,re*(1-.4*ivre),re),[1,1,1],5);
    const pu=M.pt(base,[c*r*.38-c*ivre*r*.1+Math.sin(horloge*3+h.index)*ivre*r*.06,r*.18,r*1.08]);
    ajouter(L.yeux,M.trs(pu[0],pu[1],pu[2],re*.5,re*.5,re*.5),C_NOIR,5);
  }
}

/* ---------- caméra à l'épaule, qui ne traverse pas les murs (comme l'original) ---------- */
function cameraBF(v,asp){
  const w=BF.monde,h=w&&BF.h[moiBF()];
  if(!h){const g=horloge*.1;return {oeil:[Math.sin(g)*6,4,Math.cos(g)*6],cible:[0,1,0],fov:60*RAD};}
  const B=h.parts.trunk.rb.translation(),E=Math.cos(BF.lacet)*BF.epaule,I=-Math.sin(BF.lacet)*BF.epaule;
  const vise=[B.x+E,Math.max(.8,B.y+.45),B.z+I];
  BF.camC=BF.camC?BF.camC.map((x,k)=>x+(vise[k]-x)*.18):vise;
  const c=BF.camC,o=[Math.sin(BF.lacet)*Math.cos(BF.tangage),Math.sin(BF.tangage),Math.cos(BF.lacet)*Math.cos(BF.tangage)];
  let s=BF.dist;
  try{
    const {bC,$g}=BF.M,ray=new BF.R.Ray({x:c[0],y:c[1],z:c[2]},{x:o[0],y:o[1],z:o[2]});
    const hit=w.world.castRay(ray,BF.dist+.2,true,undefined,bC($g.STATIC,$g.STATIC),undefined,undefined,col=>{const p=col.parent();return !!p&&p.isFixed()&&!(w.railBodies&&w.railBodies.has(p.handle));});
    if(hit)s=Math.max(.4,hit.timeOfImpact-.2);
  }catch(e){}
  BF.camD+=(s-BF.camD)*Math.min(1,(s<BF.camD?.4:.07));
  const d=BF.camD;
  return {oeil:[c[0]+o[0]*d,c[1]+o[1]*d,c[2]+o[2]*d],cible:c,fov:borne(2*Math.atan(Math.tan(32*RAD)/Math.max(asp,1)),55*RAD,80*RAD)};
}

/* ---------- interface : jauges en scotch, et le panneau de tous les réglages physiques ---------- */
const ALCOOL_MOTS=x=>x<.3?'à jeun':x<.8?'pompette':x<1.4?'éméché':x<2?'bourré':x<2.6?'rond comme une queue de pelle':'ivre mort';
function majHudBF(){
  const h=$('hud');if(jeu!=='bagarre')return;
  const html='<span class="etiq">Vie</span><span class="jauge"><i id="bf-vie"></i></span>'
    +'<span class="etiq">Énergie</span><span class="jauge"><i id="bf-en"></i></span>'
    +'<span class="etiq noir" id="bf-mot">Alcool</span><span class="jauge ivre"><i id="bf-al"></i></span>'
    +'<span class="chrono"></span><span class="etiq blanc" id="bf-ko">K.O. 0</span>'
    +(arbitre()?'<span class="etiq noir" id="bf-reg">G réglages</span>':'')
    +'<span class="etiq noir" id="astuce-bf">Clique pour jouer</span>';
  if(h._html!==html){h.innerHTML=html;h._html=html;}
}
function surimpressionBF(){
  const s=$('astuce-bf');if(s)s.hidden=document.pointerLockElement===cv||!BF.monde;
  if(!BF.monde){const m=$('bf-mot');if(m)m.textContent='chargement de la physique…';return;}
  const h=BF.h[moiBF()];if(!h)return;
  const F=BF.M.F,dk=h._meta?h._meta[4]/100:h.dk(),gl=dk*2.2;
  const pose=(id,v,alerte)=>{const e=$(id);if(e){e.style.width=Math.round(borne(v,0,1)*100)+'%';e.parentNode.classList.toggle('alerte',!!alerte);}};
  pose('bf-vie',h.hp/F.hpMax,h.hp<F.hpMax*.3);pose('bf-en',h.energy/F.energyMax,h.energy<F.energyMax*.25);pose('bf-al',gl/3);
  const mot=h.ko?'K.O. !':gl.toFixed(1).replace('.',',')+' g/L · '+ALCOOL_MOTS(gl);
  const m=$('bf-mot');if(m&&m.textContent!==mot)m.textContent=mot;
  const ko='K.O. '+(BF.ko[moiBF()]||0),e=$('bf-ko');if(e&&e.textContent!==ko)e.textContent=ko;
}
async function basculerReglagesPhysiques(){
  if(!arbitre()||!BF.pret)return;
  if(!BF.gui){
    const {default:GUI}=await import('./lib/lil-gui.mjs');
    BF.gui=construirePanneau(GUI);
  }
  BF.guiVisible=!BF.guiVisible;BF.gui.domElement.style.display=BF.guiVisible?'':'none';
  if(BF.guiVisible&&document.pointerLockElement){sortieVoulue=true;document.exitPointerLock();}
}
function construirePanneau(GUI){
  const {F,Lg}=BF.M,gui=new GUI({title:'Réglages physiques (G pour fermer)'});
  gui.domElement.style.zIndex=50;gui.domElement.classList.add('bf-gui');
  gui.onChange(()=>ecrireReglagesPhysiques());
  const vus=new Set(),ajoute=(d,k,a,b,p,n)=>{vus.add(k);return d.add(F,k,a,b,p).name(n);};
  let d=gui.addFolder('Ivresse');
  ajoute(d,'drunk',0,1.3,.01,'ivresse');ajoute(d,'leanNoise',0,.4,.01,'inclinaison parasite');ajoute(d,'headingNoise',0,1.5,.01,'déviation direction');
  ajoute(d,'stepNoise',0,.3,.005,'pieds mal placés (m)');ajoute(d,'staggerRate',0,1,.01,'titubements /s');ajoute(d,'staggerForce',0,3,.05,'force titubement');
  ajoute(d,'soberRate',0,.05,.001,'dessoûle /s');ajoute(d,'drunkMuscleFrom',0,2,.05,'muscles qui lâchent à partir de');ajoute(d,'drunkMuscleTo',0,3,.05,'muscles au minimum à');
  ajoute(d,'weakSway',0,3,.05,'tangage si fatigué');ajoute(d,'weakBuckle',0,6,.1,'genoux qui lâchent si fatigué');
  d=gui.addFolder('Jambes');
  ajoute(d,'legStrength',.3,1.5,.01,'force des jambes');ajoute(d,'legWobble',0,1,.01,'tension qui varie');ajoute(d,'buckleRate',0,2,.01,'genoux qui lâchent /s');
  ajoute(d,'buckleDepth',0,1,.01,'force restante (lâcher)');ajoute(d,'buckleTime',.1,1.5,.01,'durée du lâcher (s)');ajoute(d,'kneeBend',0,1,.01,'genoux fléchis au repos');
  ajoute(d,'heightK',200,5e3,50,'raideur verticale');ajoute(d,'heightD',0,800,10,'amortissement vertical');
  d=gui.addFolder('Équilibre et pas');d.close();
  ajoute(d,'assist',0,2,.01,'aide équilibre (0 = aucune)');ajoute(d,'assistPush',0,5,.05,'aide horizontale max');ajoute(d,'trunkK',0,2e3,10,'tronc tenu par la hanche');
  ajoute(d,'stepTrigger',.02,.4,.005,'seuil de pas (m)');ajoute(d,'stepGain',.3,2,.01,'longueur des pas');ajoute(d,'swingTime',.15,.8,.01,"durée d'un pas (s)");
  ajoute(d,'stepHeight',.02,.3,.005,'hauteur du pied');ajoute(d,'transferK',0,100,1,'vitesse transfert de poids');ajoute(d,'stanceWidth',0,.3,.005,'écart des pieds');
  ajoute(d,'raibertK',0,1.5,.01,'Raibert : avance du pied');ajoute(d,'maxStep',.1,1.2,.01,'pas max (m)');
  d=gui.addFolder('Contrôle (sensation de pilotage)');
  ajoute(d,'control',0,1.5,.05,'contrôle (0 = pur ragdoll)');ajoute(d,'ctrlUpK',0,6e3,50,'buste maintenu droit');ajoute(d,'ctrlVelK',0,20,.5,'suivi de la vitesse voulue');
  ajoute(d,'ctrlAccel',0,20,.5,'accélération max');ajoute(d,'ctrlLift',0,1.5,.05,'aide pour tenir la hauteur');ajoute(d,'ctrlTiltFade',5,60,1,'° où le contrôle lâche');
  ajoute(d,'hitCtrlLoss',0,4,.1,'perte de contrôle sur un coup');ajoute(d,'inputLag',.02,1.5,.01,'temps de réponse (s)');ajoute(d,'pushImpulse',0,600,10,'poussée : force');
  ajoute(d,'pushMomentum',0,3,.1,'poussée : élan du sprint');ajoute(d,'throw2Speed',4,30,.5,'chaise : vitesse de lancer');ajoute(d,'autoAimCone',0,3.1,.05,'visée auto : angle (rad)');
  d=gui.addFolder('Corps, sprint et fatigue');d.close();
  ajoute(d,'spineF',.5,6,.1,'colonne : raideur (Hz)');ajoute(d,'spineZ',.1,1.2,.05,'colonne : amortissement');ajoute(d,'spineBrace',1,4,.1,'gainage pendant un coup');
  ajoute(d,'spineSway',0,.5,.01,'buste vers la jambe d’appui');ajoute(d,'sprintLeanAng',0,.6,.01,'sprint : bascule avant (rad)');ajoute(d,'sprintCtrlV',0,1,.05,'sprint : aide gardée');
  ajoute(d,'cadenceMax',1,3,.05,'foulées/s max');ajoute(d,'muscleFullEnergy',.1,1,.05,'muscles pleins au-dessus de (énergie)');ajoute(d,'muscleMin',0,1,.02,'muscles à énergie nulle');
  ajoute(d,'drunkMuscleLoss',0,1,.05,'perte de muscles ivre mort');ajoute(d,'energyRegen',0,20,.5,'récup. énergie au repos /s');ajoute(d,'energyRegenMove',0,10,.1,'récup. énergie en marchant /s');
  ajoute(d,'shoveVmax',1,15,.5,'geste : vitesse max objet (m/s)');ajoute(d,'shoveJmax',50,800,10,'geste : poussée max (N·s)');
  d=gui.addFolder('Déplacement');d.close();
  ajoute(d,'walkSpeed',.2,2.5,.05,'vitesse marche');ajoute(d,'moveForce',.3,5,.05,'accélération max (inertie)');ajoute(d,'brakeForce',.05,3,.01,"freinage max (dur de s'arrêter)");
  ajoute(d,'turnRate',.3,8,.05,'vitesse de rotation');ajoute(d,'sprintMul',1,4,.05,'sprint : vitesse (x marche)');ajoute(d,'sprintRamp',.2,4,.05,"sprint : temps d'accélération");
  ajoute(d,'sprintCost',0,40,1,'sprint : énergie /s');ajoute(d,'massScale',.5,2,.05,'poids du corps (relancer la manche)');
  d=gui.addFolder('Chute / relevé');d.close();
  ajoute(d,'fallTilt',15,90,1,'inclinaison max (°)');ajoute(d,'fallHeight',.3,.9,.01,'affaissement max');ajoute(d,'fallenMinTime',.3,6,.1,'temps au sol (s)');
  ajoute(d,'getupTime',.5,4,.05,'durée relevé (s)');ajoute(d,'getupFailChance',0,1,.01,'échec relevé (ivre)');ajoute(d,'fallenStiffness',0,.6,.01,'raideur au sol');
  ajoute(d,'hardLand',1,10,.1,'atterrissage dur (m/s)');ajoute(d,'crashLand',2,15,.1,'atterrissage qui fait tomber (m/s)');
  d=gui.addFolder('Saut / énergie');d.close();
  ajoute(d,'jumpPush',.5,8,.05,'poussée du saut (x poids)');ajoute(d,'jumpCost',0,100,1,'coût saut');ajoute(d,'energyMax',20,300,5,'énergie max');
  d=gui.addFolder('Baffes et vie');d.close();
  d.add(BF.reg,'botsCognent',0,1,1).name('les bots cognent (0/1)');
  ajoute(d,'slapChargeTime',.3,3,.05,'temps de charge max (s)');ajoute(d,'slapCost',0,60,1,'énergie par charge');ajoute(d,'slapSpeedMax',8,40,.5,'vitesse bras max');
  ajoute(d,'slapImpulse',20,800,5,'force de la baffe');ajoute(d,'slapLocal',0,1,.01,'part sur la zone touchée');ajoute(d,'slapDamage',1,80,1,'dégâts max');
  ajoute(d,'slapKnockdown',0,1,.01,'seuil de chute');ajoute(d,'slapCurve',.5,3,.05,'courbe de puissance');ajoute(d,'slapLunge',0,10,.1,'le corps suit la baffe');
  ajoute(d,'slapReact',0,1.5,.05,'élan du bras repris au corps');ajoute(d,'slapTwist',0,1.2,.01,'torsion du buste');ajoute(d,'fallDamage',0,15,.5,'dégâts de chute (par m/s)');
  ajoute(d,'hpMax',20,300,5,'vie max');ajoute(d,'koTime',1,20,.5,'durée du K.O. (s)');ajoute(d,'punchStep',0,5,.05,'pas en avant au coup');
  d=gui.addFolder('Objets / boire');d.close();
  ajoute(d,'grabReach',.2,1.2,.01,'portée pour attraper');ajoute(d,'grabMaxMass',1,40,1,'masse max portable (kg)');ajoute(d,'throwSpeed',2,25,.5,'vitesse de lancer');
  ajoute(d,'throwDamage',0,6,.1,'dégâts des objets lancés');ajoute(d,'drinkTime',.3,4,.05,'durée pour boire (s)');ajoute(d,'drinkEnergy',0,100,1,'énergie par verre');
  ajoute(d,'drinkHeal',0,40,1,'vie par verre');ajoute(d,'drinkDrunk',0,.3,.01,'ivresse par verre');ajoute(d,'refillTime',1,60,1,'verres remplis après (s)');
  d=gui.addFolder('Monde');d.close();
  ajoute(d,'gravity',2,20,.1,'gravité');ajoute(d,'physicsHz',60,360,30,'pas physiques /s');ajoute(d,'solverIterations',1,20,1,'itérations du solveur');
  d.add(BF,'sens',5e-4,.008,5e-4).name('sensibilité souris');d.add(BF,'epaule',-.8,.8,.05).name('caméra : décalage épaule');d.add(BF,'dist',1.8,9,.1).name('caméra : distance');
  /* tout le reste, sans exception */
  d=gui.addFolder('Tous les autres paramètres');d.close();
  for(const k of Object.keys(F).sort()){
    if(vus.has(k)||typeof F[k]!=='number')continue;
    const v=F[k],max=v===0?1:Math.abs(v)*3,min=v<0?-max:0;
    d.add(F,k,min,max,Math.abs(v)>=10?1:Math.abs(v)>=1?.05:.005).name(k);
  }
  d=gui.addFolder('Articulations (fréquence, amortissement, couple max)');d.close();
  for(const a of Object.keys(Lg)){const s=d.addFolder(a);s.close();s.add(Lg[a],'f',.1,12,.05).name('raideur (Hz)');s.add(Lg[a],'z',.05,1.5,.01).name('amortissement');s.add(Lg[a],'max',1,1200,1).name('couple max');}
  gui.add({f:()=>{if(!confirm('Revenir aux valeurs par défaut du jeu ?'))return;try{localStorage.removeItem(CLE_REGLAGES);}catch(e){}
    Object.assign(F,JSON.parse(JSON.stringify(BF.F0)));for(const a in BF.L0)Object.assign(Lg[a],BF.L0[a]);gui.controllersRecursive().forEach(c=>c.updateDisplay());}},'f').name('Revenir aux réglages par défaut');
  gui.add({f:()=>{const s=JSON.stringify(differences(),null,1);try{navigator.clipboard.writeText(s);}catch(e){}crier(0,0,'Copié !');}},'f').name('Copier mes réglages');
  return gui;
}

JEUX.bagarre={
  nom:'Bagarre',role:null,
  resume:'Un saloon, des ivrognes en vrais corps physiques : chaque pas, chaque baffe est simulé. Bois pour l’énergie, mais l’alcool te coupe les jambes.',
  aide:{tous:'ZQSD/flèches : marcher · Maj : sprinter · souris : regarder · clic : baffe (maintenir pour armer) ou boire/lancer ce que tu tiens · clic droit ou E : prendre/lâcher (long = agripper un gros objet) · Espace : sauter · F : se relever · B : boire · C : pousser.'},
  lumiere:{c:[0,0,0],o:[-11,11,-11,11,2,60]},
  sol:()=>0,
  decor(){},lots:lotsBF,demarrer:demarrerBF,simuler:simulerBF,
  clic(b){if(etat!=='jeu')return;if(b===0){BF.souris.l=true;BF.souris.lTap=true;}else if(b===2){BF.souris.r=true;BF.souris.rTap=true;}},
  relache(b){if(b===0){BF.souris.l=false;finirGeste();}else if(b===2)BF.souris.r=false;},
  souris(dx,dy){
    const h=BF.monde&&BF.h[moiBF()];
    if(h&&h.drag&&BF.souris.l){gesteSouris(dx,dy);return;}
    BF.lacet-=dx*BF.sens;BF.tangage=borne(BF.tangage+dy*BF.sens,-.15,1.2);
  },
  touche(code){if(code==='Space')BF.saut=true;if(code==='KeyG')basculerReglagesPhysiques();},
  camera:cameraBF,
  paquet:()=>{if(!BF.monde)return null;return paquetEntree(commandesLocales());},
  recuPos(i,p){if(p)BF.entrees[i]=p;},
  etatHote:etatHoteBF,
  recuEtat:recuEtatBF,
  scenographie:scenoBF,
  etiquettes(){
    if(!BF.monde)return [];
    return BF.h.map((h,i)=>{if(!h||i===moiBF())return null;const p=h.parts.head.rb.translation();
      return {p:[p.x,p.y+.35,p.z],nom:nomJoueur(i)+(BF.ko[i]?' · '+BF.ko[i]:''),hors:h.ko};}).filter(Boolean);
  },
  majHud:majHudBF,
  surimpression:surimpressionBF,
  fin(g){
    if(!g.q||!g.q.length)return {titre:['Personne','ne gagne'],msg:'Pas un seul K.O. : tout le monde s’est contenté de boire.',n:0,unite:'K.O.'};
    const n=BF.ko[g.q[0]]||0;
    return {titre:g.q.length>1?['Ex æquo','!']:[nomJoueur(g.q[0]),'gagne'],
      msg:g.q.map(nomJoueur).join(' et ')+(g.q.length>1?' ont':' a')+' mis '+n+' adversaire'+(n>1?'s':'')+' K.O.',n,unite:'K.O.'};
  }
};
