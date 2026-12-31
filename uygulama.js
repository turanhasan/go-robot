import * as T from 'three';
import {OrbitControls} from './lib/OrbitControls.js';
import {uyar,bagli,coz} from './mekanik.js';
import {CIHAZ,YUVA,YUVA_AD,uc,yuvaYer,kabloAg,kabloSil,engeller,denetle} from './kablo.js';
import {ESNEK,Esnek,gerekli,sinir} from './esnek.js';
import {ornek} from './ornek.js';
const $=i=>document.getElementById(i),IZ=6.35,KAT=[['hepsi','Hepsi'],['kiris','Kirişler'],['plaka','Geniş ve plaka'],['pim','Pimler'],['baglanti','Bağlayıcılar'],['hareket','Tekerlek ve dişli'],['mil','Miller'],['elektronik','Elektronik'],['diger','Diğer']];
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),D=T.MathUtils.degToRad;
/* ---------- sahne ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new T.Scene();S.background=new T.Color('#e9eff2');
const C=new T.PerspectiveCamera(35,1,1,6000);C.position.set(210,190,290);
const O=new OrbitControls(C,R.domElement);O.target.set(0,25,0);O.maxDistance=2500;O.minDistance=30;O.addEventListener('change',()=>ciz());
S.add(new T.HemisphereLight(0xffffff,0x9aa7ad,2.3));const gun=new T.DirectionalLight(0xffffff,2.2);gun.position.set(120,300,180);S.add(gun);
const izg=new T.GridHelper(IZ*2*60,60,0xa9bac2,0xcdd8dd);S.add(izg);const kok=new T.Group(),hay=new T.Group();S.add(kok,hay);
const isaret=new T.Mesh(new T.TorusGeometry(3.4,.6,8,28),new T.MeshBasicMaterial({color:0xe4572e,depthTest:false}));isaret.renderOrder=9;isaret.visible=false;S.add(isaret);
let bek=0,asama=1;const kabG=new T.Group();S.add(kabG);function ciz(){if(asama===3)return;if(!bek)bek=requestAnimationFrame(()=>{bek=0;R.render(S,C)})}
function boyut(){const r=$('sahne').getBoundingClientRect();if(!r.width||!r.height)return;R.setSize(r.width,r.height,false);C.aspect=r.width/r.height;C.updateProjectionMatrix();ciz()}
new ResizeObserver(boyut).observe($('sahne'));
/* ---------- parçalar ---------- */
const TUR={};let KATALOG=[];
async function yukle(){
  KATALOG=await(await fetch('katalog.json')).json();const CG=await(await fetch('carpisma.json')).json();const f=[...new Set(KATALOG.map(k=>k.f))],geo={};let n=0;
  const is=async()=>{while(f.length){const id=f.shift(),b=await(await fetch('parcalar/'+id+'.bin')).arrayBuffer(),d=new DataView(b),v=d.getUint32(0,true),i=d.getUint32(4,true),o=8+v*9+(4-(v*9)%4)%4;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(b,8,v*3),q=>q/100),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,8+v*6,v*3),3,true));
    g.setIndex(new T.BufferAttribute(v>65535?new Uint32Array(b,o,i):new Uint16Array(b,o,i),1));geo[id]=g;$('yuzde').textContent=`${++n} / ${KATALOG.length}`}};
  await Promise.all(Array.from({length:6},is));
  for(const k of KATALOG){const g=geo[k.f].clone();g.clearGroups();k.mat=k.g.map(([s,c,...r],i)=>{g.addGroup(s,c,i);return new T.MeshStandardMaterial({color:new T.Color().setRGB(...r),roughness:.62,side:T.DoubleSide})});
    k.boy=k.min.map((v,i)=>k.max[i]-v);g.boundingBox=new T.Box3(V(...k.min),V(...k.max));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());k.geo=g;
    k.port=k.p.map(q=>({p:V(q[0],q[1],q[2]),d:V(q[3],q[4],q[5]),t:q[6],L:q[7]||0}));k.cg=CG[k.f]||[];TUR[k.id]=k}
  resimler();
}
function resimler(){const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(224,168);const s=new T.Scene();s.add(new T.HemisphereLight(0xffffff,0x9aa7ad,2.5));const l=new T.DirectionalLight(0xffffff,2);l.position.set(1,3,2);s.add(l);const c=new T.PerspectiveCamera(25,4/3,1,5000);
  for(const k of KATALOG){const m=new T.Mesh(k.geo,k.mat);m.quaternion.copy(dur(k));s.add(m);m.updateMatrixWorld();const b=k.geo.boundingSphere,o=b.center.clone().applyMatrix4(m.matrixWorld);c.position.copy(o).add(V(.55,.8,1).setLength(b.radius*4.5));c.lookAt(o);r.render(s,c);k.img=r.domElement.toDataURL();s.remove(m)}
  r.dispose();r.forceContextLoss()}
const dur=k=>k.up==='z'?new T.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2):new T.Quaternion();
/* ---------- durum ---------- */
let P=[],sec=new Set(),H=null,no=1,gec=[],ile=[],adimda=0;// P: {n,id,m(Mesh)}
const seri=()=>P.map(a=>a.es?[a.id,0,0,0,0,0,0,1,a.uc.map(u=>[P.indexOf(u.a),...u.p.toArray(),...u.d.toArray()].map(v=>+v.toFixed(3)))]:[a.id,...a.m.position.toArray().map(v=>+v.toFixed(3)),...a.m.quaternion.toArray().map(v=>+v.toFixed(5)),...(a.kablo?[a.kablo]:[])]);
function mesh(id){const k=TUR[id],m=new T.Mesh(k.geo,k.mat);return m}
function ekle(id,p,q,kablo){const m=mesh(id),a={n:no++,id,m,kablo};m.position.copy(p);m.quaternion.copy(q).normalize();m.userData.a=a;kok.add(m);m.updateMatrixWorld();P.push(a);return a}
function yukleListe(d){for(const a of P)a.es?.at();kok.clear();P=[];const l=d.filter(s=>TUR[s[0]]).map(s=>[s,Array.isArray(s[8])?null:ekle(s[0],V(s[1],s[2],s[3]),new T.Quaternion(s[4],s[5],s[6],s[7]),s[8])]);
  l.forEach(([s,a],i)=>{if(!a){const u=s[8].map(q=>({a:l[q[0]]?.[1],p:V(q[1],q[2],q[3]),d:V(q[4],q[5],q[6])}));if(u.every(x=>x.a)){const e=esnekEkle(s[0],u);P.splice(P.indexOf(e),1);l[i][1]=e}}});P=l.map(x=>x[1]).filter(Boolean)}
