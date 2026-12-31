// Elektronik: beyin yuvaları, cihaz kabloları ve sahaya çıkış kuralları
import * as T from 'three';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export const YUVA={1:[-19.4,0,-25,-1],2:[-6.4,0,-25,-1],3:[6.4,0,-25,-1],4:[19.2,0,-25,-1],B:[-19.5,0,25,1],G:[-6.6,0,25,1]};
export const YUVA_AD={1:'Port 1',2:'Port 2',3:'Port 3',4:'Port 4',B:'Batarya yuvası',G:'Göz sensörü yuvası'};
// çıkış noktası, yönü, kablo boyu (CAD modelindeki düz kablo), renk
export const CIHAZ={6686:{ad:'Batarya',c:[0,9.6,38],d:[0,0,1],boy:140,renk:0xf26a21,y:['B']},6690:{ad:'Motor',c:[-37,4,0],d:[-1,0,0],boy:155,renk:0x22282b,y:['1','2','3','4']},
 6695:{ad:'Göz sensörü',c:[0,5,12.5],d:[0,0,1],boy:160,renk:0x1c7f86,y:['G']},6696:{ad:'Elektromıknatıs',c:[-12.5,-4,0],d:[-1,0,0],boy:58,renk:0x22282b,y:['1','2','3','4']},6702:{ad:'LED tampon',c:[-12.5,8,0],d:[-1,0,0],boy:58,renk:0x22282b,y:['1','2','3','4']}};
export const cihazNo=f=>CIHAZ[f];
export function uc(f,mat){const c=CIHAZ[f];return[V(...c.c).applyMatrix4(mat),V(...c.d).transformDirection(mat)]}
export function yuvaYer(y,mat){const q=YUVA[y];return[V(q[0],q[1],q[2]).applyMatrix4(mat),V(0,0,q[3]).transformDirection(mat)]}
export function kabloYol(a,b){const L=a[0].distanceTo(b[0]),k=T.MathUtils.clamp(L*.45,14,55);return new T.CubicBezierCurve3(a[0],a[0].clone().addScaledVector(a[1],k),b[0].clone().addScaledVector(b[1],k),b[0].clone().addScaledVector(b[1],-3))}
/* Yassı şerit kablo: parçaların çevresinden dolaşan, köşeleri yuvarlatılmış yol */
const EN=3.1,KAL=1.3,ADM=6.35,mal={},malz=(k,r)=>mal[k]??=new T.MeshStandardMaterial({color:r,roughness:.45});
export function engeller(l,mb){// l: [{k,m}] -> beyin ekseninde kutular
  const t=mb.clone().invert(),r=[];for(const a of l)for(const h of a.k.cg||[]){const b=new T.Box3(),m=t.clone().multiply(a.m),v=new T.Vector3();for(let i=0;i<h.length;i+=3)b.expandByPoint(v.set(h[i],h[i+1],h[i+2]).applyMatrix4(m));r.push(b.expandByScalar(1.6))}return r}
