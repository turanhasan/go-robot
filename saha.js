// VEX GO Competition: Ocean Science Exploration sahası (4. aşama).
// Kaynak: resmî yapım belgesi "Ocean Science Complete Rev2" (439 sayfa). Yerler iki ayrı çizim açısından nirengiyle okundu ve 12,7 mm'lik delik ızgarasına oturtuldu.
// Birim mm. Karo 304,8 mm; dünya: X = u·karo, Z = -v·karo. Her karo kendi merkezine göre yazılır.
import * as T from 'three';
export const KARO=304.8,KAROLAR=[[0,0],[0,-1],[1,-1],[2,-1],[0,1],[1,1],[2,1],[-1,0],[-2,0],[-3,0],[-2,1],[-2,-1]];
// duvarsız uçlar (çizimdeki gibi); cisimler düşmesin diye burada görünmez bir sınır var
const ACIK=new Set(['2,-1,1,0','2,1,1,0','-2,1,0,1','-2,-1,0,-1','-3,0,-1,0']);
const HK=69.8,DUVAR=50.8;
export const HEDEF={mor:[-609.6,304.8],mavi:[520.7,203.2],turuncu:[520.7,-203.2]};
const YANARDAG=[685.8,-330.2],YTEPE=108,ISTIRIDYE=[-609.6,-304.8],BORU=[660.4,304.8],BORU_KAY=-36,RAYLAR=[209.55,412.75];
const G=(u,f)=>((u<<16)|f)>>>0;export const GR={sabit:G(1,2|4|16|64),rampa:G(128,2|8|256),oyun:G(2,1|2|4|16|32|64|128),sasi:G(4,1|2),sasiAlt:G(256,32|128),kolAlt:G(256,32|128),teker:G(8,32|128),tekerYan:G(64,1|2),kol:G(16,1|2),zemin:G(32,2|8|256)};
export const RENK={kirmizi:0xe02a30,yesil:0x2f9e44,acikyesil:0x97cb2f,canliyesil:0x46c53a,koyuyesil:0x23604a,limon:0xb7e81f,mavi:0x2f86ee,lacivert:0x1d3f8f,mor:0x5f35ad,turuncu:0xf9702a,siyah:0x25282b,koyu:0x55595d,gri:0x8f9599,acikgri:0xb9bdc0,beyaz:0xf3f4f5,sari:0xffe11f,krem:0xc08a58,terra:0xc95f22,seffaf:0x3f86d8,ten:0xf2cd8c,acikmavi:0xb4c3d6,kahve:0x71452c,pembe:0xd6249f,karo:0xc9cbc8,fume:0x545a5e,fume2:0x4a5054,camgobegi:0xa9bfd4,canakic:0x93a1b3,koyumavi:0x7d8da3,boru:0x2f7fd0};
const KM=6.1,D=12.7,Pi=Math.PI;
/* ---- GO biçimli hafif geometriler (hepsi y ekseni yukarı, tabanı y=0) ---- */
const onb={},bir=(k,f)=>onb[k]??=f();
const yuv=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Pi/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Pi/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Pi/2,Pi);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Pi,Pi*1.5);return s};
const delik=(s,x,y,r=2.1)=>{const p=new T.Path();p.absarc(x,y,r,0,Pi*2,true);s.holes.push(p)};
const cek=(s,k,n=5)=>new T.ExtrudeGeometry(s,{depth:k,bevelEnabled:false,curveSegments:n}).rotateX(-Pi/2);
const plak=(n,m=1,k=KM)=>bir(`p${n}_${m}_${k}`,()=>{const s=yuv(n*D-.4,m*D-.4,m===1?6:4.5);for(let i=0;i<n;i++)for(let j=0;j<m;j++)delik(s,(i-(n-1)/2)*D,(j-(m-1)/2)*D);return cek(s,k)});
const yay=(R,a0,a1,en=12.3,k=KM)=>bir(`y${R}_${a0}_${a1}_${en}_${k}`,()=>{const s=new T.Shape(),h=en/2;s.absarc(0,0,R+h,a0,a1);s.absarc(Math.cos(a1)*R,Math.sin(a1)*R,h,a1,a1+Pi);s.absarc(0,0,R-h,a1,a0,true);s.absarc(Math.cos(a0)*R,Math.sin(a0)*R,h,a0+Pi,a0+2*Pi);const n=Math.max(2,Math.round((a1-a0)*R/D)+1);for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1);delik(s,Math.cos(a)*R,Math.sin(a)*R)}return cek(s,k,10)});
const direk=(h,r=2.9)=>bir(`d${h}_${r}`,()=>topla([[new T.CylinderGeometry(r,r,h-5,8).translate(0,(h-5)/2,0)],[new T.CylinderGeometry(1.7,2.1,5,8).translate(0,h-2.5,0)]]));
const rampa=(L,W,h=6,e=7,ew=e)=>bir(`r${L}_${W}_${ew}`,()=>{const g=new T.BufferGeometry(),a=L/2,b=W/2,c=a-e,d=b-ew,p=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-c,h,-d],[c,h,-d],[c,h,d],[-c,h,d]],q=[[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],v=[];for(const [i,j,k,l] of q)for(const m of [i,j,k,i,k,l])v.push(...p[m]);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const n=Math.floor((L-e*2)/D);return topla([[g]])});
const disk=(r,h,ru=r)=>bir(`s${r}_${h}_${ru}`,()=>new T.CylinderGeometry(ru,r,h,32).translate(0,h/2,0)),kutu=(x,y,z)=>bir(`k${x}_${y}_${z}`,()=>new T.BoxGeometry(x,y,z).translate(0,y/2,0)),yatik=(r,L)=>bir(`t${r}_${L}`,()=>new T.CylinderGeometry(r,r,L,20).rotateX(Pi/2)),halka=(R,r)=>bir(`h${R}_${r}`,()=>new T.TorusGeometry(R,r,10,36)),kubbe=(r,h)=>bir(`q${r}_${h}`,()=>new T.SphereGeometry(r,32,10,0,Pi*2,0,Pi/2).scale(1,h/r,1));
const cok=(l,k,e=5)=>bir('c'+l+k,()=>{const s=new T.Shape(l.map(p=>new T.Vector2(p[0],-p[1])));return cek(s,k,e)});
/* aynı renkteki parçaları tek ağda birleştir */
function topla(l){let n=0;const h=l.map(([g,m])=>{const c=g.index?g.toNonIndexed():g.clone();if(m)c.applyMatrix4(m);n+=c.attributes.position.count;return c}),p=new Float32Array(n*3),q=new Float32Array(n*3);let o=0;for(const c of h){p.set(c.attributes.position.array,o);q.set(c.attributes.normal.array,o);o+=c.attributes.position.array.length;c.dispose()}const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(p,3));r.setAttribute('normal',new T.BufferAttribute(q,3));return r}
class Demet{constructor(){this.r={}}ek(g,renk,x=0,y=0,z=0,rx=0,ry=0,rz=0,ust){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1));if(ust)m.premultiply(ust);(this.r[renk]??=[]).push([g,m]);return this}
  bas(g,mal){for(const k in this.r)g.add(new T.Mesh(topla(this.r[k]),mal(k)));return g}}
const yer=(x,y,z,a=0,rx=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,a,rz,'YXZ')),new T.Vector3(1,1,1));