function kur(d){birak();sec.clear();yukleListe(d);yenile()}
/* esnek parçalar: uc = [{a:parça, p:yerel nokta, d:yerel yön}] */
const ucYer=a=>a.uc.map(u=>({p:u.p.clone().applyMatrix4(u.a.m.matrixWorld),d:u.d.clone().transformDirection(u.a.m.matrixWorld)}));
function esnekEkle(id,u){const k=TUR[id],es=new Esnek(k.f,k,k.f==='468'?0xf26a21:0x25292c),a={n:no++,id,m:es.m,es,uc:u};a.m.userData.a=a;kok.add(a.m);P.push(a);es.kur(ucYer(a));return a}
const ucSigar=a=>gerekli(TUR[a.id].f,ucYer(a))<=sinir(TUR[a.id].f,TUR[a.id]);
function esnekGuncel(){const kop=P.filter(a=>a.es&&!(a.uc.every(u=>P.includes(u.a))&&ucSigar(a)));for(const a of kop){kok.remove(a.m);a.es.at();sec.delete(a)}if(kop.length)P=P.filter(a=>!kop.includes(a));for(const a of P)if(a.es)a.es.kur(ucYer(a));return kop.length}
let son='[]';function islendi(){gec.push(son);if(gec.length>200)gec.shift();ile=[];son=JSON.stringify(seri());sakla();yenile()}
function sakla(){try{localStorage.setItem('goatolye',JSON.stringify({ad:$('ad').value,p:JSON.parse(son)}))}catch{}}
function git(a,b){if(!a.length||adimda||asama===3)return;deneBitir();b.push(son);son=a.pop();kur(JSON.parse(son));sakla()}
const say=()=>{const s={};for(const a of P)s[a.id]=(s[a.id]||0)+1;if(H)for(const g of [...H.par,...(H.esn||[])])s[g.id]=(s[g.id]||0)+1;return s};
const hak=(id,s=say())=>{const k=+$('kit').value;return k?k*TUR[id].adet-(s[id]||0):Infinity};
/* ---------- bağlantı noktaları ---------- */
const dp=a=>a.es?[]:TUR[a.id].port.map(q=>({p:q.p.clone().applyMatrix4(a.m.matrixWorld),d:q.d.clone().transformDirection(a.m.matrixWorld),t:q.t,L:q.L,a}));
function grup(a){const pp=P.map(x=>[x,dp(x)]),bul=new Set([a]),q=[a];while(q.length){const x=q.pop(),px=pp.find(e=>e[0]===x)[1];for(const [y,py] of pp)if(!bul.has(y)&&x.m.position.distanceTo(y.m.position)<400&&px.some(u=>py.some(v=>bagli(u,v)))){bul.add(y);q.push(y)}}return bul}
/* ---------- eldeki parça (hayalet) ---------- */
// H: par[{id,p,q}] göreli dizilim, q yönelim, i etkin nokta, kay eksen kaydırma, ac eksen dönüşü
function eline(par,eski,esn=[]){birak();H={par,eski,esn,q:new T.Quaternion(),i:0,kay:0,ok:false,port:[]};
  for(const g of par){const m=new T.Mesh(TUR[g.id].geo,TUR[g.id].mat.map(x=>{const y=x.clone();y.transparent=true;y.opacity=.72;return y}));m.position.copy(g.p);m.quaternion.copy(g.q);hay.add(m);m.updateMatrix();
    for(const q of TUR[g.id].port)H.port.push({p:q.p.clone().applyMatrix4(m.matrix),d:q.d.clone().transformDirection(m.matrix),t:q.t,L:q.L,g})}
  if(par.length>1)H.port=H.port.filter((u,i)=>!H.port.some((v,j)=>i!==j&&u.g!==v.g&&bagli(u,v)));
  // pim ve mil kendi ucuyla, diğerleri aşağı bakan en uç delikle başlar
  const ilk=H.port[0];if(!(ilk&&(ilk.t==='p'||ilk.t==='m'))){let u=-1;H.port.forEach((q,i)=>{const r=Math.hypot(q.p.x,q.p.z)-(q.p.x>0?.1:0);if(q.d.y<-.9&&r>u+.01){u=r;H.i=i}})}hay.visible=false;sec.clear();yenile();if(imlec)izle()}
