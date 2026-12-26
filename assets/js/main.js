const SITE_URL="https://tech-pranav-21.github.io/Wedding_lnvitation/";
const HERO_SRC="assets/images/couple-1-500.webp";
/* Set to "assets/audio/family-greeting/family-greeting.mp3" once a real
 * family-approved recording is placed in assets/audio/family-greeting/. */
const GREETING_AUDIO=null;

const GALLERY=[
 {
  src500:"assets/images/couple-1-500.webp",
  srcFull:"assets/images/couple-1.webp",
  fallback:"assets/images/couple-1.jpg",
  captionKey:"cap1",
  altKey:"alt1"
 },
 {
  src500:"assets/images/couple-2-500.webp",
  srcFull:"assets/images/couple-2.webp",
  fallback:"assets/images/couple-2.jpg",
  captionKey:"cap2",
  altKey:"alt2"
 }
];

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],TAU=Math.PI*2;
let seed=7;const R=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(seed/2147483647)*(a-b)};
const cv=(w,h,s=2)=>{const c=document.createElement('canvas');c.width=w*s;c.height=h*s;const x=c.getContext('2d');x.scale(s,s);c.w=w;c.h=h;return[c,x]};
const ell=(x,cx,cy,rx,ry,rot,fill)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,rot,0,TAU);x.fillStyle=fill;x.fill()};
function soften(src,k){let c=src;const steps=[Math.sqrt(k),k];for(const f of steps){const d=document.createElement('canvas');d.width=Math.max(2,src.width/f);d.height=Math.max(2,src.height/f);const g=d.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,d.width,d.height);c=d}
 const o=document.createElement('canvas');o.width=src.width;o.height=src.height;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,o.width,o.height);o.w=src.w;o.h=src.h;return o}

const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const announce=msg=>{const s=$('#status');if(!s)return;s.textContent='';requestAnimationFrame(()=>{s.textContent=msg})};
const showMsg=(el,msg)=>{if(!el)return;el.textContent=msg;clearTimeout(el._t);el._t=setTimeout(()=>{el.textContent=''},3500)};
async function copyText(text){
 try{await navigator.clipboard.writeText(text);return true}
 catch(e){
  const a=document.createElement('textarea');a.value=text;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';
  document.body.appendChild(a);a.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(_){}
  a.remove();return ok
 }
}

/* ---------- i18n (English / Marathi) ---------- */
const LANG_KEY='nv_lang';
function readSavedLang(){try{const v=localStorage.getItem(LANG_KEY);if(v==='mr'||v==='en')return v}catch(_){}return 'en'}
let lang=readSavedLang();
const tr=k=>{const dict=(window.I18N&&window.I18N[lang])||window.I18N.en;return dict[k]!==undefined?dict[k]:window.I18N.en[k]};
const fmt=(str,vars)=>str.replace(/\{(\w+)\}/g,(_,k)=>vars[k]!==undefined?vars[k]:'');
const toDeva=s=>lang==='mr'?String(s).replace(/[0-9]/g,d=>'०१२३४५६७८९'[+d]):String(s);

function renderHeroNames(animateInstant=false){
 const pairs=[['#n1',tr('brideName')],['#n2',tr('groomName')]];
 pairs.forEach(([sel,txt])=>{
  const e=$(sel);if(!e)return;
  e.dataset.n=txt;
  const cls=animateInstant?' instant':'';
  if(lang==='mr'){
   /* Render Devanagari as a complete string to preserve conjuncts & matras */
   e.innerHTML=`<span class="sr-only">${txt}</span><span aria-hidden="true"><span class="whole${cls}">${txt}</span></span>`;
  }else{
   e.innerHTML=`<span class="sr-only">${txt}</span><span aria-hidden="true">${[...txt].map(c=>`<span class="ch${cls}">${c}</span>`).join('')}</span>`;
  }
 });
 const ht=$('#heroTitle');if(ht)ht.setAttribute('aria-label',tr('heroAriaLabel'));
}

let storyCar=null,festCar=null;
function rebuildLocalizedDynamic(){
 // Update SVG map text
 if($('#mapYou'))$('#mapYou').textContent=tr('mapYou');
 if($('#mapVenue'))$('#mapVenue').textContent=tr('mapVenue');
 if($('#mapCity'))$('#mapCity').textContent=tr('mapCity');
 if($('#mapNote'))$('#mapNote').textContent=tr('mapNote');
 // Update scroll big day numeral
 const dayB=$('#scT b');if(dayB)dayB.textContent=lang==='mr'?'२४':'24';
 // Update countdown text
 countdown();
 // Update tassel aria label
 const tas=$('#tas');if(tas)tas.setAttribute('aria-label',shown?tr('tasselAriaDone'):tr('tasselAriaPull'));
 // Update loader text if ready
 if(ready){const ls=$('#loader span');if(ls)ls.textContent=tr('tapOpen')}
 // Update nav toggle label
 const nt=$('#navToggle');if(nt)nt.setAttribute('aria-label',nt.getAttribute('aria-expanded')==='true'?tr('navMenuClose'):tr('navMenuOpen'));
 // Update Wedding festivities card if mounted
 if($('#fs .fc')){
  const fc=$('#fs .fc');
  const h3=fc.querySelector('h3');if(h3)h3.textContent=tr('festName');
  const divs=fc.querySelectorAll('.details div');
  if(divs[0])divs[0].innerHTML=`<b>${tr('festDate')}</b>`;
  if(divs[1])divs[1].textContent=tr('festTime');
  if(divs[2])divs[2].textContent=tr('festVenue');
 }
 // Update Gallery carousel & grid captions/alts
 $$('#ps figure.ph').forEach(fig=>{
  const idx=+fig.dataset.idx;const item=GALLERY[idx];if(!item)return;
  const img=fig.querySelector('img'),cap=fig.querySelector('figcaption'),btn=fig.querySelector('.ph-btn');
  if(img)img.alt=tr(item.altKey);
  if(cap)cap.textContent=tr(item.captionKey);
  if(btn)btn.setAttribute('aria-label',fmt(tr('viewFullAria'),{i:idx+1,cap:tr(item.captionKey)}));
 });
 $$('#pd button').forEach((b,i)=>b.setAttribute('aria-label',fmt(tr('slideLabel'),{i:i+1,n:GALLERY.length})));
 $$('#gridView .eg-card').forEach(card=>{
  const idx=+card.dataset.idx;const item=GALLERY[idx];if(!item)return;
  const img=card.querySelector('img'),cap=card.querySelector('.eg-cap'),btn=card.querySelector('.eg-btn');
  if(img)img.alt=tr(item.altKey);
  if(cap)cap.textContent=tr(item.captionKey);
  if(btn)btn.setAttribute('aria-label',fmt(tr('viewFullAria'),{i:idx+1,cap:tr(item.captionKey)}));
 });
 if($('#lightbox')&&$('#lightbox').open)renderLightbox();
 // Refresh audio greeting copy
 mountAudioGreeting();
}

