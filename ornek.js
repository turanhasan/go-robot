// Örnek robot: VEX GO Competition Base 2.0 + Competition Advanced 2.0. Resmî yapım adımlarına göre delik delik kuruldu.
// Ön −Z, üst +Y, birim mm. Teker mili z=0, y=H. s>0 robotun sağı.
import * as T from 'three';
const EK={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]},v=s=>{if(s.isVector3)return s.clone();const a=EK[s.at(-1)];return new T.Vector3(...a).multiplyScalar(s[0]==='-'?-1:1)};
export function ornek(){const L=[],H=25.4;
  const koy=(id,x,y,z,ex,ez,kablo)=>{const c=v(ez),a=v(ex),b=c.clone().cross(a),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(a,b,c));L.push([id,x,y,z,...q.toArray().map(t=>+t.toFixed(6)),...(kablo?[kablo]:[])])};
  const pim=(x,y,z,e)=>koy('228-3445-2260',x,y,z,e==='X'?'Z':e==='Y'?'X':'X',e);
  const MOT='269-6690-000',ARA1='228-3349-2268',ARA2='228-5587-2269',ARA4='228-3446-2271',BIL='228-2500-143',D8='228-3445-2180',MIL='228-2500-124',KMIL='228-3445-2234',PEMBE='228-5591-2258';
  const k=c=>(c-2.5)*12.7,r=n=>H+(3.5-n)*12.7;           // yan plakanın sütunu (1 ön, 8 arka) ve satırı (1 üst, 4 alt)
  const kr=n=>r(1)-12.7*(n-1)+114.3,ON=k(6),AR=k(7);     // kulenin satırı (1 üst, 12 alt) ve ön, arka sütunu
  for(const s of [1,-1]){const X=s>0?'X':'-X',I=s>0?'-X':'X';
    // --- TABAN ---
    koy('228-3616-043',s*53.975,H+12.7,k(4.5),'Z','X');
    koy(MOT,s*19.05,H,0,'-Y',s>0?'Z':'-Z',s>0?'1':'4');for(const z of [6.35,-6.35]){pim(s*50.8,r(2),z,'X');pim(s*50.8,r(4),z,'X');pim(0,r(2),z,'X')}
    koy(KMIL,s*47.625,H,0,'Z',I);koy('228-6911-1383',s*60.325,H,0,'Z',X);koy(BIL,s*66.675,H,0,'Z','Y');
    koy('228-3449-2295',s*50.8,r(s>0?2:3),k(1),s>0?'Y':'-Y',X);pim(s*31.75,r(2),k(.5),'Z');pim(s*44.45,r(3),k(.5),'Z');
    koy('228-3449-2295',s*50.8,r(2),k(s>0?5:4),s>0?'Z':'-Z',X);for(const c of [4,5])koy('228-5579-2261',s*31.75,50.8,k(c),'X','-Y');
    koy('228-5579-145',s*47.625,r(4),k(5),'Y','-X');pim(s*50.8,r(3),k(5),'X');pim(s*50.8,r(4),k(7),'X');koy(ARA1,s*50.8,r(3),k(8),'Z',X);pim(s*44.45,r(4),k(6),'X');koy('228-5579-018',s*41.275,H,k(7),'Z','X');
    koy('228-5587-2296',s*57.15,r(s>0?2.5:3.5),k(9.5),s>0?'Y':'-Y','Z');pim(s*57.15,r(2.5),k(7.5),'X');pim(s*57.15,r(3.5),k(7.5),'X');
    for(const n of [2.5,3.5])pim(s*31.75,r(n),95.25,'Z');
    // --- KULE ---
    koy('228-5579-2308',s*44.45,63.5,k(s>0?4:5),s>0?'-Z':'Z','Y');
    koy('228-3201-026',s*47.625,kr(6.5),50.8,'Y','X');koy('228-3616-023',s*28.575,kr(4.5),50.8,'Y','X');koy('228-3449-019',s*22.225,kr(2.5),50.8,'Y','X');
    pim(s*25.4,kr(1),ON,'X');pim(s*25.4,kr(4),AR,'X');for(const [n,z] of [[1,AR],[8,ON],[8,AR]])koy(ARA2,s*44.45,kr(n),z,'Z',X);
    koy('228-3449-003',s*53.975,kr(9),k(5.5),'Z','X');for(const c of [4,5,6,7])if(c>5)pim(s*50.8,kr(9),k(c),'X');else koy('228-3445-2288',s*50.8,kr(9),k(c),s>0?'-Z':'Z',X);
    koy(PEMBE,s*50.8,r(1.5),50.8,'Z',I)}
  koy('228-5573-035',0,r(3),-28.575,'X','Z');koy('228-3943-025',0,H+6.35,92.075,'X','Z');
  koy(MIL,0,H,k(7.5),'Z','X');koy('228-5587-1384',-6.35,H,k(7.5),'Z','X');koy('228-3446-165',-12.7,H,k(7.5),'Z','X');for(const e of [6.35,-6.35])pim(-9.525,H+e,k(7.5)+e,'X');koy(BIL,-19.05,H,k(7.5),'Z','Y');koy(BIL,0,H,k(7.5),'Z','Y');
  koy('269-6685-000',0,63.5,k(5.5),'-X','-Z');koy('269-6686-000',0,H+19.05,95.25,'Y','X','B');
  // --- KOL MOTORU VE DİŞLİLER (sağ kule) ---
  koy(MOT,-6.35,kr(7),AR,'-Y','Z','2');pim(25.4,kr(6),AR,'X');pim(25.4,kr(5),AR,'X');pim(-25.4,kr(5.5),50.8,'X');
  koy(KMIL,22.225,kr(7),AR,'Z','-X');koy(D8,34.925,kr(7),AR,'Z','X');
  const donuk=a=>new T.Vector3(0,Math.sin(a),Math.cos(a));
  for(const n of [6,7]){koy(PEMBE,31.75,kr(n),ON,'Z','X');koy(D8,34.925,kr(n),ON,n===7?donuk(Math.PI/8):'Z','X');pim(44.45,kr(n),ON,'X')}
  // --- KOLLAR: alt kol 24 dişliyle döner, üst kol boşta, uç hep dik kalır ---
  const PY=kr(4),A=44.1*Math.PI/180/* kol ön plakanın üst kenarına yaslanmış */,u=new T.Vector3(0,-Math.sin(A),-Math.cos(A)),nk=(n,d=0)=>[PY+d+u.y*12.7*n,ON+u.z*12.7*n];
  koy(MIL,0,PY,ON,u,'X');koy('228-5587-2182',34.925,PY,ON,u,'X');koy(BIL,41.275,PY,ON,u,u.clone().cross(new T.Vector3(1,0,0)));koy(BIL,-34.925,PY,ON,u,u.clone().cross(new T.Vector3(1,0,0)));
  const [fy,fz]=nk(11),yo=fy-6.35,cz=n=>fz+6.35-(8-n)*12.7;
  for(const s of [1,-1]){const X=s>0?'X':'-X';
    koy('228-5587-1548',s*9.525,PY,ON,u,'X');koy('228-3201-011',s*15.875,...nk(5.5),u,'X');for(const n of [1,3])koy('228-3445-2260',s*12.7,...nk(n),u,'X');koy(ARA1,s*25.4,fy,fz,'Z',X);
    koy('228-5573-013',s*15.875,...nk(4.5,25.4),u,'X');koy('228-5579-2261',s*19.05,PY+25.4,ON,'Z',X);koy(ARA1,s*25.4,fy+25.4,fz,'Z',X);
    koy('228-3446-277',s*31.75,yo,fz+s*6.35,s>0?'Z':'-Z','Y');koy('228-3616-007',s*31.75,yo-3.175,cz(4.5),'Z','Y');koy(ARA1,s*31.75,yo+6.35,cz(1),'X','Y');for(const n of [5,6])pim(s*31.75,yo-6.35,cz(n),'Y')}
  for(const n of [.5,2.5])koy(ARA2,6.35,...nk(n),u,'X');koy(ARA4,12.7,...nk(7),u,'X');for(const n of [-2,4,10])koy(ARA4,12.7,...nk(n,25.4),u,'X');
  koy('269-6695-000',25.4,yo-6.35,cz(5.5),'Z','X','G');koy('228-3445-1140',-25.4,yo-9.525,cz(5.5),'X','Y');
  return L}
