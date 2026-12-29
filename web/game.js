(()=>{
const KEY='banTho.v1', DUR=5*60*1000, W=320;
// Bản desktop (Tauri) dùng chung mã này; trên web thì TAURI là undefined.
const TAURI=window.__TAURI__, win=TAURI?.window.getCurrentWindow(), HEAD=30;
if(TAURI){document.documentElement.classList.add('desktop');
  SHOP.unshift({id:'bg-none',slot:'bg',name:'Nền trong suốt',gia:0,val:'none'})}
const $=s=>document.querySelector(s);
const cv=$('#cv'), ctx=cv.getContext('2d'), stage=$('#stage');
const today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const DEF={cd:0,tong:0,lay:0,mo:0,nhang:[0,0,0],queDay:'',seen:[],toad:0,tea:0,chuong:0,
  owned:['bg-night','sm-white','fl-orange'],eq:{bg:'bg-night',smoke:'sm-white',flame:'fl-orange',lantern:''},
  streak:0,day:'',sound:true,zoom:0,pin:true};
if(TAURI)DEF.eq.bg='bg-none';
let S=structuredClone(DEF);
try{const v=JSON.parse(localStorage.getItem(KEY));if(v)S={...S,...v,eq:{...S.eq,...v.eq}}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const eq=slot=>SHOP.find(i=>i.id===S.eq[slot]);

/* ---------- âm thanh: tự tổng hợp ---------- */
let ac;
const audio=()=>{if(!S.sound)return null;try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume();return ac}catch{return null}};
function tone(f,dur,{type='sine',vol=.2,to=null,at=0}={}){const a=audio();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur)}
const sfx={
  mo(){tone(520,.09,{to:330,vol:.5});tone(1040,.04,{type:'triangle',vol:.15})},
  chuong(){[[660,2.2,.18],[1320,1.6,.09],[1780,1.1,.06],[2640,.6,.03]].forEach(([f,d,v])=>tone(f,d,{vol:v}))},
  lay(){tone(392,.5,{type:'triangle',vol:.14});tone(523,.6,{type:'triangle',vol:.12,at:.12})},
  nhang(){tone(220,.7,{to:440,vol:.1})},
  xam(){for(let i=0;i<9;i++)tone(900+Math.random()*600,.04,{type:'square',vol:.05,at:i*.09})},
  coin(){tone(988,.08,{type:'square',vol:.07});tone(1319,.25,{type:'square',vol:.07,at:.08})},
  rocket(){tone(120,1.1,{type:'sawtooth',vol:.1,to:1400})},
  no(){tone(180,.2,{type:'square',vol:.07,to:120})},
};

/* ---------- hình ---------- */
const NAMES=['shrine','than_tai','ong_dia','bat_huong','ong_xam','the_xam','mo','dui_mo','tay_lay','binh_hoa','mam_qua','chan_den','ban_tra','khay_nuoc','coc_vang','ic_shop','ic_grid','ic_pin','ic_rocket','ic_minus','ic_plus','ic_bell','ic_close'];
const IMG={};
const load=Promise.all(NAMES.map(n=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=`sprites/${n}.png`;IMG[n]=i})));
const put=(n,cx,by,dx=0,dy=0)=>{const i=IMG[n];if(i.naturalWidth)ctx.drawImage(i,Math.round(cx-i.naturalWidth/2+dx),Math.round(by-i.naturalHeight+dy))};
const px=(c,x,y,w=1,h=1)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};

/* ---------- hiệu ứng ---------- */
const FX={mo:0,lay:0,xam:0,bell:0,toad:0,rocket:0,press:{}};
let smoke=[],coins=[],sparks=[];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rain=(n,x=160,y=120)=>{for(let i=0;i<(calm?3:n);i++)coins.push({x,y,vx:(Math.random()-.5)*3,vy:-1-Math.random()*2.5,life:90})};
const glitter=(x,y,n=10)=>{for(let i=0;i<n;i++)sparks.push({x:x+(Math.random()-.5)*40,y:y+(Math.random()-.5)*30,life:20+Math.random()*25})};

