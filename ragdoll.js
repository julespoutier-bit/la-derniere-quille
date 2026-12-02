'use strict';
/* ==========================================================================
   BAGARRE — des bonshommes absurdes (pieds énormes, corps et tête en boules
   de bowling, grosses mains) dans un bar de papier. Les jambes obéissent au
   joueur ; tout le haut du corps est simulé : particules, contraintes et
   ressorts (XPBD). L'alcool rend réellement les articulations molles.
   On boit des quilles pour garder de l'énergie, on se met des pains, on se
   lance des chaises. Celui qui met le plus de monde au tapis gagne.
   ========================================================================== */
REGLAGES.bagarre=[
  {c:'duree',n:'Durée de la manche',min:60,max:900,pas:30,d:180,u:'temps'},
  {c:'soif',n:'Soif (perte d’énergie)',min:.3,max:3,pas:.1,d:1,u:'×'},
  {c:'degre',n:'Degré des quilles',min:.3,max:2.5,pas:.1,d:1,u:'×'},
  {c:'quilles',n:'Quilles à boire',min:2,max:14,pas:1,d:7},
  {c:'chaises',n:'Chaises',min:0,max:14,pas:1,d:8},
  {c:'force',n:'Force des coups',min:.5,max:2.5,pas:.1,d:1,u:'×'}
];
const BG={A:17,HM:1.15,V:2.9,R_T:.42,R_H:.48,SOUS:1,KO:2.6};
let bg={R:defauts('bagarre'),j:[],o:[],murs:[],lacet:0,tangage:.35,graine:1,recus:{},chocs:{}};
const moiBG=()=>ligne?ligne.moi:0;

/* ---------- petits outils vectoriels ---------- */
const v3=(x,y,z)=>[x,y,z],ad=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const fx=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],pv=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ps=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lg=a=>Math.hypot(a[0],a[1],a[2]),pos=p=>[p.x,p.y,p.z];
/* repère → matrice (colonnes X, Y, Z mises à l'échelle, origine o) */
const repere=(o,X,Y,Z,s)=>{s=s||[1,1,1];return new Float32Array([X[0]*s[0],X[1]*s[0],X[2]*s[0],0,Y[0]*s[1],Y[1]*s[1],Y[2]*s[1],0,Z[0]*s[2],Z[1]*s[2],Z[2]*s[2],0,o[0],o[1],o[2],1]);};

/* ==========================================================================
   LE SOLVEUR : particules + contraintes de distance « souples » (XPBD).
   compliance α = 0 : rigide ; plus α est grand, plus le lien est mou.
   ========================================================================== */
function particule(x,y,z,r,w){return {x,y,z,ox:x,oy:y,oz:z,vx:0,vy:0,vz:0,r,w,w0:w,sol:false};}
function contrainte(a,b,L,alpha){  /* XPBD, une itération par sous-pas : Δλ = −C / (w₁+w₂+α/h²) */
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz);if(d<1e-7)return;
  const w=a.w+b.w+alpha;if(w<=0)return;
  const k=(d-L)/w/d;
  if(a.w){a.x+=dx*k*a.w;a.y+=dy*k*a.w;a.z+=dz*k*a.w;}
  if(b.w){b.x-=dx*k*b.w;b.y-=dy*k*b.w;b.z-=dz*k*b.w;}
}
function ressort(p,c,alpha){  /* une particule tirée vers un point fixe (longueur nulle) */
  if(!p.w)return;const k=p.w/(p.w+alpha);
  p.x+=(c[0]-p.x)*k;p.y+=(c[1]-p.y)*k;p.z+=(c[2]-p.z)*k;
}
/* sphère contre le sol et les blocs du décor : renvoie la correction à appliquer */
function horsDecor(c,r){
  let x=c[0],y=c[1],z=c[2],sol=false;
  if(y<r){y=r;sol=true;}
  for(const m of bg.murs){
    const qx=borne(x,m.x0,m.x1),qy=borne(y,0,m.h),qz=borne(z,m.z0,m.z1),dx=x-qx,dy=y-qy,dz=z-qz,d=Math.hypot(dx,dy,dz);
    if(d<r){
      if(d>1e-6){x=qx+dx/d*r;y=qy+dy/d*r;z=qz+dz/d*r;if(dy/d>.6)sol=true;}
      else{const g=[x-m.x0,m.x1-x,z-m.z0,m.z1-z,m.h-y],k=g.indexOf(Math.min(...g));
        if(k===0)x=m.x0-r;else if(k===1)x=m.x1+r;else if(k===2)z=m.z0-r;else if(k===3)z=m.z1+r;else{y=m.h+r;sol=true;}}
    }
  }
  return {d:[x-c[0],y-c[1],z-c[2]],sol};
}
function integrer(P,h,amort){
  for(const p of P){
    p.ox=p.x;p.oy=p.y;p.oz=p.z;if(!p.w)continue;
    p.vy-=G*h;const k=Math.exp(-(p.amort??amort)*h);p.vx*=k;p.vy*=k;p.vz*=k;
    p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;
  }
}
function vitesses(P,h){
  for(const p of P){if(!p.w)continue;
    p.vx=(p.x-p.ox)/h;p.vy=(p.y-p.oy)/h;p.vz=(p.z-p.oz)/h;
    if(p.sol){const f=Math.exp(-14*h);p.vx*=f;p.vz*=f;if(p.vy>0)p.vy*=.15;}  /* frottement au sol ; un contact ne catapulte pas */
  }
}
function particulesAuDecor(P){for(const p of P){if(!p.w)continue;const c=horsDecor([p.x,p.y,p.z],p.r);p.x+=c.d[0];p.y+=c.d[1];p.z+=c.d[2];p.sol=c.sol;}}
/* pousser un groupe de particules en bloc (la boule du ventre, par exemple) */
function pousser(P,idx,d){let n=0;for(const i of idx)if(P[i].w)n++;if(!n)return;for(const i of idx){const p=P[i];if(p.w){p.x+=d[0];p.y+=d[1];p.z+=d[2];}}}

/* ==========================================================================
   LE BONHOMME
   indices : 0 bassin, 1 épaule G, 2 épaule D, 3 dos, 4 tête, 5 coude G, 6 main G,
             7 coude D, 8 main D, 9 pied G, 10 pied D
   repère local : x à droite, y en haut, z devant
   ========================================================================== */
/* indices : 0 bassin (une boule), 1 épaule G, 2 épaule D, 3 dos, 4 tête, 5 coude G, 6 main G, 7 coude D, 8 main D,
             9 pied G, 10 pied D, 11 genou G, 12 genou D, 13 bas du ventre */
const HJ=1.18;  /* hauteur du bassin : de grandes jambes */
const REPOS=[[0,0,0],[-.38,.88,.02],[.38,.88,.02],[0,.7,-.4],[0,1.58,0],[-.6,.53,.08],[-.62,.2,.38],[.6,.53,.08],[.62,.2,.38],
  [-.2,.1-HJ,.06],[.2,.1-HJ,.06],[-.2,.66-HJ,.14],[.2,.66-HJ,.14],[0,.28,0]].map(([x,y,z])=>[x,y+HJ,z]);
const R_BASSIN=.3,R_MAIN=.26;
const RAYONS=[R_BASSIN,.1,.1,.1,BG.R_H,.07,R_MAIN,.07,R_MAIN,.12,.12,.08,.08,.1];
const MASSES=[.8,1,1,1,1.1,2.5,1.6,2.5,1.6,1.5,1.5,2,2,1];  /* masses inverses : les grosses mains pèsent */
const TRONC=[13,1,2,3];
/* liens rigides (os), puis articulations dont la raideur dépend de l'alcool */
const RIGIDES=[[13,1],[13,2],[13,3],[1,2],[1,3],[2,3],[1,5],[5,6],[2,7],[7,8],[0,11],[11,9],[0,12],[12,10],[0,13]];
const ARTIC=[[4,1,'cou'],[4,2,'cou'],[4,3,'cou'],[1,6,'coude'],[2,8,'coude'],[5,3,'epaule'],[7,3,'epaule'],[5,2,'epaule'],[7,1,'epaule'],
  [0,1,'colonne'],[0,2,'colonne'],[0,3,'colonne'],[11,12,'hanche']];  /* les genoux plient librement : ce sont les pieds qui portent */
const PIEDS=[[9,10]];
function axes(cap){const f=[Math.sin(cap),0,Math.cos(cap)],r=[-Math.cos(cap),0,Math.sin(cap)];return {r,u:[0,1,0],f};}
const local=(o,A,l)=>[o[0]+A.r[0]*l[0]+A.f[0]*l[2],o[1]+l[1],o[2]+A.r[2]*l[0]+A.f[2]*l[2]];
/* la marche active : les pieds se posent là où il faut pour rattraper le centre de masse */
const MARCHE={cadence0:.95,cadenceK:.35,cadenceMax:2.3,swingFrac:.42,swingTime:.3,lift:.32,stance:.21,raibertK:.4,raibertV:.12,
  stepTrigger:.2,maxStep:.65,chuteCP:1.15,ctrlVelK:12,centerK:9,hauteurK:140,hauteurD:22,staggerRate:.44,staggerForce:1.9,buckleRate:.38,
  buckleDepth:.38,buckleTime:.35,weakBuckle:3,stepNoise:.12,muscleMin:.22,muscleFullEnergy:.55,getupTime:1.6,getupFail:.25,
  fallTilt:58,punchStep:2.2,assistDist:3.6,assistCone:.8,combatDist:3.6,hpMax:100,degats:1.8,stun:.35};
/* un bruit lisse (somme de sinus) pour chaque partie du corps : l'ivresse ne tremble pas, elle ondule */
function bruitLisse(g,f){const r=hasard(g),F=[f*(.7+r()*.6),f*(1.7+r()),f*(3.1+r()*2)],P=[r()*6.28,r()*6.28,r()*6.28];
  return t=>Math.sin(t*F[0]*6.283+P[0])*.6+Math.sin(t*F[1]*6.283+P[1])*.3+Math.sin(t*F[2]*6.283+P[2])*.1;}
