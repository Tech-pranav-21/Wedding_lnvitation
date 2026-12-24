const PHOTO="assets/images/couple-1.jpg",CROPS=[PHOTO,"assets/images/couple-2.jpg"];
const $=s=>document.querySelector(s),TAU=Math.PI*2;
let seed=7;const R=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(seed/2147483647)*(a-b)};
const cv=(w,h,s=2)=>{const c=document.createElement('canvas');c.width=w*s;c.height=h*s;const x=c.getContext('2d');x.scale(s,s);c.w=w;c.h=h;return[c,x]};
const ell=(x,cx,cy,rx,ry,rot,fill)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,rot,0,TAU);x.fillStyle=fill;x.fill()};
/* cheap blur that works in every browser: shrink then enlarge */
function soften(src,k){let c=src;const steps=[Math.sqrt(k),k];for(const f of steps){const d=document.createElement('canvas');d.width=Math.max(2,src.width/f);d.height=Math.max(2,src.height/f);const g=d.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,d.width,d.height);c=d}
 const o=document.createElement('canvas');o.width=src.width;o.height=src.height;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,o.width,o.height);o.w=src.w;o.h=src.h;return o}

/* ---------- flowers ---------- */
function rose(r){const[c,x]=cv(r*2,r*2);x.translate(r,r);ell(x,1,3,r*.95,r*.95,0,'rgba(120,95,60,.14)');
 for(let ring=0;ring<5;ring++){const n=ring<2?6:5,rr=r*(1-ring*.17),off=ring*.7;
  for(let i=0;i<n;i++){const a=off+i*TAU/n;x.save();x.rotate(a);const g=x.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,'#e3bcae');g.addColorStop(.55,'#fbf3e6');g.addColorStop(1,'#fffefa');
   x.beginPath();x.moveTo(0,0);x.bezierCurveTo(rr*.3,-rr*.8,rr*1.05,-rr*.6,rr*.96,0);x.bezierCurveTo(rr*1.05,rr*.6,rr*.3,rr*.8,0,0);x.fillStyle=g;x.fill();x.strokeStyle='rgba(176,146,96,.45)';x.lineWidth=.8;x.stroke();x.restore()}}
 for(let i=0;i<4;i++){x.beginPath();x.arc(0,0,r*.05*(i+1),i*1.7,i*1.7+4);x.strokeStyle='#c9ab72';x.lineWidth=1;x.stroke()}return c}
function jas(r){const[c,x]=cv(r*2,r*2);x.translate(r,r);for(let i=0;i<6;i++){x.save();x.rotate(i*TAU/6);ell(x,r*.55,0,r*.45,r*.22,0,'#fffdf6');x.strokeStyle='rgba(150,135,95,.55)';x.lineWidth=.6;x.stroke();x.restore()}ell(x,0,0,r*.17,r*.17,0,'#e8c25a');return c}
function leaf(x,px,py,a,len,col){x.save();x.translate(px,py);x.rotate(a);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(len*.5,-len*.38,len,0);x.quadraticCurveTo(len*.5,len*.38,0,0);x.fillStyle=col;x.fill();x.beginPath();x.moveTo(0,0);x.lineTo(len*.9,0);x.strokeStyle='rgba(255,255,230,.45)';x.lineWidth=.8;x.stroke();x.restore()}
/* spray growing from the top-left corner */
function spray(size,roses){const[c,x]=cv(size,size);const put=(f,px,py)=>x.drawImage(f,px-f.w/2,py-f.h/2,f.w,f.h);
 for(const[ex,ey] of[[.92,.2],[.22,.92],[.62,.55]]){x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(size*ex*.6,size*ey*.2,size*ex,size*ey);x.strokeStyle='#4d7a5e';x.lineWidth=1.6;x.stroke();
  for(let t=.2;t<1;t+=.13){const px=2*(1-t)*t*size*ex*.6+t*t*size*ex,py=2*(1-t)*t*size*ey*.2+t*t*size*ey,a=Math.atan2(ey,ex);leaf(x,px,py,a+(R()>.5?1:-1)*R(1.2,.6),R(size*.15,size*.08),R()>.5?'#3f7358':'#6f9a78');
   if(t>.4){const j=jas(size*R(.055,.035));put(j,px+R(12,-12),py+R(12,-12))}}
  ell(x,size*ex,size*ey,size*.018,size*.032,-.7,'#fffaf0')}
 if(roses){put(rose(size*.17),size*.2,size*.18);put(rose(size*.11),size*.44,size*.12);put(rose(size*.095),size*.11,size*.45)}
 else for(let i=0;i<9;i++)put(jas(size*R(.085,.05)),R(size*.36,size*.04),R(size*.36,size*.04));
 return c}