function background(t){
  const k=eq('bg').val;
  if(k==='none'){ctx.clearRect(0,0,W,W);return}
  if(k==='night'){px('#24192f',0,0,W,W);for(let i=0;i<40;i++){const x=(i*97)%316,y=(i*53)%200;px((t/700+i)%7<1?'#FFF4BD':'#5a4a70',x,y)}
    for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++)if(x*x+y*y<=44&&(x-4)*(x-4)+(y+2)*(y+2)>34)px('#F8D5A1',20+x,50+y)}
  else if(k==='wood'){px('#3A2326',0,0,W,W);for(let x=0;x<W;x+=32){px('#24151B',x,0,2,W);for(let y=(x*7)%23;y<W;y+=46)px('#572D2A',x+6,y,18,2)}}
  else{px('#701F2A',0,0,W,W);for(let y=8;y<W;y+=32)for(let x=8+((y/32)&1)*16;x<W;x+=32){px('#A12E31',x,y-3,2,8);px('#A12E31',x-3,y,8,2);px('#D69A32',x,y,2,2)}}
  px('#1a1020',0,300,W,20);
}
function lantern(x,t){const s=Math.round(Math.sin(t/600+x)*1.5);px('#6E4821',x,108,1,6);px('#D69A32',x-5+s,114,11,2);px('#A12E31',x-8+s,116,17,14);px('#E45D42',x-6+s,116,13,14);px('#F17B58',x-2+s,117,3,12);px('#D69A32',x-5+s,130,11,2);px('#F4C553',x+s,132,1,6)}
function flame(x,y,t,i){const c=eq('flame').val,f=Math.floor(t/110+i*2)%3;
  px(c[0],x-2,y-5,5,5);px(c[0],x-1+(f===2),y-8+(f===1),2,3);px(c[1],x-1,y-4,3,4);px(c[1],x+(f===0),y-6,1,2);px(c[2],x,y-2,1,2)}
function halo(cx,cy,t){ctx.globalAlpha=.55+Math.sin(t/300)*.2;for(let a=0;a<28;a++){const r=a/28*Math.PI*2+t/2500;px(a%2?'#FFE38A':'#F4C553',cx+Math.cos(r)*36,cy+Math.sin(r)*46,2,2);if(a%4===0)px('#FFF4BD',cx+Math.cos(r)*42,cy+Math.sin(r)*52)}ctx.globalAlpha=1}
function incense(t,now){
  const xs=[153,161,169];
  S.nhang.forEach((t0,i)=>{if(!t0)return;const left=1-(now-t0)/DUR;if(left<=0){S.nhang[i]=0;save();return}
    const x=xs[i],base=211,h=Math.round(16+26*left),top=base-h;
    px('#24151B',x-1,top,4,h);px('#E3AE72',x,top,1,h);px('#D69A32',x+1,top,1,h);px('#A12E31',x,base-10,2,10);
    px('#C9DDE2',x,top-2,2,2);px(Math.floor(t/200+i)%3?'#F17B58':'#FFE38A',x,top,2,1);
    if(Math.random()<(calm?.03:.14))smoke.push({x:x+.5,y:top-3,ph:Math.random()*6,age:0})});
  const col=eq('smoke').val;
  smoke=smoke.filter(p=>p.age<150);
  for(const p of smoke){p.age++;p.y-=.45;const x=p.x+Math.sin(p.age/18+p.ph)*(p.age/18);ctx.globalAlpha=.6*(1-p.age/150);const s=p.age>60?2:1;px(col,x,p.y,s,s)}
  ctx.globalAlpha=1;
}

