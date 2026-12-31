// VEX GO Competition: Ocean Science Exploration sahası.
// Yerler ve boyutlar Lab 1-5 belgelerindeki izometrik çizimlerden ölçüldü (karo 304,8 mm, delik aralığı 50,8 mm). Birim mm, dünya: X = u·karo, Z = -v·karo.
import * as T from 'three';
export const KARO=304.8,KAROLAR=[[0,0],[0,-1],[1,-1],[2,-1],[0,1],[1,1],[2,1],[-1,0],[-2,0],[-3,0],[-2,1],[-2,-1]];
// duvarsız uçlar (çizimdeki gibi); cisimler düşmesin diye burada görünmez bir sınır var
const ACIK=new Set(['2,-1,1,0','2,1,1,0','-2,1,0,1','-2,-1,0,-1','-3,0,-1,0']);
const HK=65,DUVAR=50.8,UST=63.5;
export const HEDEF={mor:[-609.6,304.8],mavi:[508,203.2],turuncu:[508,-203.2]};
const YANARDAG=[681,-325],YTEPE=108,ISTIRIDYE=[-597,-317.5],BORU=[635,304.8],BORU_KAY=-38;
const G=(u,f)=>((u<<16)|f)>>>0;export const GR={sabit:G(1,2|4|8),oyun:G(2,1|2|4|16|32),sasi:G(4,1|2|32),yoklama:G(8,1|32),kol:G(16,2),zemin:G(32,2|4|8)};
export const RENK={kirmizi:0xe02a30,yesil:0x2f9e44,acikyesil:0xa6f01c,canliyesil:0x46c53a,koyuyesil:0x23604a,limon:0xb7e81f,mavi:0x2f86ee,lacivert:0x1d3f8f,mor:0x5f35ad,turuncu:0xf9702a,siyah:0x25282b,koyu:0x55595d,gri:0x8f9599,acikgri:0xb9bdc0,beyaz:0xf3f4f5,sari:0xffe11f,krem:0xfdf0b4,ten:0xf2cd8c,acikmavi:0x7dd0fb,kahve:0x71452c,pembe:0xff3aa3};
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
  const carp=(g,s,o,x,y,z,gr,renk,ek)=>{const d=sek(s,o).setTranslation(x/10,y/10,z/10).setCollisionGroups(gr).setFriction(ek?.f??.4).setRestitution(.05);if(ek?.y!==undefined)d.setDensity(ek.y);if(ek?.a)d.setRotation({x:0,y:Math.sin(ek.a/2),z:0,w:Math.cos(ek.a/2)});const c=W.createCollider(d,g);if(ek?.kaygan)c.setFrictionCombineRule(R.CoefficientCombineRule.Min);if(renk)renkler.set(c.handle,renk);return c};
  const sabit=W.createRigidBody(R.RigidBodyDesc.fixed()),S0=(s,o,x,y,z,renk,ek)=>carp(sabit,s,o,x,y,z,GR.sabit,renk,ek);
  carp(sabit,'kutu',[4000,40,4000],0,-20,0,GR.zemin,null,{f:.6});
  const DIR=(x,z,h,r='koyuyesil',c=2.9)=>{Y.ek(direk(h,c),r,x,0,z);S0('silindir',[c,h],x,h/2,z,r)};
  /* karolar ve duvarlar */
  const var_=new Set(KAROLAR.map(k=>k.join())),nokta=[],ust=[];
  for(const [i,j] of KAROLAR){const x=i*KARO,z=-j*KARO;Y.ek(kutu(KARO-.5,9,KARO-.5),i||j?'beyaz':'acikyesil',x,-9,z);
    for(let a=0;a<6;a++)for(let b=0;b<6;b++)nokta.push(x-127+a*50.8,z-127+b*50.8);
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]])if(!var_.has([i+di,j+dj].join())){const o=di?[12.7,DUVAR,KARO-1]:[KARO-1,DUVAR,12.7],X=x+di*(KARO/2-6.35),Z=z-dj*(KARO/2-6.35);if(ACIK.has([i,j,di,dj].join())){S0('kutu',o,X+di*12,DUVAR/2,Z-dj*12,null);continue}Y.ek(kutu(...o),'beyaz',X,0,Z);S0('kutu',o,X,DUVAR/2,Z,'beyaz',{f:.08,kaygan:1});/* lastik düz duvara tırmanmasın */
      for(const s of [1,-1])Y.ek(di?kutu(6,1,38):kutu(38,1,6),'koyu',X+(di?0:s*108),DUVAR-.7,Z+(di?s*108:0));for(let k=-6;k<=6;k++)ust.push(X+(di?0:k*D),Z+(di?k*D:0))}}
  const daire=new T.CircleGeometry(2.1,10).rotateX(-Pi/2),nm=new T.MeshBasicMaterial({color:0xaab0b4}),mt=new T.Matrix4(),nk=new T.InstancedMesh(daire,nm,nokta.length*2),nu=new T.InstancedMesh(daire,nm,ust.length/2);
  for(let i=0;i<nokta.length/2;i++)for(let k=0;k<4;k++)nk.setMatrixAt(i*4+k,mt.makeTranslation(nokta[i*2]+[8.98,-8.98,0,0][k],.2,nokta[i*2+1]+[0,0,8.98,-8.98][k]));for(let i=0;i<ust.length/2;i++)nu.setMatrixAt(i,mt.makeTranslation(ust[i*2],DUVAR+.15,ust[i*2+1]));kok.add(nk,nu);
  /* hedef kareler ve zemin rampaları: hepsi katı, robot üstünden geçer */
  const RK=(L,En,h,e,r,x,z,yon,ew=e)=>{const p=[];for(const [a,b,y] of [[L/2,En/2,0],[L/2-e,En/2-ew,h]])for(const i of [1,-1])for(const j of [1,-1])p.push((x+(yon?j*b:i*a))/10,y/10,(z+(yon?i*a:j*b))/10);const c=W.createCollider(R.ColliderDesc.convexHull(new Float32Array(p)).setCollisionGroups(GR.sabit).setFriction(.6),sabit);renkler.set(c.handle,r)};
  for(const k in HEDEF){Y.ek(rampa(HK,HK,3,5),k,HEDEF[k][0],0,HEDEF[k][1]);RK(HK,HK,3,5,k,HEDEF[k][0],HEDEF[k][1])}
  const RA=(x,z,L,En,r,yon)=>{Y.ek(rampa(L,En,6,7,16),r,x,0,z,0,yon?Pi/2:0);RK(L,En,6,7,r,x,z,yon,16)}/* yanları yatık: 6 mm yükseklik, 16 mm eğim */;// yon: 1 = Z boyunca
  for(const [x,z,L,r] of [[356,-216,127,'turuncu'],[408,-369,127,'turuncu'],[203,-229,127,'krem'],[254,-381,127,'krem']])RA(x,z,L,48,r,1);
  for(const [x,z,y] of [[-740,351,1],[-667,438,0],[-552,438,0],[-552,-440,0],[-475,-357,1],[-661,-440,0],[-744,-355,1],[30,438,0],[-140,279,1],[26,-440,0],[-140,-298,1]])RA(x,z,76,30,'mavi',y);

  /* yanardağ (karo 2,1) */
  {const [x,z]=YANARDAG,o=yer(x,0,z);const L=(g,r,x=0,y=0,z=0,a=0,b=0,c=0)=>Y.ek(g,r,x,y,z,a,b,c,o);
   L(plak(11,3),'kirmizi',-4,0,-20);L(plak(11,3),'gri',-4,6.2,-20);S0('kutu',[139,12.3,38],x-4,6.15,z-20,'gri');
   // alt etek: sekiz yüzlü koyu gri plakalar
   for(let k=0;k<8;k++){const a=k*Pi/4+Pi/8;L(cok([[-27,0],[27,0],[23,46],[17,54],[-17,54],[-23,46]],5),k%2?'koyu':0x6c7175,Math.cos(a)*63,2,Math.sin(a)*66,-Pi/2-.2,-a+Pi/2)}
   for(let k=0;k<4;k++){const a=k*Pi/2,w=k%2?26:32;L(cok([[-w,0],[w,0],[w-6,56],[-w+6,56]],6),k%2?0x6c7175:'siyah',Math.cos(a)*51,50,Math.sin(a)*47,-Pi/2-.16,-a+Pi/2)}
   for(const a of [1,-1])for(const b of [1,-1]){L(plak(2,2),'koyu',a*37,82,b*35,Pi/2,Math.atan2(a,b));L(kutu(9,44,9),'siyah',a*37,40,b*35)}
   L(kutu(76,6,70),'siyah',0,92,0);L(plak(5,4),'turuncu',0,98,0);for(const s of [1,-1])L(plak(5),'kirmizi',0,101.7,s*31);
   // lav
   for(const [r,n,px,py,pz,ry,rz] of [['kirmizi',5,26,80,46,.35,-.95],['turuncu',4,16,84,44,-.1,-1],['kirmizi',4,42,52,60,.9,-.8],['turuncu',5,34,50,66,.2,-.85],['kirmizi',5,48,24,74,1.2,-.45],['turuncu',4,26,26,82,.6,-.5],['kirmizi',4,58,22,58,.1,-.6],['kirmizi',3,30,14,88,1.5,-.2],['turuncu',3,52,12,84,.8,-.2]])L(plak(n),r,px-8,py,pz-6,0,ry,rz);L(plak(2,4),'turuncu',46,40,46,Pi/2,.7);L(plak(3,2),'kirmizi',66,13,30);
   const h=[];for(const [r,s,y] of [[66,70,0],[60,64,60],[42,40,YTEPE-7]])for(const a of [1,-1])for(const b of [1,-1])h.push((x+a*r)/10,y/10,(z+b*s)/10);const c=W.createCollider(R.ColliderDesc.convexHull(new Float32Array(h)).setCollisionGroups(GR.sabit).setFriction(.4),sabit);renkler.set(c.handle,'gri');
   S0('kutu',[64,6,56],x,YTEPE-7.5,z,'turuncu');for(const s of [1,-1])S0('kutu',[63.5,7,12.3],x,YTEPE-3.5,z+s*31,'kirmizi');S0('kutu',[40,60,24],x+38,30,z+62,'kirmizi',{a:.6})}

  /* bitki ve canlılar */
  const YAP=(x,z,l)=>{let y=0;for(const [R2,a,r,h] of l){Y.ek(yay(R2,0,1.9),r,x-Math.cos(a+.95)*R2*.7,y,z+Math.sin(a+.95)*R2*.7,0,a);y+=h}S0('silindir',[17,y],x,y/2,z,'yesil')};
  const YUZ=(x,y,z,a,r,n=6,kuyruk='siyah')=>{const o=yer(x,y,z,a);for(const s of [1,-1])Y.ek(plak(n,2),r,0,s*7.5+(s<0?KM/2:-KM/2)*0,0,Pi/2,0,0,yer(x+Math.sin(a)*s*8,y,z+Math.cos(a)*s*8,a));Y.ek(cok([[0,-8],[34,-20],[38,20],[0,10]],6),kuyruk,n*6.35-4,0,-3,Pi/2,0,0,o);Y.ek(yatik(9,5),'acikgri',-n*6.35+14,0,0,0,0,0,o);Y.ek(yatik(4.6,31),'koyu',-n*6.35+7,-2,0,0,0,0,o);S0('kutu',[n*D+30,26,24],x,y,z,r,{a})};
  // balık yuvası (karo -2,-1)
  DIR(-704,298,84,'siyah',3.4);Y.ek(disk(21.5,6),'yesil',-704,84,298).ek(halka(20,1.8),'yesil',-704,90,298,Pi/2).ek(direk(14),'limon',-704,89,307);DIR(-703,312,33,'canliyesil');DIR(-717,298,33,'canliyesil');DIR(-703,362,35,'canliyesil');DIR(-717,400,109);DIR(-704,412,15,'limon');DIR(-525,437,86);DIR(-665,399,52,'kahve');YUZ(-657,66,391,Pi*1.25+Pi,'pembe');
  YAP(-522,303,[[24,.4,'yesil',30],[24,2.6,'canliyesil',26],[24,4.4,'yesil',28],[24,1.2,'yesil',26],[24,3.4,'canliyesil',10]]);YAP(-566,407,[[24,2,'canliyesil',34],[24,4.6,'yesil',32],[24,.6,'canliyesil',34],[24,3.1,'canliyesil',20]]);
  for(const [x,y,z] of [[-522,8,282],[-534,62,312],[-566,60,388],[-556,96,402]])Y.ek(direk(16,2.4),'limon',x,y,z,Pi/2,1);
  {const o=yer(-531,36,360);DIR(-525,360,36,'siyah');Y.ek(plak(6,3),'kahve',-6,0,0,0,0,0,o).ek(plak(5,2),'kahve',-6,-6.2,0,0,0,0,o).ek(cok([[0,-12],[34,-26],[34,26],[0,12]],6),'siyah',28,0,0,0,0,0,o);for(const s of [1,-1])Y.ek(yatik(6.5,6),'siyah',-46,10,s*8,0,0,0,o);S0('kutu',[84,14,36],-531,38,360,'kahve')}
  // araştırma istasyonu (karo -3,0)
  {const x=-990,o=yer(x,0,0),L=(g,r,x=0,y=0,z=0,a=0,b=0,c=0)=>Y.ek(g,r,x,y,z,a,b,c,o);L(disk(50,57),'lacivert',0,2,0);for(const s of [1,-1]){L(plak(6,5),'koyu',s*42,30,0,Pi/2,Pi/2);for(let k=0;k<4;k++)L(yay(50,-.62,.62,3,13),'lacivert',0,3+k*13.6,0,0,s*Pi/2)}
   L(plak(6,5),'gri',0,57,0);for(const [a,b,n,m] of [[36,0,2,4],[-36,0,2,4],[0,36,4,2],[0,-36,4,2]])L(plak(n,m),'gri',a,57,b);L(plak(6,4),'koyu',0,63.2,0);L(halka(15,4.5),'mavi',47,32,0,0,Pi/2);for(let k=0;k<4;k++)L(kutu(6,10,12),'mavi',46,32-5+Math.sin(k*Pi/2)*20,Math.cos(k*Pi/2)*20);L(direk(44,1.8),'acikmavi',7,69,-19);L(direk(12),'limon',28,63,-26);for(const q of [-12,12])L(kubbe(10,8),'acikmavi',-46,32,q,0,0,Pi/2);S0('kutu',[88,69,72],x,34.5,0,'lacivert');S0('kutu',[60,69,104],x,34.5,0,'lacivert')}
  for(const z of [101.6,0,-101.6]){Y.ek(plak(2,2),'gri',-866,14,z-6,Pi/2,Pi/2).ek(yatik(9,7),'gri',-866,28,z-6,0,Pi/2).ek(kutu(26,5,4),'gri',-853,27,z-6);S0('kutu',[7,40,25],-866,20,z-6,'gri')}
  DIR(-907,44,58);DIR(-914,-102,38,'canliyesil');DIR(-958,-96,58);DIR(-1016,-101,50,'canliyesil');
  {const o=yer(-950,0,92);Y.ek(cok([[42,14],[24,-26],[-20,-34],[-46,-14],[-38,22],[4,34]],3),'acikmavi',0,22,0,0,0,0,o);for(const s of [1,-1])Y.ek(plak(3,2,4),'acikmavi',-14+s*4,36,s*17-4,Pi/2,s*.5,0,o).ek(plak(2),'turuncu',-16+s*7,48,s*17,0,.6*s,0,o);Y.ek(yay(17,0,2.6),'siyah',-22,48,0,0,.2,0,o);for(const [a,b] of [[-910,102],[-968,70],[-980,116]])DIR(a,b,22,'siyah');Y.ek(direk(34),'canliyesil',-912,25,112);S0('kutu',[84,30,56],-950,36,92,'acikmavi');DIR(-1028,98,52,'koyu');Y.ek(plak(4,2),'acikmavi',-1028,58,98,Pi/2,.4).ek(direk(44,1.8),'acikmavi',-1034,56,102).ek(direk(44,1.8),'acikmavi',-1022,56,95)}
  // istiridye çevresi (karo -2,1)
  {const X=x=>-609.6+x,Z=z=>-304.8+z;DIR(X(-106),Z(-47),108);DIR(X(-54),Z(-112),106);DIR(X(-106),Z(-110),76,'kahve');DIR(X(-41),Z(-99),52);YUZ(X(-88),88,Z(-82),2.0,'limon',7);
   for(let k=0;k<6;k++)Y.ek(plak(1+k%2*1+3),'yesil',X(102)+Math.cos(k*2.2)*10,12+k*25,Z(-90)+Math.sin(k*2.2)*10,.35,k*1.9).ek(yay(19,0,1.6),'yesil',X(96),20+k*25,Z(-84),-.4,k*2.3+1);Y.ek(plak(12),0xc4562a,X(110),82,Z(-98),0,0,Pi/2);S0('silindir',[20,160],X(102),80,Z(-90),'yesil');
   DIR(X(111),Z(3),220);Y.ek(disk(21.5,6),'yesil',X(111),112,Z(3)).ek(halka(20,1.8),'yesil',X(111),118,Z(3),Pi/2).ek(yay(36,0,1.3),'yesil',X(111)-4,108,Z(3)+36,0,.9).ek(yay(36,0,1.3),'yesil',X(111)+4,108,Z(3)-36,0,4).ek(direk(26),'koyuyesil',X(98),114,Z(50));
   Y.ek(disk(13,52,5),'acikmavi',X(-1),0,Z(-101)).ek(kubbe(5,10),'acikmavi',X(-1),52,Z(-101));S0('silindir',[11,60],X(-1),30,Z(-101),'acikmavi');
   DIR(X(-104),Z(42),40,'canliyesil');Y.ek(yay(30,.4,1.9),'canliyesil',X(-84),44,Z(58),0,.6).ek(yay(30,.4,1.9),'koyuyesil',X(-116),40,Z(20),0,3.6).ek(yay(26,.4,1.7),'koyuyesil',X(-80),38,Z(20),.3,2).ek(direk(26),'canliyesil',X(-84),50,Z(28)).ek(direk(16,2.4),'limon',X(-88),44,Z(60),Pi/2,.6)}
  // mercanlar ve fener balığı (karo 0,-1)
  for(const [x,z,d] of [[-42,416,0],[-112,346,Pi/2]]){for(let k=0;k<6;k++)Y.ek(yay(25.4,0,3.7),k>3?'kirmizi':'kahve',x,6+k*13.4,z,0,d+k*2.15);for(const a of [.4,2.4,4.5])Y.ek(direk(74,2.4),'acikgri',x+Math.cos(a)*25,4,z+Math.sin(a)*25);S0('silindir',[31,86],x,43,z,'kahve')}
  {const x=-94,z=399;DIR(x,z,40,'siyah');const o=yer(x,58,z,Pi*.75);Y.ek(plak(5,2),'siyah',0,0,-3,Pi/2,0,Pi/2,o);for(const s of [1,-1])Y.ek(plak(4,2),'turuncu',0,0,s*11-3,Pi/2,0,Pi/2,o);Y.ek(yatik(4.5,40),'koyu',0,-14,0,0,0,0,o).ek(yatik(4.5,44),'gri',0,8,0,0,0,0,o);S0('kutu',[28,70,28],x,58,z,'siyah')}
  // yengeç ve kaplumbağa ağacı (karo 0,1)
  {const o=yer(-108,0,-359,-Pi/4+Pi/2);Y.ek(plak(4,3),'kirmizi',0,22,0,-.55,0,0,o).ek(plak(4,3),'kirmizi',0,15,-1,-.55,0,0,o);for(const s of [1,-1])Y.ek(yatik(5,8),'siyah',s*7,29,18,0,0,0,o).ek(plak(3),'turuncu',s*33,9,16,0,-s*.8,0,o);Y.ek(direk(18),'siyah',0,0,0,0,0,0,o);S0('kutu',[56,34,44],-108,17,-359,'kirmizi',{a:Pi/4})}
  {const x=-45,z=-412,o=yer(x,94,z,.9);DIR(x,z,92,'koyu',3.3);for(const s of [1,-1])Y.ek(plak(6,4),'limon',-20,8,s*8-3,Pi/2,0,.12,o);Y.ek(plak(9,2),'kahve',-26,12,-3,Pi/2,0,1.25,o).ek(plak(4,5),'yesil',-52,22,-9,Pi/2,0,.5,o).ek(yatik(6,34),'koyu',12,0,0,0,0,0,o).ek(yatik(9,10),'yesil',12,0,0,0,0,0,o);S0('kutu',[84,60,24],x-14,100,z+14,'limon',{a:.9})}

  /* hareketli nesneler */
  const cisim=(ad,x,y,z,ay)=>{const d=R.RigidBodyDesc.dynamic().setTranslation(x/10,y/10,z/10).setLinearDamping(ay?.ld??.05).setAngularDamping(ay?.ad??.2).setCcdEnabled(true);if(ay?.t)d.enabledTranslations(...ay.t);if(ay?.r)d.enabledRotations(...ay.r);const b=W.createRigidBody(d),g=new T.Group();kok.add(g);return nesne[ad]={ad,b,g,d:new Demet(),ilk:[x/10,y/10,z/10],tut:null}};
  const C=(n,s,o,r,x,y,z,ek)=>carp(n.b,s,o,x,y,z,GR.oyun,r,{y:1,...ek});
  const KU=(n,p,r)=>{const c=W.createCollider(R.ColliderDesc.convexHull(new Float32Array(p.map(v=>v/10))).setCollisionGroups(GR.oyun).setDensity(1).setFriction(.4).setRestitution(.05),n.b);renkler.set(c.handle,r)};
  // direk aralıkları resmî Lab 4 çiziminden: mavi ±12,7; mor ±6,35; turuncu 2×4 plaka üstünde ±6,35 × ±19,05
  const sensor=(ad,z)=>{const n=cisim(ad,-812.8,.1,z),d=n.d,tr=ad==='turuncu',dx=ad==='mavi'?12.7:6.35,dz=ad==='mavi'?12.7:tr?19.05:6.35;Y.ek(rampa(HK,HK,3,5),ad,-812.8,0,z);RK(HK,HK,3,5,ad,-812.8,z);/* kare plaka sahaya sabit, sensör üstünde durur */d.ek(disk(31,8,29),ad,0,3,0).ek(disk(29,4,23),ad,0,11,0).ek(tr?plak(2,4):plak(3,3),'siyah',0,15,0);C(n,'silindir',[30,12],ad,0,9,0,{y:1.5});C(n,'kutu',tr?[25.2,6,50.6]:[38,6,38],'siyah',0,18,0);
    for(const a of [1,-1])for(const b of [1,-1]){d.ek(kutu(5,36,5),'gri',a*dx,21,b*dz);C(n,'kutu',[5,36,5],'gri',a*dx,39,b*dz)}
    if(ad==='mavi'){d.ek(plak(3,3),'siyah',0,57,0);C(n,'kutu',[37.7,6.1,37.7],'siyah',0,60,0)}
    else if(ad==='mor')for(const s of [1,-1]){const p=[[-15,4],[15,4],[13,40],[6,68],[-6,68],[-13,40]].map(([a,b])=>[a,s*b]);if(s<0)p.reverse();d.ek(cok(p,5),'acikmavi',0,57,0);KU(n,p.flatMap(([a,b])=>[a,57,b,a,62,b]),'acikmavi')}
    else{d.ek(kutu(25,3,50.8),'turuncu',0,57,0).ek(bir('baslik',()=>new T.CylinderGeometry(25.4,25.4,25,24,1,false,0,Pi).rotateZ(Pi/2)),'turuncu',0,59.5,0);const p=[];for(let k=0;k<=8;k++)for(const q of [12.5,-12.5])p.push(q,59.5+Math.sin(k*Pi/8)*25.4,Math.cos(k*Pi/8)*25.4);for(const a of [25.4,-25.4])for(const q of [12.5,-12.5])p.push(q,57,a);KU(n,p,'turuncu')}return n};
  sensor('turuncu',-101.6);sensor('mor',0);sensor('mavi',101.6);
  /* istiridye ve inci */
  {const [x,z]=ISTIRIDYE;Y.ek(disk(46,6,50),'acikmavi',x,0,z).ek(disk(50,8),'acikmavi',x,6,z).ek(disk(45,1.5),'siyah',x,13,z).ek(halka(11,1.6),'koyu',x,14.5,z,Pi/2);S0('silindir',[50,14],x,7,z,'acikmavi');for(const s of [1,-1]){Y.ek(plak(4),'siyah',x+s*13,20,z-52,Pi/2,Pi/2,Pi/2);S0('kutu',[6,39,14],x+s*13,19.5,z-58,'siyah')}
   const n=cisim('kapak',x,40,z-51,{ad:.6});n.d.ek(kubbe(51,18),'acikmavi',0,0,51).ek(disk(47,8,51),'acikmavi',0,-8,51).ek(yatik(7,22),'siyah',0,0,-2,0,Pi/2).ek(cok([[-16,0],[16,0],[15,30],[4,62],[-4,62],[-15,30]].map(p=>[p[0],-p[1]]).reverse().map(p=>[p[0],-p[1]]),5),'acikmavi',0,-2,96);
   C(n,'silindir',[47,12],'acikmavi',0,6,51,{y:.35});C(n,'kutu',[30,5,60],'acikmavi',0,.5,128,{y:.35});const j=R.JointData.revolute({x:0,y:0,z:0},{x:0,y:0,z:0},{x:1,y:0,z:0});const jj=W.createImpulseJoint(j,W.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(x/10,4,(z-51)/10)),n.b,true);jj.setContactsEnabled?.(false);jj.setLimits?.(-1.95,0);
   const p=cisim('inci',x,24.2,z,{ad:2});p.d.ek(bir('inci',()=>new T.SphereGeometry(9,24,16)),0xfafcff);C(p,'kure',[9],0xfafcff,0,0,0);p.manyetik=true;p.r=9;
   for(let k=0;k<6;k++)S0('kutu',[4,3,4],x+Math.cos(k*Pi/3)*9.5,15.5,z+Math.sin(k*Pi/3)*9.5,'koyu')}
  /* türbinler */
  [203.2,406.4].forEach((x,i)=>{const z=304.8;Y.ek(kutu(9,5,KARO-26),'gri',x,0,z);for(let k=-10;k<=10;k++)Y.ek(disk(2,.4),'koyu',x,5,z+k*D);for(const s of [1,-1])Y.ek(plak(6),'kirmizi',x-12,0,z+s*72,0,Pi/2);Y.ek(plak(2),'beyaz',x-12,0,z,0,Pi/2);S0('kutu',[9,5,KARO-26],x,2.5,z,'gri');for(const s of [1,-1])S0('kutu',[12.3,6.1,76],x-12,3.05,z+s*72,'kirmizi');S0('kutu',[12.3,6.1,25],x-12,3.05,z,'beyaz');
    const n=cisim('turbin'+(i+1),x,5.5,z-50.8,{ld:12,t:[false,false,true],r:[false,false,false]});n.orta=z;n.sinir=112;n.d.ek(kutu(16,16,24),'gri',0,0,0).ek(yatik(2.5,26),'koyu',0,9,0).ek(bir('cember',()=>new T.CylinderGeometry(25.4,25.4,11,40,1,true).rotateZ(Pi/2)),'acikgri',0,42,0).ek(bir('cember2',()=>new T.CylinderGeometry(22.6,22.6,11,40,1,true).rotateZ(Pi/2)),'acikgri',0,42,0);for(const s of [1,-1])n.d.ek(bir('yuz',()=>new T.RingGeometry(22.6,25.4,40)),'acikgri',s*5.5,42,0,0,s*Pi/2);
    n.pervane=new T.Group();n.pervane.position.set(0,42,0);n.g.add(n.pervane);const p=new Demet();p.ek(yatik(4,9),'gri',0,0,0,0,Pi/2);for(let k=0;k<6;k++)p.ek(bir('kanat',()=>new T.BoxGeometry(1.4,18,9).rotateY(.5).translate(0,12.5,0)),'acikmavi',0,0,0,k*Pi/3);p.bas(n.pervane,mal);C(n,'kutu',[16,16,24],'gri',0,8,0,{y:.4});C(n,'kutu',[11,50,42],'acikmavi',0,42,0,{y:.4})});
  mal('acikgri').side=T.DoubleSide;
  /* boru hattı: ortadaki bölüm yerinden kaymış */
  {const [x,z]=BORU;Y.ek(plak(12,16,6),'beyaz',x+21,0,z);S0('kutu',[152,6,203],x+21,3,z,'beyaz');S0('kutu',[101,3,25],x+75,7.5,z+8,'sari');S0('kutu',[76,3,25],x-42,7.5,z+40,'sari');Y.ek(plak(8,2,3),'sari',x+75,6,z+8);Y.ek(plak(6,2,3),'sari',x-42,6,z+40);
   const bilezik=(d,a,z0,o)=>{d.ek(yatik(18,6),a,0,28,z0,0,0,0,o);for(const s of [1,-1])d.ek(plak(2,1,6),a,s*20,28,z0+3,Pi/2,0,0,o).ek(plak(1,2,6),a,0,28+20,z0+3,Pi/2,0,0,o)};
   for(const s of [1,-1]){const o=yer(x,0,z+s*104);Y.ek(yatik(14,84),'lacivert',0,28,0,0,0,0,o);bilezik(Y,'mavi',-s*40,o);bilezik(Y,'mavi',s*34,o);for(const q of [1,-1]){Y.ek(plak(4,2),'siyah',q*34,20,-s*18,0,0,-q*.55,o).ek(kutu(8,10,20),'siyah',q*48,5,-s*18,0,0,0,o);S0('kutu',[40,18,26],x+q*32,12,z+s*104-s*18,'siyah')}S0('kutu',[34,46,88],x,23,z+s*104,'lacivert')}
   const n=cisim('boru',x+BORU_KAY,6.6,z,{ld:12,t:[true,false,false],r:[false,false,false]});n.tam=x/10;n.d.ek(yatik(14,112),'lacivert',0,22,0);const o=yer(0,-6,0);for(const s of [1,-1])bilezik(n.d,'siyah',s*50,o);bilezik(n.d,'mavi',42,o);bilezik(n.d,'mavi',-42,o);for(let k=-1;k<2;k++)for(const s of [1,-1])n.d.ek(kutu(3,7,14),'canliyesil',s*12.4,20,k*22,0,0,s*.2);n.d.ek(kutu(30,10,14),'siyah',0,0,0);C(n,'kutu',[34,44,112],'lacivert',0,22,0,{y:.4});
   DIR(x+91,z+100,48);const b=yer(x+88,64,z+104,2.2);for(const s of [1,-1])Y.ek(plak(4,3),'ten',0,0,s*8-3,Pi/2,0,0,b);Y.ek(yatik(4,24),'koyu',-6,-3,0,0,0,0,b).ek(plak(2,1),'acikmavi',28,8,0,0,0,Pi/2,b).ek(kutu(6,14,6),'turuncu',22,14,0,0,0,0,b).ek(bir('hortum',()=>new T.TorusGeometry(21,3.6,8,20,Pi)),'siyah',0,24,0,0,0,0,b);S0('kutu',[52,40,24],x+88,66,z+104,'ten',{a:2.2})}
  Y.bas(kok,mal);for(const k in nesne)nesne[k].d.bas(nesne[k].g,mal);

  const S={kok,nesne,renkler,sabit,
    adimSonu(){for(const k of ['turbin1','turbin2']){const n=nesne[k],p=n.b.translation(),z=T.MathUtils.clamp(p.z,(n.orta-n.sinir)/10,(n.orta+n.sinir)/10);if(z!==p.z){n.b.setTranslation({x:p.x,y:p.y,z},true);n.b.setLinvel({x:0,y:0,z:0},true)}}
      const b=nesne.boru,p=b.b.translation(),x=T.MathUtils.clamp(p.x,b.tam+BORU_KAY/10,b.tam);if(x!==p.x){b.b.setTranslation({x,y:p.y,z:p.z},true);b.b.setLinvel({x:0,y:0,z:0},true)}},
    ciz(dt){for(const k in nesne){const n=nesne[k],p=n.b.translation(),q=n.b.rotation();n.g.position.set(p.x*10,p.y*10,p.z*10);n.g.quaternion.set(q.x,q.y,q.z,q.w)}for(const k of ['turbin1','turbin2'])if(S.hizali(k))nesne[k].pervane.rotation.x+=dt*5},
    hizali:k=>Math.abs(nesne[k].b.translation().z*10-nesne[k].orta)<14,
    kapakAci(){const q=nesne.kapak.b.rotation();return-2*Math.atan2(q.x,q.w)*57.2958},
    yerAl(k){const p=nesne[k].b.translation();return[p.x*10,p.y*10,p.z*10]},
    dik(k){const q=nesne[k].b.rotation();return 1-2*(q.x*q.x+q.z*q.z)},
    sifirla(){for(const k in nesne){const n=nesne[k];n.tut=null;n.b.setBodyType(R.RigidBodyType.Dynamic,true);n.b.setTranslation({x:n.ilk[0],y:n.ilk[1],z:n.ilk[2]},true);n.b.setRotation({x:0,y:0,z:0,w:1},true);n.b.setLinvel({x:0,y:0,z:0},true);n.b.setAngvel({x:0,y:0,z:0},true)}},
    puan(rob){const y=k=>S.yerAl(k),karede=k=>{const p=y(k);return p[1]<25&&Math.abs(p[0]-HEDEF[k][0])<58&&Math.abs(p[2]-HEDEF[k][1])<58},t=y('turuncu'),tepe=t[1]>YTEPE-12&&Math.hypot(t[0]-YANARDAG[0],t[2]-YANARDAG[1])<50,i=y('inci'),ayri=Math.hypot(i[0]-ISTIRIDYE[0],i[2]-ISTIRIDYE[1])>56,ys=(a,b)=>Math.abs(a)<KARO/2&&Math.abs(b)<KARO/2;
      return[['Mor sensör balık yuvasında',1,karede('mor')],['Mavi sensör boru hattı karesinde',1,karede('mavi')],['Boru hattı hizalı',1,Math.abs(nesne.boru.b.translation().x-nesne.boru.tam)<.4],['Turuncu sensör yanardağ karesinde',1,karede('turuncu')||tepe],['Turuncu sensör yanardağın tepesinde',2,tepe],['1. türbin hizalı',1,S.hizali('turbin1')],['2. türbin hizalı',1,S.hizali('turbin2')],['İstiridye açık',1,S.kapakAci()>35],['İnci istiridyeden çıktı',1,ayri],['İnci yeşil karoda',1,ayri&&i[1]<45&&ys(i[0],i[2])],['Robot maç sonunda yeşil karoda',1,ys(rob[0],rob[1]),true]]}};
  return S}