/* ---------- marble ---------- */
function marble(c){const w=innerWidth,h=innerHeight;c.width=w*1.5;c.height=h*1.5;const x=c.getContext('2d');x.scale(1.5,1.5);x.fillStyle='#fbf8f1';x.fillRect(0,0,w,h);
 for(let i=0;i<9;i++){const g=x.createRadialGradient(R(w),R(h),0,R(w),R(h),R(h*.5,100));g.addColorStop(0,i%2?'rgba(216,190,150,.13)':'rgba(150,160,150,.10)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
 for(let v=0;v<11;v++){let px=R(w),py=-20,a=R(2.2,.9);x.beginPath();x.moveTo(px,py);while(py<h&&px>-30&&px<w+30){a+=R(.5,-.5);a=Math.max(.3,Math.min(2.8,a));px+=Math.cos(a)*22;py+=Math.sin(a)*22;x.lineTo(px,py)}x.strokeStyle=v%4==0?'rgba(184,137,47,.16)':'rgba(130,125,115,.11)';x.lineWidth=R(2,.4);x.stroke()}}

/* ---------- the box ---------- */
function lacquer(c,w,h){c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0e6e58');g.addColorStop(.45,'#0b5d4b');g.addColorStop(.6,'#178a6e');g.addColorStop(1,'#053a2e');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='#d9ad4c';x.lineWidth=4;x.strokeRect(2,2,w-4,h-4);x.lineWidth=1;x.strokeRect(9,9,w-18,h-18);
 const long=Math.max(w,h),short=Math.min(w,h);x.save();if(h>w){x.translate(w,0);x.rotate(Math.PI/2)}
 for(let i=30;i<long-15;i+=38){x.beginPath();x.moveTo(i,short/2-13);x.quadraticCurveTo(i+4,short/2-4,i+13,short/2);x.quadraticCurveTo(i+4,short/2+4,i,short/2+13);x.quadraticCurveTo(i-4,short/2+4,i-13,short/2);x.quadraticCurveTo(i-4,short/2-4,i,short/2-13);x.stroke();ell(x,i,short/2,2.5,2.5,0,'#f3d88f')}x.restore()}
function lid(){const c=$('#lid'),w=250,h=190;c.width=w*3;c.height=h*3;const x=c.getContext('2d');x.scale(3,3);
 const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fffdf4');g.addColorStop(1,'#e7d6ad');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.globalCompositeOperation='destination-out';
 for(let row=0,py=24;py<h-18;py+=17,row++)for(let px=24+(row%2)*8.5;px<w-20;px+=17){x.beginPath();x.moveTo(px,py-7);x.quadraticCurveTo(px+2,py-2,px+7,py);x.quadraticCurveTo(px+2,py+2,px,py+7);x.quadraticCurveTo(px-2,py+2,px-7,py);x.quadraticCurveTo(px-2,py-2,px,py-7);x.fill()}
 x.globalCompositeOperation='source-over';
 x.strokeStyle='#0b5d4b';x.lineWidth=11;x.strokeRect(5.5,5.5,w-11,h-11);x.strokeStyle='#d9ad4c';x.lineWidth=2.5;x.strokeRect(1.5,1.5,w-3,h-3);x.strokeRect(12,12,w-24,h-24)}
function buildOpen(){
 marble($('#openBg'));lid();lacquer($('#fr'),250,78);lacquer($('#lf'),78,190);lacquer($('#rt'),78,190);
 const W=innerWidth,H=innerHeight;
 const place=(layer,list,blur)=>{for(const[fx,fy,s,rot,ro] of list){let c=spray(s,ro);c=soften(c,blur);c.style.cssText=`width:${s}px;height:${s}px;left:${fx*W+30-s/2}px;top:${fy*H+30-s/2}px;transform:rotate(${rot}deg)`;$(layer).appendChild(c)}};
 place('#back',[[.12,.27,210,0,true],[.9,.31,190,95,true],[.14,.73,190,-80,false],[.9,.72,210,185,true]],3.5);
 place('#front',[[.04,.04,230,0,true],[.98,.98,260,180,true],[.02,.97,180,-90,false],[.98,.03,170,90,false]],6);
 $('#box').style.setProperty('--bs',Math.min(1.25,W/330,H/640));
 for(const a of[-44,-22,0,22,44]){const d=document.createElement('div');d.className='ray';d.style.transform=`rotate(${a}deg)`;d.dataset.a=a;$('#rays').appendChild(d)}}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const announce=msg=>{const s=$('#status');if(!s)return;s.textContent='';requestAnimationFrame(()=>{s.textContent=msg})};
const onOpenMove=e=>{if(!$('#open')||reduceMotion.matches)return;const dx=e.clientX/innerWidth-.5,dy=e.clientY/innerHeight-.5;$('#back').style.transform=`translate(${dx*-14}px,${dy*-14}px)`;$('#front').style.transform=`translate(${dx*26}px,${dy*26}px)`};
addEventListener('pointermove',onOpenMove);

/* ---------- Mughal arch outline ---------- */
function archPath(w,h,a){const P=[[0,a],[0,a*.42],[w*.27,a*.34],[w/2,0]],B=t=>{const u=1-t;return[0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])};
 const L=[0,.25,.5,.75,1].map(B),cps=[];for(let i=0;i<4;i++){const[x0,y0]=L[i],[x1,y1]=L[i+1],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy);cps.push([(x0+x1)/2+dy/l*l*.2,(y0+y1)/2-dx/l*l*.2])}
 const f=n=>n.toFixed(1);let d=`M0 ${h}L0 ${f(a)}`;for(let i=0;i<4;i++)d+=`Q${f(Math.max(0,cps[i][0]))} ${f(cps[i][1])} ${f(L[i+1][0])} ${f(L[i+1][1])}`;
 for(let i=3;i>=0;i--)d+=`Q${f(w-Math.max(0,cps[i][0]))} ${f(cps[i][1])} ${f(w-L[i][0])} ${f(L[i][1])}`;return d+`L${w} ${h}Z`}