const enYakin=d=>{const a=[Math.abs(d.x),Math.abs(d.y),Math.abs(d.z)],i=a.indexOf(Math.max(...a)),r=[0,0,0];r[i]=Math.sign(d.getComponent(i));return r};
const YON=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function rota(s,ds,e,de,kut){// eksenlere paralel en kısa, en az köşeli yol (A*)
  const ek=[0,1,2].map(i=>{const p=s.getComponent(i),q=e.getComponent(i),lo=Math.min(p,q)-38,hi=Math.max(p,q)+38,l=[p,q];for(let v=lo;v<=hi;v+=ADM)if(Math.abs(v-p)>3.6&&Math.abs(v-q)>3.6)l.push(v);return[...new Set(l)].sort((a,b)=>a-b)}),n=ek.map(l=>l.length),nr=(x,y,z)=>x+n[0]*(y+n[1]*z),bul=p=>[0,1,2].map(i=>ek[i].indexOf(p.getComponent(i)));
  const yakin=kut.filter(b=>b.max.x>ek[0][0]&&b.min.x<ek[0].at(-1)&&b.max.y>ek[1][0]&&b.min.y<ek[1].at(-1)&&b.max.z>ek[2][0]&&b.min.z<ek[2].at(-1)),dol=new Uint8Array(n[0]*n[1]*n[2]);
  const isle=(b,g,v)=>{const ar=[0,1,2].map(i=>{const mi=b.min.getComponent(i)-g,ma=b.max.getComponent(i)+g;let a=0;while(a<n[i]&&ek[i][a]<mi)a++;let c=a;while(c<n[i]&&ek[i][c]<=ma)c++;return[a,c]});for(let z=ar[2][0];z<ar[2][1];z++)for(let y=ar[1][0];y<ar[1][1];y++)for(let x=ar[0][0];x<ar[0][1];x++)dol[nr(x,y,z)]=Math.max(dol[nr(x,y,z)],v)};
  for(const b of yakin)isle(b,6,1);for(const b of yakin)isle(b,0,2);
  const S=bul(s),E=bul(e),N=dol.length,g=new Float32Array(N*6).fill(1e9),on=new Int32Array(N*6).fill(-1),ku=[];// ikili yığın
  const it=(f,d)=>{ku.push([f,d]);let i=ku.length-1;while(i){const p=(i-1)>>1;if(ku[p][0]<=ku[i][0])break;[ku[p],ku[i]]=[ku[i],ku[p]];i=p}},cek=()=>{const r=ku[0],l=ku.pop();if(ku.length){ku[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=ku.length)break;if(c+1<ku.length&&ku[c+1][0]<ku[c][0])c++;if(ku[i][0]<=ku[c][0])break;[ku[c],ku[i]]=[ku[i],ku[c]];i=c}}return r};
  const h=(x,y,z)=>(Math.abs(ek[0][x]-e.x)+Math.abs(ek[1][y]-e.y)+Math.abs(ek[2][z]-e.z))*.8,yi=d=>YON.findIndex(q=>q.every((v,i)=>v===d[i])),b0=nr(...S)*6+yi(ds),son=yi(de.map(v=>-v));g[b0]=0;it(h(...S),b0);let bit=-1;
  while(ku.length){const [,d]=cek();const dy=d%6,c=(d-dy)/6,x=c%n[0],y=Math.floor(c/n[0])%n[1],z=Math.floor(c/n[0]/n[1]);if(on[d]===-2)continue;if(x===E[0]&&y===E[1]&&z===E[2]){bit=d;break}const gd=g[d];
    for(let k=0;k<6;k++){if((k^1)===dy)continue;const X=x+YON[k][0],Y=y+YON[k][1],Z=z+YON[k][2];if(X<0||Y<0||Z<0||X>=n[0]||Y>=n[1]||Z>=n[2])continue;const c2=nr(X,Y,Z),L=Math.abs(ek[0][X]-ek[0][x])+Math.abs(ek[1][Y]-ek[1][y])+Math.abs(ek[2][Z]-ek[2][z]),D=dol[c2];
      let w=gd+L*(D===2?14:D===1?.8:1.35)+(k!==dy?9:0);if(X===E[0]&&Y===E[1]&&Z===E[2]&&k!==son)w+=9;const d2=c2*6+k;if(w<g[d2]-1e-3){g[d2]=w;on[d2]=d;it(w+h(X,Y,Z),d2)}}}
  if(bit<0)return[s.clone(),e.clone()];const l=[];for(let d=bit;d>=0;d=on[d]){const c=Math.floor(d/6);l.unshift(V(ek[0][c%n[0]],ek[1][Math.floor(c/n[0])%n[1]],ek[2][Math.floor(c/n[0]/n[1])]));if(d===b0)break}return l}