function setLang(next,silent=false){
 if(next!=='en'&&next!=='mr')return;
 lang=next;
 try{localStorage.setItem(LANG_KEY,lang)}catch(_){}
 document.documentElement.lang=lang;
 document.title=tr('pageTitle');
 $$('[data-i18n]').forEach(el=>{el.textContent=tr(el.dataset.i18n)});
 $$('[data-i18n-html]').forEach(el=>{el.innerHTML=tr(el.dataset.i18nHtml)});
 $$('[data-i18n-aria]').forEach(el=>{el.setAttribute('aria-label',tr(el.dataset.i18nAria))});
 $$('[data-i18n-alt]').forEach(el=>{el.setAttribute('alt',tr(el.dataset.i18nAlt))});
 $$('.lang-btn').forEach(b=>{const on=b.dataset.lang===lang;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
 renderHeroNames(opened||reduceMotion.matches);
 rebuildLocalizedDynamic();
 if(typeof syncThemeBtns==='function')syncThemeBtns();
 if(!silent)announce(lang==='mr'?'भाषा मराठी निवडली आहे.':'Language changed to English.');
}

/* ---------- flowers ---------- */
function rose(r){const[c,x]=cv(r*2,r*2);x.translate(r,r);ell(x,1,3,r*.95,r*.95,0,'rgba(120,95,60,.14)');
 for(let ring=0;ring<5;ring++){const n=ring<2?6:5,rr=r*(1-ring*.17),off=ring*.7;
  for(let i=0;i<n;i++){const a=off+i*TAU/n;x.save();x.rotate(a);const g=x.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,'#e3bcae');g.addColorStop(.55,'#fbf3e6');g.addColorStop(1,'#fffefa');
   x.beginPath();x.moveTo(0,0);x.bezierCurveTo(rr*.3,-rr*.8,rr*1.05,-rr*.6,rr*.96,0);x.bezierCurveTo(rr*1.05,.6*rr,rr*.3,rr*.8,0,0);x.fillStyle=g;x.fill();x.strokeStyle='rgba(176,146,96,.45)';x.lineWidth=.8;x.stroke();x.restore()}}
 for(let i=0;i<4;i++){x.beginPath();x.arc(0,0,r*.05*(i+1),i*1.7,i*1.7+4);x.strokeStyle='#c9ab72';x.lineWidth=1;x.stroke()}return c}
function jas(r){const[c,x]=cv(r*2,r*2);x.translate(r,r);for(let i=0;i<6;i++){x.save();x.rotate(i*TAU/6);ell(x,r*.55,0,r*.45,r*.22,0,'#fffdf6');x.strokeStyle='rgba(150,135,95,.55)';x.lineWidth=.6;x.stroke();x.restore()}ell(x,0,0,r*.17,r*.17,0,'#e8c25a');return c}
function leaf(x,px,py,a,len,col){x.save();x.translate(px,py);x.rotate(a);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(len*.5,-len*.38,len,0);x.quadraticCurveTo(len*.5,len*.38,0,0);x.fillStyle=col;x.fill();x.beginPath();x.moveTo(0,0);x.lineTo(len*.9,0);x.strokeStyle='rgba(255,255,230,.45)';x.lineWidth=.8;x.stroke();x.restore()}
function spray(size,roses){const[c,x]=cv(size,size);const put=(f,px,py)=>x.drawImage(f,px-f.w/2,py-f.h/2,f.w,f.h);
 for(const[ex,ey] of[[.92,.2],[.22,.92],[.62,.55]]){x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(size*ex*.6,size*ey*.2,size*ex,size*ey);x.strokeStyle='#4d7a5e';x.lineWidth=1.6;x.stroke();
  for(let t=.2;t<1;t+=.13){const px=2*(1-t)*t*size*ex*.6+t*t*size*ex,py=2*(1-t)*t*size*ey*.2+t*t*size*ey,a=Math.atan2(ey,ex);leaf(x,px,py,a+(R()>.5?1:-1)*R(1.2,.6),R(size*.15,size*.08),R()>.5?'#3f7358':'#6f9a78');
   if(t>.4){const j=jas(size*R(.055,.035));put(j,px+R(12,-12),py+R(12,-12))}}
  ell(x,size*ex,size*ey,size*.018,size*.032,-.7,'#fffaf0')}
 if(roses){put(rose(size*.17),size*.2,size*.18);put(rose(size*.11),size*.44,size*.12);put(rose(size*.095),size*.11,size*.45)}
 else for(let i=0;i<9;i++)put(jas(size*R(.085,.05)),R(size*.36,size*.04),R(size*.36,size*.04));
 return c}

/* ---------- marble ---------- */
function marble(c){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);c.width=w*dpr;c.height=h*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);x.fillStyle='#0a0a09';x.fillRect(0,0,w,h);
 for(let i=0;i<7;i++){const g=x.createRadialGradient(R(w),R(h),0,R(w),R(h),R(h*.52,110));g.addColorStop(0,i%2?'rgba(201,162,75,.09)':'rgba(46,139,110,.065)');g.addColorStop(1,'rgba(10,10,9,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
 for(let v=0;v<8;v++){let px=R(w),py=-20,a=R(2.2,.9);x.beginPath();x.moveTo(px,py);while(py<h&&px>-30&&px<w+30){a+=R(.5,-.5);a=Math.max(.3,Math.min(2.8,a));px+=Math.cos(a)*22;py+=Math.sin(a)*22;x.lineTo(px,py)}x.strokeStyle=v%4==0?'rgba(201,162,75,.11)':'rgba(228,197,120,.05)';x.lineWidth=R(1.3,.35);x.stroke()}}

/* ---------- royal opening screen ---------- */
function buildOpenMotes(){
 const host=$('#openMotes');if(!host||reduceMotion.matches)return;
 host.innerHTML='';
 for(let i=0;i<12;i++){
  const m=document.createElement('span');m.className='mote';
  const sz=R(7.5,3.5);
  m.style.cssText=`left:${R(94,4)}%;bottom:-16px;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;--dx:${R(36,-36).toFixed(1)}px;animation-duration:${R(20,12).toFixed(1)}s;animation-delay:${-R(18).toFixed(1)}s`;
  host.appendChild(m);
 }
}
function buildOpen(){
 marble($('#openBg'),true);
 const W=innerWidth,H=innerHeight;
 const place=(layer,list,blur)=>{for(const[fx,fy,s,rot,ro] of list){let c=spray(s,ro);c=soften(c,blur);c.style.cssText=`width:${s}px;height:${s}px;left:${fx*W+30-s/2}px;top:${fy*H+30-s/2}px;transform:rotate(${rot}deg)`;$(layer).appendChild(c)}};
 place('#back',[[.12,.27,210,0,true],[.9,.31,190,95,true],[.14,.73,190,-80,false],[.9,.72,210,185,true]],3.5);
 place('#front',[[.04,.04,220,0,true],[.98,.98,240,180,true],[.02,.97,175,-90,false],[.98,.03,165,90,false]],6);
 buildOpenMotes();
 for(const a of[-40,-20,0,20,40]){const d=document.createElement('div');d.className='ray';d.style.transform=`rotate(${a}deg)`;d.dataset.a=a;$('#rays').appendChild(d)}}
const onOpenMove=e=>{if(!$('#open')||reduceMotion.matches)return;const dx=e.clientX/innerWidth-.5,dy=e.clientY/innerHeight-.5;$('#back').style.transform=`translate(${dx*-14}px,${dy*-14}px)`;$('#front').style.transform=`translate(${dx*24}px,${dy*24}px)`};
addEventListener('pointermove',onOpenMove);

/* ---------- ambient gold dust motes ---------- */
function buildMotes(){
 const host=$('#motes');if(!host||reduceMotion.matches)return;
 for(let i=0;i<10;i++){
  const m=document.createElement('span');m.className='mote';
  const sz=R(8,4);
  m.style.cssText=`left:${R(96,2)}%;bottom:-20px;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;--dx:${R(40,-40).toFixed(1)}px;animation-duration:${R(24,14).toFixed(1)}s;animation-delay:${-R(22).toFixed(1)}s`;
  host.appendChild(m);
 }
}

/* ---------- sticky navigation ---------- */
function initNav(){
 const toggle=$('#navToggle'),drawer=$('#navDrawer');
 const closeDrawer=(restore=false)=>{
  if(!drawer||drawer.hidden)return;
  drawer.hidden=true;
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label',tr('navMenuOpen'));
  if(restore)toggle.focus({preventScroll:true});
 };
 toggle.addEventListener('click',()=>{
  const open=drawer.hidden;
  drawer.hidden=!open;
  toggle.setAttribute('aria-expanded',open?'true':'false');
  toggle.setAttribute('aria-label',open?tr('navMenuClose'):tr('navMenuOpen'));
  if(open){const first=drawer.querySelector('a');if(first)first.focus({preventScroll:true})}
 });
 drawer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeDrawer(true)}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden)closeDrawer(true)});
 document.addEventListener('click',e=>{if(!drawer.hidden&&!$('#navWrap').contains(e.target))closeDrawer(false)});

 $$('#navWrap a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
   const id=a.getAttribute('href').slice(1);
   const target=document.getElementById(id);
   if(!target)return;
   e.preventDefault();
   closeDrawer(false);
   target.scrollIntoView({behavior:reduceMotion.matches?'auto':'smooth',block:'start'});
   history.replaceState(null,'','#'+id);
  });
 });

 // Active section tracking
 const navIds=['hero','save','story','loc','families','guest','share'];
 const setActive=id=>{
  $$('#navWrap [data-nav]').forEach(a=>{
   if(a.dataset.nav===id)a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  });
 };
 const navObs=new IntersectionObserver(es=>{
  const vis=es.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
  if(vis[0])setActive(vis[0].target.id);
 },{rootMargin:'-30% 0px -55% 0px',threshold:[0,.2,.5]});
 navIds.forEach(id=>{const el=document.getElementById(id);if(el)navObs.observe(el)});
 setActive('hero');
}

