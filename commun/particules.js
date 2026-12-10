/* Moteur particulaire des changements d'état (modèle particulaire, 1re secondaire).
   Utilisé par « Les changements d'état » et réutilisable dans toute animation (ex. l'eau qui bout).
   Inclure : <script src="../commun/particules.js"></script>

   Principe (Allô Prof, « Les changements d'état ») :
   - solide : molécules très rapprochées, à des places fixes, qui vibrent sur place;
   - liquide : molécules rapprochées qui glissent les unes sur les autres;
   - gaz : molécules éloignées, rapides, qui remplissent tout le contenant;
   - plus la température est haute, plus elles bougent vite;
   - pendant un changement d'état, la température reste constante (plateau) : l'énergie sert à changer l'état.
   La température et la part de chaque état viennent de l'énergie reçue (courbe de chauffage réelle de la substance).

   Utilisation rapide :
     const sim = Particules.creer({substance:'eau', etat:'L', T:20});   // 'S', 'L' ou 'G'
     sim.puissance = 40;               // J par gramme par seconde (+ chauffe, − refroidit, 0 rien)
     // à chaque image :
     sim.etape(dt);                    // dt en secondes (multiplier pour accélérer)
     sim.dessiner(ctx, x, y, w, h);    // dessine les molécules dans ce rectangle (garde les proportions)
     sim.T, sim.compte(), sim.changement   // température (°C), {S,L,G}, nom du changement en cours ou null
   Mode « libre » (sans courbe) : sim.fixer({T:100, S:0, L:.4, G:.6}) impose la température et la part de chaque état.
   Dessin d'une molécule seule (légende) : Particules.molecule(ctx, 'eau', x, y, angle, echelle).
   Loupe circulaire en une ligne : Particules.loupe(ctx, cx, cy, R, T, {id:'eau', vapeur:0.3, sombre:true}) (voir plus bas). */
