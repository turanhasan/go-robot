// Robotun mekanik çözümü: hangi parçalar tek gövde, neler nerede döner, motor neyi çevirir.
import * as T from 'three';
export const DIS={2180:8,2181:16,2182:24,2191:24},TEKER={1383:25.25,1384:25.2,165:17.5,164:12.3};
const PIM=new Set(['2260','2261','2258','2268','2269','2271']),YUV=new Set([...Object.keys(DIS),...Object.keys(TEKER),...PIM,'207','154','143','2234','2238','2221','124','328','468','430','438']);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),MODUL=.79375;
// Pim kare yuvaya da girer (boşta dönen dişli); iki pim veya iki mil birbirine girmez.
export const uyar=(a,b)=>!((a==='p'||a==='m')&&(b==='p'||b==='m'));
// İki bağlantı noktası gerçekten kavuşuyor mu? (mil ve uzun pimde boy içinde kayabilir)
export const bagli=(u,v)=>{if(!uyar(u.t,v.t)||u.d.dot(v.d)>-.99)return false;const f=v.p.clone().sub(u.p),m=u.L?u:v.L?v:null;
  if(m){const h=m===u?f:f.negate(),t=h.dot(m.d);return t>-.5&&t<m.L-1.5&&h.addScaledVector(m.d,-t).length()<.3}return f.length()<.3};
// Çarpışma kutuları (parça ekseninde): L parçalar delik delik, diğerleri tek kutu
export function kutular(k){if(k._k)return k._k;let r;if(['145','148','150','1199','157'].includes(k.f))r=k.port.filter(q=>q.t==='h'&&q.d.z>0).map(q=>({c:V(q.p.x,q.p.y,0),h:V(6,6,3)}));
  else r=[{c:V(...k.min).add(V(...k.max)).multiplyScalar(.5),h:V(...k.max).sub(V(...k.min)).multiplyScalar(.5)}];return k._k=r}
class Birlik{constructor(n){this.a=Array.from({length:n},(_,i)=>i)}bul(i){while(this.a[i]!==i)i=this.a[i]=this.a[this.a[i]];return i}kat(i,j){i=this.bul(i);j=this.bul(j);if(i===j)return false;this.a[Math.max(i,j)]=Math.min(i,j);return true}}
const esEksen=(a,b)=>{const f=b.q.clone().sub(a.q);return Math.abs(a.n.dot(b.n))>.99&&f.addScaledVector(a.n,-f.dot(a.n)).length()<1};