function birak(geriKoy=true){if(!H)return;if(H.on){kok.remove(H.on.m);H.on.es.at();P.splice(P.indexOf(H.on),1)}const e=H.eski;H=null;hay.children.forEach(m=>m.material.forEach(x=>x.dispose()));hay.clear();isaret.visible=false;if(e&&geriKoy)yukleListe(e);yenile()}
const katalogdan=id=>{if(adimda||asama!==1)return;deneBitir();if(H&&H.kat===id){birak();return}birak();if(hak(id)<=0)return;if(ESNEK[TUR[id].f]){H={par:[{id}],esnek:id,uc:[],port:[],kat:id};sec.clear();yenile();return}eline([{id,p:V(),q:dur(TUR[id])}]);H.kat=id;yenile()};
const isin=new T.Raycaster(),fare=new T.Vector2();let imlec=null;
function vur(){fare.set(imlec.x,imlec.y);isin.setFromCamera(fare,C);return isin.intersectObjects(kok.children.filter(m=>m.visible&&!(H&&m.userData.a.es)),false)[0]}
// ip ve lastik: en yakın deliği ya da pim ucunu bul
function esnekNokta(){const h=vur();if(!h)return null;const bak=C.position.clone().sub(h.point).normalize();let en=14,r=null;for(const q of dp(h.object.userData.a)){if(q.t!=='h'&&q.t!=='p')continue;const m=q.p.distanceTo(h.point)+(q.d.dot(bak)<-.05?9:0);if(m<en){en=m;r=q}}return r}
const ucYap=q=>{const t=q.a.m.matrixWorld.clone().invert();return{a:q.a,p:q.p.clone().addScaledVector(q.d,2.6).applyMatrix4(t),d:q.d.clone().transformDirection(t)}};
function esnekIzle(){const q=esnekNokta();H.q0=q;isaret.visible=!!q;if(q){isaret.position.copy(q.p);isaret.quaternion.setFromUnitVectors(V(0,0,1),q.d)}ciz()}
function esnekTik(){const q=H.q0;if(!q)return;const u=ucYap(q),k=TUR[H.esnek],E=ESNEK[k.f];if(H.uc.some(x=>x.a===u.a&&x.p.distanceTo(u.p)<1))return;const l=[...H.uc,u];
  if(l.length>1&&gerekli(k.f,ucYer({uc:l}))>sinir(k.f,k))return soyle(E.tip==='ip'?`İp bu noktaya yetişmiyor (boyu ${(sinir(k.f,k)/10).toFixed(0)} cm).`:'Lastik bu kadar esnemez. Daha yakın bir nokta seçin.');
  H.uc=l;if(H.on){kok.remove(H.on.m);H.on.es.at();P.splice(P.indexOf(H.on),1);H.on=null}if(l.length>=E.en)return esnekBitir();if(l.length>1)H.on=esnekEkle(H.esnek,l);yenile()}
function esnekBitir(){const h=H;if(!h?.esnek||h.uc.length<2)return;if(h.on){kok.remove(h.on.m);h.on.es.at();P.splice(P.indexOf(h.on),1);h.on=null}H=null;isaret.visible=false;esnekEkle(h.esnek,h.uc);islendi()}
function izle(){if(!H||!imlec)return;if(H.esnek)return esnekIzle();const h=vur();H.ok=false;isaret.visible=false;
  let hedef=null;const b=H.port[H.i];
  if(h&&b){const a=h.object.userData.a,bak=C.position.clone().sub(h.point).normalize();const nr=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):bak;if(nr.dot(bak)<0)nr.negate();
    const hep=dp(a);let en=1e9;const dolu=P.filter(x=>x!==a&&x.m.position.distanceTo(h.point)<330).flatMap(dp);
    for(const q of hep){if(!uyar(b.t,q.t))continue;let p=q.p.clone();
      if(q.L){const s=q.t==='m'?3.175:6.35,t=T.MathUtils.clamp(Math.round(h.point.clone().sub(q.p).dot(q.d)/s)*s,0,Math.max(0,q.L-4));p.addScaledVector(q.d,t)}
      let m=p.distanceTo(h.point)+(q.d.dot(nr)<.5?6:0)+(q.d.dot(bak)<-.05?14:0);
      if(b.t!=='h'&&b.t!=='s'&&q.t!=='m'&&dolu.some(v=>(v.t==='p'||v.t==='m')&&bagli(v,q)))m+=40;// delikte zaten pim var
      if(m<en){en=m;hedef={p,d:q.d.clone()}}}
    if(en>=40||!hedef){hay.visible=false;return ciz()}}// uygun boş nokta yok
  if(hedef){const d=b.d.clone().applyQuaternion(H.q),z=hedef.d.clone().negate(),dq=new T.Quaternion();
    if(d.dot(z)<-.999){const e=Math.abs(z.y)<.9?V(0,1,0):V(1,0,0);e.cross(z).normalize();dq.setFromAxisAngle(e,Math.PI)}else dq.setFromUnitVectors(d,z);
    const q=dq.multiply(H.q);if(H.ac)q.premultiply(new T.Quaternion().setFromAxisAngle(z,H.ac));
    hay.quaternion.copy(q);hay.position.copy(hedef.p).sub(b.p.clone().applyQuaternion(q)).addScaledVector(z,H.kay);H.ok=true;
    isaret.visible=true;isaret.position.copy(hedef.p);isaret.quaternion.setFromUnitVectors(V(0,0,1),hedef.d)}
  else{// yere koy
    const y=V();if(!isin.ray.intersectPlane(new T.Plane(V(0,1,0),0),y)||y.length()>700){hay.visible=false;return ciz()}
    const q=H.q.clone();if(H.ac)q.premultiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),H.ac));hay.quaternion.copy(q);hay.position.set(Math.round(y.x/IZ)*IZ,0,Math.round(y.z/IZ)*IZ);hay.updateMatrixWorld(true);
    let alt=1e9;for(const m of hay.children)alt=Math.min(alt,m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).min.y);hay.position.y=Math.ceil((-alt-.3)/3.175)*3.175;H.ok=true}
  hay.visible=true;hay.updateMatrixWorld(true);ciz()}
function yerlestir(){if(H?.esnek)return esnekTik();if(!H||!H.ok||!hay.visible)return;const kat=H.kat,par=H.par,esn=H.esn,yeni=[];
  for(const m of hay.children){const g=H.par[hay.children.indexOf(m)];yeni.push([g.id,m.getWorldPosition(V()),m.getWorldQuaternion(new T.Quaternion()),g.kablo])}
  const q=H.q,i=H.i,ac=H.ac,kay=H.kay;birak(false);const y=yeni.map(e=>ekle(...e));for(const x of esn)esnekEkle(x.id,x.uc.map(u=>({...u,a:u.i>=0?y[u.i]:u.a})));const kop=esnekGuncel();islendi();if(kop)soyle('Boyu yetişmeyen ip veya lastik çıkarıldı.');
  if(kat&&hak(kat)>0){katalogdan(kat);H.q=q;H.i=i;H.ac=ac;H.kay=kay;yenile()}else if(!kat){sec=new Set(y);yenile()}}