/* ---------- Mughal arch outline ---------- */
function archPath(w,h,a){const P=[[0,a],[0,a*.42],[w*.27,a*.34],[w/2,0]],B=t=>{const u=1-t;return[0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])};
 const L=[0,.25,.5,.75,1].map(B),cps=[];for(let i=0;i<4;i++){const[x0,y0]=L[i],[x1,y1]=L[i+1],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy);cps.push([(x0+x1)/2+dy/l*l*.2,(y0+y1)/2-dx/l*l*.2])}
 const f=n=>n.toFixed(1);let d=`M0 ${h}L0 ${f(a)}`;for(let i=0;i<4;i++)d+=`Q${f(Math.max(0,cps[i][0]))} ${f(cps[i][1])} ${f(L[i+1][0])} ${f(L[i+1][1])}`;
 for(let i=3;i>=0;i--)d+=`Q${f(w-Math.max(0,cps[i][0]))} ${f(cps[i][1])} ${f(w-L[i][0])} ${f(L[i][1])}`;return d+`L${w} ${h}Z`}
const edge=(w,h,a,col)=>`<path d="${archPath(w,h,a)}" fill="none" stroke="${col}" stroke-width="6"/><path d="${archPath(w,h,a)}" fill="none" stroke="#d9ad4c" stroke-width="2"/>`;
function layoutHero(){document.documentElement.style.setProperty('--vh',innerHeight+'px');const a=$('#arch'),w=a.clientWidth,h=a.clientHeight;if(!w)return;
 $('#archClip').style.clipPath=$('#archClip').style.webkitClipPath=`path('${archPath(w,h,w*.34)}')`;
 $('#archLine').innerHTML=`<path d="${archPath(w,h,w*.34)}" fill="none" stroke="#b8892f" stroke-width="2"/><g transform="translate(6 7)"><path d="${archPath(w-12,h-13,w*.33)}" fill="none" stroke="#b8892f" stroke-width=".8"/></g>`}

/* ---------- wedding ceremony scene ---------- */
function garden(x,w,h,sky){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);x.fillStyle=g;x.fillRect(0,0,w,h);
 x.fillStyle='rgba(255,252,240,.75)';for(let i=-20;i<w;i+=62){x.beginPath();x.moveTo(i,h*.82);x.lineTo(i,h*.52);x.bezierCurveTo(i,h*.36,i+22,h*.36,i+27,h*.28);x.bezierCurveTo(i+32,h*.36,i+54,h*.36,i+54,h*.52);x.lineTo(i+54,h*.82);x.lineTo(i+44,h*.82);x.lineTo(i+44,h*.55);x.quadraticCurveTo(i+27,h*.38,i+10,h*.55);x.lineTo(i+10,h*.82);x.fill()}
 for(const px of[20,w-20]){ell(x,px,h*.62,13,52,0,'#3f7358');ell(x,px,h*.55,8,40,0,'#568a6b')}
 x.fillStyle='#8fb08c';x.fillRect(0,h*.8,w,h*.2);x.fillStyle='#d9c9a0';x.beginPath();x.moveTo(w*.38,h*.8);x.lineTo(w*.62,h*.8);x.lineTo(w*.85,h);x.lineTo(w*.15,h);x.fill()}
function mari(x,px,py,r,col){for(let i=0;i<11;i++){const a=i*TAU/11;ell(x,px+Math.cos(a)*r*.6,py+Math.sin(a)*r*.6,r*.48,r*.48,0,i%2?col:'#f7b21a')}ell(x,px,py,r*.62,r*.62,0,col);ell(x,px,py,r*.3,r*.3,0,'#d9720c')}
function scWed(x,w,h){garden(x,w,h,['#f3c9c0','#fff3e6']);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f6dc8e');g.addColorStop(1,'#a87b22');
 x.fillStyle='#e8d6ae';x.fillRect(w*.1,h*.8,w*.8,12);x.fillStyle=g;x.fillRect(w*.12,h*.8,w*.76,3);
 x.fillStyle='#a92f3b';x.beginPath();x.moveTo(w*.12,h*.28);x.quadraticCurveTo(w*.5,-h*.08,w*.88,h*.28);x.fill();ell(x,w*.5,h*.09,5,10,0,'#d9ad4c');
 for(let i=0;i<9;i++){x.beginPath();x.arc(w*.12+(i+.5)*w*.76/9,h*.28,w*.76/18,0,Math.PI);x.fillStyle=i%2?'#d9ad4c':'#c24a55';x.fill()}
 for(const s of[0,1]){const e=s?w*.85:w*.15;x.fillStyle=g;x.fillRect(e-4,h*.28,8,h*.52);x.fillStyle='rgba(169,47,59,.75)';x.beginPath();x.moveTo(e,h*.29);x.quadraticCurveTo(e+(s?-8:8),h*.5,e+(s?-4:4),h*.56);x.quadraticCurveTo(e+(s?-26:26),h*.36,e+(s?-58:58),h*.29);x.fill();
  for(let j=0;j<9;j++)mari(x,e,h*.34+j*12,5,'#f28a12')}
 for(let px=w*.16;px<w*.85;px+=10)mari(x,px,h*.33+Math.abs(Math.sin(px/w*Math.PI*5))*9,4.5,px%20<10?'#f28a12':'#fff6e0');
 x.fillStyle='#8a4b2a';x.beginPath();x.moveTo(w*.38,h*.74);x.lineTo(w*.62,h*.74);x.lineTo(w*.57,h*.85);x.lineTo(w*.43,h*.85);x.fill();
 for(const[dx,s,col] of[[0,1,'#e8591a'],[-11,.65,'#f08a14'],[12,.7,'#f08a14'],[0,.55,'#ffd44a']]){const bx=w*.5+dx,by=h*.75;x.beginPath();x.moveTo(bx,by-58*s);x.bezierCurveTo(bx+26*s,by-24*s,bx+18*s,by,bx,by);x.bezierCurveTo(bx-18*s,by,bx-26*s,by-24*s,bx,by-58*s);x.fillStyle=col;x.fill()}}

/* ---------- 3D carousel ---------- */
function carousel(stage,dots,items,make,spread,label){
 const n=items.length,copies=n===1?1:(n<3?2:1),cards=[];let pos=0;
 if(n>1){stage.setAttribute('role','region');stage.setAttribute('aria-roledescription','carousel');stage.setAttribute('aria-label',label);stage.setAttribute('tabindex','0')}
 else{stage.classList.add('single')}
 for(let k=0;k<n*copies;k++){const el=make(items[k%n],k%n);el.classList.add('card');if(k>=n)el.dataset.dup='1';stage.appendChild(el);cards.push(el)}
 const N=cards.length;
 function draw(){
  const activeIdx=((pos%n)+n)%n;
  cards.forEach((el,i)=>{
   let d=((i-pos)%N+N)%N;if(d>N/2)d-=N;const a=Math.abs(d),far=a>1.5,isAct=a<.5;
   const jump=el._d!==undefined&&Math.abs(d-el._d)>1.5;el.style.transition=jump?'none':'';el._d=d;
   el.style.transform=`translateX(${d*spread}px) translateZ(${-a*170}px) rotateY(${-d*24}deg)`;el.style.opacity=far?0:1;el.style.zIndex=10-Math.round(a*3);
   el.setAttribute('aria-hidden',isAct?'false':'true');
   const btn=el.querySelector('.ph-btn');if(btn){btn.tabIndex=isAct?0:-1;btn.disabled=!isAct}
   const fr=el.querySelector('.frost');if(fr)fr.style.opacity=isAct?0:1;
   const cap=el.querySelector('figcaption,p');if(cap)cap.style.opacity=isAct?1:0
  });
  [...dots.children].forEach((b,i)=>{const on=i===activeIdx;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
 }
 if(n>1){
  items.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',fmt(tr('slideLabel'),{i:i+1,n}));b.onclick=()=>{pos+=i-((pos%n)+n)%n;draw()};dots.appendChild(b)});
  let x0=null,moved=false;
  stage.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});
  stage.addEventListener('pointermove',e=>{if(x0!==null&&Math.abs(e.clientX-x0)>10)moved=true});
  addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>30){pos+=dx<0?1:-1;draw()}});
  stage.addEventListener('pointercancel',()=>{x0=null;moved=false});
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();pos++;draw()}else if(e.key==='ArrowLeft'){e.preventDefault();pos--;draw()}});
  stage._wasDrag=()=>moved;
 }
 draw();
 return{next(){if(n>1){pos++;draw()}},prev(){if(n>1){pos--;draw()}}}
}

