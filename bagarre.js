'use strict';
/* ==========================================================================
   BAGARRE — le moteur de « Baffes ivres au saloon » (Rapier : corps rigides,
   articulations pilotées en PD, marche active), habillé en cheval de papier
   debout. Les pieds sont pilotés exactement (corps cinématiques qui suivent
   le plan de marche) ; tout le reste suit en ragdoll. Une arène carrée, des
   quilles par terre : on les ramasse (clic droit) et on cogne avec.
   L'état de chacun glisse entre deux profils de réglages : CONTRÔLÉ et
   ÉTOURDI (0 → 1). L'hôte simule ; les autres envoient leurs commandes.
   ========================================================================== */
REGLAGES.bagarre=[
  {c:'duree',n:'Durée de la manche',min:60,max:900,pas:30,d:240,u:'temps'},
  {c:'quilles',n:'Quilles par terre',min:0,max:24,pas:1,d:10},
  {c:'etat',n:'État (0 contrôlé → 1 étourdi)',min:0,max:1,pas:.05,d:0},
  {c:'botsCognent',n:'Les bots cognent',choix:['non','oui'],d:1}
];
const BF={pret:false,attente:false,R:null,M:null,monde:null,h:[],lacet:Math.PI,tangage:.32,dist:4.2,camD:4.2,camC:null,
  acc:0,souris:{l:false,r:false,lTap:false,rTap:false},entrees:{},ko:[],tombe:[],gui:null,guiVisible:false,
  epaule:.45,sens:.0025,etat:0,coups:{}};
const moiBF=()=>ligne?ligne.moi:0;

/* ---------- réglages propres au jeu (en plus de ceux du moteur) ---------- */
const EXTRA={piedsPilotes:1,piedLevee:.13,piedLisse:1,ecartPieds:.11,piedAvant:.05,pasSeuil:.09,pasDuree:.26,pasDureeMin:.13,pasLongMax:.42,pasAvance:.55,laisse:.45,bassinHaut:.97,bassinMax:3,walkSpeed:2.85,massueImpulsion:70,massueEtourdit:.6,chocRetour:.35,massueVitesseMin:3,massueLancer:0,massueRecharge:.35};
/* les deux profils : chaque clé est interpolée selon l'état (0 = contrôlé, 1 = étourdi).
   « Lg.neck.f » désigne une articulation du moteur (f : raideur en Hz, z : amortissement, max : couple max) */
const CLES_PROFIL=[
  ['drunk',0,1.5,.01,'ivresse (bruit général)'],['leanNoise',0,.6,.01,'inclinaison parasite'],['headingNoise',0,2,.01,'déviation de direction'],
  ['stepNoise',0,.4,.005,'pieds mal placés (m)'],['staggerRate',0,2,.01,'titubements /s'],['staggerForce',0,4,.05,'force des titubements'],
  ['legStrength',.2,1.5,.01,'force des jambes'],['legWobble',0,1,.01,'tension des jambes qui varie'],['buckleRate',0,3,.01,'genoux qui lâchent /s'],
  ['buckleDepth',0,1,.01,'force restante quand le genou lâche'],['inputLag',.02,1.5,.01,'retard des commandes (s)'],
  ['control',0,1.5,.05,'contrôle (0 = pur ragdoll)'],['ctrlUpK',0,6000,50,'buste maintenu droit'],['ctrlVelK',0,20,.5,'suivi de la vitesse voulue'],
  ['ctrlLift',0,1.5,.05,'aide pour tenir la hauteur'],['assist',0,2,.01,'aide à l’équilibre'],
  ['bassinK',0,600,1,'HANCHES : ressort vers les pieds (1/s²)'],['bassinD',0,80,.5,'HANCHES : amortissement (1/s)'],['trunkK',0,2000,10,'hanches tenues droites (raideur)'],
  ['trunkD',0,300,5,'hanches tenues droites (amortissement)'],['spineF',.2,6,.05,'colonne : raideur (Hz)'],['spineZ',.05,1.2,.01,'colonne : amortissement'],
  ['spineBrace',1,4,.05,'colonne : gainage pendant un coup'],['spineSway',0,.6,.01,'buste vers la jambe d’appui'],
  ['headLevel',0,1.5,.01,'tête gardée droite'],['armSwing',0,1.2,.01,'balancier des bras'],['kdCap',.1,1.5,.01,'plafond d’amortissement'],
  ['Lg.neck.f',.1,6,.05,'cou : raideur (Hz)'],['Lg.neck.z',.05,1.5,.01,'cou : amortissement'],['Lg.neck.max',1,200,1,'cou : couple max'],
  ['Lg.spine.f',.1,8,.05,'dos : raideur (Hz)'],['Lg.spine.z',.05,1.5,.01,'dos : amortissement'],['Lg.spine.max',10,900,5,'dos : couple max'],
  ['Lg.shoulder.f',.1,6,.05,'épaules : raideur (Hz)'],['Lg.shoulder.z',.05,1.5,.01,'épaules : amortissement'],['Lg.shoulder.max',1,200,1,'épaules : couple max'],
  ['Lg.elbow.f',.1,6,.05,'coudes : raideur (Hz)'],['Lg.elbow.z',.05,1.5,.01,'coudes : amortissement'],['Lg.elbow.max',1,120,1,'coudes : couple max'],
  ['Lg.hip.f',.5,12,.1,'hanches : raideur (Hz)'],['Lg.knee.f',.5,12,.1,'genoux : raideur (Hz)'],
  ['fallTilt',15,90,1,'inclinaison avant de tomber (°)'],['getupFailChance',0,1,.01,'relevé raté'],['fallenMinTime',.3,6,.1,'temps au sol (s)']
];
const ETOURDI={drunk:1.2,leanNoise:.35,headingNoise:1.3,stepNoise:.2,staggerRate:1.2,staggerForce:2.2,legStrength:.7,legWobble:.7,buckleRate:1.2,
  buckleDepth:.3,inputLag:.6,control:.5,bassinK:18,bassinD:5,ctrlUpK:900,ctrlVelK:4,ctrlLift:.7,assist:.7,trunkK:400,trunkD:40,spineF:.8,spineZ:.4,spineBrace:1.4,spineSway:.35,
  headLevel:.2,armSwing:.8,kdCap:.9,'Lg.neck.f':.5,'Lg.neck.z':.3,'Lg.neck.max':20,'Lg.spine.f':1.2,'Lg.spine.z':.5,'Lg.spine.max':200,
  'Lg.shoulder.f':.4,'Lg.shoulder.z':.4,'Lg.shoulder.max':30,'Lg.elbow.f':.4,'Lg.elbow.z':.4,'Lg.elbow.max':15,'Lg.hip.f':4,'Lg.knee.f':4,
  fallTilt:45,getupFailChance:.5,fallenMinTime:2.5};
