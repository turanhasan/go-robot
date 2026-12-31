// Esnek parçalar: ip (iki uç, sabit boy) ve lastik bant (2-3 temas, esner)
import * as T from 'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const ESNEK={430:{tip:'ip',en:2,ad:'İp'},438:{tip:'ip',en:2,ad:'İp'},468:{tip:'lastik',en:3,ad:'Lastik',boy:185,azami:460}};
export function boyu(k){const e=ESNEK[k.f];if(!e.boy){const x=k.p.filter(q=>q[6]==='h').map(q=>q[0]);e.boy=k._b??=Math.max(...x)-Math.min(...x)}return e.boy}
const RP=3.4;// pim çevresi
function duzlem(c){const n=c[0].d.clone().normalize(),e1=(Math.abs(n.y)<.9?V(0,1,0):V(1,0,0)).cross(n).normalize(),e2=n.clone().cross(e1),o=c[0].p;return{n,e1,e2,o,iki:p=>{const f=p.clone().sub(o);return[f.dot(e1),f.dot(e2),f.dot(n)]},uc:(x,y,h)=>o.clone().addScaledVector(e1,x).addScaledVector(e2,y).addScaledVector(n,h)}}
function sarim(c,d){// temasların çevresinden geçen kapalı gergin yol
  const m=c.map(q=>d.iki(q.p)),pt=[];for(const q of m)for(let i=0;i<20;i++){const a=i*Math.PI/10;pt.push([q[0]+Math.cos(a)*RP,q[1]+Math.sin(a)*RP,q[2]])}
  pt.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const kr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),yar=l=>{const h=[];for(const p of l){while(h.length>1&&kr(h.at(-2),h.at(-1),p)<=1e-6)h.pop();h.push(p)}h.pop();return h};
  const h=[...yar(pt),...yar([...pt].reverse())];let b=0;h.forEach((p,i)=>{const q=h[(i+1)%h.length];b+=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])});return{h,b,m}}
export function gerekli(f,c){return ESNEK[f].tip==='ip'?c[0].p.distanceTo(c[1].p):sarim(c,duzlem(c)).b}
export const sinir=(f,k)=>ESNEK[f].tip==='ip'?boyu(k)+.5:ESNEK[f].azami;
export class Esnek{
  constructor(f,k,renk){this.f=f;this.e=ESNEK[f];this.boy=boyu(k);this.n=this.e.tip==='ip'?Math.max(18,Math.round(this.boy/6)):44;this.p=null;this.mal=new T.MeshStandardMaterial({color:renk,roughness:.7});
    this.m=new T.Mesh(new T.BufferGeometry(),this.mal);if(this.e.tip==='ip')for(let i=0;i<2;i++)this.m.add(new T.Mesh(new T.CylinderGeometry(4,4,4.6,16),this.mal))}
  // c: [{p,d}] dünya konumunda temaslar
  kur(c,zemin=0){this.p=null;this.adim(c,zemin,220)}
  adim(c,zemin=0,tekrar=2){const n=this.n,ip=this.e.tip==='ip',G=V(0,-.055,0);let gergin=null,d,s;
    if(!ip){d=duzlem(c);s=sarim(c,d);if(s.b>=this.boy){gergin=s.h.map(q=>d.uc(...q));this.p=null}}
    if(!gergin&&!this.p){if(ip)this.p=Array.from({length:n+1},(_,i)=>c[0].p.clone().lerp(c[1].p,i/n).add(V((i%2)*.02,-Math.sin(i/n*Math.PI)*2,0)));else{const b=[];for(let i=0;i<n;i++){const t=i/n*s.h.length,a=s.h[Math.floor(t)],e=s.h[(Math.floor(t)+1)%s.h.length],u=t%1;b.push(d.uc(a[0]+(e[0]-a[0])*u,a[1]+(e[1]-a[1])*u,a[2]))}this.p=b}this.o=this.p.map(q=>q.clone())}
    if(!gergin){const P=this.p,O=this.o,L=this.boy/n,son=P.length-1;
      for(let k=0;k<tekrar;k++){P.forEach((q,i)=>{const h=q.clone().sub(O[i]).multiplyScalar(.94);O[i].copy(q);q.add(h).add(G)});
        for(let j=0;j<(ip?40:26);j++){if(ip){P[0].copy(c[0].p);P[son].copy(c[1].p)}
          for(let i=0;i<(ip?son:P.length);i++){const a=P[i],b=P[(i+1)%P.length],f=b.clone().sub(a),l=f.length()||1e-6,w=(l-L)/l*.5;if(ip&&l<L&&j%2)continue;f.multiplyScalar(w);a.add(f);b.sub(f)}
          if(!ip)for(const q of P){let [x,y]=d.iki(q);for(const m of s.m){const u=x-m[0],v=y-m[1],l=Math.hypot(u,v)||1e-6;if(l<RP){x=m[0]+u/l*RP;y=m[1]+v/l*RP}}q.copy(d.uc(x,y,s.m.reduce((t,m)=>t+m[2],0)/s.m.length))}}
        for(const q of P)if(q.y<zemin+1.2)q.y=zemin+1.2;if(ip){P[0].copy(c[0].p);P[son].copy(c[1].p)}}}
    const yol=new T.CatmullRomCurve3(gergin||this.p,!ip,'centripetal');this.m.geometry.dispose();this.m.geometry=new T.TubeGeometry(yol,ip?n:Math.max(60,n),ip?.9:Math.max(.8,1.5*Math.sqrt(Math.min(1,this.boy/(s?.b||1)))),7,!ip);this.m.geometry.computeBoundingBox();
    if(ip)this.m.children.forEach((b,i)=>{b.position.copy(c[i].p);b.quaternion.setFromUnitVectors(V(0,1,0),c[i].d)})}
  at(){this.m.geometry.dispose();this.m.children.forEach(x=>x.geometry.dispose());this.mal.dispose()}}