(function(){
"use strict";
const ATOMES={
 H:{nom:"Hydrogène",c:["#ffffff","#e6eaf0","#a6aebb"]},
 O:{nom:"Oxygène",c:["#ffaaa2","#e2392f","#8c150f"]},
 C:{nom:"Carbone",c:["#8d949f","#3b4048","#14171c"]}};
/* Substances : vraies températures (°C, pression normale) et vraies énergies (J/g, J/g·°C). */
const SUBST={
 eau:{nom:"Eau",formule:"H₂O",d0:24,Tmin:-30,Tmax:130,Tf:0,Teb:100,cs:2.1,cl:4.18,cg:2.0,Lf:334,Lv:2260,
  atomes:[["O",-3.8,0,5.8],["H",3.9,9.85,3.8],["H",3.9,-9.85,3.8]],liens:[[0,1,1],[0,2,1]]},
 co2:{nom:"Dioxyde de carbone",formule:"CO₂",d0:31,Tmin:-110,Tmax:-40,Tsub:-78.5,cs:1.25,cg:0.8,Ls:571,
  atomes:[["O",-11.8,0,5.0],["O",11.8,0,5.0],["C",0,0,5.4]],liens:[[2,0,2],[2,1,2]]}};
const NOMS={SL:"Fusion",LS:"Solidification",LG:"Vaporisation",GL:"Condensation liquide",SG:"Sublimation",GS:"Condensation solide"};
const ABSORBE={SL:true,LG:true,SG:true,LS:false,GL:false,GS:false};

/* ---- Courbe de chauffage : énergie (J/g) → température et part de chaque état ---- */
function segments(s){
 const L=[];
 if(s.Teb!=null){
  L.push({e:"S",c:s.cs,T0:s.Tmin,T1:s.Tf},{de:"S",vers:"L",lat:s.Lf,T:s.Tf},{e:"L",c:s.cl,T0:s.Tf,T1:s.Teb},{de:"L",vers:"G",lat:s.Lv,T:s.Teb},{e:"G",c:s.cg,T0:s.Teb,T1:s.Tmax});
 }else{
  L.push({e:"S",c:s.cs,T0:s.Tmin,T1:s.Tsub},{de:"S",vers:"G",lat:s.Ls,T:s.Tsub},{e:"G",c:s.cg,T0:s.Tsub,T1:s.Tmax});
 }
 let q=0;for(const g of L){g.Q0=q;q+=g.lat!=null?g.lat:g.c*(g.T1-g.T0);g.Q1=q}
 return L}
function lire(segs,Q){
 const f={S:0,L:0,G:0};
 for(const g of segs){if(Q<=g.Q1||g===segs[segs.length-1]){
  if(g.lat!=null){const x=Math.max(0,Math.min(1,(Q-g.Q0)/g.lat));f[g.de]=1-x;f[g.vers]=x;return{T:g.T,f,plateau:g,x}}
  f[g.e]=1;return{T:g.T0+Math.max(0,Q-g.Q0)/g.c,f,plateau:null}}}}
function energie(segs,T,etat){ // énergie pour une température et un état de départ
 for(const g of segs){
  if(g.lat!=null){if(Math.abs(T-g.T)<1e-9){if(etat===g.de)return g.Q0;if(etat===g.vers)return g.Q1}continue}
  if(T>=g.T0-1e-9&&T<=g.T1+1e-9&&(!etat||etat===g.e))return g.Q0+(T-g.T0)*g.c}
 const p=segs[0],d=segs[segs.length-1];return T<p.T0?0:d.Q1}

/* ---- Vitesse d'agitation (exagérée pour qu'on voie la différence) ---- */
function agitation(s,etat,T){
 const Tb=s.Teb!=null?s.Tf:s.Tsub,Th=s.Teb!=null?s.Teb:s.Tsub,cl=x=>Math.max(0,Math.min(1,x));
 if(etat==="S")return 12+32*cl((T-s.Tmin)/(Tb-s.Tmin));
 if(etat==="L")return 36+18*cl((T-Tb)/(Th-Tb));
 return 165+90*cl((T-Th)/(s.Tmax-Th))}

const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};

function creer(o={}){
 const s=SUBST[o.substance||"eau"],d0=s.d0;
 const n=o.n||156,cols=o.cols||13,rows=Math.ceil(n/cols);
 const W=o.largeur||d0*22,H=o.hauteur||d0*17;
 const segs=segments(s),Qmax=segs[segs.length-1].Q1;
 /* Places du solide : réseau régulier, rempli du bas vers le haut et du centre vers les côtés */
 const dy=d0*.88,sites=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const x=W/2+(c-(cols-1)/2)*d0+(r%2?d0/4:-d0/4),y=H-d0/2-1-r*dy;
  sites.push({x,y,r,c,a:s.atomes.length===3&&s.Teb==null?((r+c)%2?.7:-.7):((r%2)?Math.PI*.15:-Math.PI*.15),occ:null})}
 sites.sort((a,b)=>a.r-b.r||Math.abs(a.x-W/2)-Math.abs(b.x-W/2));
 sites.forEach((p,i)=>p.i=i);
 const voisinsSite=p=>sites.filter(q=>q!==p&&Math.hypot(q.x-p.x,q.y-p.y)<d0*1.2);
 sites.forEach(p=>p.v=voisinsSite(p));

 const sim={substance:s,n,W,H,d0,Qmax,segs,puissance:0,mode:"courbe",T:o.T??20,Q:0,cibles:{S:0,L:0,G:0},
  changement:null,cle:null,absorbe:null,dir:0,temps:0,mols:[],sites};

 function placer(etat){
  sim.mols=[];sites.forEach(p=>p.occ=null);
  const colsL=Math.floor((W-4)/(d0*1.02));
  for(let i=0;i<n;i++){
   const m={x:0,y:0,vx:0,vy:0,a:Math.random()*6.28,w:0,e:etat,site:null,k:1,bulle:false,rr:.9+Math.random()*.2};
   if(etat==="S"){const p=sites[i];m.site=p;p.occ=m;m.x=p.x;m.y=p.y;m.a=p.a}
   else if(etat==="L"){const r=Math.floor(i/colsL),c=i%colsL;m.x=(W-colsL*d0*1.02)/2+(c+.5)*d0*1.02+(r%2?d0*.25:0);m.y=H-d0/2-2-r*d0*.9}
   else{let ok=false,k=0;while(!ok&&k++<200){m.x=d0/2+Math.random()*(W-d0);m.y=d0/2+Math.random()*(H-d0);ok=sim.mols.every(q=>Math.hypot(q.x-m.x,q.y-m.y)>d0*1.1)}}
   const v=agitation(s,etat,sim.T);m.vx=gauss()*v;m.vy=gauss()*v;sim.mols.push(m)}
 }
 sim.reinitialiser=function(etat,T){
  sim.T=T;sim.Q=energie(segs,T,etat);placer(etat);sim.temps=0;sim.dir=0;sim.changement=null;sim.cle=null;sim.absorbe=null;
  const l=lire(segs,sim.Q);sim.cibles=compteCible(l.f)};
 sim.fixer=function(c){sim.mode="libre";if(c.T!=null)sim.T=c.T;const t=(c.S||0)+(c.L||0)+(c.G||0)||1;
  sim.cibles=compteCible({S:(c.S||0)/t,L:(c.L||0)/t,G:(c.G||0)/t})};
 sim.suivreCourbe=function(){sim.mode="courbe"};
 sim.lireCourbe=Q=>lire(segs,Q);
 sim.compte=function(){const c={S:0,L:0,G:0};for(const m of sim.mols)c[m.e]++;return c};
 function compteCible(f){const S=Math.round(f.S*n),G=Math.round(f.G*n);return{S,G,L:n-S-G}}

 /* ---- Changements d'état : quelles molécules changent ---- */
 function libreSite(){for(const p of sites)if(!p.occ)return p;return null}
 function plusProche(etat,x,y){let b=null,bd=1e18;for(const m of sim.mols){if(m.e!==etat)continue;const d=(m.x-x)**2+(m.y-y)**2;if(d<bd){bd=d;b=m}}return b}
 function quitterSolide(vers){ // la molécule la plus exposée (en haut, peu de voisines) quitte le réseau
  let b=null,bs=-1;
  for(const m of sim.mols){if(m.e!=="S")continue;const p=m.site,lib=p.v.filter(q=>!q.occ).length+(6-p.v.length);
   const sc=lib*4+p.r+Math.random()*2.5;if(sc>bs){bs=sc;b=m}}
  if(!b)return 0;b.site.occ=null;b.site=null;b.e=vers;
  if(vers==="G"){const v=agitation(s,"G",sim.T);b.vy=-Math.abs(gauss()*v)-v*.5;b.vx=gauss()*v}
  return 1}
 function rejoindreSolide(de){const p=libreSite();if(!p)return 0;const m=plusProche(de,p.x,p.y);if(!m)return 0;
  m.e="S";m.site=p;p.occ=m;m.k=0;m.bulle=false;return 1}
 function vaporiser(nb){ // ébullition : une bulle de vapeur naît au fond; parfois une molécule de la surface s'échappe
  const L=sim.mols.filter(m=>m.e==="L");if(!L.length)return 0;
  if(Math.random()<.55||L.length<10){let b=null;for(const m of L)if(!b||m.y<b.y)b=m;b.e="G";b.vy=-agitation(s,"G",sim.T);return 1}
  L.sort((a,b)=>b.y-a.y);const graine=L[Math.floor(Math.random()*Math.max(1,L.length*.3))];
  const pres=L.slice().sort((a,b)=>((a.x-graine.x)**2+(a.y-graine.y)**2)-((b.x-graine.x)**2+(b.y-graine.y)**2)).slice(0,Math.min(4,Math.max(2,nb+1)));
  for(const m of pres){m.e="G";m.bulle=true}return pres.length}
 function condenser(){let b=null;for(const m of sim.mols)if(m.e==="G"&&(!b||m.y>b.y))b=m;if(!b)return 0;b.e="L";b.bulle=false;return 1}
 function convertir(maxi){
  const c=sim.compte(),t=sim.cibles;let fait=0;
  while(fait<maxi){
   let ok=0;
   if(c.S>t.S){const v=t.L>c.L||c.G>=t.G?"L":"G";ok=quitterSolide(v);if(ok){c.S--;c[v]++}}
   else if(c.S<t.S){const de=c.L>t.L||!c.G?"L":"G";ok=rejoindreSolide(de);if(ok){c.S++;c[de]--}}
   else if(c.G>t.G){ok=condenser();if(ok){c.G--;c.L++}}
   else if(c.G<t.G){const k=vaporiser(t.G-c.G);if(k){ok=1;c.G+=k;c.L-=k;fait+=k-1}}
   if(!ok)break;fait++}
 }

 /* ---- Mouvement ---- */
 const KR=16000,KA=3400,KS=2600,G_L=1100,FLOT=3200,rc=d0*1.7;
 function sousEtape(h){
  const M=sim.mols,N=M.length;
  for(const m of M){m.fx=0;m.fy=0;m.nl=0}
  for(let i=0;i<N;i++){const a=M[i];for(let j=i+1;j<N;j++){const b=M[j];
   const dx=b.x-a.x,dy=b.y-a.y;if(dx>rc||dx<-rc||dy>rc||dy<-rc)continue;
   const r2=dx*dx+dy*dy;if(r2>rc*rc)continue;const r=Math.sqrt(r2)||.01,ux=dx/r,uy=dy/r;
   const gA=a.e==="G",gB=b.e==="G";
   if(gA&&!gB&&b.e==="L"&&r<d0*1.4)a.nl++;if(gB&&!gA&&a.e==="L"&&r<d0*1.4)b.nl++;
   const bul=(gA&&a.bulle&&b.e==="L")||(gB&&b.bulle&&a.e==="L");
   const rmin=bul?d0*1.3:(gA||gB?d0*.9:a.e==="L"||b.e==="L"?d0*(a.rr+b.rr)*.49:d0*.98);
   let f=0;
   if(r<rmin)f=-KR*(rmin-r);
   else if(!gA&&!gB&&!(a.e==="S"&&b.e==="S")&&r<d0*1.4)f=KA*Math.sin(Math.PI*(r-rmin)/(d0*1.4-rmin));
   if(f){a.fx+=f*ux;a.fy+=f*uy;b.fx-=f*ux;b.fy-=f*uy}}}
  // le liquide s'étale : une colonne plus haute que sa voisine pousse vers elle (pression)
  const nb=Math.max(1,Math.floor(W/d0)),surf=new Array(nb).fill(H);
  for(const m of M)if(m.e==="L"){const b=Math.min(nb-1,Math.max(0,Math.floor(m.x/W*nb)));if(m.y<surf[b])surf[b]=m.y}
  for(const m of M)if(m.e==="L"){const b=Math.min(nb-1,Math.max(0,Math.floor(m.x/W*nb)));
   const g=b>0?surf[b-1]:-1e9,d=b<nb-1?surf[b+1]:-1e9; // plus grand y = surface plus basse
   if(m.y<surf[b]+d0*1.5){const pg=g-m.y,pd=d-m.y;if(pg>d0*.4&&pg>=pd)m.fx-=Math.min(4000,pg*130);else if(pd>d0*.4)m.fx+=Math.min(4000,pd*130)}}
  for(const m of M){
   const v=agitation(s,m.e,sim.T);let gam;
   if(m.e==="S"){m.k=Math.min(1,m.k+h*1.6);const p=m.site;m.fx-=KS*m.k*(m.x-p.x);m.fy-=KS*m.k*(m.y-p.y);gam=9;
    if(m.k<1){m.fx-=m.vx*6;m.fy-=m.vy*6}}
   else if(m.e==="L"){m.fy+=G_L;gam=1.5}
   else{if(m.bulle&&m.nl<1)m.bulle=false;if(m.nl>=2||m.bulle)m.fy-=FLOT;gam=.6}
   const sq=v*Math.sqrt(2*gam*h);
   m.vx+=(m.fx-gam*m.vx)*h+sq*gauss();m.vy+=(m.fy-gam*m.vy)*h+sq*gauss();
   const sp=Math.hypot(m.vx,m.vy),cap=900;if(sp>cap){m.vx*=cap/sp;m.vy*=cap/sp}
   m.x+=m.vx*h;m.y+=m.vy*h;
   const R=d0*.5;
   if(m.x<R){m.x=R;m.vx=Math.abs(m.vx)}else if(m.x>W-R){m.x=W-R;m.vx=-Math.abs(m.vx)}
   if(m.y<R){m.y=R;m.vy=Math.abs(m.vy)}else if(m.y>H-R){m.y=H-R;m.vy=-Math.abs(m.vy)}
   // rotation : vibre autour de l'orientation du réseau dans le solide, tourne librement sinon
   if(m.e==="S"){let da=m.site.a-m.a;da=Math.atan2(Math.sin(da),Math.cos(da));m.w+=(da*60*m.k-m.w*10)*h+v*.06*Math.sqrt(h)*gauss()}
   else{const vw=v/d0*1.2;m.w+=-m.w*1.5*h+vw*Math.sqrt(3*h)*gauss()}
   m.a+=m.w*h}
 }

 sim.etape=function(dt){
  dt=Math.min(dt,.5);if(dt<=0)return;
  sim.temps+=dt;
  if(sim.mode==="courbe"){
   const dQ=sim.puissance*dt;sim.Q=Math.max(0,Math.min(Qmax,sim.Q+dQ));
   if(dQ>0)sim.dir=1;else if(dQ<0)sim.dir=-1;
   const l=lire(segs,sim.Q);sim.T=l.T;sim.cibles=compteCible(l.f);
   if(l.plateau&&l.x>0&&l.x<1&&sim.dir){const k=sim.dir>0?l.plateau.de+l.plateau.vers:l.plateau.vers+l.plateau.de;
    sim.cle=k;sim.changement=NOMS[k];sim.absorbe=ABSORBE[k];if(sim.puissance===0){sim.changement=null;sim.cle=null;sim.absorbe=null}}
   else{sim.changement=null;sim.cle=null;sim.absorbe=null}
  }
  convertir(Math.max(2,Math.ceil(dt*60)));
  const h=1/240,ns=Math.min(40,Math.ceil(dt/h));for(let i=0;i<ns;i++)sousEtape(dt/ns);
 };

 /* ---- Dessin ---- */
 sim.dessiner=function(ctx,x,y,w,h,opt={}){
  const k=Math.min(w/W,h/H),ox=x+(w-W*k)/2,oy=y+(h-H*k)/2;
  const sombre=opt.sombre??matchMedia("(prefers-color-scheme: dark)").matches;
  // bulles de vapeur dans le liquide
  ctx.fillStyle=sombre?"rgba(200,225,255,.16)":"rgba(255,255,255,.55)";
  for(const m of sim.mols)if(m.e==="G"&&(m.bulle||m.nl>=2)){ctx.beginPath();ctx.arc(ox+m.x*k,oy+m.y*k,d0*.78*k,0,7);ctx.fill()}
  for(const m of sim.mols){const g=opt.pale&&opt.pale(m);if(g)ctx.globalAlpha=.25;molecule(ctx,o.substance||"eau",ox+m.x*k,oy+m.y*k,m.a,k,sombre);if(g)ctx.globalAlpha=1}
  return {k,ox,oy}};

 sim.reinitialiser(o.etat||"S",o.T??(o.etat==="G"?(s.Teb??s.Tsub)+10:o.etat==="L"?20:s.Tmin+10));
 return sim}