function noktaDegis(ters){if(!H||!H.port.length)return;const b=H.port[H.i],n=H.port.length;for(let k=1;k<=n;k++){const j=(H.i+k)%n,q=H.port[j];if(ters?q.d.dot(b.d)<.9:q.d.dot(b.d)>.9){H.i=j;break}}izle()}
const don=y=>{if(H?.esnek)return;if(H){H.ac=((H.ac||0)+y*D(+aci))%(2*Math.PI);izle()}else if(sec.size)secDon(V(0,1,0),y*D(+aci))};
const yatir=z=>{const e=z===1?V(0,0,1):V(1,0,0);if(H?.esnek)return;if(H){H.q.premultiply(new T.Quaternion().setFromAxisAngle(e,D(+aci)));const i=H.port.findIndex(q=>q.d.clone().applyQuaternion(H.q).y<-.9);if(i>=0&&H.port[i].t==='h')H.i=i;izle()}else if(sec.size)secDon(e,D(+aci))};
const kaydir=y=>{if(H&&!H.esnek){H.kay+=y*3.175;izle()}};let aci=90;
function secDon(e,a){const kat=[...sec].filter(x=>!x.es);if(!kat.length)return;const p=kat[0].m.position.clone(),q=new T.Quaternion().setFromAxisAngle(e,a);for(const s of kat){s.m.position.sub(p).applyQuaternion(q).add(p);s.m.quaternion.premultiply(q);s.m.updateMatrixWorld()}{let alt=1e9;for(const s of kat)alt=Math.min(alt,s.m.geometry.boundingBox.clone().applyMatrix4(s.m.matrixWorld).min.y);if(alt<-.5){const y=Math.ceil((-alt-.3)/3.175)*3.175;for(const s of kat){s.m.position.y+=y;s.m.updateMatrixWorld()}}}esnekGuncel();islendi()}
/* döndürme okları: seçimin çevresinde üç eksende ikişer ok */
const okG=new T.Group();S.add(okG);okG.visible=false;const okRenk=[0xd8433a,0x2f9e4f,0x2f6fd8],EKS=[V(1,0,0),V(0,1,0),V(0,0,1)];
EKS.forEach((e,i)=>{for(const y of [1,-1]){const g=new T.Group(),m=new T.MeshBasicMaterial({color:okRenk[i],depthTest:false,transparent:true,opacity:.92}),yay=new T.Mesh(new T.TorusGeometry(1,.013,8,24,.8),m),uc_=new T.Mesh(new T.ConeGeometry(.05,.15,14),m),al=new T.Mesh(new T.TorusGeometry(1,.09,6,14,1),new T.MeshBasicMaterial({visible:false}));
  uc_.position.set(Math.cos(.86),Math.sin(.86),0);uc_.rotation.z=.86;g.add(yay,uc_,al);g.children.forEach(x=>x.renderOrder=20);// yay +Z çevresinde artı yönde
  const ic=new T.Group();ic.add(g);if(y<0)g.scale.y=-1;g.rotation.z=y*.12+Math.PI/2;ic.quaternion.setFromUnitVectors(V(0,0,1),e);if(i===1)g.rotation.z+=Math.PI*.75;al.userData.ok=[e,y];okG.add(ic)}});
function okYer(){const kat=[...sec].filter(a=>!a.es);okG.visible=asama===1&&!H&&!adimda&&!DENE&&kat.length>0;if(!okG.visible)return;const k=new T.Box3();for(const a of kat)k.union(a.m.geometry.boundingBox.clone().applyMatrix4(a.m.matrixWorld));k.getCenter(okG.position);okG.scale.setScalar(Math.max(22,k.getSize(V()).length()/2+4))}
function okVur(){if(!okG.visible)return null;fare.set(imlec.x,imlec.y);isin.setFromCamera(fare,C);const l=[];okG.updateMatrixWorld(true);okG.traverse(o=>{if(o.userData.ok)l.push(o)});for(const o of l)o.material.visible=true;const h=isin.intersectObjects(l,false)[0];for(const o of l)o.material.visible=false;return h?.object.userData.ok}
/* hareketi dene: seçili dişliyi, mili, tekerleği veya motoru elle çevir */
let DENE=null;function deneBasla(){const l=mekPar(),a=[...sec].find(x=>!x.es);if(!a)return;const M=coz(l.map(x=>({...x,m:x.m.clone()}))),i=l.findIndex(x=>x.a===a);let b=M.kn[i],isMotor=TUR[a.id].f==='6690',D=null;
  if(isMotor){D=M.duzenek.find(d=>d.mot.some(m=>m.motor===i));if(D)b=D.mot.find(m=>m.motor===i).mil}else if(b)D=M.duzenek.find(d=>d.ix[b]!==undefined);
  if(!D)return soyle(isMotor?'Bu motorun döndürdüğü bir mil yok.':'Bu parça sabit. Dönen bir parça seçin: dişli, mil, tekerlek ya da motor.');D.elle=true;DENE={M,D,b,l,y:0,t:0};sec.clear();yenile()}
function deneAdim(t){if(!DENE)return;const {M,D,b,l}=DENE;if(DENE.y){const dt=Math.min(.05,(t-DENE.t)/1000||.016),h=M.aci[b]+DENE.y*dt*1.6;D.hedef=[[b,h]];D.ilerle({},dt);if(D.sikisti)$('ipucu').textContent='Burada durdu: hareket sınırına dayandı.';
    l.forEach((x,i)=>{x.a.m.matrixAutoUpdate=false;x.a.m.matrix.copy(M.poz[M.kn[i]]).multiply(M.par[i].m);x.a.m.matrixWorldNeedsUpdate=true;x.a.m.updateMatrixWorld()});for(const a of P)if(a.es)a.es.adim(ucYer(a),0,2);kabloCiz();ciz()}DENE.t=t;requestAnimationFrame(deneAdim)}
