'use strict';
/* ==========================================================================
   COWBOY — un cowboy (une boule de bowling rouge sur un cheval de papier)
   attrape au lasso les quilles qui fuient dans un labyrinthe de papier blanc.
   Coordonnées : monde direct (x, y, z), sans l'inversion du bowling.
   ========================================================================== */

/* ---------- outils partagés avec les tanks ---------- */
/* un lot d'instances fixes (décor), dessiné en un seul appel */
function fixeLot(g,instances,ombre){
  const l=lot(g);for(const [m,col,mat,p] of instances)ajouter(l,m,col,mat,p);
  envoyer(l,gl.STATIC_DRAW);fixes.push({l,ombre});
}
function libererDecor(liste){for(const f of liste||[]){gl.deleteBuffer(f.l.inst);gl.deleteVertexArray(f.l.vao);}}
/* une quille debout (ou inclinée par « base »), avec ses yeux ; sonnee = yeux en croix */
function dessinerQuilleJeu(L,base,col,vies,sonnee,regard,cible,dt){
  ajouter(L.quilles,base,col,2,vies);
  ajouter(L.contours,base,C_NOIR,7,.0095);
  const sombre=col===C_NOIR;
  const pm=M.pt(base,[0,.215,.05]);
  if(regard&&cible)tourner(regard,pm,cible,[base[8],0,base[10]],1-Math.exp(-12*dt));
  for(const c of [-1,1]){
    const p=[c*.037,.215,.045],r=.037,o=M.pt(base,p);
    ajouter(L.yeux,M.mul(base,M.trs(...p,r,r*1.08,r*.8)),[1,1,1],5);
    ajouter(L.cernes,M.mul(base,M.trs(...p,r*.99,r*1.07,r*.7)),sombre?[.52,.52,.52]:C_NOIR,0);
    if(sonnee)for(const a of [.785,-.785])ajouter(L.croix,M.tout(base,M.tr(p[0],p[1],p[2]+r*.86),M.rz(a),M.ech(r*1.5,r*.34,r*.2)),C_NOIR,4);
    else{const g=regard||[base[8],0,base[10]];ajouter(L.yeux,M.trs(o[0]+g[0]*r*.72,o[1]+g[1]*r*.72,o[2]+g[2]*r*.72,r*.5,r*.5,r*.5),C_NOIR,5);}
  }
}
/* repousse un disque hors des boîtes {x0,x1,z0,z1} */
function sortirDesMurs(o,r,murs){
  for(const m of murs){
    const cx=borne(o.x,m.x0,m.x1),cz=borne(o.z,m.z0,m.z1),dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);
    if(d<r){
      if(d>1e-6){o.x=cx+dx/d*r;o.z=cz+dz/d*r;}
      else{  /* centre dans la boîte : on sort par le côté le plus proche */
        const g=[o.x-m.x0,m.x1-o.x,o.z-m.z0,m.z1-o.z],k=g.indexOf(Math.min(...g));
        if(k===0)o.x=m.x0-r;else if(k===1)o.x=m.x1+r;else if(k===2)o.z=m.z0-r;else o.z=m.z1+r;
      }
    }
  }
}
const dansMur=(x,z,murs,r)=>murs.some(m=>x>m.x0-r&&x<m.x1+r&&z>m.z0-r&&z<m.z1+r);
/* direction de la caméra : f devant, d à droite (plan horizontal) */
const devantDe=lacet=>[Math.sin(lacet),Math.cos(lacet)], droiteDe=lacet=>[-Math.cos(lacet),Math.sin(lacet)];
function deplacement(lacet){  /* flèches ou ZQSD, relatives à la caméra */
  const k=n=>COMMANDES.some(c=>touches[c[n]])?1:0, av=k('haut')-k('bas'), lat=k('d')-k('g');
  const f=devantDe(lacet),d=droiteDe(lacet),x=f[0]*av+d[0]*lat,z=f[1]*av+d[1]*lat,l=Math.hypot(x,z);
  return l?[x/l,z/l]:[0,0];
}