const PROFILS={controle:null,etourdi:null};
const lireCle=k=>{const {F,Lg}=BF.M;if(k.startsWith('Lg.')){const [,a,b]=k.split('.');return Lg[a][b];}return F[k];};
const ecrireCle=(k,v)=>{const {F,Lg}=BF.M;if(k.startsWith('Lg.')){const [,a,b]=k.split('.');Lg[a][b]=v;}else F[k]=v;};
function profilsParDefaut(){
  PROFILS.controle={};for(const [k] of CLES_PROFIL)PROFILS.controle[k]=lireCle(k);
  Object.assign(PROFILS.controle,{bassinK:160,bassinD:22,drunk:0,leanNoise:.05,headingNoise:.1,stepNoise:.02,staggerRate:0,staggerForce:.5,legWobble:.1,buckleRate:0,inputLag:.1});
  PROFILS.etourdi={...PROFILS.controle,...ETOURDI};
}
/* l'état d'un personnage : on écrit les valeurs interpolées dans le moteur juste avant qu'il fasse son pas */
function appliquerEtat(e){for(const [k] of CLES_PROFIL)ecrireCle(k,PROFILS.controle[k]+(PROFILS.etourdi[k]-PROFILS.controle[k])*e);}

/* ---------- chargement du moteur ---------- */
function chargerMoteur(){
  if(BF.charge)return BF.charge;
  BF.charge=Promise.all([import('./lib/rapier.mjs'),import('./baffes-moteur.js')]).then(async([r,m])=>{
    const R=r.default;await R.init();BF.R=R;BF.M=m;
    Object.assign(m.F,EXTRA);
    BF.F0=JSON.parse(JSON.stringify(m.F));BF.L0=JSON.parse(JSON.stringify(m.Lg));
    profilsParDefaut();BF.P0=JSON.parse(JSON.stringify(PROFILS));
    lireReglagesPhysiques();installerRetouches();BF.pret=true;
    if(BF.attente){BF.attente=false;construireMonde();}
  }).catch(e=>{console.error('moteur bagarre',e);BF.erreur=e;});
  return BF.charge;
}
setTimeout(chargerMoteur,1200);

/* ---------- réglages gardés dans le navigateur ---------- */
const CLE_REGLAGES='baffes-cheval-reglages';
function lireReglagesPhysiques(){
  let q=null;try{q=JSON.parse(localStorage.getItem(CLE_REGLAGES)||'null');}catch(e){}
  if(!q)return;
  const {F,Lg}=BF.M;
  for(const k in q.CFG||{})if(k in F)F[k]=q.CFG[k];
  for(const k in q.JOINTS||{})if(Lg[k])Object.assign(Lg[k],q.JOINTS[k]);
  for(const p of ['controle','etourdi'])Object.assign(PROFILS[p],(q.PROFILS||{})[p]||{});
  if(q.opts){if('sens' in q.opts)BF.sens=q.opts.sens;if('epaule' in q.opts)BF.epaule=q.opts.epaule;}
}
function differences(){
  const {F,Lg}=BF.M,q={CFG:{},JOINTS:{},PROFILS:{controle:{},etourdi:{}},opts:{}};
  const dansProfil=new Set(CLES_PROFIL.map(c=>c[0]));
  for(const k in F)if(!dansProfil.has(k)&&typeof F[k]!=='object'&&F[k]!==BF.F0[k])q.CFG[k]=F[k];
  for(const a in Lg)for(const b in Lg[a])if(!dansProfil.has('Lg.'+a+'.'+b)&&Lg[a][b]!==BF.L0[a][b])(q.JOINTS[a]=q.JOINTS[a]||{})[b]=Lg[a][b];
  for(const p of ['controle','etourdi'])for(const k in PROFILS[p])if(PROFILS[p][k]!==BF.P0[p][k])q.PROFILS[p][k]=PROFILS[p][k];
  if(BF.sens!==.0025)q.opts.sens=BF.sens;if(BF.epaule!==.45)q.opts.epaule=BF.epaule;
  return q;
}
function ecrireReglagesPhysiques(){try{localStorage.setItem(CLE_REGLAGES,JSON.stringify(differences()));}catch(e){}}

/* ==========================================================================
   RETOUCHES DU MOTEUR (sans toucher à son code)
   ========================================================================== */
function installerRetouches(){
  const {_S,zS,F,eC}=BF.M,R=BF.R;
  /* l'arène : un carré tout simple, murets bas */
  zS.prototype.buildRoom=function(){
    const A=eC.half,h=.45,C=.25;
    this.rails=[];this.ropes=[];this.decor=[];this.railBodies=new Set();this.stairs=null;
    this.addStatic(A+2,1,A+2,0,-1,0,'floor');
    this.addStatic(A+C*2,h,C,0,h,A+C,'wall');this.addStatic(A+C*2,h,C,0,h,-A-C,'wall');
    this.addStatic(C,h,A,A+C,h,0,'wall');this.addStatic(C,h,A,-A-C,h,0,'wall');
  };
  /* chaque pas d'un personnage : son état (contrôlé ↔ étourdi), pas de vie ni d'énergie, puis les pieds pilotés */
  const pasOrigine=_S.prototype.step;
  _S.prototype.step=function(dt){
    appliquerEtat(this.etat??BF.etat);
    this.energy=F.energyMax;this.hp=F.hpMax;this.drunkExtra=0;this.ko=false;
    const pilote=pantin(this,dt),gc=F.gaitClock;
    if(pilote)F.gaitClock=0;  /* la marche est la nôtre : le moteur ne lance plus de pas */
    pasOrigine.call(this,dt);F.gaitClock=gc;
    if(pilote)for(const l of this.legs){l.swing=null;}
    this.transfer=null;
  };
  /* une quille tenue sert de massue : on la tient par le manche, dans l'axe de l'avant-bras, et on ne la lance pas */
  const renaitre=_S.prototype.respawn;
  _S.prototype.respawn=function(A){libererPieds(this);return renaitre.call(this,A);};
  const pasDeMoteur=_S.prototype.startSwing;
  _S.prototype.startSwing=function(l){if(this.pilote)return;return pasDeMoteur.call(this,l);};
  const prendreOrigine=zS.prototype.grab;
  zS.prototype.grab=function(A,I){
    prendreOrigine.call(this,A,I);
    if(I.kind!=='quille')return;
    const bras=A.arms.find(b=>b.hold&&b.hold.obj===I);if(!bras)return;
    this.world.removeImpulseJoint(bras.hold.joint,true);
    const main=bras.hand.rb,q=main.rotation(),pm=main.translation(),ret={x:1,y:0,z:0,w:0};
    const qq={x:q.w*ret.x+q.x*ret.w+q.y*ret.z-q.z*ret.y,y:q.w*ret.y-q.x*ret.z+q.y*ret.w+q.z*ret.x,
      z:q.w*ret.z+q.x*ret.y-q.y*ret.x+q.z*ret.w,w:q.w*ret.w-q.x*ret.x-q.y*ret.y-q.z*ret.z};
    I.rb.setRotation(qq,true);
    const p=M.pt(matRB(pm,q),[0,-.21-QUILLE_H/2+.12,0]);I.rb.setTranslation({x:p[0],y:p[1],z:p[2]},true);
    bras.hold.joint=this.world.createImpulseJoint(R.JointData.fixed({x:0,y:-.21,z:0},ret,{x:0,y:-QUILLE_H/2+.12,z:0},{x:0,y:0,z:0,w:1}),main,I.rb,true);
    bras.hold.joint.setContactsEnabled(false);
  };
  const objetsOrigine=zS.prototype.handleObjects;
  zS.prototype.handleObjects=function(A){
    const r=A.releaseReq;
    if(r&&r.arm&&r.arm.hold&&r.arm.hold.obj.kind==='quille'&&!F.massueLancer)A.releaseReq=null;
    return objetsOrigine.call(this,A);
  };
}
/* LE PANTIN : les pieds sont pilotés exactement (corps cinématiques, rien ne les dévie) par une marche procédurale qui
   suit une « racine » mue par les commandes. Les hanches sont tirées vers la racine par un ressort, puis le buste, la tête
   et les bras suivent par les articulations du moteur. Toutes ces raideurs passent du profil contrôlé au profil étourdi. */
