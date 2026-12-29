/* The page around the blocks: which shape shows where, and every tap. Block drawing lives in world.js. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const DATA=JSON.parse($('#data').textContent),still=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let write=()=>{};const link=t=>`https://wa.me/${DATA.wa}?text=${encodeURIComponent(t)}`,store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

/* ---- the story ---- */
const canvas=$('#world'),bar=$('.bar'),calm=$('.calm'),trip=$('#trip'),end=$('#contact'),panel=$('.panel');
const G={pis:[221,232,196],mist:[243,246,236],but:[244,230,184],bot:[12,58,45],sky:[207,226,234]},SH={scale:'city',net:'net',globe:'globe',tree:'tree'},GR={scale:'but',net:'bot',globe:'sky',tree:'pis'};
const CH=$$('.ch').map(el=>({el,say:$('.say',el),pin:$('.pin',el),tags:$('.tags',el),shape:el.dataset.s,g:el.dataset.g,top:0,h:0,ph:0,sh:0})),FIRST=CH.slice(0,-1),LAST=CH[CH.length-1],heap=CH.find(c=>c.el.id==='start'),PARTS=$$('.ch,.sec');
let W=null,world=null,vh=1,vw=0,held='',mode='',loop=0,tint=null,gid=0,gliding=false,spot=null;
const flat=()=>root.classList.contains('flat'),wide=()=>vw>860||(innerHeight<501&&innerWidth/innerHeight>1.44),jump=y=>scrollTo({top:y,behavior:'instant'});
/* where the reader is: which part, and how far through it. Kept so that turning the phone does not lose the place */
const mark=()=>{const y=scrollY;let b=PARTS[0];for(const p of PARTS)if(p.getBoundingClientRect().top<=2)b=p;const r=b.getBoundingClientRect();spot={b,f:clamp(-r.top/Math.max(1,r.height),0,1)};return y},back=()=>{if(spot)jump(spot.b.getBoundingClientRect().top+scrollY+spot.f*spot.b.offsetHeight)};
const sizes=()=>{const y=scrollY;CH.forEach(c=>{const r=c.el.getBoundingClientRect();c.top=r.top+y;c.h=r.height;if(c.pin){c.ph=c.pin.offsetHeight;c.sh=c.say.offsetHeight;c.pin.style.top=Math.min(0,vh-c.ph)+'px'}})};
const measure=(keep)=>{vw=innerWidth;root.style.setProperty('--sv',innerHeight/100+'px');vh=innerHeight;mode='';sizes();if(keep&&spot){back();sizes()}frame()};
const goFlat=()=>{const was=spot&&spot.b;world?.run(false);W=null;root.classList.add('flat');bar.classList.remove('lite');FIRST.forEach(c=>{c.o=null;c.pin.style.pointerEvents=c.pin.style.top='';[c.say,c.tags].forEach(e=>e?.style.removeProperty('--o'))});if(was)jump(was.getBoundingClientRect().top+scrollY)};
const goLive=()=>{const was=spot&&spot.b;W=world;root.classList.remove('flat');held='';measure();if(was){jump(was.getBoundingClientRect().top+scrollY);measure()}};
const box=(m,rect)=>{const k=m+vw+vh;if(k===mode)return;mode=k;W.layout(rect())};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),paint=c=>{tint=c;W.ground(c);bar.classList.toggle('lite',c[0]+c[1]+c[2]<330&&!bar.classList.contains('solid'))};
const settle=c=>{if(held===c.shape)return;held=c.shape;W.pose(c.shape,c.shape,0)};
const frame=()=>{loop=0;const y=mark(),ct=calm.offsetTop,cb=ct+calm.offsetHeight,H=innerHeight;bar.classList.toggle('far',y>H*.6);bar.classList.toggle('solid',(y>ct-60&&y<cb-60)||(y>=cb-60&&(wide()||y>LAST.top+H*.5-70)));
 if(bar.classList.contains('solid'))bar.classList.remove('lite');if(!W)return;const under=y>=ct&&y+H<=cb||(!wide()&&panel.getBoundingClientRect().top<=60);W.run(!under&&!document.hidden&&!$('dialog[open]'));if(under)return;
 if(y>ct+calm.offsetHeight/2){box(wide()?'dl':'pl',()=>wide()?{x:vw*.54,y:70,w:vw*.44,h:H-130}:{x:0,y:60,w:vw,h:vh*.5-60});if(held!=='sign'){held='sign';still?W.pose('sign','sign',0):W.morph('sign')}paint(LAST.ground||G.pis);return}
 let i=0;while(i<FIRST.length-1&&y>=FIRST[i+1].top)i++;const c=FIRST[i],n=FIRST[i+1],edge=c.top+c.h-Math.max(vh,c.ph),t=n?clamp((y-edge)/(n.top-edge),0,1):0;
 if(wide())box('d',()=>({x:vw*.47,y:50,w:vw*.51,h:vh-80}));else{mode='';const f=k=>clamp(vh-Math.min(k.sh,vh)-96,150,vh*.48),h=f(c)+(n?(f(n)-f(c))*t:0);W.layout({x:0,y:58,w:vw,h})}
 FIRST.forEach((k,j)=>{const o=j===i?clamp(1-(y-edge)/(vh*.34),0,1):j===i+1?clamp((t-.5)/.4,0,1):0;if(k.o!==o){k.o=o;[k.say,k.tags].forEach(e=>e&&e.style.setProperty('--o',o));k.pin.style.pointerEvents=o>.35?'':'none'}});
 if(gliding&&c!==heap)gliding=false;
 if(n&&t>.02&&t<.98){gliding=false;held='';W.pose(c.shape,n.shape,clamp((t-.06)/.8,0,1));paint(mix(G[c.g],G[n.g],clamp((t-.4)/.2,0,1)))}else{const k=t>=.98?n:c;settle(k);if(!gliding)paint(G[k.g])}};