const edge=(w,h,a,col)=>`<path d="${archPath(w,h,a)}" fill="none" stroke="${col}" stroke-width="6"/><path d="${archPath(w,h,a)}" fill="none" stroke="#d9ad4c" stroke-width="2"/>`;
function layoutHero(){document.documentElement.style.setProperty('--vh',innerHeight+'px');const a=$('#arch'),w=a.clientWidth,h=a.clientHeight;if(!w)return;
 $('#archClip').style.clipPath=$('#archClip').style.webkitClipPath=`path('${archPath(w,h,w*.34)}')`;
 $('#archLine').innerHTML=`<path d="${archPath(w,h,w*.34)}" fill="none" stroke="#b8892f" stroke-width="2"/><g transform="translate(6 7)"><path d="${archPath(w-12,h-13,w*.33)}" fill="none" stroke="#b8892f" stroke-width=".8"/></g>`}

/* ---------- function scenes (painted once) ---------- */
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
function carousel(stage,dots,items,make,spread,label){const n=items.length,copies=n===1?1:(n<3?2:1),cards=[];let pos=0;
 if(n>1){stage.setAttribute('role','region');stage.setAttribute('aria-roledescription','carousel');stage.setAttribute('aria-label',label);stage.setAttribute('tabindex','0')}else{stage.classList.add('single')}
 for(let k=0;k<n*copies;k++){const el=make(items[k%n],k%n);el.classList.add('card');if(k>=n)el.dataset.dup='1';stage.appendChild(el);cards.push(el)}
 const N=cards.length;
 function draw(){const activeIdx=((pos%n)+n)%n;cards.forEach((el,i)=>{let d=((i-pos)%N+N)%N;if(d>N/2)d-=N;const a=Math.abs(d),far=a>1.5,isAct=a<.5;
   const jump=el._d!==undefined&&Math.abs(d-el._d)>1.5;el.style.transition=jump?'none':'';el._d=d;
   el.style.transform=`translateX(${d*spread}px) translateZ(${-a*170}px) rotateY(${-d*24}deg)`;el.style.opacity=far?0:1;el.style.zIndex=10-Math.round(a*3);
   el.setAttribute('aria-hidden',isAct?'false':'true');
   el.querySelector('.frost').style.opacity=isAct?0:1;const cap=el.querySelector('p');if(cap)cap.style.opacity=isAct?1:0});
  [...dots.children].forEach((b,i)=>{const on=i===activeIdx;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})}
 if(n>1){
  items.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`Show slide ${i+1} of ${n}`);b.onclick=()=>{pos+=i-((pos%n)+n)%n;draw()};dots.appendChild(b)});
  let x0=null;stage.addEventListener('pointerdown',e=>{x0=e.clientX});
  addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>30){pos+=dx<0?1:-1;draw()}});
  stage.addEventListener('pointercancel',()=>x0=null);
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();pos++;draw()}else if(e.key==='ArrowLeft'){e.preventDefault();pos--;draw()}});
 }
 draw();return{next(){if(n>1){pos++;draw()}}}}