function deneBitir(){if(!DENE)return;for(const x of DENE.l){x.a.m.matrixAutoUpdate=true;x.a.m.updateMatrix();x.a.m.updateMatrixWorld(true)}DENE=null;for(const a of P)if(a.es)a.es.kur(ucYer(a));yenile()}
const deneTut=(b,y)=>{b.onclick=null;b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);if(DENE){DENE.y=y;DENE.t=performance.now();$('ipucu').textContent=''}});for(const o of ['pointerup','pointercancel'])b.addEventListener(o,()=>{if(DENE)DENE.y=0});b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&DENE)DENE.y=y});b.addEventListener('keyup',()=>{if(DENE)DENE.y=0})};
const secGoreli=kab=>{const l=[...sec].filter(a=>!a.es);if(!l.length)return null;const p=l[0].m.position.clone(),e=P.filter(a=>a.es&&(kab?a.uc.some(u=>l.includes(u.a)):a.uc.every(u=>l.includes(u.a)))).map(a=>({id:a.id,o:a,uc:a.uc.map(u=>({...u,i:l.indexOf(u.a)}))}));
  return{l,e,g:l.map(a=>({id:a.id,p:a.m.position.clone().sub(p),q:a.m.quaternion.clone(),kablo:kab?a.kablo:undefined}))}};
function tasi(){if(!sec.size||H||asama!==1)return;const s=secGoreli(true);if(!s)return soyle('İp ve lastik taşınmaz. Silip yeniden takın.');const e=seri(),git=new Set([...s.l,...s.e.map(x=>x.o)]);for(const a of git)kok.remove(a.m);P=P.filter(a=>!git.has(a));eline(s.g,e,s.e)}
function kopya(){if(!sec.size||H||asama!==1)return;const g=secGoreli(false);if(!g)return;const s=say(),i={};for(const x of [...g.g,...g.e])i[x.id]=(i[x.id]||0)+1;for(const x in i)if(hak(x,s)<i[x])return soyle(`Kitte yeterli parça kalmadı: ${TUR[x].ad}`);eline(g.g,null,g.e)}
function sil(){if(asama!==1||DENE)return;if(H){const t=H.eski;if(t){birak(false);islendi()}else birak();return}if(!sec.size)return;for(const a of sec){kok.remove(a.m);a.es?.at()}P=P.filter(a=>!sec.has(a));sec.clear();esnekGuncel();islendi()}
/* ---------- arayüz ---------- */
let kat='hepsi',uyz=0;function soyle(t){$('ipucu').textContent=t;clearTimeout(uyz);uyz=setTimeout(yenile,3500)}
function kartlar(){const s=say(),a=$('ara').value.toLocaleLowerCase('tr').trim(),el=$('parcalar');
  if(!el.children.length)for(const k of KATALOG){const b=document.createElement('button');b.className='kart';b.dataset.id=k.id;b.title=k.id;const i=new Image();i.src=k.img;i.alt='';b.append(i,document.createElement('b'),k.ad);b.onclick=()=>katalogdan(k.id);el.append(b)}
  for(const b of el.children){const k=TUR[b.dataset.id],h=hak(k.id,s);b.hidden=(a?!(k.ad+' '+k.id).toLocaleLowerCase('tr').includes(a):kat!=='hepsi'&&k.kat!==kat);b.children[1].textContent=h===Infinity?'':h;b.disabled=h<=0&&H?.kat!==k.id;b.classList.toggle('sec',H?.kat===k.id)}}
const parlak=new Map();function vurgu(a,ac){if(a.es){a.es.mal.emissive.set(ac?0xe4572e:0);a.es.mal.emissiveIntensity=.5;ac?parlak.set(a,1):parlak.delete(a);return}if(ac&&!parlak.has(a)){a.m.material=TUR[a.id].mat.map(x=>{const y=x.clone();y.emissive.set(0xe4572e);y.emissiveIntensity=.38;return y});parlak.set(a,1)}else if(!ac&&parlak.has(a)){a.m.material.forEach(x=>x.dispose());a.m.material=TUR[a.id].mat;parlak.delete(a)}}
function dugme(l){const A=$('arac');A.replaceChildren(...l.map(x=>{if(x==='aci'){const s=document.createElement('select');s.title='Dönüş açısı';for(const d of [15,30,45,90])s.add(new Option(d+'°',d,false,d==aci));s.onchange=()=>aci=+s.value;return s}const b=document.createElement('button');b.textContent=x[0];b.title=x[2]||'';b.onclick=x[1];return b}));A.hidden=!l.length}
function yenile(){kartlar();for(const a of [...parlak.keys()])if(!sec.has(a)||!P.includes(a))vurgu(a,false);if(!adimda)for(const a of sec)vurgu(a,true);
  $('geri').disabled=!gec.length||!!adimda;$('ileri').disabled=!ile.length||!!adimda;$('adim').disabled=!P.length||asama!==1;
  okYer();if(adimda||asama!==1)dugme([]);
  else if(DENE){dugme([['◀ Çevir',()=>{}],['Çevir ▶',()=>{}],['Bitti',deneBitir,'Esc']]);deneTut($('arac').children[0],-1);deneTut($('arac').children[1],1)}
  else if(H?.esnek)dugme([...(H.uc.length>1?[['Bitir',esnekBitir,'Enter']]:[]),['Vazgeç',()=>birak(),'Esc']]);
  else if(H)dugme([['Döndür',()=>don(1),'R'],'aci',['Öne yatır',yatir,'X'],['Yana yatır',()=>yatir(1),'Z'],['Ters çevir',()=>noktaDegis(true),'F'],['Başka delik',()=>noktaDegis(false),'Tab'],['İçeri',()=>kaydir(1),']'],['Dışarı',()=>kaydir(-1),'['],[H.eski?'Sil':'Bırak',sil,'Esc']]);
  else if(sec.size)dugme([['Taşı',tasi,'M'],['Kopyala',kopya,'C'],['Döndür',()=>don(1),'R'],'aci',['Öne yatır',yatir,'X'],['Yana yatır',()=>yatir(1),'Z'],['Hareketi dene',()=>{deneBasla();if(DENE)requestAnimationFrame(deneAdim)},'Dişli, mil, tekerlek veya motoru çevirir'],['Bağlı parçaları seç',()=>{sec=new Set([...sec].flatMap(a=>[...grup(a)]));yenile()},'G'],['Sil',sil,'Delete']]);
  else dugme([]);
  kabloCiz();if(asama===2)kabloPanel();$('ipucu').textContent=adimda?'':DENE?'Çevir düğmelerine basılı tutun. Bağlı dişliler ve kollar birlikte hareket eder. Bitti deyince robot eski hâline döner.':asama===2?'Önce cihazı, sonra beyindeki yuvayı seçin. Cihazlara 3B görünümde de dokunabilirsiniz.':H?.esnek?(ESNEK[TUR[H.esnek].f].tip==='ip'?`İpin ${H.uc.length+1}. ucunu takacağınız deliği veya pimi seçin.`:H.uc.length<2?`Lastiğin ${H.uc.length+1}. temas noktasını seçin.`:'İsterseniz 3. temas noktasını seçin ya da Bitir’e basın.'):H?'Bir deliğin üstüne gelip tıklayın: parça kendiliğinden oturur. Boş yere tıklarsanız zemine konur.':sec.size?`${sec.size} parça seçili. Oklara tıklayarak döndürün. Çoklu seçim için Shift ile tıklayın.`:P.length?'':'Soldan bir parça seçin, sonra zemine tıklayın.';
  const k=new T.Box3();for(const a of P)k.union(a.m.geometry.boundingBox.clone().applyMatrix4(a.m.matrixWorld));const b=k.getSize(V());$('durum').textContent=P.length?`${P.length} parça, ${b.x.toFixed(0)} × ${b.z.toFixed(0)} × ${b.y.toFixed(0)} mm (en × boy × yükseklik)`:'';ciz()}
