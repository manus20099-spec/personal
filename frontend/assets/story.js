// Selected Work: a scroll-driven story. Each project is served one at a time with a real
// screenshot of the site on a laptop and a phone. Screenshots live in /assets/shots/.
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

export const SLIDES=[
 {n:'01',a:'Interactive',b:'Workshop',word:'Workshop',tag:'This site · Node + vanilla JS',desc:'The portfolio you are standing in: a paint-canvas hero, a real REST backend and live experiments.',route:'/',shot:'home',url:'anus.dev',chips:['HTML','CSS','JavaScript','Node.js']},
 {n:'02',a:'Glyph',b:'Lab',word:'GlyphLab',tag:'Kinetic typography',desc:'Edit words, pick an animation, tune the timing and copy the CSS.',route:'/lab/glyphlab',shot:'glyphlab',url:'anus.dev/lab/glyphlab',chips:['CSS','Animations','JavaScript']},
 {n:'03',a:'Pattern',b:'Playground',word:'Patterns',tag:'Creative coding · Canvas 2D',desc:'Particles, orbits and geometry drawn live on a canvas, with PNG export.',route:'/lab/pattern-playground',shot:'patterns',url:'anus.dev/lab/patterns',chips:['Canvas','JavaScript','PNG export']},
 {n:'04',a:'Flow',b:'board',word:'Flowboard',tag:'Kanban · REST API',desc:'A private task board that saves to this site’s own backend.',route:'/apps/flowboard',shot:'flowboard',url:'anus.dev/apps/flowboard',chips:['Node.js','REST API','JavaScript']},
 {n:'05',a:'The person',b:'behind it',word:'Story',tag:'About',desc:'Web developer in Karachi, building toward a freelance career one shipped project at a time.',route:'/about',shot:'about',url:'anus.dev/about',chips:['Karachi','Freelance','Open to work']},
 {n:'06',a:'Selected',b:'Work',word:'Work',tag:'Index of projects',desc:'Experiments and apps, each with the problem, the build and the tools behind it.',route:'/work',shot:'work',url:'anus.dev/work',chips:['Case studies','Experiments']}
];
const TOOLS=[
 ['HTML','Where every page starts','#e8592c'],['CSS','Layout, motion and polish','#54a6ee'],['JavaScript','Interaction and logic','#f0c929'],
 ['React','Component-based interfaces','#61c9e6'],['Node.js','Servers and REST APIs','#8fb55a'],['Express','Routing and middleware','#b9b9b9'],
 ['Firebase','Auth, data and realtime','#ffa000'],['MongoDB','Documents, the MERN stack','#4db33d'],['Next.js','Full-stack React','#e8e1d0']
];
const WORK=[
 ['Interactive Workshop','This portfolio · Node + JS','/','home'],['GlyphLab','Kinetic typography','/lab/glyphlab','glyphlab'],
 ['Pattern Playground','Creative coding','/lab/pattern-playground','patterns'],['Flowboard','Kanban with a REST API','/apps/flowboard','flowboard'],
 ['Amber Curtain','Furniture e-commerce and admin'],['Fabric Gallery Furnishings','Luxury curtains and blinds shop'],
 ['Ghani Fabric','Wholesale suits brand site'],['Lumen','Full-stack e-commerce platform'],
 ['Chatly','Chat app on Firebase'],['Startup Roast Arena','MERN app with AI investors'],
 ['HCM Lite','AI HR app · Saylani Hackathon'],['LinguaAI','AI language learning · Next.js']
];
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

export function mock(s,i,floaters=true){
 const r=rng(i*53+7);
 const spots=[[-3,8],[70,3],[-3,72],[68,66],[34,100],[50,104]];
 const chips=floaters?s.chips.map((c,k)=>{const [x,y]=spots[(k+i)%spots.length];return `<span class="p tag" style="left:${x}%;top:${y}%;--d:${(1.2+r()*1.6).toFixed(2)};--r:${Math.floor(r()*10-5)}deg">${c}</span>`;}).join(''):'';
 const dots=floaters?Array.from({length:7},()=>{const t=r()<.5?'ring':'dot';const sz=7+Math.floor(r()*12);return `<span class="p ${t}" style="left:${(-8+r()*116).toFixed(1)}%;top:${(-10+r()*120).toFixed(1)}%;width:${sz}px;height:${sz}px;--d:${((r()*2+.4)*(r()<.5?-1:1)).toFixed(2)};--r:0deg;color:${['#e8a33d','#e8592c','#f6e9d0'][Math.floor(r()*3)]}"></span>`;}).join(''):'';
 return `<div class="dh-art"><div class="dh-tilt">
  <div class="dh-laptop"><div class="bar"><i></i><i></i><i></i><span>${s.url}</span></div><img src="/assets/shots/${s.shot}-d.webp" alt="${s.a} ${s.b} on desktop" loading="${i<2?'eager':'lazy'}"></div>
  <div class="dh-phone"><img src="/assets/shots/${s.shot}-m.webp" alt="${s.a} ${s.b} on a phone" loading="${i<2?'eager':'lazy'}"></div>
  ${chips}${dots}</div></div>`;
}