const FUN=[{n:'Wedding',t:'Pheras · 3:00 PM',paint:scWed,
  ico:'<path class="flick" d="M20 3C31 17 33 25 28 31C23 36 14 35 11 29C8 22 17 17 20 3Z" fill="#e8591a"/><path class="flick" d="M20 17C27 25 25 32 20 32C15 32 13 26 20 17Z" fill="#ffd44a"/><path d="M8 33h24l-4 6H12z" fill="#8a4b2a"/>'}];
function funCard(f){const el=document.createElement('article');el.className='fc';const w=268,h=462;
 let[s,x]=cv(w,232);f.paint(x,w,232);const soft=soften(s,1.7);soft.className='sc';soft.setAttribute('aria-hidden','true');
 const fade=soft.getContext('2d'),g=fade.createLinearGradient(0,soft.height*.62,0,soft.height);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');fade.globalCompositeOperation='destination-out';fade.fillStyle=g;fade.fillRect(0,0,soft.width,soft.height);
 const[fr,fx]=cv(w,h,1);fx.fillStyle='#fbf7ee';fx.fillRect(0,0,w,h);fx.drawImage(soft,0,0,w,232);fx.fillStyle='#0b5d4b';fx.font='700 36px "Cormorant Garamond",SerifFB,serif';fx.textAlign='center';fx.fillText(f.n,w/2,296);
 const frost=soften(fr,9),o=frost.getContext('2d');o.fillStyle='rgba(251,247,238,.28)';o.fillRect(0,0,w,h);frost.className='frost';frost.setAttribute('aria-hidden','true');
 el.innerHTML=`<div class="shape" style="clip-path:path('${archPath(w,h,88)}');-webkit-clip-path:path('${archPath(w,h,88)}')"><div class="body"><div class="ico"><svg aria-hidden="true" viewBox="0 0 40 40">${f.ico}</svg></div><h3>${f.n}</h3><dl><div><b>Sunday, 24 January 2027</b></div><div>${f.t}</div><div>Mayur Lawns, Shirur</div></dl></div></div><svg aria-hidden="true" class="edge">${edge(w,h,88,'#0b5d4b')}</svg>`;
 const sh=el.querySelector('.shape');sh.prepend(soft);sh.appendChild(frost);return el}