const ask=()=>{if(!loop)loop=requestAnimationFrame(frame)};
/* ground glides to a new colour when the visitor picks something */
const glide=(to,ms=700)=>{const from=tint||to,t0=performance.now(),id=++gid;gliding=true;const step=now=>{if(id!==gid||!gliding||!W)return;const t=clamp((now-t0)/ms,0,1);paint(mix(from,to,t*t*(3-2*t)));if(t<1)requestAnimationFrame(step);else{gliding=false;ask()}};requestAnimationFrame(step)};
const typing=()=>document.activeElement?.matches('input,textarea,select');
try{world=!flat()&&window.World?World(canvas,{face:'face.webp',earth:'earth.webp',flags:'flags.webp',onlost:goFlat,onback:goLive}):null}catch{}
addEventListener('scroll',ask,{passive:true});document.addEventListener('visibilitychange',ask);
addEventListener('resize',()=>{if(innerWidth!==vw||(Math.abs(innerHeight-vh)>120&&!typing()))measure(true)});
new ResizeObserver(()=>{sizes();ask()}).observe($('main'));
if(!world)goFlat();else{W=world;W.calm=still;CH.forEach(c=>c.g==='bot'&&c.el.classList.add('dk'));
 /* first moment: the messy heap builds his face */
 if(!still&&scrollY<innerHeight*.3){held='face';W.pose('heap','heap',0)}
 W.ready.then(()=>{root.classList.add('ready');if(held==='face'&&!still)setTimeout(()=>{if(held==='face')W?.morph('face')},250)});
 measure();addEventListener('load',()=>measure());document.fonts?.ready.then(()=>measure())}
/* keyboard: bring a chapter into view when something inside it gets focus */
trip.addEventListener('focusin',e=>{const c=CH.find(k=>k.el.contains(e.target));if(W&&c&&c.o<.6&&e.target.matches(':focus-visible'))jump(c.top+2)});

/* turn by drag, break by tap, lift by pointing */
if(world){let id=null,x0=0,y0=0,lx=0,ly=0,far=0;const area=[trip,$('.sky')],tg=$('.tags'),free=e=>!e.target.closest('a,button,input,select,textarea,label,dialog');
 area.forEach(a=>{a.addEventListener('pointerdown',e=>{if(!W||!free(e)||e.button)return;id=e.pointerId;x0=lx=e.clientX;y0=ly=e.clientY;far=0});
  a.addEventListener('pointermove',e=>{if(!W)return;if(e.pointerType==='mouse'&&id===null){if(free(e))W.point(e.clientX,e.clientY);return}if(e.pointerId!==id)return;const dx=e.clientX-lx,dy=e.clientY-ly;far=Math.max(far,Math.hypot(e.clientX-x0,e.clientY-y0));if(far>6){W.drag(dx,e.pointerType==='mouse'?dy:0);tg.style.setProperty('--dx',clamp((e.clientX-x0)*.12,-26,26))}lx=e.clientX;ly=e.clientY});
  a.addEventListener('pointerleave',()=>W?.point(null))});
 const up=e=>{if(e.pointerId!==id)return;id=null;if(!W)return;tg.style.setProperty('--dx',0);if(far<=6&&e.type==='pointerup'){W.tap(e.clientX,e.clientY);navigator.vibrate?.(8)}W.release()};addEventListener('pointerup',up);addEventListener('pointercancel',up)}