/* ---------- le cowboy ---------- */
REGLAGES.cowboy=[
  {c:'duree',n:'Durée de la manche',min:60,max:900,pas:30,d:300,u:'temps'},
  {c:'vitC',n:'Vitesse du cheval',min:.5,max:2,pas:.1,d:1,u:'×'},
  {c:'vitQ',n:'Vitesse des quilles',min:.5,max:2,pas:.1,d:1,u:'×'},
  {c:'portee',n:'Portée du lasso',min:3,max:16,pas:1,d:8,u:' m'},
  {c:'taille',n:'Taille du labyrinthe',min:5,max:17,pas:2,d:11,u:' cases'},
  {c:'liberer',n:'Une quille libre délivre les autres',min:0,max:1,pas:1,d:1,choix:['non','oui']}
];
const CB={C:2.4,HM:1.6,EM:.16,R_CHEVAL:.32,R_Q:.16,V_LASSO:15,CORDE:.62};
let cb={N:11,murs:[],R:defauts('cowboy'),j:[],lasso:null,chaine:[],lie:null,lacet:0,tangage:.35,graine:1};
/* labyrinthe : chemin creusé au hasard, puis quelques murs ôtés pour faire des boucles */
function creuser(N,graine){
  const e=hasard(graine),vu=new Uint8Array(N*N),murH=[],murV=[];  /* murH[j][i] : mur au nord de la case (i,j) ; murV[j][i] : à l'ouest */
  for(let j=0;j<=N;j++){murH.push(new Uint8Array(N).fill(1));murV.push(new Uint8Array(N+1).fill(1));}
  const pile=[[Math.floor(N/2),Math.floor(N/2)]];vu[pile[0][1]*N+pile[0][0]]=1;
  while(pile.length){
    const [i,j]=pile[pile.length-1],v=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[i+a,j+b]).filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N&&!vu[b*N+a]);
    if(!v.length){pile.pop();continue;}
    const [a,b]=v[Math.floor(e()*v.length)];
    if(a!==i)murV[j][Math.max(a,i)]=0;else murH[Math.max(b,j)][i]=0;
    vu[b*N+a]=1;pile.push([a,b]);
  }
  for(let j=1;j<N;j++)for(let i=0;i<N;i++)if(e()<.16)murH[j][i]=0;
  for(let j=0;j<N;j++)for(let i=1;i<N;i++)if(e()<.16)murV[j][i]=0;
  return {murH,murV};
}
function construireLabyrinthe(N,graine){
  cb.N=N;const {murH,murV}=creuser(N,graine),C=CB.C,o=-N*C/2,E=CB.EM/2,murs=[];
  for(let j=0;j<=N;j++)for(let i=0;i<N;i++)if(murH[j][i])murs.push({x0:o+i*C-E,x1:o+(i+1)*C+E,z0:o+j*C-E,z1:o+j*C+E});
  for(let j=0;j<N;j++)for(let i=0;i<=N;i++)if(murV[j][i])murs.push({x0:o+i*C-E,x1:o+i*C+E,z0:o+j*C-E,z1:o+(j+1)*C+E});
  cb.murs=murs;
}
const centreCase=(i,j)=>[(i-(cb.N-1)/2)*CB.C,(j-(cb.N-1)/2)*CB.C];
function decorCowboy(){
  if(!cb.murs.length)construireLabyrinthe(cb.N,7);
  const N=cb.N,T=N*CB.C+3,papier=[.955,.952,.945];
  fixeLot(G_.cube,[[M.trs(0,-.25,0,T+8,.5,T+8),papier,0]],false);
  const murs=cb.murs.map(m=>M.trs((m.x0+m.x1)/2,CB.HM/2,(m.z0+m.z1)/2,m.x1-m.x0,CB.HM,m.z1-m.z0));
  fixeLot(G_.cube,murs.map(m=>[m,papier,0]),true);
  fixeLot(G_.cube,murs.map(m=>[m,C_NOIR,7,.008]),false);  /* l'arête noire du papier */
}
function lotsCowboy(){mob('cheval',G_.cube,true);mob('chevalC',G_.cube);mob('corde',G_.cyl,true);}