const PIED_H=.035;
const qLacet=a=>({x:0,y:Math.sin(a/2),z:0,w:Math.cos(a/2)});
function libererPieds(h){
  if(!h.pilote)return;h.pilote=null;
  for(const l of h.legs){const rb=l.foot.rb;rb.setBodyType(BF.R.RigidBodyType.Dynamic,true);const v=l.vk||{x:0,y:0,z:0};rb.setLinvel(v,true);l.pas=null;}
}
function pantin(h,dt){
  const {F}=BF.M,R=BF.R;
  const actif=F.piedsPilotes>0&&h.state==='debout'&&!(h.jumpT>0)&&!h.seat;
  if(!actif){libererPieds(h);return false;}
  const tr=h.parts.trunk.rb,pt=tr.translation(),hd=h.heading,c=Math.cos(hd),sn=Math.sin(hd);
  if(!h.pilote){  /* on prend la main : la racine sous le bassin, les pieds là où ils sont */
    h.pilote={x:pt.x,z:pt.z,dernier:-1};
    for(const l of h.legs){const p=l.foot.rb.translation();l.pose={x:p.x,z:p.z};l.pas=null;l.rot=l.foot.rb.rotation();l.vk={x:0,y:0,z:0};
      l.foot.rb.setBodyType(R.RigidBodyType.KinematicPositionBased,true);}
  }
  const P=h.pilote,v=h.vDes||{x:0,z:0},sp=Math.hypot(v.x,v.z);
  /* la racine avance avec les commandes, reste dans l'arène, et ne s'éloigne pas trop du corps */
  P.x+=v.x*dt;P.z+=v.z*dt;
  const lim=(BF.M.eC.half||7.5)-.35;P.x=borne(P.x,-lim,lim);P.z=borne(P.z,-lim,lim);
  {const dx=P.x-pt.x,dz=P.z-pt.z,d=Math.hypot(dx,dz);if(d>F.laisse){P.x=pt.x+dx*F.laisse/d;P.z=pt.z+dz*F.laisse/d;}}
  /* la marche */
  const T=borne(F.pasLongMax/(2*Math.max(sp,.01)),F.pasDureeMin,F.pasDuree);
  const ideal=l=>{const ox=l.s*F.ecartPieds,oz=F.piedAvant;return {x:P.x+ox*c+oz*sn+v.x*T*F.pasAvance,z:P.z-ox*sn+oz*c+v.z*T*F.pasAvance};};
  if(!h.legs.some(l=>l.pas)){
    let pire=null,e0=F.pasSeuil;
    h.legs.forEach((l,i)=>{const q=ideal(l);let e=Math.hypot(q.x-l.pose.x,q.z-l.pose.z);if(i===P.dernier)e*=.7;if(e>e0){e0=e;pire=l;}});
    if(pire)pire.pas={t:0,T,d:{...pire.pose}};
  }
  const sol=PIED_H;
  for(const l of h.legs){
    const rb=l.foot.rb,av=rb.translation();let p,rot;
    if(l.pas){
      const P2=l.pas;P2.t+=dt;const u=borne(P2.t/P2.T,0,1),e=F.piedLisse?u*u*(3-2*u):u,q=ideal(l);
      p={x:P2.d.x+(q.x-P2.d.x)*e,y:sol+F.piedLevee*Math.sin(Math.PI*u),z:P2.d.z+(q.z-P2.d.z)*e};
      if(u>=1){l.pose={x:p.x,z:p.z};l.pas=null;P.dernier=h.legs.indexOf(l);}
      l.rot=nlerpQ(l.rot,qLacet(hd),Math.min(1,dt*14));
    }else p={x:l.pose.x,y:sol,z:l.pose.z};
    l.vk={x:(p.x-av.x)/dt,y:(p.y-av.y)/dt,z:(p.z-av.z)/dt};
    rb.setNextKinematicTranslation(p);rb.setNextKinematicRotation(l.rot);
  }
  /* les hanches suivent la racine : un ressort dont la raideur dépend de l'état */
  const m=h.mass+(h.heldMass?h.heldMass():0),vt=tr.linvel(),k=F.bassinK,dd=F.bassinD;
  const cible={x:P.x,y:F.bassinHaut-F.crouch*.5,z:P.z};
  let J={x:(k*(cible.x-pt.x)+dd*(v.x-vt.x))*m*dt,y:(k*(cible.y-pt.y)-dd*vt.y)*m*dt*.5,z:(k*(cible.z-pt.z)+dd*(v.z-vt.z))*m*dt};
  const nj=Math.hypot(J.x,J.y,J.z),jm=F.bassinMax*m*9.81*dt;if(nj>jm){J.x*=jm/nj;J.y*=jm/nj;J.z*=jm/nj;}
  tr.applyImpulse(J,true);
  return true;
}
function nlerpQ(a,b,k){const s=a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w,g=s<0?-1:1;
  const r=[a.x+(b.x*g-a.x)*k,a.y+(b.y*g-a.y)*k,a.z+(b.z*g-a.z)*k,a.w+(b.w*g-a.w)*k],l=Math.hypot(...r)||1;return {x:r[0]/l,y:r[1]/l,z:r[2]/l,w:r[3]/l};}