const FUN=[{paint:scWed,ico:'<path class="flick" d="M20 3C31 17 33 25 28 31C23 36 14 35 11 29C8 22 17 17 20 3Z" fill="#e8591a"/><path class="flick" d="M20 17C27 25 25 32 20 32C15 32 13 26 20 17Z" fill="#ffd44a"/><path d="M8 33h24l-4 6H12z" fill="#8a4b2a"/>'}];
function funCard(f){const el=document.createElement('article');el.className='fc';const w=268,h=462;
 let[s,x]=cv(w,232);f.paint(x,w,232);const soft=soften(s,1.7);soft.className='sc';soft.setAttribute('aria-hidden','true');
 const fade=soft.getContext('2d'),g=fade.createLinearGradient(0,soft.height*.62,0,soft.height);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');fade.globalCompositeOperation='destination-out';fade.fillStyle=g;fade.fillRect(0,0,soft.width,soft.height);
 const[fr,fx]=cv(w,h,1);fx.fillStyle='#12110d';fx.fillRect(0,0,w,h);fx.drawImage(soft,0,0,w,232);fx.fillStyle='#e4c578';fx.font='700 36px "Cormorant Garamond",SerifFB,serif';fx.textAlign='center';fx.fillText(tr('festName'),w/2,296);
 const frost=soften(fr,9),o=frost.getContext('2d');o.fillStyle='rgba(12,11,9,.42)';o.fillRect(0,0,w,h);frost.className='frost';frost.setAttribute('aria-hidden','true');
 el.innerHTML=`<div class="shape" style="clip-path:path('${archPath(w,h,88)}');-webkit-clip-path:path('${archPath(w,h,88)}')"><div class="body"><div class="ico"><svg aria-hidden="true" viewBox="0 0 40 40">${f.ico}</svg></div><h3>${tr('festName')}</h3><div class="details"><div><b>${tr('festDate')}</b></div><div>${tr('festTime')}</div><div>${tr('festVenue')}</div></div></div></div><svg aria-hidden="true" class="edge">${edge(w,h,88,'#0d4a3a')}</svg>`;
 const sh=el.querySelector('.shape');sh.prepend(soft);sh.appendChild(frost);return el}

function photoCard(item,i){
 const el=document.createElement('figure');el.className='ph';el.dataset.idx=i;const d=archPath(250,360,86);
 const cap=tr(item.captionKey),alt=tr(item.altKey);
 el.innerHTML=`<button type="button" class="ph-btn" aria-label="${fmt(tr('viewFullAria'),{i:i+1,cap})}"><div class="shape loading" style="clip-path:path('${d}');-webkit-clip-path:path('${d}')"><picture><source type="image/webp" srcset="${item.src500} 500w, ${item.srcFull} 900w" sizes="250px"><img src="${item.fallback}" alt="${alt}" width="250" height="360" loading="lazy" decoding="async" draggable="false"></picture><div class="frost" style="background:rgba(12,11,9,.58)" aria-hidden="true"></div></div><svg aria-hidden="true" class="edge">${edge(250,360,86,'#c9a24b')}</svg></button><figcaption>${cap}</figcaption>`;
 const img=el.querySelector('img'),sh=el.querySelector('.shape'),btn=el.querySelector('.ph-btn');
 if(img.complete&&img.naturalWidth>0)sh.classList.remove('loading');
 else{img.addEventListener('load',()=>sh.classList.remove('loading'),{once:true});img.addEventListener('error',()=>sh.classList.remove('loading'),{once:true})}
 btn.addEventListener('click',()=>{if($('#ps')._wasDrag&&$('#ps')._wasDrag())return;openLightbox(i,btn)});
 return el
}

function buildEditorialGrid(){
 const g=$('#gridView');if(!g)return;
 g.innerHTML='';
 GALLERY.forEach((item,i)=>{
  const cap=tr(item.captionKey),alt=tr(item.altKey);
  const fig=document.createElement('figure');fig.className='eg-card';fig.dataset.idx=i;
  fig.innerHTML=`<button type="button" class="eg-btn" aria-label="${fmt(tr('viewFullAria'),{i:i+1,cap})}"><picture><source type="image/webp" srcset="${item.src500} 500w, ${item.srcFull} 900w" sizes="(max-width:430px) 46vw, 200px"><img src="${item.fallback}" alt="${alt}" width="200" height="300" loading="lazy" decoding="async"></picture></button><figcaption class="eg-cap">${cap}</figcaption>`;
  const btn=fig.querySelector('.eg-btn');
  btn.addEventListener('click',()=>openLightbox(i,btn));
  g.appendChild(fig);
 });
}

function initGalleryToggle(){
 const ba=$('#viewArch'),bg=$('#viewGrid'),av=$('#archView'),gv=$('#gridView');
 const setView=mode=>{
  const isGrid=mode==='grid';
  av.hidden=isGrid;gv.hidden=!isGrid;
  ba.classList.toggle('on',!isGrid);ba.setAttribute('aria-pressed',!isGrid?'true':'false');
  bg.classList.toggle('on',isGrid);bg.setAttribute('aria-pressed',isGrid?'true':'false');
 };
 ba.addEventListener('click',()=>setView('arch'));
 bg.addEventListener('click',()=>setView('grid'));
}

/* ---------- optional family voice greeting ---------- */
function mountAudioGreeting(){
 const host=$('#audioBody');if(!host)return;
 if(!GREETING_AUDIO){
  host.innerHTML=`<div class="audio-fallback" role="note" aria-label="${tr('audioTitle')}"><div class="audio-icon-wrap" aria-hidden="true"><svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8"/></svg></div><span class="audio-badge">${tr('audioStatusPending')}</span><p>${tr('audioPending')}</p></div>`;
  return;
 }
 const prevAudio=host.querySelector('audio');
 if(prevAudio){
  const btn=host.querySelector('.audio-play');
  if(btn)btn.setAttribute('aria-label',prevAudio.paused?tr('audioPlay'):tr('audioPause'));
  const seek=host.querySelector('.audio-seek');if(seek)seek.setAttribute('aria-label',tr('audioSeek'));
  const sub=host.querySelector('.audio-sub');if(sub)sub.textContent=tr('audioSubReady');
  return;
 }
 host.innerHTML=`<div class="audio-ui"><div class="audio-controls"><button type="button" class="audio-play" id="audioPlay" aria-label="${tr('audioPlay')}"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></button><input type="range" class="audio-seek" id="audioSeek" min="0" max="100" value="0" aria-label="${tr('audioSeek')}"><span class="audio-time" id="audioTime">0:00</span></div><p class="audio-sub">${tr('audioSubReady')}</p><audio id="greetAudio" preload="none" src="${GREETING_AUDIO}"></audio></div>`;
 const au=$('#greetAudio'),playBtn=$('#audioPlay'),seek=$('#audioSeek'),timeEl=$('#audioTime');
 const fmtT=s=>{if(!isFinite(s))return'0:00';const m=Math.floor(s/60),sec=Math.floor(s%60);return`${m}:${String(sec).padStart(2,'0')}`};
 const syncIcon=()=>{const paused=au.paused;playBtn.setAttribute('aria-label',paused?tr('audioPlay'):tr('audioPause'));playBtn.innerHTML=paused?'<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>':'<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>'};
 playBtn.addEventListener('click',()=>{if(au.paused)au.play().catch(()=>{});else au.pause()});
 au.addEventListener('play',syncIcon);au.addEventListener('pause',syncIcon);au.addEventListener('ended',syncIcon);
 au.addEventListener('timeupdate',()=>{if(au.duration){seek.value=(au.currentTime/au.duration)*100;timeEl.textContent=fmtT(au.currentTime)}});
 seek.addEventListener('input',()=>{if(au.duration)au.currentTime=(seek.value/100)*au.duration});
}

