/* PULSO 6.0 — home orchestration and navigation polish.
   This layer rearranges existing sections only; it does not recreate data or players. */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const ORDER=[
 '.pulso-artist-ribbon',
 '#desert',
 '#p54Catalog',
 '#pulsoAgenda',
 '#p54SignatureSection',
 '#pulso5',
 '#explorar',
 '#p54Djs',
 '#pulsoCapsule',
 '#losiOriginals',
 '#pulsoCommunitySets',
 '.p52-reels-banner',
 '#pulsoMoments',
 '#p51Streaming',
 '.p54-rank-section',
 '#p54ClubRank',
 '.submit-banner'
];
const SHORTCUTS=[
 {id:'explorar',eyebrow:'EXPLORE',title:'Descubra sons',copy:'Novas frequências para sua próxima sessão.',mark:'01'},
 {id:'p54Catalog',eyebrow:'FESTIVAIS',title:'Grandes Sessions',copy:'Sets marcantes de DJs e festivais.',mark:'02'},
 {id:'pulsoCapsule',eyebrow:'SUA FREQUÊNCIA',title:'Cápsula Sonora',copy:'Seu histórico e seus artistas favoritos.',mark:'03'},
 {id:'losiOriginals',eyebrow:'EXCLUSIVO',title:'LØSI Originals',copy:'Produções autorais e novas ideias.',mark:'04'}
];
function buildQuickAccess(main,anchor){
 if($('#p6QuickAccess'))return;
 const section=document.createElement('section');
 section.id='p6QuickAccess';section.className='p6-quick-access container';
 section.setAttribute('aria-label','Acesso rápido às áreas do PULSO');
 section.innerHTML='<div class="p6-quick-head"><div><span>YOUR FREQUENCY / PULSO 6.0</span><h2>ENTRE NA SUA <em>FREQUÊNCIA.</em></h2></div><p>Uma plataforma. Todas as suas descobertas.</p></div><div class="p6-quick-grid">'+SHORTCUTS.map(x=>'<a class="p6-quick-card" href="#'+x.id+'"><span class="p6-quick-mark">'+x.mark+'</span><span class="p6-quick-eyebrow">'+x.eyebrow+'</span><strong>'+x.title+'</strong><small>'+x.copy+'</small><span class="p6-quick-arrow" aria-hidden="true">↗</span></a>').join('')+'</div>';
 anchor.insertAdjacentElement('afterend',section);
}
function arrange(){
 const main=$('#inicio');if(!main)return;
 const nodes=ORDER.map(s=>$(s,main)).filter(n=>n&&n.parentElement===main);
 if(nodes.length){const marker=nodes[0];for(const n of nodes)main.appendChild(n);main.insertBefore(nodes[0],main.firstElementChild);let cursor=nodes[0];for(let i=1;i<nodes.length;i++){cursor.insertAdjacentElement('afterend',nodes[i]);cursor=nodes[i];}}
 const anchor=$('#p54Catalog',main)||$('#desert',main);if(anchor)buildQuickAccess(main,anchor);
}
function navTracking(){
 const targets=$$('.main-nav a[href^="#"],.mobile-nav a[href^="#"]');
 const sections=ORDER.map(s=>$(s)).filter(Boolean);
 if(!('IntersectionObserver'in window)||!targets.length)return;
 const observer=new IntersectionObserver(entries=>{
  const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
  if(!visible)return;
  targets.forEach(a=>{const active=a.getAttribute('href')==='#'+visible.target.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 },{rootMargin:'-22% 0px -68% 0px',threshold:[0,.1,.35,.6]});
 sections.forEach(s=>observer.observe(s));
}
function bindShortcuts(){
 document.addEventListener('click',ev=>{
  const a=ev.target.closest('.p6-quick-card[href^="#"]');if(!a)return;
  const target=$(a.getAttribute('href'));if(!target)return;
  ev.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  if(history.replaceState)history.replaceState(null,'',a.getAttribute('href'));
 });
}
function init(){arrange();navTracking();bindShortcuts();document.documentElement.classList.add('p6-ready');}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.PULSO6=Object.freeze({version:'6.0.0',refresh:arrange,scrollTo(id){const n=document.getElementById(id);n?.scrollIntoView({behavior:'smooth',block:'start'});return !!n;}});
})();