function nouveauBonhomme(x,z,cap){
  const A=axes(cap),P=REPOS.map((l,i)=>{const w=local([x,0,z],A,l);return particule(w[0],w[1],w[2],RAYONS[i],MASSES[i]);});
  for(const k of [9,10])P[k].w=0;  /* debout : les pieds sont les moteurs, pilotés ; tout le reste est physique */
  const lien=([a,b])=>[a,b,lg(sb(REPOS[a],REPOS[b]))];
  return {P,rig:RIGIDES.map(lien),art:ARTIC.map(([a,b,k])=>[a,b,lg(sb(REPOS[a],REPOS[b])),k]),pds:PIEDS.map(lien),
    x,z,cap,vx:0,vz:0,mode:'debout',ko:0,releve:0,energie:100,alcool:0,score:0,tenu:-1,boit:0,charge:null,
    coup:null,recharge:0,pas:0,penche:[0,0],entree:[0,0],houle:Math.random()*100,dodo:false,cible:null,age:0,hips:2+Math.random()*4,
    pv:MARCHE.hpMax,muscle:1,vDes:[0,0],buckle:0,stun:0,gait:null,lunge:0,
    pieds:[9,10].map((k,n)=>({k,s:n?1:-1,swing:null,p:pos(P[k])})),
    n:(g=>({tete:bruitLisse(g,.09),vit:bruitLisse(g+1,.4),penX:bruitLisse(g+2,.3),penZ:bruitLisse(g+3,.25),jambe:bruitLisse(g+4,.35),cou:bruitLisse(g+5,.5)}))(1+Math.floor(Math.random()*1e6))};
}
/* le repère du tronc, lu dans les particules : haut, droite, devant, centre de la boule du ventre */
function repereTronc(a){
  const P=a.P,H=pos(P[13]),m=fx(ad(pos(P[1]),pos(P[2])),.5),u=norm(sb(m,H));
  let s=sb(pos(P[2]),pos(P[1]));s=norm(sb(s,fx(u,ps(s,u))));
  const f=pv(u,s);
  return {u,r:s,f,C:ad(H,fx(u,BG.R_T)),H};
}
/* raideur selon l'alcool : à jeun, les « muscles » tiennent ; ivre, tout ballotte */
function souplesse(a){
  /* compliances (inverse de la raideur), réglées pour des temps de réponse de ~0,06–0,1 s à jeun ;
     l'alcool les multiplie : ×16 à mi-ivresse, ×250 au bord du coma pour la posture */
  const k=a.alcool,mou=(v,e)=>v*Math.pow(10,k*e),mu=Math.max(.15,(a.muscle??1)**2);  /* fatigué : les muscles lâchent */
  return {cou:mou(2e-4,2.6),coude:mou(2e-4,2.8),epaule:mou(8e-4,2.5),colonne:mou(6e-4,2.6),genou:mou(2.5e-4,2.6),hanche:mou(6e-4,2),
    tronc:mou(2.3e-4,2.4)/mu,bras:mou(7.6e-4,2.4)/mu,tete:mou(3.5e-4,2.4)/mu,genouC:mou(1.5e-3,2),
    amort:7-5.6*k,houle:k*k*16,chute:(64-32*k)*RAD,appui:.62-.22*k,seuil:(15-8.5*k)};
}
/* ---------- les objets : chaises et quilles à boire, de vrais corps rigides en particules ---------- */
const CH=1.35,CHAISE=[[-.22,.07,.22],[.22,.07,.22],[-.22,.07,-.22],[.22,.07,-.22],[0,.98,-.22]].map(([x,y,z])=>[x*CH,y===.07?.07:y*CH,z*CH]);
function nouvelleChaise(id,x,z,cap){
  const A=axes(cap),L=CHAISE;
  const P=L.map(l=>{const w=local([x,0,z],A,l);return particule(w[0],w[1],w[2],l[1]>.5?.09:.07,1.6);});
  const C=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)C.push([i,j,lg(sb(L[i],L[j]))]);
  return {id,type:'chaise',P,C,own:0,tenu:-1,repos:0,prise:4};
}
const QS=2.2,QH=H_QUILLE*QS;  /* une grosse quille-bouteille */
function nouvelleQuille(id,x,y,z){
  const P=[particule(x,y+.08,z,.08,2.4),particule(x,y+QH-.06,z,.06,2.4)];
  return {id,type:'quille',P,C:[[0,1,QH-.13]],own:0,tenu:-1,repos:0,prise:1,vide:false};
}
function repereObjet(o){
  const P=o.P;
  if(o.type==='quille'){const b=pos(P[0]),u=norm(sb(pos(P[1]),b)),t=Math.abs(u[1])<.9?[0,1,0]:[1,0,0],r=norm(pv(t,u)),f=pv(r,u);return {o:b,u,r,f};}
  const b=[0,1,2,3].map(i=>pos(P[i])),o_=fx(ad(ad(b[0],b[1]),ad(b[2],b[3])),.25);
  let X=norm(ad(sb(b[1],b[0]),sb(b[3],b[2]))),Z=norm(ad(sb(b[0],b[2]),sb(b[1],b[3])));
  const Y=norm(pv(X,Z));X=norm(pv(Z,Y));  /* repère « main gauche » comme le reste du jeu : Y en haut */
  return {o:sb(o_,fx(Y,.07)),u:Y,r:X,f:Z};
}

/* ---------- le bar : un comptoir, des tables, des murs bas ---------- */
function construireBar(graine){
  const e=hasard(graine),h=BG.A/2,E=.35;
  const murs=[{x0:-h-E,x1:h+E,z0:-h-E,z1:-h,h:BG.HM},{x0:-h-E,x1:h+E,z0:h,z1:h+E,h:BG.HM},{x0:-h-E,x1:-h,z0:-h,z1:h,h:BG.HM},{x0:h,x1:h+E,z0:-h,z1:h,h:BG.HM}];
  const comptoir={x0:-4.5,x1:4.5,z0:h-2.6,z1:h-1.6,h:1.05,comptoir:true};
  const tables=[];
  for(let k=0;k<5&&tables.length<4;k++)for(let essai=0;essai<30;essai++){
    const x=(e()-.5)*(BG.A-6),z=(e()-.5)*(BG.A-8)-1;
    if(Math.hypot(x,z)<3)continue;
    if(tables.some(t=>Math.hypot(t.cx-x,t.cz-z)<4))continue;
    tables.push({x0:x-.6,x1:x+.6,z0:z-.6,z1:z+.6,h:.78,cx:x,cz:z,table:true});break;
  }
  bg.murs=[...murs,comptoir,...tables];bg.comptoir=comptoir;bg.tables=tables;
}
function decorBagarre(){
  if(!bg.murs.length)construireBar(7);
  const A=BG.A,papier=[.955,.952,.945],gris=[.86,.85,.83];
  fixeLot(G_.cube,[[M.trs(0,-.25,0,A+30,.5,A+30),papier,0]],false);
  const blocs=[];
  for(const m of bg.murs){
    if(m.table){  /* une table : un plateau sur un pied */
      blocs.push([M.trs((m.x0+m.x1)/2,m.h-.04,(m.z0+m.z1)/2,m.x1-m.x0,.08,m.z1-m.z0),papier],[M.trs((m.x0+m.x1)/2,(m.h-.08)/2,(m.z0+m.z1)/2,.16,m.h-.08,.16),gris]);
      continue;
    }
    blocs.push([M.trs((m.x0+m.x1)/2,m.h/2,(m.z0+m.z1)/2,m.x1-m.x0,m.h,m.z1-m.z0),m.comptoir?gris:papier]);
  }
  const c=bg.comptoir;
  blocs.push([M.trs((c.x0+c.x1)/2,c.h+.02,(c.z0+c.z1)/2,c.x1-c.x0+.3,.06,c.z1-c.z0+.25),[.86,.06,.06]]);  /* le zinc, en scotch rouge */
  fixeLot(G_.cube,blocs.map(([m,col])=>[m,col,0]),true);
  fixeLot(G_.cube,blocs.map(([m])=>[m,C_NOIR,7,.01]),false);
  /* des lattes de parquet au crayon */
  const traits=[];for(let i=-10;i<=10;i++)traits.push([M.trs(i*A/20,.003,0,.015,.002,A),[.8,.79,.77],4]);
  fixeLot(G_.cube,traits,false);
}
function lotsBagarre(){mob('bgCube',G_.cube,true);mob('bgCubeC',G_.cube);mob('bgBoule',G_.sphere,true);mob('bgBouleC',G_.sphere);mob('bgTrous',G_.sphere);mob('bgBras',G_.cyl,true);}

/* ---------- déroulement ---------- */
function demarrerBagarre(R){
  bg.R=R;bg.graine=ligne?ligne.graine:Math.floor(Math.random()*1e9);
  construireBar(bg.graine);
  libererDecor(DECORS.bagarre);fixes=[];decorBagarre();DECORS.bagarre=fixes;
  const presents=ligne?ligne.presents:[true],ici=presents.map((p,i)=>p?i:-1).filter(i=>i>=0);
  bg.j=presents.map((p,i)=>{
    if(!p)return null;
    const k=ici.indexOf(i),a=k/ici.length*Math.PI*2+.4,r=BG.A*.3,x=Math.sin(a)*r,z=Math.cos(a)*r-1;
    return nouveauBonhomme(x,z,Math.atan2(-x,-z));
  });
  /* les objets : tout le monde les crée pareil (même graine) ; l'hôte les possède au départ */
  const e=hasard(bg.graine+11);bg.o=[];let id=0;
  const libre=(x,z,r)=>!bg.murs.some(m=>x>m.x0-r&&x<m.x1+r&&z>m.z0-r&&z<m.z1+r)&&!bg.j.some(a=>a&&Math.hypot(a.x-x,a.z-z)<1.6)&&!bg.o.some(o=>Math.hypot(o.P[0].x-x,o.P[0].z-z)<.9);
  for(let k=0,n=0;n<R.chaises&&k<300;k++){
    const t=bg.tables[k%Math.max(1,bg.tables.length)],a=e()*6.3;
    let x,z;if(t&&k<R.chaises*2){x=t.cx+Math.sin(a)*1.25;z=t.cz+Math.cos(a)*1.25;}else{x=(e()-.5)*(BG.A-3);z=(e()-.5)*(BG.A-3);}
    if(!libre(x,z,.45))continue;bg.o.push(nouvelleChaise(id++,x,z,e()*6.3));n++;
  }
  for(let n=0;n<R.quilles;n++)bg.o.push(placerQuille(nouvelleQuille(id++,0,0,0),e,n));
  bg.chocs={};bg.recus={};
  const o=bg.j[moiBG()];bg.lacet=o?o.cap:0;bg.tangage=.35;
  majHudBagarre();
}
/* une quille pleine : sur le zinc, sur une table ou par terre */
function placerQuille(q,e,n){
  const c=bg.comptoir;let x,y,z;
  for(let k=0;k<40;k++){
    const u=(n+k)%3;
    if(u===0){x=c.x0+.4+e()*(c.x1-c.x0-.8);z=(c.z0+c.z1)/2+(e()-.5)*.5;y=c.h+.05;}
    else if(u===1&&bg.tables.length){const t=bg.tables[Math.floor(e()*bg.tables.length)];x=t.cx+(e()-.5)*.7;z=t.cz+(e()-.5)*.7;y=t.h;}
    else{x=(e()-.5)*(BG.A-3);z=(e()-.5)*(BG.A-3);y=0;if(bg.murs.some(m=>x>m.x0-.3&&x<m.x1+.3&&z>m.z0-.3&&z<m.z1+.3))continue;}
    if(!bg.o.some(o=>o!==q&&Math.hypot(o.P[0].x-x,o.P[0].z-z)<.35))break;
  }
  q.P[0].x=q.P[0].ox=x;q.P[0].y=q.P[0].oy=y+.08;q.P[0].z=q.P[0].oz=z;
  q.P[1].x=q.P[1].ox=x;q.P[1].y=q.P[1].oy=y+QH-.06;q.P[1].z=q.P[1].oz=z;
  for(const p of q.P){p.vx=p.vy=p.vz=0;}
  q.vide=false;q.tenu=-1;q.own=0;q.repos=0;q.dort=false;
  return q;
}

/* ==========================================================================
   SIMULATION
   ========================================================================== */
