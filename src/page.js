/* Page behaviour: trivision sign, position sheet, film, booking. No library, nothing runs while idle. */
(() => {
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],WA='https://wa.me/8801680304788?text=';
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,DATA=JSON.parse($('#data').textContent);

/* ---- sign: slats carry the next message on their side and turn once ---- */
const face=$('.face'),A=DATA.angles;let cur=0,busy=0,next=null,slats=[];
const lay=()=>{const n=innerWidth<=860?8:12;if(slats.length!==n){face.style.setProperty('--n',n);face.innerHTML=Array.from({length:n},(_,i)=>`<div class="slat" style="--i:${i}"><div><b></b></div><div><b></b></div></div>`).join('');slats=[...face.children];slats.forEach(s=>put(s.children[0],cur))}face.style.setProperty('--w',(face.clientWidth/n)+'px')};
const put=(f,k)=>{f.className='t'+k;f.firstChild.textContent=A[k].sign};
const turn=(k,auto)=>{if(busy){next=k;return}if(k===cur)return;const o=A[k];$('#who').textContent=o.who;$('#vs').textContent=o.versus;$('#talk').textContent=o.talk;if(!auto)$('#signtxt').textContent=o.sign;
 if(still){cur=k;slats.forEach(s=>put(s.children[0],k));return}
 busy=1;slats.forEach(s=>put(s.children[1],k));face.offsetWidth;slats.forEach(s=>s.classList.add('go'));
 setTimeout(()=>{slats.forEach(s=>{put(s.children[0],k);s.classList.remove('go')});cur=k;busy=0;if(next!==null){const q=next;next=null;turn(q)}},640+slats.length*34)};
/* keep room for the longest answer, so nothing below jumps */
const room=()=>{const D=[['#who','who'],['#vs','versus'],['#talk','talk']],r=$('.read');r.style.minHeight='';const now=D.map(([s])=>$(s).textContent);let m=0;A.forEach(o=>{D.forEach(([s,k])=>$(s).textContent=o[k]);m=Math.max(m,r.offsetHeight)});D.forEach(([s],i)=>$(s).textContent=now[i]);r.style.minHeight=m+'px'};
let wide=0;const fit=()=>{if(wide!==innerWidth){wide=innerWidth;lay();room()}};fit();addEventListener('resize',fit);document.fonts?.ready.then(room);
/* the sign turns by itself while you look at it, until you choose an angle */
let own=0,tour=0,left=8;const stop=()=>{own=1;clearInterval(tour)};
$('#angles').addEventListener('change',e=>{stop();turn(+e.target.value)});$('#angles').addEventListener('pointerdown',stop);
if(!still)new IntersectionObserver(([e])=>{clearInterval(tour);if(e.isIntersecting&&!own)tour=setInterval(()=>{if(document.hidden||busy)return;if(own||!left--)return stop();const k=(cur+1)%A.length;$$('[name=angle]')[k].checked=true;turn(k,1)},3400)},{threshold:.6}).observe(face);

/* ---- position sheet ---- */
const S=DATA.sheet,ids=S.fields.map(f=>f.id),KEY='position-sheet';
const val=i=>{const v=$('#s-'+i).value.trim().replace(/[.!?\u0964\s]+$/,'');return i==='only'?v.replace(/^(only\s+we|we\s+only|only|we)\s+/i,''):i==='company'?v:v.replace(/^(The|A|An|Our|My|We|Other|Any|Big|Small|Local|Private|People|Families|Parents|Doctors?|Schools?|Shops?)\b/,m=>m.toLowerCase())};
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain=()=>S.sentence.replace(/\{(\w+)\}/g,(_,i)=>val(i)||'...');
const demo=()=>{let n=0;return S.sentence.split(/(\{\w+\})/).map(p=>{const m=p.match(/^\{(\w+)\}$/);return (m?S.eg[m[1]]:p).split(/(\s+)/).map(w=>w.trim()?`<span class="ty${m?' ey':''}" style="--i:${n++}">${esc(w)}</span>`:w).join('')}).join('')};
const show=()=>{const any=ids.some(val);$('#line').innerHTML=any?S.sentence.replace(/\{(\w+)\}/g,(_,i)=>val(i)?`<u>${esc(val(i))}</u>`:`<i>${S.fields.find(f=>f.id===i).short}</i>`):demo();$('#sendsheet').href=WA+encodeURIComponent(`Hi Abdullah, this is my brand sheet.\n\n${plain()}`);$('#copied').hidden=true;const all=ids.every(val);$('.done').hidden=!all;$('#wait').hidden=all};
try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');ids.forEach(i=>{if(typeof d[i]==='string')$('#s-'+i).value=d[i]})}catch{}
$('#sheetform').addEventListener('input',()=>{show();try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(ids.map(i=>[i,$('#s-'+i).value]))))}catch{}});
$('#sheetform').addEventListener('submit',e=>e.preventDefault());
$('#copysheet').addEventListener('click',async()=>{const o=$('#copied');try{await navigator.clipboard.writeText(plain());o.textContent='Copied.'}catch{o.textContent='Copying is blocked here. Hold the sentence to select it.'}o.hidden=false});show();

