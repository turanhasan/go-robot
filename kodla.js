// Otonom kodlama: blok listesi düzenleyicisi ve çalıştırıcısı
const KOS=[['nesne','göz nesne görünce'],['kırmızı','göz kırmızı görünce'],['yeşil','göz yeşil görünce'],['mavi','göz mavi görünce'],['mor','göz mor görünce'],['turuncu','göz turuncu görünce'],['led','LED tampona basılınca'],['engel','robot engele dayanınca']];
const YON=[[1,'ileri'],[-1,'geri']],DON=[[1,'sağa'],[-1,'sola']],KOL=[[1,'yukarı'],[-1,'aşağı']],PORT=[[2,'2'],[3,'3']];
// tür: [grup, alanlar, içi var mı]; metin alanları olduğu gibi yazılır
export const BLOK={
  sur:['surus',[['y',YON,1],['mm','sayi',200,0,3000],'mm sür']],
  don:['surus',[['y',DON,1],['a','sayi',90,0,1080],'derece dön']],
  yon:['surus',[['a','sayi',0,-359,359],'derece yönüne dön']],
  git:['surus',[['y',YON,1],'sürmeye başla']],
  kadar:['surus',[['y',YON,1],'sür,',['k',KOS,'nesne'],'dur']],
  dur:['surus',['sürüşü durdur']],
  hizS:['surus',['sürüş hızı %',['v','sayi',50,5,100]]],
  hizD:['surus',['dönüş hızı %',['v','sayi',50,5,100]]],
  mot:['motor',['port',['p',PORT,2],'motoru',['y',KOL,1],['a','sayi',180,0,5000],'derece çevir']],
  motG:['motor',['port',['p',PORT,2],'motoru',['y',KOL,1],'çevirmeye başla']],
  motD:['motor',['port',['p',PORT,2],'motorunu durdur']],
  hizM:['motor',['motor hızı %',['v','sayi',50,5,100]]],
  mik:['motor',['mıknatısı',['d',[[1,'aç'],[0,'kapat']],1]]],
  bekle:['akis',[['s','sayi',1,0,60],'saniye bekle']],
  bekleK:['akis',[['k',KOS,'nesne'],'devam et']],
  tekrar:['akis',[['n','sayi',4,1,100],'kez tekrarla'],1],
  hep:['akis',['sürekli tekrarla'],1],
  olana:['akis',['tekrarla;',['k',KOS,'nesne'],'bitir'],1],
  eger:['akis',['eğer',['k',KOS.map(([a,b])=>[a,b.replace(/ünce$/,'üyorsa').replace(/ınca$/,'ıyorsa').replace('basılıyorsa','basılıysa')]),'nesne']],1]};
const ADLAR={sur:'… mm sür',don:'… derece dön',yon:'… yönüne dön',git:'Sürmeye başla',kadar:'… olana kadar sür',dur:'Sürüşü durdur',hizS:'Sürüş hızı',hizD:'Dönüş hızı',mot:'Motoru … derece çevir',motG:'Motoru çevirmeye başla',motD:'Motoru durdur',hizM:'Motor hızı',mik:'Mıknatıs',bekle:'Bekle',bekleK:'… olana kadar bekle',tekrar:'Tekrarla',hep:'Sürekli tekrarla',olana:'… olana kadar tekrarla',eger:'Eğer'};
const GRUP=[['surus','Sürüş'],['motor','Motor'],['akis','Akış']];
const yeni=(t,o={})=>{const b={t};for(const a of BLOK[t][1])if(Array.isArray(a))b[a[0]]=a[2];if(BLOK[t][2])b.ic=[];return Object.assign(b,o)};
export const ORNEK={
  'Git, dön, geri gel':()=>[yeni('tekrar',{n:2,ic:[yeni('sur',{mm:280}),yeni('don',{a:180})]})],
  'Mor sensörü yuvaya taşı':()=>[yeni('hizS',{v:60}),yeni('sur',{mm:600}),yeni('hizS',{v:25}),yeni('sur',{mm:85}),yeni('mot',{a:170}),yeni('hizS',{v:30}),yeni('sur',{y:-1,mm:45}),yeni('hizD',{v:35}),yeni('don',{y:-1,a:90}),yeni('sur',{mm:142}),yeni('mot',{y:-1,a:170}),yeni('sur',{y:-1,mm:100})],
  'Engele kadar git, geri dön':()=>[yeni('kadar',{k:'engel'}),yeni('sur',{y:-1,mm:100}),yeni('don',{a:180}),yeni('kadar',{k:'engel'})]};