function bak(t){const k=new T.Box3();for(const a of P)k.union(a.m.geometry.boundingBox.clone().applyMatrix4(a.m.matrixWorld));if(k.isEmpty())k.set(V(-60,0,-60),V(60,50,60));const c=k.getCenter(V()),r=Math.max(35,k.getSize(V()).length()/2);
  const y={iso:V(.6,.55,.85),ust:V(0,1,.001),on:V(0,.08,1),yan:V(1,.08,0)}[t]||C.position.clone().sub(O.target);O.target.copy(c);C.position.copy(c).add(y.setLength(r/Math.sin(D(17.5))*Math.max(1,.95/C.aspect)));O.update();ciz()}
function adimGoster(n){adimda=n;P.forEach((a,i)=>{a.m.visible=!n||i<n;vurgu(a,n&&i===n-1)});izg.visible=true;if(n){$('as').max=P.length;$('as').value=n;$('at').textContent=`${n} / ${P.length}: ${TUR[P[n-1].id].ad}`;$('a0').disabled=n<2;$('a1').disabled=n>=P.length}$('adimlar').hidden=!n;yenile()}
function indir(ad,url){const a=document.createElement('a');a.href=url;a.download=ad;a.click()}
const dosyaAdi=()=>($('ad').value.trim()||'robot').replace(/[\\/:*?"<>|]+/g,'-');
const gecerli=(s,i,l)=>Array.isArray(s)&&!!TUR[s[0]]&&(s.length===8||s.length===9)&&s.slice(1,8).every(Number.isFinite)&&(s[8]===undefined||(ESNEK[TUR[s[0]].f]?Array.isArray(s[8])&&s[8].length>1&&s[8].length<4&&s[8].every(q=>Array.isArray(q)&&q.length===7&&q.every(Number.isFinite)&&Array.isArray(l[q[0]])&&!Array.isArray(l[q[0]][8])):!!CIHAZ[TUR[s[0]].f]?.y.includes(s[8])));
/* ---------- kablolama ---------- */
const mekPar=()=>P.filter(a=>!a.es).map(a=>({id:a.id,f:TUR[a.id].f,k:TUR[a.id],m:a.m.matrixWorld,kablo:a.kablo,a}));const beyin=()=>P.find(a=>TUR[a.id].f==='6685');
let kabIz='';function kabloCiz(){const b=beyin(),l=b&&!adimda?P.filter(a=>a.kablo):[],iz=l.length?P.map(a=>a.es?'':a.id+a.kablo+a.m.matrixWorld.elements.map(v=>v.toFixed(1))).join():'';if(iz&&iz===kabIz)return;kabIz=iz;kabloSil(kabG);if(!l.length)return;const mb=b.m.matrixWorld,k=DENE?null:engeller(P.filter(a=>!a.es).map(a=>({k:TUR[a.id],m:a.m.matrixWorld})),mb);for(const a of l)kabG.add(kabloAg(TUR[a.id].f,a.m.matrixWorld,a.kablo,mb,k))}
let cihaz=null;function tak(y){const es=P.find(a=>a.kablo===y);if(!cihaz){if(es){es.kablo=undefined;islendi()}else soyle('Önce soldan bir cihaz seçin.');return}const n=CIHAZ[TUR[cihaz.id].f];
  if(!n.y.includes(y))return soyle(n.y[0]==='B'?'Bataryanın turuncu kablosu yalnızca turuncu yuvaya girer.':n.y[0]==='G'?'Göz sensörünün kablosu yalnızca turkuaz yuvaya girer.':`${n.ad} 1, 2, 3 veya 4 numaralı porta takılır.`);if(es)es.kablo=undefined;cihaz.kablo=y;cihaz=null;sec.clear();islendi()}
const cihazSec=a=>{cihaz=cihaz===a?null:a;sec=new Set(cihaz?[cihaz]:[]);yenile()};
let kural=[];function kabloPanel(){const k=$('kablo'),b=beyin(),l=P.filter(a=>CIHAZ[TUR[a.id].f]),say={},ad=new Map();for(const a of l){const n=CIHAZ[TUR[a.id].f].ad;say[n]=(say[n]||0)+1;ad.set(a,n+(n==='Motor'?' '+say[n]:''))}
  const par=mekPar();let S0=null;try{S0=par.length?coz(par):null}catch(e){console.error(e)}const s=(()=>{const q={};for(const a of P)q[a.id]=(q[a.id]||0)+1;return q})(),kk=+$('kit').value;kural=denetle(par,S0,kk?Object.keys(s).filter(i=>s[i]>kk*TUR[i].adet).map(i=>`${TUR[i].ad} (${s[i]} kullanıldı, kitte ${kk*TUR[i].adet})`):[]);
  const E=(t,c,...x)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...x);return e};k.replaceChildren(E('h2','','Cihazlar'));if(!l.length)k.append(E('p','','Robotta elektronik parça yok. Tasarla adımında Elektronik bölümünden ekleyin.'));
  for(const a of l){const d=E('button','cihaz'+(cihaz===a?' sec':'')),i=new Image();i.src=TUR[a.id].img;i.alt='';d.append(i,E('span','',ad.get(a)),E('small',a.kablo?'takili':'',a.kablo?YUVA_AD[a.kablo]:'takılı değil'));d.setAttribute('aria-pressed',cihaz===a);d.onclick=()=>cihazSec(a);k.append(d)}
  k.append(E('h2','','Beyin'));if(!b)k.append(E('p','','Robotta beyin yok.'));else{const kutu=E('div','beyin');for(const y of ['1','2','3','4','B','G']){const t=l.find(a=>a.kablo===y),q=E('button','yuva y'+y+(t?' dolu':''),E('b','',{B:'Batarya',G:'Göz'}[y]||y),E('small','',t?ad.get(t):'boş'));q.title=t&&!cihaz?'Çıkarmak için dokunun':YUVA_AD[y];q.disabled=!!cihaz&&!CIHAZ[TUR[cihaz.id].f].y.includes(y);q.onclick=()=>tak(y);kutu.append(q)}k.append(kutu,E('p','not','Tekerlek motorlarını 1 (sağ) ve 4 (sol), kol motorlarını 2 ve 3 numaralı portlara takın. Dolu yuvaya dokununca kablo çıkar.'))}
  k.append(E('h2','','Sahaya çıkış kontrolü'));const u=E('ul','kontrol');for(const r of kural)u.append(E('li',r.ok?'ok':r.zor?'zor':'uyar',r.m));k.append(u);const g=E('button','ana','Sahaya çık');g.disabled=kural.some(r=>r.zor&&!r.ok);g.onclick=()=>asamaSec(3);k.append(g)}