const CAPS=['A New Beginning','With love and blessings'];
const ALTS=['Neha Jasud and Vikram Mahale smiling together — A New Beginning','Neha Jasud and Vikram Mahale portrait — With love and blessings'];
function photoCard(src,i){const el=document.createElement('figure');el.className='ph';const d=archPath(250,360,86);
 el.innerHTML=`<div class="shape" style="clip-path:path('${d}');-webkit-clip-path:path('${d}')"><img src="${src}" alt="${ALTS[i]}" draggable="false"><div class="frost" style="background:rgba(251,247,238,.62)" aria-hidden="true"></div></div><svg aria-hidden="true" class="edge">${edge(250,360,86,'#b8892f')}</svg><p>${CAPS[i]}</p>`;return el}

/* ---------- petals and gold dust ---------- */
let petalArt;
function makePetals(){petalArt=['#d8a7a0','#e9bfb8','#fffdf4','#f4e8d0'].map((col,i)=>{const[c,x]=cv(20,24);x.beginPath();x.moveTo(10,2);x.bezierCurveTo(22,6,18,22,10,22);x.bezierCurveTo(2,22,-2,6,10,2);x.fillStyle=col;x.fill();x.strokeStyle='rgba(150,100,80,.3)';x.stroke();return c});
 petalArt.push(jas(10),jas(8));const[c,x]=cv(8,8);ell(x,4,4,3,3,0,'#d9ad4c');ell(x,3,3,1.2,1.2,0,'#fff3c4');petalArt.push(c)}
function fling(src,frames,dur,delay){if(reduceMotion.matches)return;const c=document.createElement('canvas');c.width=src.width;c.height=src.height;c.getContext('2d').drawImage(src,0,0);c.style.width=src.w+'px';c.style.height=src.h+'px';c.style.opacity=0;$('#petals').appendChild(c);
 c.animate(frames,{duration:dur,delay,easing:'linear',fill:'forwards'});setTimeout(()=>c.remove(),dur+delay+100)}
function shower(n){if(reduceMotion.matches)return;const W=innerWidth,H=innerHeight;for(let i=0;i<n;i++){const x=R(W),s=R(1.3,.7),dx=R(90,-90);
 fling(petalArt[i%6],[{transform:`translate(${x}px,-30px) rotate(0deg) scale(${s})`,opacity:1},{transform:`translate(${x+dx}px,${H*.5}px) rotate(${R(300,-300)}deg) scale(${s},${s*.5})`,opacity:1},{transform:`translate(${x-dx*.3}px,${H+30}px) rotate(${R(600,-600)}deg) scale(${s})`,opacity:.7}],R(5500,3200),R(1800))}}
function burst(el){if(reduceMotion.matches)return;const b=el.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+150;for(let i=0;i<46;i++){const a=R(TAU),d=R(190,60),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.8;
 fling(petalArt[i%2?6:i%5],[{transform:`translate(${cx}px,${cy}px) scale(.3)`,opacity:1},{transform:`translate(${x}px,${y}px) scale(1.1) rotate(${R(200,-200)}deg)`,opacity:1,offset:.45},{transform:`translate(${x}px,${y+140}px) scale(.8) rotate(${R(400,-400)}deg)`,opacity:0}],R(2600,1700),0)}}

/* ---------- save the date scroll ---------- */
function buildScroll(){const c=$('#sc'),w=$('#clip').clientWidth,h=320;c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);
 const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#eadcb7');g.addColorStop(.1,'#fdf8ea');g.addColorStop(.9,'#fdf8ea');g.addColorStop(1,'#eadcb7');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='#b8892f';x.lineWidth=2;x.strokeRect(10,14,w-20,h-28);x.lineWidth=.8;x.strokeRect(20,24,w-40,h-48);
 for(let px=26;px<w-20;px+=16)for(const py of[19,h-19]){x.beginPath();x.arc(px,py,4.5,0,Math.PI,py>h/2);x.stroke()}
 for(let py=34;py<h-30;py+=16)for(const px of[15,w-15]){x.beginPath();x.arc(px,py,4.5,-Math.PI/2,Math.PI/2,px>w/2);x.stroke()}
 const s=spray(86,false);[[2,6,0],[w-2,6,90],[w-2,h-6,180],[2,h-6,270]].forEach(([px,py,a])=>{x.save();x.translate(px,py);x.rotate(a*Math.PI/180);x.drawImage(s,0,0,86,86);x.restore()})}
