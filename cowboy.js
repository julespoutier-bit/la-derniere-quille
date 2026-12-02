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
const CB={C:2.4,HM:1.6,EM:.16,R_CHEVAL:.32,R_Q:.16,V_LASSO:15,CORDE:1.5,CROUPE:1.1,PONT_H:2.4,PONT_L:1.7};
let cb={N:11,murs:[],bosses:[],tunnels:[],pont:null,o:0,murH:null,murV:null,R:defauts('cowboy'),j:[],lasso:null,chaine:[],lie:null,lacet:0,tangage:.35,graine:1};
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
  cb.N=N;const {murH,murV}=creuser(N,graine),C=CB.C,o=-N*C/2,E=CB.EM/2,murs=[],e=hasard(graine+101);
  /* un pont droit au-dessus des murs : deux cases de rampe de chaque côté, le tablier au milieu */
  cb.pont=null;
  if(N>=9){
    const lg=7,j=2+Math.floor(e()*(N-4)),i0=Math.floor((N-lg)/2),i1=i0+lg-1;
    for(const i of [i0,i0+1,i1,i1+1])if(i>0&&i<N)murV[j][i]=0;  /* rampes dégagées, entrées ouvertes */
    const z=o+(j+.5)*C;
    cb.pont={j,i0,i1,x0:o+i0*C,x1:o+(i1+1)*C,z,R:2*C};
  }
  /* des petites bosses de papier, ici et là */
  cb.bosses=[];
  const prises=new Set([Math.floor(N/2)+','+Math.floor(N/2)]);
  const caseLibre=()=>{for(let k=0;k<60;k++){const i=Math.floor(e()*N),j=Math.floor(e()*N);
    if(prises.has(i+','+j)||(cb.pont&&j===cb.pont.j))continue;prises.add(i+','+j);return [i,j];}return null;};
  caseLibre;  /* plus de bosses au sol */
  /* deux tuyaux dans le mur d'enceinte : on sort d'un côté, on ressort en face, comme si les bords se rejoignaient */
  cb.tunnels=[];
  const rangee=()=>{for(let k=0;k<40;k++){const v=1+Math.floor(e()*(N-2));if(!(cb.pont&&v===cb.pont.j)&&v!==Math.floor(N/2))return v;}return 1;};
  const jt=rangee(),it=rangee();
  murV[jt][0]=0;murV[jt][N]=0;cb.tunnels.push({axe:'x',c:o+(jt+.5)*C});
  murH[0][it]=0;murH[N][it]=0;cb.tunnels.push({axe:'z',c:o+(it+.5)*C});
  cb.murH=murH;cb.murV=murV;cb.o=o;
  for(let j=0;j<=N;j++)for(let i=0;i<N;i++)if(murH[j][i])murs.push({x0:o+i*C-E,x1:o+(i+1)*C+E,z0:o+j*C-E,z1:o+j*C+E});
  for(let j=0;j<N;j++)for(let i=0;i<=N;i++)if(murV[j][i])murs.push({x0:o+i*C-E,x1:o+i*C+E,z0:o+j*C-E,z1:o+(j+1)*C+E});
  cb.murs=murs;
}
const centreCase=(i,j)=>[(i-(cb.N-1)/2)*CB.C,(j-(cb.N-1)/2)*CB.C];
/* hauteur du pont sous (x,z), ou null hors du pont */
function hauteurPont(x,z){
  const p=cb.pont;if(!p||Math.abs(z-p.z)>CB.PONT_L/2||x<p.x0||x>p.x1)return null;
  const u=x-p.x0,L=p.x1-p.x0;return CB.PONT_H*Math.min(1,u/p.R,(L-u)/p.R);
}
/* sous une rampe trop basse pour passer, c'est plein : on est repoussé dehors (sur le côté ou vers le bas de la rampe) */
function sousLePont(o){
  const p=cb.pont;if(!p)return;
  const r=o.cow?.32:CB.R_Q,demi=CB.PONT_L/2+r;
  if(Math.abs(o.z-p.z)>demi||o.x<p.x0-r||o.x>p.x1+r)return;
  const h=hauteurPont(borne(o.x,p.x0,p.x1),p.z);
  if(h===null||h<=.6||h>=2.25||o.y>=h-.6)return;  /* basse : on monte dessus ; haute : on passe dessous */
  const u=o.x-p.x0,L=p.x1-p.x0,versOuest=u<L/2;
  const xEntree=versOuest?p.x0+p.R*.6/CB.PONT_H:p.x1-p.R*.6/CB.PONT_H;  /* là où la rampe ne fait plus que 60 cm */
  const dz=(o.z>p.z?1:-1)*demi-(o.z-p.z),dx=xEntree-o.x;
  if(Math.abs(dz)<Math.abs(dx))o.z+=dz;else o.x+=dx;
}
/* le sol sous les pieds : bosses, et le pont si on est dessus (et pas dessous) */
function solCB(x,z,y){
  let g=0;
  for(const b of cb.bosses||[]){const d=Math.hypot(x-b.x,z-b.z);if(d<b.r)g=Math.max(g,b.h*Math.sqrt(1-(d/b.r)**2));}
  const p=hauteurPont(x,z);if(p!==null&&y>=p-.6)g=Math.max(g,p);
  return g;
}