function draw(t){
  const now=Date.now();
  const k=cv.width/W;ctx.setTransform(k,0,0,k,0,0);ctx.imageSmoothingEnabled=false;
  background(t);
  put('shrine',160,278);
  if(S.nhang.every(Boolean)){halo(102,154,t);halo(217,158,t)}
  put('than_tai',102,197);put('ong_dia',217,197);
  if(S.eq.lantern){lantern(34,t);lantern(286,t)}
  put('chan_den',52,244);put('chan_den',268,244);flame(52,209,t,0);flame(268,209,t,1);
  put('binh_hoa',82,244);
  const shake=t<FX.xam?Math.round(Math.sin(t/28)*3):0;
  if(shake){const i=IMG.the_xam;if(i.naturalWidth)ctx.drawImage(i,0,0,i.naturalWidth,40,126,Math.round(182-Math.min(14,(1-(FX.xam-t)/1100)*18)),9,28)}
  put('ong_xam',123,244,shake);
  put('mam_qua',220,244);
  put('bat_huong',161,244);
  incense(t,now);
  put('ban_tra',160,292);put('khay_nuoc',160,270);
  const hit=t<FX.mo;
  put('mo',62,314,0,hit?2:0);put('dui_mo',101,314,hit?-13:0,hit?-13:0);
  if(hit){px('#FFF4BD',84,268,2,5);px('#FFF4BD',92,273,6,2);px('#FFF4BD',74,265,2,5)}
  const hop=t<FX.toad?-Math.round(Math.abs(Math.sin((FX.toad-t)/90))*6):0;
  put('coc_vang',260,316,0,hop);
  if(now-S.toad>3600e3){px('#FFE38A',284,262+Math.sin(t/250)*2,3,9);px('#FFE38A',284,273+Math.sin(t/250)*2,3,3)}
  const bow=t<FX.lay?Math.round(Math.sin((1-(FX.lay-t)/600)*Math.PI)*9):0;
  put('tay_lay',160,316,0,bow);
  const icons=['shop','grid','pin','rocket','minus','plus','bell','close'];
  px('#1a1020',44,0,232,30);
  icons.forEach((n,i)=>{let dx=0,dy=t<(FX.press[n]||0)?1:0;
    if(n==='bell'&&t<FX.bell)dx=Math.round(Math.sin(t/40)*3);
    if(n==='rocket'&&t<FX.rocket){const p=1-(FX.rocket-t)/1200;dy=-p*p*60+Math.sin(p*9)*2;const y=26+dy;px('#F4C553',142,y,4,6);px('#E45D42',143,y+6,2,6)}
    put('ic_'+n,62+i*28,27,dx,dy)});
  for(const s of sparks){s.life--;s.y-=.3;if(s.life%6<4){px('#FFF4BD',s.x,s.y-1,1,3);px('#FFF4BD',s.x-1,s.y,3,1)}}
  sparks=sparks.filter(s=>s.life>0);
  for(const c of coins){c.life--;c.vy+=.12;c.x+=c.vx;c.y+=c.vy;px('#A46C26',c.x,c.y,5,5);px('#F4C553',c.x+1,c.y+1,3,3);px('#FFF4BD',c.x+1,c.y+1)}
  coins=coins.filter(c=>c.life>0&&c.y<320);
}
let last=0;
const loop=t=>{if(t-last>30){last=t;if(!stage.hidden)draw(t)}requestAnimationFrame(loop)};

/* ---------- giao diện ---------- */
function pop(x,y,text,cls='pop'){const e=document.createElement('span');e.className=cls;e.textContent=text;e.style.left=x/3.2+'%';e.style.top=y/3.2+'%';
  $('#fx').append(e);setTimeout(()=>e.remove(),cls==='pop'?900:3200)}
const say=(x,y,text)=>{document.querySelectorAll('.say').forEach(e=>e.remove());pop(x,y,text,'say')};
function toast(text){const e=$('#toast');e.textContent=text;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3200)}
function hud(){$('#cd').textContent=S.cd.toLocaleString('vi-VN');$('#streak').textContent=S.streak;
  const lit=S.nhang.filter(Boolean).length;$('#lit').textContent=lit?`Nhang đang cháy: ${lit}/3`:'Chạm vào bát hương để thắp nhang'}
function gain(n,x,y){S.cd+=n;S.tong+=n;save();hud();if(x!=null)pop(x,y,`+${n}`)}
const now=()=>performance.now();
let lastLay=0,lastMo=0;