/* calls fn(true/false) as el comes on and off the screen; every() is a timer that only ticks while it is on screen and nobody is touching it */
const seen=(el,fn,o={threshold:.35})=>new IntersectionObserver(es=>fn(es[es.length-1].isIntersecting),o).observe(el);
const every=(el,ms,fn,ok=()=>true)=>{let on=false,quiet=0,over=false;const rest=(s=9000)=>quiet=performance.now()+s;seen(el,v=>on=v);['pointerdown','keydown'].forEach(k=>el.addEventListener(k,()=>rest(),{passive:true}));el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')over=true});el.addEventListener('pointerleave',()=>over=false);if(!still)setInterval(()=>{if(on&&!over&&!document.hidden&&performance.now()>quiet&&!$('dialog[open]')&&ok())fn()},ms);return rest};

/* ---- numbers and the heap ---- */
W?.number($('.nm').dataset.n);
{const N=$$('.nm'),pick=b=>{N.forEach(x=>x.setAttribute('aria-pressed',x===b));W?.number(b.dataset.n)};N.forEach(b=>b.addEventListener('click',()=>pick(b)));
 every($('.nums'),3000,()=>pick(N[(N.findIndex(b=>b.getAttribute('aria-pressed')==='true')+1)%N.length]),()=>!W||held==='num');
 /* company names, typed one after another */
 const ty=$('#ty'),L=DATA.groups;let i=0,n=0,back=false,on=false,tm=0;if(!still){ty.closest('.grp').classList.add('live');const step=()=>{tm=0;if(!on)return;const w=L[i];n+=back?-2:1;if(n>=w.length){n=w.length;back=true;ty.textContent=w;tm=setTimeout(step,1500);return}if(n<=0){n=0;back=false;i=(i+1)%L.length}ty.textContent=w.slice(0,n);tm=setTimeout(step,back?26:52)};seen(ty,v=>{on=v&&!document.hidden;if(on&&!tm)step()},{threshold:0})}}
const choose=k=>{const o=DATA.start[k],on=!!o,g=on?GR[o.to]:'mist';$('.ask').hidden=on;$('.ans').hidden=!on;$('#s-h').textContent=on?o.t:DATA.ask;
 if(on){$('#a-name').textContent=o.name;$('#a-say').textContent=o.say;$('#a-wa').href=link(o.wa);$('#a-more').dataset.open='d-'+o.to;$('#f-area').selectedIndex={scale:1,net:2,globe:3,tree:4}[o.to];write()}
 heap.el.classList.remove('g-'+heap.g);heap.g=g;heap.el.classList.add('g-'+g);heap.shape=on?SH[o.to]:'heap';heap.el.classList.toggle('dk',g==='bot');$('.fb',heap.el).src=`still-${heap.shape}.webp`;
 sizes();if(W){held=heap.shape;W.morph(heap.shape);glide(G[g]);ask()}(on?$('#a-wa'):$('.op')).focus({preventScroll:true})};
$$('.op').forEach(b=>b.addEventListener('click',()=>choose(+b.dataset.k)));$('#a-again').addEventListener('click',()=>choose(-1));

/* ---- service sheets ---- */
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){const d=$('#'+o.dataset.open);d.showModal();d.scrollTop=0;root.style.overflow='hidden';ask()}else if(e.target.closest('[data-close]')||e.target.matches('dialog'))e.target.closest('dialog').close()});
$$('dialog').forEach(d=>d.addEventListener('close',()=>{root.style.overflow='';ask()}));

