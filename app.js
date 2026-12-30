{const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],R=document.documentElement,store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
// cities: real local time sets the palette, the light and which way the globe faces
const CITIES=[['SJO','America/Costa_Rica',[9.93,-84.08]],['上海','Asia/Shanghai',[31.2,121.5]],['香港','Asia/Hong_Kong',[22.3,114.2]],['NYC','America/New_York',[40.7,-74]],['MIA','America/New_York',[25.8,-80.2]]];let city=+(store.get('isa-place')??0);if(!CITIES[city])city=0;
const clock=tz=>new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit'}).format(new Date()),phase=h=>h<5?'night':h<7.5?'dawn':h<17?'day':h<19.5?'dusk':'night';
$('#cities').innerHTML=CITIES.map((c,i)=>`<button data-i="${i}"><b>${c[0]}</b><time></time></button>`).join('');
function sky(){const[h,m]=clock(CITIES[city][1]).split(':').map(Number),H=h+m/60,p=phase(H);$$('#cities button').forEach((b,i)=>{b.lastChild.textContent=clock(CITIES[i][1]);b.ariaPressed=i===city});Scene.sky(CITIES[city][2]);const ic=`favicon-${/day|dawn/.test(p)?'day':'night'}.png`,il=$('#icon');if(il.getAttribute('href')!==ic)il.href=ic;if(R.dataset.sky!==p){R.dataset.sky=p;Scene.paint&&started&&Scene.paint()}}
let started=false;sky();Scene.start();started=true;setInterval(sky,5000);
$('#cities').onclick=e=>{const b=e.target.closest('button');if(!b)return;city=+b.dataset.i;store.set('isa-place',city);sky();pluck(city*2)};

// phone menu
const menu=$('#menu'),bg=$('#burger'),shut=v=>{menu.hidden=v;bg.ariaExpanded=!v;bg.textContent=v?'Menu':'Close';document.body.style.overflow=v?'':'hidden'};bg.onclick=()=>shut(!menu.hidden);menu.onclick=e=>{if(e.target.closest('a'))shut(true)};addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){shut(true);bg.focus()}});matchMedia('(min-width:761px)').addEventListener('change',e=>{if(e.matches&&!menu.hidden)shut(true)});

// work
const cats=['All',...new Set(PROJECTS.map(p=>p.c))];let cat='All',view=innerWidth<860?'grid':'index';
$('#filters').innerHTML=cats.map(c=>`<button data-c="${c.replace(/&/g,'&amp;')}">${c.replace(/&/g,'&amp;')}</button>`).join('');
$('#index ul').innerHTML=PROJECTS.map((p,i)=>`<li data-c="${i}"><a href="#${p.id}"><strong class="disp">${p.t}</strong><span>${p.c.replace(/&/g,'&amp;')}</span></a></li>`).join('');
$('#grid').innerHTML=PROJECTS.map((p,i)=>`<a href="#${p.id}" data-c="${i}"><canvas class="pic" role="img" style="aspect-ratio:4/3"></canvas><div><strong class="disp">${p.t}</strong><span>${p.c.replace(/&/g,'&amp;')}</span></div></a>`).join('');
const peekC=$('#peek canvas');peekC.style.aspectRatio='5/4';const peek=new Pic(peekC);let shown=-1;
function look(i){if(shown===i)return;shown=i;$$('#index a').forEach((a,j)=>a.classList.toggle('on',j===i));$('#cap').textContent=ALT[PROJECTS[i].im[0]];peek.show(PROJECTS[i].im[0]);pluck(i)}
$$('#index a').forEach((a,i)=>{a.onpointerenter=()=>look(i);a.onfocus=()=>look(i)});
const swap=(b,p)=>b.onclick=()=>{const m=p.mode==='photo'?'ascii':'photo';p.to(m);b.textContent=m==='ascii'?'[ show photo ]':'[ show ascii ]'};swap($('#peek .swap'),peek);
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;seen.unobserve(e.target);if(e.target===peekC)look(0);else new Pic(e.target).show(PROJECTS[+e.target.parentNode.dataset.c].im[0])}),{threshold:.2});seen.observe(peekC);$$('#grid canvas').forEach(c=>seen.observe(c));
function list(){$$('#work [data-c]').forEach(e=>{if(e.closest('#filters'))e.ariaPressed=e.dataset.c===cat;else e.hidden=cat!=='All'&&PROJECTS[+e.dataset.c].c!==cat});$$('#view button').forEach(b=>b.ariaPressed=b.dataset.v===view);$('#index').hidden=view!=='index';$('#grid').hidden=view!=='grid'}
$('#filters').onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;list();if(view==='index')look(PROJECTS.findIndex(p=>cat==='All'||p.c===cat))};$('#view').onclick=e=>{const b=e.target.closest('button');if(b){view=b.dataset.v;list()}};list();

