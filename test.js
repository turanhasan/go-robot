// Robotu test et: mekanik çözüm + saha fiziği + sürüş paneli
import * as T from 'three';
import * as RM from './lib/rapier.js';
import {coz,TEKER} from './mekanik.js';
import {sahaKur,GR,KARO,HEDEF} from './saha.js';
import {Esnek,gerekli,sinir} from './esnek.js';
import {kabloAg,kabloSil,engeller} from './kablo.js';
const R=RM.default?.init?RM.default:RM,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ADIM=1/120,MOTOR=13;// MOTOR: rad/s, yaklaşık 125 devir/dk
let hazir=null;
export async function testBaslat(c){// c: {R3,C,O,kap,TUR,P}
  await(hazir??=R.init());
  const el=(t,o={},...k)=>{const e=document.createElement(t);for(const a in o)a==='on'?Object.entries(o.on).forEach(([n,f])=>e.addEventListener(n,f)):a in e?e[a]=o[a]:e.setAttribute(a,o[a]);e.append(...k);return e};
  const W=new R.World({x:0,y:-981/10*1,z:0});W.gravity.y=-981;W.numSolverIterations=8;W.timestep=ADIM;
  const sahne=new T.Scene();sahne.background=new T.Color('#cfe4ec');sahne.add(new T.HemisphereLight(0xffffff,0x8fa3ab,1.9));const gun=new T.DirectionalLight(0xffffff,1.5);gun.position.set(-300,900,400);sahne.add(gun);
  const saha=sahaKur(R,W,sahne);
  /* ---- robot ---- */
  const par=c.P.map(a=>({id:a.id,f:c.TUR[a.id].f,k:c.TUR[a.id],m:a.m.matrixWorld.clone(),kablo:a.kablo})),kut=new T.Box3();for(const a of par)kut.union(a.k.geo.boundingBox.clone().applyMatrix4(a.m));
  const say=S0=>{// yere değen tekerlekler
    const l=[];par.forEach((a,i)=>{const r=TEKER[a.f];if(!r)return;const n=V(0,0,1).transformDirection(a.m);if(Math.abs(n.y)>.2)return;const b=a.k.geo.boundingBox,m=V(0,0,(b.min.z+b.max.z)/2).applyMatrix4(a.m);l.push({i,r,n,p:m,alt:m.y-r})});const y=Math.min(...l.map(x=>x.alt));return l.filter(x=>x.alt<y+2.5)};
  let tk=say();const zem=tk.length?Math.min(...tk.map(t=>t.alt)):kut.min.y,or=V();{const g=tk.length?tk:[{p:kut.getCenter(V())}];for(const t of g)or.addScaledVector(t.p,1/g.length)}or.y=zem;
  const kay=new T.Matrix4().makeTranslation(-or.x,-or.y,-or.z);for(const a of par)a.m.premultiply(kay);tk=say();
  const S=coz(par),esn=(c.esnek||[]).map(x=>{const k=c.TUR[x.id];return{f:k.f,k,uc:x.uc.map(u=>({i:c.P.indexOf(u.a),p:u.p,d:u.d})),es:new Esnek(k.f,k,k.f==='468'?0xf26a21:0x25292c)}}).filter(x=>x.uc.every(u=>u.i>=0));
  const esUc=(x,m0)=>x.uc.map(u=>{const m=S.poz[S.kn[u.i]].clone().multiply(par[u.i].m);if(m0)m.premultiply(m0);return{p:u.p.clone().applyMatrix4(m),d:u.d.clone().transformDirection(m)}});
  S.carp.ekSinir=()=>esn.some(x=>gerekli(x.f,esUc(x))>sinir(x.f,x.k)+1);const beyin=par.find(a=>a.f==='6685');
  const cih=par.map((a,i)=>({a,i})).filter(x=>x.a.kablo),port={};for(const x of cih)port[x.a.kablo]=x;
  for(const t of tk){t.c=S.kn[t.i];t.g=V(0,1,0).clone();t.f=t.n.clone().cross(V(0,1,0)).normalize();t.yan=t.n.clone()}
  // motor -> tekerlek etkisi (küçük bir deneme dönüşüyle)
  const etki={};for(const m of S.motorlar){const D=S.duzenek.find(d=>d.mot.some(x=>x.motor===m.i));if(!D)continue;const s=D.coz(D.mot.map(x=>x.fi+(x.motor===m.i?.05*x.yon:0)));if(!s)continue;const e={v:V(),kol:0};for(const t of tk){const b=D.ix[t.c];if(b===undefined)continue;const w=s[b*3+2]/20/.05*Math.sign(D.n.dot(t.n));if(Math.abs(w)>.01){e.v.addScaledVector(t.f,w*t.r);t.surulen=true;e.tk=true}}
    if(!e.tk){const mo=D.mot.find(x=>x.motor===m.i);e.oran=Math.min(1,...D.g.filter(b=>b!==mo.mil&&S.kume[b].length>1).map(b=>Math.abs(s[D.ix[b]*3+2]/20/.05)).filter(x=>x>.02));const e0=D.s;D.uygula(s);let h=0;S.kume.forEach((k,ci)=>{if(ci)for(const i of k){const p=par[i].k.geo.boundingSphere.center.clone().applyMatrix4(par[i].m);h+=p.clone().applyMatrix4(S.poz[ci]).y-p.y}});D.uygula(e0);e.kol=h>=0?1:-1}etki[m.i]=e}
  // ön yön: göz sensörü > hareketli kolun tarafı
  let on=V(0,0,-1);const suruc=Object.values(etki).find(e=>e.tk);if(suruc)on=suruc.v.clone().normalize();else if(tk[0])on=tk[0].f.clone();
  {let ip=0;const g=par.find(a=>a.f==='6695');if(g)ip=V(0,1,0).transformDirection(g.m).dot(on);if(Math.abs(ip)<.3){ip=0;S.kume.forEach((k,ci)=>{if(ci&&!tk.some(t=>t.c===ci))for(const i of k)ip+=V().setFromMatrixPosition(par[i].m).dot(on)})}if(ip<0)on.negate()}
  const gv=W.createRigidBody(R.RigidBodyDesc.dynamic().setCanSleep(false).setCcdEnabled(true).setAngularDamping(1)),grup=new T.Group();sahne.add(grup);
  const kg=S.kume.map((k,ci)=>{const g=new T.Group();g.matrixAutoUpdate=false;for(const i of k){const m=new T.Mesh(par[i].k.geo,par[i].k.mat);m.matrixAutoUpdate=false;m.matrix.copy(par[i].m);g.add(m)}grup.add(g);return g});
  const tkK=[...new Set(tk.map(t=>t.c))].filter(c=>c),tkG={};for(const c of tkK){// her tekerlek takımı kendi mili üstünde dönen gerçek bir gövde
    const t=tk.find(t=>t.c===c),b=W.createRigidBody(R.RigidBodyDesc.dynamic().setCanSleep(false).setCcdEnabled(true)),p={x:t.p.x/10,y:t.p.y/10,z:t.p.z/10},j=W.createImpulseJoint(R.JointData.revolute(p,p,{x:t.n.x,y:t.n.y,z:t.n.z}),gv,b,true);j.setContactsEnabled(false);j.configureMotorModel(R.MotorModel.ForceBased);j.setMotorMaxForce?.(8e5);tkG[c]={b,j,t,p:t.p.clone(),surulen:tk.some(q=>q.c===c&&q.surulen),eski:0,isaret:(()=>{const D=S.duzenek.find(d=>d.ix[c]!==undefined);return D?Math.sign(D.n.dot(t.n)):1})()}}
  const kolG=S.kume.map((k,ci)=>ci&&!tkG[ci]?W.createRigidBody(R.RigidBodyDesc.kinematicPositionBased()):null),yok=[];
  const bv=v=>({x:v.x/10,y:v.y/10,z:v.z/10}),bq=q=>({x:q.x,y:q.y,z:q.z,w:q.w}),ay=m=>{const p=V(),q=new T.Quaternion();m.decompose(p,q,V());return[p,q]};
  // çarpışma: her parçanın kendi biçimi (dışbükey gövdeler); boşluklar gerçekten boştur
  const SURT=.45,OZK={6685:1,6686:1.7,6690:1.2,6695:1,6696:1.6,6702:1};par.forEach((a,i)=>{const ci=S.kn[i],silindir=TEKER[a.f]||a.f==='2182'||a.f==='2191'||a.f==='2181';if(!ci&&['2260','468','430','438','124','2234','2238','2221'].includes(a.f))return;
    const l=silindir?[null]:a.k.cg;for(const h of l){const m=a.m.clone();let d;if(silindir){const r=a.k.max[0],y=(a.k.max[2]-a.k.min[2])/2;m.multiply(new T.Matrix4().makeTranslation(0,0,(a.k.min[2]+a.k.max[2])/2)).multiply(new T.Matrix4().makeRotationX(Math.PI/2));d=()=>R.ColliderDesc.cylinder(y/10,(r-.2)/10)}else{const n=Float32Array.from(h,v=>v/10);d=()=>R.ColliderDesc.convexHull(n)}
      const [p,q]=ay(m),kur=(g,gr,f)=>{const c=d();return c?W.createCollider(c.setTranslation(p.x/10,p.y/10,p.z/10).setRotation(bq(q)).setCollisionGroups(gr).setFriction(f).setDensity(tkG[ci]?4:OZK[a.f]||.55),g)/* çok hafif teker eklem hesabını kararsızlaştırır */:null};
      if(tkG[ci])kur(tkG[ci].b,GR.sasi,a.f==='1383'?1.1:TEKER[a.f]?.3:.3);else if(!ci)kur(gv,GR.sasi,.2);else{kur(kolG[ci],GR.kol,SURT);const y=kur(gv,GR.yoklama,.2);if(y)yok.push({c:y,ci,m})}}});
  /* mıknatıs, göz, LED */
  const mik=[];par.forEach((a,i)=>{if(a.f==='6696')mik.push({i,el:true,p:V(0,13.5,0),d:V(0,1,0)});if(a.f.startsWith('3167')){// kalıcı mıknatıs: kolun yuvarlak ucu
      const g=a.k.geo.attributes.position;let x=0,n=0;for(let j=0;j<g.count;j++)if(Math.hypot(g.getY(j),g.getZ(j))>8.5){x+=g.getX(j);n++}x/=n||1;const uz=Math.abs(x-a.k.min[0])<Math.abs(x-a.k.max[0])?-1:1;mik.push({i,p:V(uz<0?a.k.min[0]:a.k.max[0],0,0),d:V(uz,0,0)})}});
  const dunya=(i,p)=>p.clone().applyMatrix4(par[i].m).applyMatrix4(S.poz[S.kn[i]]).applyMatrix4(grup.matrixWorld),yonD=(i,d)=>d.clone().transformDirection(par[i].m).transformDirection(S.poz[S.kn[i]]).transformDirection(grup.matrixWorld);
  const goz=port.G,led=['1','2','3','4'].map(p=>port[p]).find(x=>x?.a.f==='6702'),ben=new Set();for(const g of [gv,...kolG])if(g)for(let i=0;i<g.numColliders();i++)ben.add(g.collider(i).handle);
  const isinla=(o,d,L)=>{const h=W.castRay(new R.Ray(bv(o),{x:d.x,y:d.y,z:d.z}),L/10,true,undefined,undefined,undefined,undefined,k=>!ben.has(k.handle));return h?{L:(h.timeOfImpact??h.toi)*10,k:h.collider}:null};
  const AD={kirmizi:'kırmızı',yesil:'yeşil',acikyesil:'yeşil',mavi:'mavi',lacivert:'mavi',acikmavi:'mavi',mor:'mor',turuncu:'turuncu',beyaz:'beyaz',siyah:'siyah',gri:'gri',sari:'sarı',kahve:'kahverengi'};
  const D={goz:null,led:false,mik:false,yon:0};
  function algila(){if(goz){const o=dunya(goz.i,V(0,19.5,0)),d=yonD(goz.i,V(0,1,0)),h=isinla(o,d,120);D.goz=null;if(h){let r=saha.renkler.get(h.k.handle);if(!r){const p=o.clone().addScaledVector(d,h.L);r=Math.abs(p.x)<KARO/2&&Math.abs(p.z)<KARO/2?'acikyesil':'beyaz';for(const k in HEDEF)if(Math.abs(p.x-HEDEF[k][0])<32&&Math.abs(p.z-HEDEF[k][1])<32)r=k}D.goz={L:h.L,r:typeof r==='number'?'beyaz':AD[r]||'beyaz'}}}
    if(led){const h=isinla(dunya(led.i,V(0,30,0)),yonD(led.i,V(0,1,0)),6);D.led=!!h}}
  function miknatis(){const n=saha.nesne.inci,p=V(...saha.yerAl('inci'));if(n.tut!==null){const k=mik[n.tut];if(k.el&&!D.mik){n.tut=null;n.b.setBodyType(R.RigidBodyType.Dynamic,true)}else{const h=dunya(k.i,k.p).addScaledVector(yonD(k.i,k.d),n.r);h.y=Math.max(h.y,n.r);n.b.setNextKinematicTranslation(bv(h))}return}
    if(saha.kapakAci()<20&&Math.hypot(p.x*10-n.ilk[0]*100,p.z*10-n.ilk[2]*100)<300)return;
    mik.forEach((k,j)=>{if(n.tut!==null||k.el&&(!D.mik||!par[k.i].kablo))return;const u=dunya(k.i,k.p),f=p.clone().sub(u);if(f.length()<n.r+13&&f.normalize().dot(yonD(k.i,k.d))>.35){n.tut=j;n.b.setBodyType(R.RigidBodyType.KinematicPositionBased,true)}})}
  /* ---- sürüş ---- */
  const g={L:[0,0],R:[0,0],2:0,3:0},tus=new Set();let mod='split',hizK=1,sure=null,kalan=120,bitti=false,kurallar=[],baslaYon=0,kam='takip',kp=null;
  const hiz={};
  function komut(){const k=t=>tus.has(t)?1:0;let l=0,r=0,ileri=k('w')-k('s'),don=k('d')-k('a');const ou=k('arrowup')-k('arrowdown'),os=k('arrowright')-k('arrowleft');
    if(mod==='tank'){l=g.L[1]+ileri;r=g.R[1]+ou}else{const y=(mod==='right'?g.R[1]:g.L[1])+ileri+ou,x=(mod==='left'?g.L[0]:g.R[0])+don+os;l=y+x*.42;r=y-x*.42}
    const kol={2:g[2]+k('r')-k('f'),3:g[3]+k('t')-k('g')};
    for(const q of kurallar){const v=q.e==='led'?D.led:q.e==='nesne'?!!D.goz&&D.goz.L<80:!!D.goz&&D.goz.r===q.e,yeni=v&&!q.son;q.son=v;if(!v)continue;if(q.y==='dur'){l=Math.min(l,0);r=Math.min(r,0)}else if(q.y==='mac'){if(yeni)D.mik=true}else if(q.y==='mkapa'){if(yeni)D.mik=false}else kol[q.y[1]]=q.y[0]==='+'?1:q.y[0]==='-'?-1:0}
    const kis=x=>T.MathUtils.clamp(x,-1,1);for(const i in hiz)delete hiz[i];if(bitti)return;
    for(const p of ['1','2','3','4']){const x=port[p];if(!x||x.a.f!=='6690')continue;const e=etki[x.i];let w=p==='4'?kis(l):p==='1'?kis(r):kis(kol[p]);if(!w)continue;w*=hizK*(tus.has('shift')?.35:1);if(e?.tk)w*=e.v.dot(on)>=0?1:-1;else w*=(e?.kol||1)*Math.min(1,.2/(e?.oran||1));hiz[x.i]=w*MOTOR}}// kol en çok yaklaşık 25 devir/dk döner; dişliyle yavaşlatılmışsa motor daha hızlı çalışır
  const TORK=6e5;function tekerSur(){for(const c in tkG){const k=tkG[c];if(!k.surulen){k.j.configureMotorVelocity(0,150);continue}const w=(S.aci[c]-k.eski)/ADIM*k.isaret;k.eski=S.aci[c];k.w=(k.w||0)+T.MathUtils.clamp(w-(k.w||0),-.3,.3);k.j.configureMotorVelocity(k.w,TORK)/* motor bir anda hızlanmaz */}}
  const yonu=()=>new T.Euler().setFromQuaternion(grup.quaternion,'YXZ').y*-57.2958;
  const kilit={};let zorSay=0;// zorlanan kol motoru durur: cisim kol ile başka bir şey arasında sıkışmışsa o yöne dönmez
  function zorlama(){let der=0,sik=false;const l=Object.values(saha.nesne).filter(n=>n.tut===null).map(n=>n.b);for(const b of l){let top=0;der=0;for(const g of kolG)if(g)for(let i=0;i<g.numColliders();i++)for(let j=0;j<b.numColliders();j++)W.contactPair(g.collider(i),b.collider(j),(m,ters)=>{const n=m.normal(),s=ters?1:-1;for(let k=0;k<m.numContacts();k++){der=Math.min(der,m.contactDist(k));top+=m.contactImpulse(k);const F=Math.min(1200,m.contactImpulse(k)),q=k<m.numSolverContacts()&&m.solverContactPoint(k);if(F>0&&q)gv.applyImpulseAtPoint({x:n.x*F*s,y:n.y*F*s,z:n.z*F*s},q,true)}});if(der<-.35||der<-.12&&top>12*b.mass()*981*ADIM)sik=true}
    if(sik){zorSay=12;for(const i in hiz)if(!etki[i]?.tk)kilit[i]??=Math.sign(hiz[i])}else if(zorSay&&!--zorSay)for(const i in kilit)delete kilit[i];
    for(const k in saha.nesne){const n=saha.nesne[k],p=n.b.translation(),v=n.b.linvel(),h=Math.hypot(v.x,v.y,v.z);if(h>250)n.b.setLinvel({x:v.x*250/h,y:v.y*250/h,z:v.z*250/h},true);if(p.y<-3||!isFinite(p.y)){n.b.setTranslation({x:n.ilk[0],y:n.ilk[1],z:n.ilk[2]},true);n.b.setRotation({x:0,y:0,z:0,w:1},true);n.b.setLinvel({x:0,y:0,z:0},true);n.b.setAngvel({x:0,y:0,z:0},true)}}}
  function adim(){komut();for(const i in kilit)if(hiz[i]&&Math.sign(hiz[i])===kilit[i])delete hiz[i];for(const d of S.duzenek)d.ilerle(hiz,ADIM);tekerSur();
    // kolların bir sonraki yeri
    const o=gv.translation(),q=gv.rotation(),v=gv.linvel(),w=gv.angvel(),cm=gv.worldCom(),wv=V(w.x,w.y,w.z),wl=wv.length(),Q=new T.Quaternion(q.x,q.y,q.z,q.w),dv=wv.clone().cross(V(o.x-cm.x,o.y-cm.y,o.z-cm.z)),P2=new T.Matrix4().compose(V((o.x+(v.x+dv.x)*ADIM)*10,(o.y+(v.y+dv.y)*ADIM)*10,(o.z+(v.z+dv.z)*ADIM)*10),wl>1e-6?Q.clone().premultiply(new T.Quaternion().setFromAxisAngle(wv.divideScalar(wl),wl*ADIM)):Q,V(1,1,1));
    kolG.forEach((b,ci)=>{if(!b)return;const [p,r]=ay(P2.clone().multiply(S.poz[ci]));b.setNextKinematicTranslation(bv(p));b.setNextKinematicRotation(bq(r))});
    for(const y of yok){const [p,r]=ay(S.poz[y.ci].clone().multiply(y.m));y.c.setTranslationWrtParent(bv(p));y.c.setRotationWrtParent(bq(r))}
    miknatis();W.step();zorlama();saha.adimSonu();esle();algila();if(sure&&!bitti){kalan-=ADIM;if(kalan<=0){kalan=0;bitti=true;sure=false;sonuc()}}}
  function esle(){const p=gv.translation(),q=gv.rotation();grup.position.set(p.x*10,p.y*10,p.z*10);grup.quaternion.set(q.x,q.y,q.z,q.w);grup.updateMatrixWorld()}
  const kabG=new T.Group(),kabS=new T.Group();grup.add(kabG,kabS);let kabSay=0;
  function kablolar(hep){if(!beyin)return;const ib=par.indexOf(beyin),mb=S.poz[S.kn[ib]].clone().multiply(beyin.m),kb=S.kn[ib],oyn=cih.filter(x=>S.kn[x.i]!==kb);
    if(hep){kabloSil(kabS);const kut=engeller(par.filter((a,i)=>S.kn[i]===kb).map(a=>({k:a.k,m:a.m})),beyin.m);for(const x of cih)if(!oyn.includes(x))kabS.add(kabloAg(x.a.f,x.a.m,x.a.kablo,beyin.m,kut))}
    if(!hep&&(kabSay++%3||!oyn.length))return;kabloSil(kabG);for(const x of oyn)kabG.add(kabloAg(x.a.f,S.poz[S.kn[x.i]].clone().multiply(x.a.m),x.a.kablo,mb,null))}
  function tasi(x,z,q){for(const b of [gv,...Object.values(tkG).map(k=>k.b)]){b.setTranslation({x:x/10,y:.08,z:z/10},true);b.setRotation(bq(q),true);b.setLinvel({x:0,y:0,z:0},true);b.setAngvel({x:0,y:0,z:0},true)}}
  function yerineKoy(){const a=Math.atan2(on.x,on.z),q=new T.Quaternion().setFromAxisAngle(V(0,1,0),-Math.PI/2-a);const m=kut.getCenter(V()).sub(or).applyQuaternion(q);tasi(-m.x,-m.z,q);for(const i in kilit)delete kilit[i];
    for(const d of S.duzenek){d.uygula(new Float64Array(d.s.length));d.mot.forEach(x=>x.fi=0);d.sikisti=false}S.carp.alt={};S.carp.guncel(null);for(const c in tkG){tkG[c].eski=0;tkG[c].w=0}esle();for(const x of esn){sahne.add(x.es.m);x.es.kur(esUc(x,grup.matrixWorld))}kolG.forEach((b,ci)=>{if(b){const p=gv.translation();b.setTranslation(p,true);b.setRotation(bq(q),true)}});kablolar(true)}
  function sifirla(){saha.sifirla();D.mik=false;yerineKoy();kalan=120;bitti=false;sure=null;ozet.hidden=true;c.O.target.copy(grup.position).setY(30);c.C.position.copy(c.O.target).add(V(430,420,430));kp=null;baslaYon=yonu();panel()}
  /* ---- arayüz ---- */
  const kap=c.kap;kap.replaceChildren();const puanEl=el('div',{className:'t-puan'}),zaman=el('b',{className:'t-zaman'}),basla=el('button',{className:'ana',on:{click:()=>{if(sure||bitti){sifirla();return}sifirla();sure=true;panel()}}}),ozet=el('div',{className:'t-ozet',hidden:true}),veri=el('div',{className:'t-veri'}),uyari=el('div',{className:'t-uyari',role:'status'});
  const pad=(ad)=>{const n=el('i'),p=el('div',{className:'t-pad',role:'application','aria-label':ad==='L'?'Sol kumanda kolu':'Sağ kumanda kolu'},n);const f=e=>{const r=p.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;const u=Math.hypot(x,y);if(u>1){x/=u;y/=u}if(Math.abs(x)<.12)x=0;if(Math.abs(y)<.12)y=0;g[ad]=[x,y];n.style.transform=`translate(${x*34}px,${-y*34}px)`};
    const bit=()=>{g[ad]=[0,0];n.style.transform=''};p.addEventListener('pointerdown',e=>{p.setPointerCapture(e.pointerId);f(e)});p.addEventListener('pointermove',e=>{if(p.hasPointerCapture(e.pointerId))f(e)});p.addEventListener('pointerup',bit);p.addEventListener('pointercancel',bit);return p};
  const bas=(t,sn,s,ad)=>{const b=el('button',{className:'t-ok '+(s>0?'yukari':'asagi'),'aria-label':ad},t);const dur=()=>{g[sn]=0};b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);g[sn]=s});b.addEventListener('pointerup',dur);b.addEventListener('pointercancel',dur);return b};
  const portKut=p=>{const x=port[p],d=el('div',{className:'t-port'},el('strong',{},'Port '+p));if(!x)d.append(el('span',{},'boş'));else if(x.a.f==='6690'){d.append(el('span',{},etki[x.i]?.tk?'Motor (teker)':'Motor'),el('div',{},bas('▲',p,1,`Port ${p} motoru yukarı`),bas('▼',p,-1,`Port ${p} motoru aşağı`)),el('small',{},p==='2'?'R / F':'T / G'))}else if(x.a.f==='6696'){d.append(el('span',{},'Mıknatıs'),el('button',{id:'t-mik',on:{click:()=>{D.mik=!D.mik;panel()}}}),el('small',{},'Boşluk'))}else d.append(el('span',{},'LED tampon'));return d};
  const sec=(o,v,f)=>{const s=el('select',{on:{change:()=>f(s.value)}});for(const [a,b] of o)s.add(new Option(b,a,false,a===v));return s};
  const kuralEl=el('div',{className:'t-kural'});
  function kuralCiz(){const kos=[];if(goz)kos.push(['nesne','Göz: yakında nesne var'],...['kırmızı','yeşil','mavi','mor','turuncu'].map(r=>[r,'Göz: '+r+' gördü']));if(led)kos.push(['led','LED tampona basıldı']);const yap=[['dur','İleri gitmeyi durdur']];for(const p of ['2','3'])if(port[p]?.a.f==='6690')yap.push(['0'+p,`Port ${p} dursun`],['+'+p,`Port ${p} yukarı`],['-'+p,`Port ${p} aşağı`]);if(['1','2','3','4'].some(p=>port[p]?.a.f==='6696'))yap.push(['mac','Mıknatısı aç'],['mkapa','Mıknatısı kapat']);
    kuralEl.replaceChildren(el('strong',{},'Sensör kuralları'));if(!kos.length){kuralEl.append(el('p',{},'Göz sensörü ya da LED tampon takılıysa burada kural kurabilirsiniz.'));return}
    kurallar.forEach((q,i)=>kuralEl.append(el('div',{},'Eğer ',sec(kos,q.e,v=>q.e=v),' ise ',sec(yap,q.y,v=>q.y=v),el('button',{'aria-label':'Kuralı sil',on:{click:()=>{kurallar.splice(i,1);kuralCiz()}}},'×'))));if(kurallar.length<4)kuralEl.append(el('button',{on:{click:()=>{kurallar.push({e:kos[0][0],y:'dur'});kuralCiz()}}},'Kural ekle'))}
  const mods=el('div',{className:'t-mod'});for(const [k,a] of [['tank','Tank'],['left','Sol kol'],['right','Sağ kol'],['split','İki kol']])mods.append(el('button',{'aria-pressed':k===mod,on:{click:e=>{mod=k;for(const b of mods.children)b.setAttribute('aria-pressed',b===e.target)}}},a));
  const kamB=el('div',{className:'t-kam'});for(const [k,a] of [['takip','Takip'],['arka','Arkadan'],['ust','Üstten'],['saha','Tüm saha']])kamB.append(el('button',{'aria-pressed':k===kam,on:{click:e=>{kam=k;for(const b of kamB.children)b.setAttribute('aria-pressed',b===e.target);kamera(true)}}},a));
  kap.append(el('div',{className:'t-ust'},zaman,basla,el('button',{on:{click:sifirla}},'Sahayı sıfırla'),el('button',{title:'Robotun önü ters görünüyorsa kullanın',on:{click:()=>{on.negate();for(const i in etki)if(etki[i].tk)etki[i].cevrik=!etki[i].cevrik;sifirla()}}},'Önünü çevir')),puanEl,kamB,uyari,ozet,
    el('div',{className:'t-alt'},pad('L'),el('div',{className:'t-orta'},mods,el('div',{className:'t-portlar'},portKut('2'),veri,portKut('3')),el('label',{className:'t-hiz'},'Hız (Shift: yavaş) ',el('input',{type:'range',min:.2,max:1,step:.1,value:1,on:{input:e=>hizK=+e.target.value}}))),pad('R')),el('details',{className:'t-kurkap'},el('summary',{},'Kurallar'),kuralEl));kuralCiz();
  const rob=()=>{const m=kut.getCenter(V()).sub(or).applyMatrix4(grup.matrixWorld);return[m.x,m.z]};
  function toplam(){return saha.puan(rob()).reduce((t,[,p,v,s])=>t+(v&&(!s||bitti)?p:0),0)}
  const devrik=()=>V(0,1,0).applyQuaternion(grup.quaternion).y<.6;
  function panel(){const m=Math.ceil(kalan);zaman.textContent=`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`;basla.textContent=sure||bitti?'Yeniden başlat':'Maçı başlat';
    const p=saha.puan(rob());puanEl.replaceChildren(el('h2',{},`${toplam()} puan`),el('ul',{},...p.map(([a,n,v,s])=>el('li',{className:v&&(!s||bitti)?'oldu':''},a,el('b',{},'+'+n)))));
    const y=(yonu()-baslaYon+720)%360;veri.replaceChildren(el('span',{},'Yön ',el('b',{},Math.round(y)%360+'°')),el('span',{},'Göz ',el('b',{},goz?D.goz?`${D.goz.r}, ${(D.goz.L/10).toFixed(0)} cm`:'boş':'takılı değil')),el('span',{},'LED tampon ',el('b',{},led?D.led?'basılı':'serbest':'takılı değil')));
    const b=kap.querySelector('#t-mik');if(b)b.textContent=D.mik?'Açık':'Kapalı';
    const dv=devrik(),sk=S.duzenek.filter(d=>d.sikisti).length;uyari.textContent=dv?'Robot devrildi. Sahayı sıfırlayıp tekrar deneyin.':!Object.values(etki).some(e=>e.tk)?'Tekerlekleri döndüren bir motor bulunamadı. Robot ilerleyemez.':!['1','4'].some(p=>etki[port[p]?.i]?.tk)?'Tekerlek motorları 1 ve 4 numaralı portlara takılmalı. Kablolama adımından düzeltin.':sk?'Motor zorlanıyor: kol sınıra dayandı.':Object.keys(kilit).length?'Motor zorlanıyor: bir cisim sıkıştı.':''}
  function sonuc(){ozet.replaceChildren(el('h2',{},'Süre doldu'),el('p',{},`Toplam ${toplam()} puan (en fazla 12).`),el('button',{className:'ana',on:{click:sifirla}},'Tekrar dene'));ozet.hidden=false;panel()}
  function kamera(z){const m=grup.position.clone().setY(30),f=on.clone().applyQuaternion(grup.quaternion);c.O.enabled=kam!=='arka';
    if(kam==='saha'){if(z){c.O.target.set(-150,0,0);c.C.position.set(-150,1500,1150)}}else if(kam==='ust'){c.O.target.copy(m);if(z||kp)c.C.position.set(m.x,900,m.z+1)}else if(kam==='arka'){c.O.target.copy(m).addScaledVector(f,90);const h=m.clone().addScaledVector(f,-330).setY(230);z?c.C.position.copy(h):c.C.position.lerp(h,.12)}else if(kp){const d=m.clone().sub(kp);c.O.target.add(d);c.C.position.add(d)}kp=m;c.O.update()}
  const kd=e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k===' '){e.preventDefault();if(!e.repeat&&e.type==='keydown'){D.mik=!D.mik;panel()}return}if(/^(w|a|s|d|r|f|t|g|shift|arrow.*)$/.test(k)){e.preventDefault();e.type==='keydown'?tus.add(k):tus.delete(k)}},bos=()=>tus.clear();
  addEventListener('keydown',kd);addEventListener('keyup',kd);addEventListener('blur',bos);
  let canli=true,onc=performance.now(),bir=0,sayac=0;function dongu(t){if(!canli)return;requestAnimationFrame(dongu);const dt=Math.min(.05,(t-onc)/1000);onc=t;bir+=dt;while(bir>=ADIM){bir-=ADIM;adim()}goruntu(dt)}
  function goruntu(dt){kg.forEach((q,i)=>{const k=tkG[i];if(k){const r=k.b.rotation(),qa=grup.quaternion.clone().invert().multiply(new T.Quaternion(r.x,r.y,r.z,r.w)),s=qa.x*k.t.n.x+qa.y*k.t.n.y+qa.z*k.t.n.z;q.matrix.makeTranslation(k.p.x,k.p.y,k.p.z).multiply(new T.Matrix4().makeRotationAxis(k.t.n,2*Math.atan2(s,qa.w))).multiply(new T.Matrix4().makeTranslation(-k.p.x,-k.p.y,-k.p.z))}else q.matrix.copy(S.poz[i]);q.matrixWorldNeedsUpdate=true});saha.ciz(dt);kablolar();for(const x of esn)x.es.adim(esUc(x,grup.matrixWorld),0,2);kamera();if(!(sayac++%8))panel();c.R3.render(sahne,c.C)}
  sifirla();requestAnimationFrame(dongu);
  return{tasi,get devrik(){return devrik()},W,S,etki,port,saha,D,tus,adim,goruntu,gv,grup,rob,toplam,sahne,sifirla,get on(){return on},ileri(sn,...k){tus.clear();k.forEach(x=>tus.add(x));for(let i=0;i<sn/ADIM;i++)adim();tus.clear();goruntu(.016)},
    kapat(){canli=false;removeEventListener('keydown',kd);removeEventListener('keyup',kd);removeEventListener('blur',bos);kap.replaceChildren();c.O.enabled=true;kabloSil(kabG);kabloSil(kabS);esn.forEach(x=>x.es.at());saha.kok.traverse(o=>o.geometry?.dispose());W.free()}}}