/* ---------- aşamalar ---------- */
let TS=null;async function asamaSec(n){if(n===asama)return;deneBitir();if(H)birak();if(adimda)adimGoster(0);sec.clear();cihaz=null;
  if(n===3){asama=2;kabloPanel();const h=kural.filter(r=>r.zor&&!r.ok);if(h.length){gorun();yenile();return soyle('Robot henüz sahaya çıkamaz: '+h.map(r=>r.m).join(', ')+'.')}}
  if(TS){TS.kapat();TS=null}asama=n;gorun();if(n===3){$('test').textContent='Saha hazırlanıyor…';try{const {testBaslat}=await import('./test.js');if(asama!==3)return;kamKay=[C.position.clone(),O.target.clone()];TS=await testBaslat({R3:R,C,O,kap:$('test'),TUR,P:P.filter(a=>!a.es),esnek:P.filter(a=>a.es).map(a=>({id:a.id,uc:a.uc}))});if(asama!==3){TS.kapat();TS=null}}catch(e){console.error(e);asama=2;gorun();yenile();soyle('Saha açılamadı. Sayfayı yenileyip tekrar deneyin.')}}
  else{if(kamKay){C.position.copy(kamKay[0]);O.target.copy(kamKay[1]);kamKay=null;O.update()}yenile()}}