function molecule(ctx,sub,x,y,a,k,sombre){ // boules et bâtonnets, comme le simulateur de molécules
 const s=SUBST[sub],c=Math.cos(a),sn=Math.sin(a);
 const P=s.atomes.map(([el,ax,ay,r])=>[el,x+(ax*c-ay*sn)*k,y+(ax*sn+ay*c)*k,r*k]);
 ctx.fillStyle=sombre?"rgba(0,0,0,.4)":"rgba(30,50,90,.2)";
 for(const [,px,py,R] of P){ctx.beginPath();ctx.arc(px+R*.12,py+R*.22,R,0,7);ctx.fill()}
 ctx.strokeStyle=sombre?"#c3cad6":"#8b94a3";ctx.lineCap="round";
 for(const [i,j,o] of s.liens){const A=P[i],B=P[j],dx=B[1]-A[1],dy=B[2]-A[2],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
  const offs=o===1?[0]:[-1.35*k,1.35*k];ctx.lineWidth=(o===1?2.1:1.5)*k;
  for(const f of offs){ctx.beginPath();ctx.moveTo(A[1]+nx*f,A[2]+ny*f);ctx.lineTo(B[1]+nx*f,B[2]+ny*f);ctx.stroke()}}
 for(const [el,px,py,R] of P){const col=ATOMES[el].c;
  const g=ctx.createRadialGradient(px-R*.35,py-R*.4,R*.08,px,py,R);g.addColorStop(0,col[0]);g.addColorStop(.55,col[1]);g.addColorStop(1,col[2]);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,R,0,7);ctx.fill()}
}