function sade(l){const r=[];for(const p of l){if(r.length&&r.at(-1).distanceTo(p)<.05)continue;while(r.length>1&&r.at(-1).clone().sub(r.at(-2)).normalize().dot(p.clone().sub(r.at(-1)).normalize())>.9995)r.pop();r.push(p)}return r}
function yuvarla(l,R=9){// köşeleri yay yap; her noktada şeridin geniş yönü = büküm ekseni
  l=sade(l);const p=[l[0].clone()],w=[null];for(let i=1;i<l.length-1;i++){const a=l[i-1].clone().sub(l[i]),b=l[i+1].clone().sub(l[i]),la=a.length(),lb=b.length(),r=Math.min(R,la*(i===1?.95:.48),lb*(i===l.length-2?.95:.48));a.normalize();b.normalize();const ek=a.clone().cross(b);if(ek.length()<.05){p.push(l[i].clone());w.push(null);continue}ek.normalize();
      for(let k=0;k<=8;k++){const t=k/8,u=1-t;p.push(l[i].clone().addScaledVector(a,r*u*u).addScaledVector(b,r*t*t));w.push(ek)}}p.push(l.at(-1).clone());w.push(null);
  const P=[p[0]],W=[w[0]];for(let i=1;i<p.length;i++){const L=p[i].distanceTo(p[i-1]);if(L<.02)continue;const n=w[i]&&w[i-1]&&w[i]===w[i-1]?1:Math.max(1,Math.ceil(L/4));for(let k=1;k<=n;k++){P.push(p[i-1].clone().lerp(p[i],k/n));W.push(k===n?w[i]:null)}}
  return[P,W]}