/* ---------- accessible full-screen lightbox ---------- */
let lbIdx=0,lbTrigger=null;
function renderLightbox(){
 const item=GALLERY[lbIdx],frame=$('#lbFrame'),src=$('#lbWebp'),img=$('#lbImg');
 frame.classList.add('loading');
 src.srcset=`${item.srcFull} 900w, ${item.src500} 500w`;
 img.src=item.fallback;
 img.alt=tr(item.altKey);
 $('#lbCap').textContent=tr(item.captionKey);
 $('#lbCount').textContent=`${toDeva(lbIdx+1)} / ${toDeva(GALLERY.length)}`;
 if(img.complete&&img.naturalWidth>0)frame.classList.remove('loading');
}
function openLightbox(idx,trigger){
 const dlg=$('#lightbox');if(!dlg)return;
 lbIdx=((idx%GALLERY.length)+GALLERY.length)%GALLERY.length;
 lbTrigger=trigger||document.activeElement;
 renderLightbox();
 if(!dlg.open)dlg.showModal();
 $('#lbClose').focus({preventScroll:true});
 announce(`${lbIdx+1} / ${GALLERY.length}: ${tr(GALLERY[lbIdx].captionKey)}`);
}
function closeLightbox(){const dlg=$('#lightbox');if(dlg&&dlg.open)dlg.close()}
function stepLightbox(dir){lbIdx=((lbIdx+dir)%GALLERY.length+GALLERY.length)%GALLERY.length;renderLightbox();announce(`${lbIdx+1} / ${GALLERY.length}: ${tr(GALLERY[lbIdx].captionKey)}`)}
function initLightbox(){
 const dlg=$('#lightbox'),img=$('#lbImg'),frame=$('#lbFrame');if(!dlg)return;
 img.addEventListener('load',()=>frame.classList.remove('loading'));
 img.addEventListener('error',()=>frame.classList.remove('loading'));
 $('#lbClose').addEventListener('click',closeLightbox);
 $('#lbPrev').addEventListener('click',()=>stepLightbox(-1));
 $('#lbNext').addEventListener('click',()=>stepLightbox(1));
 dlg.addEventListener('click',e=>{if(e.target===dlg)closeLightbox()});
 dlg.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'){e.preventDefault();stepLightbox(1)}
  else if(e.key==='ArrowLeft'){e.preventDefault();stepLightbox(-1)}
 });
 dlg.addEventListener('close',()=>{if(lbTrigger&&document.contains(lbTrigger))lbTrigger.focus({preventScroll:true})});
 let sx=null;
 const st=$('#lbStage');
 st.addEventListener('pointerdown',e=>{sx=e.clientX});
 st.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>40)stepLightbox(dx<0?1:-1)});
 st.addEventListener('pointercancel',()=>{sx=null});
}

/* ---------- petals and gold dust ---------- */
let petalArt;
function makePetals(){petalArt=['#d8a7a0','#e9bfb8','#fffdf4','#f4e8d0'].map(col=>{const[c,x]=cv(20,24);x.beginPath();x.moveTo(10,2);x.bezierCurveTo(22,6,18,22,10,22);x.bezierCurveTo(2,22,-2,6,10,2);x.fillStyle=col;x.fill();x.strokeStyle='rgba(150,100,80,.3)';x.stroke();return c});
 petalArt.push(jas(10),jas(8));const[c,x]=cv(8,8);ell(x,4,4,3,3,0,'#d9ad4c');ell(x,3,3,1.2,1.2,0,'#fff3c4');petalArt.push(c)}
function fling(src,frames,dur,delay){if(reduceMotion.matches)return;const c=document.createElement('canvas');c.width=src.width;c.height=src.height;c.getContext('2d').drawImage(src,0,0);c.style.width=src.w+'px';c.style.height=src.h+'px';c.style.opacity=0;$('#petals').appendChild(c);
 c.animate(frames,{duration:dur,delay,easing:'linear',fill:'forwards'});setTimeout(()=>c.remove(),dur+delay+100)}
function shower(n){if(reduceMotion.matches)return;const W=innerWidth,H=innerHeight;for(let i=0;i<n;i++){const x=R(W),s=R(1.3,.7),dx=R(90,-90);
 fling(petalArt[i%6],[{transform:`translate(${x}px,-30px) rotate(0deg) scale(${s})`,opacity:1},{transform:`translate(${x+dx}px,${H*.5}px) rotate(${R(300,-300)}deg) scale(${s},${s*.5})`,opacity:1},{transform:`translate(${x-dx*.3}px,${H+30}px) rotate(${R(600,-600)}deg) scale(${s})`,opacity:.7}],R(5500,3200),R(1800))}}
function burst(el){if(reduceMotion.matches)return;const b=el.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+150;for(let i=0;i<46;i++){const a=R(TAU),d=R(190,60),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.8;
 fling(petalArt[i%2?6:i%5],[{transform:`translate(${cx}px,${cy}px) scale(.3)`,opacity:1},{transform:`translate(${x}px,${y}px) scale(1.1) rotate(${R(200,-200)}deg)`,opacity:1,offset:.45},{transform:`translate(${x}px,${y+140}px) scale(.8) rotate(${R(400,-400)}deg)`,opacity:0}],R(2600,1700),0)}}

/* ---------- save the date scroll ---------- */
function buildScroll(){const c=$('#sc'),w=$('#clip').clientWidth,h=320;if(!w)return;c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);
 const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#eadcb7');g.addColorStop(.1,'#fdf8ea');g.addColorStop(.9,'#fdf8ea');g.addColorStop(1,'#eadcb7');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='#b8892f';x.lineWidth=2;x.strokeRect(10,14,w-20,h-28);x.lineWidth=.8;x.strokeRect(20,24,w-40,h-48);
 for(let px=26;px<w-20;px+=16)for(const py of[19,h-19]){x.beginPath();x.arc(px,py,4.5,0,Math.PI,py>h/2);x.stroke()}
 for(let py=34;py<h-30;py+=16)for(const px of[15,w-15]){x.beginPath();x.arc(px,py,4.5,-Math.PI/2,Math.PI/2,px>w/2);x.stroke()}
 const s=spray(86,false);[[2,6,0],[w-2,6,90],[w-2,h-6,180],[2,h-6,270]].forEach(([px,py,a])=>{x.save();x.translate(px,py);x.rotate(a*Math.PI/180);x.drawImage(s,0,0,86,86);x.restore()})}
let shown=false,pulled=0;
function setScroll(p,anim){const trs=anim&&!reduceMotion.matches?'transform 1.6s cubic-bezier(.3,.7,.2,1)':'none',y=(p-1)*320;
 for(const[s,v] of[['#clip',y],['#paper',-y],['#roll',p*312],['#tas',p*312+14]]){const e=$(s);e.style.transition=trs;e.style.transform=`translateY(${v}px)`}
 $('#pullTxt').style.opacity=p>.02?0:1;$('#hand').style.display=p>.02?'none':''}
function reveal(){if(shown)return;shown=true;const t=$('#tas');t.setAttribute('aria-expanded','true');t.setAttribute('aria-label',tr('tasselAriaDone'));t.disabled=true;setScroll(1,true);announce(tr('tasselAnnounce'));if(!reduceMotion.matches)setTimeout(()=>burst($('#rodw')),1100)}
function dragScroll(){
 const t=$('#tas');let y0=null;
 t.addEventListener('pointerdown',e=>{if(shown)return;y0=e.clientY;pulled=0;try{t.setPointerCapture(e.pointerId)}catch(_){}});
 t.addEventListener('pointermove',e=>{if(y0===null||shown)return;pulled=Math.max(0,e.clientY-y0);setScroll(Math.min(1,pulled/300),false)});
 const up=()=>{if(y0===null)return;y0=null;if(pulled<8||pulled>60)reveal();else setScroll(0,true)};
 const cancel=()=>{if(y0===null)return;y0=null;pulled=0;if(!shown)setScroll(0,true)};
 t.addEventListener('pointerup',up);
 t.addEventListener('pointercancel',cancel);
 t.addEventListener('click',e=>{if(e.detail===0)reveal()});
}

let cdTimer=null;
function countdown(){
 let s=Math.max(0,Math.floor((Date.parse('2027-01-24T15:00:00+05:30')-Date.now())/1000));
 const el=$('#cd');if(!el)return;
 if(!s){el.textContent=tr('cdDone');if(cdTimer){clearInterval(cdTimer);cdTimer=null}return}
 const v=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
 const units=tr('cdUnits');
 el.innerHTML=v.map((n,i)=>`<div>${toDeva(String(n).padStart(2,'0'))}<span>${units[i]}</span></div>`).join('<i>·</i>')
}