function simulerBagarre(dt){
  if(etat!=='jeu')return;
  for(const [i,a] of bg.j.entries()){if(!a)continue;a.age+=dt;
    if(locale(i))piloter(i,a,dt);
    else suivreDistant(a,dt);
  }
  /* la physique, en petits sous-pas */
  const h=dt/BG.SOUS;
  for(let s=0;s<BG.SOUS;s++){
    bg.T=bg.j.map(a=>a&&repereTronc(a));  /* les repères des troncs, calculés une fois par pas */
    for(const [i,a] of bg.j.entries())if(a&&locale(i))physiqueBonhomme(i,a,h,s/BG.SOUS);
    physiqueObjets(h);
  }
  for(const [i,a] of bg.j.entries())if(a&&locale(i))apresPhysique(i,a,dt);
  for(const o of bg.o)if(o.own!==null&&locale(o.own))surveillerObjet(o,dt);
  /* l'hôte remet des quilles pleines quand il en manque */
  if(arbitre()){
    for(const q of bg.o)if(q.type==='quille'&&q.vide&&q.tenu<0&&t-q.vide>6)
      evenement({e:'remplie',o:q.id,g:1+Math.floor(Math.random()*1e6)});
    if(t>=bg.R.duree){
      const max=Math.max(...bg.j.map(a=>a?a.score:-1)),q=bg.j.map((a,i)=>a&&a.score===max?i:-1).filter(i=>i>=0);
      terminer({q:max>0?q:[],raison:'temps'});
    }
  }
}
/* commandes : le joueur, ou un bot ; elles ne donnent qu'une vitesse voulue : les pieds se débrouillent pour suivre */
function piloter(i,a,dt){
  const M_=MARCHE,d=Math.min(1.6,a.alcool*1.4+.25*(1-a.muscle));  /* « ivresse effective » : alcool + fatigue */
  a.recharge=Math.max(0,a.recharge-dt);a.stun=Math.max(0,a.stun-dt);
  a.energie=Math.max(0,a.energie-dt*bg.R.soif*1.1);
  a.alcool=Math.max(0,a.alcool-dt*.006);
  a.pv=Math.min(M_.hpMax,a.pv+dt*1.5);
  /* la force des muscles suit l'énergie (et l'alcool fort la ronge) */
  const cible=(M_.muscleMin+(1-M_.muscleMin)*lisse(a.energie/(100*M_.muscleFullEnergy)))*(1-.5*Math.max(0,a.alcool-.6)/.4);
  a.muscle+=(Math.max(M_.muscleMin*.6,cible)-a.muscle)*Math.min(1,dt*2);
  if(a.energie<=0&&a.mode==='debout'){a.dodo=true;tomber(a,[0,0,0]);a.ko=5;crier(a.x,-a.z,'ZZZ…');}
  if(a.alcool>=1&&a.mode==='debout'){a.dodo=true;tomber(a,[0,0,0]);a.ko=6;a.alcool=.7;crier(a.x,-a.z,'COMA !');}
  if(a.alcool>.35&&(a.hips-=dt)<0){a.hips=2+Math.random()*5/(a.alcool+.2);hoquet(a);}
  const H=a.P[0];a.x=H.x;a.z=H.z;a.vx=H.vx;a.vz=H.vz;
  if(a.mode==='ko'){
    a.ko-=dt;
    const vb=Math.hypot(H.vx,H.vy,H.vz);
    if(a.ko<=0&&vb<1.5){  /* on tente de se relever : bassin qui remonte, pieds qui reviennent dessous… parfois ça rate */
      a.mode='releve';a.releve=0;a.y0=H.y;a.pied0=[pos(a.P[9]),pos(a.P[10])];
      a.rate=Math.random()<M_.getupFail*d?.3+Math.random()*.35:0;
      const T=repereTronc(a);a.cap=Math.atan2(T.f[0],T.f[2]);if(!isFinite(a.cap))a.cap=0;
      if(a.dodo){a.energie=Math.max(a.energie,30);a.dodo=false;}
      if(a.pv<=0)a.pv=M_.hpMax*.6;
      for(const k of [9,10])a.P[k].w=0;
      a.pieds.forEach(f=>{f.swing=null;f.p=pos(a.P[f.k]);});a.gait=null;
    }
    return;
  }
  if(a.mode==='releve'){
    if(a.rate&&a.releve/M_.getupTime>a.rate){a.rate=0;crier(a.x,-a.z,'RATÉ');tomber(a,[0,0,0]);a.ko=.8;return;}
    a.vDes=[0,0];return;
  }
  /* entrée : clavier ou bot ; l'alcool la retarde et la fait dériver */
  let cmd=i===moiBG()?{d:deplacement(bg.lacet)}:iaBagarre(i,a,dt);
  if(a.stun>0)cmd={d:[0,0]};
  const lag=1-Math.exp(-dt/(.06+a.alcool*.4));
  a.entree[0]+=(cmd.d[0]-a.entree[0])*lag;a.entree[1]+=(cmd.d[1]-a.entree[1])*lag;
  let [dx,dz]=a.entree;
  const bruit=a.n.tete(t)*.65*d,c=Math.cos(bruit),s_=Math.sin(bruit);[dx,dz]=[dx*c-dz*s_,dx*s_+dz*c];
  const combat=!!(a.charge||a.coup||a.vise>0);
  let v=BG.V*(a.tenu>=0&&objet(a.tenu)&&objet(a.tenu).type==='chaise'?.8:1)*(a.charge?.55:1)*(1+.3*d*a.n.vit(t));
  if(combat&&Math.hypot(dx,dz)>.1){const f=(dx*Math.sin(a.cap)+dz*Math.cos(a.cap))/Math.hypot(dx,dz);v*=f>0?.55+.45*f:.55-.1*f;}  /* en garde : on avance moins vite de côté ou à reculons */
  a.vDes[0]=approche(a.vDes[0],dx*v,10*dt);a.vDes[1]=approche(a.vDes[1],dz*v,10*dt);
  /* le cap : vers la cible quand on frappe (avec un peu d'aide), sinon vers où on marche */
  const sp=Math.hypot(a.vDes[0],a.vDes[1]);
  if(combat){a.vise=Math.max(0,(a.vise||0)-dt);if(i===moiBG()&&a.charge)a.capVise=viseeAssistee(i,a,bg.lacet);
    let e=a.capVise-a.cap;e=Math.atan2(Math.sin(e),Math.cos(e));a.cap+=borne(e*12,-9,9)*dt;}
  else if(sp>.2){let e=Math.atan2(a.vDes[0],a.vDes[1])-a.cap;e=Math.atan2(Math.sin(e),Math.cos(e));a.cap+=borne(e*2.8,-4.5,4.5)*dt;}
  /* la fente du coup : on avance d'un pas en frappant */
  a.lunge=a.coup&&a.coup.t<.22?M_.punchStep*(.8+.2*a.coup.p):0;
  /* l'ivresse : titubations brusques et jambes qui flanchent */
  if(Math.random()<M_.staggerRate*d*dt){const g=Math.random()*6.283,f=M_.staggerForce*d*(.5+Math.random());H.vx+=Math.cos(g)*f;H.vz+=Math.sin(g)*f;}
  if(a.buckle>0)a.buckle-=dt;
  else if(Math.random()<(M_.buckleRate*d+M_.weakBuckle*Math.max(0,.5-a.muscle))*dt){a.buckleT=M_.buckleTime*(.6+Math.random()*.8);a.buckle=a.buckleT;}
  if(a.charge){a.charge.t+=dt;if(a.charge.but!==undefined&&a.charge.t>=a.charge.but)lacherCharge(i,a);}
  if(a.coup){a.coup.t+=dt;if(a.coup.t>.45)a.coup=null;}
  if(a.boit>0){
    const ph=1.4-a.boit;a.boit-=dt;
    for(const [k,seuil] of [[0,.45],[1,1.05]])if(ph>=seuil&&!(a.toc&1<<k)){a.toc|=1<<k;toc(a,k?3.2:2.2);}  /* la quille me cogne le crâne */
    if(a.boit<=0)finirDeBoire(i,a);
  }
  marche(i,a,dt,d);
}
const lisse=x=>(x=borne(x,0,1),x*x*(3-2*x));
/* visée assistée : si un adversaire est proche et à peu près devant, on le vise */
function viseeAssistee(i,a,cap){
  let best=cap,bd=MARCHE.assistDist;
  for(const [k,b] of bg.j.entries()){if(!b||k===i||b.mode==='ko')continue;
    const dx=b.P[0].x-a.P[0].x,dz=b.P[0].z-a.P[0].z,d=Math.hypot(dx,dz),y=Math.atan2(dx,dz);
    let e=y-cap;e=Math.atan2(Math.sin(e),Math.cos(e));if(d<bd&&Math.abs(e)<MARCHE.assistCone){bd=d;best=y;}}
  return best;
}
/* LA MARCHE : chaque pied est soit posé (fixe au sol), soit en l'air vers une cible calculée pour rattraper l'équilibre */
function marche(i,a,dt,d){
  const M_=MARCHE,H=a.P[0],v=[H.vx,H.vz],A=axes(a.cap);
  const h=Math.max(.3,H.y),Tc=Math.sqrt(h/G);
  const cp=[H.x+v[0]*Tc,H.z+v[1]*Tc];  /* le point de capture : là où il faudrait poser le pied pour s'arrêter */
  const veut=Math.hypot(a.vDes[0],a.vDes[1])>.2,vit=Math.max(Math.hypot(v[0],v[1]),Math.hypot(a.vDes[0],a.vDes[1]));
  const cibleDe=f=>{
    const hanche=[H.x+A.r[0]*f.s*M_.stance,H.z+A.r[2]*f.s*M_.stance],sw=f.swing;
    let x,z;
    if(veut){const reste=Math.max(0,sw.T-sw.t),appui=a.gait?(1-a.gait.sf)/a.gait.f:sw.T;
      x=hanche[0]+v[0]*(reste+appui*M_.raibertK)+(v[0]-a.vDes[0])*M_.raibertV;z=hanche[1]+v[1]*(reste+appui*M_.raibertK)+(v[1]-a.vDes[1])*M_.raibertV;}
    else{x=cp[0]+A.r[0]*f.s*M_.stance;z=cp[1]+A.r[2]*f.s*M_.stance;}
    x+=sw.bruit[0];z+=sw.bruit[1];
    /* jamais croiser les jambes : le pied reste de son côté de l'autre */
    const autre=a.pieds.find(g=>g!==f).p,lat=(x-autre[0])*A.r[0]+(z-autre[2])*A.r[2],mini=veut?M_.stance*1.2*f.s:f.s*.12;
    if(f.s>0?lat<mini:lat>mini){x+=(mini-lat)*A.r[0];z+=(mini-lat)*A.r[2];}
    const dx=x-hanche[0],dz=z-hanche[1],l=Math.hypot(dx,dz);if(l>M_.maxStep){x=hanche[0]+dx/l*M_.maxStep;z=hanche[1]+dz/l*M_.maxStep;}
    const o={x,z};sortirDesMurs(o,.16,bg.murs);return [o.x,o.z];
  };
  const lancer=(f,T)=>{f.swing={t:0,T:T*(1+d*.2*(Math.random()-.3)),depart:[f.p[0],f.p[2]],bruit:[(Math.random()-.5)*2*M_.stepNoise*d,(Math.random()-.5)*2*M_.stepNoise*d]};};
  if(a.mode==='debout'){
    if(veut||a.gait&&vit>.4){  /* l'horloge de la marche : les deux pieds en alternance */
      const f=borne(M_.cadence0+M_.cadenceK*vit,M_.cadence0,M_.cadenceMax),sf=M_.swingFrac;
      if(!a.gait)a.gait={ph:0,f,sf};a.gait.f=f;a.gait.ph=(a.gait.ph+f*dt)%1;
      a.pieds.forEach((p,n)=>{const ph=(a.gait.ph+.5*n)%1,enLair=ph<sf;
        if(enLair&&!p.swing)lancer(p,sf/f);
        if(p.swing&&enLair){p.swing.T=sf/f;p.swing.t=ph/f;}
        else if(p.swing&&!enLair)poser(p);});
    }else{
      if(a.gait){a.gait=null;}
      /* à l'arrêt : un pas de rattrapage si le point de capture sort de l'appui */
      if(!a.pieds.some(p=>p.swing)){
        const [p0,p1]=a.pieds.map(p=>p.p),hors=distSegment(cp,p0,p1);
        if(hors>M_.stepTrigger){const f=a.pieds.reduce((m,p)=>Math.hypot(p.p[0]-cp[0],p.p[2]-cp[1])>Math.hypot(m.p[0]-cp[0],m.p[2]-cp[1])?p:m);lancer(f,M_.swingTime);}
      }
    }
    if(!a.gait)for(const p of a.pieds){if(p.swing||a.pieds.some(q=>q.swing))continue;
      if(Math.hypot(p.p[0]-H.x,p.p[2]-H.z)>.75){lancer(p,M_.swingTime);break;}}
    for(const p of a.pieds)if(p.swing){p.swing.t+=veut||a.gait?0:dt;if(!a.gait&&p.swing.t>=p.swing.T)poser(p);if(p.swing)p.swing.cible=cibleDe(p);}
  }
  function poser(p){if(p.swing&&p.swing.cible){p.p=[p.swing.cible[0],.1,p.swing.cible[1]];}p.swing=null;}
}
function distSegment(c,a,b){
  const ax=b[0]-a[0],az=b[2]-a[2],l=ax*ax+az*az,u=l>1e-6?borne(((c[0]-a[0])*ax+(c[1]-a[2])*az)/l,0,1):0;
  return Math.hypot(c[0]-a[0]-ax*u,c[1]-a[2]-az*u);
}
/* la quille qu'on boit tape la tête : un vrai choc physique sur la tête */
function toc(a,f){
  const T=repereTronc(a),H=a.P[4];H.vx-=T.f[0]*f;H.vy+=f*.35;H.vz-=T.f[2]*f;
  crier(H.x,-H.z,f>3?'BONK !':'TOC !');bip(f>3?150:220,.1,'square',.15,.7);
}
/* une étape de physique : les pieds sont les moteurs ; le bassin est porté et poussé par des forces de contrôle ;
   tronc, tête et bras suivent par des muscles-ressorts. Au tapis, plus rien ne tient : ragdoll complet. */
