'use strict';
/* ==========================================================================
   TANKS — chacun son petit tank de papier, trois bandes rouges pour trois vies ;
   on se tire des quilles-roquettes, avec leur flamme de papier, dans une arène
   carrée semée d'obstacles. Chacun pour soi : le dernier debout gagne.
   ========================================================================== */
REGLAGES.tanks=[
  {c:'vies',n:'Vies par tank',min:1,max:6,pas:1,d:3},
  {c:'tir',n:'Tirs par seconde',min:.2,max:3,pas:.1,d:.8},
  {c:'vitR',n:'Vitesse des roquettes',min:6,max:30,pas:1,d:15,u:' m/s'},
  {c:'vitT',n:'Vitesse des tanks',min:.5,max:2,pas:.1,d:1,u:'×'},
  {c:'duree',n:'Durée de la manche',min:0,max:900,pas:30,d:300,u:'temps',zero:'illimitée'},
  {c:'obstacles',n:'Obstacles',min:0,max:24,pas:1,d:12}
];
const TK={A:26,HM:1.3,R:.62,H_TUBE:.74,TOUCHE:.86};
let tk={R:defauts('tanks'),j:[],obst:[],murs:[],roquettes:[],touchees:new Set(),lacet:0,tangage:.4,dernierTir:-9,compte:0,graine:1};
function construireArene(n,graine){
  const e=hasard(graine),A=TK.A,h=A/2,E=.3,obst=[];
  const murs=[{x0:-h-E,x1:h+E,z0:-h-E,z1:-h},{x0:-h-E,x1:h+E,z0:h,z1:h+E},{x0:-h-E,x1:-h,z0:-h,z1:h},{x0:h,x1:h+E,z0:-h,z1:h}];
  let essais=0;
  while(obst.length<n&&essais++<400){
    const w=1+e()*2.6,d=1+e()*2.6,x=(e()-.5)*(A-6),z=(e()-.5)*(A-6),hh=.8+e()*.9;
    const o={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:hh};
    if(Math.hypot(x,z)>h*.75-1)continue;  /* laisse libre l'anneau de départ */
    if(obst.some(b=>b.x0<o.x1+1.4&&o.x0<b.x1+1.4&&b.z0<o.z1+1.4&&o.z0<b.z1+1.4))continue;
    if(Math.hypot(x,z)<2.2)continue;
    obst.push(o);
  }
  tk.obst=obst;tk.murs=[...murs.map(m=>({...m,h:TK.HM})),...obst];
}
function decorTanks(){
  if(!tk.murs.length)construireArene(tk.R.obstacles,5);
  const A=TK.A,papier=[.955,.952,.945];
  fixeLot(G_.cube,[[M.trs(0,-.25,0,A+30,.5,A+30),papier,0]],false);
  const blocs=tk.murs.map(m=>M.trs((m.x0+m.x1)/2,m.h/2,(m.z0+m.z1)/2,m.x1-m.x0,m.h,m.z1-m.z0));
  fixeLot(G_.cube,blocs.map(m=>[m,papier,0]),true);
  fixeLot(G_.cube,blocs.map(m=>[m,C_NOIR,7,.01]),false);
  /* un quadrillage léger au crayon sur le sol, pour sentir la vitesse */
  const traits=[];for(let i=-6;i<=6;i++){traits.push([M.trs(i*A/12,.003,0,.02,.002,A),[.78,.77,.75],4],[M.trs(0,.003,i*A/12,A,.002,.02),[.78,.77,.75],4]);}
  fixeLot(G_.cube,traits,false);
}
function lotsTanks(){mob('tank',G_.cube,true);mob('tankC',G_.cube);mob('tube',G_.cyl,true);mob('flamme',G_.cone);mob('flammeC',G_.cone);}
const moiTK=()=>ligne?ligne.moi:0;
function demarrerTanks(R){
  tk.R=R;tk.graine=ligne?ligne.graine:Math.floor(Math.random()*1e9);
  construireArene(R.obstacles,tk.graine);
  libererDecor(DECORS.tanks);fixes=[];decorTanks();DECORS.tanks=fixes;
  const presents=ligne?ligne.presents:[true],ici=presents.map((p,i)=>p?i:-1).filter(i=>i>=0);
  tk.j=presents.map((p,i)=>{
    if(!p)return null;
    const k=ici.indexOf(i),a=k/ici.length*Math.PI*2,r=TK.A*.38,x=Math.sin(a)*r,z=Math.cos(a)*r,c=Math.atan2(-x,-z);
    return {x,z,cap:c,tourelle:c,vies:R.vies,vx:0,vz:0,mort:false,tombe:0,choc:0,cible:null,age:0,chenille:0};
  });
  tk.roquettes=[];tk.dernierTir=-9;tk.compte=0;tk.touchees=new Set();
  const o=tk.j[moiTK()];tk.lacet=o?o.tourelle:0;tk.tangage=.4;
  majHudTanks();
}
function simulerTanks(dt){
  if(etat!=='jeu')return;
  const R=tk.R,moi=moiTK(),o=tk.j[moi];
  for(const [i,a] of tk.j.entries()){if(!a)continue;a.age+=dt;a.choc=Math.max(0,a.choc-dt);
    if(a.mort)a.tombe=Math.min(1,a.tombe+dt*2);
    if(i!==moi&&a.cible){const k=1-Math.exp(-14*dt),c=a.cible;a.x+=(c.x-a.x)*k;a.z+=(c.z-a.z)*k;
      for(const q of ['cap','tourelle']){let d=c[q]-a[q];d=Math.atan2(Math.sin(d),Math.cos(d));a[q]+=d*k;}}}
  if(o&&!o.mort){  /* chenilles : haut/bas avancent, gauche/droite tournent ; la tourelle suit la souris */
    const k=n=>COMMANDES.some(c=>touches[c[n]])?1:0,av=k('haut')-k('bas'),tour=k('g')-k('d');
    o.cap+=tour*1.9*R.vitT*dt;
    const v=av*3.4*R.vitT;o.vx=approche(o.vx,Math.sin(o.cap)*v,10*dt);o.vz=approche(o.vz,Math.cos(o.cap)*v,10*dt);
    o.x+=o.vx*dt;o.z+=o.vz*dt;o.chenille+=(Math.abs(v)+Math.abs(tour))*dt;
    o.tourelle=tk.lacet;
    sortirDesMurs(o,TK.R,tk.murs);
    for(const [i,b] of tk.j.entries()){if(!b||i===moi||b.mort)continue;  /* on ne traverse pas les autres tanks */
      const dx=o.x-b.x,dz=o.z-b.z,d=Math.hypot(dx,dz);if(d<TK.R*2&&d>1e-4){o.x=b.x+dx/d*TK.R*2;o.z=b.z+dz/d*TK.R*2;}}
  }
  /* les quilles-roquettes : tout le monde les fait voler pareil ; chacun juge les impacts sur son tank */
  for(const r of tk.roquettes){
    r.age+=dt;r.x+=r.dx*r.v*dt;r.z+=r.dz*r.v*dt;
    if(r.boum)continue;
    if(dansMur(r.x,r.z,tk.murs,.05)||Math.abs(r.x)>TK.A||Math.abs(r.z)>TK.A){exploser(r);continue;}
    /* c'est le tireur qui juge, d'après ce qu'il voit : si la roquette passe sur un tank à son écran, elle le touche */
    if(r.de===moi)for(const [i,b] of tk.j.entries()){
      if(!b||b.mort||(i===moi&&r.age<.5))continue;
      if(Math.hypot(r.x-b.x,r.z-b.z)<TK.TOUCHE){evenement({e:'touche',id:r.id,q:i,x:r2(r.x),z:r2(r.z)});break;}
    }
  }
  tk.roquettes=tk.roquettes.filter(r=>!(r.boum&&r.age-r.boum>.6)&&r.age<6);
  if(arbitre()){
    const vivants=tk.j.map((a,i)=>a&&!a.mort?i:-1).filter(i=>i>=0),total=tk.j.filter(Boolean).length;
    if(total>1&&vivants.length<=1)terminer(vivants.length?{q:vivants}:{lanceur:false,q:[],raison:'personne'});
    else if(total===1&&vivants.length===0)terminer({q:[],raison:'personne'});
    else if(R.duree>0&&t>=R.duree){
      const max=Math.max(...vivants.map(i=>tk.j[i].vies));
      terminer({q:vivants.filter(i=>tk.j[i].vies===max)});
    }
  }
}
function exploser(r){
  r.boum=r.age;r.v=0;
  const h={vx:r.dx*4,vz:-r.dz*4};
  eclabousser(r.x,-r.z,h,false,['BOUM !','BLAM !','PAF !'][Math.floor(Math.random()*3)],.5,false);
  bip(70,.4,'sawtooth',.25,.4);
}
function tirerTank(){
  const moi=moiTK(),o=tk.j[moi];if(!o||o.mort||etat!=='jeu'||t-tk.dernierTir<1/tk.R.tir)return;
  tk.dernierTir=t;const d=[Math.sin(o.tourelle),Math.cos(o.tourelle)];
  evenement({e:'tir',id:moi*10000+(++tk.compte),x:r2(o.x+d[0]*1.05),z:r2(o.z+d[1]*1.05),dx:r2(d[0]*1000)/1000,dz:r2(d[1]*1000)/1000});
}
function evTanks(de,m,hote){
  if(m.e==='tir'){
    if(tk.roquettes.some(r=>r.id===m.id))return;
    const l=Math.hypot(m.dx,m.dz)||1;
    tk.roquettes.push({id:m.id,de,x:m.x,z:m.z,dx:m.dx/l,dz:m.dz/l,v:tk.R.vitR,age:0,boum:0});
    const a=tk.j[de];if(a)a.recul=.25;
    bip(140,.3,'sawtooth',.15,2.2);
  }else if(m.e==='touche'){
    if(tk.touchees.has(m.id))return;tk.touchees.add(m.id);  /* une roquette ne touche qu'une fois */
    const a=tk.j[m.q],r=tk.roquettes.find(x=>x.id===m.id);
    if(r&&!r.boum){r.x=m.x;r.z=m.z;exploser(r);}
    if(a&&!a.mort){a.vies=Math.max(0,a.vies-1);a.choc=.5;
      if(a.vies<=0){a.mort=true;a.tombe=0;crier(a.x,-a.z,'KAPUT !');}
      if(m.q===moiTK())bip(90,.5,'square',.2,.5);majHudTanks();}
  }
}
const recusTK={};
function paquetTanks(){const o=tk.j[moiTK()];return o?{x:r2(o.x),z:r2(o.z),c:r2(o.cap),t:r2(o.tourelle),v:o.vies}:null;}
function appliquerPaquetTanks(i,p){
  const a=tk.j[i];if(!a||!p||i===moiTK())return;
  a.cible={x:p.x,z:p.z,cap:p.c,tourelle:p.t};
  if(p.v<a.vies){a.vies=p.v;if(a.vies<=0&&!a.mort){a.mort=true;a.tombe=0;}majHudTanks();}
}
JEUX.tanks={
  nom:'Tanks',role:null,cache:true,  /* en pause : pas dans le menu pour l'instant */
  resume:'Chacun son tank de papier et ses trois bandes de vie. On se tire des quilles-roquettes ; le dernier debout gagne.',
  aide:{tous:'Flèches : avancer et tourner ; souris : viser ; clic : tirer une quille-roquette. Cache-toi derrière les blocs.'},
  lumiere:{c:[0,0,0],o:[-22,22,-22,22,2,80]},
  sol:(x,z)=>0,
  decor:decorTanks,lots:lotsTanks,demarrer:demarrerTanks,simuler:simulerTanks,ev:evTanks,
  clic(b){if(b===0)tirerTank();},
  souris(dx,dy){tk.lacet-=dx*.0026;tk.tangage=borne(tk.tangage+dy*.002,0,1.1);},
  camera(v,asp){
    const o=tk.j[moiTK()];
    if(!o||o.mort){  /* éliminé : vue plongeante qui tourne au-dessus de l'arène */
      const a=horloge*.12;return {oeil:[Math.sin(a)*TK.A*.62,TK.A*.55,Math.cos(a)*TK.A*.62],cible:[0,0,0],fov:55*RAD};
    }
    const f=[Math.sin(tk.lacet),Math.cos(tk.lacet)],c=Math.cos(tk.tangage),s=Math.sin(tk.tangage),loin=4.6;
    return {oeil:[o.x-f[0]*loin*c,1.4+loin*s,o.z-f[1]*loin*c],cible:[o.x+f[0]*3,.6,o.z+f[1]*3],
      fov:borne(2*Math.atan(Math.tan(30*RAD)/Math.max(asp,1)),50*RAD,80*RAD)};
  },
  paquet:paquetTanks,
  recuPos(i,p){recusTK[i]=p;appliquerPaquetTanks(i,p);},
  etatHote(){return {p:tk.j.map((a,i)=>!a?0:i===moiTK()?paquetTanks():recusTK[i]||null)};},
  recuEtat(j){if(j&&j.p)j.p.forEach((p,i)=>{if(p)appliquerPaquetTanks(i,p);});},
  scenographie:scenoTanks,
  etiquettes(){return tk.j.map((a,i)=>a&&i!==moiTK()?{p:[a.x,1.45,a.z],nom:nomJoueur(i),hors:a.mort}:null).filter(Boolean);},
  majHud(){majHudTanks();},
  surimpression(){const s=$('astuce-tk');if(s)s.hidden=document.pointerLockElement===cv;},
  fin(g){
    if(!g.q||!g.q.length)return {titre:['Match','nul'],msg:'Tous les tanks sont détruits.',n:0,unite:'survivant'};
    const n=tk.j[g.q[0]]?tk.j[g.q[0]].vies:0;
    return {titre:g.q.length>1?['Ex æquo','!']:[nomJoueur(g.q[0]),'gagne'],
      msg:g.q.map(nomJoueur).join(' et ')+(g.q.length>1?' finissent':' finit')+' avec '+n+' vie'+(n>1?'s':'')+'.',n,unite:n>1?'vies':'vie'};
  }
};
function majHudTanks(){
  const h=$('hud');if(jeu!=='tanks')return;
  const o=tk.j[moiTK()],vivants=tk.j.filter(a=>a&&!a.mort).length,total=tk.j.filter(Boolean).length;
  const bandes=o?Array.from({length:tk.R.vies},(_,k)=>'<span class="etiq bande'+(k<o.vies?'':' perdue')+'"></span>').join(''):'';
  const html='<span class="etiq'+(o&&o.mort?' noir':'')+'">'+(o?(o.mort?'Détruit':'Vies'):'')+'</span>'+bandes
    +(tk.R.duree>0?'<span class="chrono"></span>':'')+'<span class="etiq blanc">Debout '+vivants+'/'+total+'</span>'
    +'<span class="etiq noir" id="astuce-tk">Clique pour prendre la souris</span>';
  if(h._html!==html){h.innerHTML=html;h._html=html;}
}
/* ---------- dessin : un tank de papier blanc, chenilles, tourelle, tube ; bandes rouges = vies ---------- */
function scenoTanks(L,dt){
  for(const [i,a] of tk.j.entries()){
    if(!a)continue;
    const ecrase=a.mort?1-.55*a.tombe:1,tremble=a.choc>0?Math.sin(horloge*60)*.04*a.choc:0;
    const base=M.tout(M.tr(a.x+tremble,0,a.z),M.ry(a.cap),M.rz(a.mort?.35*a.tombe:0),M.ech(1,ecrase,1));
    const P=m=>M.mul(base,m),blanc=[.965,.958,.945],gris=[.84,.83,.81];
    const piece=(m,col)=>{const w=P(m);ajouter(L.tank,w,col,0);ajouter(L.tankC,w,C_NOIR,7,.01);};
    piece(M.trs(0,.36,0,.86,.34,1.16),blanc);  /* caisse */
    for(const c of [-1,1]){piece(M.trs(c*.5,.2,0,.2,.34,1.28),gris);  /* chenilles, avec des crans qui défilent */
      for(let k=0;k<6;k++){const z=((k/6+a.chenille*.4)%1-.5)*1.2;ajouter(L.tank,P(M.trs(c*.61,.2,z,.02,.3,.05)),C_NOIR,4);}}
    /* les vies : des bandes de scotch rouge autour de la caisse */
    for(let k=0;k<a.vies;k++)ajouter(L.tank,P(M.trs(0,.37,-.36+k*.24,.88,.36,.1)),[.82,.06,.06],0);
    /* tourelle et tube, tournés vers la visée */
    const tb=M.tout(M.tr(a.x+tremble,.54*ecrase,a.z),M.ry(a.tourelle),M.rz(a.mort?.5*a.tombe:0));
    const w=M.mul(tb,M.trs(0,.16,-.05,.56,.28,.62));ajouter(L.tank,w,blanc,0);ajouter(L.tankC,w,C_NOIR,7,.01);
    const recul=a.recul?(a.recul=Math.max(0,a.recul-dt))*.6:0;
    ajouter(L.tube,M.mul(tb,segment([0,.2,.2-recul],[0,.2,1.0-recul],.075)),blanc,0);
    /* deux yeux sur la tourelle, pour qu'on sache que c'est quelqu'un */
    for(const c of [-1,1]){const o=M.pt(tb,[c*.12,.27,.24]);ajouter(L.yeux,M.trs(o[0],o[1],o[2],.06,.065,.05),[1,1,1],5);
      const f=[Math.sin(a.tourelle),0,Math.cos(a.tourelle)];
      if(a.mort)ajouter(L.croix,M.tout(M.tr(o[0]+f[0]*.04,o[1],o[2]+f[2]*.04),M.ry(a.tourelle),M.rz(.785),M.ech(.07,.016,.01)),C_NOIR,4);
      else ajouter(L.yeux,M.trs(o[0]+f[0]*.04,o[1],o[2]+f[2]*.04,.03,.03,.03),C_NOIR,5);}
  }
  /* les quilles-roquettes, couchées, et leur flamme de papier découpé qui frétille */
  for(const r of tk.roquettes){
    if(r.boum)continue;
    const a=Math.atan2(r.dx,r.dz),base=M.tout(M.tr(r.x,TK.H_TUBE,r.z),M.ry(a),M.rx(Math.PI/2),M.ech(1.05,1.05,1.05));
    ajouter(L.quilles,base,[.985,.982,.975],2,0);ajouter(L.contours,base,C_NOIR,7,.0095);
    const queue=M.tout(M.tr(r.x,TK.H_TUBE,r.z),M.ry(a));
    [[.055,.24,[.86,.05,.05]],[.04,.17,[.97,.6,.1]],[.025,.11,[.98,.97,.94]]].forEach(([ray,lg,col],k)=>{
      const fr=1+.35*Math.sin(horloge*40+k*2+r.id);
      const m=M.mul(queue,M.tout(M.tr(0,0,-.31),M.rx(-Math.PI/2),M.rz(horloge*8*(k%2?1:-1)),M.ech(ray,lg*fr,ray)));
      ajouter(L.flamme,m,col,4);if(k===0)ajouter(L.flammeC,m,C_NOIR,7,.008);
    });
  }
}