/* ---------- le monde : l'arène, les joueurs, les quilles ---------- */
const PLACES=[[0,-2.5,0],[0,2.5,Math.PI],[-2.5,0,Math.PI/2],[2.5,0,-Math.PI/2],[-2.5,-2.5,.8],[2.5,2.5,-2.3],[-2.5,2.5,2.3],[2.5,-2.5,-.8],[0,0,0]];
const COULEURS_BF=[0xd8231c,0x1e1e22,0x2f4fb0,0xe08a1a,0x2a8a44,0x8a2a8a,0x8a8070,0x6a4a2a,0xe86a8a];
const hexRGB=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const QUILLE_H=.95,QUILLE_R=.15;
function construireMonde(){
  const {zS,Kk,eC}=BF.M,R=BF.R,Rg=BF.reg;
  BF.etat=Rg.etat;
  const w=new zS(R);BF.monde=w;BF.h=[];BF.ko=[];BF.tombe=[];BF.acc=0;BF.coups={};
  const presents=ligne?ligne.presents:[true],ici=presents.map((p,i)=>p?i:-1).filter(i=>i>=0);
  ici.forEach((i,k)=>{
    const [x,z,c]=PLACES[k%PLACES.length];
    const h=w.addHuman({position:{x,y:0,z},heading:c,color:COULEURS_BF[i%COULEURS_BF.length]});
    h.role=ligne&&estBot(i)?'fighter':'player';h.qui=i;BF.h[i]=h;BF.ko[i]=0;
  });
  /* des quilles par terre, couchées au hasard */
  const alea=Kk((ligne?ligne.graine:7)*31+5),A=eC.half-.8;
  for(let n=0;n<Rg.quilles;n++){
    let x=0,z=0;for(let k=0;k<30;k++){x=(alea()*2-1)*A;z=(alea()*2-1)*A;if(!PLACES.slice(0,ici.length).some(([a,b])=>Math.hypot(a-x,b-z)<1))break;}
    w.addBody({pos:{x,y:QUILLE_R+.01,z},rotY:alea()*6.28,rotZ:Math.PI/2,mass:1.8,kind:'quille',
      cols:[{shape:'cyl',size:[QUILLE_H/2,QUILLE_R],color:0xffffff}],friction:.7,restitution:.15});
  }
  libererDecor(DECORS.bagarre);fixes=[];decorBF();DECORS.bagarre=fixes;
  const moi=BF.h[moiBF()];if(moi){BF.lacet=moi.heading+Math.PI;BF.camC=null;}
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
    attack:S.l||S.lTap,grab:S.r||S.rTap||!!touches.KeyE,drink:false,push:!!touches.KeyC,slapL:false,slapR:false};
  S.lTap=S.rTap=false;BF.saut=false;
  return e;
}
const paquetEntree=e=>({x:r2(e.x),z:r2(e.z),ay:r2(e.aimYaw),ap:r2(e.aimPitch),
  b:(e.jump?1:0)|(e.getup?2:0)|(e.sprint?4:0)|(e.attack?8:0)|(e.grab?16:0)|(e.push?64:0)});
const entreeDePaquet=p=>({x:p.x,z:p.z,aimYaw:p.ay,aimPitch:p.ap,jump:!!(p.b&1),getup:!!(p.b&2),sprint:!!(p.b&4),attack:!!(p.b&8),
  grab:!!(p.b&16),drink:false,push:!!(p.b&64),slapL:false,slapR:false});

/* ---------- la boucle : l'hôte fait tourner Rapier ---------- */
function simulerBF(dt){
  if(etat!=='jeu'||!BF.monde||!arbitre())return;
  BF.acc+=dt;
  while(BF.acc>=1/60){BF.acc-=1/60;pas60();}
  if(t>=BF.reg.duree){
    const max=Math.max(0,...BF.ko.filter(v=>v!==undefined));
    terminer({q:max>0?BF.ko.map((v,i)=>v===max?i:-1).filter(i=>i>=0):[],raison:'temps'});
  }
}
function pas60(){
  const w=BF.monde,{Yk}=BF.M,dt=1/60;
  for(const [i,h] of BF.h.entries()){
    if(!h)continue;
    h.choc=Math.max(0,(h.choc||0)-BF.M.F.chocRetour/60);  /* un coup de quille sonne un moment */
    h.etat=Math.min(1,BF.etat+h.choc);  /* plus tard : d'autres facteurs propres à chacun */
    if(i===moiBF())Object.assign(h.input,commandesLocales());
    else if(h.role==='player'){const p=BF.entrees[i];if(p)Object.assign(h.input,entreeDePaquet(p));}
  }
  const cible=BF.h[moiBF()]||BF.h.find(Boolean);
  for(const h of w.humans){
    if(h.role==='player')continue;
    if(!BF.reg.botsCognent)Object.assign(h.input,{x:0,z:0,slapL:false,slapR:false,attack:false,aimYaw:null});
    else Yk(h,w,dt,Math.random,cible);
  }
  w.tick(dt);
  w.events.length=0;  /* pas de bulles */
  coupsDeMassue();
  /* qui a mis qui au tapis */
  for(const [i,h] of BF.h.entries()){
    if(!h)continue;
    const auSol=h.state==='au sol';
    if(auSol&&!BF.tombe[i]&&h.lastHitBy&&w.time-(h.lastHitT??-9)<1.5){const par=h.lastHitBy.qui;if(par!==undefined&&par!==i){BF.ko[par]=(BF.ko[par]||0)+1;majHudBF();}}
    BF.tombe[i]=auSol;
  }
}
/* la quille tenue frappe ce qu'elle touche, d'autant plus fort qu'elle va vite */
function coupsDeMassue(){
  const w=BF.monde,{F}=BF.M;
  for(const h of w.humans)for(const b of h.arms){
    const o=b.hold&&b.hold.obj;if(!o||o.kind!=='quille')continue;
    const v=o.rb.linvel(),sp=Math.hypot(v.x,v.y,v.z);if(sp<F.massueVitesseMin)continue;
    for(const cible of w.humans){
      if(cible===h)continue;const cle=h.index+'-'+cible.index;if(w.time-(BF.coups[cle]??-9)<F.massueRecharge)continue;
      /* la quille tenue ne heurte pas les corps dans le moteur : on teste son axe contre chaque morceau de la cible */
      const c0=o.rb.translation(),q=o.rb.rotation(),ax={x:2*(q.x*q.y-q.w*q.z),y:1-2*(q.x*q.x+q.z*q.z),z:2*(q.y*q.z+q.w*q.x)},hl=QUILLE_H/2;
      let touche=null,mieux=1e9;
      for(const p of cible.list){
        const t=p.rb.translation(),u=borne((t.x-c0.x)*ax.x+(t.y-c0.y)*ax.y+(t.z-c0.z)*ax.z,-hl,hl);
        const d=Math.hypot(c0.x+ax.x*u-t.x,c0.y+ax.y*u-t.y,c0.z+ax.z*u-t.z)-(/trunk|chest|head/.test(p.name)?.24:.11)-QUILLE_R;
        if(d<0&&d<mieux){mieux=d;touche=p;}
      }
      if(!touche)continue;
      BF.coups[cle]=w.time;
      const J=sp*F.massueImpulsion,d={x:v.x/sp*J,y:Math.max(.1,v.y/sp)*J*.3,z:v.z/sp*J};
      cible.receiveHit(touche.name,d,touche.rb.translation(),0,Math.min(1,sp/12));
      cible.lastHitBy=h;cible.lastHitT=w.time;cible.choc=Math.min(1,(cible.choc||0)+F.massueEtourdit*Math.min(1,sp/8));
      bip(110+Math.random()*30,.12,'square',.2,.5);
    }
  }
}