export function storyPage(){
 const N=SLIDES.length;
 const slides=SLIDES.map((s,i)=>`<article class="dh-slide" data-i="${i}" aria-hidden="${i?'true':'false'}">
  <div class="dh-info"><div class="dh-num">${s.n}<sup>”</sup></div><div class="dh-tag">${s.tag}</div><h2 class="dh-name">${s.a} <em>${s.b}</em></h2><p>${s.desc}</p><a data-route href="${s.route}" class="dh-open">Open it <span>↗</span></a></div>
  ${mock(s,i)}
  <div class="dh-word" aria-hidden="true">${s.word}</div></article>`).join('');
 const index=SLIDES.map((s,i)=>`<button type="button" class="dh-idx" data-go="${i}" aria-label="Go to ${s.a} ${s.b}"><span>${s.n}</span>${s.word}</button>`).join('');
 const rows=WORK.map(([n,d,route,shot],i)=>{
  const inner=`<span class="dh-row-n">${String(i+1).padStart(2,'0')}</span><span class="dh-row-name">${n}</span><span class="dh-row-d">${d}</span><span class="dh-row-p">${route?'Open ↗':'2026'}</span>`;
  return route?`<li><a data-route href="${route}" class="dh-row" data-shot="${shot}">${inner}</a></li>`:`<li><div class="dh-row" tabindex="0">${inner}</div></li>`;}).join('');
 const tools=TOOLS.map(([n,note,c],i)=>`<li><button type="button" class="dh-spice" data-s="${i}" style="--sc:${c}"><span class="dot"></span><b>${n}</b><small>${note}</small></button></li>`).join('');
 return `<div class="dh-page" id="dh-page">
 <header class="dh-top"><a data-route href="/" class="dh-back">← Portfolio</a><span class="dh-brand">Selected Work</span><span class="dh-by">Muhammad Anus · Karachi</span></header>
 <section class="dh-stage" id="dh-stage" style="--n:${N}" aria-label="Selected projects, scroll to browse"><div class="dh-sticky">${slides}
  <nav class="dh-index" aria-label="Project index">${index}</nav>
  <div class="dh-hint"><span id="dh-count">01 / ${String(N).padStart(2,'0')}</span><span class="dh-line"><i id="dh-bar"></i></span><span>Scroll to serve the next project</span></div></div></section>
 <section class="dh-sec dh-slow"><span class="dh-eyebrow">The method</span><h2>Built by hand. <em>Shipped</em> for real.</h2><p>Every project here started as plain HTML, CSS and JavaScript. I add a backend when the idea needs one, and I test it before it goes out.</p>
  <div class="dh-stats"><div><b data-count="12">0</b><span>projects built</span></div><div><b data-count="8">0</b><span>client-style builds</span></div><div><b data-count="3">0</b><span>live experiments you can try</span></div></div></section>
 <section class="dh-sec dh-spices"><div><span class="dh-eyebrow">The toolbox</span><h2>Nine tools. <em>Used</em> every week.</h2>
  <div class="dh-spice-art" aria-hidden="true"><div class="ring">${TOOLS.map(([,,c],i)=>`<i style="--a:${i*40}deg;--sc:${c}"></i>`).join('')}</div><div class="core" id="dh-core">Toolbox</div></div></div>
  <ul class="dh-spice-list">${tools}</ul></section>
 <section class="dh-sec dh-menu"><span class="dh-eyebrow">Everything I have built</span><h2>The <em>full</em> list.</h2><ul class="dh-rows">${rows}</ul></section>
 <section class="dh-sec dh-final"><span class="dh-eyebrow">Open to new work</span><h2>Got a project? <em>Let's build it.</em></h2><p>Tell me what you are making and when you need it. I will reply with a plan and a price.</p>
  <div class="dh-actions"><a data-route href="/contact" class="dh-btn">Start a project ↗</a><a href="https://github.com/manus20099-spec" target="_blank" rel="noopener" class="dh-btn ghost">GitHub ↗</a><a data-route href="/" class="dh-btn ghost">← Back to portfolio</a></div></section>
 <div class="dh-peek" id="dh-peek" aria-hidden="true"></div>
 </div>`;
}