/* parca: [{id,f,k(katalog kaydı),m(Matrix4)}] */
export function coz(par){
  const N=par.length,B=new Birlik(N),nok=par.map(a=>a.k.port.map(q=>({p:q.p.clone().applyMatrix4(a.m),d:q.d.clone().transformDirection(a.m),t:q.t,L:q.L}))),mer=par.map(a=>a.k.geo.boundingSphere.center.clone().applyMatrix4(a.m)),yc=par.map(a=>a.k.geo.boundingSphere.radius);
  const bag=[];// {a,b,q,n,tip}
  for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){if(mer[i].distanceTo(mer[j])>yc[i]+yc[j]+2)continue;
    for(const u of nok[i])for(const v of nok[j]){if(!bagli(u,v))continue;const c=u.t+v.t;if(c==='hh'||c==='ss'||c==='sh'||c==='hs')continue;
      const mi=(u.t==='m'||u.t==='p')?i:j,di=mi===i?j:i,mu=mi===i?u:v;let tip=mu.t==='p'?(par[mi].f==='328'||(mi===i?v:u).t==='s'?'mil':'pim'):(mi===i?v:u).t==='h'?'mil':par[di].f==='6690'?'motor':'sabit';
      bag.push({a:mi,b:di,q:(mi===i?v:u).p.clone(),n:mu.d.clone(),tip})}}
  for(const e of bag)if(e.tip==='sabit')B.kat(e.a,e.b);
  for(let i=0;i<N;i++)if(PIM.has(par[i].f)){const e=bag.find(e=>e.a===i&&e.tip==='pim'&&!PIM.has(par[e.b].f));if(e)B.kat(i,e.b)}
  const dis=[];for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=DIS[par[i].f],b=DIS[par[j].f];if(!a||!b)continue;const n=V(0,0,1).transformDirection(par[i].m),n2=V(0,0,1).transformDirection(par[j].m);if(Math.abs(n.dot(n2))<.99)continue;
    const c=V().applyMatrix4(par[i].m),e=V().applyMatrix4(par[j].m),f=e.clone().sub(c),x=f.dot(n);if(Math.abs(x)<5&&Math.abs(f.addScaledVector(n,-x).length()-MODUL*(a+b))<1.3)dis.push({a:i,b:j,c1:c,c2:e,n1:a,n2:b,n})}
  const beyin=par.findIndex(a=>a.f==='6685');let G;
  const govdeBul=()=>{if(beyin>=0)return B.bul(beyin);const s={};let en=0,g=0;for(let i=0;i<N;i++){const r=B.bul(i);s[r]=(s[r]||0)+1;if(s[r]>en){en=s[r];g=r}}return g};
  for(let tur=0;tur<400;tur++){
    // iki ayrı eksenden bağlı iki küme artık tek gövdedir
    let deg=false;const cift={};for(const e of bag){const a=B.bul(e.a),b=B.bul(e.b);if(a===b)continue;(cift[Math.min(a,b)+'_'+Math.max(a,b)]??=[]).push(e)}
    for(const k in cift){const l=cift[k];if(l.some(e=>!esEksen(l[0],e))){B.kat(l[0].a,l[0].b);deg=true;break}}if(deg)continue;
    G=govdeBul();
    // tek pimle asılı uç kümeler: pim sıkıdır, bağlı olduğu parçayla birlikte hareket eder
    const kom={},ozel=new Set([G]);for(const e of bag){const a=B.bul(e.a),b=B.bul(e.b);if(a===b)continue;(kom[a]??=new Set()).add(b);(kom[b]??=new Set()).add(a);if(e.tip!=='pim'){ozel.add(B.bul(e.a));if(e.tip==='motor')ozel.add(B.bul(e.b))}}
    for(const d of dis)if(B.bul(d.a)!==B.bul(d.b)){ozel.add(B.bul(d.a));ozel.add(B.bul(d.b))}
    for(const a in kom)if(kom[a].size===1&&!ozel.has(+a)){B.kat(+a,[...kom[a]][0]);deg=true;break}if(deg)continue;
    // aynı düzenekte eksenler paralel olmalı; aykırı eklem sabitlenir
    const M=new Birlik(N);for(const e of [...bag,...dis]){const a=B.bul(e.a),b=B.bul(e.b);if(a!==b&&a!==G&&b!==G)M.kat(a,b)}
    const eks={};for(const t of ['motor','mil','pim'])for(const e of bag){if(e.tip!==t)continue;const a=B.bul(e.a),b=B.bul(e.b);if(a===b)continue;const m=M.bul(a!==G?a:b);eks[m]??=e.n;if(Math.abs(eks[m].dot(e.n))<.99){B.kat(a,b);deg=true;break}}
    if(!deg)break}
  G=govdeBul();const no={},kume=[];const kumeNo=i=>{const r=B.bul(i);if(!(r in no)){no[r]=kume.length;kume.push([])}return no[r]};kumeNo(G);
  const kn=par.map((_,i)=>{const c=kumeNo(i);kume[c].push(i);return c});
  const eklem=[],gor=new Set();for(const e of bag){const a=kn[e.a],b=kn[e.b];if(a===b)continue;const x=e.tip+a+'_'+b;if(e.tip!=='motor'&&gor.has(a+'_'+b)||gor.has(x))continue;gor.add(x);if(e.tip!=='motor')gor.add(a+'_'+b);eklem.push({a,b,q:e.q,n:e.n,tip:e.tip,motor:e.tip==='motor'?e.b:-1})}
  const disli=dis.filter(d=>kn[d.a]!==kn[d.b]).map(d=>({...d,a:kn[d.a],b:kn[d.b]}));
  // gövdeye ulaşamayan kümeler
  const ul=new Set([0]);for(let d=true;d;){d=false;for(const e of [...eklem,...disli])if(ul.has(e.a)!==ul.has(e.b)){ul.add(e.a);ul.add(e.b);d=true}}
  const kopuk=[];kume.forEach((k,i)=>{if(!ul.has(i))kopuk.push(...k)});
  const milli=new Set(bag.filter(e=>e.tip==='motor').map(e=>e.b)),donen=new Set(eklem.filter(e=>e.tip==='motor').map(e=>e.motor));
  const motorlar=par.map((a,i)=>i).filter(i=>par[i].f==='6690').map(i=>({i,mil:milli.has(i),kilit:milli.has(i)&&!donen.has(i)}));
  // düzenekler
  const M=new Birlik(kume.length);for(const e of [...eklem,...disli])if(e.a&&e.b)M.kat(e.a,e.b);
  const dz={};for(const e of eklem){const m=M.bul(e.a||e.b);(dz[m]??={e:[],d:[]}).e.push(e)}for(const d of disli)dz[M.bul(d.a||d.b)]?.d.push(d);
  const S={par,kume,kn,eklem,disli,kopuk,motorlar,poz:kume.map(()=>new T.Matrix4()),aci:kume.map(()=>0)};
  S.duzenek=Object.values(dz).map(x=>new Duzenek(S,x.e,x.d));S.carp=new Carpisma(S);return S}

