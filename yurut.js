// Blok programını çalıştırır: Blockly'nin kaydettiği ağacı okur, her fizik adımında bir kez ilerler.
// r: {mesafe() mm, aci() derece, hizS() %, motor(p) derece, motorHiz(p) %, motorAkim(p) %, surusAkim() %, carpti(), ivme(e) g, mik(d), led(), ledRenk(r,p), goz(), gozAyar(o), yaz(...)}
const say=v=>v===true?1:v===false?0:Number.isFinite(+v)?+v:0,sinir=(v,a,b)=>Math.max(a,Math.min(b,v)),der=Math.PI/180;
export function calistir(kayit,r,ADIM,izle=()=>{}){
  const c={l:0,r:0,kol:{2:0,3:0},tork:{2:1,3:1}},h={s:.5,d:.5,dur:'brake',sure:Infinity,yon0:0,don0:0},M={},V=new Map(),ust=kayit?.blocks?.blocks||[],tanim=new Map();
  const mot=p=>M[p]??={v:.5,dur:'brake',sure:Infinity,sifir:r.motor(p)??0,is:null};for(const p of [2,3])mot(p);
  for(const v of kayit?.variables||[])V.set(v.id,v.type==='Boolean'?false:0);for(const b of ust)if(b.type==='procedures_defnoreturn')tanim.set(b.fields?.NAME,b);
  let saat=0,saat0=0,suruc=null,bitti=false,yaz={d:'0.1',renk:'black'};const kos=[];
  /* değerler */
  const gir=(b,n)=>{const i=b.inputs?.[n];return deger(i?.block||i?.shadow)},al=(b,n)=>b.fields?.[n],deg=(b,n)=>{const f=b.fields?.[n];return typeof f==='object'?f?.id:f};
  const metin=v=>typeof v==='number'?(yaz.d==='all'?String(v):String(+v.toFixed({'1':0,'0.1':1,'0.01':2,'0.001':3}[yaz.d]))):String(v);
  const krs=(a,o,b)=>{const s=typeof a==='string'&&!Number.isFinite(parseFloat(a))||typeof b==='string'&&!Number.isFinite(parseFloat(b));if(s){a=String(a).toLowerCase();b=String(b).toLowerCase()}else{a=say(a);b=say(b)}return o==='=='?a===b:o==='<'?a<b:o==='<='?a<=b:o==='>'?a>b:a>=b};
  const mod360=x=>((x%360)+360)%360,yon=()=>r.aci()+h.yon0,don=()=>r.aci()+h.don0,konum=p=>(r.motor(p)??0)-mot(p).sifir;
  function deger(b){if(!b)return 0;const s=n=>say(gir(b,n)),k=n=>!!gir(b,n),t=n=>{const v=gir(b,n);return typeof v==='number'?String(v):String(v)};switch(b.type){
    case'num':return+b.fields?.NUM||0;case'txt':return b.fields?.TEXT??'';case'truth':return al(b,'D')!=='false';
    case'drive_is_done':return!suruc;case'drive_is_moving':return Math.abs(r.hizS())>2||!!suruc;case'drive_heading':return mod360(yon());case'drive_rotation':return don();case'drive_velocity':return r.hizS();case'drive_current':return r.surusAkim();
    case'motor_is_done':return!mot(al(b,'M')).is;case'motor_is_spinning':return Math.abs(r.motorHiz(al(b,'M')))>2;case'motor_position':return konum(al(b,'M'))/(al(b,'B')==='turns'?360:1);case'motor_velocity':return r.motorHiz(al(b,'M'));case'motor_current':return r.motorAkim(al(b,'M'));
    case'crash':return r.carpti();case'acceleration':return r.ivme(al(b,'E'));case'bumper':return r.led();
    case'eye_found':return r.goz().var;case'eye_detects':return r.goz().renk===al(b,'R');case'eye_brightness':return r.goz().parlak;case'eye_hue':return r.goz().ton;
    case'timer':return saat-saat0;
    case'math':{const a=s('A'),q=s('B');switch(al(b,'O')){case'-':return a-q;case'*':return a*q;case'/':return q?a/q:0;default:return a+q}}
    case'compare':return krs(gir(b,'A'),al(b,'O')||'==',gir(b,'B'));case'range':return krs(s('A'),al(b,'O')||'<',s('B'))&&krs(s('B'),al(b,'Q')||'<',s('C'));
    case'and_or':return al(b,'O')==='or'?k('A')||k('B'):k('A')&&k('B');case'not':return!k('A');
    case'random':{let a=s('A'),q=s('B');if(a>q)[a,q]=[q,a];return Number.isInteger(a)&&Number.isInteger(q)?a+Math.floor(Math.random()*(q-a+1)):a+Math.random()*(q-a)}
    case'round':{const n=10**sinir(Math.round(s('B')),0,10);return Math.round(s('A')*n)/n}case'remainder':{const q=s('B');return q?((s('A')%q)+q)%q:0}
    case'func':{const a=s('A'),f={abs:Math.abs,floor:Math.floor,ceiling:Math.ceil,sqrt:x=>Math.sqrt(Math.max(0,x)),sin:x=>Math.sin(x*der),cos:x=>Math.cos(x*der),tan:x=>Math.tan(x*der),asin:x=>Math.asin(x)/der,acos:x=>Math.acos(x)/der,atan:x=>Math.atan(x)/der,ln:Math.log,log:Math.log10,'e ^':Math.exp,'10 ^':x=>10**x,negate:x=>-x}[al(b,'O')||'abs'];const v=f(a);return Number.isFinite(v)?v:0}
    case'join':return t('A')+t('B');case'letter':return[...t('B')][s('A')-1]??'';case'length':return[...t('A')].length;case'contains':return t('A').toLowerCase().includes(t('B').toLowerCase());case'convert':{const v=gir(b,'A');return al(b,'T')==='number'?say(v):String(v)}
    case'var':case'bool':return V.get(deg(b,'V'))??0;case'variables_get':return V.get(deg(b,'VAR'))??0}return 0}
  /* sürüş ve motor işleri: yeni komut eskisinin yerini alır */
  const ilerlemedi=()=>{let son=null,t=0;return x=>{if(son===null||Math.abs(x-son)>.6){son=x;t=0}else t+=ADIM;return t>1.5}};
  const gazKes=()=>{c.hedefL=c.hedefR=0;if(h.dur!=='coast')c.l=c.r=0},gaz=(l,q)=>{c.l=c.hedefL=l;c.r=c.hedefR=q};
  function*mesafeli(y,mm){const a=r.mesafe(),d=ilerlemedi(),v=h.s;if(mm<0){y=-y;mm=-mm}for(;;){const k=mm-Math.abs(r.mesafe()-a);if(k<=.8)return;const u=y*v*(v?sinir(k/50/v,.1/Math.max(v,.1),1):0);gaz(u,u);if(d(r.mesafe()))return;yield}}
  function*acili(hedef){const d=ilerlemedi(),v0=h.d*.6;let iyi=0;while(iyi<8){const e=hedef-r.aci();if(Math.abs(e)<.8){iyi++;gaz(0,0)}else{iyi=0;const v=Math.max(v0*sinir(Math.abs(e)/45,.12,1),Math.min(v0,Math.abs(e)>4?.1:.07))*Math.sign(e);gaz(v,-v);if(d(r.aci()))return}yield}}
  function*bitene(y,k){const v=y*h.s;gaz(v,v);for(let i=0;i<10;i++)yield;while(!(k==='crash'?r.carpti():r.goz().var))yield}
  function*surekli(l,q){gaz(l,q);for(;;)yield}
  const surBasla=(g,sureli=true)=>suruc={g,t:0,sure:sureli?h.sure:Infinity,w:sureli};
  function*motorlu(p,hedef){const m=mot(p),d=ilerlemedi(),v=m.v;if(r.motor(p)===null)return;for(;;){const e=hedef-r.motor(p);if(Math.abs(e)<=1)return;c.kol[p]=Math.sign(e)*v*sinir(Math.abs(e)/40,.15,1);if(d(r.motor(p)))return;yield}}
  function*motorSur(p,y){for(;;){c.kol[p]=y*mot(p).v0;yield}}
  const motBasla=(p,g,sureli=true)=>mot(p).is={g,t:0,sure:sureli?mot(p).sure:Infinity,w:sureli};
  function isler(){if(suruc){suruc.t+=ADIM;if(suruc.t>suruc.sure||suruc.g.next().done){suruc=null;gazKes()}}if(!suruc&&(c.l||c.r)){for(const k of 'lr'){c[k]*=.965;if(Math.abs(c[k])<.03)c[k]=0}}
    for(const p of [2,3]){const m=mot(p);if(m.is){m.is.t+=ADIM;if(m.is.t>m.is.sure||m.is.g.next().done){m.is=null;if(m.dur!=='coast')c.kol[p]=0}}else if(c.kol[p]){c.kol[p]*=.95;if(Math.abs(c.kol[p])<.03)c.kol[p]=0}}}
  function*bek(b,is,hala){if(al(b,'W')===true||al(b,'W')==='true')return;while(hala()===is)yield}
  /* komutlar; dönüş: undefined, 'kir' (döngüden çık), 'son' */
  function*komut(b){const s=n=>say(gir(b,n)),yy=al(b,'Y')==='rev'||al(b,'Y')==='left'||al(b,'Y')==='down'?-1:1,p=al(b,'M'),yuz=n=>sinir(s(n),0,100)/100,S=()=>suruc;let x;switch(b.type){
    case'drive':surBasla(surekli(yy*h.s,yy*h.s),false);break;case'drive_for':x=surBasla(mesafeli(yy,s('N')*(al(b,'B')==='in'?25.4:1)));yield*bek(b,x,S);break;case'drive_until':x=surBasla(bitene(yy,al(b,'K')));yield*bek(b,x,S);break;
    case'turn':{const v=yy*h.d*.6;surBasla(surekli(v,-v),false);break}case'turn_for':x=surBasla(acili(r.aci()+yy*s('N')));yield*bek(b,x,S);break;
    case'turn_to_heading':{let f=mod360(s('N')-yon());if(f>180)f-=360;x=surBasla(acili(r.aci()+f));yield*bek(b,x,S);break}case'turn_to_rotation':x=surBasla(acili(s('N')-h.don0));yield*bek(b,x,S);break;
    case'stop_driving':suruc=null;gazKes();break;case'set_drive_velocity':h.s=yuz('N');break;case'set_turn_velocity':h.d=yuz('N');break;case'set_drive_stopping':h.dur=al(b,'F');break;case'set_drive_timeout':h.sure=Math.max(0,s('N'));break;case'set_drive_heading':h.yon0=s('N')-r.aci();break;case'set_drive_rotation':h.don0=s('N')-r.aci();break;
    case'spin':mot(p).v0=mot(p).v;motBasla(p,motorSur(p,yy),false);break;
    case'spin_for':case'spin_to':{const n=s('N')*(al(b,'B')==='turns'?360:1);x=motBasla(p,motorlu(p,b.type==='spin_for'?(r.motor(p)??0)+yy*n:n+mot(p).sifir));yield*bek(b,x,()=>mot(p).is);break}
    case'stop_motor':mot(p).is=null;if(mot(p).dur!=='coast')c.kol[p]=0;break;case'set_motor_position':mot(p).sifir=(r.motor(p)??0)-s('N')*(al(b,'B')==='turns'?360:1);break;case'set_motor_velocity':mot(p).v=yuz('N');break;case'set_motor_stopping':mot(p).dur=al(b,'F');break;case'set_motor_torque':c.tork[p]=yuz('N');break;case'set_motor_timeout':mot(p).sure=Math.max(0,s('N'));break;
    case'energize':r.mik(al(b,'D')!=='drop');break;case'set_bumper':r.ledRenk({renk:al(b,'R')});break;case'set_bumper_brightness':r.ledRenk({parlak:yuz('N')});break;
    case'eye_light':r.gozAyar({isik:al(b,'D')!=='off'});break;case'eye_range':r.gozAyar({menzil:al(b,'D')});break;case'eye_power':r.gozAyar({guc:yuz('N')});break;
    case'print':r.yaz('yaz',metin(gir(b,'T')),yaz.renk);if(al(b,'W')===true)r.yaz('satir');break;case'precision':yaz.d=al(b,'D');break;case'clear_rows':r.yaz('sil');break;case'next_row':r.yaz('satir');break;case'print_color':yaz.renk=al(b,'R');break;
    case'wait':{const n=s('N');for(let t=0;t<n-1e-9;t+=ADIM)yield;break}case'wait_until':while(!gir(b,'K'))yield;break;
    case'repeat':{const n=Math.round(s('N'));for(let i=0;i<n;i++){x=yield*ic(b,'D');if(x==='kir')break;if(x)return x;yield}break}
    case'forever':for(;;){x=yield*ic(b,'D');if(x==='kir')break;if(x)return x;yield}break;
    case'repeat_until':case'while':while(!!gir(b,'K')===(b.type==='while')){x=yield*ic(b,'D');if(x==='kir')break;if(x)return x;yield}break;
    case'if':if(gir(b,'K'))return yield*ic(b,'D');break;case'if_else':return yield*ic(b,gir(b,'K')?'D':'E');
    case'if_elseif':{const n=b.extraState?.n??1;for(let i=0;i<=n;i++)if(gir(b,'K'+i))return yield*ic(b,'D'+i);return yield*ic(b,'E')}
    case'break':return'kir';case'stop_project':return'son';case'reset_timer':saat0=saat;for(const q of kos)q.t0=false;for(const q of saatler)q.oldu=false;break;
    case'broadcast':haber(deg(b,'E'));break;case'broadcast_wait':{const l=haber(deg(b,'E'));while(l.some(q=>kos.includes(q)))yield;break}
    case'set_var':V.set(deg(b,'V'),gir(b,'N'));break;case'change_var':V.set(deg(b,'V'),say(V.get(deg(b,'V')))+s('N'));break;case'set_bool':V.set(deg(b,'V'),!!gir(b,'K'));break;
    case'procedures_callnoreturn':{const t=tanim.get(b.extraState?.name);if(!t||derin>60)break;const a=t.extraState?.params||[],es=a.map(q=>V.get(q.id)),yn=a.map((_,i)=>gir(b,'ARG'+i));a.forEach((q,i)=>V.set(q.id,yn[i]));derin++;x=yield*ic(t,'STACK');derin--;a.forEach((q,i)=>V.set(q.id,es[i]));if(x==='son')return x}}}
  let derin=0;function ic(b,n){return liste(b.inputs?.[n]?.block)}
  function*liste(b){for(;b;b=b.next?.block){if(b.disabledReasons?.length||b.enabled===false)continue;aktif.id=b.id;const x=yield*komut(b);if(x)return x}}
  let aktif={};const basla=b=>{for(const q of kos.filter(q=>q.b===b))kos.splice(kos.indexOf(q),1);const q={b,id:null,g:liste(b.next?.block)};kos.push(q);return q};
  const haber=e=>ust.filter(b=>b.type==='when_receive'&&deg(b,'E')===e).map(basla),saatler=ust.filter(b=>b.type==='when_timer').map(b=>({b,oldu:false})),basan=ust.filter(b=>b.type==='when_bumper');let ledE=r.led();
  for(const b of ust)if(b.type==='when_started')basla(b);
  return{cikti:c,degisken:V,get bos(){return!ust.some(b=>/^when_/.test(b.type)&&b.next)},adim(){if(bitti)return false;saat+=ADIM;
    for(const q of saatler)if(!q.oldu&&saat-saat0>say(gir(q.b,'N'))){q.oldu=true;basla(q.b)}const l=r.led();if(l!==ledE){ledE=l;for(const b of basan)if((al(b,'D')==='released')!==l)basla(b)}
    for(const q of [...kos]){if(!kos.includes(q))continue;aktif=q;const n=q.g.next();if(n.done){kos.splice(kos.indexOf(q),1);if(n.value==='son'){bitti=true;gaz(0,0);c.kol={2:0,3:0};izle([]);return false}}}
    isler();izle(kos.map(q=>q.id));
    if(!kos.length&&!suruc&&!mot(2).is&&!mot(3).is&&!c.l&&!c.r&&!c.kol[2]&&!c.kol[3]&&!saatler.some(q=>!q.oldu&&q.b.next)&&!basan.some(b=>b.next)){bitti=true;izle([]);return false}return true}}}