/* ---------- share & downloadable poster ---------- */
async function shareInvitation(){
 const msgEl=$('#shareMsg');
 const data={title:tr('pageTitle'),text:tr('shareText'),url:SITE_URL};
 if(navigator.share){
  try{await navigator.share(data);showMsg(msgEl,tr('shareOk'));announce(tr('shareOk'));return}
  catch(e){if(e&&e.name==='AbortError')return}
 }
 const ok=await copyText(`${data.text}\n${SITE_URL}`);
 const msg=ok?tr('shareCopied'):tr('shareFail');
 showMsg(msgEl,msg);announce(msg);
}
function loadImage(src){return new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src})}
async function downloadPoster(){
 const btn=$('#posterBtn'),msgEl=$('#shareMsg');
 btn.disabled=true;btn.textContent=tr('posterCreating');
 try{
  const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0f0e0b');bg.addColorStop(.5,'#0a0a09');bg.addColorStop(1,'#091713');x.fillStyle=bg;x.fillRect(0,0,W,H);
  x.strokeStyle='#c9a24b';x.lineWidth=14;x.strokeRect(36,36,W-72,H-72);
  x.strokeStyle='#0d4a3a';x.lineWidth=4;x.strokeRect(58,58,W-116,H-116);
  const sp=spray(220,true);
  [[58,58,0],[W-58,58,90],[W-58,H-58,180],[58,H-58,270]].forEach(([px,py,ang])=>{x.save();x.translate(px,py);x.rotate(ang*Math.PI/180);x.drawImage(sp,0,0,220,220);x.restore()});
  x.textAlign='center';x.fillStyle='#c8bfa9';x.font='700 28px Lato,LatoFB,sans-serif';x.fillText('TWO FAMILIES, ONE BEAUTIFUL UNION',W/2,190);
  x.fillStyle='#e4c578';x.font='700 98px "Cormorant Garamond",SerifFB,serif';x.fillText('Neha Jasud',W/2,318);
  x.fillStyle='#c9a24b';x.font='italic 500 68px "Cormorant Garamond",SerifFB,serif';x.fillText('&',W/2,390);
  x.fillStyle='#e4c578';x.font='700 98px "Cormorant Garamond",SerifFB,serif';x.fillText('Vikram Mahale',W/2,478);
  x.fillStyle='#f5efe0';x.font='italic 500 32px "Cormorant Garamond",SerifFB,serif';
  x.fillText('Neha · Daughter of Vitthal & Meera Jasud',W/2,542);
  x.fillText('Vikram · Son of Vilas & Manisha Mahale',W/2,588);
  const im=await loadImage(GALLERY[0].srcFull)||await loadImage(GALLERY[0].fallback);
  if(im){
   const pw=540,ph=740,px=(W-pw)/2,py=640;
   const p=new Path2D(archPath(pw,ph,170));
   x.save();x.translate(px,py);x.clip(p);
   const scale=Math.max(pw/im.width,ph/im.height),sw=pw/scale,sh=ph/scale;
   x.drawImage(im,(im.width-sw)/2,(im.height-sh)/4,sw,sh,0,0,pw,ph);
   x.restore();
   x.save();x.translate(px,py);x.strokeStyle='#c9a24b';x.lineWidth=8;x.stroke(p);x.strokeStyle='#2e8b6e';x.lineWidth=2;x.stroke(p);x.restore();
  }
  x.fillStyle='#e4c578';x.font='700 48px "Cormorant Garamond",SerifFB,serif';x.fillText('Sunday, 24 January 2027',W/2,1455);
  x.fillStyle='#c9a24b';x.font='700 34px Lato,LatoFB,sans-serif';x.fillText('PHERAS · 3:00 PM IST',W/2,1508);
  x.fillStyle='#f5efe0';x.font='600 40px "Cormorant Garamond",SerifFB,serif';x.fillText('Mayur Lawns, Shirur',W/2,1566);
  const qr=await loadImage('assets/icons/invite-qr.png');
  if(qr){
   const qs=190,qx=(W-qs)/2,qy=1608;
   x.fillStyle='#faf6ec';x.fillRect(qx-10,qy-10,qs+20,qs+20);
   x.strokeStyle='#c9a24b';x.lineWidth=3;x.strokeRect(qx-10,qy-10,qs+20,qs+20);
   x.drawImage(qr,qx,qy,qs,qs);
  }
  x.fillStyle='#c8bfa9';x.font='400 22px Lato,LatoFB,sans-serif';x.fillText('With love, the Jasud & Mahale families',W/2,1842);
  const url=c.toDataURL('image/png');
  const a=document.createElement('a');a.href=url;a.download='neha-vikram-wedding-poster.png';document.body.appendChild(a);a.click();a.remove();
  showMsg(msgEl,tr('posterDone'));announce(tr('posterDone'));
 }catch(e){
  showMsg(msgEl,tr('posterFail'));announce(tr('posterFail'));
 }finally{
  btn.disabled=false;btn.textContent=tr('posterBtn');
 }
}

/* ---------- corners, lanterns, parallax ---------- */
const corners=[],lans=[];
let midLeft=null,midRight=null;
function buildDeco(){const d=$('#deco'),vh=innerHeight;
 const add=(css,s,rot,roses,rate)=>{const b=document.createElement('div');b.className='cn';b.style.cssText=css+`width:${s}px;height:${s}px`;const w=document.createElement('div');w.style.cssText=`width:100%;height:100%;transform:rotate(${rot}deg)`;const c=spray(s,roses);c.style.transformOrigin='0 0';c.style.animationDelay=-R(6)+'s';w.appendChild(c);b.appendChild(w);d.appendChild(b);corners.push([b,rate]);return b};
 add('left:-26px;top:-26px;',128,0,true,-.012);add('right:-26px;top:-26px;',112,90,false,-.02);
 add('left:-30px;bottom:-30px;',120,270,false,.016);add('right:-34px;bottom:14px;',104,180,true,.024);
 midLeft=add(`left:-52px;top:${vh*.46}px;`,88,315,false,.05);
 midRight=add(`right:-52px;top:${vh*.62}px;`,88,135,false,-.05);
 [[9,30],[82,18]].forEach(([px,len],i)=>{const l=document.createElement('div');l.className='lan';l.style.left=px+'%';l.innerHTML=lantern(len);d.appendChild(l);lans.push({el:l,a:i?3:-3,v:0,i})})}
const lantern=len=>`<svg aria-hidden="true" viewBox="0 0 34 ${len+56}" width="34" height="${len+56}"><path d="M17 0V${len}" stroke="#9a6d1d" stroke-width="1.5" stroke-dasharray="3 1.5"/><g transform="translate(0 ${len})"><path d="M7 14Q17-4 27 14Z" fill="#b8892f"/><ellipse cx="17" cy="28" rx="6" ry="10" fill="#ffd978"/><path d="M7 14H27L30 30L23 44H11L4 30ZM17 14V44M5 29H29" fill="rgba(255,214,110,.28)" stroke="#8a611a" stroke-width="1.6"/><path d="M11 44H23L17 52Z" fill="#b8892f"/></g></svg>`;
let lastY=0,lastT=0,rafId=null,opened=false,ready=false;
function loop(t){if(!opened||document.hidden||reduceMotion.matches){rafId=null;return}
 const y=scrollY,dy=Math.max(-60,Math.min(60,y-lastY)),dt=Math.min(.05,(t-lastT)/1000||.016);lastY=y;lastT=t;
 for(const l of lans){l.v+=(-l.a*14-l.v*1.4)*dt+dy*(l.i?-.7:.7);l.a=Math.max(-22,Math.min(22,l.a+l.v*dt));l.el.style.transform=`rotate(${(l.a+Math.sin(t/900+l.i*2)*2.2).toFixed(2)}deg)`}
 for(const[el,r] of corners)el.style.transform=`translate3d(0,${(Math.sin(y/260)*r*700).toFixed(1)}px,0)`;
 rafId=requestAnimationFrame(loop)}
function syncLoop(){
 document.body.classList.toggle('tab-hidden',document.hidden);
 if(opened&&!document.hidden&&!reduceMotion.matches){if(rafId===null){lastT=0;lastY=scrollY;rafId=requestAnimationFrame(loop)}}
 else if(rafId!==null){cancelAnimationFrame(rafId);rafId=null}
}
document.addEventListener('visibilitychange',syncLoop);
reduceMotion.addEventListener('change',syncLoop);