let shown=false,pulled=0;
function setScroll(p,anim){const tr=anim&&!reduceMotion.matches?'transform 1.6s cubic-bezier(.3,.7,.2,1)':'none',y=(p-1)*320;
 for(const[s,v] of[['#clip',y],['#paper',-y],['#roll',p*312],['#tas',p*312+14]]){const e=$(s);e.style.transition=tr;e.style.transform=`translateY(${v}px)`}
 $('#pullTxt').style.opacity=p>.02?0:1;$('#hand').style.display=p>.02?'none':''}
function reveal(){if(shown)return;shown=true;const t=$('#tas');t.setAttribute('aria-expanded','true');t.setAttribute('aria-label','Date revealed');t.disabled=true;setScroll(1,true);announce('Date revealed: Sunday, 24 January 2027, Pheras at 3:00 PM.');if(!reduceMotion.matches)setTimeout(()=>burst($('#rodw')),1100)}
function dragScroll(){const t=$('#tas');let y0=null;t.addEventListener('pointerdown',e=>{if(shown)return;y0=e.clientY;pulled=0;try{t.setPointerCapture(e.pointerId)}catch(_){}});
 t.addEventListener('pointermove',e=>{if(y0===null||shown)return;pulled=Math.max(0,e.clientY-y0);setScroll(Math.min(1,pulled/300),false)});
 const up=()=>{if(y0===null)return;y0=null;if(pulled<8||pulled>60)reveal();else setScroll(0,true)};t.addEventListener('pointerup',up);t.addEventListener('pointercancel',up);t.addEventListener('click',e=>{if(e.detail===0)reveal()})}

let cdTimer=null;
function countdown(){let s=Math.max(0,Math.floor((Date.parse('2027-01-24T15:00:00+05:30')-Date.now())/1000));
 if(!s){$('#cd').textContent='The celebration has begun';if(cdTimer){clearInterval(cdTimer);cdTimer=null}return}
 const v=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
 $('#cd').innerHTML=v.map((n,i)=>`<div>${String(n).padStart(2,'0')}<span>${['days','hrs','min','sec'][i]}</span></div>`).join('<i>·</i>')}

/* ---------- corners, lanterns, parallax ---------- */
const corners=[],lans=[];
function buildDeco(){const d=$('#deco'),vh=innerHeight;
 const add=(css,s,rot,roses,rate)=>{const b=document.createElement('div');b.className='cn';b.style.cssText=css+`width:${s}px;height:${s}px`;const w=document.createElement('div');w.style.cssText=`width:100%;height:100%;transform:rotate(${rot}deg)`;const c=spray(s,roses);c.style.transformOrigin='0 0';c.style.animationDelay=-R(6)+'s';w.appendChild(c);b.appendChild(w);d.appendChild(b);corners.push([b,rate])};
 add('left:-26px;top:-26px;',128,0,true,-.012);add('right:-26px;top:-26px;',112,90,false,-.02);
 add('left:-30px;bottom:-30px;',120,270,false,.016);add('right:-34px;bottom:14px;',104,180,true,.024);
 add(`left:-52px;top:${vh*.46}px;`,88,315,false,.05);add(`right:-52px;top:${vh*.62}px;`,88,135,false,-.05);
 [[9,30],[82,18]].forEach(([px,len],i)=>{const l=document.createElement('div');l.className='lan';l.style.left=px+'%';l.innerHTML=lantern(len);d.appendChild(l);lans.push({el:l,a:i?3:-3,v:0,i})})}
