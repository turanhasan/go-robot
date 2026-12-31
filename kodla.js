// Otonom kodlama paneli: VEXcode GO ile aynı bloklar (Blockly üzerinde), örnekler, konsol
import {BLOK,GRUP,golge,tanimla} from './bloklar.js';
export {calistir} from './yurut.js';
// b('drive_for',{Y:'fwd'},{N:100}) bir blok; zincir(...) altına dizer; prog(...) "when started" ile başlatır
const deg=v=>v?.type?{block:v}:Array.isArray(v)?{block:zincir(...v)}:{shadow:typeof v==='number'?{type:'num',fields:{NUM:v}}:{type:'txt',fields:{TEXT:v}}};
export const b=(type,fields={},inputs={})=>({type,fields,inputs:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,deg(v)]))});
export const zincir=(...l)=>l.reduceRight((alt,x)=>alt?{...x,next:{block:alt}}:x,null);
export const prog=(...l)=>({blocks:{languageVersion:0,blocks:[{...zincir(b('when_started'),...l),x:24,y:24}]}});
const ileri=(mm,Y='fwd')=>b('drive_for',{Y,B:'mm'},{N:mm}),don=(a,Y='right')=>b('turn_for',{Y},{N:a}),hiz=v=>b('set_drive_velocity',{},{N:v});
export const ORNEK={
  'Git, dön, geri gel':()=>prog(b('repeat',{},{N:2,D:[ileri(280),don(180)]})),
  'Mor sensörü yuvaya taşı':()=>prog(hiz(60),ileri(600),hiz(25),ileri(85),b('spin_for',{M:'2',Y:'up',B:'degrees'},{N:170}),hiz(30),ileri(45,'rev'),b('set_turn_velocity',{},{N:35}),don(90,'left'),ileri(142),b('spin_for',{M:'2',Y:'down',B:'degrees'},{N:170}),ileri(100,'rev')),
  'Çarpana kadar git, geri dön':()=>prog(b('drive_until',{Y:'fwd',K:'crash'}),ileri(100,'rev'),don(180),b('drive_until',{Y:'fwd',K:'crash'}),b('print',{W:true},{T:'Bitti'})),
  'Gözün gördüğünü yazdır':()=>prog(b('drive',{Y:'fwd'}),b('repeat_until',{},{K:b('crash'),D:[b('clear_rows'),b('print',{W:true},{T:b('eye_hue')}),b('if_else',{},{K:b('eye_detects',{R:'green'}),D:[b('print',{},{T:'Yeşil'})],E:[b('print',{},{T:'Yeşil değil'})]}),b('wait',{},{N:.2})]}),b('stop_driving'))};

let yukleniyor=null;const betik=u=>new Promise((t,h)=>{const s=document.createElement('script');s.src=u;s.onload=t;s.onerror=()=>{yukleniyor=null;h(new Error(u))};document.head.append(s)});
const blockly=()=>yukleniyor??=(async()=>{const k='./lib/blockly/';await betik(k+'blockly_compressed.js');await betik(k+'blocks_compressed.js');const B=window.Blockly;await betik(k+'tr.js');B.trMsg={...B.Msg};await betik(k+'en.js');B.enMsg={...B.Msg};return B})();