// case studies open on their own address, such as #beurre
const box=$('#case');let back=0,from=null;
function route(){const id=location.hash.slice(1),i=PROJECTS.findIndex(p=>p.id===id);if(i<0){if(!box.hidden){box.hidden=true;box.innerHTML='';document.body.style.overflow='';Scene.run(true);if(id==='work'){R.style.scrollBehavior='auto';scrollTo(0,back);R.style.scrollBehavior='';from?.focus({preventScroll:true})}}return}
 if(box.hidden){back=scrollY;from=document.activeElement}const p=PROJECTS[i],n=PROJECTS[(i+1)%PROJECTS.length],amp=s=>s.replace(/&/g,'&amp;');
 box.innerHTML=`<a class="x glass label" href="#work">Close</a><div class="cover"><canvas class="pic" role="img"></canvas><button class="swap glass mono">[ show ascii ]</button></div><div class="wrap"><h2 class="disp">${p.t}</h2><dl class="spec">${[['Type',amp(p.c)],...p.spec].map(s=>`<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}${p.link?`<div><dt>${p.repo?'Live demo':p.ln?'Document':'Website'}</dt><dd><a href="${p.link}">${p.ln||p.link.replace(/https:\/\/(www\.)?|\/$/g,'')}</a></dd></div>`:''}${p.repo?`<div><dt>Code</dt><dd><a href="${p.repo}">GitHub</a></dd></div>`:''}</dl>${p.n?`<div class="nums">${p.n.map(x=>`<div><b>${x[0]}</b>${x[1]}</div>`).join('')}</div>`:''}${p.s.map(s=>`<section class="sec"><h3>${s[0]}</h3><div>${s[1]}</div></section>`).join('')}</div>
 <div class="reel" tabindex="0" aria-label="${p.t} images">${p.im.map(k=>`<img src="img/${k}.jpg" alt="${ALT[k]}" width="${THUMB[k][0]}" height="${THUMB[k][1]}" loading="lazy">`).join('')}</div><div class="wrap"><a class="next" href="#${n.id}"><span class="label">Next project</span><strong class="disp">${n.t}</strong></a></div>`;
 box.hidden=false;box.scrollTop=0;document.body.style.overflow='hidden';Scene.run(false);const pic=new Pic($('.cover canvas',box));pic.show(p.im[0]);swap($('.swap',box),pic);box.setAttribute('aria-label',p.t+' case study');box.focus({preventScroll:true})}
addEventListener('hashchange',route);route();
addEventListener('keydown',e=>{if(box.hidden)return;if(e.key==='Escape')location.hash='work';if(e.key==='Tab'){const f=$$('a,button,[tabindex="0"]',box),a=document.activeElement;if(e.shiftKey&&(a===f[0]||a===box)){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&a===f.at(-1)){e.preventDefault();f[0].focus()}}});

// contact: writes the email, never pretends to send it
const form=$('form'),err=$('#err');form.onsubmit=e=>{e.preventDefault();const d=new FormData(form),g=k=>(d.get(k)||'').trim(),miss=!g('name')?['f-name','Add your name.']:!/^\S+@\S+\.\S+$/.test(g('email'))?['f-email','Add an email address so Isa can reply.']:!g('what')?['f-what','Add a few words about what you are building.']:null;err.hidden=!miss;if(miss){err.textContent=miss[1];$('#'+miss[0]).focus();return}
 const text=`Hi Isa,\n\n${g('what')}\n\n${g('budget')?'Budget: '+g('budget')+'\n':''}${g('name')}\n${g('email')}`;$('#sent pre').textContent=text;$('#open').href='mailto:isavillaperdue@gmail.com?subject='+encodeURIComponent('Project: '+g('name'))+'&body='+encodeURIComponent(text);$('#sent').hidden=false;$('#open').focus()};
form.oninput=()=>{err.hidden=true};
$('#copy').onclick=async e=>{try{await navigator.clipboard.writeText($('#sent pre').textContent);e.target.textContent='Copied'}catch{const s=getSelection();s.selectAllChildren($('#sent pre'));e.target.textContent='Selected, press copy'}setTimeout(()=>e.target.textContent='Copy message',2200)};

// ascii river in the footer
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,waves=$$('.wave');let T=0;const flow=()=>{for(const w of waves){const n=Math.ceil(innerWidth/8.4);let s='';for(let r=0;r<+w.dataset.rows;r++){for(let i=0;i<n;i++){const v=Math.sin(i*.13+T*.5+r*1.3)+Math.sin(i*.31-T*.33+r);s+=v>1.2?'≈':v>.4?'~':v>-.5?'-':v>-1.3?'.':' '}s+='\n'}w.textContent=s}T+=.25};flow();if(!calm)setInterval(()=>{if(!document.hidden&&scrollY+innerHeight*2>document.body.scrollHeight)flow()},90);

// sound, off until asked for
let ac=null;function pluck(i){if(!ac||ac.state!=='running')return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=[220,247.5,293.3,330,391.1,440,495,586.7][i%8];o.type='triangle';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.6);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.7)}
$('#snd').onclick=e=>{const b=e.currentTarget,on=b.ariaPressed!=='true';try{if(!ac){ac=new AudioContext();const n=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=n.getChannelData(0);let l=0;for(let i=0;i<d.length;i++)d[i]=l=l*.985+(Math.random()*2-1)*.03;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),m=ac.createGain();s.buffer=n;s.loop=true;f.type='lowpass';f.frequency.value=500;g.gain.value=.25;o.frequency.value=.07;m.gain.value=260;o.connect(m).connect(f.frequency);s.connect(f).connect(g).connect(ac.destination);s.start();o.start()}on?ac.resume():ac.suspend()}catch{}b.ariaPressed=on;b.textContent=on?'[x] sound':'[ ] sound';if(on)setTimeout(()=>pluck(3),80)}}