let kamKay=null;function gorun(){document.body.dataset.asama=asama;for(const b of $('asama').children)b.setAttribute('aria-current',+b.dataset.n===asama?'step':'false');$('ipucu').textContent='';$('arac').hidden=true;if(asama===3)$('durum').textContent=''}
$('asama').onclick=e=>{const n=+e.target.closest('button')?.dataset.n;if(n)asamaSec(n)};
$('ornek').onclick=()=>{deneBitir();if(P.length&&!ornekOnay){$('ornek').textContent='Sahnenin yerine gelsin mi?';ornekOnay=setTimeout(()=>{ornekOnay=0;$('ornek').textContent='Örnek robot'},3000);return}clearTimeout(ornekOnay);ornekOnay=0;$('ornek').textContent='Örnek robot';if(adimda)adimGoster(0);kur(ornek());$('ad').value='Competition Advanced 2.0';islendi();bak('iso')};let ornekOnay=0;
$('geri').onclick=()=>git(gec,ile);$('ileri').onclick=()=>git(ile,gec);
let yeniOnay=0;$('yeni').onclick=()=>{deneBitir();if(!P.length&&!H)return;if(!yeniOnay){$('yeni').textContent='Sahne silinsin mi?';yeniOnay=setTimeout(()=>{yeniOnay=0;$('yeni').textContent='Yeni'},3000);return}clearTimeout(yeniOnay);yeniOnay=0;$('yeni').textContent='Yeni';if(adimda)adimGoster(0);kur([]);$('ad').value='Yeni robot';islendi()};
$('kaydet').onclick=()=>{if(H)birak();const u=URL.createObjectURL(new Blob([JSON.stringify({tur:'go-robot',surum:1,ad:$('ad').value,p:seri()})],{type:'application/json'}));indir(dosyaAdi()+'.json',u);setTimeout(()=>URL.revokeObjectURL(u),5000)};
$('ac').onclick=()=>$('dosya').click();$('dosya').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(j.tur!=='go-robot'||!Array.isArray(j.p)||!j.p.every(gecerli))throw 0;if(adimda)adimGoster(0);kur(j.p);$('ad').value=String(j.ad||'Robot').slice(0,40);islendi();bak('iso')}catch{soyle('Bu dosya açılamadı. Buradan kaydedilmiş bir robot dosyası seçin.')}};
$('foto').onclick=()=>{deneBitir();if(H)birak();sec.clear();yenile();izg.visible=false;R.render(S,C);const u=R.domElement.toDataURL('image/png');izg.visible=true;ciz();indir(dosyaAdi()+'.png',u)};
$('liste').onclick=()=>{const s={};for(const a of P)s[a.id]=(s[a.id]||0)+1;const k=+$('kit').value,di=$('di');di.innerHTML='<h2>Parça listesi</h2>';if(!P.length)di.append('Henüz parça eklenmedi.');else{const t=document.createElement('table');t.innerHTML='<tr><th></th><th>Parça</th><th>No</th><th>Adet</th></tr>';for(const x of KATALOG)if(s[x.id]){const r=t.insertRow(),i=new Image();i.src=x.img;i.alt='';r.insertCell().append(i);r.insertCell().textContent=x.ad;r.insertCell().textContent=x.id;const c=r.insertCell();c.textContent=k?`${s[x.id]} / ${k*x.adet}`:s[x.id];if(k&&s[x.id]>k*x.adet)c.className='fazla'}di.append(t)}$('d').showModal()};
$('adim').onclick=()=>{deneBitir();if(adimda)return adimGoster(0);birak();sec.clear();adimGoster(1);bak('iso')};$('ak').onclick=()=>adimGoster(0);$('a0').onclick=()=>adimda>1&&adimGoster(adimda-1);$('a1').onclick=()=>adimda<P.length&&adimGoster(adimda+1);$('as').oninput=e=>adimGoster(+e.target.value);
$('ara').oninput=kartlar;$('kit').onchange=yenile;$('ad').onchange=sakla;$('gorunum').onclick=e=>{const g=e.target.dataset.g;if(g)bak(g)};
for(const [k,a] of KAT){const b=document.createElement('button');b.textContent=a;b.setAttribute('aria-pressed',k===kat);b.onclick=()=>{kat=k;$('ara').value='';for(const x of $('sekme').children)x.setAttribute('aria-pressed',x===b);kartlar();$('parcalar').scrollTop=0};$('sekme').append(b)}
const yer=e=>{const r=$('c').getBoundingClientRect();imlec={x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2}};let bas=null;
$('c').addEventListener('pointerdown',e=>{bas=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null});
$('c').addEventListener('pointermove',e=>{if(e.buttons&&e.pointerType==='mouse')return;if(!e.isPrimary)return;yer(e);if(H)izle();else $('c').style.cursor=okVur()?'pointer':''});
$('c').addEventListener('pointerleave',()=>{if(H&&matchMedia('(hover:hover)').matches){hay.visible=false;isaret.visible=false;imlec=null;ciz()}});
$('c').addEventListener('pointerup',e=>{if(asama===3||DENE||!bas||Math.hypot(e.clientX-bas[0],e.clientY-bas[1])>6||adimda)return;bas=null;yer(e);if(H){izle();yerlestir();return}{const o=okVur();if(o){secDon(o[0],o[1]*D(+aci));return}}
  const h=vur(),a=h?.object.userData.a;if(asama===2){if(!a)return;const f=TUR[a.id].f;if(a.es)return;if(CIHAZ[f])cihazSec(a);else if(f==='6685'){let en=16,y=null;for(const k in YUVA){const m=yuvaYer(k,a.m.matrixWorld)[0].distanceTo(h.point);if(m<en){en=m;y=k}}if(y)tak(y)}return}if(!e.shiftKey)sec=new Set(a&&!(sec.size===1&&sec.has(a))?[a]:[]);else if(a)sec.has(a)?sec.delete(a):sec.add(a);yenile()});
addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName)||$('d').open||!KATALOG.length||asama===3)return;const k=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){if(k==='z'){e.preventDefault();e.shiftKey?git(ile,gec):git(gec,ile)}else if(k==='y'){e.preventDefault();git(ile,gec)}else if(k==='a'){e.preventDefault();if(!H&&!adimda){sec=new Set(P);yenile()}}return}
  if(adimda){if(k==='arrowright')$('a1').click();else if(k==='arrowleft')$('a0').click();else if(k==='escape')adimGoster(0);return}
  const f={r:()=>don(e.shiftKey?-1:1),x:()=>yatir(0),z:()=>yatir(1),f:()=>noktaDegis(true),enter:H?.esnek&&esnekBitir,']':()=>kaydir(1),'[':()=>kaydir(-1),m:tasi,c:kopya,g:()=>{if(sec.size){sec=new Set([...sec].flatMap(a=>[...grup(a)]));yenile()}},delete:sil,backspace:sil,escape:()=>{if(DENE)deneBitir();else if(H)birak();else{sec.clear();yenile()}},tab:H&&(()=>noktaDegis(false))}[k];if(f){e.preventDefault();f()}});
await yukle();$('yukle').remove();try{const j=JSON.parse(localStorage.getItem('goatolye'));if(j?.p?.length){kur(j.p);$('ad').value=j.ad||'Robot';son=JSON.stringify(seri());bak('iso')}}catch{}
yenile();boyut();window.ATOLYE={T,C,O,TUR,ekran(p){const q=p.clone().project(C),r=$('c').getBoundingClientRect();return[r.left+(q.x+1)/2*r.width,r.top+(1-q.y)/2*r.height]},get P(){return P},get H(){return H},dp,grup,kur,seri,bak,islendi,asamaSec,ornek,get TS(){return TS},get kural(){return kural},get DENE(){return DENE},okG,sec:l=>{sec=new Set(l);yenile()}};