/* ---------- réseau : positions compactées (entiers 16 bits, en base64) ---------- */
const Q_POS=400,Q_ROT=32767;
function versBase64(a){const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);}
function deBase64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Int16Array(u.buffer);}
function etatHoteBF(){
  const w=BF.monde;if(!w)return null;
  const corps=[];for(const h of w.humans)for(const p of h.list)corps.push(p.rb);
  const bouges=[];w.props.forEach((o,k)=>{const t=o.rb.translation(),d=o._env;if(!d||Math.abs(d[0]-t.x)+Math.abs(d[1]-t.y)+Math.abs(d[2]-t.z)>.002)bouges.push(k);});
  const a=new Int16Array((corps.length+bouges.length)*7);
  const ecr=(rb,k)=>{const t=rb.translation(),q=rb.rotation();a.set([t.x*Q_POS,t.y*Q_POS,t.z*Q_POS,q.x*Q_ROT,q.y*Q_ROT,q.z*Q_ROT,q.w*Q_ROT].map(Math.round),k*7);};
  corps.forEach(ecr);
  bouges.forEach((k,n)=>{const o=w.props[k];ecr(o.rb,corps.length+n);const t=o.rb.translation();o._env=[t.x,t.y,t.z];});
  const H=w.humans.map(h=>[{'debout':0,"en l'air":1,'au sol':2,'se relève':3}[h.state]??0,Math.round((h.etat??0)*100),
    Math.round(Math.max(0,...h.arms.map(b=>b.phase==='charge'?b.c:0))*100)]);
  return {T:versBase64(a),P:bouges,H,k:BF.ko};
}
function recuEtatBF(j){
  if(!j||!BF.monde)return;
  const w=BF.monde,a=deBase64(j.T);
  const corps=[];for(const h of w.humans)for(const p of h.list)corps.push(p);
  const cible=(o,k)=>{o._cible=[a[k*7]/Q_POS,a[k*7+1]/Q_POS,a[k*7+2]/Q_POS,a[k*7+3]/Q_ROT,a[k*7+4]/Q_ROT,a[k*7+5]/Q_ROT,a[k*7+6]/Q_ROT];};
  corps.forEach((p,k)=>{if(k*7<a.length)cible(p,k);});
  (j.P||[]).forEach((k,n)=>{const o=w.props[k];if(o)cible(o,corps.length+n);});
  (j.H||[]).forEach((m,k)=>{const h=w.humans[k];if(!h)return;h._meta=m;h.state=["debout","en l'air","au sol","se relève"][m[0]];h.etat=m[1]/100;});
  if(j.k)BF.ko=j.k;
}
function lisserDistant(dt){
  const w=BF.monde,k=1-Math.exp(-dt*20);
  const glisse=o=>{const c=o._cible;if(!c)return;const t=o.rb.translation(),q=o.rb.rotation();
    const u=Math.abs(c[0]-t.x)+Math.abs(c[1]-t.y)+Math.abs(c[2]-t.z)>2?1:k;
    o.rb.setTranslation({x:t.x+(c[0]-t.x)*u,y:t.y+(c[1]-t.y)*u,z:t.z+(c[2]-t.z)*u},false);
    o.rb.setRotation(nlerpQ(q,{x:c[3],y:c[4],z:c[5],w:c[6]},u),false);};
  for(const h of w.humans)for(const p of h.list)glisse(p);
  for(const o of w.props)glisse(o);
}

/* ==========================================================================
   DESSIN : un cheval de papier debout (le même squelette que le moteur)
   ========================================================================== */