function serit(P,W){// kesiti yuvarlatılmış dikdörtgen olan şerit ağı
  const n=P.length,t=P.map((p,i)=>P[Math.min(n-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize()),yaz=[];let i0=W.findIndex(Boolean);
  const dik=(v,q)=>{const r=v.clone().addScaledVector(q,-v.dot(q));return r.lengthSq()<1e-6?(Math.abs(q.y)<.9?V(0,1,0):V(1,0,0)).cross(q).normalize():r.normalize()};
  if(i0<0){const y=dik(Math.abs(t[0].y)<.9?V(0,1,0).cross(t[0]):V(1,0,0),t[0]);for(let i=0;i<n;i++)yaz[i]=dik(i?yaz[i-1]:y,t[i])}
  else{const an=[];W.forEach((w,i)=>w&&an.push(i));for(let i=0;i<=i0;i++)yaz[i]=dik(W[i0],t[i]);for(let k=0;k<an.length-1;k++){const a=an[k],b=an[k+1];let u=dik(W[a],t[a]);const v=dik(W[b],t[b]);yaz[a]=yaz[a]&&k?yaz[a]:u;const tas=[yaz[a]];for(let i=a+1;i<=b;i++)tas.push(dik(tas.at(-1),t[i]));let q=v;if(q.dot(tas.at(-1))<0)q=q.clone().negate();let ac=Math.atan2(tas.at(-1).clone().cross(q).dot(t[b]),tas.at(-1).dot(q));for(let i=a+1;i<=b;i++){const s=T.MathUtils.smoothstep((i-a)/(b-a),0,1);yaz[i]=tas[i-a].clone().applyAxisAngle(t[i],ac*s)}}
    for(let i=an.at(-1)+1;i<n;i++)yaz[i]=dik(yaz[i-1],t[i])}
  const K=[],c=KAL*.95;for(const [x,y,a0] of [[EN-c,KAL-c,0],[-EN+c,KAL-c,1],[-EN+c,-KAL+c,2],[EN-c,-KAL+c,3]])for(let k=0;k<=3;k++){const a=(a0+k/3)*Math.PI/2;K.push([x+Math.cos(a)*c,y+Math.sin(a)*c,Math.cos(a),Math.sin(a)])}
  const m=K.length,pos=[],nor=[],ix=[];for(let i=0;i<n;i++){const u=yaz[i],v=t[i].clone().cross(u);for(const [x,y,a,b] of K){const p=P[i].clone().addScaledVector(u,x).addScaledVector(v,y);pos.push(p.x,p.y,p.z);nor.push(u.x*a+v.x*b,u.y*a+v.y*b,u.z*a+v.z*b)}if(i)for(let j=0;j<m;j++){const a=(i-1)*m+j,b=(i-1)*m+(j+1)%m,d=a+m,e=b+m;ix.push(a,b,d,b,e,d)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(ix);return g}
// f: cihaz, m: cihaz matrisi, y: yuva, mb: beyin matrisi, kut: engeller() ya da null (hareketli cihazda serbest sarkan şerit)
export function kabloAg(f,m,y,mb,kut){
  const g=new T.Group(),c=CIHAZ[f],mt=malz(f,c.renk);mt.side=T.DoubleSide;const t=mb.clone().invert(),[a,da]=uc(f,t.clone().multiply(m)),[b,db]=yuvaYer(y,new T.Matrix4());let P,W;
  if(kut){const ea=enYakin(da),s=a.clone().addScaledVector(V(...ea),6),e=b.clone().addScaledVector(db,9),l=rota(s,ea,e,enYakin(db),kut);[P,W]=yuvarla([a.clone().addScaledVector(da,-2),...l,b.clone()])}
  else{const L=a.distanceTo(b),k=T.MathUtils.clamp(L*.42,14,70),yol=new T.CubicBezierCurve3(a,a.clone().addScaledVector(da,k),b.clone().addScaledVector(db,k),b);P=yol.getPoints(28);W=P.map(()=>null);W[14]=da.clone().cross(b.clone().sub(a));if(W[14].lengthSq()<1)W[14]=null;else W[14].normalize()}
  g.add(new T.Mesh(serit(P,W),mt));const fis=new T.Mesh(new T.BoxGeometry(8.4,6,7),mt);fis.position.copy(b).addScaledVector(db,2);g.add(fis);g.matrixAutoUpdate=false;g.matrix.copy(mb);return g}
export const kabloSil=g=>{g.traverse(m=>m.geometry?.dispose());g.clear()};
/* parca: P listesi {id,f,m(Matrix4),kablo}; S: coz() sonucu */
export function denetle(par,S,fazla){
  const r=[],ekle=(ok,zor,m)=>r.push({ok,zor,m}),B=par.filter(a=>a.f==='6685'),bat=par.filter(a=>a.f==='6686'),mot=par.filter(a=>a.f==='6690'),tak=mot.filter(a=>a.kablo);
  ekle(B.length===1,true,B.length>1?'Robotta yalnızca bir beyin olmalı':'Robotta beyin var');ekle(bat.length===1,true,bat.length>1?'Robotta yalnızca bir batarya olmalı':'Robotta batarya var');
  ekle(bat.some(a=>a.kablo==='B'),true,'Turuncu kablo bataryadan beyne takılı');ekle(tak.length>0,true,'En az bir motor beyne takılı');
  ekle(!fazla.length,false,fazla.length?'Kitteki sayıdan fazla parça: '+fazla.join(', '):'Parçalar kit sınırı içinde');
  if(mot.length>tak.length)ekle(false,false,`${mot.length-tak.length} motorun kablosu takılı değil`);
  if(par.some(a=>a.f==='6695'&&!a.kablo))ekle(false,false,'Göz sensörünün kablosu takılı değil');
  if(par.some(a=>(a.f==='6696'||a.f==='6702')&&!a.kablo))ekle(false,false,'Mıknatıs veya LED tamponun kablosu takılı değil');
  if(B.length===1)for(const a of par)if(a.kablo){const L=kabloYol(uc(a.f,a.m),yuvaYer(a.kablo,B[0].m)).getLength(),n=CIHAZ[a.f];if(L>n.boy*1.25)ekle(false,false,`${n.ad} kablosu ${YUVA_AD[a.kablo].toLocaleLowerCase('tr')} için kısa kalabilir (${(L/10).toFixed(0)} cm gerekiyor)`)}
  if(S){if(S.kopuk.length)ekle(false,false,`${S.kopuk.length} parça robota pimle bağlı değil`);
    if(S.motorlar.some(m=>m.kilit))ekle(false,false,'Bir motorun mili dönemiyor: mil gövdeye kilitli');if(S.motorlar.some(m=>!m.mil))ekle(false,false,'Mil takılmamış motor var')}
  return r}