function physiqueBonhomme(i,a,h,u){
  const P=a.P,S=souplesse(a),A=axes(a.cap),debout=a.mode!=='ko',M_=MARCHE;
  const rel=a.mode==='releve'?Math.min(1,a.releve/M_.getupTime):1,mollesse=Math.pow(10,(1-lisse(rel*1.4))*1.6);
  const d=Math.min(1.6,a.alcool*1.4+.25*(1-a.muscle));
  if(debout){
    /* 1. les pieds : posés, ils ne bougent pas ; en l'air, ils filent vers leur cible en levant le genou */
    for(const f of a.pieds){
      let w=f.p;
      if(a.mode==='releve'){const p0=a.pied0[f.k-9],e=lisse(a.releve/.6),c=local([P[0].x,0,P[0].z],A,[f.s*M_.stance,.1,.04]);
        w=[p0[0]+(c[0]-p0[0])*e,Math.max(.1,p0[1]+(.1-p0[1])*e),p0[2]+(c[2]-p0[2])*e];f.p=w;}
      else if(f.swing&&f.swing.cible){const s=borne(f.swing.t/f.swing.T,0,1),e=lisse(s),dep=f.swing.depart,c=f.swing.cible;
        w=[dep[0]+(c[0]-dep[0])*e,.1+Math.sin(Math.PI*s)*M_.lift*Math.min(1,.5+Math.hypot(c[0]-dep[0],c[1]-dep[1])),dep[1]+(c[1]-dep[1])*e];}
      const p=P[f.k];p.ox=p.x;p.oy=p.y;p.oz=p.z;p.x=w[0];p.y=w[1];p.z=w[2];p.vx=(p.x-p.ox)/h;p.vy=(p.y-p.oy)/h;p.vz=(p.z-p.oz)/h;
    }
    /* 2. le bassin : on le pousse vers la vitesse voulue, on le recentre sur l'appui à l'arrêt, on le porte à hauteur */
    const H=P[0],pf=a.pieds.map(f=>P[f.k]),posés=a.pieds.filter(f=>!f.swing);
    const appui=posés.length?posés.reduce((m,f)=>[m[0]+P[f.k].x/posés.length,m[1]+P[f.k].z/posés.length],[0,0]):[H.x,H.z];
    const muscle=a.muscle*rel;
    if(a.mode==='debout'){
      const veut=Math.hypot(a.vDes[0],a.vDes[1])>.2;
      let vx=a.vDes[0]+A.f[0]*a.lunge,vz=a.vDes[1]+A.f[2]*a.lunge;
      if(!veut){vx+=(appui[0]-H.x)*M_.centerK;vz+=(appui[1]-H.z)*M_.centerK;}
      const k=Math.min(1,M_.ctrlVelK*h*(.4+.6*muscle));
      H.vx+=(vx-H.vx)*k;H.vz+=(vz-H.vz)*k;
    }else{const c=[(pf[0].x+pf[1].x)/2,(pf[0].z+pf[1].z)/2];H.vx+=((c[0]-H.x)*4-H.vx)*Math.min(1,6*h);H.vz+=((c[1]-H.z)*4-H.vz)*Math.min(1,6*h);}
    const flanche=a.buckle>0?Math.sin(Math.PI*(1-a.buckle/a.buckleT))*M_.buckleDepth:0;
    const jambe=1-d*.18*(.5+.5*a.n.jambe(t));
    const hy=a.mode==='releve'?a.y0+(HJ-a.y0)*lisse(rel*1.2):HJ*(.985-.09*Math.min(1,Math.hypot(a.vDes[0],a.vDes[1])/2.5))-flanche-(a.charge?.06:0)-(a.lunge?.08:0);
    const porte=muscle*jambe;a.hy=hy;  /* les jambes portent le poids… plus ou moins bien */
    H.vy+=((hy-H.y)*M_.hauteurK*porte-H.vy*M_.hauteurD)*h;
    for(const k of [0,1,2,3,4,13])P[k].vy+=G*h*porte*.92;  /* le soutien des jambes compense la gravité du haut du corps */
  }
  /* l'ivresse fait onduler le tronc et la tête */
  if(debout&&d>0){const ax=a.n.penX(t)*d*5,az=a.n.penZ(t)*d*5;for(const k of [1,2,3,4,13]){P[k].vx+=ax*h;P[k].vz+=az*h;}}
  integrer(P,h,debout?S.amort:1.1);
  for(const k of [5,6,7,8])P[k].amort=debout?S.amort*.8:.9;
  P[4].amort=debout?S.amort*.9:.9;
  const T=repereTronc(a);
  const pun=debout&&a.coup&&a.coup.t<.24?a.coup:null,ch=debout&&a.charge?a.charge:null;
  const pw=pun?pun.p:1,armee=ch?Math.min(1,ch.t/.9):0;
  if(debout){
    /* les genoux sont poussés vers l'avant : ils plient du bon côté */
    const B=pos(P[0]);
    for(const [k,c] of [[11,-1],[12,1]]){const pied=pos(P[k===11?9:10]);
      ressort(P[k],[(pied[0]+B[0])/2+A.f[0]*.16+A.r[0]*c*.03,(pied[1]+B[1])/2+.02,(pied[2]+B[2])/2+A.f[2]*.16+A.r[2]*c*.03],S.genouC*mollesse/(h*h));}
    /* le tronc : cibles relatives au bassin réel. Il penche avec la vitesse, vrille avec le pas, bascule pour frapper */
    const vit=Math.hypot(P[0].vx,P[0].vz),gait=a.gait?Math.sin(2*Math.PI*a.gait.ph):0;
    const pen=[a.vDes[0]*.03+(pun?A.f[0]*.22*pw:0)-(ch?A.f[0]*.12*armee:0)+a.n.penX(t*1.3)*d*.12,0,a.vDes[1]*.03+(pun?A.f[2]*.22*pw:0)-(ch?A.f[2]*.12*armee:0)+a.n.penZ(t*1.3)*d*.12];
    const base=[B[0]+pen[0],0,B[2]+pen[2]],aT=S.tronc*mollesse;
    for(const k of [1,2,3]){
      let ep=pun&&k===(pun.c>0?2:1)?.14:pun&&k===(pun.c>0?1:2)?-.06:ch&&k===(ch.c>0?2:1)?-.22*armee:ch&&k===(ch.c>0?1:2)?.1*armee:0;
      if(!pun&&!ch&&k<3)ep+=(k===1?1:-1)*gait*.07*Math.min(1,vit/2);  /* les épaules vrillent avec le pas */
      ressort(P[k],ad(local(base,A,[REPOS[k][0],0,REPOS[k][2]+ep]),[0,REPOS[k][1]-REPOS[0][1]+(B[1]+(a.hy??B[1]))/2-(pun?.06:0),0]),aT/(h*h));}  /* la hauteur visée sert de référence : rien ne fait « monter » le corps */
    /* la tête cherche à rester droite (elle dodeline quand on a bu) */
    ressort(P[4],ad(ad(ad(T.C,fx([0,1,0],.9)),fx(T.r,a.n.cou(t)*d*.18)),fx(T.f,a.n.cou(t+17)*d*.12)),S.tete*mollesse/(h*h));
    /* les mains : garde quand un adversaire est près, balancier quand on marche, gestes sinon */
    const tenu=a.tenu>=0?objet(a.tenu):null;
    const garde=!!(ch||pun||bg.j.some((b,k)=>b&&k!==i&&b.mode!=='ko'&&Math.hypot(b.P[0].x-P[0].x,b.P[0].z-P[0].z)<M_.combatDist));
    const cibleMain=c=>{
      const ep=pos(P[c>0?2:1]);
      if(c>0&&tenu){
        if(tenu.type==='chaise')return ad(ad(ad(T.C,fx(T.r,.7)),fx(T.f,.28)),fx(T.u,.83));  /* le haut du dossier */
        if(a.boit>0){const ph=1.4-a.boit,cogne=ph>.42&&ph<.55||ph>1.02&&ph<1.17;  /* au goulot… et parfois dans le crâne */
          return ad(ad(pos(P[4]),fx(T.f,cogne?.25:.62)),fx(T.u,cogne?.05:-.3));}
        if(ch)return ad(ad(ad(ep,fx(T.f,-.35*armee)),fx(T.u,.35+.3*armee)),fx(T.r,.15));  /* armé pour lancer */
        return ad(ad(ad(T.C,fx(T.r,.8)),fx(T.f,.4)),fx(T.u,-.25));
      }
      if(ch&&ch.c===c)return ad(ad(ad(ep,fx(T.f,-.32*armee)),fx(T.u,-.18)),fx(T.r,c*(.2+.15*armee)));  /* le poing recule, on arme */
      if(pun&&pun.c===c)return ad(ad(ep,fx(T.f,.9)),fx(T.u,.02));  /* bras tendu, à portée réelle */
      if(garde)return ad(ad(ad(T.C,fx(T.r,c*.6)),fx(T.f,.42)),fx(T.u,-.2));  /* la garde */
      const bal=-c*gait*.45*Math.min(1,vit/2.5);  /* le balancier des bras, à contre-temps des jambes */
      return ad(ad(ad(ep,fx(T.r,c*.12)),fx(T.f,bal+.12)),fx(T.u,-.8+Math.abs(bal)*.2));
    };
    for(const [k,c] of [[6,-1],[8,1]]){
      const pc=pun&&pun.c===c;
      /* le coup : plus il a été armé longtemps, plus le ressort est raide, plus la main part vite */
      ressort(P[k],cibleMain(c),(pc?6e-4/pw*Math.pow(10,a.alcool*.8):S.bras*mollesse*2.5)/(h*h));
    }
  }
  /* contraintes : os rigides, articulations (souplesse = alcool) ; au tapis, tout est mou */
  for(let it=0;it<2;it++){
    for(const [x,y,L] of a.rig){
      if(debout&&x===0&&(y===11||y===12)){const w0=P[0].w;P[0].w=0;contrainte(P[0],P[y],L,0);P[0].w=w0;continue;}  /* debout : la cuisse suit le bassin, pas l'inverse */
      contrainte(P[x],P[y],L,0);}
    for(const [x,y,L,k] of a.art){
      if(pun&&(k==='epaule'&&x===(pun.c>0?7:5)||k==='coude'&&y===(pun.c>0?8:6)))continue;  /* le bras qui frappe se déplie librement */
      let Lc=L;if(k==='coude'){const c=y===8?1:0;a.coudeL=a.coudeL||[L,L];const tend=pun&&y===(pun.c>0?8:6);a.coudeL[c]=approche(a.coudeL[c],tend?.86:L,h*(tend?10:2.5));Lc=a.coudeL[c];}
      contrainte(P[x],P[y],Lc,(debout?S[k]:S[k]*25)/(h*h));}
    if(!debout)for(const [x,y,L] of a.pds)contrainte(P[x],P[y],L,4e-3/(h*h));
  }
  /* chocs : ventre, bassin, tête, mains, genoux contre le décor. Debout, le bassin bute sur les meubles (il ne grimpe pas dessus) */
  if(debout){const o={x:P[0].x,z:P[0].z};sortirDesMurs(o,R_BASSIN+.08,bg.murs);P[0].x=o.x;P[0].z=o.z;}
  particulesAuDecor(P);
  let T2=repereTronc(a),c=horsDecor(T2.C,BG.R_T);if(lg(c.d)>0)pousser(P,TRONC,c.d);
  const hors=(k,centre,m)=>{const p=P[k],d_=sb(pos(p),centre),l=lg(d_);if(l<m&&l>1e-5){const s=(m-l)/l;p.x+=d_[0]*s;p.y+=d_[1]*s;p.z+=d_[2]*s;}};
  hors(4,T2.C,BG.R_T+BG.R_H-.08);  /* la tête ne rentre pas dans le ventre */
  for(const k of [5,6,7,8]){hors(k,T2.C,BG.R_T+P[k].r);hors(k,pos(P[0]),R_BASSIN+P[k].r);hors(k,pos(P[4]),BG.R_H+P[k].r*.7);}
  for(const k of [11,12])hors(k,T2.C,BG.R_T+.08);
  /* contre les autres bonshommes : on ne pousse que soi (le bassin est libre : une bousculade fait faire des pas) */
  for(const [k,b] of bg.j.entries()){
    if(!b||k===i)continue;const Tb=bg.T[k];if(Math.abs(Tb.C[0]-T2.C[0])>2.5||Math.abs(Tb.C[2]-T2.C[2])>2.5)continue;
    for(const [mien,rm,qui] of [[T2.C,BG.R_T,TRONC],[pos(P[4]),BG.R_H,[4]],[pos(P[0]),R_BASSIN,[0]]])
      for(const [sien,rs] of [[Tb.C,BG.R_T],[pos(b.P[4]),BG.R_H],[pos(b.P[0]),R_BASSIN]]){
        const d_=sb(mien,sien),l=lg(d_),m=rm+rs;
        if(l<m&&l>1e-5)pousser(P,qui,fx(d_,(m-l)/l*(locale(k)?.5:1)));
      }
  }
  /* ce qu'on tient : un lien physique entre la main et l'objet */
  const tenu=a.tenu>=0?objet(a.tenu):null;
  if(tenu&&tenu.own===i){const q=tenu.P[tenu.type==='chaise'?4:1];
    if(tenu.type==='chaise'&&debout){  /* la chaise brandie : des ressorts la tiennent soulevée sur le côté, elle ballotte */
      const armee2=a.charge?Math.min(1,a.charge.t/.9):0;
      const O=ad(ad(ad(T2.C,fx(T2.r,.7)),fx(T2.f,.5-.6*armee2)),fx(T2.u,-.15+.4*armee2));
      tenu.P.forEach((p,n)=>{const L=CHAISE[n];ressort(p,ad(ad(ad(O,fx(T2.r,L[0])),fx(T2.u,L[1])),fx(T2.f,L[2])),(2e-3*Math.pow(10,a.alcool*1.5))/(h*h));});
    }
    contrainte(P[8],q,tenu.type==='chaise'?.16:.08,(tenu.type==='chaise'?2e-6:1e-6)/(h*h));}
  vitesses(P,h);
  if(a.mode==='releve')a.releve+=h;
}
function apresPhysique(i,a,dt){
  if(a.mode==='releve'&&a.releve>=MARCHE.getupTime){
    const T=repereTronc(a);
    if(Math.acos(borne(T.u[1],-1,1))<MARCHE.fallTilt*.5*RAD&&a.P[0].y>HJ*.8){a.mode='debout';a.stun=.4;a.vDes=[0,0];a.pieds.forEach(f=>{f.p=pos(a.P[f.k]);f.swing=null;});}
    else if(a.releve>MARCHE.getupTime*1.6){tomber(a,[0,0,0]);a.ko=.6;}
  }
  if(a.mode!=='debout')return;
  const T=repereTronc(a),S=souplesse(a);
  /* perte d'équilibre : le tronc bascule trop, ou le bassin s'affaisse (les pieds n'ont pas pu rattraper) */
  if(a.coup||a.charge)a.grace=.35;else a.grace=Math.max(0,(a.grace||0)-dt);  /* on ne se fait pas tomber soi-même en frappant */
  const tilt=Math.acos(borne(T.u[1],-1,1))/RAD,bas=a.P[0].y<HJ*.55;
  /* les pieds n'arrivent plus à rattraper le centre de masse : on part */
  {const H=a.P[0],Tc=Math.sqrt(Math.max(.3,H.y)/G),cp=[H.x+H.vx*Tc,H.z+H.vz*Tc],[p0,p1]=[9,10].map(k=>pos(a.P[k]));
    a.cpT=distSegment(cp,p0,p1)>MARCHE.chuteCP+Math.hypot(a.vDes[0],a.vDes[1])*.5+(a.gait?.4:0)?(a.cpT||0)+dt:0;  /* en marche, le point de capture est normalement devant */
    if(!(a.grace>0)&&a.cpT>.3){crier(a.x,-a.z,'WOUAH');tomber(a,[0,0,0]);return;}}
  a.basT=bas?(a.basT||0)+dt:0;
  if(!(a.grace>0)&&(tilt>MARCHE.fallTilt-14*a.alcool||a.basT>.4||a.P[0].y<HJ*.42)){crier(a.x,-a.z,'OUPS');tomber(a,[0,0,0]);return;}
  /* collision violente avec un autre : c'est moi qui décide si je tombe */
  const C=T.C;
  for(const [k,b] of bg.j.entries()){
    if(!b||k===i)continue;const Tb=repereTronc(b),d=sb(C,Tb.C),l=lg(d);
    if(l>BG.R_T*2+.12)continue;
    const vb=locale(k)?[b.P[0].vx||0,0,b.P[0].vz||0]:b.vT||[0,0,0],n=fx(d,-1/(l||1)),fr=ps(vb,n);  /* vitesse de l'autre vers moi */
    if(fr>S.seuil*.85&&!(a.cogneDe===k&&t-a.cogneT<1)){a.cogneDe=k;a.cogneT=t;tomber(a,fx(vb,.7));evenement({e:'ko',q:i,par:k});}
  }
  /* la main du coup de poing : elle cogne ce qu'elle rencontre */
  if(a.coup&&!a.coup.touche&&a.coup.t<.3){
    const m=a.P[a.coup.c>0?8:6],vm=[m.vx,m.vy,m.vz],F=Math.min(lg(vm),10*a.coup.p)*bg.R.force*1.35;  /* plafonné : pas de pics numériques */
    for(const [k,b] of bg.j.entries()){
      if(!b||k===i||b.mode==='ko')continue;const Tb=repereTronc(b);
      for(const [z,c,r] of [['t',pos(b.P[4]),BG.R_H],['c',Tb.C,BG.R_T],['b',pos(b.P[0]),R_BASSIN]]){
        if(lg(sb(pos(m),c))<r+m.r+.04&&F>2){
          a.coup.touche=true;const kz=z==='t'?1.25:z==='b'?.8:1,imp=fx(norm(ad(ad(vm,fx(T.f,lg(vm)*.6)),[0,.15*lg(vm),0])),F*kz);
          evenement({e:'coup',q:k,de:i,z,i:imp.map(r2),f:r2(F*kz)});
          bip(120-a.coup.p*20,.12+a.coup.p*.05,'square',.2,.5);break;
        }
      }
      if(a.coup.touche)break;
    }
    if(!a.coup.touche)for(const o of bg.o){if(o.tenu>=0)continue;  /* on peut aussi cogner les objets */
      if(o.P.some(p=>lg(sb(pos(p),pos(m)))<p.r+m.r+.05)){a.coup.touche=true;evenement({e:'pousse',o:o.id,i:fx(vm,.5*a.coup.p).map(r2)});break;}}
  }
}
function tomber(a,v){
  if(a.mode==='ko')return;
  a.mode='ko';a.ko=BG.KO+a.alcool*2.5;
  const P=a.P;
  for(const k of [9,10]){P[k].w=P[k].w0;}
  for(const p of P){p.vx+=v[0];p.vy+=v[1];p.vz+=v[2];}
  if(a.tenu>=0)lacher(a,null);
  a.coup=null;a.charge=null;a.boit=0;a.vx=a.vz=0;a.entree=[0,0];a.vDes=[0,0];a.gait=null;a.lunge=0;
  a.pieds.forEach(f=>f.swing=null);
  bip(180,.35,'triangle',.2,.4);
}
function hoquet(a){crier(a.P[4].x,-a.P[4].z,'HIPS !');a.P[4].vy+=2.2;a.P[0].vy+=.6;a.P[1].vy+=1;a.P[2].vy+=1;bip(700,.08,'square',.06,1.6);}
const objet=id=>bg.o[id];