// kayıttan gelen programı temizler (bilinmeyen blok ya da alan alınmaz)
export function temizle(l,d=0){if(!Array.isArray(l)||d>6)return[];return l.slice(0,200).filter(b=>b&&Object.hasOwn(BLOK,b.t)).map(b=>{const y=yeni(b.t);for(const a of BLOK[b.t][1])if(Array.isArray(a)&&b[a[0]]!==undefined){const v=b[a[0]];if(a[1]==='sayi'){if(isFinite(v))y[a[0]]=Math.min(a[4],Math.max(a[3],+v))}else if(a[1].some(q=>q[0]===v))y[a[0]]=v}if(y.ic)y.ic=temizle(b.ic,d+1);return y})}

/* ---- çalıştırıcı: her fizik adımında bir kez ilerler ----
   r: {mesafe(), aci(), motor(p), kosul(k), mik(d), engel()}  çıktı: {l,r,kol:{2,3}} */
export function calistir(prog,r,ADIM,izle){
  const c={l:0,r:0,kol:{2:0,3:0}},h={s:.5,d:.5,m:.5},sinirla=(v,a,b)=>Math.max(a,Math.min(b,v));
  const ilerlemedi=()=>{let son=null,t=0;return x=>{if(son===null||Math.abs(x-son)>.6){son=x;t=0}else t+=ADIM;return t>1.5}};
  function*donus(hedef){const dur=ilerlemedi();let iyi=0;while(iyi<8){const e=hedef-r.aci();if(Math.abs(e)<.8){iyi++;c.l=c.r=0}else{iyi=0;const v=h.d*.6*sinirla(Math.abs(e)/45,.12,1)*Math.sign(e);c.l=v;c.r=-v;if(dur(r.aci()))break}yield}c.l=c.r=0}
  function*blok(b){switch(b.t){
    case'sur':{const a=r.mesafe(),dur=ilerlemedi();for(;;){const k=b.mm-Math.abs(r.mesafe()-a);if(k<=.8)break;c.l=c.r=b.y*h.s*sinirla(k/50/h.s,.1,1);if(dur(r.mesafe()))break;yield}c.l=c.r=0;for(let i=0;i<10;i++)yield;break}
    case'don':yield*donus(r.aci()+b.y*b.a);break;
    case'yon':{const a=r.aci();let f=(b.a-a)%360;if(f>180)f-=360;if(f<-180)f+=360;yield*donus(a+f);break}
    case'git':c.l=c.r=b.y*h.s;yield;break;
    case'kadar':c.l=c.r=b.y*h.s;for(let i=0;i<20;i++)yield;while(!r.kosul(b.k))yield;c.l=c.r=0;yield;break;
    case'dur':c.l=c.r=0;yield;break;
    case'hizS':h.s=b.v/100;break;case'hizD':h.d=b.v/100;break;case'hizM':h.m=b.v/100;break;
    case'mot':{const a=r.motor(b.p),dur=ilerlemedi();if(a===null)break;for(;;){const k=b.a-Math.abs(r.motor(b.p)-a);if(k<=1)break;c.kol[b.p]=b.y*h.m*sinirla(k/40,.15,1);if(dur(r.motor(b.p)))break;yield}c.kol[b.p]=0;yield;break}
    case'motG':c.kol[b.p]=b.y*h.m;yield;break;case'motD':c.kol[b.p]=0;yield;break;
    case'mik':r.mik(!!b.d);yield;break;
    case'bekle':for(let t=0;t<b.s;t+=ADIM)yield;break;
    case'bekleK':while(!r.kosul(b.k))yield;break;
    case'tekrar':for(let i=0;i<b.n;i++){yield*liste(b.ic);yield}break;
    case'hep':for(;;){yield*liste(b.ic);yield}
    case'olana':while(!r.kosul(b.k)){yield*liste(b.ic);yield}break;
    case'eger':if(r.kosul(b.k))yield*liste(b.ic);yield;break}}
  function*liste(l){for(const b of l){izle?.(b);yield*blok(b)}}
  const g=liste(prog);return{cikti:c,adim(){return!g.next().done}}}