/* ---------- déroulement ---------- */
function demarrerCowboy(R){
  cb.R=R;cb.graine=ligne?ligne.graine:Math.floor(Math.random()*1e9);
  construireLabyrinthe(R.taille,cb.graine);
  libererDecor(DECORS.cowboy);fixes=[];decorCowboy();DECORS.cowboy=fixes;
  const N=cb.N,e=hasard(cb.graine+11),L=ligne?ligne.lanceur:0;
  const presents=ligne?ligne.presents:[true];
  /* chacun sa case de départ : le cowboy au centre, les quilles loin de lui */
  const loin=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(Math.abs(i-(N-1)/2)+Math.abs(j-(N-1)/2)>=N*.45)loin.push([i,j]);
  cb.j=presents.map((p,i)=>{
    if(!p)return null;
    const cow=i===L;let pos;
    if(cow)pos=centreCase(Math.floor(N/2),Math.floor(N/2));
    else{const k=Math.floor(e()*loin.length);pos=centreCase(...loin.splice(k,1)[0]||[0,0]);}
    return {cow,x:pos[0],z:pos[1],y:0,vy:0,vx:0,vz:0,cap:e()*6.28,pas:0,pris:null,cible:null,regard:[0,0,1],age:0};
  });
  const moi=cb.j[ligne?ligne.moi:0];
  cb.lacet=moi?Math.atan2(-moi.x,-moi.z):0;cb.tangage=.35;
  cb.lasso=null;cb.chaine=[];cb.lie=null;cb.tour=0;
  majHudCowboy(true);
}
const moiCB=()=>ligne?ligne.moi:0;
const estCowboy=i=>cb.j[i]&&cb.j[i].cow;
function libres(){return cb.j.map((o,i)=>o&&!o.cow&&!o.pris?i:-1).filter(i=>i>=0);}
function simulerCowboy(dt){
  if(etat!=='jeu')return;
  const R=cb.R,moi=moiCB(),o=cb.j[moi];
  for(const [i,a] of cb.j.entries()){if(!a)continue;a.age+=dt;
    if(i!==moi&&a.cible&&!(a.pris&&estCowboy(moi))){const k=1-Math.exp(-16*dt),px=a.x,pz=a.z;a.x+=(a.cible.x-a.x)*k;a.z+=(a.cible.z-a.z)*k;a.y+=(a.cible.y-a.y)*k;
      a.vx=(a.x-px)/dt;a.vz=(a.z-pz)/dt;a.pas+=Math.hypot(a.x-px,a.z-pz)*(a.cow?3.2:6);  /* les joueurs distants trottent aussi */
      let d=a.cible.cap-a.cap;d=Math.atan2(Math.sin(d),Math.cos(d));a.cap+=d*k;}}
  if(o&&!o.pris){  /* je bouge */
    const v=o.cow?4.2*R.vitC:2.7*R.vitQ,[dx,dz]=deplacement(cb.lacet);
    o.vx=approche(o.vx,dx*v,14*dt);o.vz=approche(o.vz,dz*v,14*dt);
    o.x+=o.vx*dt;o.z+=o.vz*dt;
    const sp=Math.hypot(o.vx,o.vz);
    if(sp>.2){let d=Math.atan2(o.vx,o.vz)-o.cap;d=Math.atan2(Math.sin(d),Math.cos(d));o.cap+=d*Math.min(1,dt*10);}
    o.pas+=sp*dt*(o.cow?3.2:6);
    if(o.y>0||o.vy>0){o.vy-=G*dt;o.y+=o.vy*dt;if(o.y<=0){o.y=0;o.vy=0;}}
    sortirDesMurs(o,o.cow?CB.R_CHEVAL:CB.R_Q,cb.murs);
  }
  if(o&&o.cow)simulerLasso(dt,moi,o);
  /* une quille libre qui touche une captive la délivre */
  if(o&&!o.cow&&!o.pris&&R.liberer)for(const [i,a] of cb.j.entries())
    if(a&&!a.cow&&a.pris&&i!==moi&&Math.hypot(a.x-o.x,a.z-o.z)<CB.R_Q*2.6)evenement({e:'libere',q:i});
  if(arbitre()){
    const qs=cb.j.filter(a=>a&&!a.cow);
    if(qs.length&&qs.every(a=>a.pris))terminer({lanceur:true,raison:'lasso'});
    else if(t>=R.duree)terminer({q:libres()});
  }
}
/* le lasso du cowboy : vol, accroche, retour ; la chaîne des captives suit le cheval */
function simulerLasso(dt,moi,o){
  const l=cb.lasso;
  if(l&&l.e==='vol'){
    const pas=CB.V_LASSO*dt;l.x+=l.dx*pas;l.z+=l.dz*pas;l.d+=pas;l.y=1.1+Math.sin(Math.min(1,l.d/cb.R.portee)*Math.PI)*.5;
    const q=cb.j.findIndex((a,i)=>a&&!a.cow&&!a.pris&&Math.hypot(a.x-l.x,a.z-l.z)<.5&&a.y<.9);
    if(q>=0){evenement({e:'capture',q});}
    else if(l.d>=cb.R.portee||dansMur(l.x,l.z,cb.murs,.05)){l.e='sol';l.y=.03;bip(160,.15,'triangle',.15,.7);}
  }else if(l&&l.e==='retour'){
    const dx=o.x-l.x,dz=o.z-l.z,d=Math.hypot(dx,dz),pas=20*dt;
    if(d<=pas+.3){cb.lasso=null;}else{l.x+=dx/d*pas;l.z+=dz/d*pas;l.y=approche(l.y,1.1,4*dt);}
  }
  /* la captive au bout du lasso est traînée au bout de sa corde */
  if(cb.lie!==null){
    const a=cb.j[cb.lie];if(!a||!a.pris){cb.lie=null;}
    else{const dx=a.x-o.x,dz=a.z-o.z,d=Math.hypot(dx,dz),Lc=Math.max(1.2,cb.lieL||3);
      if(d>Lc){a.x=o.x+dx/d*Lc;a.z=o.z+dz/d*Lc;}sortirDesMurs(a,CB.R_Q,cb.murs);a.y=0;
      if(cb.lasso){cb.lasso.x=a.x;cb.lasso.z=a.z;cb.lasso.y=.55;}}
  }
  /* la chaîne : chaque captive suit celle de devant, la première suit la croupe du cheval */
  let px=o.x-Math.sin(o.cap)*.55,pz=o.z-Math.cos(o.cap)*.55;
  for(const i of cb.chaine){const a=cb.j[i];if(!a)continue;
    const dx=a.x-px,dz=a.z-pz,d=Math.hypot(dx,dz);
    if(d>CB.CORDE){a.x=px+dx/d*CB.CORDE;a.z=pz+dz/d*CB.CORDE;}a.y=0;
    if(d>.05){let c=Math.atan2(px-a.x,pz-a.z)-a.cap;c=Math.atan2(Math.sin(c),Math.cos(c));a.cap+=c*Math.min(1,dt*8);}
    px=a.x;pz=a.z;}
}
function clicCowboy(b){
  const moi=moiCB(),o=cb.j[moi];if(!o||!o.cow||etat!=='jeu')return;
  if(b===0&&!cb.lasso){  /* lancer dans la direction du regard */
    const f=devantDe(cb.lacet);
    cb.lasso={e:'vol',x:o.x+f[0]*.4,z:o.z+f[1]*.4,y:1.1,dx:f[0],dz:f[1],d:0};bip(420,.2,'sawtooth',.08,1.8);
  }else if(b===2){  /* ramener le lasso ; s'il tient une quille, elle rejoint la chaîne */
    if(cb.lie!==null)evenement({e:'enroule',q:cb.lie});
    else if(cb.lasso&&cb.lasso.e!=='retour')cb.lasso.e='retour';
  }
}
function evCowboy(de,m,hote){
  const a=cb.j[m.q];
  if(m.e==='capture'&&a&&!a.pris){
    a.pris='lasso';
    if(estCowboy(moiCB())){cb.lie=m.q;cb.lieL=Math.max(1.2,Math.hypot(a.x-cb.j[moiCB()].x,a.z-cb.j[moiCB()].z));if(cb.lasso)cb.lasso.e='tient';}
    crier(a.x,-a.z,'YIHAA !');bip(700,.3,'square',.12,1.6);majHudCowboy();
  }else if(m.e==='enroule'&&a&&a.pris){
    a.pris='chaine';if(!cb.chaine.includes(m.q))cb.chaine.push(m.q);
    if(estCowboy(moiCB())){if(cb.lie===m.q)cb.lie=null;cb.lasso=null;}
    bip(300,.2,'triangle',.12,1.5);majHudCowboy();
  }else if(m.e==='libere'&&a&&a.pris){
    a.pris=null;cb.chaine=cb.chaine.filter(i=>i!==m.q);
    if(cb.lie===m.q){cb.lie=null;if(cb.lasso)cb.lasso.e='retour';}
    crier(a.x,-a.z,'LIBRE !');bip(520,.35,'triangle',.18,2);majHudCowboy();
  }
}
/* ---------- réseau : chacun envoie sa position ; le cowboy envoie aussi le lasso et ses captives ---------- */
const r2=v=>Math.round(v*100)/100;
function paquetCowboy(){
  const moi=moiCB(),o=cb.j[moi];if(!o)return null;
  const p={x:r2(o.x),z:r2(o.z),y:r2(o.y),c:r2(o.cap)};
  if(o.cow){
    p.l=cb.lasso?[cb.lasso.e,r2(cb.lasso.x),r2(cb.lasso.z),r2(cb.lasso.y)]:0;
    p.k=cb.j.map((a,i)=>a&&a.pris?[i,r2(a.x),r2(a.z),r2(a.cap)]:null).filter(Boolean);
  }
  return p;
}
function appliquerPaquetCowboy(i,p){
  const a=cb.j[i];if(!a||!p||i===moiCB())return;
  if(!(a.pris&&estCowboy(moiCB())))a.cible={x:p.x,z:p.z,y:p.y,cap:p.c};
  if(a.cow){
    if(!estCowboy(moiCB()))cb.lasso=p.l?{e:p.l[0],x:p.l[1],z:p.l[2],y:p.l[3]}:null;
    for(const [q,x,z,c] of p.k||[]){const b=cb.j[q];if(b&&b.pris)b.cible={x,z,y:0,cap:c};
      if(q===moiCB()&&b){b.x=x;b.z=z;b.cap=c;}}  /* captive : c'est le cowboy qui me traîne */
  }
}
const recus={};
JEUX.cowboy={
  nom:'Cowboy',role:'le cowboy',
  resume:'Un cowboy à cheval attrape les quilles au lasso dans un labyrinthe de papier. Une quille libre délivre les captives en les touchant.',
  aide:{role:'flèches pour galoper, souris pour regarder, clic pour lancer le lasso, clic droit pour le ramener.',
    quille:'Fuis avec les flèches, regarde avec la souris, saute avec Espace. Touche une captive pour la délivrer.'},
  lumiere:{c:[0,0,0],o:[-24,24,-24,24,2,80]},
  sol:(x,z)=>0,
  decor:decorCowboy,lots:lotsCowboy,demarrer:demarrerCowboy,simuler:simulerCowboy,clic:clicCowboy,ev:evCowboy,
  souris(dx,dy){cb.lacet-=dx*.0026;cb.tangage=borne(cb.tangage+dy*.002,-.15,1.1);},
  touche(code){
    const o=cb.j[moiCB()];
    if(o&&!o.cow&&!o.pris&&['Space','ControlLeft','ControlRight'].includes(code)&&o.y<=0){o.vy=3.4;o.y=1e-3;bip(260,.2,'triangle',.15,3);}
  },
  camera(v,asp){
    const o=cb.j[moiCB()]||{x:0,z:0,y:0,cow:false},f=devantDe(cb.lacet),loin=o.cow?4.2:3.2,haut=o.cow?1.7:1.2;
    const c=Math.cos(cb.tangage),s=Math.sin(cb.tangage);
    return {oeil:[o.x-f[0]*loin*c,haut+loin*s+o.y,o.z-f[1]*loin*c],cible:[o.x+f[0]*2,(o.cow?1.1:.5)+o.y,o.z+f[1]*2],
      fov:borne(2*Math.atan(Math.tan(30*RAD)/Math.max(asp,1)),50*RAD,80*RAD)};
  },
  paquet:paquetCowboy,
  recuPos(i,p){recus[i]=p;appliquerPaquetCowboy(i,p);},
  etatHote(){return {p:cb.j.map((a,i)=>!a?0:i===moiCB()?paquetCowboy():recus[i]||null)};},
  recuEtat(j){if(j&&j.p)j.p.forEach((p,i)=>{if(p)appliquerPaquetCowboy(i,p);});},
  scenographie:scenoCowboy,
  etiquettes(){
    return cb.j.map((a,i)=>a&&i!==moiCB()?{p:[a.x,a.y+(a.cow?2.4:.95),a.z],nom:nomJoueur(i),hors:!!a.pris}:null).filter(Boolean);
  },
  majHud(){majHudCowboy();},
  surimpression(){
    const astuce=$('astuce-cb');if(astuce)astuce.hidden=document.pointerLockElement===cv;
  },
  fin(g){
    const n=cb.j.filter(a=>a&&!a.cow).length;
    if(g.lanceur)return {titre:['Le cowboy','gagne'],msg:nomJoueur(ligne?ligne.lanceur:0)+' a attrapé les '+n+' quilles en '+Math.round(t)+' s.',n:Math.round(t),unite:'secondes'};
    return {titre:['Les quilles','s’échappent'],msg:(g.q.length?g.q.map(nomJoueur).join(', ')+' '+(g.q.length>1?'ont':'a')+' tenu jusqu’au bout.':'Personne n’a été attrapé.'),n:g.q.length,unite:g.q.length>1?'libres':'libre'};
  }
};
function majHudCowboy(){
  const h=$('hud');if(jeu!=='cowboy'){return;}
  const moi=moiCB(),o=cb.j[moi],l=libres().length,n=cb.j.filter(a=>a&&!a.cow).length;
  const role=o?(o.cow?'Tu es le cowboy':o.pris?'Capturée !':'Tu es une quille'):'';
  const html='<span class="etiq'+(o&&o.pris?' noir':'')+'">'+role+'</span><span class="chrono"></span><span class="etiq blanc">Libres '+l+'/'+n+'</span>'
    +'<span class="etiq noir" id="astuce-cb">Clique pour prendre la souris</span>';
  if(h._html!==html){h.innerHTML=html;h._html=html;}
}
/* ---------- dessin ---------- */
/* une corde souple : elle pend un peu et fait de petits zigzags qui ondulent */
function cordeOndulee(L,a,b,amp){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,b[1]-a[1],dz)||1e-6,h=Math.hypot(dx,dz)||1e-6,px=-dz/h,pz=dx/h;
  const n=Math.max(4,Math.round(l/.22));let prev=a;
  for(let k=1;k<=n;k++){
    const u=k/n,env=Math.sin(u*Math.PI),z=(k%2?1:-1)*amp*env*(.75+.25*Math.sin(horloge*9+k)),pend=-env*Math.min(.35,l*.06);
    const p=k===n?b:[a[0]+dx*u+px*z,a[1]+(b[1]-a[1])*u+pend,a[2]+dz*u+pz*z];
    ajouter(L.corde,segment(prev,p,.012),C_NOIR,0);prev=p;
  }
}
function scenoCowboy(L,dt){
  const moi=moiCB();
  for(const [i,a] of cb.j.entries()){
    if(!a)continue;
    if(a.cow){dessinerCheval(L,a,dt);continue;}
    const bouge=Math.min(1,Math.hypot(a.vx||0,a.vz||0)/2);
    const tangue=Math.sin(horloge*11+i)*.12*Math.min(1,bouge),pop=a.age<.5?1-Math.exp(-9*a.age)*Math.cos(18*a.age):1;
    const base=M.tout(M.tr(a.x,a.y,a.z),M.ry(a.cap),M.rz(tangue),M.ech(pop,pop,pop),M.tr(0,H_QUILLE/2,0));
    const cow=cb.j.find(b=>b&&b.cow);
    dessinerQuilleJeu(L,base,[.985,.982,.975],0,!!a.pris,a.regard,cow?[cow.x,1.2,cow.z]:null,dt);  /* au cowboy, toutes les quilles sont blanches */
  }
  /* cordes : du cheval au lasso, puis de captive en captive */
  const cow=cb.j.find(b=>b&&b.cow);
  if(cow){
    const hop=rebond(cow),main=[cow.x,1.45+hop,cow.z];
    if(cb.lasso){const l=cb.lasso;cordeOndulee(L,main,[l.x,l.y,l.z],.07);
      ajouter(L.mire,M.tout(M.tr(l.x,l.y,l.z),M.rx(Math.PI/2),M.ech(.38,.38,.25)),C_NOIR,0);}
    else{  /* le lasso tournoie au-dessus de la boule, toujours relié à la main par sa corde */
      const a=horloge*9,boucle=M.tout(M.tr(cow.x,2.05+hop,cow.z),M.ry(a),M.rx(Math.PI/2+.25),M.ech(.34,.34,.22));
      ajouter(L.mire,boucle,C_NOIR,0);
      cordeOndulee(L,main,M.pt(boucle,[1,0,0]),.04);
    }
    let p=[cow.x-Math.sin(cow.cap)*.5,.8,cow.z-Math.cos(cow.cap)*.5];
    for(const q of cb.chaine){const a=cb.j[q];if(!a)continue;const n=[a.x,.45,a.z];cordeOndulee(L,p,n,.05);p=n;}
  }
}
/* au galop, la boule rebondit sur le dos du cheval */
const rebond=a=>Math.abs(Math.sin(a.pas))*.11*Math.min(1,Math.hypot(a.vx||0,a.vz||0)/2);
/* le cheval : un cube de papier, des allumettes pour pattes, un bâtonnet et un haricot pour tête ; dessus, une boule rouge */
function dessinerCheval(L,a,dt){
  const base=M.tout(M.tr(a.x,a.y,a.z),M.ry(a.cap));
  const P=m=>M.mul(base,m),blanc=[.965,.958,.945],ROUGE_TETE=[.82,.06,.05];
  const corps=P(M.trs(0,.86,0,.42,.36,.86));
  ajouter(L.cheval,corps,blanc,0);ajouter(L.chevalC,corps,C_NOIR,7,.012);
  const sw=Math.sin(a.pas),bouge=Math.min(1,Math.hypot(a.vx||0,a.vz||0)/1.5);
  for(const [px,pz,ph] of [[-.15,.33,0],[.15,.33,Math.PI],[-.15,-.33,Math.PI],[.15,-.33,0]]){
    const ang=Math.sin(a.pas+ph)*.45*bouge,haut=[px,.7,pz],bas=[px,.04,pz+Math.sin(ang)*.62];bas[1]=.7-Math.cos(ang)*.66;
    ajouter(L.corde,P(segment(haut,bas,.03)),blanc,0);
    ajouter(L.bonhomme,P(M.trs(bas[0],bas[1],bas[2],.05,.07,.05)),ROUGE_TETE,0);  /* tête d'allumette */
  }
  /* le cou : un bâtonnet ; la tête : un haricot de papier */
  const cou=[0,1.02,.4],tete=[0,1.78,.7+sw*.02*bouge];  /* un cou plus long */
  ajouter(L.corde,P(segment(cou,tete,.032)),blanc,0);
  /* une grosse tête en haricot */
  for(const [dx,dy,dz,sx,sy,sz] of [[0,1.86,.84,.19,.17,.31],[0,1.77,1.1,.155,.145,.19]]){const m=P(M.trs(dx,dy,dz,sx,sy,sz));ajouter(L.bonhomme,m,blanc,0);ajouter(L.bonhommeC,m,C_NOIR,7,.009);}
  for(const c of [-1,1]){ajouter(L.yeux,P(M.trs(c*.15,1.94,.9,.055,.055,.045)),[1,1,1],5);ajouter(L.yeux,P(M.trs(c*.175,1.94,.92,.027,.027,.027)),C_NOIR,5);}
  ajouter(L.corde,P(segment([0,1.0,-.42],[0,.7,-.62],.02)),blanc,0);  /* la queue */
  /* le cavalier : une boule de bowling rouge, avec ses trous */
  const hop=rebond(a),rb=.27,bo=P(M.tout(M.tr(0,1.04+rb+hop,-.05),M.ry(-.4),M.rx(-hop*1.5),M.ech(rb,rb,rb)));
  ajouter(L.boules,bo,C_ROUGE,3);
  for(const c of [-1,1]){const o=M.pt(base,[c*.09,1.42+hop,.17]);ajouter(L.yeux,M.trs(o[0],o[1],o[2],.055,.06,.055),[1,1,1],5);
    const f=[Math.sin(a.cap),0,Math.cos(a.cap)];ajouter(L.yeux,M.trs(o[0]+f[0]*.04,o[1],o[2]+f[2]*.04,.028,.028,.028),C_NOIR,5);}
}