/* ---- swipe helper: calls move(px) while dragging and done(px, speed) at the end ---- */
const swipe=(el,move,done)=>{let id=null,x=0,t=0,d=0;el.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('a,button'))return;id=e.pointerId;x=e.clientX;t=e.timeStamp;d=0});el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;d=e.clientX-x;if(Math.abs(d)>5){try{el.setPointerCapture(id)}catch{}move(d)}});const up=e=>{if(e.pointerId!==id)return;id=null;done(e.type==='pointercancel'?0:d,d/Math.max(1,e.timeStamp-t))};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)};
const keys=(el,go)=>el.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&!e.target.matches('input,textarea,select')){e.preventDefault();go(d)}});

/* ---- work: photos roll by on a 3D arc, right to left, until somebody takes hold of them ---- */
{const fl=$('.fl'),C=$$('.fc'),T=$$('.wt'),B=$$('.cos button'),n=C.length;let p=0,raf=0,to=null,on=false,last=0,quiet=0;const mouse=matchMedia('(hover:hover)').matches,rest=()=>$('#flow').matches(':focus-visible')||mouse&&fl.matches(':hover');const wrap=v=>((v+n/2)%n+n)%n-n/2;
 const put=()=>{const w=C[0].offsetWidth;C.forEach((c,i)=>{const o=wrap(i-p),a=Math.abs(o);if(a>2.3){if(c.style.visibility!=='hidden')c.style.visibility='hidden';return}c.style.visibility='';c.style.transform=`translateX(${o*w*.76}px) translateZ(${-a*w*.5}px) rotateY(${clamp(o,-1.7,1.7)*-44}deg)`;c.style.zIndex=9-Math.round(a*2);c.style.opacity=clamp(2.1-a,0,1)})};
 const run=now=>{raf=0;const dt=Math.min(.05,(now-last)/1000);last=now;if(to!==null){const d=to-p;if(Math.abs(d)<.003){p=to;to=null}else p+=d*(1-Math.exp(-dt*6.5))}else if(!still&&now>quiet&&!rest()){to=Math.round(p)+1;quiet=now+2300}put();if(on&&(!still||to!==null))raf=requestAnimationFrame(run)};
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(run)}},go=d=>{to=Math.round(to??p)+d;quiet=performance.now()+4500;wake()};
 let hold=null;swipe(fl,d=>{if(hold===null){hold=p;cancelAnimationFrame(raf);raf=0}p=hold-d/(C[0].offsetWidth*.8);put()},(d,v)=>{const h=hold??p;hold=null;to=Math.abs(p-h)>.9?Math.round(p):Math.round(h)-(Math.abs(v)>.4||Math.abs(d)>50?Math.sign(d):0);quiet=performance.now()+4500;wake()});
 fl.addEventListener('click',e=>{const f=e.target.closest('.fc');if(f){const o=Math.round(wrap(+f.dataset.k-p));if(o)go(o)}});keys($('#flow'),go);addEventListener('resize',put);put();
 seen(fl,v=>{on=v;if(v)wake()},{threshold:0,rootMargin:'80px'});
 B.forEach((b,i)=>b.addEventListener('click',()=>{B.forEach(x=>x.setAttribute('aria-pressed',x===b));T.forEach((t,k)=>t.classList.toggle('on',k===i))}));keys($('.cos'),d=>{const i=B.findIndex(b=>b.getAttribute('aria-pressed')==='true'),b=B[(i+d+B.length)%B.length];b.click();b.focus()})}