const ACT={
  lay(){if(now()-lastLay<700)return;lastLay=now();FX.lay=now()+600;S.lay++;sfx.lay();
    if(S.lay%3===0){gain(3,160,270);glitter(160,285);say(160,255,'Đủ ba lạy. Lòng thành đã được ghi nhận.')}else gain(1,160,270)},
  mo(){if(now()-lastMo<140)return;lastMo=now();FX.mo=now()+110;S.mo++;sfx.mo();gain(1);
    pop(62,262,['−1 muộn phiền','+1 công đức','cốc','−1 âu lo','+1 an yên'][S.mo%5]);
    if(S.mo%108===0){gain(30,62,240);sfx.chuong();rain(30,62,260);say(100,250,'Tròn 108 tiếng mõ. Thưởng 30 công đức!')}},
  nhang(){const i=S.nhang.findIndex(v=>!v);if(i<0){say(160,165,'Đủ ba nén rồi, thắp nữa là khói um nhà.');return}
    S.nhang[i]=Date.now();sfx.nhang();gain(5,161,170);
    if(S.nhang.every(Boolean)){gain(10,161,155);glitter(102,150);glitter(217,150);say(160,120,'Đủ ba nén, hai ngài chứng giám.')}},
  xam(){if(now()<FX.xam)return;const free=S.queDay!==today();
    if(!free&&S.cd<10){sfx.no();say(123,200,'Xin thêm cần 10 công đức. Gõ mõ đi nào.');return}
    if(!free)S.cd-=10;S.queDay=today();save();hud();FX.xam=now()+1100;sfx.xam();
    setTimeout(()=>{const n=Math.floor(Math.random()*QUE.length);if(!S.seen.includes(n))S.seen.push(n);save();showQue(n);
      if(QUE[n][0].startsWith('Thượng')){rain(24);sfx.coin()}},1150)},
  toad(){const wait=3600e3-(Date.now()-S.toad);if(wait>0){say(255,262,`Cóc đang đếm tiền. ${Math.ceil(wait/60000)} phút nữa quay lại.`);return}
    S.toad=Date.now();FX.toad=now()+700;sfx.coin();rain(18,260,275);gain(8,260,262)},
  tea(){const wait=600e3-(Date.now()-S.tea);if(wait>0){say(160,230,'Trà còn đầy, chưa cần châm.');return}
    S.tea=Date.now();sfx.coin();gain(3,160,232);say(160,230,'Đã châm trà, kèm ly sữa đá cho tỉnh.')},
  tt(){say(105,108,LOI.tt[Math.floor(Math.random()*LOI.tt.length)]);glitter(102,150,5)},
  od(){say(215,108,LOI.od[Math.floor(Math.random()*LOI.od.length)]);glitter(217,150,5)},
  shop(){showShop()},
  grid(){showBook()},
  pin(){if(!win){toast('Ghim nổi trên màn hình chỉ có ở bản desktop.');return}
    S.pin=!S.pin;save();win.setAlwaysOnTop(S.pin);toast(S.pin?'Đã ghim: bàn thờ luôn nằm trên cùng.':'Đã bỏ ghim.')},
  rocket(){if(now()<FX.rocket)return;if(S.cd<30){sfx.no();toast('Khai trương tốn 30 công đức. Gom thêm chút nữa.');return}
    S.cd-=30;save();hud();FX.rocket=now()+1200;sfx.rocket();setTimeout(deploy,1200)},
  minus(){zoom(-1)},
  plus(){zoom(1)},
  bell(){FX.bell=now()+900;sfx.chuong();if(Date.now()-S.chuong>15000){S.chuong=Date.now();gain(2,230,40)}},
  close(){if(win){win.hide();return}stage.hidden=true;$('#reopen').hidden=false;$('#reopen').focus()},
};