/* les objets : chacun simule ceux qu'il possède */
function physiqueObjets(h){
  for(const o of bg.o){
    if(o.own===null||!locale(o.own))continue;
    const c0=o.P[0];
    if(o.dort){  /* une chaise immobile dort, jusqu'à ce qu'on s'en approche */
      if(o.tenu<0&&!bg.j.some(b=>b&&Math.abs(b.P[0].x-c0.x)<1.6&&Math.abs(b.P[0].z-c0.z)<1.6)&&!bg.o.some(q=>q!==o&&!q.dort&&Math.abs(q.P[0].x-c0.x)<1.4&&Math.abs(q.P[0].z-c0.z)<1.4))continue;
      o.dort=false;o.repos=0;
    }
    integrer(o.P,h,.25);
    for(let it=0;it<2;it++)for(const [x,y,L] of o.C)contrainte(o.P[x],o.P[y],L,0);
    particulesAuDecor(o.P);
    /* contre les bonshommes : si je simule aussi le bonhomme, on se pousse l'un l'autre */
    for(const [k,b] of bg.j.entries()){
      if(!b||o.tenu===k&&o.type==='chaise')continue;const H0=b.P[0];if(Math.abs(H0.x-c0.x)>2.2||Math.abs(H0.z-c0.z)>2.2)continue;
      const Tb=bg.T[k]||repereTronc(b),mien=locale(k);
      for(const p of o.P)for(const [c,r,qui] of [[Tb.C,BG.R_T,TRONC],[pos(b.P[4]),BG.R_H,[4]],[pos(b.P[0]),R_BASSIN,[0]],[pos(b.P[9]),.14,[9]],[pos(b.P[10]),.14,[10]]]){
        const d=sb(pos(p),c),l=lg(d),m=r+p.r;
        if(l<m&&l>1e-5){const s=(m-l)/l;p.x+=d[0]*s*(mien?.6:1);p.y+=d[1]*s*(mien?.6:1);p.z+=d[2]*s*(mien?.6:1);
          if(mien)pousser(b.P,qui,fx(d,-s*.4));}
      }
    }
    /* entre objets */
    for(const q of bg.o){if(q===o||q.id<o.id&&locale(q.own)&&!q.dort)continue;if(Math.abs(q.P[0].x-c0.x)>1.6||Math.abs(q.P[0].z-c0.z)>1.6)continue;
      for(const p of o.P)for(const r of q.P){const d=sb(pos(p),pos(r)),l=lg(d),m=p.r+r.r;
        if(l<m&&l>1e-5){const s=(m-l)/l*(locale(q.own)?.5:1);p.x+=d[0]*s;p.y+=d[1]*s;p.z+=d[2]*s;if(locale(q.own)){r.x-=d[0]*s;r.y-=d[1]*s;r.z-=d[2]*s;}}}
    }
    vitesses(o.P,h);
  }
}
/* une chaise ou une quille lancée qui percute quelqu'un : son propriétaire juge */
function surveillerObjet(o,dt){
  const v=o.P.reduce((s,p)=>s+Math.hypot(p.vx,p.vy,p.vz),0)/o.P.length;
  o.repos=v<.05?o.repos+dt:0;if(o.repos>.8&&o.tenu<0)o.dort=true;
  if(v<3.2||o.tenu>=0||o.lanceT===undefined||t-o.lanceT>2.5)return;
  for(const [k,b] of bg.j.entries()){
    if(!b||b.mode==='ko'||k===o.lanceur&&t-o.lanceT<.4)continue;
    const Tb=repereTronc(b);
    for(const [z,c,r] of [['t',pos(b.P[4]),BG.R_H],['c',Tb.C,BG.R_T],['b',pos(b.P[0]),R_BASSIN]]){
      if(o.P.some(p=>lg(sb(pos(p),c))<r+p.r+.05)){
        const cle=o.id+'-'+k;if(bg.chocs[cle]&&t-bg.chocs[cle]<.6)continue;bg.chocs[cle]=t;
        const vm=fx(o.P.reduce((s,p)=>ad(s,[p.vx,p.vy,p.vz]),[0,0,0]),1/o.P.length),F=lg(vm)*(o.type==='chaise'?1.6:1.1)*bg.R.force;
        evenement({e:'coup',q:k,de:o.lanceur??-1,z,i:fx(norm(vm),F).map(r2),f:r2(F),obj:1});
        for(const p of o.P){p.vx*=-.3;p.vz*=-.3;}
        return;
      }
    }
  }
}
/* un bonhomme d'un autre joueur : ses particules glissent vers ce qu'il a envoyé */
function suivreDistant(a,dt){
  const c=a.cible;if(!c)return;
  const k=1-Math.exp(-18*dt),T0=repereTronc(a).C;
  for(let n=0;n<a.P.length;n++){const p=a.P[n],q=c.P;if(!q)break;
    const x=q[n*3],y=q[n*3+1],z=q[n*3+2];
    if(Math.hypot(x-p.x,y-p.y,z-p.z)>3){p.x=x;p.y=y;p.z=z;}
    p.x+=(x-p.x)*k;p.y+=(y-p.y)*k;p.z+=(z-p.z)*k;}
  const T1=repereTronc(a).C;a.vT=dt>0?fx(sb(T1,T0),1/dt):[0,0,0];
  a.x=c.x;a.z=c.z;a.cap=c.c;a.mode=c.m;a.alcool=c.a;a.energie=c.e;a.boit=c.b;if(c.v!==undefined)a.pv=c.v;
  if(c.s>a.score)a.score=c.s;
}