class Duzenek{
  constructor(S,e,d){this.S=S;this.n=(e.find(x=>x.tip==='motor')||e[0]).n.clone();this.o=e[0].q.clone();const n=this.n;this.e1=(Math.abs(n.y)<.9?V(0,1,0):V(1,0,0)).cross(n).normalize();this.e2=n.clone().cross(this.e1);
    this.g=[...new Set([...e,...d].flatMap(x=>[x.a,x.b]))].filter(x=>x);this.ix={};this.g.forEach((b,i)=>this.ix[b]=i);this.s=new Float64Array(this.g.length*3);
    const p=q=>{const f=q.clone().sub(this.o);return[f.dot(this.e1),f.dot(this.e2)]};
    this.piv=[];const gor=new Set();for(const x of e){const k=Math.min(x.a,x.b)+'_'+Math.max(x.a,x.b);if(gor.has(k))continue;gor.add(k);this.piv.push([x.a,x.b,p(x.q)])}
    this.mot=e.filter(x=>x.tip==='motor').map(x=>({mil:x.a,gov:x.b,motor:x.motor,fi:0,yon:Math.sign(V(0,1,0).transformDirection(S.par[x.motor].m).dot(n))}));
    this.dis=d.map(x=>{const a=p(x.c1),b=p(x.c2);return{a:x.a,b:x.b,p1:a,p2:b,n1:x.n1,n2:x.n2,al:Math.atan2(b[1]-a[1],b[0]-a[0])}});
    this.hedef=null;this.sikisti=false}
  al(s,b){const i=this.ix[b];return i===undefined?[0,0,0]:[s[i*3],s[i*3+1],s[i*3+2]/20]}
  yer(s,b,q){const [x,y,t]=this.al(s,b),c=Math.cos(t),z=Math.sin(t);return[x+c*q[0]-z*q[1],y+z*q[0]+c*q[1]]}
  art(s,fi){const r=[];for(const [a,b,q] of this.piv){const u=this.yer(s,a,q),v=this.yer(s,b,q);r.push(u[0]-v[0],u[1]-v[1])}
    if(!this.elle)this.mot.forEach((m,i)=>r.push(20*(this.al(s,m.mil)[2]-this.al(s,m.gov)[2]-fi[i])));
    for(const d of this.dis){const u=this.yer(s,d.a,d.p1),v=this.yer(s,d.b,d.p2);let al=Math.atan2(v[1]-u[1],v[0]-u[0])-d.al;al=Math.atan2(Math.sin(al),Math.cos(al));r.push(20*(d.n1*(this.al(s,d.a)[2]-al)+d.n2*(this.al(s,d.b)[2]-al))/Math.max(d.n1,d.n2))}
    if(this.hedef)for(const [b,t] of this.hedef)r.push(20*(this.al(s,b)[2]-t));return r}
  coz(fi){const s=Float64Array.from(this.s),n=s.length;let r;
    for(let k=0;k<8;k++){r=this.art(s,fi);let en=0;for(const x of r)en=Math.max(en,Math.abs(x));if(en<.004)return s;const m=r.length,J=[];
      for(let j=0;j<n;j++){const e=s[j];s[j]=e+1e-4;const q=this.art(s,fi);s[j]=e;J.push(q.map((x,i)=>(x-r[i])/1e-4))}
      const A=Array.from({length:m},(_,i)=>{const w=new Float64Array(m+1);for(let l=0;l<m;l++)for(let j=0;j<n;j++)w[l]+=J[j][i]*J[j][l];w[i]+=1e-6;w[m]=-r[i];return w});
      for(let c=0;c<m;c++){let p=c;for(let i=c+1;i<m;i++)if(Math.abs(A[i][c])>Math.abs(A[p][c]))p=i;[A[c],A[p]]=[A[p],A[c]];const d=A[c][c]||1e-12;for(let i=c+1;i<m;i++){const f=A[i][c]/d;if(f)for(let l=c;l<=m;l++)A[i][l]-=f*A[c][l]}}
      const y=new Float64Array(m);for(let i=m-1;i>=0;i--){let t=A[i][m];for(let l=i+1;l<m;l++)t-=A[i][l]*y[l];y[i]=t/(A[i][i]||1e-12)}
      for(let j=0;j<n;j++)for(let i=0;i<m;i++)s[j]+=J[j][i]*y[i]}
    r=this.art(s,fi);return r.every(x=>Math.abs(x)<.25)?s:null}
  uygula(s){const S=this.S;this.s=s;for(const b of this.g){const [x,y,t]=this.al(s,b),q=new T.Matrix4().makeRotationAxis(this.n,t),o=this.o.clone().applyMatrix4(q);q.setPosition(this.o.clone().sub(o).addScaledVector(this.e1,x).addScaledVector(this.e2,y));S.poz[b].copy(q);S.aci[b]=t}}
  // hiz: motor parça no -> rad/s
  ilerle(hiz,dt){const w=this.mot.map(m=>(hiz[m.motor]||0)*m.yon);if(!w.some(x=>x)&&!this.hedef){this.sikisti=false;return}
    const fi=this.mot.map((m,i)=>m.fi+w[i]*dt),eski=this.s,s=this.coz(fi);if(!s){this.sikisti=true;return}
    this.uygula(s);if(this.S.carp.kotu(this.g)){this.uygula(eski);this.sikisti=true;return}this.S.carp.onay();this.sikisti=false;this.mot.forEach((m,i)=>m.fi=fi[i])}}