/* ---------- hộp thoại ---------- */
const dlg=$('#dlg'),body=$('#dlgBody');
function open(html){body.innerHTML=html;if(!dlg.open)dlg.showModal()}
const esc=s=>s.replace(/\n/g,'<br>');
function showQue(n){const [hang,ten,tho,khuyen]=QUE[n];
  open(`<div class="que"><div class="the"><img src="sprites/the_xam.png" alt=""><b>${n+1}</b></div><div>
  <p class="hang ${hang==='Hạ'?'ha':''}">Quẻ số ${n+1} · ${hang}</p><h2>${ten}</h2><p class="tho">${esc(tho)}</p><p class="khuyen">${khuyen}</p></div></div>`)}
function showShop(){open(`<h2>Cửa hàng</h2><p>Bạn đang có <b>${S.cd}</b> công đức.</p><ul class="shop">${SHOP.map(i=>{
  const own=i.gia===0||S.owned.includes(i.id),on=S.eq[i.slot]===i.id;
  const label=on?(i.slot==='lantern'?'Cất đi':'Đang dùng'):own?'Dùng':`${i.gia} công đức`;
  return `<li><span>${i.name}</span><button data-buy="${i.id}" ${on&&i.slot!=='lantern'?'disabled':''} ${!own&&S.cd<i.gia?'class="thieu"':''}>${label}</button></li>`}).join('')}</ul>`)}
function showBook(){open(`<h2>Sổ công đức</h2><dl>
  <dt>Tổng đã tích</dt><dd>${S.tong}</dd><dt>Số lần lạy</dt><dd>${S.lay}</dd><dt>Tiếng mõ</dt><dd>${S.mo}</dd><dt>Ngày liên tiếp</dt><dd>${S.streak}</dd><dt>Quẻ đã gặp</dt><dd>${S.seen.length}/${QUE.length}</dd></dl>
  <div class="seen">${[...S.seen].sort((a,b)=>a-b).map(n=>`<button data-que="${n}" title="${QUE[n][1]}">${n+1}</button>`).join('')||'Chưa xin quẻ nào.'}</div>
  <p class="row"><button data-sound>Âm thanh: ${S.sound?'Bật':'Tắt'}</button><button data-reset>Làm lại từ đầu</button></p>`)}
function deploy(){const ok=Math.random()<.85;
  open(`<h2>Khai trương</h2><ol class="pipe"><li>Chọn giờ lành</li><li>Thắp nhang, khấn nhẹ</li><li>Đốt pháo giấy, mở cửa</li><li class="${ok?'ok':'fail'}">${ok?'Hồng phát! Việc trôi chảy, lộc về đầy.':'Trời đổ mưa, xin dời giờ đẹp. Hoàn lại 30 công đức.'}</li></ol><p class="khuyen">Cúng cho vui, thành bại vẫn do mình.</p>`);
  if(ok){rain(40);sfx.coin()}else{S.cd+=30;save();hud();sfx.no()}}
body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.buy){const i=SHOP.find(x=>x.id===d.buy);if(i.gia&&!S.owned.includes(i.id)){if(S.cd<i.gia){sfx.no();return}S.cd-=i.gia;S.owned.push(i.id);sfx.coin()}
    S.eq[i.slot]=(i.slot==='lantern'&&S.eq.lantern===i.id)?'':i.id;save();hud();showShop()}
  else if(d.que)showQue(+d.que);
  else if('sound' in d){S.sound=!S.sound;save();showBook()}
  else if('reset' in d){open('<h2>Xoá hết công đức?</h2><p>Điểm, quẻ và đồ đã mua sẽ mất, không lấy lại được.</p><p class="row"><button data-yes>Xoá</button><button data-no>Thôi</button></p>')}
  else if('yes' in d){S={...structuredClone(DEF),sound:S.sound,zoom:S.zoom,pin:S.pin};save();daily();hud();dlg.close()}
  else if('no' in d)showBook()});
$('#dlgClose').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