/* ---------- sequence ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const show=s=>$(s).classList.add('in');
async function typeName(id){
 const e=$(id);
 const whole=e.querySelector('.whole');
 if(whole){whole.classList.add('on');if(!reduceMotion.matches)await wait(450);return}
 const chs=e.querySelectorAll('.ch');
 if(reduceMotion.matches){chs.forEach(s=>s.classList.add('on'));return}
 for(const s of chs){s.classList.add('on');await wait(80)}
 await wait(300);
}
async function intro(){if(reduceMotion.matches){['#medal','.tf','#p1','#amp','#p2','#inv','#when','#down'].forEach(show);$$('.name .ch,.name .whole').forEach(s=>s.classList.add('on'));return}show('#medal');await wait(250);show('.tf');await wait(500);await typeName('#n1');show('#p1');await wait(400);show('#amp');await wait(400);await typeName('#n2');show('#p2');await wait(450);show('#inv');await wait(350);show('#when');await wait(450);show('#down')}
let opening=false;
const openTimers=[],openAnims=[];
const queueOpen=(fn,ms)=>{const id=setTimeout(fn,ms);openTimers.push(id);return id};
function finishOpening(skipped=false){
 if(opened)return;
 opened=true;opening=false;
 openTimers.forEach(clearTimeout);openTimers.length=0;
 openAnims.forEach(a=>{try{a.cancel()}catch(_){}});openAnims.length=0;
 removeEventListener('pointermove',onOpenMove);
 const o=$('#open'),nw=$('#navWrap'),om=$('#openMotes');
 if(om)om.textContent='';
 if(nw)nw.setAttribute('aria-hidden','false');
 document.body.classList.add('opened');
 document.body.classList.remove('locked');
 if(o)o.remove();
 window.scrollTo(0,0);
 const ht=$('#heroTitle');if(ht)ht.focus({preventScroll:true});
 if(skipped)announce(tr('skippedAnnounce'));
 intro();syncLoop();
}
function skipOpening(){
 if(opened)return;
 finishOpening(true);
}
function openBox(){
 if(!ready||opening||opened)return;
 opening=true;
 const o=$('#open'),envBtn=$('#envTrigger'),openBtn=$('#openBtn'),skipBtn=$('#skipBtn');
 if(envBtn){envBtn.disabled=true;envBtn.setAttribute('aria-disabled','true')}
 if(openBtn)openBtn.disabled=true;
 announce(tr('openingAnnounce'));
 if(reduceMotion.matches){finishOpening(false);return}
 // Stage 1: Wax seal reacts and fades; header & actions recede
 o.classList.add('is-opening');
 // Stage 2: Envelope flap rotates open in 3D perspective
 queueOpen(()=>{if(!opened)o.classList.add('flap-open')},320);
 // Stage 3: Decorative ivory & gold invitation card emerges + soft golden rays
 queueOpen(()=>{
  if(opened)return;
  o.classList.add('card-rise');
  document.querySelectorAll('#rays .ray').forEach((r,i)=>{
   const t=`rotate(${r.dataset.a}deg)`;
   openAnims.push(r.animate([{opacity:0,transform:t+' scaleY(.12)'},{opacity:.78,transform:t+' scaleY(1)'}],{duration:950,delay:i*60,fill:'forwards',easing:'ease-out'}));
  });
 },820);
 // Stage 4: Subtle floral petals & gold dust shower
 queueOpen(()=>{if(!opened)shower(30)},980);
 // Stage 5: Card lifts cleanly while warm ivory veil blooms
 queueOpen(()=>{
  if(opened)return;
  o.classList.add('card-reveal');
  const fl=$('#flash');
  if(fl)openAnims.push(fl.animate([{opacity:0},{opacity:1}],{duration:780,fill:'forwards',easing:'ease-in-out'}));
 },1750);
 // Stage 6: Smooth fade-out and cleanup into existing website
 queueOpen(()=>{
  if(opened)return;
  if(skipBtn)skipBtn.disabled=true;
  openAnims.push(o.animate([{opacity:1},{opacity:0}],{duration:520,fill:'forwards',easing:'ease-out'}));
 },2400);
 queueOpen(()=>{if(!opened)finishOpening(false)},2940);
}

function updateNet(){const b=$('#netBadge');if(!b)return;b.hidden=navigator.onLine}
function registerSW(){if('serviceWorker' in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').catch(()=>{})}}

/* ---------- Royal Fusion interactive flower effect ---------- */
const RF_PETAL_COLORS=['#fffdf6','#f5d0cc','#eac0ba','#f6ebda','#dfb0aa','#fffaf0'];
const RF_BLOSSOM_SVG='<svg aria-hidden="true" viewBox="0 0 64 64" width="56" height="56"><g opacity=".72" fill="#2c755e"><path d="M32 32C20 14 14 12 8 18C14 26 22 30 32 32Z"/><path d="M32 32C44 14 50 12 56 18C50 26 42 30 32 32Z"/><path d="M32 32C22 50 16 54 10 48C16 40 24 36 32 32Z"/><path d="M32 32C42 50 48 54 54 48C48 40 40 36 32 32Z"/></g><g fill="#f3ccc8" stroke="#c9938e" stroke-width=".7"><ellipse cx="32" cy="17" rx="7.5" ry="12"/><ellipse cx="32" cy="47" rx="7.5" ry="12"/><ellipse cx="17" cy="32" rx="12" ry="7.5"/><ellipse cx="47" cy="32" rx="12" ry="7.5"/></g><g fill="#fffaf2" stroke="#d9ad4c" stroke-width=".6" transform="rotate(45 32 32)"><ellipse cx="32" cy="19" rx="6" ry="10"/><ellipse cx="32" cy="45" rx="6" ry="10"/><ellipse cx="19" cy="32" rx="10" ry="6"/><ellipse cx="45" cy="32" rx="10" ry="6"/></g><circle cx="32" cy="32" r="6.2" fill="#e6be5c" stroke="#9a6d1d" stroke-width=".9"/><circle cx="32" cy="32" r="2.8" fill="#fff5cc"/></svg>';
function initRoyalFusion(){
 const host=document.createElement('div');
 host.id='fx';
 host.setAttribute('aria-hidden','true');
 document.body.appendChild(host);
 const MAX_BURSTS=6;
 let down=null;
 const spawn=(x,y)=>{
  if(reduceMotion.matches||document.hidden)return;
  while(host.childElementCount>=MAX_BURSTS)host.firstElementChild.remove();
  const burstEl=document.createElement('div');
  burstEl.className='rf-burst';
  burstEl.style.left=x+'px';
  burstEl.style.top=y+'px';
  const bloom=document.createElement('span');
  bloom.className='rf-bloom';
  bloom.innerHTML=RF_BLOSSOM_SVG;
  burstEl.appendChild(bloom);
  for(let i=0;i<6;i++){
   const p=document.createElement('span');
   p.className='rf-petal';
   const ang=(i*TAU/6)+R(.38,-.38);
   const dist=R(82,42);
   const tx=Math.cos(ang)*dist;
   const ty=Math.sin(ang)*dist+R(28,8);
   const r0=R(360,0);
   const r1=r0+R(190,90)*(i%2?1:-1);
   p.style.background=RF_PETAL_COLORS[i%RF_PETAL_COLORS.length];
   p.style.setProperty('--tx',tx.toFixed(1)+'px');
   p.style.setProperty('--ty',ty.toFixed(1)+'px');
   p.style.setProperty('--r0',r0.toFixed(0)+'deg');
   p.style.setProperty('--r1',r1.toFixed(0)+'deg');
   p.style.setProperty('--dur',R(1.22,.92).toFixed(2)+'s');
   p.style.setProperty('--del',R(.08,0).toFixed(2)+'s');
   burstEl.appendChild(p);
  }
  for(let i=0;i<5;i++){
   const s=document.createElement('span');
   s.className='rf-spark';
   const ang=(i*TAU/5)+R(.45,-.45);
   const dist=R(62,28);
   s.style.setProperty('--tx',(Math.cos(ang)*dist).toFixed(1)+'px');
   s.style.setProperty('--ty',(Math.sin(ang)*dist).toFixed(1)+'px');
   s.style.setProperty('--dur',R(.88,.64).toFixed(2)+'s');
   s.style.setProperty('--del',R(.1,0).toFixed(2)+'s');
   burstEl.appendChild(s);
  }
  host.appendChild(burstEl);
  setTimeout(()=>{if(burstEl.parentNode)burstEl.remove()},1350);
 };
 addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return;
  if(e.pointerType==='mouse'&&e.button!==0)return;
  down={x:e.clientX,y:e.clientY,id:e.pointerId};
 },{passive:true});
 addEventListener('pointercancel',e=>{
  if(down&&e.pointerId===down.id)down=null;
 },{passive:true});
 addEventListener('pointerup',e=>{
  if(!down||e.pointerId!==down.id)return;
  const dist=Math.hypot(e.clientX-down.x,e.clientY-down.y);
  down=null;
  if(dist<12)spawn(e.clientX,e.clientY);
 },{passive:true});
 reduceMotion.addEventListener('change',()=>{if(reduceMotion.matches)host.textContent=''});
}