export function setupStory(){
 const stage=$('#dh-stage');if(!stage)return()=>{};
 document.body.classList.add('dh-on');
 const slides=$$('.dh-slide'),N=slides.length,bar=$('#dh-bar'),count=$('#dh-count'),idxs=$$('.dh-idx');
 let raf=0,active=-1;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function update(){
  raf=0;const r=stage.getBoundingClientRect(),total=Math.max(1,r.height-innerHeight);
  const prog=clamp(-r.top/total,0,.9999),x=prog*N,cur=Math.floor(x);
  slides.forEach((s,i)=>{
   const p=x-i;let o=0,t=0;
   if(p>-0.2&&p<1.2){
    const fin=i===0?1:clamp(p/.18,0,1),fout=i===N-1?1:clamp((1-p)/.18,0,1);
    o=Math.min(fin,fout);t=clamp((p-.5)*2,-1,1);
   }
   s.style.setProperty('--o',o.toFixed(3));s.style.setProperty('--t',t.toFixed(3));
   s.style.pointerEvents=o>.6?'auto':'none';
  });
  if(cur!==active){active=cur;slides.forEach((s,i)=>s.setAttribute('aria-hidden',String(i!==cur)));idxs.forEach((b,i)=>b.classList.toggle('on',i===cur));count.textContent=`${String(cur+1).padStart(2,'0')} / ${String(N).padStart(2,'0')}`;}
  bar.style.transform=`scaleX(${prog.toFixed(3)})`;
 }
 const onScroll=()=>{if(!raf)raf=requestAnimationFrame(update);};
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);update();
 const onMouse=e=>{stage.style.setProperty('--mx',((e.clientX/innerWidth-.5)*2).toFixed(3));stage.style.setProperty('--my',((e.clientY/innerHeight-.5)*2).toFixed(3));};
 stage.addEventListener('pointermove',onMouse);
 $('.dh-index').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;const i=Number(b.dataset.go);scrollTo({top:stage.offsetTop+(stage.offsetHeight-innerHeight)*((i+.5)/N),behavior:'smooth'});});
 const io=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;io.unobserve(en.target);const el=en.target,to=Number(el.dataset.count),t0=performance.now();const step=now=>{const k=clamp((now-t0)/1400,0,1);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}),{threshold:.6});
 $$('[data-count]').forEach(el=>io.observe(el));
 const core=$('#dh-core'),spiceEls=$$('.dh-spice');
 const setTool=i=>{core.textContent=TOOLS[i][0];core.style.setProperty('--sc',TOOLS[i][2]);spiceEls.forEach((b,j)=>b.classList.toggle('on',i===j));};
 spiceEls.forEach((b,i)=>{b.addEventListener('mouseenter',()=>setTool(i));b.addEventListener('focus',()=>setTool(i));b.addEventListener('click',()=>setTool(i));});
 const peek=$('#dh-peek');
 const move=e=>{peek.style.transform=`translate3d(${e.clientX+28}px,${e.clientY-110}px,0)`;};
 $$('.dh-row[data-shot]').forEach(row=>{
  row.addEventListener('mouseenter',e=>{peek.innerHTML=`<img src="/assets/shots/${row.dataset.shot}-d.webp" alt="">`;peek.classList.add('on');move(e);});
  row.addEventListener('mousemove',move);row.addEventListener('mouseleave',()=>peek.classList.remove('on'));
 });
 return()=>{removeEventListener('scroll',onScroll);removeEventListener('resize',onScroll);cancelAnimationFrame(raf);io.disconnect();document.body.classList.remove('dh-on');};
}

export function storyPromo(){
 const s=SLIDES[0];
 return `<section class="shell section dh-promo-wrap"><a data-route href="/showcase" class="dh-promo" aria-label="Open the Selected Work scroll story"><div class="dh-promo-copy"><span class="dh-promo-tag">NEW · SCROLL STORY</span><h3>Selected Work, <em>served</em> one at a time</h3><p>A cinematic scroll through my projects, each shown on a real laptop and phone screen.</p><span class="dh-promo-go">Step inside ↗</span></div><div class="dh-promo-art"><div class="dh-laptop"><div class="bar"><i></i><i></i><i></i><span>${s.url}</span></div><img src="/assets/shots/${s.shot}-d.webp" alt="" loading="lazy"></div></div></a></section>`;
}