/* ---------- cỡ ---------- */
function fit(){const dpr=devicePixelRatio||1,aw=TAURI?screen.availWidth:document.documentElement.clientWidth-8,ah=TAURI?screen.availHeight-HEAD:innerHeight-110;
  const max=Math.max(1,Math.floor(Math.min(aw,ah)*dpr/W));
  const min=Math.max(1,Math.ceil(dpr*.9));
  // desktop mặc định cỡ nhỏ cho ra dáng widget, web thì to hết cỡ
  let k=S.zoom||(TAURI?Math.round(dpr):max);k=Math.min(Math.max(k,Math.min(min,max)),max);
  // màn hình quá hẹp: thu theo bề ngang để không bị tràn
  const css=Math.min(k*W/dpr,aw);
  stage.style.width=css+'px';cv.width=cv.height=W*k;
  if(win)resizeWin(Math.ceil(css),Math.ceil(css)+HEAD);
  return {k,max,min}}
// đổi cỡ cửa sổ rồi kéo vào trong màn hình nếu bị tràn
async function resizeWin(w,h){
  await win.setSize(new TAURI.dpi.LogicalSize(w,h));
  const [m,p]=await Promise.all([TAURI.window.currentMonitor(),win.outerPosition()]);if(!m)return;
  const f=m.scaleFactor,area=m.workArea||m;
  const clamp=(v,lo,len,size)=>Math.round(Math.max(lo,Math.min(v,lo+len-size)));
  const x=clamp(p.x,area.position.x,area.size.width,w*f),y=clamp(p.y,area.position.y,area.size.height,h*f);
  if(x!==p.x||y!==p.y)await win.setPosition(new TAURI.dpi.PhysicalPosition(x,y))}
function zoom(d){const {k,max,min}=fit();const n=Math.min(Math.max(k+d,Math.min(min,max)),max);
  if(n===k){toast(d>0?'Màn hình này hết chỗ phóng to rồi.':'Nhỏ nhất rồi.');return}S.zoom=n;save();fit()}
addEventListener('resize',fit);

/* ---------- vùng bấm ---------- */
// [hành động, x, y, rộng, cao, nhãn]
const HOT=[['tt',72,110,60,74,'Thần Tài'],['od',188,118,60,78,'Ông Địa'],
 ['xam',111,197,25,47,'Xin quẻ'],['nhang',137,166,48,68,'Thắp nhang'],['tea',114,238,92,34,'Châm trà'],
 ['mo',36,266,80,50,'Gõ mõ'],['toad',232,266,58,52,'Cóc ngậm tiền'],['lay',140,276,40,42,'Lạy'],
 ...[['shop','Cửa hàng'],['grid','Sổ công đức'],['pin','Ghim'],['rocket','Khai trương'],['minus','Thu nhỏ'],['plus','Phóng to'],['bell','Rung chuông'],['close','Ẩn bàn thờ']].map(([a,l],i)=>[a,49+i*28,1,27,28,l])];
for(const [a,x,y,w,h,l] of HOT){const b=document.createElement('button');b.className='hot';b.dataset.act=a;b.title=l;b.setAttribute('aria-label',l);
  Object.assign(b.style,{left:x/3.2+'%',top:y/3.2+'%',width:w/3.2+'%',height:h/3.2+'%'});
  b.onclick=()=>{FX.press[a]=now()+120;ACT[a]()};$('#hots').append(b)}
$('#reopen').onclick=()=>{stage.hidden=false;$('#reopen').hidden=true};

function daily(){const t=today();if(S.day===t)return;const y=new Date(Date.now()-864e5);
  S.streak=S.day===`${y.getFullYear()}-${y.getMonth()+1}-${y.getDate()}`?S.streak+1:1;S.day=t;S.cd+=10;S.tong+=10;save();
  setTimeout(()=>toast(`Chào ngày mới, tặng 10 công đức. Chuỗi ${S.streak} ngày.`),400)}
if(win){win.setAlwaysOnTop(S.pin);
  // kéo cửa sổ: giữ chuột ở bất kỳ chỗ nào không phải nút
  for(const el of [$('header'),stage])el.addEventListener('mousedown',e=>{if(e.button===0&&!e.target.closest('.hot'))win.startDragging()});
  addEventListener('contextmenu',e=>e.preventDefault())}
daily();hud();setInterval(hud,1000);
fit();load.then(()=>requestAnimationFrame(loop));
})();