const PAPIER_BF=[.955,.95,.94],BLANC_BF=[.965,.958,.945];
function matRB(t,q){
  const {x,y,z,w}=q,xx=x*x,yy=y*y,zz=z*z,xy=x*y,xz=x*z,yz=y*z,wx=w*x,wy=w*y,wz=w*z;
  return new Float32Array([1-2*(yy+zz),2*(xy+wz),2*(xz-wy),0, 2*(xy-wz),1-2*(xx+zz),2*(yz+wx),0, 2*(xz+wy),2*(yz-wx),1-2*(xx+yy),0, t.x,t.y,t.z,1]);
}
const ptRB=(rb,l)=>M.pt(matRB(rb.translation(),rb.rotation()),l);
const rotDe=m=>new Float32Array([m[0],m[1],m[2],0,m[4],m[5],m[6],0,m[8],m[9],m[10],0,0,0,0,1]);
function decorBF(){
  const w=BF.monde;if(!w)return;
  const ombre=[],sans=[],cont=[];
  for(const s of w.statics){
    const m=M.mul(matRB(s.rb.translation(),s.rb.rotation()),M.ech(2*s.size[0],2*s.size[1],2*s.size[2]));
    (s.kind==='floor'?sans:ombre).push([m,s.kind==='floor'?[.95,.945,.935]:PAPIER_BF,0]);cont.push([m,C_NOIR,7,.008]);
  }
  for(let i=-15;i<=15;i++)sans.push([M.trs(i*.5,.002,0,.012,.002,15),[.84,.83,.81],4]);  /* lattes au crayon */
  fixeLot(G_.cube,ombre,true);fixeLot(G_.cube,sans,false);fixeLot(G_.cube,cont,false);
}
function lotsBF(){mob('bfCube',G_.cube,true);mob('bfCubeC',G_.cube);mob('bfBoule',G_.sphere,true);mob('bfBouleC',G_.sphere);mob('bfBaton',G_.cyl,true);}
function scenoBF(L,dt){
  const w=BF.monde;if(!w)return;
  if(!arbitre())lisserDistant(dt);
  const boite=(m,col)=>{ajouter(L.bfCube,m,col,0);ajouter(L.bfCubeC,m,C_NOIR,7,.009);};
  /* les quilles : la vraie quille du jeu, à la taille de son collisionneur */
  const k=QUILLE_H/H_QUILLE;
  for(const o of w.props){if(o.broken||o.kind!=='quille')continue;
    const m=M.mul(matRB(o.rb.translation(),o.rb.rotation()),M.ech(k,k,k));
    ajouter(L.quilles,m,[.985,.982,.975],2,2);ajouter(L.contours,m,C_NOIR,7,.0095);}
  for(const h of w.humans)dessinerChevalDebout(L,h,boite);
}
function dessinerChevalDebout(L,h,boite){
  const P=h.parts,coul=hexRGB(h.color),charge=h._meta?h._meta[2]/100:Math.max(0,...h.arms.map(b=>b.phase==='charge'?b.c:0));
  const baton=(a,b,r)=>ajouter(L.bfBaton,segment(a,b,r),BLANC_BF,0);
  const mT=matRB(P.trunk.rb.translation(),P.trunk.rb.rotation()),mC=matRB(P.chest.rb.translation(),P.chest.rb.rotation());
  /* le corps : deux cubes de papier (bassin et poitrail), comme le corps cube du cheval, mais debout */
  boite(M.mul(mT,M.ech(.36,.3,.32)),BLANC_BF);
  boite(M.mul(mC,M.trs(0,.02,0,.42,.5,.36)),BLANC_BF);
  /* le cou : un bâtonnet ; une crinière de papier de couleur (c'est comme ça qu'on se reconnaît) */
  const mH=matRB(P.head.rb.translation(),P.head.rb.rotation());
  const cou0=M.pt(mC,[0,.26,-.02]),cou1=M.pt(mH,[0,-.06,-.08]);
  baton(cou0,cou1,.03);
  const dos=M.pt(rotDe(mH),[0,0,-1]);
  for(let n=0;n<5;n++){const u=n/4,p=[0,1,2].map(i=>cou0[i]+(cou1[i]-cou0[i])*u+dos[i]*.04);
    ajouter(L.bfCube,M.mul(M.tr(p[0],p[1],p[2]),M.mul(rotDe(mH),M.ech(.03,.08,.06))),coul,0);}
  /* la tête : un haricot de papier, comme celle du cheval du cowboy */
  for(const [dx,dy,dz,sx,sy,sz] of [[0,.04,.06,.17,.155,.28],[0,-.02,.29,.14,.13,.17]]){const m=M.mul(mH,M.trs(dx,dy,dz,sx,sy,sz));ajouter(L.bfBoule,m,BLANC_BF,0);ajouter(L.bfBouleC,m,C_NOIR,7,.006);}
  for(const c of [-1,1])ajouter(L.bfCube,M.mul(mH,M.tout(M.tr(c*.08,.2,-.06),M.rz(-c*.25),M.ech(.04,.11,.03))),coul,0);  /* les oreilles */
  const ivre=Math.min(1,h.etat??0);
  for(const c of [-1,1]){
    if(h.state==='au sol'){for(const s of [-1,1])ajouter(L.croix,M.mul(mH,M.tout(M.tr(c*.15,.12,.2),M.rz(s*.78),M.ech(.08,.018,.012))),C_NOIR,4);continue;}
    const o=M.pt(mH,[c*.15,.12,.16]);ajouter(L.yeux,M.trs(o[0],o[1],o[2],.055,.055*(1-.35*ivre),.045),[1,1,1],5);
    const pu=M.pt(mH,[c*.17-c*ivre*.02+Math.sin(horloge*3+h.index)*ivre*.015,.12,.2]);ajouter(L.yeux,M.trs(pu[0],pu[1],pu[2],.027,.027,.027),C_NOIR,5);
  }
  /* les bras : des allumettes toutes fines, et de grandes mains */
  for(const s of ['L','R']){
    const ua=P['uarm'+s].rb,fa=P['farm'+s].rb;
    baton(ptRB(ua,[0,.19,0]),ptRB(ua,[0,-.19,0]),.018);
    baton(ptRB(fa,[0,.17,0]),ptRB(fa,[0,-.2,0]),.016);
    const bras=h.arms.find(b=>b.side===s),serre=bras?(bras.hold?.75:bras.phase==='charge'||bras.phase==='strike'?1:.15):.15;
    dessinerMainBF(L,matRB(fa.translation(),fa.rotation()),s==='R'?1:-1,serre,bras&&bras.phase==='charge'?charge:0,boite);
  }
  /* les jambes : allumettes ; les pieds : de grands pavés de papier */
  for(const s of ['L','R']){
    const th=P['thigh'+s].rb,sh=P['shin'+s].rb,ft=P['foot'+s].rb;
    baton(ptRB(th,[0,.22,0]),ptRB(th,[0,-.22,0]),.026);baton(ptRB(sh,[0,.2,0]),ptRB(sh,[0,-.2,0]),.022);
    boite(M.mul(matRB(ft.translation(),ft.rotation()),M.trs(0,.01,.05,.16,.08,.32)),BLANC_BF);
  }
}
/* une grande main : une paume et des doigts en parallélépipèdes (au bout de l'avant-bras, axe −Y) */
function dessinerMainBF(L,mF,c,serre,rouge,boite){
  const col=rouge>0?[1,1-.55*rouge,1-.6*rouge]:BLANC_BF;
  const B=M.mul(mF,M.tr(0,-.23,0));
  boite(M.mul(B,M.trs(0,-.03,0,.2,.16,.06)),col);  /* la paume : large, plate */
  for(let k=0;k<4;k++){
    const x=-.075+k*.05,a=serre*1.5;
    boite(M.mul(B,M.tout(M.tr(x,-.11,0),M.rx(c*a),M.tr(0,-.06,0),M.ech(.04,.13,.045))),col);
  }
  boite(M.mul(B,M.tout(M.tr(-c*.11,-.02,.02),M.rz(c*.9),M.tr(0,-.05,0),M.ech(.045,.11,.045))),col);  /* le pouce */
}

/* ---------- caméra à l'épaule, qui ne traverse pas les murs ---------- */
function cameraBF(v,asp){
  const w=BF.monde,h=w&&BF.h[moiBF()];
  if(!h){const g=horloge*.1;return {oeil:[Math.sin(g)*8,5,Math.cos(g)*8],cible:[0,.8,0],fov:60*RAD};}
  const B=h.parts.trunk.rb.translation(),E=Math.cos(BF.lacet)*BF.epaule,I=-Math.sin(BF.lacet)*BF.epaule;
  const vise=[B.x+E,Math.max(.8,B.y+.45),B.z+I];
  BF.camC=BF.camC?BF.camC.map((x,k)=>x+(vise[k]-x)*.18):vise;
  const c=BF.camC,o=[Math.sin(BF.lacet)*Math.cos(BF.tangage),Math.sin(BF.tangage),Math.cos(BF.lacet)*Math.cos(BF.tangage)];
  let s=BF.dist;
  try{
    const {bC,$g}=BF.M,ray=new BF.R.Ray({x:c[0],y:c[1],z:c[2]},{x:o[0],y:o[1],z:o[2]});
    const hit=w.world.castRay(ray,BF.dist+.2,true,undefined,bC($g.STATIC,$g.STATIC),undefined,undefined,col=>{const p=col.parent();return !!p&&p.isFixed();});
    if(hit)s=Math.max(.4,hit.timeOfImpact-.2);
  }catch(e){}
  BF.camD+=(s-BF.camD)*Math.min(1,(s<BF.camD?.4:.07));
  const d=BF.camD;
  return {oeil:[c[0]+o[0]*d,c[1]+o[1]*d,c[2]+o[2]*d],cible:c,fov:borne(2*Math.atan(Math.tan(32*RAD)/Math.max(asp,1)),55*RAD,80*RAD)};
}