/* ---------- les gestes ---------- */
/* clic enfoncé : on arme ; plus on attend, plus ça part fort */
function commencerCharge(i,a,but){
  if(!a||a.mode!=='debout'||a.recharge>0||a.boit>0||a.charge)return;
  a.charge={t:0,c:a.tenu>=0?1:-(a.dernierPoing||1),but};
  if(i===moiBG())a.capVise=bg.lacet;else if(!(a.vise>0))a.capVise=a.cap;
}
function lacherCharge(i,a){
  if(!a||!a.charge)return;const ch=a.charge;a.charge=null;
  if(a.mode!=='debout')return;
  const p=1+1.9*Math.min(1,ch.t/.9);
  const tenu=a.tenu>=0?objet(a.tenu):null;
  if(tenu){lancerObjet(i,a,tenu,p);return;}
  frapper(i,a,p,ch.c);
}
function frapper(i,a,p,c){
  if(!a||a.mode!=='debout'||a.boit>0)return;
  p=p||1;c=c||(a.dernierPoing=-(a.dernierPoing||1));a.dernierPoing=c;
  /* la main part vraiment : une vitesse de départ, puis un ressort raide la tire vers l'avant */
  a.coup={c,t:0,touche:false,p};a.recharge=.3+a.alcool*.3;
  if(i===moiBG()){a.capVise=viseeAssistee(i,a,bg.lacet);a.vise=.25;}else if(!(a.vise>0))a.capVise=a.cap;
  const T=repereTronc(a),m=a.P[c>0?8:6],v=fx(ad(T.f,[0,.1,0]),3*p*(1-a.alcool*.35));
  m.vx+=v[0]+a.vx;m.vy+=v[1];m.vz+=v[2]+a.vz;
  const ep=a.P[c>0?2:1];ep.vx+=T.f[0]*2*p;ep.vz+=T.f[2]*2*p;  /* l'épaule suit : le tronc vrille */
  if(p>2.2)crier(m.x,-m.z,'HAAA !');
  bip(300-p*40,.08+p*.04,'triangle',.08,.5);
}
function prendre(i,a){
  if(!a||a.mode!=='debout'||a.boit>0)return;
  if(a.tenu>=0){lacher(a,[a.vx,0,a.vz]);return;}
  const T=repereTronc(a),devant=ad(T.C,fx(T.f,.75));
  let best=null,bd=1.7;
  for(const o of bg.o){if(o.tenu>=0)continue;
    const p=o.P[o.type==='chaise'?4:1],d=Math.hypot(p.x-devant[0],(p.y-devant[1])*.5,p.z-devant[2]);if(d<bd){bd=d;best=o;}}
  if(!best){bip(160,.08,'triangle',.05,.8);return;}
  evenement({e:'prend',o:best.id,q:i});
  if(best.type==='quille'&&!best.vide){a.boit=1.4;a.toc=0;}
}
function lacher(a,v){
  const o=objet(a.tenu);a.tenu=-1;if(!o)return;
  o.tenu=-1;
  if(v)for(const p of o.P){p.vx=v[0];p.vy=v[1];p.vz=v[2];}
  const i=bg.j.indexOf(a);evenement({e:'lache',o:o.id,q:i});
}
function lancerObjet(i,a,o,p){
  const T=repereTronc(a);p=p||1;
  let f=T.f;if(i===moiBG()){const d=devantDe(bg.lacet);f=[d[0],0,d[1]];a.capVise=bg.lacet;a.vise=.3;}
  const force=(o.type==='chaise'?6.5:9)*(.6+.55*p)*(1-a.alcool*.3),v=ad(ad(fx(f,force),[0,3.2,0]),[a.vx,0,a.vz]);
  a.tenu=-1;o.tenu=-1;o.lanceur=i;o.lanceT=t;
  for(const p of o.P){p.vx=v[0];p.vy=v[1];p.vz=v[2];}
  const m=a.P[8];m.vx+=f[0]*4;m.vz+=f[2]*4;a.recharge=.5;
  evenement({e:'lache',o:o.id,q:i,lance:1});
  bip(220,.2,'sawtooth',.1,.6);
}
function finirDeBoire(i,a){
  const o=objet(a.tenu);if(!o||o.type!=='quille'||o.vide)return;
  evenement({e:'boit',o:o.id,q:i});
}