/* ---- düzenleyici ---- */
export function duzenleyici({el,basla,durdur,portVar}){
  const AN='goatolye_kod';let prog=[],secili=null,calisan=null,acik=false,ciziyor=new Map();
  try{prog=temizle(JSON.parse(localStorage.getItem(AN)))}catch{}
  const sakla=()=>{try{localStorage.setItem(AN,JSON.stringify(prog))}catch{}};
  const kok=el('section',{className:'k-panel',hidden:true,'aria-label':'Otonom kodlama'}),lis=el('div',{className:'k-lis'}),not=el('p',{className:'k-not',role:'status'}),
    oynat=el('button',{className:'ana',on:{click:()=>calisan?durdur():basla()}});
  const bul=(b,l=prog)=>{for(let i=0;i<l.length;i++){if(l[i]===b)return[l,i];if(l[i].ic){const r=bul(b,l[i].ic);if(r)return r}}return null},icinde=(a,b)=>a===b||!!a.ic?.some(x=>icinde(x,b));
  const degis=()=>{sakla();ciz()};
  function ekle(t){const b=yeni(t);if(secili&&bul(secili)){if(secili.ic)secili.ic.push(b);else{const[l,i]=bul(secili);l.splice(i+1,0,b);secili=b}}else prog.push(b);if(b.ic)secili=b;degis();ciziyor.get(b)?.scrollIntoView({block:'nearest'})}
  function alan(b,a){if(!Array.isArray(a))return el('span',{},a);const[ad,tip]=a;
    if(tip==='sayi'){const i=el('input',{type:'number',value:b[ad],min:a[3],max:a[4],step:'any',inputMode:'decimal','aria-label':'Değer',on:{change:()=>{const v=parseFloat(i.value);b[ad]=isFinite(v)?Math.min(a[4],Math.max(a[3],v)):a[2];i.value=b[ad];sakla()}}});return i}
    const s=el('select',{'aria-label':'Seçenek',on:{change:()=>{b[ad]=tip[s.selectedIndex][0];sakla()}}});tip.forEach(([v,m])=>s.add(new Option(m,v,false,v===b[ad])));return s}
  function tasi(b,yon){const[l,i]=bul(b),j=i+yon;if(j<0||j>=l.length)return;l.splice(i,1);l.splice(j,0,b);degis()}
  // sürükleyip bırakma (fare ve dokunma)
  function surukle(e,b){e.preventDefault();e.stopPropagation();const kut=ciziyor.get(b);kut.classList.add('tasinan');let hedef=null;const cizgi=el('div',{className:'k-cizgi'});
    const har=v=>{const r=lis.getBoundingClientRect();if(v.clientY<r.top+30)lis.scrollTop-=8;else if(v.clientY>r.bottom-30)lis.scrollTop+=8;cizgi.remove();hedef=null;const n=document.elementFromPoint(v.clientX,v.clientY),ic=n?.closest?.('.k-ic'),blk=n?.closest?.('.k-blok');if(!n||!lis.contains(n))return;
      const y=blk&&[...ciziyor].find(([,q])=>q===blk)?.[0];if(y&&icinde(b,y))return;if(ic&&blk&&blk.contains(ic)&&!y.ic.length){hedef=[y.ic,0];ic.prepend(cizgi);return}
      if(y){const q=blk.firstElementChild.getBoundingClientRect(),[l,i]=bul(y),alt=v.clientY>q.top+q.height/2;if(alt&&y.ic){hedef=[y.ic,0];blk.querySelector('.k-ic').prepend(cizgi)}else{hedef=[l,i+(alt?1:0)];alt?blk.after(cizgi):blk.before(cizgi)}}else{hedef=[prog,prog.length];lis.append(cizgi)}};
    const bit=v=>{removeEventListener('pointermove',har);removeEventListener('pointerup',bit);removeEventListener('pointercancel',bit);cizgi.remove();if(hedef&&v.type==='pointerup'){const[l,i]=bul(b);let[h,j]=hedef;l.splice(i,1);if(h===l&&j>i)j--;h.splice(j,0,b)}degis()};
    addEventListener('pointermove',har);addEventListener('pointerup',bit);addEventListener('pointercancel',bit)}
  function kutu(b){const[gr,al,ic]=BLOK[b.t],sat=el('div',{className:'k-sat'},el('button',{className:'k-tut','aria-label':'Sürükleyerek taşı',on:{pointerdown:e=>surukle(e,b)}},'⠿'),el('div',{className:'k-alan'},...al.map(a=>alan(b,a))),
      el('button',{'aria-label':'Yukarı taşı',on:{click:()=>tasi(b,-1)}},'↑'),el('button',{'aria-label':'Aşağı taşı',on:{click:()=>tasi(b,1)}},'↓'),el('button',{'aria-label':'Çoğalt',on:{click:()=>{const[l,i]=bul(b);l.splice(i+1,0,temizle([b])[0]);degis()}}},'⧉'),el('button',{'aria-label':'Sil',on:{click:()=>{const[l,i]=bul(b);l.splice(i,1);if(secili&&!bul(secili))secili=null;degis()}}},'×'));
    const d=el('div',{className:`k-blok k-${gr}${secili===b?' sec':''}`,on:{click:e=>{e.stopPropagation();if(e.target.closest('button,input,select'))return;secili=secili===b?null:b;ciz()}}},sat);ciziyor.set(b,d);
    if(ic)d.append(el('div',{className:'k-ic'},...b.ic.map(kutu),...(b.ic.length?[]:[el('small',{},'Bu bloğu seçip yukarıdan blok ekleyin')])));return d}
  function ciz(){const y=lis.scrollTop;ciziyor=new Map();lis.replaceChildren(...prog.map(kutu));if(!prog.length)lis.append(el('p',{className:'k-bos'},'Program boş. Yukarıdaki bloklara dokunarak ekleyin ya da bir örnek seçin.'));lis.scrollTop=y;durum()}
  function durum(){oynat.textContent=calisan?'Durdur':'Programı çalıştır';oynat.disabled=!calisan&&!prog.length;kok.classList.toggle('calisiyor',!!calisan);for(const[b,d]of ciziyor)d.classList.toggle('su-an',b===calisan)}
  const orn=el('select',{'aria-label':'Örnek program',on:{change:()=>{const f=ORNEK[orn.value];orn.selectedIndex=0;if(!f)return;prog=f();secili=null;not.textContent='Örnek yüklendi. Önceki program için “Geri al”a basın.';degis()}}},new Option('Örnekler',''),...Object.keys(ORNEK).map(k=>new Option(k,k)));
  let onceki=null;const yedek=()=>{onceki=JSON.stringify(prog)};orn.addEventListener('focus',yedek);
  kok.append(el('div',{className:'k-ust'},oynat,orn,el('button',{on:{click:()=>{yedek();prog=[];secili=null;degis()}}},'Temizle'),el('button',{on:{click:()=>{if(onceki){prog=temizle(JSON.parse(onceki));secili=null;degis()}}}},'Geri al')),
    ...GRUP.map(([g,ad])=>el('div',{className:'k-palet k-'+g},el('strong',{},ad),...Object.keys(BLOK).filter(t=>BLOK[t][0]===g).map(t=>el('button',{on:{click:()=>ekle(t)}},ADLAR[t])))),not,lis);
  lis.addEventListener('click',()=>{if(secili){secili=null;ciz()}});ciz();
  return{kok,get prog(){return prog},set prog(p){prog=temizle(p);degis()},goster(v){acik=v;kok.hidden=!v},get acik(){return acik},su(b){calisan=b;durum();ciziyor.get(b)?.scrollIntoView({block:'nearest'})},not(m){not.textContent=m}}}