// Robotun kendi parçalarına ve zemine çarpma denetimi
class Carpisma{
  constructor(S){this.S=S;this.k=[];S.par.forEach((a,i)=>{if(!YUV.has(a.f))for(const b of kutular(a.k)){const m=a.m.clone().multiply(new T.Matrix4().makeTranslation(b.c.x,b.c.y,b.c.z));this.k.push({c:S.kn[i],m,h:b.h,r:b.h.length(),i})}});
    let y=1e9;S.par.forEach(a=>{const b=a.k.geo.boundingBox.clone().applyMatrix4(a.m);y=Math.min(y,b.min.y)});this.zemin=y;this.yok=new Set();this.alt={};this.yeni={};this.guncel(null);
    for(let i=0;i<this.k.length;i++)for(let j=i+1;j<this.k.length;j++)if(this.k[i].c!==this.k[j].c&&this.kes(this.k[i],this.k[j]))this.yok.add(i*10000+j)}
  guncel(g){for(const k of this.k)if(!g||g.includes(k.c)){k.w=this.S.poz[k.c].clone().multiply(k.m);k.o=V().setFromMatrixPosition(k.w);k.x=[0,1,2].map(i=>V().setFromMatrixColumn(k.w,i))}}
  kes(a,b){const d=b.o.clone().sub(a.o);if(d.length()>a.r+b.r)return false;const ha=[a.h.x-.7,a.h.y-.7,a.h.z-.7],hb=[b.h.x-.7,b.h.y-.7,b.h.z-.7],ay=l=>{let r=0;for(let i=0;i<3;i++)r+=ha[i]*Math.abs(a.x[i].dot(l))+hb[i]*Math.abs(b.x[i].dot(l));return Math.abs(d.dot(l))>r};
    for(let i=0;i<3;i++)if(ay(a.x[i])||ay(b.x[i]))return false;for(let i=0;i<3;i++)for(let j=0;j<3;j++){const l=a.x[i].clone().cross(b.x[j]);if(l.lengthSq()>1e-4&&ay(l.normalize()))return false}return true}
  kotu(g){this.guncel(g);this.yeni={};for(const k of this.k)if(g.includes(k.c)){const y=k.o.y-Math.abs(k.x[0].y)*k.h.x-Math.abs(k.x[1].y)*k.h.y-Math.abs(k.x[2].y)*k.h.z;this.yeni[k.c]=Math.min(this.yeni[k.c]??1e9,y)}
    let kotu=false;for(const c in this.yeni)if(this.yeni[c]<this.zemin+.3&&this.yeni[c]<(this.alt[c]??1e9)-1e-4&&this.alt[c]!==undefined)kotu=true;
    if(!kotu)for(let i=0;i<this.k.length&&!kotu;i++)if(g.includes(this.k[i].c))for(let j=0;j<this.k.length;j++){if(this.k[j].c===this.k[i].c||g.includes(this.k[j].c)&&j<i)continue;const a=Math.min(i,j),b=Math.max(i,j);if(!this.yok.has(a*10000+b)&&this.kes(this.k[a],this.k[b])){kotu=true;break}}
    return kotu||!!this.ekSinir?.()}
  onay(){Object.assign(this.alt,this.yeni);}}