const lantern=len=>`<svg aria-hidden="true" viewBox="0 0 34 ${len+56}" width="34" height="${len+56}"><path d="M17 0V${len}" stroke="#9a6d1d" stroke-width="1.5" stroke-dasharray="3 1.5"/><g transform="translate(0 ${len})"><path d="M7 14Q17-4 27 14Z" fill="#b8892f"/><ellipse cx="17" cy="28" rx="6" ry="10" fill="#ffd978"/><path d="M7 14H27L30 30L23 44H11L4 30ZM17 14V44M5 29H29" fill="rgba(255,214,110,.28)" stroke="#8a611a" stroke-width="1.6"/><path d="M11 44H23L17 52Z" fill="#b8892f"/></g></svg>`;
let lastY=0,lastT=0,rafId=null,opened=false,ready=false;
function loop(t){if(!opened||document.hidden||reduceMotion.matches){rafId=null;return}
 const y=scrollY,dy=Math.max(-60,Math.min(60,y-lastY)),dt=Math.min(.05,(t-lastT)/1000||.016);lastY=y;lastT=t;
 for(const l of lans){l.v+=(-l.a*14-l.v*1.4)*dt+dy*(l.i?-.7:.7);l.a=Math.max(-22,Math.min(22,l.a+l.v*dt));l.el.style.transform=`rotate(${(l.a+Math.sin(t/900+l.i*2)*2.2).toFixed(2)}deg)`}
 for(const[el,r] of corners)el.style.transform=`translate3d(0,${(Math.sin(y/260)*r*700).toFixed(1)}px,0)`;
 rafId=requestAnimationFrame(loop)}
function syncLoop(){if(opened&&!document.hidden&&!reduceMotion.matches){if(rafId===null){lastT=0;lastY=scrollY;rafId=requestAnimationFrame(loop)}}else if(rafId!==null){cancelAnimationFrame(rafId);rafId=null}}
document.addEventListener('visibilitychange',syncLoop);
reduceMotion.addEventListener('change',syncLoop);