/* ---------- ambient background video controller ---------- */
function initVideoBg(){
 const wrap=$('#videoBg'),vid=$('#shivaVideo');
 if(!wrap||!vid)return;
 const saveData=navigator.connection&&navigator.connection.saveData;
 const syncVideo=()=>{
  if(reduceMotion.matches||saveData){
   wrap.classList.add('video-static');
   wrap.classList.remove('video-ready');
   try{vid.pause()}catch(_){}
   return;
  }
  wrap.classList.remove('video-static');
  if(document.hidden){
   try{vid.pause()}catch(_){}
   return;
  }
  vid.muted=true;
  vid.playsInline=true;
  vid.loop=true;
  const p=vid.play();
  if(p&&typeof p.catch==='function')p.catch(()=>{});
 };
 vid.addEventListener('canplay',()=>{if(!reduceMotion.matches&&!saveData)wrap.classList.add('video-ready')});
 vid.addEventListener('playing',()=>{if(!reduceMotion.matches&&!saveData)wrap.classList.add('video-ready')});
 vid.addEventListener('error',()=>{wrap.classList.remove('video-ready')},true);
 const srcEl=vid.querySelector('source');
 if(srcEl)srcEl.addEventListener('error',()=>{wrap.classList.remove('video-ready')});
 document.addEventListener('visibilitychange',syncVideo);
 reduceMotion.addEventListener('change',syncVideo);
 syncVideo();
}

/* ---------- Light / Dark theme controller ---------- */
const THEME_KEY='nv_theme';
function readSavedTheme(){try{const v=localStorage.getItem(THEME_KEY);if(v==='light'||v==='dark')return v}catch(_){}return 'dark'}
let theme=readSavedTheme();
function syncThemeBtns(){
 const isLight=theme==='light';
 const lbl=isLight?tr('themeToDark'):tr('themeToLight');
 $$('.theme-btn').forEach(b=>{b.setAttribute('aria-pressed',isLight?'true':'false');b.setAttribute('aria-label',lbl);b.title=lbl});
}
function setTheme(next,silent=false){
 if(next!=='light'&&next!=='dark')return;
 theme=next;
 document.documentElement.dataset.theme=theme;
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.setAttribute('content',theme==='light'?'#fbf7ee':'#0a0a09');
 try{localStorage.setItem(THEME_KEY,theme)}catch(_){}
 syncThemeBtns();
 if(!silent)announce(theme==='light'?tr('themeAnnounceLight'):tr('themeAnnounceDark'));
}
function initTheme(){
 setTheme(theme,true);
 $$('.theme-btn').forEach(b=>b.addEventListener('click',()=>setTheme(theme==='dark'?'light':'dark')));
}

function init(){
 initTheme();initVideoBg();marbleC();buildOpen();makePetals();buildMotes();initRoyalFusion();initLightbox();initNav();initGalleryToggle();
 $$('.lang-btn').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.lang)));
 setLang(lang,true);
 $('#envTrigger').addEventListener('click',openBox);
 $('#openBtn').addEventListener('click',openBox);
 $('#skipBtn').addEventListener('click',skipOpening);
 $('#down').addEventListener('click',()=>{$('#save').scrollIntoView({behavior:reduceMotion.matches?'auto':'smooth'})});
 addEventListener('online',updateNet);addEventListener('offline',updateNet);updateNet();
 registerSW();
}
function marbleC(){const c=document.createElement('canvas');c.id='marble';document.body.prepend(c);marble(c)}
async function load(){
 const heroImg=await loadImage(HERO_SRC)||await loadImage(GALLERY[0].fallback);
 const fonts=Promise.all(['500 20px "Cormorant Garamond"','700 20px "Cormorant Garamond"','italic 500 20px "Cormorant Garamond"','400 14px Lato','700 14px Lato','700 20px SerifFB','400 14px LatoFB'].map(f=>document.fonts.load(f).catch(()=>{})));
 await Promise.all([Promise.race([fonts,wait(3000)]),wait(reduceMotion.matches?0:900)]);
 if(heroImg){const c=document.createElement('canvas');c.width=420;c.height=Math.round(420*heroImg.height/heroImg.width);c.getContext('2d').drawImage(heroImg,0,0,c.width,c.height);try{$('#heroBg').src=soften(c,4).toDataURL('image/jpeg',.82)}catch(e){$('#heroBg').src=HERO_SRC;$('#heroBg').style.filter='blur(8px)'}}
 layoutHero();buildDeco();buildScroll();setScroll(0,false);dragScroll();
 festCar=carousel($('#fs'),$('#fd'),FUN,funCard,205,tr('festTitle'));
 storyCar=carousel($('#ps'),$('#pd'),GALLERY,photoCard,190,tr('galleryLabel'));
 buildEditorialGrid();
 $('#psPrev').addEventListener('click',()=>storyCar.prev());
 $('#psNext').addEventListener('click',()=>storyCar.next());
 const rc=$('#rc');[['left:-8px;bottom:-8px',270],['right:-8px;top:-8px',90]].forEach(([p,a])=>{const w=document.createElement('div');w.className='bloom';w.setAttribute('aria-hidden','true');w.style.cssText=p;const s=spray(96,true);s.style.cssText=`width:96px;height:96px;transform:rotate(${a}deg)`;w.appendChild(s);rc.appendChild(w)});
 for(let i=0;i<22;i++){const s=document.createElement('i');s.className='spark';s.setAttribute('aria-hidden','true');s.style.cssText=`left:${R(94,3)}%;top:${R(92,4)}%;animation-delay:${-R(2.4)}s`;rc.appendChild(s)}
 $('#glows').innerHTML=[0,1,2].map(i=>`<div class="lg"><i style="animation-delay:${-i}s"></i>${lantern(20).replace('width="34" height="76"','')}</div>`).join('');
 countdown();if($('#cd').textContent!==tr('cdDone'))cdTimer=setInterval(countdown,1000);
 $('#copy').onclick=async()=>{const b=$('#copy'),msgEl=$('#copyMsg'),t='Mayur Lawns, Shirur';const ok=await copyText(t);b.textContent=ok?tr('addrCopied'):tr('copyAddr');showMsg(msgEl,ok?tr('addrCopiedMsg'):tr('addrFail'));announce(ok?tr('addrCopiedMsg'):tr('addrFail'));setTimeout(()=>{b.textContent=tr('copyAddr')},2500)};
 $('#shareBtn').addEventListener('click',shareInvitation);
 $('#copyLinkBtn').addEventListener('click',async()=>{const msgEl=$('#shareMsg');const ok=await copyText(SITE_URL);const msg=ok?tr('linkCopied'):tr('linkFail');showMsg(msgEl,msg);announce(msg)});
 $('#posterBtn').addEventListener('click',downloadPoster);
 $('#printBtn').addEventListener('click',()=>window.print());
 mountAudioGreeting();
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.15});
 $$('.rv:not(.h),#mapw,#rc').forEach(e=>io.observe(e));
 const po=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('paused',!e.isIntersecting)));
 $$('section').forEach(e=>po.observe(e));
 let lw=innerWidth,rt=null;
 addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const changed=Math.abs(innerWidth-lw)>2;if(changed){lw=innerWidth;marble($('#marble'));buildScroll();layoutHero()}else if(scrollY<50)layoutHero();if($('#open'))marble($('#openBg'),true);if(midLeft)midLeft.style.top=innerHeight*.46+'px';if(midRight)midRight.style.top=innerHeight*.62+'px'},150)});
 ready=true;
 const o=$('#open'),envBtn=$('#envTrigger'),openBtn=$('#openBtn');
 if(o)o.classList.add('is-ready');
 if(envBtn){envBtn.removeAttribute('aria-disabled');envBtn.classList.add('ready')}
 if(openBtn)openBtn.disabled=false;
 $('#loader').classList.add('ready');
 announce(tr('inviteReady'))
}
init();load();