/* Loupe circulaire prête à l'emploi (ex. « l'eau qui bout » dans Les réactions chimiques).
   Particules.loupe(ctx, cx, cy, R, T, {id, substance, n, vapeur, sombre, fond})
   - T : température voulue (°C); les molécules s'y rendent en suivant la vraie courbe (plateaux compris);
   - vapeur : à la température d'ébullition, part de l'eau déjà vaporisée (0 à 1);
   - id : une loupe par id (garde ses molécules d'une image à l'autre). Aucun accès au DOM si « sombre » est donné. */
const LOUPES={};
function loupe(ctx,cx,cy,R,T,o={}){
 const id=o.id||"loupe",sub=o.substance||"eau",s=SUBST[sub],now=(typeof performance!=="undefined"?performance.now():Date.now())/1000;
 let L=LOUPES[id];
 if(!L||L.sub!==sub){const e=s.Teb!=null?(T<s.Tf?"S":T<s.Teb?"L":"G"):(T<s.Tsub?"S":"G");
  L=LOUPES[id]={sub,t:now,sim:creer({substance:sub,n:o.n||90,cols:o.cols||9,largeur:s.d0*14,hauteur:s.d0*14,etat:e,T})}}
 const sim=L.sim,segs=segments(s),dt=Math.min(.1,Math.max(0,now-L.t));L.t=now;
 const Tp=s.Teb!=null?s.Teb:s.Tsub,lat=s.Teb!=null?s.Lv:s.Ls;
 let cible=energie(segs,Math.min(T,s.Tmax),T<=Tp?(s.Teb!=null&&T>=s.Tf?"L":"S"):"G");
 if(Math.abs(T-Tp)<1e-6)cible=energie(segs,Tp,s.Teb!=null?"L":"S")+(o.vapeur||0)*lat;
 const d=cible-sim.Q;sim.puissance=Math.abs(d)<1?0:Math.sign(d)*Math.max(60,Math.abs(d)*1.5);
 if(Math.abs(d)<sim.puissance*dt*Math.sign(d))sim.puissance=d/dt;
 sim.etape(dt);
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.clip();
 if(o.fond){ctx.fillStyle=o.fond;ctx.fillRect(cx-R,cy-R,2*R,2*R)}
 sim.dessiner(ctx,cx-R,cy-R,2*R,2*R,{sombre:o.sombre});ctx.restore();return sim}

window.Particules={creer,molecule,loupe,SUBST,ATOMES,NOMS,ABSORBE,
 courbe:sub=>segments(SUBST[sub]),lire:(sub,Q)=>lire(segments(SUBST[sub]),Q),energie:(sub,T,e)=>energie(segments(SUBST[sub]),T,e),agitation};
})();