/* ---- notes: a phone that turns to the next note by itself, and follows the finger ---- */
{const dev=$('#dev'),st=$('.stagep'),I=$$('#reel img'),T=$$('.nt1'),D=$$('.dots i'),pz=$('#pz'),n=I.length,wrap=v=>((v+n/2)%n+n)%n-n/2;let k=0,near=false,stop=still,face=1;
 seen(st,v=>{if(v&&!near){near=true;put()}},{rootMargin:'700px'});
 const put=(shift=0)=>I.forEach((im,i)=>{const o=wrap(i-k);im.style.setProperty('--o',clamp(o,-1,1)+shift);im.style.visibility=Math.abs(o)<2?'':'hidden';if(near&&Math.abs(o)<2)im.loading='eager'});
 const show=()=>{put();T.forEach((t,i)=>t.classList.toggle('on',i===k));D.forEach((d,i)=>d.classList.toggle('on',i===k));$('#cap').textContent=DATA.cap[k];dev.style.setProperty('--ry',face*-(innerWidth>860?24:20)+'deg');dev.style.setProperty('--rx',(k%3)*3+3+'deg')};
 const go=d=>{k=((k+d)%n+n)%n;face=k%2?-1:1;show()};
 swipe(st,d=>{dev.classList.add('hold');dev.style.setProperty('--ry',clamp(face*-20+d*.3,-70,70)+'deg');put(clamp(d/dev.offsetWidth,-1,1))},d=>{dev.classList.remove('hold');void dev.offsetWidth;Math.abs(d)>40?go(-Math.sign(d)):show()});
 st.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const r=st.getBoundingClientRect();dev.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*56+'deg');dev.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*22+'deg')});st.addEventListener('pointerleave',show);
 $$('.nr .pn [data-d]').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.d)));keys($('.nx'),go);show();
 every($('.nx'),3000,()=>go(1),()=>!stop);
 pz.hidden=still;pz.addEventListener('click',()=>{stop=!stop;pz.classList.toggle('off',stop);pz.setAttribute('aria-label',stop?'Roll the notes':'Pause the notes')});
 if(!still){dev.style.setProperty('--ry','-88deg');let once=false;seen(st,v=>{if(v&&!once){once=true;show()}},{threshold:.3})}}

/* ---- film: plays by itself without sound, a tall cut on phones; the button turns the sound on ---- */
{const box=$('#film'),b=$('#snd'),lab=$('span',b),tall=matchMedia('(max-width:640px)').matches;let v=null,by=false;
 const make=()=>{v=document.createElement('video');v.muted=v.defaultMuted=v.loop=v.playsInline=true;['muted','playsinline','loop'].forEach(a=>v.setAttribute(a,''));v.preload='auto';v.src=tall?'film-tall.mp4':'film.mp4';v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.addEventListener('playing',()=>v.classList.add('on'),{once:true});$('picture',box).after(v)};
 const words=()=>{const s=v&&!v.muted;lab.textContent=s?'Sound off':'Sound on';b.classList.toggle('on',!!s)};
 b.addEventListener('click',()=>{by=true;if(!v)make();if(v.muted){v.currentTime=0;v.muted=false}else v.muted=true;v.play().catch(()=>{});words()});
 const auto=!still&&!navigator.connection?.saveData;seen(box,on=>{if(on&&(auto||by)){if(!v)make();v.play().catch(()=>{})}else if(!on&&v){v.pause();if(!v.muted){v.muted=true;words()}}},{threshold:.25})}

/* ---- things turn to face you once ---- */
if(!still){root.classList.add('an');const X=$$('.calm h2,.ph,.steps li,.qa details,#contact'),io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0)X.slice(0,X.indexOf(e.target)+1).forEach(x=>{if(x.classList.contains('sn'))return;x.classList.add('sn');io.unobserve(x);const c=$('.cv',x);if(c)setTimeout(()=>c.remove(),1500)})}),{rootMargin:'0px 0px -12% 0px'});X.forEach(x=>io.observe(x))}else $$('.cv').forEach(x=>x.remove());

/* ---- the message ---- */
const F=['name','company','area','msg'],val=i=>$('#f-'+i).value.trim();write=()=>{const [n,c,a,m]=F.map(val),t=['Hi Abdullah, I saw your website.',(n||c)&&`I am ${[n,c].filter(Boolean).join(', ')}.`,$('#f-area').selectedIndex>0&&`Topic: ${a}.`,m].filter(Boolean).join('\n');$('#send').href=link(t);$('#mail').href=`mailto:${DATA.mail}?subject=${encodeURIComponent('Enquiry'+($('#f-area').selectedIndex>0?': '+a:'')+(c?', '+c:''))}&body=${encodeURIComponent(t)}`};
const old=store.get('talk');if(old)F.forEach(i=>{if(old[i])$('#f-'+i).value=old[i]});$('#talk').addEventListener('input',()=>{write();store.set('talk',Object.fromEntries(F.map(i=>[i,$('#f-'+i).value])))});$('#talk').addEventListener('submit',e=>{e.preventDefault();$('#send').click()});addEventListener('pageshow',write);write();

/* ---- menu ---- */
const menu=$('#menu');menu.addEventListener('click',e=>{if(e.target.closest('div a'))menu.open=false});addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.firstElementChild.focus()}});document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
})();