/* ---- film loads only when asked ---- */
$('#play').addEventListener('click',e=>{const v=document.createElement('video');v.src='film.mp4';v.controls=true;v.playsInline=true;v.setAttribute('playsinline','');$('.film').replaceChildren(v);v.focus();v.play().catch(()=>{})});

const F=['nm','msg'];
/* a silent preview runs only while the film is on screen */
if(!still&&!navigator.connection?.saveData){let pv;new IntersectionObserver(([e])=>{if(!$('#play'))return;if(e.isIntersecting){if(!pv){pv=document.createElement('video');pv.muted=pv.loop=pv.playsInline=true;pv.setAttribute('muted','');pv.setAttribute('playsinline','');pv.setAttribute('aria-hidden','true');pv.tabIndex=-1;pv.className='pv';pv.src='preview.mp4';pv.addEventListener('playing',()=>pv.classList.add('on'),{once:true});$('.film img').after(pv)}pv.play().catch(()=>{})}else pv?.pause()},{threshold:.35}).observe($('.film'))}

/* ---- everything turns to face you once, when you reach it ---- */
if(!still){document.documentElement.classList.add('an');
 const go=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.add('sn');go.unobserve(e.target);const c=e.target.querySelector('.cv');if(c)setTimeout(()=>c.remove(),1500)}}),{rootMargin:'0px 0px -14% 0px'});
 $$('h2,.ph,.main,.oth>div,.job,.bel details,.pap,.close').forEach(x=>go.observe(x))}else $$('.cv').forEach(x=>x.remove());

/* ---- booking writes one WhatsApp message ---- */
const picked=n=>$(`input[name=${n}]:checked`)?.value,book=()=>{const n=$('#nm').value.trim(),m=$('#msg').value.trim(),need=picked('need'),w=picked('when');$('#send').href=WA+encodeURIComponent([`Hi Abdullah, ${n?`this is ${n}. `:''}I would like to book a call.`,need?`About: ${need}.`:'',w?`Best time: ${w} (Dhaka time).`:'',m].filter(Boolean).join('\n'))};
$('#bookform').addEventListener('input',()=>{book();try{localStorage.setItem('booking',JSON.stringify({v:F.map(i=>$('#'+i).value),need:picked('need'),when:picked('when')}))}catch{}});$('#bookform').addEventListener('submit',e=>{e.preventDefault();book()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-need]');if(b){const r=$$('input[name=need]').find(x=>x.value===b.dataset.need);if(r){r.checked=true;book()}}if(e.target.closest('#menu a'))$('#menu').open=false});book();

/* ---- phone button bar: after the hero, not over the booking form ---- */
const dock=$('.dock'),seen=new Set(),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));dock.classList.toggle('on',!seen.size)});[$('.hero .go'),$('#sheet'),$('.main .btn'),$('.book')].forEach(x=>io.observe(x));
dock.addEventListener('focusin',()=>dock.classList.add('on'));

/* keeps what someone typed if the page updates while open */
const back=d=>{d?.v?.forEach((v,i)=>$('#'+F[i]).value=v);for(const n of['need','when']){const r=d?.[n]&&$$(`input[name=${n}]`).find(x=>x.value===d[n]);if(r)r.checked=true}book()};
try{back(JSON.parse(localStorage.getItem('booking')||'null'))}catch{}
window.claude?.hot?.snapshot?.(()=>({v:F.map(i=>$('#'+i).value),need:picked('need'),when:picked('when')}));window.claude?.hot?.ready?.(back);
addEventListener('pageshow',()=>{book();show();turn(+$('[name=angle]:checked').value)});

/* long text is folded on phones and open on wide screens, also after rotating */
const mq=matchMedia('(max-width:860px)'),fold=()=>$$('.fold,.bel details').forEach(d=>{d.open=!mq.matches});mq.addEventListener('change',fold);
$$('.bel summary').forEach(s=>s.addEventListener('click',e=>{if(!mq.matches)e.preventDefault()}));const tab=()=>$$('.bel summary').forEach(s=>s.tabIndex=mq.matches?0:-1);mq.addEventListener('change',tab);tab();
const menu=$('#menu');addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.firstElementChild.focus()}});document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
})();