/* ---------- événements (appliqués chez tout le monde) ---------- */
function evBagarre(de,m,hote){
  if(m.e==='prend'){
    const o=objet(m.o),a=bg.j[m.q];if(!o||!a)return;
    for(const b of bg.j)if(b&&b.tenu===o.id)b.tenu=-1;  /* on l'arrache des mains d'un autre */
    o.own=m.q;o.tenu=m.q;a.tenu=o.id;o.dort=false;
    if(o.type==='quille')bip(500,.1,'triangle',.08,1.2);
  }else if(m.e==='lache'){
    const o=objet(m.o),a=bg.j[m.q];if(!o)return;o.tenu=-1;o.dort=false;o.lanceur=m.q;o.lanceT=t;if(a&&a.tenu===o.id)a.tenu=-1;
    if(m.lance)crier(o.P[0].x,-o.P[0].z,o.type==='chaise'?'HOP !':'TCHAC !');
  }else if(m.e==='boit'){
    const o=objet(m.o),a=bg.j[m.q];if(!o)return;o.vide=t||1e-3;
    if(a){crier(a.P[4].x,-a.P[4].z,'GLOU GLOU');
      if(locale(m.q)){a.energie=Math.min(100,a.energie+38);a.pv=Math.min(MARCHE.hpMax,a.pv+12);a.alcool=Math.min(1,a.alcool+.17*bg.R.degre);}}
    bip(240,.4,'sine',.1,.6);
  }else if(m.e==='remplie'){
    const o=objet(m.o);if(!o||o.tenu>=0)return;placerQuille(o,hasard(m.g),m.g%3);for(const p of o.P)delete p.cx;
  }else if(m.e==='pousse'){
    const o=objet(m.o);if(!o||!locale(o.own))return;o.dort=false;for(const p of o.P){p.vx+=m.i[0];p.vy+=m.i[1]+1;p.vz+=m.i[2];}
  }else if(m.e==='coup'){
    const a=bg.j[m.q];if(!a)return;
    const P=a.P,coeur=m.z==='t'?P[4]:null;
    crier(coeur?coeur.x:a.x,-(coeur?coeur.z:a.z),['PAF !','BAM !','POW !','BONK !'][Math.floor(Math.random()*4)]);
    if(!locale(m.q))return;
    /* c'est la victime qui encaisse : l'impulsion part dans la zone touchée */
    const S=souplesse(a),imp=m.i;
    /* les impulsions deviennent des vitesses : la tête part fort, le tronc encaisse, le bassin recule (et les pieds rattrapent… ou pas) */
    if(m.z==='t'){P[4].vx+=imp[0]*.55;P[4].vy+=imp[1]*.55;P[4].vz+=imp[2]*.55;}
    const kb=m.z==='b'?.35:.18;P[0].vx+=imp[0]*kb;P[0].vy+=imp[1]*.1;P[0].vz+=imp[2]*kb;
    for(const k of TRONC){P[k].vx+=imp[0]*.25;P[k].vy+=imp[1]*.12;P[k].vz+=imp[2]*.25;}
    a.pv=Math.max(0,a.pv-m.f*MARCHE.degats*(m.z==='t'?1.2:1));a.stun=Math.max(a.stun,MARCHE.stun);
    if(a.mode==='debout'&&(m.f>(m.z==='t'?S.seuil*.92:S.seuil)||a.pv<=0)){tomber(a,fx(imp,.12));if(a.pv<=0)a.ko=Math.max(a.ko,4.5);evenement({e:'ko',q:m.q,par:m.de});}
  }else if(m.e==='ko'){
    const a=bg.j[m.q],b=bg.j[m.par];
    if(a)crier(a.P[4].x,-a.P[4].z,'K.O. !');
    if(b&&m.par!==m.q){b.score++;majHudBagarre();}
    if(m.q===moiBG())bip(90,.5,'square',.2,.5);
  }
}

/* ---------- les bots : ils boivent quand ils ont soif, cognent le plus proche, lancent des chaises ---------- */
function iaBagarre(i,a,dt){
  const ia=a.ia||(a.ia={re:0,but:null,fige:0,coup:.5+Math.random()});ia.re-=dt;ia.coup-=dt;
  const T=repereTronc(a),proche=(liste,f)=>{let b=null,bd=1e9;for(const x of liste){const d=f(x);if(d<bd){bd=d;b=x;}}return [b,bd];};
  const tenu=a.tenu>=0?objet(a.tenu):null;
  const [cible,dc]=proche(bg.j.filter((b,k)=>b&&k!==i&&b.mode!=='ko'),b=>Math.hypot(b.x-a.x,b.z-a.z));
  let but=null;
  if(tenu&&tenu.type==='chaise'){
    if(cible){but=[cible.x,cible.z];if(dc<5.5&&ia.coup<=0){a.capVise=Math.atan2(cible.x-a.x,cible.z-a.z);a.vise=.3;a.cap=a.capVise;commencerCharge(i,a,.2+Math.random()*.6);ia.coup=1.4;}}
  }else if(tenu&&tenu.type==='quille'&&tenu.vide){
    if(cible&&dc<6&&ia.coup<=0){a.cap=Math.atan2(cible.x-a.x,cible.z-a.z);commencerCharge(i,a,.1+Math.random()*.4);ia.coup=1.2;}else if(!cible)lacher(a,null);
  }else if(!tenu){
    const soif=a.energie<48&&a.alcool<.8;
    const [q,dq]=proche(bg.o.filter(o=>o.type==='quille'&&!o.vide&&o.tenu<0),o=>Math.hypot(o.P[0].x-a.x,o.P[0].z-a.z));
    const [ch,dch]=proche(bg.o.filter(o=>o.type==='chaise'&&o.tenu<0),o=>Math.hypot(o.P[0].x-a.x,o.P[0].z-a.z));
    if(soif&&q){but=[q.P[0].x,q.P[0].z];if(dq<1.25){a.cap=Math.atan2(q.P[0].x-a.x,q.P[0].z-a.z);prendre(i,a);}}
    else if(ch&&dch<3.5&&(ia.envie??(ia.envie=Math.random()<.35))){but=[ch.P[0].x,ch.P[0].z];if(dch<1.2){a.cap=Math.atan2(ch.P[0].x-a.x,ch.P[0].z-a.z);prendre(i,a);ia.envie=null;}}
    else if(cible){but=[cible.x,cible.z];
      if(dc<1.75&&ia.coup<=0&&!a.charge){a.capVise=Math.atan2(cible.x-a.x,cible.z-a.z);a.vise=.2;
        if(Math.random()<.4)commencerCharge(i,a,.25+Math.random()*.7);else frapper(i,a,1);ia.coup=.5+Math.random()*.7;}}
  }
  if(!but)return {d:[0,0]};
  let dx=but[0]-a.x,dz=but[1]-a.z;const l=Math.hypot(dx,dz);
  if(l<1.2&&!(tenu&&tenu.type==='chaise'))return {d:[0,0]};
  /* bloqué contre un meuble ? on contourne un moment */
  if(Math.hypot(a.vx,a.vz)<.4&&l>1.5)ia.fige+=dt;else ia.fige=Math.max(0,ia.fige-dt);
  if(ia.fige>.6){ia.contourne=1.2;ia.fige=0;ia.sens=Math.random()<.5?-1:1;}
  if(ia.contourne>0){ia.contourne-=dt;[dx,dz]=[dx*.3-dz*ia.sens,dz*.3+dx*ia.sens];}
  const n=Math.hypot(dx,dz)||1;return {d:[dx/n,dz/n]};
}

/* ---------- réseau : chacun envoie son bonhomme et les objets qu'il possède ---------- */
function paquetBagarre(i){
  const a=bg.j[i];if(!a)return null;
  const P=[];for(const p of a.P)P.push(r2(p.x),r2(p.y),r2(p.z));
  const O=[];
  for(const o of bg.o)if(o.own===i&&(o.repos<1.5||o.tenu>=0)){const q=[o.id,o.tenu,o.vide?1:0];for(const p of o.P)q.push(r2(p.x),r2(p.y),r2(p.z));O.push(q);}
  return {x:r2(a.x),z:r2(a.z),c:r2(a.cap),m:a.mode,a:r2(a.alcool),e:Math.round(a.energie),v:Math.round(a.pv),b:r2(a.boit),s:a.score,t:a.tenu,P,O};
}
function appliquerPaquetBagarre(i,p){
  const a=bg.j[i];if(!a||!p)return;
  if(!locale(i)){a.cible=p;a.tenu=p.t;}
  for(const q of p.O||[]){
    const o=bg.o[q[0]];if(!o||o.own!==i||locale(i))continue;  /* seul le propriétaire fait foi */
    o.tenu=q[1];
    if(q[2]&&!o.vide)o.vide=t||1e-3;else if(!q[2])o.vide=false;
    for(let n=0;n<o.P.length;n++){const r=o.P[n];r.cx=q[3+n*3];r.cy=q[4+n*3];r.cz=q[5+n*3];r.recu=t;}
  }
}
/* les objets d'un autre glissent vers leur position reçue */
function suivreObjets(dt){
  const k=1-Math.exp(-20*dt);
  for(const o of bg.o){if(o.own===null||locale(o.own))continue;
    for(const p of o.P){if(p.cx===undefined)continue;
      if(Math.hypot(p.cx-p.x,p.cy-p.y,p.cz-p.z)>3){p.x=p.cx;p.y=p.cy;p.z=p.cz;}
      const ox=p.x,oy=p.y,oz=p.z;p.x+=(p.cx-p.x)*k;p.y+=(p.cy-p.y)*k;p.z+=(p.cz-p.z)*k;
      if(dt>0){p.vx=(p.x-ox)/dt;p.vy=(p.y-oy)/dt;p.vz=(p.z-oz)/dt;}}}
}