/* ---------- sequence ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const show=s=>$(s).classList.add('in');
async function typeName(id){const e=$(id),chs=e.querySelectorAll('.ch');if(reduceMotion.matches){chs.forEach(s=>s.classList.add('on'));return}for(const s of chs){s.classList.add('on');await wait(90)}await wait(350)}
async function intro(){if(reduceMotion.matches){['#medal','.tf','#p1','#amp','#p2','#inv','#when','#down'].forEach(show);document.querySelectorAll('.name .ch').forEach(s=>s.classList.add('on'));return}show('#medal');await wait(300);show('.tf');await wait(600);await typeName('#n1');show('#p1');await wait(500);show('#amp');await wait(500);await typeName('#n2');show('#p2');await wait(600);show('#inv');await wait(400);show('#when');await wait(600);show('#down')}
async function openBox(){if(!ready||opened)return;opened=true;removeEventListener('pointermove',onOpenMove);
 const o=$('#open');
 if(reduceMotion.matches){document.body.classList.add('opened');document.body.classList.remove('locked');o.remove();window.scrollTo(0,0);$('#heroTitle').focus({preventScroll:true});intro();syncLoop();return}
 $('#loader').style.opacity=0;$('#openT').animate([{opacity:1},{opacity:0}],{duration:600,fill:'forwards'});
 $('#lidw').style.transform='translateZ(8px) rotateX(112deg)';
 $('#glow').animate([{opacity:0},{opacity:1}],{duration:1200,delay:200,fill:'forwards'});
 document.querySelectorAll('.ray').forEach((r,i)=>{const t=`rotate(${r.dataset.a}deg)`;r.animate([{opacity:0,transform:t+' scaleY(.1)'},{opacity:.85,transform:t+' scaleY(1)'}],{duration:1100,delay:450+i*70,fill:'forwards',easing:'ease-out'})});
 await wait(1500);
 $('#openInner').animate([{transform:'scale(1)'},{transform:'scale(3.4)'}],{duration:1300,fill:'forwards',easing:'cubic-bezier(.5,0,.8,.6)'});
 $('#flash').animate([{opacity:0},{opacity:1}],{duration:900,delay:400,fill:'forwards'});
 await wait(1350);
 document.body.classList.add('opened');shower(38);
 o.animate([{opacity:1},{opacity:0}],{duration:900,fill:'forwards'});
 await wait(900);o.remove();document.body.classList.remove('locked');window.scrollTo(0,0);$('#heroTitle').focus({preventScroll:true});intro();syncLoop()}

function init(){
 marbleC();buildOpen();makePetals();
 document.querySelectorAll('.name').forEach(e=>{const txt=e.dataset.n;e.innerHTML=`<span class="sr-only">${txt}</span><span aria-hidden="true">${[...txt].map(c=>`<span class="ch">${c}</span>`).join('')}</span>`});
 $('#open').addEventListener('click',openBox);$('#open').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '||e.code==='Space'){e.preventDefault();e.stopPropagation();if(!e.repeat)openBox()}});
 $('#down').addEventListener('click',()=>{$('#save').scrollIntoView({behavior:reduceMotion.matches?'auto':'smooth'})});
}
function marbleC(){const c=document.createElement('canvas');c.id='marble';document.body.prepend(c);marble(c)}
async function load(){
 const pre=[PHOTO,...CROPS].map(s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s}));
 const fonts=Promise.all(['500 20px "Cormorant Garamond"','700 20px "Cormorant Garamond"','italic 500 20px "Cormorant Garamond"','400 14px Lato','700 14px Lato','700 20px SerifFB','400 14px LatoFB'].map(f=>document.fonts.load(f).catch(()=>{})));
 const[imgs]=await Promise.all([Promise.all(pre),Promise.race([fonts,wait(3500)]),wait(reduceMotion.matches?0:1400)]);
 /* blurred backdrop rendered once */
 const im=imgs[0];if(im){const c=document.createElement('canvas');c.width=600;c.height=600*im.height/im.width;c.getContext('2d').drawImage(im,0,0,c.width,c.height);try{$('#heroBg').src=soften(c,4).toDataURL('image/jpeg',.85)}catch(e){$('#heroBg').src=PHOTO;$('#heroBg').style.filter='blur(8px)'}}
 layoutHero();buildDeco();buildScroll();setScroll(0,false);dragScroll();
 carousel($('#fs'),$('#fd'),FUN,funCard,205,'Wedding ceremony details');carousel($('#ps'),$('#pd'),CROPS,photoCard,190,'Couple photo gallery');
 const rc=$('#rc');[['left:-8px;bottom:-8px',270],['right:-8px;top:-8px',90]].forEach(([p,a])=>{const w=document.createElement('div');w.className='bloom';w.setAttribute('aria-hidden','true');w.style.cssText=p;const s=spray(96,true);s.style.cssText=`width:96px;height:96px;transform:rotate(${a}deg)`;w.appendChild(s);rc.appendChild(w)});
 for(let i=0;i<22;i++){const s=document.createElement('i');s.className='spark';s.setAttribute('aria-hidden','true');s.style.cssText=`left:${R(94,3)}%;top:${R(92,4)}%;animation-delay:${-R(2.4)}s`;rc.appendChild(s)}
 $('#glows').innerHTML=[0,1,2].map(i=>`<div class="lg"><i style="animation-delay:${-i}s"></i>${lantern(20).replace('width="34" height="76"','')}</div>`).join('');
 countdown();if($('#cd').textContent!=='The celebration has begun')cdTimer=setInterval(countdown,1000);
 $('#copy').onclick=async()=>{const b=$('#copy'),t='Mayur Lawns, Shirur';let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove()}
  const msg=ok?'Address copied':'Press and hold the address above';b.textContent=msg;announce(ok?'Address copied: Mayur Lawns, Shirur.':msg);setTimeout(()=>b.textContent='Copy address',2500)};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.15});
 document.querySelectorAll('.rv:not(.h),#mapw,#rc').forEach(e=>io.observe(e));
 const po=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('paused',!e.isIntersecting)));
 document.querySelectorAll('section').forEach(e=>po.observe(e));
 let lw=innerWidth;addEventListener('resize',()=>{if(Math.abs(innerWidth-lw)>2){lw=innerWidth;marble($('#marble'));buildScroll();layoutHero()}else if(scrollY<50)layoutHero()});
 ready=true;$('#open').removeAttribute('aria-disabled');$('#open').setAttribute('aria-label','Tap the box to open the invitation');$('#loader').classList.add('ready');$('#loader span').textContent='Tap the box to open';announce('Invitation ready. Tap or press Enter to open.')}
init();load();