/* ---------- interface ---------- */
function majHudBF(){
  const h=$('hud');if(jeu!=='bagarre')return;
  const html='<span class="etiq"><span><span class="leg">État</span><span id="bf-etat">contrôlé</span></span><span class="jauge ivre"><i id="bf-et"></i></span></span>'
    +'<span class="etiq"><span class="chrono"></span></span><span class="etiq"><span class="leg" style="margin:0">Au tapis</span><span id="bf-ko"></span></span>'
    +(arbitre()?'<span class="etiq petit" id="bf-reg">G réglages</span>':'')
    +'<span class="etiq petit" id="astuce-bf">Clique pour jouer</span>';
  if(h._html!==html){h.innerHTML=html;h._html=html;}
}
function surimpressionBF(){
  const s=$('astuce-bf');if(s)s.hidden=document.pointerLockElement===cv||!BF.monde;
  const et=$('bf-etat');
  if(!BF.monde){if(et)et.textContent='chargement de la physique…';return;}
  const h=BF.h[moiBF()];if(!h)return;
  const e=h.etat??0,mot=h.state==='au sol'?'au tapis':e<.15?'contrôlé':e<.5?'secoué':e<.85?'sonné':'étourdi';
  if(et&&et.textContent!==mot)et.textContent=mot;
  const j=$('bf-et');if(j)j.style.width=Math.round(e*100)+'%';
  const k=$('bf-ko');if(k)chiffresRuban(k,String(BF.ko[moiBF()]||0),'',34);
}
async function basculerReglagesPhysiques(){
  if(!arbitre()||!BF.pret)return;
  if(!BF.gui){const {default:GUI}=await import('./lib/lil-gui.mjs');BF.gui=construirePanneau(GUI);}
  BF.guiVisible=!BF.guiVisible;BF.gui.domElement.style.display=BF.guiVisible?'':'none';
  if(BF.guiVisible&&document.pointerLockElement){sortieVoulue=true;document.exitPointerLock();}
}
function construirePanneau(GUI){
  const {F,Lg}=BF.M,gui=new GUI({title:'Réglages physiques (G pour fermer)'});
  gui.domElement.style.zIndex=50;gui.domElement.classList.add('bf-gui');
  gui.onChange(()=>ecrireReglagesPhysiques());
  const vus=new Set(CLES_PROFIL.map(c=>c[0])),ajoute=(d,k,a,b,p,n)=>{vus.add(k);return d.add(F,k,a,b,p).name(n);};
  let d=gui.addFolder('État : contrôlé ↔ étourdi');
  d.add(BF,'etat',0,1,.01).name('état (0 contrôlé, 1 étourdi)').listen();
  for(const [p,titre] of [['controle','Profil CONTRÔLÉ (état 0)'],['etourdi','Profil ÉTOURDI (état 1)']]){
    const f=gui.addFolder(titre);if(p==='etourdi')f.close();
    let sous=null,groupe='';
    for(const [k,a,b,pas,nom] of CLES_PROFIL){
      const g=k.startsWith('Lg.')||/^(bassin|spine|trunk|head|arm|kdCap)/.test(k)?'Haut du corps (raideurs)':/^(fall|getup)/.test(k)?'Chute et relevé':/^(ctrl|control|assist|inputLag)/.test(k)?'Contrôle':'Ivresse, jambes';
      if(g!==groupe){groupe=g;sous=f.addFolder(g);}
      sous.add(PROFILS[p],k,a,b,pas).name(nom);
    }
  }
  d=gui.addFolder('Pieds pilotés (marche)');
  ajoute(d,'piedsPilotes',0,1,1,'pieds pilotés (0 = pieds du moteur)');ajoute(d,'walkSpeed',.2,6,.05,'vitesse de marche (m/s)');
  ajoute(d,'ecartPieds',0,.3,.005,'demi-écart des pieds (m)');ajoute(d,'piedAvant',-.1,.2,.005,'pieds posés en avant du bassin (m)');
  ajoute(d,'pasSeuil',.01,.4,.005,'écart qui déclenche un pas (m)');ajoute(d,'pasDuree',.08,.6,.005,'durée d’un pas lent (s)');
  ajoute(d,'pasDureeMin',.05,.4,.005,'durée d’un pas rapide (s)');ajoute(d,'pasLongMax',.1,1,.01,'longueur visée d’un pas (m)');
  ajoute(d,'pasAvance',0,1.5,.01,'pied posé en avance sur le mouvement');ajoute(d,'piedLevee',0,.4,.005,'hauteur du pied levé (m)');ajoute(d,'piedLisse',0,1,1,'trajectoire adoucie');
  ajoute(d,'laisse',.1,2,.01,'écart max racine ↔ corps (m)');ajoute(d,'bassinHaut',.6,1.2,.005,'hauteur des hanches (m)');ajoute(d,'bassinMax',.5,10,.1,'force max du ressort des hanches (x poids)');
  ajoute(d,'crouch',0,.4,.005,'bassin abaissé (m)');
  ajoute(d,'turnRate',.3,10,.05,'vitesse de rotation');ajoute(d,'sprintMul',1,4,.05,'sprint (x marche)');
  ajoute(d,'stepTrigger',.02,.4,.005,'seuil de pas (m)');ajoute(d,'stepGain',.3,2,.01,'longueur des pas');ajoute(d,'swingTime',.1,.8,.01,"durée d'un pas (s)");
  ajoute(d,'stanceWidth',0,.3,.005,'écart des pieds');ajoute(d,'raibertK',0,1.5,.01,'pied posé en avance (Raibert)');ajoute(d,'maxStep',.1,1.2,.01,'pas max (m)');
  ajoute(d,'cadence0',.2,2,.05,'cadence au départ');ajoute(d,'cadenceK',0,1,.01,'cadence selon la vitesse');ajoute(d,'cadenceMax',1,3,.05,'cadence max');
  ajoute(d,'swingFrac0',.1,.8,.01,'part du pas en l’air');ajoute(d,'kneeBend',0,1,.01,'genoux fléchis au repos');ajoute(d,'heightK',200,5e3,50,'raideur verticale');
  d=gui.addFolder('Quille-massue');
  ajoute(d,'massueImpulsion',0,250,1,'force par m/s de la quille');ajoute(d,'massueEtourdit',0,1,.01,'un coup étourdit (ajouté à l’état)');ajoute(d,'chocRetour',0,2,.01,'on se remet du coup (/s)');ajoute(d,'massueVitesseMin',0,10,.1,'vitesse min pour cogner (m/s)');
  ajoute(d,'massueRecharge',0,2,.05,'délai entre deux coups (s)');ajoute(d,'massueLancer',0,1,1,'clic = lancer la quille (0/1)');
  ajoute(d,'grabReachSmall',.3,2,.05,'portée pour ramasser');
  d=gui.addFolder('Baffes');d.close();
  d.add(BF.reg,'botsCognent',0,1,1).name('les bots cognent (0/1)');
  ajoute(d,'slapChargeTime',.3,3,.05,'temps de charge max (s)');ajoute(d,'slapSpeedMax',8,40,.5,'vitesse bras max');ajoute(d,'slapImpulse',20,800,5,'force de la baffe');
  ajoute(d,'slapLocal',0,1,.01,'part sur la zone touchée');ajoute(d,'slapCurve',.5,3,.05,'courbe de puissance');ajoute(d,'slapLunge',0,10,.1,'le corps suit la baffe');
  ajoute(d,'slapReact',0,1.5,.05,'élan du bras repris au corps');ajoute(d,'slapTwist',0,1.2,.01,'torsion du buste');ajoute(d,'punchStep',0,5,.05,'pas en avant au coup');
  ajoute(d,'ragdollImpulse',20,800,5,'choc qui met au tapis');ajoute(d,'imbalanceImpulse',5,400,5,'choc qui déséquilibre');ajoute(d,'hitCtrlLoss',0,4,.1,'perte de contrôle sur un coup');
  d=gui.addFolder('Monde et caméra');d.close();
  ajoute(d,'gravity',2,20,.1,'gravité');ajoute(d,'physicsHz',60,360,30,'pas physiques /s');ajoute(d,'solverIterations',1,20,1,'itérations du solveur');
  d.add(BF,'sens',5e-4,.008,5e-4).name('sensibilité souris');d.add(BF,'epaule',-.8,.8,.05).name('caméra : décalage épaule');d.add(BF,'dist',1.8,9,.1).name('caméra : distance');
  d=gui.addFolder('Tous les autres paramètres du moteur');d.close();
  for(const k of Object.keys(F).sort()){
    if(vus.has(k)||typeof F[k]!=='number')continue;
    const v=F[k],max=v===0?1:Math.abs(v)*3,min=v<0?-max:0;
    d.add(F,k,min,max,Math.abs(v)>=10?1:Math.abs(v)>=1?.05:.005).name(k);
  }
  d=gui.addFolder('Articulations des jambes');d.close();
  for(const a of Object.keys(Lg)){if(['neck','spine','shoulder','elbow'].includes(a))continue;const s=d.addFolder(a);s.close();
    s.add(Lg[a],'f',.1,12,.05).name('raideur (Hz)');s.add(Lg[a],'z',.05,1.5,.01).name('amortissement');s.add(Lg[a],'max',1,1200,1).name('couple max');}
  gui.add({f:()=>{if(!confirm('Revenir aux valeurs par défaut ?'))return;try{localStorage.removeItem(CLE_REGLAGES);}catch(e){}
    Object.assign(F,JSON.parse(JSON.stringify(BF.F0)));for(const a in BF.L0)Object.assign(Lg[a],BF.L0[a]);
    for(const p of ['controle','etourdi'])Object.assign(PROFILS[p],BF.P0[p]);gui.controllersRecursive().forEach(c=>c.updateDisplay());}},'f').name('Revenir aux réglages par défaut');
  gui.add({f:()=>{const s=JSON.stringify(differences(),null,1);try{navigator.clipboard.writeText(s);}catch(e){}}},'f').name('Copier mes réglages');
  return gui;
}