function decorCowboy(){
  if(!cb.murs.length)construireLabyrinthe(cb.N,7);
  const N=cb.N,T=N*CB.C+3,papier=[.955,.952,.945];
  fixeLot(G_.cube,[[M.trs(0,-.25,0,T+8,.5,T+8),papier,0]],false);
  const murs=cb.murs.map(m=>M.trs((m.x0+m.x1)/2,CB.HM/2,(m.z0+m.z1)/2,m.x1-m.x0,CB.HM,m.z1-m.z0));
  fixeLot(G_.cube,murs.map(m=>[m,papier,0]),true);
  fixeLot(G_.cube,murs.map(m=>[m,C_NOIR,7,.008]),false);  /* l'arête noire du papier */
  const pieces=[],domes=[];
  if(cb.pont){
    const p=cb.pont,H=CB.PONT_H,Lp=CB.PONT_L,ang=Math.atan(H/p.R),lr=Math.hypot(H,p.R),ep=.2;
    pieces.push(M.trs((p.x0+p.x1)/2,H-ep/2,p.z,p.x1-p.x0-2*p.R,ep,Lp));  /* tablier */
    for(const [xc,s] of [[p.x0+p.R/2,1],[p.x1-p.R/2,-1]]){
      pieces.push(M.tout(M.tr(xc,H/2-ep/2/Math.cos(ang),p.z),M.rz(s*ang),M.ech(lr,ep,Lp)));  /* rampes */
    }
    for(const x of [p.x0+p.R,p.x1-p.R])for(const c of [-1,1])pieces.push(M.trs(x,(H-ep)/2,p.z+c*(Lp/2-.15),.22,H-ep,.22));  /* piles */
  }
  for(const b of cb.bosses)domes.push(M.trs(b.x,0,b.z,b.r,b.h,b.r));
  /* les tuyaux : un tube de papier à travers le mur d'enceinte, bord rouge du côté dehors */
  const lim=N*CB.C/2,rebords=[];
  for(const tu of cb.tunnels)for(const s of [-1,1]){
    const cx=tu.axe==='x'?s*(lim+.35):tu.c,cz=tu.axe==='x'?tu.c:s*(lim+.35),yaw=tu.axe==='x'?Math.PI/2:0;
    for(let k=0;k<14;k++)pieces.push(M.tout(M.tr(cx,.86,cz),M.ry(yaw),M.rz(k/14*Math.PI*2),M.tr(0,.84,0),M.ech(.4,.07,.9)));
    rebords.push(M.tout(M.tr(cx+(tu.axe==='x'?s*.45:0),.86,cz+(tu.axe==='z'?s*.45:0)),M.ry(yaw),M.ech(.9,.9,1.1)));
  }
  if(rebords.length){fixeLot(G_.anneau,rebords.map(m=>[m,[.86,.05,.05],0]),true);fixeLot(G_.anneau,rebords.map(m=>[m,C_NOIR,7,.008]),false);}
  if(pieces.length){fixeLot(G_.cube,pieces.map(m=>[m,papier,0]),true);fixeLot(G_.cube,pieces.map(m=>[m,C_NOIR,7,.008]),false);}
  if(domes.length){fixeLot(G_.dome,domes.map(m=>[m,papier,0]),true);fixeLot(G_.dome,domes.map(m=>[m,C_NOIR,7,.008]),false);}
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
  const loin=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(Math.abs(i-(N-1)/2)+Math.abs(j-(N-1)/2)>=N*.45&&!(cb.pont&&j===cb.pont.j))loin.push([i,j]);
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
const cowboyLocal=()=>cb.j.some((a,i)=>a&&a.cow&&locale(i));
const cheval=()=>cb.j.find(a=>a&&a.cow);
function simulerCowboy(dt){
  if(etat!=='jeu')return;
  const R=cb.R,moi=moiCB();
  for(const [i,a] of cb.j.entries()){if(!a)continue;a.age+=dt;
    if(!locale(i)&&a.cible&&!(a.pris&&cowboyLocal())){if(Math.hypot(a.cible.x-a.x,a.cible.z-a.z)>3){a.x=a.cible.x;a.z=a.cible.z;}const k=1-Math.exp(-16*dt),px=a.x,pz=a.z;a.x+=(a.cible.x-a.x)*k;a.z+=(a.cible.z-a.z)*k;a.y+=(a.cible.y-a.y)*k;
      a.vx=(a.x-px)/dt;a.vz=(a.z-pz)/dt;a.pas+=Math.hypot(a.x-px,a.z-pz)*(a.cow?3.2:6);  /* les joueurs distants trottent aussi */
      let d=a.cible.cap-a.cap;d=Math.atan2(Math.sin(d),Math.cos(d));a.cap+=d*k;}}
  for(const [i,a] of cb.j.entries()){
    if(!a||!locale(i))continue;
    if(!a.pris)bougerCB(a,i===moi?deplacement(cb.lacet):iaCB(i,a,dt),dt,R);
    if(a.cow)simulerLasso(dt,i,a);
    /* une quille libre qui touche une captive la délivre */
    if(!a.cow&&!a.pris&&R.liberer)for(const [q,b] of cb.j.entries())
      if(b&&!b.cow&&b.pris&&q!==i&&Math.hypot(b.x-a.x,b.z-a.z)<CB.R_Q*2.6)evenement({e:'libere',q});
  }
  if(arbitre()){
    const qs=cb.j.filter(a=>a&&!a.cow);
    if(qs.length&&qs.every(a=>a.pris))terminer({lanceur:true,raison:'lasso'});
    else if(t>=R.duree)terminer({q:libres()});
  }
}
function bougerCB(o,[dx,dz],dt,R){
  if(o.prepa>0){o.prepa-=dt;if(o.prepa<=0){o.vy=o.cow?4.4:4;o.y+=1e-3;}}  /* l'élan : on s'écrase, puis on décolle */
  if(o.cow){
    /* le cheval tourne vite mais son élan le suit mal : dans un virage serré, il dérape */
    const v=6.2*R.vitC,veut=Math.hypot(dx,dz)>.1;
    if(veut){let d=Math.atan2(dx,dz)-o.cap;d=Math.atan2(Math.sin(d),Math.cos(d));o.cap+=borne(d,-9*dt,9*dt);}
    const fx=Math.sin(o.cap),fz=Math.cos(o.cap);
    let av=o.vx*fx+o.vz*fz,lat=o.vx*fz-o.vz*fx;
    const sol=o.y<=solCB(o.x,o.z,o.y)+.05;
    av=approche(av,veut?v*Math.max(0,dx*fx+dz*fz):0,(veut?11:7)*dt);
    lat=approche(lat,0,(sol?3.6:1.2)*dt*Math.max(1,Math.abs(lat)*.5));
    o.vx=fx*av+fz*lat;o.vz=fz*av-fx*lat;
    o.derape=approche(o.derape||0,Math.min(1,Math.abs(lat)/2.6),6*dt);o.cote=Math.sign(lat)||o.cote||1;
    if(o.derape>.55&&!o.skrr){o.skrr=true;crier(o.x,-o.z,'SKRRR !');bip(900,.25,'sawtooth',.05,.4);}
    if(o.derape<.2)o.skrr=false;
  }else{
    const v=3.7*R.vitQ;
    o.vx=approche(o.vx,dx*v,18*dt);o.vz=approche(o.vz,dz*v,18*dt);
  }
  o.x+=o.vx*dt;o.z+=o.vz*dt;
  const sp=Math.hypot(o.vx,o.vz);
  if(!o.cow&&sp>.2){let d=Math.atan2(o.vx,o.vz)-o.cap;d=Math.atan2(Math.sin(d),Math.cos(d));o.cap+=d*Math.min(1,dt*12);}
  o.pas+=sp*dt*(o.cow?2.6:6);
  if(o.y<CB.HM-.1){
    if(o.cow){  /* le cheval est long : on teste l'avant, le milieu et l'arrière du corps contre les murs */
      for(const d of [.42,-.42,0]){const p={x:o.x+Math.sin(o.cap)*d,z:o.z+Math.cos(o.cap)*d};sortirDesMurs(p,.3,cb.murs);
        o.x+=p.x-(o.x+Math.sin(o.cap)*d);o.z+=p.z-(o.z+Math.cos(o.cap)*d);}
    }else sortirDesMurs(o,CB.R_Q,cb.murs);  /* au-dessus des murs (sur le pont), on passe */
  }
  sousLePont(o);
  const sol=solCB(o.x,o.z,o.y);  /* hors du pont, on tombe */
  if(o.vy>0||o.y>sol+.03){o.vy-=G*dt;o.y+=o.vy*dt;if(o.y<=sol){o.y=sol;o.vy=0;}}else{o.y=sol;o.vy=0;}
  traverser(o);
}
/* les bords sont reliés par les tuyaux : on sort d'un côté, on ressort en face, avec un petit saut */
function traverser(o){
  const lim=cb.N*CB.C/2;let dx=0,dz=0;
  if(o.x<-lim-.3)dx=2*lim;else if(o.x>lim+.3)dx=-2*lim;
  if(o.z<-lim-.3)dz=2*lim;else if(o.z>lim+.3)dz=-2*lim;
  if(!dx&&!dz)return;
  o.x+=dx;o.z+=dz;o.vy=3.8;o.y+=1e-3;
  if(o.cow){for(const i of cb.chaine){const a=cb.j[i];if(a){a.x+=dx;a.z+=dz;}}
    if(cb.lie!==null){const a=cb.j[cb.lie];if(a){a.x+=dx;a.z+=dz;}}else if(cb.lasso)cb.lasso=null;}
  crier(o.x,-o.z,'HOP !');bip(520,.15,'square',.1,2);bip(780,.2,'square',.08,1.5);
}
/* ---------- les bots : ils se repèrent dans le labyrinthe case par case ---------- */
function caseDe(x,z){const C=CB.C,N=cb.N;return [borne(Math.floor((x-cb.o)/C),0,N-1),borne(Math.floor((z-cb.o)/C),0,N-1)];}
function voisinsCB(i,j){
  const N=cb.N,v=[];
  if(i<N-1&&!cb.murV[j][i+1])v.push([i+1,j]);if(i>0&&!cb.murV[j][i])v.push([i-1,j]);
  if(j<N-1&&!cb.murH[j+1][i])v.push([i,j+1]);if(j>0&&!cb.murH[j][i])v.push([i,j-1]);
  return v;
}
function distancesCB(i0,j0){
  const N=cb.N,d=new Int16Array(N*N).fill(-1),f=[[i0,j0]];d[j0*N+i0]=0;
  for(let k=0;k<f.length;k++){const [i,j]=f[k];for(const [a,b] of voisinsCB(i,j))if(d[b*N+a]<0){d[b*N+a]=d[j*N+i]+1;f.push([a,b]);}}
  return d;
}
function pasVers(i,j,ti,tj){
  const d=distancesCB(ti,tj),N=cb.N;let best=null,bv=d[j*N+i];
  for(const [a,b] of voisinsCB(i,j)){const v=d[b*N+a];if(v>=0&&(bv<0||v<bv)){bv=v;best=[a,b];}}
  return best?centreCase(...best):null;
}
function aDecouvert(a,b){for(let k=1;k<10;k++){const u=k/10;if(dansMur(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u,cb.murs,.02))return false;}return true;}
function iaCB(i,a,dt){
  const ia=a.ia||(a.ia={but:null,re:0,saut:2+Math.random()*3,lie:0});ia.re-=dt;
  const N=cb.N,[ci,cj]=caseDe(a.x,a.z),cow=cheval();
  if(a.cow){  /* le cowboy-bot chasse la quille libre la plus proche par les couloirs, et lance quand elle est à découvert */
    const d=distancesCB(ci,cj);let cible=-1,best=1e9;
    cb.j.forEach((b,k)=>{if(!b||b.cow||b.pris)return;const [bi,bj]=caseDe(b.x,b.z),v=d[bj*N+bi];if(v>=0&&v<best){best=v;cible=k;}});
    if(cible>=0){
      const b=cb.j[cible],dist=Math.hypot(b.x-a.x,b.z-a.z);
      if(!cb.lasso&&dist<cb.R.portee*.85&&aDecouvert(a,b))lancerLasso(a,Math.atan2(b.x-a.x,b.z-a.z));
      if(ia.re<=0||!ia.but){ia.re=.3;const [bi,bj]=caseDe(b.x,b.z);ia.but=bi===ci&&bj===cj?[b.x,b.z]:pasVers(ci,cj,bi,bj)||[b.x,b.z];}
    }
    if(cb.lie!==null){if((ia.lie+=dt)>.6){ia.lie=0;evenement({e:'enroule',q:cb.lie});}}
    if(cb.lasso&&cb.lasso.e==='sol')cb.lasso.e='retour';
  }else{  /* une quille-bot fuit le cowboy ; si une copine est captive et le cowboy loin, elle va la délivrer */
    if(ia.re<=0||!ia.but){
      ia.re=.35+Math.random()*.25;
      const dc=cow?distancesCB(...caseDe(cow.x,cow.z)):null;let but=null;
      if(cb.R.liberer&&dc&&dc[cj*N+ci]>=3){
        const d=distancesCB(ci,cj);let k=-1,bv=7;
        cb.j.forEach((b,q)=>{if(!b||!b.pris)return;const [bi,bj]=caseDe(b.x,b.z),v=d[bj*N+bi];if(v>=0&&v<bv){bv=v;k=q;}});
        if(k>=0){const b=cb.j[k],[bi,bj]=caseDe(b.x,b.z);but=bi===ci&&bj===cj?[b.x,b.z]:pasVers(ci,cj,bi,bj);}
      }
      if(!but){
        const v=voisinsCB(ci,cj);let m=dc?dc[cj*N+ci]:0,choix=[];
        if(dc)for(const [x,y] of v){const w=dc[y*N+x];if(w>m){m=w;choix=[[x,y]];}else if(w===m)choix.push([x,y]);}
        const c=choix.length?choix[Math.floor(Math.random()*choix.length)]:v[Math.floor(Math.random()*v.length)];
        if(c)but=centreCase(...c);
      }
      ia.but=but||[a.x,a.z];
    }
    if((ia.saut-=dt)<=0){ia.saut=2+Math.random()*4;if(Math.random()<.4&&a.y<=solCB(a.x,a.z,a.y)+.01)a.prepa=.09;}
  }
  const dx=ia.but[0]-a.x,dz=ia.but[1]-a.z,l=Math.hypot(dx,dz);
  if(l<.25){ia.re=0;return [0,0];}
  return [dx/l,dz/l];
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
      if(d>Lc){a.x=o.x+dx/d*Lc;a.z=o.z+dz/d*Lc;}if(a.y<CB.HM-.1)sortirDesMurs(a,CB.R_Q,cb.murs);a.y=solCB(a.x,a.z,a.y);
      if(cb.lasso){cb.lasso.x=a.x;cb.lasso.z=a.z;cb.lasso.y=.55;}}
  }
  /* la chaîne : chaque captive suit celle de devant, la première suit la croupe du cheval */
  let px=o.x-Math.sin(o.cap)*CB.CROUPE,pz=o.z-Math.cos(o.cap)*CB.CROUPE;  /* les captives suivent loin derrière, comme une remorque */
  for(const i of cb.chaine){const a=cb.j[i];if(!a)continue;
    const dx=a.x-px,dz=a.z-pz,d=Math.hypot(dx,dz);
    if(d>CB.CORDE){a.x=px+dx/d*CB.CORDE;a.z=pz+dz/d*CB.CORDE;}if(a.y<CB.HM-.1)sortirDesMurs(a,CB.R_Q,cb.murs);a.y=solCB(a.x,a.z,a.y);  /* elle cogne les murs dans les virages */
    if(d>.05){let c=Math.atan2(px-a.x,pz-a.z)-a.cap;c=Math.atan2(Math.sin(c),Math.cos(c));a.cap+=c*Math.min(1,dt*8);}
    px=a.x;pz=a.z;}
}
function lancerLasso(o,ang){
  if(cb.lasso)return;const f=devantDe(ang);
  cb.lasso={e:'vol',x:o.x+f[0]*.4,z:o.z+f[1]*.4,y:1.1+o.y,dx:f[0],dz:f[1],d:0};bip(420,.2,'sawtooth',.08,1.8);
}
function clicCowboy(b){
  const moi=moiCB(),o=cb.j[moi];if(!o||!o.cow||etat!=='jeu')return;
  if(b===0&&!cb.lasso)lancerLasso(o,cb.lacet);  /* lancer dans la direction du regard */
  else if(b===2){  /* ramener le lasso ; s'il tient une quille, elle rejoint la chaîne */
    if(cb.lie!==null)evenement({e:'enroule',q:cb.lie});
    else if(cb.lasso&&cb.lasso.e!=='retour')cb.lasso.e='retour';
  }
}
function evCowboy(de,m,hote){
  const a=cb.j[m.q];
  if(m.e==='capture'&&a&&!a.pris){
    a.pris='lasso';
    if(cowboyLocal()){const c=cheval();cb.lie=m.q;cb.lieL=Math.max(1.2,Math.hypot(a.x-c.x,a.z-c.z));if(cb.lasso)cb.lasso.e='tient';}
    crier(a.x,-a.z,'YIHAA !');bip(700,.3,'square',.12,1.6);majHudCowboy();
  }else if(m.e==='enroule'&&a&&a.pris){
    a.pris='chaine';if(!cb.chaine.includes(m.q))cb.chaine.push(m.q);
    if(cowboyLocal()){if(cb.lie===m.q)cb.lie=null;cb.lasso=null;}
    bip(300,.2,'triangle',.12,1.5);majHudCowboy();
  }else if(m.e==='libere'&&a&&a.pris){
    a.pris=null;cb.chaine=cb.chaine.filter(i=>i!==m.q);
    if(cb.lie===m.q){cb.lie=null;if(cb.lasso)cb.lasso.e='retour';}
    crier(a.x,-a.z,'LIBRE !');bip(520,.35,'triangle',.18,2);majHudCowboy();
  }
}
/* ---------- réseau : chacun envoie sa position ; le cowboy envoie aussi le lasso et ses captives ---------- */
const r2=v=>Math.round(v*100)/100;
function paquetCowboy(i){
  const o=cb.j[i===undefined?moiCB():i];if(!o)return null;
  const p={x:r2(o.x),z:r2(o.z),y:r2(o.y),c:r2(o.cap)};
  if(o.cow){
    p.l=cb.lasso?[cb.lasso.e,r2(cb.lasso.x),r2(cb.lasso.z),r2(cb.lasso.y)]:0;
    p.k=cb.j.map((a,i)=>a&&a.pris?[i,r2(a.x),r2(a.z),r2(a.cap)]:null).filter(Boolean);
  }
  return p;
}
function appliquerPaquetCowboy(i,p){
  const a=cb.j[i];if(!a||!p||locale(i))return;
  if(!(a.pris&&cowboyLocal()))a.cible={x:p.x,z:p.z,y:p.y,cap:p.c};
  if(a.cow){
    if(!cowboyLocal())cb.lasso=p.l?{e:p.l[0],x:p.l[1],z:p.l[2],y:p.l[3]}:null;
    for(const [q,x,z,c] of p.k||[]){const b=cb.j[q];if(b&&b.pris)b.cible={x,z,y:0,cap:c};
      if(locale(q)&&b){b.x=x;b.z=z;b.cap=c;b.y=solCB(x,z,b.y);}}  /* captive : c'est le cowboy qui me traîne */
  }
}
const recus={};
JEUX.cowboy={
  nom:'Cowboy',role:'le cowboy',
  resume:'Un cowboy à cheval attrape les quilles au lasso dans un labyrinthe de papier. Une quille libre délivre les captives en les touchant.',
  aide:{role:'flèches pour galoper, souris pour regarder, Espace pour sauter, clic pour lancer le lasso, clic droit pour le ramener.',
    quille:'Fuis avec les flèches, regarde avec la souris, saute avec Espace. Touche une captive pour la délivrer. Les tuyaux du bord t’envoient de l’autre côté.'},
  lumiere:{c:[0,0,0],o:[-24,24,-24,24,2,80]},
  sol:(x,z)=>0,
  decor:decorCowboy,lots:lotsCowboy,demarrer:demarrerCowboy,simuler:simulerCowboy,clic:clicCowboy,ev:evCowboy,
  souris(dx,dy){cb.lacet-=dx*.0026;cb.tangage=borne(cb.tangage+dy*.002,-.15,1.1);},
  touche(code){
    const o=cb.j[moiCB()];
    if(o&&!o.pris&&!(o.prepa>0)&&['Space','ControlLeft','ControlRight'].includes(code)&&o.y<=solCB(o.x,o.z,o.y)+.01){o.prepa=.09;bip(260,.2,'triangle',.15,3);}
  },
  camera(v,asp){
    const o=cb.j[moiCB()]||{x:0,z:0,y:0,cow:false},f=devantDe(cb.lacet),loin=o.cow?4.2:3.2,haut=o.cow?1.7:1.2;
    const c=Math.cos(cb.tangage),s=Math.sin(cb.tangage);
    return {oeil:[o.x-f[0]*loin*c,haut+loin*s+o.y,o.z-f[1]*loin*c],cible:[o.x+f[0]*2,(o.cow?1.1:.5)+o.y,o.z+f[1]*2],
      fov:borne(2*Math.atan(Math.tan(30*RAD)/Math.max(asp,1)),50*RAD,80*RAD)};
  },
  paquet:()=>paquetCowboy(moiCB()),
  recuPos(i,p){recus[i]=p;appliquerPaquetCowboy(i,p);},
  etatHote(){return {p:cb.j.map((a,i)=>!a?0:locale(i)?paquetCowboy(i):recus[i]||null)};},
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
  const html='<span class="etiq">'+role+'</span><span class="etiq"><span class="chrono"></span></span><span class="etiq"><span><span class="leg">Libres</span>'+l+' / '+n+'</span></span>'
    +'<span class="etiq petit" id="astuce-cb">Clique pour prendre la souris</span>';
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
    const sy=etirement(a,dt),sx=1/Math.sqrt(sy);
    const base=M.tout(M.tr(a.x,a.y,a.z),M.ry(a.cap),M.rz(tangue),M.ech(pop*sx,pop*sy,pop*sx),M.tr(0,H_QUILLE/2,0));
    const cow=cb.j.find(b=>b&&b.cow);
    dessinerQuilleJeu(L,base,[.985,.982,.975],0,!!a.pris,a.regard,cow?[cow.x,1.2,cow.z]:null,dt);  /* au cowboy, toutes les quilles sont blanches */
  }
  /* cordes : du cheval au lasso, puis de captive en captive */
  const cow=cb.j.find(b=>b&&b.cow);
  if(cow){
    const hop=rebond(cow)+cow.y,main=[cow.x,1.45+hop,cow.z];
    if(cb.lasso){const l=cb.lasso;cordeOndulee(L,main,[l.x,l.y,l.z],.07);
      const tourne=l.e==='vol'||l.e==='retour'?horloge*9:0;  /* il tournoie tant qu'il vole */
      ajouter(L.mire,M.tout(M.tr(l.x,l.y,l.z),M.ry(tourne),M.rx(Math.PI/2),M.ech(.38,.38,.25)),C_NOIR,0);}
    else{  /* le lasso tournoie au-dessus de la boule, toujours relié à la main par sa corde */
      const a=horloge*9,boucle=M.tout(M.tr(cow.x,2.05+hop,cow.z),M.ry(a),M.rx(Math.PI/2+.25),M.ech(.34,.34,.22));
      ajouter(L.mire,boucle,C_NOIR,0);
      cordeOndulee(L,main,M.pt(boucle,[1,0,0]),.04);
    }
    let p=[cow.x-Math.sin(cow.cap)*.5,cow.y+.8,cow.z-Math.cos(cow.cap)*.5];
    for(const q of cb.chaine){const a=cb.j[q];if(!a)continue;const n=[a.x,a.y+.45,a.z];cordeOndulee(L,p,n,.06);p=n;}
  }
}
/* squash & stretch : un ressort vers une cible qui dépend de la phase du saut ;
   écrasée avant de décoller, étirée en montant, ramassée au sommet, qui se détend en descendant, écrasée à l'atterrissage */