export function sahaKur(R,W,sahne){
  const M={},mal=r=>M[r]??=new T.MeshStandardMaterial({color:RENK[r]??+r,roughness:.6}),kok=new T.Group();sahne.add(kok);const renkler=new Map(),nesne={},Y=new Demet();
  const sek=(s,o)=>s==='kutu'?R.ColliderDesc.cuboid(o[0]/20,o[1]/20,o[2]/20):s==='kure'?R.ColliderDesc.ball(o[0]/10):R.ColliderDesc.cylinder(o[1]/20,o[0]/10);
  const carp=(g,s,o,x,y,z,gr,renk,ek)=>{const d=sek(s,o).setTranslation(x/10,y/10,z/10).setCollisionGroups(gr).setFriction(ek?.f??.4).setRestitution(.05);if(ek?.y!==undefined)d.setDensity(ek.y);if(ek?.a)d.setRotation({x:0,y:Math.sin(ek.a/2),z:0,w:Math.cos(ek.a/2)});const c=W.createCollider(d,g);if(ek?.kaygan||gr!==GR.zemin)c.setFrictionCombineRule(R.CoefficientCombineRule.Min);/* lastik engellere tırmanmasın */if(renk)renkler.set(c.handle,renk);return c};
  const sabit=W.createRigidBody(R.RigidBodyDesc.fixed()),S0=(s,o,x,y,z,renk,ek)=>{const alcak=y+o[1]/2<14;if(alcak&&s==='kutu'&&!ek?.a){// alçak ray ve plaka: kenarı yuvarlak
      const [a,h0,b]=o,y0=y-h0/2,h=Math.min(a,b)<14?h0-2:h0/* ince çıta: serbest arka tekerlek de aşabilsin */,k=Math.min(5,a*.38,b*.38),p=[];for(const i of [1,-1])for(const j of [1,-1])p.push((x+i*a/2)/10,y0/10,(z+j*b/2)/10,(x+i*a/2)/10,(y0+h*.3)/10,(z+j*b/2)/10,(x+i*(a/2-k))/10,(y0+h)/10,(z+j*(b/2-k))/10);
      const c=W.createCollider(R.ColliderDesc.convexHull(new Float32Array(p)).setCollisionGroups(GR.rampa).setFriction(.9).setFrictionCombineRule(R.CoefficientCombineRule.Min),sabit);if(renk)renkler.set(c.handle,renk);return c}return carp(sabit,s,o,x,y,z,alcak?GR.rampa:GR.sabit,renk,{f:alcak?.9:.15,...ek})};/* alçak ray ve plakaların üstünden geçilir */
  carp(sabit,'kutu',[4000,40,4000],0,-20,0,GR.zemin,null,{f:.9});
  const DIR=(x,z,h,r='koyuyesil',c=2.9)=>{Y.ek(direk(h,c),r,x,0,z);S0('silindir',[c,h],x,h/2,z,r)};
  /* karolar ve duvarlar: deliğe geçen kancalı kenar, dışarıda duran 12,7 mm kalın duvar */
  const var_=new Set(KAROLAR.map(k=>k.join())),nokta=[],ust=[],dik=new T.Shape(),Q=KARO/2;
  {const kanca=[[0,0],[7.4,5],[18,8.6],[25,6.6],[26,2.2],[17,0],[16,-7.6],[22,-9.4],[30,-7.4],[40,0]],p=[];// kenar boyunca 122..82 mm arası
    for(let k=0;k<4;k++){const c=Math.cos(k*Pi/2),s=Math.sin(k*Pi/2),e=[[Q,Q]];for(const b of [122,-81.2])for(const [a,d] of kanca)e.push([b-a,Q+(k%2?-d:d)]);for(const [x,y] of e)p.push([x*c-y*s,x*s+y*c])}
    p.forEach(([x,y],i)=>i?dik.lineTo(x,y):dik.moveTo(x,y))}
  const karoG=new T.ExtrudeGeometry(dik,{depth:12.6,bevelEnabled:false}).rotateX(-Pi/2),cizgi=[],kp=dik.getPoints();
  const duvarG=bir('duvar',()=>{const L=Q-4.5;return cek(new T.Shape([[-L,0],[L,0],[L-12,-12.5],[-L+12,-12.5]].map(a=>new T.Vector2(...a))),DUVAR+12.6)});
  for(const [i,j] of KAROLAR){const x=i*KARO,z=-j*KARO;Y.ek(karoG,i||j?'karo':'acikyesil',x,-12.6,z);
    kp.forEach((p,n)=>{const q=kp[(n+1)%kp.length];cizgi.push(x+p.x,.25,z-p.y,x+q.x,.25,z-q.y)});
    for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const ka=Math.abs(a)===3,kb=Math.abs(b)===3;if((ka&&Math.abs(b)===2)||(kb&&Math.abs(a)===2))continue;for(const s of [6.35,-6.35])for(const t of [6.35,-6.35]){const X=a*50.8+s,Z=b*50.8+t;if(Math.abs(X)<Q&&Math.abs(Z)<Q)nokta.push(x+X,z+Z);if(ka&&kb&&Math.abs(X)<Q&&Math.abs(Z)<Q)nokta.push(x+X-Math.sign(X)*0,z+Z)}}
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]])if(!var_.has([i+di,j+dj].join())){const X=x+di*Q,Z=z-dj*Q,o=di?[12.7,DUVAR,KARO-1]:[KARO-1,DUVAR,12.7],mx=X+di*6.35,mz=Z-dj*6.35;if(ACIK.has([i,j,di,dj].join())){S0('kutu',o,mx+di*6,DUVAR/2,mz-dj*6,null);continue}
      const a=di?(di>0?Pi/2:-Pi/2):(dj>0?Pi:0);Y.ek(duvarG,'karo',X,-12.6,Z,0,a);S0('kutu',di?[42.7,DUVAR,KARO-1]:[KARO-1,DUVAR,42.7],mx+di*15,DUVAR/2,mz-dj*15,'beyaz',{f:.08,kaygan:1});/* lastik düz duvara tırmanmasın */
      for(const s of [1,-1]){Y.ek(di?kutu(7,.5,36):kutu(36,.5,7),'gri',mx+(di?0:s*101.6),DUVAR-.3,mz+(di?s*101.6:0));ust.push(mx+(di?0:s*133.35),mz+(di?s*133.35:0))}for(let k=-5.5;k<=5.5;k++)ust.push(mx+(di?0:k*D),mz+(di?k*D:0))}}
  {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(cizgi,3));kok.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x8b9093})))}
  const halk=new T.RingGeometry(2.1,3.9,12).rotateX(-Pi/2),daire=new T.CircleGeometry(2.1,10).rotateX(-Pi/2),nm=new T.MeshBasicMaterial({color:0x7c8286}),nm2=new T.MeshBasicMaterial({color:0xa2a7aa}),mt=new T.Matrix4(),hep=[];
  for(let i=0;i<nokta.length;i+=2)hep.push([nokta[i],.2,nokta[i+1]]);for(let i=0;i<ust.length;i+=2)hep.push([ust[i],DUVAR+.15,ust[i+1]]);
  for(const [g,m] of [[daire,nm],[halk,nm2]]){const n=new T.InstancedMesh(g,m,hep.length);hep.forEach((p,i)=>n.setMatrixAt(i,mt.makeTranslation(...p)));kok.add(n)}

  /* rampalar: hepsi katı, robot üstünden geçer */
  const RK=(L,En,h,e,r,x,z,yon,ew=e)=>{const p=[];for(const [a,b,y] of [[L/2,En/2,0],[L/2-e,En/2-ew,h]])for(const i of [1,-1])for(const j of [1,-1])p.push((x+(yon?j*b:i*a))/10,y/10,(z+(yon?i*a:j*b))/10);const c=W.createCollider(R.ColliderDesc.convexHull(new Float32Array(p)).setCollisionGroups(GR.rampa).setFriction(.9),sabit);renkler.set(c.handle,r)};
  const pim=(x,y,z,r='gri')=>Y.ek(disk(3.1,.6),r,x,y,z);
  const kare=(k,x,z,kenar)=>{Y.ek(rampa(HK,HK,3,4),k,x,0,z);RK(HK,HK,3,4,k,x,z);for(const s of [1,-1]){pim(x+(kenar?-1:s)*6.35,2.9,z-s*6.35);for(const t of [1,-1])Y.ek(daire,'koyu',x+s*25.4,3.1,z+t*25.4)}};
  for(const k in HEDEF)kare(k,HEDEF[k][0],HEDEF[k][1],k!=='mor');
  // çift eğimli arazi şeridi (10 delik uzun, Z boyunca) ve tek eğimli mavi şerit (duvar dibinde)
  const serit=(x,z,r)=>{const L=127,W2=50.8;Y.ek(rampa(L,W2,6.35,2.5,18),r,x,0,z,0,Pi/2);RK(L,W2,6.35,2.5,r,x,z,1,18);for(const s of [1,-1])for(let k=-4.5;k<5;k++)Y.ek(k%4===.5||Math.abs(k)===4.5?disk(3,.3):halka(2.3,.5),k%4===.5||Math.abs(k)===4.5?'gri':'koyu',x+s*6.35,6.35,z+k*D,k%4===.5||Math.abs(k)===4.5?0:Pi/2)};
  const mavi=(x,z,yon)=>{ // yon: yatık yüzün baktığı taraf (0:+Z 1:+X 2:-Z 3:-X); x,z şeridin ortası
    const o=yer(x,0,z,yon*Pi/2),g=bir('mavi',()=>new T.ExtrudeGeometry(new T.Shape([[-12.7,0],[12.7,0],[12.7,1.2],[0,6.35],[-12.7,6.35]].map(a=>new T.Vector2(...a))),{depth:62.9,bevelEnabled:false}).translate(0,0,-31.45).rotateY(-Pi/2));Y.ek(g,'mavi',0,0,0,0,0,0,o);for(let k=-1.5;k<2;k++)Y.ek(Math.abs(k)===.5?disk(3,.3):halka(2.3,.5),Math.abs(k)===.5?'gri':'lacivert',k*D,6.35,-6.35,Math.abs(k)===.5?0:Pi/2,0,0,o);
    const v=new T.Vector3(),p=[];for(const s of [31.4,-31.4])for(const [y,q] of [[0,-12.7],[0,12.7],[6.35,-12.7],[6.35,0],[1,12.7]]){v.set(s,y,q).applyMatrix4(o);p.push(v.x/10,v.y/10,v.z/10)}renkler.set(W.createCollider(R.ColliderDesc.convexHull(new Float32Array(p)).setCollisionGroups(GR.rampa).setFriction(.9),sabit).handle,'mavi')};
  /* karoya göre yazım: E(parça,renk,x,y,z,ry,rx,rz) */
  const karo=(u,w)=>{const X=u*KARO,Z=-w*KARO;return{X,Z,o:(x,y,z,a=0,rx=0,rz=0)=>yer(X+x,y,Z+z,a,rx,rz),E:(g,r,x,y,z,ry=0,rx=0,rz=0)=>Y.ek(g,r,X+x,y,Z+z,rx,ry,rz),D:(x,z,h,r,c)=>DIR(X+x,Z+z,h,r,c),S:(s,o,x,y,z,r,ek)=>S0(s,o,X+x,y,Z+z,r,ek),M:(x,z,y)=>mavi(X+x,Z+z,y)}};
  const P90=Pi/2,cubuk=(n,k=KM)=>plak(n,1,k),tak=(o,l)=>{for(const [g,r,x=0,y=0,z=0,ry=0,rx=0,rz=0] of l)Y.ek(g,r,x,y,z,rx,ry,rz,o)};
  // 3×2 kavisli panel (mercan yosunu, boru pençesi): ortadaki kulak başlangıç noktası
  const pence=(k=18.6)=>bir('pence'+k,()=>{const s=new T.Shape(),c=-30;const n=(R2,a)=>[Math.sin(a)*R2,-(c+Math.cos(a)*R2)*-1];const a=.62,b=.3,l=[];for(let i=0;i<=10;i++)l.push(n(44,-a+2*a*i/10));for(let i=0;i<=3;i++)l.push(n(33,a-(a-b)*i/3));l.push(n(22,b),n(22,-b));for(let i=0;i<=3;i++)l.push(n(33,-b-(a-b)*i/3));l.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));delik(s,0,0,2.4);return cek(s,k)});
  const kavis=(l,k=KM,en=12.3)=>bir('kv'+l.join()+k,()=>{// köşeli kiriş: delik yolundan çerçeve
    const g=[];for(let i=0;i<l.length-1;i++){const [x,z]=l[i],[X,Z]=l[i+1],L=Math.hypot(X-x,Z-z),s=yuv(L+en,en,en/2-.01);if(L>13)for(let q=0;q<=Math.round(L/D);q++)delik(s,-L/2+q*L/Math.round(L/D),0);g.push([cek(s,k-(i%2)*.04),new T.Matrix4().makeRotationY(-Math.atan2(Z-z,X-x)).setPosition((x+X)/2,0,(z+Z)/2)])}return topla(g)});
  const KOSE=[[0,0],[25.4,0],[38.1,-12.7],[38.1,-38.1]],EGIK=[[0,0],[25.4,0],[43.4,18]],YAPRAK=[[-24,15],[-9,0],[16.4,0]];// 4×4 pahlı köşe, 45° kirişler
  const yuzlu=g=>{g=g.toNonIndexed();g.computeVertexNormals();return g};
  const ray=(n,k=6)=>bir('ray'+n+k,()=>{const s=yuv(n*D-.3,8.6,.8);for(let i=0;i<n;i++)delik(s,(i-(n-1)/2)*D,0);return cek(s,k)});
  const dk=(ad,g,a)=>bir('dk'+ad+a,()=>g.clone().rotateX(Pi/2).rotateZ(a));// levhayı ayağa kaldırıp kendi düzleminde döndür

  /* arazi (1,1) */
  {const k=karo(1,1);serit(k.X+101.6,k.Z-63.5,'terra');serit(k.X+50.8,k.Z+88.9,'terra');serit(k.X-50.8,k.Z-88.9,'krem');serit(k.X-101.6,k.Z+63.5,'krem')}

  /* yanardağ (2,1) */
  {const k=karo(2,1),E=k.E,cx=76.2,cz=-25.4,o=k.o(cx,0,cz),L=(g,r,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>Y.ek(g,r,x,y,z,rx,ry,rz,o);
   for(const s of [1,-1])E(plak(4,16),'kirmizi',cx+s*25.4,0,cz);for(const s of [1,-1])E(plak(8,4),'gri',cx,6.2,cz+s*76.2);E(plak(8,2),'gri',cx-50,6.2,cz-114.3);S0('kutu',[101,12.4,203],k.X+cx,6.2,k.Z+cz,'gri');k.S('kutu',[101,6,25],25,9.3,-139.7,'gri');
   E(plak(3,3),'gri',82.5,0,95.25);E(plak(2,3),'gri',82.5,6.2,95.25);k.S('kutu',[38,12,38],82.5,6,95.25,'gri');
   const eg=(l)=>bir('eg'+l.flat().join(),()=>{// dört köşeden 5 mm kalın levha, [x,y,z] saat yönünün tersine (dıştan)
     const a=l.map(p=>new T.Vector3(...p)),n=a[1].clone().sub(a[0]).cross(a[3].clone().sub(a[0])).normalize().multiplyScalar(-5),b=a.map(p=>p.clone().add(n)),v=[],q=(A,B,C,F)=>{for(const p of [A,B,C,A,C,F])v.push(p.x,p.y,p.z)};q(...a);q(b[3],b[2],b[1],b[0]);for(let i=0;i<4;i++){const j=(i+1)%4;q(a[j],a[i],b[i],b[j])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g});
   const FUME='fume',FUME2='fume2';
   for(const s of [1,-1]){const e=(a,r)=>L(eg(s>0?a.map(([x,y,z])=>[x*s,y,z]):a.map(([x,y,z])=>[-x,y,z]).reverse()),r);
     e([[58,2,63],[70,2,0],[70,50,0],[53,50,63]],FUME);e([[70,2,0],[58,2,-63],[53,50,-63],[70,50,0]],FUME2);// alt etek ±X
     e([[61,52,25.4],[61,52,-25.4],[39,113,-25.4],[39,113,25.4]],FUME);// üst yamaç
     for(const t of [1,-1]){const z0=t*38.1;e([[62,48,z0+12.5],[62,48,z0-12.5],[45,92,z0-12.5],[45,92,z0+12.5]],'siyah');E(plak(2,2),'gri',cx+s*44,100,cz+t*38.1,0,0,s*-1.36)}
     // yan etekler ±Z
     const f=(a,r)=>L(eg(s>0?a:a.map(([x,y,z])=>[x,y,-z]).reverse()),r);
     f([[0,13,80],[51,13,68],[38,68,48],[0,68,54]],FUME2);f([[-51,13,68],[0,13,80],[0,68,54],[-38,68,48]],FUME);
     for(let i=-1;i<2;i++)f([[i*25.4-12.4,66,54],[i*25.4+12.4,66,54],[i*25.4+12.4,106,37],[i*25.4-12.4,106,37]],'siyah');
     L(cubuk(6),'kirmizi',0,107.6,s*31.75);L(cubuk(6),'siyah',0,103,s*41);L(plak(5,2),'turuncu',0,101.7,s*12.7);L(kutu(4,14,50),'gri',s*39,100,0)}
   L(kutu(70,50,60),'koyu',0,50,0);L(kutu(100,36,90),'koyu',0,12,0);
   const h=[];for(const [r,s,y] of [[70,30,0],[58,64,0],[40,80,12],[70,30,50],[53,63,50],[40,54,68],[39,45,YTEPE-1]])for(const a of [1,-1])for(const b of [1,-1])h.push((k.X+cx+a*r)/10,y/10,(k.Z+cz+b*s)/10);const c=W.createCollider(R.ColliderDesc.convexHull(new Float32Array(h)).setCollisionGroups(GR.sabit).setFriction(.4),sabit);renkler.set(c.handle,'gri');
   for(const s of [1,-1]){k.S('kutu',[76,6.2,12.3],cx,110.7,cz+s*31.75,'kirmizi');k.S('kutu',[5,8,50.8],cx+s*41,109,cz,'gri')}
   // lav akıntısı: tepeden (+Z yönünde) aşağı 2×12 ve 2×8 kirişler, yanlarda küçük kollar
   {const a=k.o(cx,62,cz+103,0,1.15),Lv=(g,r,x,y,z,ry=0)=>Y.ek(g,r,x,y,z,0,ry,0,a);Lv(plak(2,10),'terra',0,0,0);
    for(const [n,r,x,y,z,q] of [[4,'kirmizi',-12,6.2,52,1.2],[4,'kirmizi',13,6.2,50,-1.2],[6,'kirmizi',2,6.2,6,P90],[3,'kirmizi',15,6.2,22,2.2],[3,'kirmizi',-16,6.2,-22,1.9],[3,'kirmizi',14,6.2,-30,1.3],[3,'kirmizi',-8,6.2,-48,1.2],[2,'kirmizi',4,6.2,-34,2.1],[3,'terra',2,6.2,62,P90],[2,'terra',14,0,-66,.6],[2,'terra',-14,0,-66,-.6]])Lv(cubuk(n),r,x,y,z,q)}
   E(plak(2,4),'kirmizi',45,0,70);E(plak(4,4),'kirmizi',38,0,100);for(const [n,r,x,y,z,q] of [[3,'terra',44,6.2,117,.5],[4,'kirmizi',30,6.2,108,-.7],[2,'kirmizi',56,6.2,124,1.4],[3,'terra',22,12.4,92,.2],[3,'kirmizi',18,6.2,86,2.4],[2,'kirmizi',112,12.4,62,.9],[2,'kirmizi',118,12.4,42,.7]])E(cubuk(n),r,x,y,z,q);
   for(const x of [118,38]){E(plak(2,5),'turuncu',x,46,68,0,P90,P90);E(kutu(20,30,7),'terra',x,28,76,0,-.1);k.S('kutu',[25,64,12],x,44,72,'turuncu')}
   k.S('kutu',[46,48,34],cx-2,24,cz+122,'kirmizi');k.S('kutu',[30,46,26],cx-2,62,cz+82,'kirmizi');k.S('kutu',[62,14,58],38,7,98,'kirmizi')}

  /* mercan: on kat pahlı köşe kiriş, her kat bir öncekine 90° dönük takılır */
  const mercan=(cx,cz,bas)=>{for(let i=0;i<10;i++){const a=(bas+i)*P90,c=Math.cos(a),s=Math.sin(a),q=[-12.7,25.4],x=q[0]*c+q[1]*s,z=-q[0]*s+q[1]*c;Y.ek(kavis(KOSE),i===6||i>7?'kirmizi':'kahve',cx+x,i*9.525,cz+z,0,a);if(i<9)for(const [u,v] of [[25.4,-12.7],[25.4,12.7]])Y.ek(disk(2.6,3.3),'acikmavi',cx+u*c+v*s,i*9.525+6.2,cz-u*s+v*c)}S0('silindir',[31,96],cx,48,cz,'kahve')};
  /* deniz canlıları 2 (0,-1): iki mercan ve fener balığı */
  {const k=karo(0,-1);k.M(41,139.7,2);k.M(-139.7,-31.75,1);mercan(k.X-107.95,k.Z+31.75,2);mercan(k.X-31.75,k.Z+107.95,3);
   k.D(-107.95,107.95,30,'siyah',3.2);const o=k.o(-107.95,30,107.95,-Pi*.75);tak(o,[[kutu(20,14,14),'siyah',0,0,0],...[1,-1].map(s=>[dk('t52',plak(5,2),1.2),'turuncu',2,20,s*12.7-3]),[dk('s42',plak(4,2),1.75),'siyah',8,46,-6.2],[dk('s42',plak(4,2),1.75),'siyah',8,46,0],...[1,-1].flatMap(s=>[[yatik(4.5,10),'siyah',-4,8,s*20],[kutu(9,12,20),s>0?'gri':'siyah',6,14,s*24]])]);k.S('kutu',[34,80,34],-107.95,42,107.95,'turuncu',{a:Pi/4})}
  /* deniz canlıları 1 (0,1): yengeç ve kaplumbağa */
  {const k=karo(0,1);k.M(31.75,-139.7,0);k.M(-139.7,24,1);
   {const o=k.o(-107.95,0,-57.15,Pi/4);tak(o,[[direk(16),'yesil',0,0,0],[plak(4,3),'kirmizi',0,21,0,0,.35],[plak(4,3),'kirmizi',0,15,0,0,.35],...[1,-1].flatMap(s=>[[kavis([[0,0],[s*20,3],[s*33,20]]),'terra',s*8,8,0],[yatik(7,6),'siyah',s*8,31,16],[kutu(14,8,5),'siyah',s*8,24,13.5]])]);k.S('kutu',[54,34,44],-107.95,17,-57.15,'kirmizi',{a:Pi/4})}
   {k.D(-44.45,-107.95,82,'koyu',3.2);k.E(disk(5,24),'koyu',-44.45,0,-107.95);const o=k.o(-84,89.7,-107.95);for(const s of [1,-1])tak(o,[[plak(4,6),'limon',0,0,s*9.5-3,0,P90]]);tak(o,[[dk('y54',plak(5,4),2.6),'yesil',-34,8,-3],[dk('k62a',plak(6,2),2.05),'kahve',-16,48,-3],[dk('k62b',plak(6,2),-2.2),'kahve',-10,-36,-3],[kutu(12,30,10),'yesil',38,0,0],...[1,-1].map(s=>[yatik(6.3,8),'gri',42,10,s*11])]);k.S('kutu',[96,100,26],-88,90,-107.95,'limon')}}

  /* balık yuvası (-2,-1) */
  {const k=karo(-2,-1);k.M(-139.7,51,1);k.M(-50.8,139.7,2);k.M(139.7,50.8,3);
   for(const s of [1,-1])k.D(-101.6+s*6.35,-s*6.35,78,'koyu',3.4);k.E(disk(25.4,6),'yesil',-101.6,76.2,0);k.E(halka(24.2,1.6),'yesil',-101.6,82,0,0,P90);k.E(disk(3,12),'limon',-95.25,82,6.35);
   for(const [x,z] of [[-107.95,-6.35],[-95.25,6.35],[-95.25,57.15],[6.35,95.25]])k.D(x,z,28,'canliyesil');k.D(-95.25,107.95,9,'limon');k.D(-107.95,95.25,104);k.D(107.95,107.95,104);
   {k.D(-44.45,95.25,66,'kahve',3.4);const o=k.o(-41,76,86,Pi-.544*-1);tak(o,[...[1,-1].map(s=>[plak(7,2),'pembe',0,0,s*9.5-3,0,P90]),[cok([[-10,-12],[-10,12],[26,26],[26,-26]],6),'siyah',46,0,-3,0,P90],[yatik(14.5,9),'beyaz',-26,3,0],...[1,-1].map(s=>[yatik(6.3,9),'gri',-38,6,s*17]),[kutu(16,24,10),'yesil',4,0,0]]);k.S('kutu',[120,28,28],-50,76,91,'pembe',{a:.544})}
   {k.D(95.25,57.15,38,'koyu',3.4);const o=k.o(92,38,49,Pi-.3);tak(o,[[plak(6,2),'kahve',0,6.2,0],[plak(6,2),'kahve',0,0,0],[cok([[-10,-12],[-10,12],[26,26],[26,-26]],6),'siyah',-42,12,0,Pi],[disk(15,6),'beyaz',26,-6,0],...[1,-1].map(s=>[kutu(6,14,11),'siyah',34,12,s*9])]);k.S('kutu',[110,20,36],92,44,49,'kahve',{a:-.3})}
   for(const [x,z,r,l] of [[38,108,'canliyesil',[2.6,.6,3.6,5.2,2.2]],[95.25,3,'yesil',[1.2,3.2,5.4,2.4,4.6]]]){l.forEach((a,i)=>{k.E(pence(),r,x,i*25.4,z,a);if(i<4)k.E(disk(3.6,7),r,x,i*25.4+18.6,z);if(i%2)k.E(direk(16,2.4),'limon',x+Math.sin(a+.5)*22,i*25.4+9,z+Math.cos(a+.5)*22,a+.5,P90)});k.S('silindir',[21,120],x,60,z,r)}}

  /* su altı laboratuvarı (-3,0) */
  {const k=karo(-3,0),E=k.E,cx=-50.8,cz=-25.4;
   for(const x of [1,-1])for(const z of [1,-1])E(disk(3.6,20),'gri',cx+x*6.35,0,cz+z*25.4);
   for(const s of [1,-1]){E(plak(6,2),'koyu',cx,19,cz+s*12.7);E(plak(7,3.5),'koyu',cx,76.2,cz+s*22.3)}E(plak(6,4),0x9a9fa2,cx,82.5,cz);E(plak(4,6),'gri',cx+45,50.8,cz,0,0,P90);E(plak(4,6),'gri',cx-39,50.8,cz,0,0,P90);
   for(const s of [1,-1]){E(bir('labp',()=>{const g=yuv(74,24.6,7);for(let i=-2;i<3;i++)delik(g,i*D,0,3);return cek(g,5)}),'acikmavi',cx-50,50.8+s*12.7,cz,P90,P90);
     for(const q of [1,-1]){const a=Math.atan2(1,s);E(bir('labk',()=>{const g=new T.Shape();g.absarc(0,0,55,-.02,.74,false);g.absarc(0,0,50,.74,-.02,true);return cek(g,24.8,8)}),'seffaf',cx+(s>0?0:0),50.8+(q>0?.2:-25),cz,s>0?-P90-.72+.01:P90-.72,0);E(bir('labk2',()=>{const g=new T.Shape();g.absarc(0,0,55,-.02,.74,false);g.absarc(0,0,50,.74,-.02,true);return cek(g,24.8,8)}),'seffaf',cx,50.8+(q>0?.2:-25),cz,s>0?-P90+.01:P90+.01)}}
   const arti=bir('arti',()=>{const g=new T.Shape(),r=5,a=12.4,b=25.2,p=[[a,-b],[a,-a],[b,-a],[b,a],[a,a],[a,b],[-a,b],[-a,a],[-b,a],[-b,-a],[-a,-a],[-a,-b]];p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));delik(g,0,0,12.7);for(const [x,y] of [[19,6.35],[19,-6.35]])for(let i=0;i<4;i++){const c=Math.cos(i*P90),s=Math.sin(i*P90);delik(g,x*c-y*s,x*s+y*c)}return cek(g,KM,14)});k.arti=arti;
   E(arti,'mavi',cx+51,50.8,cz,0,0,P90);E(direk(50,1.7),'acikmavi',-50.8,88.7,-38.1);E(bir('top2',()=>new T.SphereGeometry(2.6,10,8)),'acikmavi',-50.8,138,-38.1);E(disk(3,12),'limon',-31.75,82.5,-57.15);
   k.S('kutu',[102,70,102],cx,54,cz,'gri');
   // sensörlerin arkasındaki korkuluk
   for(const z of [101.6,0,-101.6]){E(plak(2,2),'gri',47,14,z,0,0,P90);E(kutu(6,14,24),'gri',44,0,z);k.S('kutu',[7,30,25],44,15,z,'gri')}for(const z of [101.6,0,-101.6])E(ray(8),'koyu',47,25.4,z,P90,P90);k.S('kutu',[7,9,304],50,25.4,0,'gri');
   for(const [x,z,h,r] of [[6.35,44.45,54,'koyuyesil'],[-6.35,57.15,42,'yesil'],[-44.45,-95.25,54,'koyuyesil'],[6.35,-107.95,42,'yesil'],[-107.95,-95.25,42,'yesil'],[-95.25,-107.95,29,'canliyesil']])k.D(x,z,h,r);
   const yuvM=bir('ekran',()=>{const g=yuv(33,18,2);delik(g,0,0,2.4);return cek(g,3)});// çalışma masası ve çanak anten
   k.D(-6.35,107.95,16,'koyu');k.D(-69.85,107.95,16,'koyu');k.D(-88.9,63.5,68,'koyu',3.2);E(cok([[0,0],[-102,2],[-104,-14],[-84,-50],[-40,-50],[4,-10]].map(([x,z])=>[x,z]),3.5),'acikmavi',2,15,112);
   for(const s of [1,-1]){const o=k.o(s>0?-46:-84,36,s>0?107:88,s>0?-.25:-1.05);tak(o,[[dk('m32',yuvM,0),'camgobegi',0,0,-16],[cubuk(2),'terra',0,6,0],[cubuk(2),'terra',0,-10,0],[disk(5.5,9),'siyah',0,-4,-3]])}for(const y of [44,28])E(kavis([[0,0],[13,0],[22,9]]),'siyah',-72,y-2,97,-.2);E(disk(4,12),'siyah',-19,18.6,111);E(direk(29),'canliyesil',-19,27,111);
   {const o=k.o(-88.9,65,63.5,-.5);tak(o,[[plak(3),'acikmavi',0,0,0],...[1,-1].flatMap(s=>[[direk(50,1.6),'acikmavi',s*6.35,6,0],[bir('top2',()=>0),'acikmavi',s*6.35,55,0]])]);Y.ek(bir('canak',()=>{const s=new T.Shape([[-22,-9],[22,-9],[19,9],[-19,9]].map(a=>new T.Vector2(...a)));return new T.ExtrudeGeometry(s,{depth:3,bevelEnabled:false})}),'acikmavi',0,2,8,0,0,0,o)}k.S('kutu',[104,34,54],-46,26,92,'acikmavi')}

  /* istiridye karosu (-2,1): çevre */
  {const k=karo(-2,1),E=k.E;k.M(-139.7,-50.8,1);k.M(-50.8,-139.7,0);k.M(139.7,-50.8,3);
   k.D(-107.95,-44.45,104);k.D(-57.15,-107.95,104);k.D(-44.45,-107.95,54);
   {k.D(-107.95,-107.95,74,'kahve',3.4);const o=k.o(-107.95,82.5,-107.95,-Pi/4+Pi);tak(o,[...[1,-1].map(s=>[plak(8,2),'limon',0,0,s*9.5-3,0,P90]),[cok([[-10,-12],[-10,12],[28,26],[28,-26]],6),'siyah',52,0,-3,0,P90],[kutu(16,24,10),'yesil',2,0,0],...[1,-1].map(s=>[yatik(6.3,9),'gri',-44,6,s*17]),[plak(2),'gri',-52,-8,0]]);k.S('kutu',[130,28,28],-112,82,-112,'limon',{a:-Pi/4})}
   // ağaç: dik 2×12 kiriş ve dönüşümlü yapraklar
   {const o=k.o(101.6,82,-88);tak(o,[[plak(2,12),'terra',0,0,0,0,P90],[plak(2,4),'siyah',0,-56,-6.2,0,P90]]);const m=[[-66,9,.2],[-46,-8,2.9],[-26,10,.4],[-6,-9,2.7],[14,9,.3],[34,-9,2.8],[54,8,.5],[70,-7,2.5]];m.forEach(([y,x,a],i)=>{const s=x>0?1:-1;tak(o,[[dk('yp'+s,kavis(YAPRAK.map(([u,v])=>[u*s,-v])),s*.35),'yesil',s*7,y,6.2+(i%2)*6.2]])});tak(o,[[dk('yt',cubuk(3),P90),'yesil',-3,86,12.4]]);k.S('kutu',[56,166,22],101.6,83,-81,'yesil')}
   // döner yapraklı yosun
   {k.D(107.95,6.35,100,'koyuyesil',3.4);E(disk(25.4,6),'yesil',114.3,100,-3);E(halka(24.2,1.6),'yesil',114.3,105.8,-3,0,P90);E(direk(108),'koyuyesil',114.3,105,-4.5);E(kavis(EGIK),'yesil',108,94,10,-1.05);E(kavis(EGIK),'yesil',110,94,-16,2.1);E(direk(28),'koyuyesil',133,97,35);E(direk(44),'yesil',84,99,-39);k.S('silindir',[28,8],114.3,102,-3,'yesil')}
   // boynuz kabuk (0,-102)
   E(bir('boynuz',()=>yuzlu(new T.LatheGeometry([[0,0],[13.5,0],[14.5,24],[10.5,54],[4.5,75],[0,76]].map(a=>new T.Vector2(...a)),8))),'acikmavi',0,0,-101.6);k.S('kutu',[25,72,24],0,36,-101.6,'acikmavi');
   // iki renkli yaprak
   {k.D(-107.95,44.45,40,'canliyesil',3.4);E(pence(12.5),'koyuyesil',-110,32,56,P90+3.1);E(pence(12.5),'canliyesil',-92,45,56,-.46+Pi);for(const [r,x,y,z,a,h] of [['koyuyesil',-120,38,58,-2.5,26],['canliyesil',-92,50,30,2.3,28],['limon',-95,40,58,.6,14]])E(direk(h,2.8),r,x,y,z,a,P90);E(direk(26),'canliyesil',-74.4,44,61);k.S('kutu',[40,58,40],-107,29,45,'canliyesil')}}

  /* hareketli nesneler */
  const cisim=(ad,x,y,z,ay)=>{const d=R.RigidBodyDesc.dynamic().setTranslation(x/10,y/10,z/10).setLinearDamping(ay?.ld??.05).setAngularDamping(ay?.ad??.2);if(ay?.t)d.enabledTranslations(...ay.t);if(ay?.r)d.enabledRotations(...ay.r);const b=W.createRigidBody(d),g=new T.Group();kok.add(g);return nesne[ad]={ad,b,g,d:new Demet(),ilk:[x/10,y/10,z/10],tut:null}};
  // raydaki cisim: eksen boyunca, uç sınırları arasında kayar
  const ray_=(n,e,alt,ust)=>{const [x,y,z]=n.ilk,b=W.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(x,y,z)),j=W.createImpulseJoint(R.JointData.prismatic({x:0,y:0,z:0},{x:0,y:0,z:0},e),b,n.b,true);j.setLimits(alt,ust);j.setContactsEnabled(false)};
  const C=(n,s,o,r,x,y,z,ek)=>carp(n.b,s,o,x,y,z,GR.oyun,r,{y:1,...ek});
  const KU=(n,p,r)=>{const c=W.createCollider(R.ColliderDesc.convexHull(new Float32Array(p.map(v=>v/10))).setCollisionGroups(GR.oyun).setDensity(1).setFriction(.4).setRestitution(.05),n.b);renkler.set(c.handle,r)};
  // direk aralıkları resmî Lab 4 çiziminden: mavi ±12,7; mor ±6,35; turuncu 2×4 plaka üstünde ±6,35 × ±19,05
  const sensor=(ad,z)=>{const n=cisim(ad,-812.8,.1,z),d=n.d,tr=ad==='turuncu',dx=ad==='mavi'?12.7:6.35,dz=ad==='mavi'?12.7:tr?19.05:6.35;kare(ad,-812.8,z);/* kare plaka sahaya sabit, sensör üstünde durur */d.ek(disk(31,8,29),ad,0,3,0).ek(disk(29,4,23),ad,0,11,0).ek(tr?plak(2,4):plak(3,3),'siyah',0,15,0);C(n,'silindir',[30,12],ad,0,9,0,{y:1.5});C(n,'kutu',tr?[25.2,6,50.6]:[38,6,38],'siyah',0,18,0);
    for(const a of [1,-1])for(const b of [1,-1]){d.ek(kutu(5,36,5),'gri',a*dx,21,b*dz);C(n,'kutu',[5,36,5],'gri',a*dx,39,b*dz)}
    if(ad==='mavi'){d.ek(plak(3,3),'siyah',0,57,0);C(n,'kutu',[37.7,6.1,37.7],'siyah',0,60,0)}
    else if(ad==='mor')for(const s of [1,-1]){const p=[[-15,4],[15,4],[13,40],[6,68],[-6,68],[-13,40]].map(([a,b])=>[a,s*b]);if(s<0)p.reverse();d.ek(cok(p,5),'acikmavi',0,57,0);KU(n,p.flatMap(([a,b])=>[a,57,b,a,62,b]),'acikmavi')}
    else{d.ek(kutu(25,3,50.8),'turuncu',0,57,0).ek(bir('baslik',()=>new T.CylinderGeometry(25.4,25.4,25,24,1,false,0,Pi).rotateZ(Pi/2)),'turuncu',0,59.5,0);const p=[];for(let k=0;k<=8;k++)for(const q of [12.5,-12.5])p.push(q,59.5+Math.sin(k*Pi/8)*25.4,Math.cos(k*Pi/8)*25.4);for(const a of [25.4,-25.4])for(const q of [12.5,-12.5])p.push(q,57,a);KU(n,p,'turuncu')}return n};
  for(const [ad,z] of [['turuncu',-101.6],['mor',0],['mavi',101.6]]){const b=sensor(ad,z).b;for(let i=0;i<b.numColliders();i++){const c=b.collider(i);c.setDensity(c.density()*.32)}}// gerçek parçalar içi boş: sensör yaklaşık 50 g

  /* istiridye: alt çanak (ters kubbe), üst kapak ve inci (25 mm bilye) */
  {const [x,z]=ISTIRIDYE,ters=bir('canakK',()=>new T.SphereGeometry(50.8,40,8,0,Pi*2,Pi/2,Pi/2).scale(1,19/50.8,1));
   Y.ek(ters,'acikmavi',x,19.5,z).ek(bir('kenarK',()=>new T.CylinderGeometry(50.8,50.8,6,48,1,true)),'acikmavi',x,22.4,z).ek(halka(49.4,1.4),'acikmavi',x,25.4,z,P90).ek(disk(48,1),'canakic',x,20,z).ek(disk(12,20),'koyu',x,0,z);
   for(let q=0;q<4;q++)Y.ek(kutu(34,12,10),'acikmavi',x+Math.cos(q*P90+Pi/4)*20,20,z+Math.sin(q*P90+Pi/4)*20,0,-q*P90-Pi/4);
   S0('silindir',[50.8,19],x,15.9,z,'acikmavi');S0('silindir',[24,16],x,8,z,'acikmavi');
   for(let q=0;q<4;q++){const a=q*P90+Pi/4;Y.ek(disk(2.6,8),'gri',x+Math.cos(a)*9.5,20.5,z+Math.sin(a)*9.5);S0('silindir',[2.6,8],x+Math.cos(a)*9.5,24.5,z+Math.sin(a)*9.5,'gri')}
   for(const s of [1,-1])Y.ek(yatik(6.3,12),s>0?'siyah':'gri',x+s*7,33,z-52,0,P90).ek(kutu(12,12,14),s>0?'siyah':'gri',x+s*7,22,z-46);
   // kapak başlangıcı: menteşe ekseni (y 33, z -52)
   const n=cisim('kapak',x,33,z-52,{ad:.6}),m=52;n.b.setGravityScale(.6);n.d.ek(kubbe(50.8,20),'acikmavi',0,11.5,m).ek(bir('kenarK',()=>0),'acikmavi',0,8.6,m);for(const a of [0,1,2,3])n.d.ek(kutu(34,1.2,2.4),'koyumavi',Math.cos(a*P90+.0)*24,29.4,m+Math.sin(a*P90)*24,0,-a*P90,-.18);for(const a of [0,1,2,3])n.d.ek(disk(4,1),'koyumavi',Math.cos(a*P90+.35)*43,18.2,m+Math.sin(a*P90+.35)*43);
   n.d.ek(kutu(24,10,14),'siyah',0,2,m+50).ek(bir('dil',()=>{const g=cok([[-13,0],[13,0],[12,26],[5,50],[-5,50],[-12,26]].map(([a,b])=>[a,b]),9);return g}),'acikmavi',0,-1,m+50,.42);
   for(let q=0;q<16;q++){const a=q*Pi/8;C(n,'kutu',[4,14,19],'acikmavi',Math.cos(a)*47,13,m+Math.sin(a)*47,{y:.4,a:-a})}C(n,'silindir',[34,5],'acikmavi',0,27.5,m,{y:.4});/* kapağın içi boş, inci sığar */C(n,'kutu',[25,7,20],'acikmavi',0,1,m+59,{y:.4});C(n,'kutu',[18,7,26],'acikmavi',0,-8,m+80,{y:.4});
   const jj=W.createImpulseJoint(R.JointData.revolute({x:0,y:0,z:0},{x:0,y:0,z:0},{x:1,y:0,z:0}),W.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(x/10,3.3,(z-52)/10)),n.b,true);jj.setContactsEnabled?.(false);jj.setLimits?.(-1.95,0);
   const p=cisim('inci',x,38.4,z,{ad:2});p.d.ek(bir('inci',()=>new T.SphereGeometry(12.5,28,18)),0xf4f4f0).ek(disk(3,.6),'gri',0,12.2,0);C(p,'kure',[12.5],0xf4f4f0,0,0,0);p.manyetik=true;p.r=12.5}

  /* türbinler: 1×8 ray ×3, durdurma pimleri; maça rayın +Z ucunda başlar */
  RAYLAR.forEach((x,i)=>{const z=KARO;for(const q of [-101.6,0,101.6])Y.ek(ray(8),'koyu',x,0,z+q,0,P90);S0('kutu',[9,6,KARO],x,3,z,'koyu');for(const q of [120.65,-120.65]){Y.ek(disk(2.2,6),'gri',x,6,z+q)}
    for(const s of [1,-1]){Y.ek(cubuk(6),'kirmizi',x-D,0,z+s*69.85,0,P90);S0('kutu',[12.3,6.1,76],x-D,3.05,z+s*69.85,'kirmizi');for(const q of [25.4,-25.4])pim(x-D,6.1,z+s*69.85+q)}Y.ek(cubuk(4),'beyaz',x-D,0,z,0,P90);S0('kutu',[12.3,6.1,50],x-D,3.05,z,'beyaz');for(const q of [6.35,-6.35])pim(x-D,6.1,z+q);
    const RO=29.2,n=cisim('turbin'+(i+1),x,6.5,z+106,{ld:5,t:[false,false,true],r:[false,false,false]});n.orta=z;n.sinir=106;n.d.ek(kutu(14,13,25),'gri',0,0,0).ek(plak(2,1,6),'gri',3,17,0,0,P90,P90).ek(kutu(5,14,22),'gri',6,8,0);for(const s of [6.35,-6.35])n.d.ek(yatik(3,17),'koyu',0,7,s,0,P90);
    const H=45.5;n.d.ek(bir('cember',()=>new T.CylinderGeometry(RO,RO,12,48,1,true).rotateZ(P90)),'gri',0,H,0).ek(bir('cember2',()=>new T.CylinderGeometry(26.6,26.6,12,48,1,true).rotateZ(P90)),'gri',0,H,0);for(const s of [1,-1])n.d.ek(bir('yuz',()=>new T.RingGeometry(26.6,RO,48)),'gri',s*6,H,0,0,s*P90);for(let q=0;q<4;q++)n.d.ek(kutu(4,25,3),'gri',-4,H+0*q,0,q*P90+Pi/4);
    n.pervane=new T.Group();n.pervane.position.set(1,H,0);n.g.add(n.pervane);const p=new Demet();p.ek(yatik(4.2,8),'acikmavi',0,0,0,0,P90).ek(yatik(2.2,13),'turuncu',0,0,0,0,P90);for(let q=0;q<6;q++)p.ek(bir('kanat',()=>new T.BoxGeometry(1.4,20,10).rotateY(.55).translate(0,14.5,0)),'acikmavi',0,0,0,q*Pi/3);p.bas(n.pervane,mal);C(n,'kutu',[14,15,25],'gri',0,8,0,{y:1.2});C(n,'kutu',[12,54,44],'gri',0,H,0,{y:1.2})});
  for(const r of ['gri','acikmavi','camgobegi'])mal(r).side=T.DoubleSide;

  /* boru hattı (2,-1): üç parça; ortadaki raylarında -X yönüne kaymış başlar */
  {const k=karo(2,-1),E=k.E,x=BORU[0],z=BORU[1],ax=50.8,EK=44.45,arti=onb.arti;
   E(plak(4,16),0xd6d8d9,0,0,0);for(const s of [1,-1])E(plak(4,12),0xd6d8d9,50.8,0,s*76.2);E(plak(4,16),0xd6d8d9,101.6,0,0);k.S('kutu',[50.6,6.2,203],0,3.1,0,'beyaz');k.S('kutu',[50.6,6.2,304],50.8,3.1,0,'beyaz');k.S('kutu',[50.6,6.2,203],101.6,3.1,0,'beyaz');
   for(const [a,b] of [[0,0],[107.95,-19.05],[107.95,31.75]]){E(plak(2,4),'sari',a,6.2,b);E(kutu(24,.5,49),'sari',a,12,b);k.S('kutu',[25,6.2,50.6],a,9.3,b,'sari');for(const s of [1,-1])for(const t of [1,-1])pim(k.X+a+s*6.35,12.5,k.Z+b+t*19.05)}
   for(const s of [1,-1]){E(ray(6),'gri',31.75,6.2,s*50.8);k.S('kutu',[76,5,9],31.75,8.8,s*50.8,'gri');for(const q of [0,63.5])E(disk(2.2,7),'gri',q,12,s*50.8)}
   // parça: 76,2 mm tüp + uçlarda dört kulaklı flanş
   const kulak=bir('kulak',()=>{const g=new T.Shape(),a=12.4,b=25.2,c=8.5;[[b,-a],[b,a],[a,a],[a,c+6],[-a,c+6],[-a,a],[-b,a],[-b,-a],[-a,-a],[-a,-c-6],[a,-c-6],[a,-a]].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));delik(g,0,0,12.9);return new T.ExtrudeGeometry(g,{depth:12.5,bevelEnabled:false,curveSegments:14})}),
     flans=(d,o,q)=>d.ek(arti,'mavi',0,0,q,P90,0,0,o),tup=(d,o)=>{d.ek(bir('tup',()=>new T.CylinderGeometry(14.6,14.6,76,28,1,true).rotateX(P90)),'boru',0,0,0,0,0,0,o);d.ek(kulak,'boru',0,0,-38,0,0,0,o).ek(kulak,'boru',0,0,25.5,0,0,0,o);flans(d,o,-44.3);flans(d,o,38.1);for(const [a,b,L,r,q] of [[-6,-3,50,'koyuyesil',-10],[6,-4,38,'yesil',8],[0,6,25,'canliyesil',20]])d.ek(yatik(3,L),r,a,b,q,0,0,0,o)};
   for(const s of [1,-1]){const c=s*107.95,o=k.o(ax,EK,c);tup(Y,o);Y.ek(plak(2,4),'siyah',0,0,-s*47.6-3.05,P90,0,0,o);for(const [a,b] of [[-19.05,s>0?-25.4:-25.4],[19.05,25.4]]){E(disk(3.3,25.6),'siyah',ax+a,6.2,c+b);k.S('silindir',[3.3,25.6],ax+a,19,c+b,'siyah')}k.S('kutu',[50,26,89],ax,EK,c+s*0,'lacivert');k.S('kutu',[26,50,89],ax,EK,c,'lacivert')}
   // dört siyah pençe
   const pg=bir('pencek',()=>{const l=[[-15,12.8],[-15,24],[-6,31],[6,36],[18,38.5],[28,39],[28,30],[14,27],[8,20],[-2,20],[-4,12.8]],s=new T.Shape(l.map(a=>new T.Vector2(...a)));return new T.ExtrudeGeometry(s,{depth:25,bevelEnabled:false}).translate(0,0,-12.5)});
   for(const s of [1,-1]){E(pg,'siyah',0,0,s*76.2);E(pg,'siyah',101.6,0,s*76.2,Pi);for(const q of [6.35,-6.35]){E(disk(3.4,8),'gri',-6.35,6,s*76.2+q);E(disk(3.4,8),'gri',107.95,6,s*76.2+q)}k.S('kutu',[26,30,25],-2,21,s*76.2,'siyah');k.S('kutu',[26,30,25],103.6,21,s*76.2,'siyah')}
   const n=cisim('boru',x+BORU_KAY,12.8,z,{ld:12,t:[true,false,false],r:[false,false,false]});n.tam=x/10;ray_(n,{x:1,y:0,z:0},0,-BORU_KAY/10);const o=yer(0,EK-12.8,0);tup(n.d,o);for(const s of [1,-1]){for(const q of [47.6,53.9])n.d.ek(plak(4,2),'siyah',0,0,s*q-3.05,P90,0,0,o);n.d.ek(kutu(25,10,14),'gri',0,-4,s*46)}
   C(n,'kutu',[50,25,114],'lacivert',0,EK-12.8,0,{y:.3});C(n,'kutu',[25,44,101],'lacivert',0,EK-16.8,0,{y:.3});
   // çaydanlık (dalgıç balığı)
   k.D(120.65,95.25,54,'koyuyesil',3.4);const b=k.o(127,72,92,-.35);for(const s of [1,-1])Y.ek(plak(4,3),'ten',0,0,s*9.5-3,P90,0,0,b);tak(b,[[kutu(38,10,12),'siyah',8,12,0],[kutu(10,30,12),'siyah',-19,-14,0],[yatik(6.3,9),'gri',-8,-4,17],[dk('b3',plak(3),.8),'beyaz',30,4,-3],[kutu(6,18,8),'turuncu',-22,18,0],[plak(3),'acikmavi',-32,16,0,P90],[bir('hortum',()=>new T.TorusGeometry(18,3.7,8,22,Pi)),'siyah',-4,34,0]]);k.S('kutu',[56,42,24],127,72,92,'ten',{a:-.35})}
  Y.bas(kok,mal);for(const k in nesne)nesne[k].d.bas(nesne[k].g,mal);

  const S={kok,nesne,renkler,sabit,
    // türbin rayın ucuna gelince durur (yer değiştirmeden, yalnızca hızı kesilerek)
    adimSonu(){for(const k of ['turbin1','turbin2']){const n=nesne[k],z=n.b.translation().z*10-n.orta,v=n.b.linvel().z;if(z>n.sinir&&v>0||z<-n.sinir&&v<0)n.b.setLinvel({x:0,y:0,z:0},true)}},
    ciz(dt){for(const k in nesne){const n=nesne[k],p=n.b.translation(),q=n.b.rotation();n.g.position.set(p.x*10,p.y*10,p.z*10);n.g.quaternion.set(q.x,q.y,q.z,q.w)}for(const k of ['turbin1','turbin2'])if(S.hizali(k))nesne[k].pervane.rotation.x+=dt*5},
    hizali:k=>Math.abs(nesne[k].b.translation().z*10-nesne[k].orta)<14,
    kapakAci(){const q=nesne.kapak.b.rotation();return-2*Math.atan2(q.x,q.w)*57.2958},
    yerAl(k){const p=nesne[k].b.translation();return[p.x*10,p.y*10,p.z*10]},
    dik(k){const q=nesne[k].b.rotation();return 1-2*(q.x*q.x+q.z*q.z)},
    sifirla(){for(const k in nesne){const n=nesne[k];n.tut=null;n.b.setBodyType(R.RigidBodyType.Dynamic,true);n.b.setTranslation({x:n.ilk[0],y:n.ilk[1],z:n.ilk[2]},true);n.b.setRotation({x:0,y:0,z:0,w:1},true);n.b.setLinvel({x:0,y:0,z:0},true);n.b.setAngvel({x:0,y:0,z:0},true)}},
    puan(rob){const y=k=>S.yerAl(k),karede=k=>{const p=y(k);return p[1]<25&&Math.abs(p[0]-HEDEF[k][0])<58&&Math.abs(p[2]-HEDEF[k][1])<58},t=y('turuncu'),tepe=t[1]>YTEPE-12&&Math.hypot(t[0]-YANARDAG[0],t[2]-YANARDAG[1])<50,i=y('inci'),ayri=Math.hypot(i[0]-ISTIRIDYE[0],i[2]-ISTIRIDYE[1])>56,ys=(a,b)=>Math.abs(a)<KARO/2&&Math.abs(b)<KARO/2;
      return[['Mor sensör balık yuvasında',1,karede('mor')],['Mavi sensör boru hattı karesinde',1,karede('mavi')],['Boru hattı hizalı',1,Math.abs(nesne.boru.b.translation().x-nesne.boru.tam)<.4],['Turuncu sensör yanardağ karesinde',1,karede('turuncu')||tepe],['Turuncu sensör yanardağın tepesinde',2,tepe],['1. türbin hizalı',1,S.hizali('turbin1')],['2. türbin hizalı',1,S.hizali('turbin2')],['İstiridye açık',1,S.kapakAci()>35],['İnci istiridyeden çıktı',1,ayri],['İnci yeşil karoda',1,ayri&&i[1]<45&&ys(i[0],i[2])],['Robot maç sonunda yeşil karoda',1,ys(rob[0],rob[1]),true]]}};
  return S}