JEUX.bagarre={
  nom:'Bagarre',role:null,
  resume:'Des chevaux de papier debout, en vrais corps physiques. Tu pilotes les pieds, le reste suit. Ramasse une quille et cogne.',
  aide:{tous:'ZQSD/flèches : marcher · Maj : sprinter · souris : regarder · clic : baffe (maintenir pour armer), ou coup de quille · clic droit ou E : ramasser/lâcher une quille · Espace : sauter · F : se relever · C : pousser.'},
  lumiere:{c:[0,0,0],o:[-10,10,-10,10,2,50]},
  sol:()=>0,
  decor(){},lots:lotsBF,demarrer:demarrerBF,simuler:simulerBF,
  clic(b){if(etat!=='jeu')return;if(b===0){BF.souris.l=true;BF.souris.lTap=true;}else if(b===2){BF.souris.r=true;BF.souris.rTap=true;}},
  relache(b){if(b===0)BF.souris.l=false;else if(b===2)BF.souris.r=false;},
  souris(dx,dy){BF.lacet-=dx*BF.sens;BF.tangage=borne(BF.tangage+dy*BF.sens,-.15,1.2);},
  touche(code){if(code==='Space')BF.saut=true;if(code==='KeyG')basculerReglagesPhysiques();},
  camera:cameraBF,
  paquet:()=>BF.monde?paquetEntree(commandesLocales()):null,
  recuPos(i,p){if(p)BF.entrees[i]=p;},
  etatHote:etatHoteBF,
  recuEtat:recuEtatBF,
  scenographie:scenoBF,
  etiquettes(){
    if(!BF.monde)return [];
    return BF.h.map((h,i)=>{if(!h||i===moiBF())return null;const p=h.parts.head.rb.translation();
      return {p:[p.x,p.y+.35,p.z],nom:nomJoueur(i)+(BF.ko[i]?' · '+BF.ko[i]:''),hors:h.state==='au sol'};}).filter(Boolean);
  },
  majHud:majHudBF,
  surimpression:surimpressionBF,
  fin(g){
    if(!g.q||!g.q.length)return {titre:['Personne','ne gagne'],msg:'Personne n’a mis personne au tapis.',n:0,unite:'chutes'};
    const n=BF.ko[g.q[0]]||0;
    return {titre:g.q.length>1?['Ex æquo','!']:[nomJoueur(g.q[0]),'gagne'],
      msg:g.q.map(nomJoueur).join(' et ')+(g.q.length>1?' ont':' a')+' mis '+n+' adversaire'+(n>1?'s':'')+' au tapis.',n,unite:'chutes'};
  }
};