const MOTORLAR=[['2','Motor2','Motor2'],['3','Motor3','Motor3']];
export function duzenleyici({el,basla,durdur}){
  const AN='goatolye_blok',AD='goatolye_blokdil';let kayit=null,ws=null,B=null,calisiyor=false,acik=false,dil='en',yanan=new Set(),yukleme=false,kapali=false,tazele=0;
  try{kayit=JSON.parse(localStorage.getItem(AN));dil=localStorage.getItem(AD)==='tr'?'tr':'en'}catch{}
  if(!Array.isArray(kayit?.blocks?.blocks))kayit=prog();
  const sakla=()=>{try{localStorage.setItem(AN,JSON.stringify(kayit))}catch{}};
  const oynat=el('button',{className:'ana',on:{click:()=>calisiyor?durdur():basla()}}),not=el('p',{className:'k-not',role:'status'}),alan=el('div',{className:'k-alan'}),grup=el('nav',{className:'k-grup','aria-label':'Blok grupları'}),konsol=el('pre',{className:'k-konsol','aria-label':'Konsol'});
  const orn=el('select',{'aria-label':'Örnek program',on:{change:()=>{const f=ORNEK[orn.value];orn.selectedIndex=0;if(f){yukle(f(),true);not.textContent='Örnek yüklendi. Önceki program için “Geri al”a basın.'}}}},new Option('Örnekler',''),...Object.keys(ORNEK).map(k=>new Option(k,k)));
  const dilD=el('button',{on:{click:()=>{dil=dil==='en'?'tr':'en';try{localStorage.setItem(AD,dil)}catch{}kur()}}});
  const kok=el('section',{className:'k-panel',hidden:true,'aria-label':'Otonom kodlama'},el('div',{className:'k-ust'},oynat,orn,el('button',{on:{click:()=>ws?.undo(false)}},'Geri al'),el('button',{on:{click:()=>ws?.undo(true)}},'Yinele'),el('button',{on:{click:()=>yukle(prog(),true)}},'Temizle'),dilD),not,el('div',{className:'k-orta'},grup,alan),el('div',{className:'k-kons'},el('strong',{},'Konsol'),konsol));
  // değişken numaraları örnekte yoksa Blockly kendisi üretir
  function yukle(k,geriAlinir){kayit=k;if(!ws){sakla();return}yukleme=true;B.Events.setGroup(true);try{B.serialization.workspaces.load(k,ws,{recordUndo:!!geriAlinir})}catch(e){console.error(e);not.textContent='Program açılamadı.'}finally{B.Events.setGroup(false);yukleme=false}varsay();al()}
  function varsay(){const m=ws.getVariableMap();for(const[a,t]of[['myVariable',''],['myBoolean','Boolean'],['my_event','Event']])if(!m.getVariablesOfType(t).length)m.createVariable(a,t)}
  function al(){if(!ws||yukleme)return;kayit=B.serialization.workspaces.save(ws);sakla()}
  function palet(){const c=[],j=dil==='tr'?1:0,V=ws.getVariableMap();for(const g of GRUP)for(const x of g[3]){
    if(x==='')c.push({kind:'sep',gap:36});else if(x[0]==='-')c.push({kind:'label',text:x.slice(1).split('|')[j],'web-class':'k-baslik'});
    else if(x[0]==='+')c.push({kind:'button',callbackKey:'yeni'+x.slice(1),text:{'':['Make a Variable','Değişken oluştur'],Boolean:['Make a Boolean','Mantıksal değişken oluştur'],Event:['Make an Event','Olay oluştur']}[x.slice(1)][j]});
    else if(x==='*'){c.push({kind:'block',type:'procedures_defnoreturn'});for(const[ad,par]of B.Procedures.allProcedures(ws)[0])c.push({kind:'block',type:'procedures_callnoreturn',extraState:{name:ad,params:par}})}
    else if(x==='var'||x==='bool')for(const v of V.getVariablesOfType(x==='bool'?'Boolean':''))c.push({kind:'block',type:x,fields:{V:{id:v.getId(),name:v.getName(),type:v.getType()}}});
    else c.push({kind:'block',type:x,inputs:golge(x)})}return{kind:'flyoutToolbox',contents:c}}
  const ucan=()=>ws.getFlyout();
  function git(ad){const f=ucan(),fw=f.getWorkspace();for(const i of f.getContents()){const e=i.getElement();if(i.getType()==='label'&&e.getButtonText?.()===ad){fw.scrollbar?.setY(e.getBoundingRectangle().top*fw.scale-8);return}}}
  function isaret(){if(!ws)return;const f=ucan(),fw=f.getWorkspace(),y=(-fw.scrollY+20)/fw.scale;let s=0,i=0;const bas=GRUP.map(g=>g[3][0].slice(1).split('|')[dil==='tr'?1:0]);for(const o of f.getContents()){const e=o.getElement();if(o.getType()!=='label')continue;const n=bas.indexOf(e.getButtonText?.());if(n>=0&&e.getBoundingRectangle().top<=y+10)s=n}for(const b of grup.children)b.setAttribute('aria-current',i++===s)}
  async function kur(){if(!B){not.textContent='Bloklar yükleniyor…';try{B=await blockly()}catch(e){console.error(e);not.textContent='Bloklar yüklenemedi. İnternet bağlantısını denetleyip paneli yeniden açın.';return}not.textContent='';if(kapali)return}
    if(ws){kayit=B.serialization.workspaces.save(ws);ws.dispose();ws=null}alan.replaceChildren();dilD.textContent=dil==='en'?'Türkçe bloklar':'English blocks';
    B.setLocale(dil==='tr'?B.trMsg:B.enMsg);B.Msg.PROCEDURES_HUE='#ff9db5';B.Msg.VARIABLES_HUE='#f2a579';B.Msg.PROCEDURES_DEFNORETURN_TITLE=dil==='tr'?'tanımla':'define';B.Msg.PROCEDURES_DEFNORETURN_PROCEDURE=dil==='tr'?'bloğum':'my block';const tema=tanimla(B,dil,()=>MOTORLAR);
    ws=B.inject(alan,{renderer:'zelos',theme:tema,toolbox:{kind:'flyoutToolbox',contents:[]},media:'./lib/blockly/media/',sounds:false,trashcan:false,zoom:{controls:true,wheel:false,startScale:.7,minScale:.4,maxScale:1.5,scaleSpeed:1.15},move:{scrollbars:true,drag:true,wheel:true}});
    for(const t of ['','Boolean','Event'])ws.registerButtonCallback('yeni'+t,()=>B.Variables.createVariableButtonHandler(ws,null,t));
    yukle(kayit);ws.clearUndo();ws.updateToolbox(palet());
    grup.replaceChildren(...GRUP.map(g=>{const ad=g[dil==='tr'?1:0],d=el('button',{on:{click:()=>git(g[3][0].slice(1).split('|')[dil==='tr'?1:0])}},el('i'),ad);d.firstChild.style.background=g[2];return d}));
    ws.addChangeListener(e=>{if(e.isUiEvent)return;al();if(/^var_/.test(e.type)||/procedures_/.test(e.type==='create'?e.json?.type:'')||e.type==='delete'&&/procedures_def/.test(e.oldJson?.type)||/procedures_def/.test(ws.getBlockById(e.blockId)?.type)){clearTimeout(tazele);tazele=setTimeout(()=>{if(!ws)return;const s=ucan().getWorkspace(),y=-s.scrollY;ws.updateToolbox(palet());s.scrollbar?.setY(y)},120)}});
    ucan().getWorkspace().addChangeListener(isaret);const fw=ucan().getWorkspace(),t0=fw.translate;fw.translate=function(...a){t0.apply(this,a);isaret()};isaret();durum()}
  function yak(l){if(!ws)return;const y=new Set(l.filter(Boolean));for(const i of yanan)if(!y.has(i))ws.getBlockById(i)?.setHighlighted(false);for(const i of y)if(!yanan.has(i))ws.getBlockById(i)?.setHighlighted(true);yanan=y}
  function durum(){oynat.textContent=calisiyor?'■ Durdur':'▶ Başlat';kok.classList.toggle('calisiyor',calisiyor)}
  const boy=new ResizeObserver(()=>{if(ws&&!kok.hidden)B.svgResize(ws)});boy.observe(alan);durum();
  // konsol: satır satır, renkli
  let sat=[[]];function yazdir(t,x,r){if(t==='sil')sat=[[]];else if(t==='satir')sat.push([]);else sat.at(-1).push([x,r]);if(sat.length>200)sat=sat.slice(-200);kirli=true}let kirli=false;
  function konsolCiz(){if(!kirli)return;kirli=false;konsol.replaceChildren(...sat.flatMap(s=>[...s.map(([x,r])=>{const e=el('span',{},x);e.style.color={red:'#c4161c',green:'#1a7f37',blue:'#1459c7'}[r]||'';return e}),'\n']));konsol.scrollTop=1e9}
  return{kok,get prog(){return kayit},set prog(p){yukle(p,true)},get ws(){return ws},goster(v){acik=v;kok.hidden=!v;if(v&&!ws)return kur();if(v)B.svgResize(ws)},get acik(){return acik},yak,yazdir,konsolCiz,
    calis(v){calisiyor=v;durum();if(!v)yak([])},not(m){not.textContent=m},kullanilan(){const s=new Set(),g=x=>{if(!x)return;if(Array.isArray(x))return x.forEach(g);if(typeof x==='object'){if(typeof x.type==='string'){s.add(x.type);if(/^(spin|spin_for|spin_to)$/.test(x.type))s.add('motor'+x.fields?.M)}Object.values(x).forEach(g)}};g(kayit.blocks.blocks);return s},
    kapat(){kapali=true;boy.disconnect();clearTimeout(tazele);ws?.dispose();ws=null}}}