function etirement(a,dt){
  if(dt<=0)return a.sy||1;
  const vy=a.vy?a.vy:a.yAvant===undefined?0:(a.y-a.yAvant)/dt;a.yAvant=a.y;  /* vitesse simulée si on l'a, sinon déduite */
  const sol=a.y<=solCB(a.x,a.z,a.y)+.02;
  if(sol&&a.enlAir&&a.vyAvant<-1.5)a.sy=.62;  /* l'impact : on la tasse d'un coup */
  a.enlAir=!sol;a.vyAvant=vy;
  let cible=1;
  if(a.prepa>0)cible=.66;
  else if(!sol){
    if(vy>1.2)cible=1+Math.min(.55,vy*.14);      /* elle file vers le haut : étirée */
    else if(vy>-1.2)cible=.84;                   /* le sommet : ramassée */
    else cible=1+Math.min(.12,-vy*.03);          /* elle retombe et se détend */
  }
  a.sy=a.sy||1;a.vsy=a.vsy||0;
  for(let r=Math.min(dt,.1);r>1e-6;r-=1/240){const h=Math.min(r,1/240);  /* ressort un peu mou : ça rebondit (intégré finement) */
    a.vsy+=((cible-a.sy)*420-a.vsy*13)*h;a.sy+=a.vsy*h;}
  return a.sy=borne(a.sy,.5,1.7);
}
/* au galop, la boule rebondit sur le dos du cheval */
const rebond=a=>Math.abs(Math.sin(a.pas))*.11*Math.min(1,Math.hypot(a.vx||0,a.vz||0)/2);
/* le cheval : un cube de papier, des allumettes pour pattes, un bâtonnet et un haricot pour tête ; dessus, une boule rouge */
function dessinerCheval(L,a,dt){
  /* le dérapage se lit dans la vitesse : la part qui part de côté (marche aussi pour le cheval d'un autre joueur) */
  const lat=(a.vx||0)*Math.cos(a.cap)-(a.vz||0)*Math.sin(a.cap);
  a.dr=approche(a.dr||0,Math.min(1,Math.abs(lat)/2.4),7*dt);if(Math.abs(lat)>.3)a.cote=Math.sign(lat);
  a.moulin=(a.moulin||0)+a.dr*dt*24;  /* en dérapage, les pattes moulinent dans le vide */
  const dr=a.dr,pen=dr*.5*(a.cote||1);
  const base=M.tout(M.tr(a.x,a.y+dr*.12,a.z),M.ry(a.cap+pen*.5),M.rz(-pen),M.rx(-dr*.12));
  const P=m=>M.mul(base,m),blanc=[.965,.958,.945],ROUGE_TETE=[.82,.06,.05];
  const corps=P(M.trs(0,.86,0,.42,.36,.86));
  ajouter(L.cheval,corps,blanc,0);ajouter(L.chevalC,corps,C_NOIR,7,.012);
  const sw=Math.sin(a.pas),bouge=Math.min(1,Math.hypot(a.vx||0,a.vz||0)/1.5);
  for(const [px,pz,ph] of [[-.15,.33,0],[.15,.33,Math.PI],[-.15,-.33,Math.PI],[.15,-.33,0]]){
    /* au galop, les pattes balancent ; en dérapage, elles font des moulinets complets */
    const ang=dr>.3?a.moulin+ph*.5+px:Math.sin(a.pas+ph)*.45*bouge,haut=[px,.7,pz],bas=[px,.04,pz+Math.sin(ang)*.62];bas[1]=.7-Math.cos(ang)*.66;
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