JEUX.bagarre={
  nom:'Bagarre',role:null,
  resume:'Des bonshommes à tête de boule de bowling dans un bar de papier. Bois des quilles pour garder de l’énergie, mais plus tu bois, plus ton corps devient mou. Mets les autres K.O. à coups de poing et de chaises.',
  aide:{tous:'Flèches : marcher ; souris : regarder ; clic : coup de poing ou lancer — garde le clic enfoncé pour armer, plus tu attends, plus ça part fort ; clic droit : attraper une chaise ou une quille (une quille pleine se boit toute seule).'},
  lumiere:{c:[0,0,0],o:[-14,14,-14,14,2,80]},
  sol:(x,z)=>0,
  decor:decorBagarre,lots:lotsBagarre,demarrer:demarrerBagarre,
  simuler(dt){simulerBagarre(dt);suivreObjets(dt);},
  ev:evBagarre,
  clic(b){const i=moiBG(),a=bg.j[i];if(etat!=='jeu'||!a)return;if(b===0)commencerCharge(i,a);else if(b===2)prendre(i,a);},
  relache(b){const i=moiBG(),a=bg.j[i];if(b===0&&a)lacherCharge(i,a);},
  souris(dx,dy){bg.lacet-=dx*.0026;bg.tangage=borne(bg.tangage+dy*.002,-.1,1.1);},
  touche(code){},
  camera(v,asp){
    const a=bg.j[moiBG()];
    if(!a){const g=horloge*.12;return {oeil:[Math.sin(g)*12,10,Math.cos(g)*12],cible:[0,0,0],fov:55*RAD};}
    const T=repereTronc(a),f=devantDe(bg.lacet),c=Math.cos(bg.tangage),s=Math.sin(bg.tangage),loin=7.2;
    const centre=[a.P[0].x,Math.max(1.3,T.C[1]+.6),a.P[0].z];
    bg.cam=bg.cam?bg.cam.map((x,k)=>x+(centre[k]-x)*.12):centre;
    const o=bg.cam;
    return {oeil:[o[0]-f[0]*loin*c,o[1]+.4+loin*s,o[2]-f[1]*loin*c],cible:[o[0]+f[0]*2,o[1]-.1,o[2]+f[1]*2],
      fov:borne(2*Math.atan(Math.tan(30*RAD)/Math.max(asp,1)),50*RAD,80*RAD)};
  },
  paquet:()=>paquetBagarre(moiBG()),
  recuPos(i,p){bg.recus[i]=p;appliquerPaquetBagarre(i,p);},
  etatHote(){return {p:bg.j.map((a,i)=>!a?0:locale(i)?paquetBagarre(i):bg.recus[i]||null)};},
  recuEtat(j){if(j&&j.p)j.p.forEach((p,i)=>{if(p&&i!==moiBG())appliquerPaquetBagarre(i,p);});},
  scenographie:scenoBagarre,
  etiquettes(){return bg.j.map((a,i)=>a&&i!==moiBG()?{p:[a.P[4].x,a.P[4].y+.75,a.P[4].z],nom:nomJoueur(i)+(a.score?' · '+a.score:''),hors:a.mode==='ko'}:null).filter(Boolean);},
  majHud(){majHudBagarre();},
  surimpression(){
    const s=$('astuce-bg');if(s)s.hidden=document.pointerLockElement===cv;
    const a=bg.j[moiBG()];if(!a)return;
    const e=$('jauge-e'),l=$('jauge-a');
    if(e){e.style.width=a.energie+'%';e.parentNode.classList.toggle('alerte',a.energie<25);}
    if(l)l.style.width=Math.round(a.alcool*100)+'%';
    const v=$('jauge-v');if(v){v.style.width=Math.round(a.pv)+'%';v.parentNode.classList.toggle('alerte',a.pv<30);}
    const sc=$('score-bg');if(sc&&sc.textContent!=='K.O. '+a.score)sc.textContent='K.O. '+a.score;
  },
  fin(g){
    if(!g.q||!g.q.length)return {titre:['Personne','ne gagne'],msg:'Pas un seul K.O. : tout le monde s’est contenté de boire.',n:0,unite:'K.O.'};
    const n=bg.j[g.q[0]]?bg.j[g.q[0]].score:0;
    return {titre:g.q.length>1?['Ex æquo','!']:[nomJoueur(g.q[0]),'gagne'],
      msg:g.q.map(nomJoueur).join(' et ')+(g.q.length>1?' ont':' a')+' mis '+n+' adversaire'+(n>1?'s':'')+' au tapis.',n,unite:'K.O.'};
  }
};
function majHudBagarre(){
  const h=$('hud');if(jeu!=='bagarre')return;
  const html='<span class="etiq">Santé</span><span class="jauge"><i id="jauge-v"></i></span>'
    +'<span class="etiq">Énergie</span><span class="jauge"><i id="jauge-e"></i></span>'
    +'<span class="etiq noir">Alcool</span><span class="jauge ivre"><i id="jauge-a"></i></span>'
    +'<span class="chrono"></span><span class="etiq blanc" id="score-bg">K.O. 0</span>'
    +'<span class="etiq noir" id="astuce-bg">Clique pour prendre la souris</span>';
  if(h._html!==html){h.innerHTML=html;h._html=html;}
}

/* ==========================================================================
   DESSIN
   ========================================================================== */
const COULEURS_BG=[[.88,.03,.03],[.06,.06,.07],[.12,.22,.7],[.9,.5,.06],[.1,.5,.2],[.55,.1,.55],[.9,.85,.75],[.4,.25,.15],[.95,.3,.5]];
function scenoBagarre(L,dt){
  for(const [i,a] of bg.j.entries())if(a)dessinerBonhomme_(L,i,a,dt);
  for(const o of bg.o)dessinerObjet(L,o);
}
function boiteBg(L,m,col){ajouter(L.bgCube,m,col,0);ajouter(L.bgCubeC,m,C_NOIR,7,.01);}
function dessinerBonhomme_(L,i,a,dt){
  const P=a.P,T=repereTronc(a),col=COULEURS_BG[i%COULEURS_BG.length],blanc=[.965,.958,.945];
  /* le ventre : une boule de bowling */
  const mT=repere(T.C,T.r,T.u,T.f,[BG.R_T,BG.R_T,BG.R_T]);
  ajouter(L.bgBoule,mT,col,3);ajouter(L.bgBouleC,mT,C_NOIR,7,.012);
  /* la tête : une boule un peu plus grosse, orientée par le cou */
  const Hd=pos(P[4]),hu=norm(sb(Hd,T.C));let hr=norm(sb(T.r,fx(hu,ps(T.r,hu))));const hf=pv(hu,hr);
  const mH=repere(Hd,hr,hu,hf,[BG.R_H,BG.R_H,BG.R_H]);
  ajouter(L.bgBoule,mH,col,3);ajouter(L.bgBouleC,mH,C_NOIR,7,.012);
  const surTete=(x,y,z)=>ad(ad(ad(Hd,fx(hr,x)),fx(hu,y)),fx(hf,z));
  /* les trois trous des doigts, sur le crâne */
  for(const [x,y,z] of [[-.13,.38,.22],[.13,.38,.22],[0,.44,-.02]]){const p=surTete(x,y,z);ajouter(L.bgTrous,M.trs(p[0],p[1],p[2],.065,.065,.065),C_NOIR,4);}
  /* les yeux : ronds, qui louchent quand on a bu, en croix au tapis */
  const louche=a.alcool*.5;
  for(const c of [-1,1]){
    const o=surTete(c*.17,.05,.43),r=.11;
    ajouter(L.yeux,M.trs(o[0],o[1],o[2],r,r*(1-.35*Math.min(1,a.alcool*1.3)),r),[1,1,1],5);
    if(a.mode==='ko')ajouter(L.croix,repere(ad(o,fx(hf,.08)),hr,hu,hf,[.13,.03,.02]),C_NOIR,4),ajouter(L.croix,repere(ad(o,fx(hf,.08)),hu,fx(hr,-1),hf,[.13,.03,.02]),C_NOIR,4);
    else{const g=norm(ad(ad(hf,fx(hr,-c*louche+Math.sin(horloge*3+i)*a.alcool*.3)),fx(hu,Math.cos(horloge*2.3+i)*a.alcool*.25)));
      const p=ad(o,fx(g,r*.75));ajouter(L.yeux,M.trs(p[0],p[1],p[2],r*.45,r*.45,r*.45),C_NOIR,5);}
  }
  if(a.alcool>.3)for(const c of [-1,1]){const p=surTete(c*.3,-.12,.36);ajouter(L.bgTrous,M.trs(p[0],p[1],p[2],.09,.05,.04),[.95,.4,.45],4);}  /* les joues roses */
  /* au tapis : des étoiles qui tournent */
  if(a.mode==='ko')for(let k=0;k<4;k++){const g=horloge*4+k*Math.PI/2,p=ad(Hd,[Math.cos(g)*.55,.55+Math.sin(g*2)*.05,Math.sin(g)*.55]);ajouter(L.bgTrous,M.trs(p[0],p[1],p[2],.06,.06,.06),[.98,.85,.1],4);}
  /* les hanches : une troisième boule de bowling */
  const mB=repere(pos(P[0]),T.r,T.u,T.f,[R_BASSIN,R_BASSIN,R_BASSIN]);
  ajouter(L.bgBoule,mB,col,3);ajouter(L.bgBouleC,mB,C_NOIR,7,.012);
  /* les grands bras : épaule, coude, main */
  for(const [e,c_,m] of [[1,5,6],[2,7,8]]){
    ajouter(L.bgBras,segment(pos(P[e]),pos(P[c_]),.065),blanc,0);
    ajouter(L.bgBras,segment(pos(P[c_]),pos(P[m]),.06),blanc,0);
    dessinerMain(L,a,P,m,c_,T,m===8?1:-1);
  }
  /* jambes en deux segments (cuisse, tibia) et pieds énormes */
  for(const [k,g,c] of [[9,11,-1],[10,12,1]]){
    const pd=pos(P[k]),gn=pos(P[g]),hanche=ad(pos(P[0]),fx(T.r,c*.15));
    ajouter(L.bgBras,segment(hanche,gn,.075),blanc,0);ajouter(L.bgBras,segment(gn,pd,.065),blanc,0);
    const genou=M.trs(gn[0],gn[1],gn[2],.085,.085,.085);ajouter(L.bgBoule,genou,blanc,0);
    let fw=a.mode==='ko'?norm(pv(norm(sb(gn,pd)),T.r)):[Math.sin(a.cap),0,Math.cos(a.cap)];if(!isFinite(fw[0]))fw=[0,0,1];
    const up=a.mode==='ko'?norm(sb(gn,pd)):[0,1,0];let rt=norm(pv(up,fw));fw=pv(rt,up);
    boiteBg(L,repere(ad(ad(pd,fx(fw,.14)),fx(up,-.02)),rt,up,fw,[.36,.18,.66]),blanc);
  }
}
/* une énorme main : une paume et des doigts en parallélépipèdes */
function dessinerMain(L,a,P,m,c_,T,c){
  const pm=pos(P[m]),d=norm(sb(pm,pos(P[c_])));
  let rt=norm(sb(T.u,fx(d,ps(T.u,d))));if(!isFinite(rt[0]))rt=T.u;
  const n=pv(d,rt),blanc=[.965,.958,.945];
  const poing=a.coup&&a.coup.c===c&&a.coup.t<.3||a.charge&&a.charge.c===c,serre=a.tenu>=0&&c>0?.6:poing?1:.15;
  boiteBg(L,repere(pm,n,rt,d,[.2,.46,.4]),blanc);
  for(let k=0;k<4;k++){
    const y=-.165+k*.11,base=ad(ad(pm,fx(rt,y)),fx(d,.2));
    const dir=norm(ad(fx(d,1-serre),fx(n,-serre*c)));
    boiteBg(L,repere(ad(base,fx(dir,.12)),pv(rt,dir),rt,dir,[.13,.095,.28]),blanc);
  }
  const pouce=ad(ad(pm,fx(rt,.26)),fx(d,.03)),dp=norm(ad(d,fx(rt,.8)));
  boiteBg(L,repere(ad(pouce,fx(dp,.09)),pv(rt,dp),rt,dp,[.13,.11,.24]),blanc);
}
function dessinerObjet(L,o){
  const R=repereObjet(o),blanc=[.965,.958,.945];
  if(o.type==='quille'){
    const base=repere(ad(R.o,fx(R.u,-.08)),R.r,R.u,R.f,[QS,QS,QS]),m=M.mul(base,M.tr(0,H_QUILLE/2,0));
    ajouter(L.quilles,m,o.vide?[.82,.81,.79]:[.985,.982,.975],2,o.vide?0:2);ajouter(L.contours,m,C_NOIR,7,.0095);
    return;
  }
  const S=(x,y,z,sx,sy,sz)=>boiteBg(L,M.mul(repere(R.o,R.r,R.u,R.f,[CH,CH,CH]),M.trs(x,y,z,sx,sy,sz)),blanc);
  S(0,.47,0,.56,.06,.56);  /* l'assise */
  for(const [x,z] of [[-.24,.24],[.24,.24],[-.24,-.24],[.24,-.24]])S(x,.23,z,.05,.46,.05);
  for(const x of [-.24,.24])S(x,.75,-.24,.05,.5,.05);
  S(0,.92,-.24,.56,.14,.04);S(0,.72,-.24,.56,.05,.03);
}
