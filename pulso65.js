/* PULSO 6.5 — Discover + PULSO ID.
   Additive layer: reads the existing public catalog and capsule snapshot.
   Does not write, migrate, or replace user data. */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const genres=[
 {name:'Melodic',label:'MELODIC HOUSE & TECHNO',desc:'Melodias, atmosfera e progressão.',filter:'Melodic'},
 {name:'Progressive',label:'PROGRESSIVE HOUSE',desc:'Viagens longas e construção de energia.',filter:'Progressive'},
 {name:'Afro',label:'AFRO HOUSE',desc:'Percussão, groove e identidade.',filter:'Afro'},
 {name:'Techno',label:'TECHNO',desc:'Ritmo hipnótico e pressão de pista.',filter:'Techno'},
 {name:'House',label:'HOUSE',desc:'Groove, elegância e movimento.',filter:'House'},
 {name:'EDM',label:'EDM & FESTIVAL',desc:'Grandes palcos e sets de festival.',filter:'EDM'}
];
const events=['Green Valley','Surreal Park','Burning Man','Tomorrowland','Warung'];
function catalog(){return Array.isArray(window.PULSO54?.sets)?window.PULSO54.sets:[];}
function genreCount(g){return catalog().filter(s=>norm(s.genre).includes(norm(g.filter))).length;}
function eventCount(e){return catalog().filter(s=>norm(s.event)===norm(e)).length;}
function installDiscover(){
 const host=$('#explorar');if(!host||$('#pulso65Discover'))return;
 const anchor=$('.discovery-panel',host);if(!anchor)return;
 const section=document.createElement('section');
 section.id='pulso65Discover';section.className='p65-discover';section.setAttribute('aria-labelledby','p65DiscoverTitle');
 section.innerHTML='<div class="p65-head"><div><span class="p65-kicker">PULSO 6.5 / DISCOVER</span><h3 id="p65DiscoverTitle">SUA PRÓXIMA <em>FREQUÊNCIA.</em></h3><p>Explore estilos e palcos usando a curadoria já disponível no PULSO.</p></div><span class="p65-live">CATÁLOGO PULSO</span></div><div class="p65-subhead">EXPLORE POR ESTILO</div><div class="p65-genre-grid">'+genres.map(g=>'<button type="button" class="p65-genre-card" data-p65-genre="'+esc(g.filter)+'"><span class="p65-genre-count">'+genreCount(g)+'</span><strong>'+g.label+'</strong><small>'+g.desc+'</small><span class="p65-go">EXPLORAR ↗</span></button>').join('')+'</div><div class="p65-subhead p65-events-label">PALCOS E FESTIVAIS</div><div class="p65-event-row">'+events.map(e=>'<button type="button" class="p65-event-chip" data-p65-event="'+esc(e)+'">'+e+' <span>'+eventCount(e)+'</span></button>').join('')+'</div>';
 anchor.insertAdjacentElement('afterend',section);
 section.addEventListener('click',ev=>{
  const genre=ev.target.closest('[data-p65-genre]');
  const event=ev.target.closest('[data-p65-event]');
  if(!genre&&!event)return;
  const button=genre?$$('[data-p54-genre]').find(b=>norm(b.dataset.p54Genre)===norm(genre.dataset.p65Genre)):$$('[data-p54-event]').find(b=>norm(b.dataset.p54Event)===norm(event.dataset.p65Event));
  if(button){button.click();$('#p54Catalog')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});}
 });
}
function updateId(){
 const capsule=$('#pulsoCapsule');if(!capsule)return;
 let panel=$('#p65Identity');
 if(!panel){
  panel=document.createElement('section');panel.id='p65Identity';panel.className='p65-identity';panel.setAttribute('aria-labelledby','p65IdentityTitle');
  const metrics=$('.capsule-metrics',capsule);if(!metrics)return;metrics.insertAdjacentElement('afterend',panel);
 }
 const minutes=Number($('#pulsoCapsuleMinutes')?.textContent||0);
 const setCount=Number($('#pulsoCapsuleSetsCount')?.textContent||0);
 const artistNode=$('#pulsoCapsuleArtists .capsule-artist-link .capsule-list-name');
 const name=artistNode?.childNodes?.[0]?.textContent?.trim()||'Sua frequência está começando';
 const activePeriod=$('[data-capsule-period][aria-pressed="true"]')?.textContent?.trim()||'ESTA SEMANA';
 const trackCount=$$('#pulsoCapsuleTracks .capsule-list-item').length;
 const hasHistory=minutes>0||setCount>0;
 if(!hasHistory){panel.innerHTML='<div class="p65-id-copy"><span class="p65-kicker">PULSO ID</span><h3 id="p65IdentityTitle">SUA FREQUÊNCIA <em>COMEÇA AQUI.</em></h3><p>Assim que você ouvir sets no PULSO, seu perfil musical aparecerá neste espaço.</p></div>';return;}
 panel.innerHTML='<div class="p65-id-copy"><span class="p65-kicker">PULSO ID / '+esc(activePeriod)+'</span><h3 id="p65IdentityTitle">SEU SOM. <em>SUA IDENTIDADE.</em></h3><p>Um retrato baseado no histórico real registrado pelo PULSO neste período.</p></div><div class="p65-id-stats"><div><small>ARTISTA #1</small><strong>'+esc(name)+'</strong></div><div><small>TEMPO OUVIDO</small><strong>'+minutes+' min</strong></div><div><small>SETS</small><strong>'+setCount+'</strong></div><div><small>FAIXAS NO RANKING</small><strong>'+trackCount+'</strong></div></div><button type="button" class="p65-share-id" id="p65ShareId">COMPARTILHAR PULSO ID ↗</button>';
 $('#p65ShareId',panel)?.addEventListener('click',async()=>{
  const text='Meu PULSO ID — '+name+' é meu artista #1. '+minutes+' minutos de música, '+setCount+' sets ouvidos. PULSO RADIO × LØSI.';
  try{if(navigator.share){await navigator.share({title:'Meu PULSO ID',text,url:location.origin});return;}}catch(e){if(e?.name==='AbortError')return;}
  try{await navigator.clipboard.writeText(text);const b=$('#p65ShareId');if(b)b.textContent='COPIADO ✓';}catch{const b=$('#p65ShareId');if(b)b.textContent='COMPARTILHAMENTO INDISPONÍVEL';}
 });
}
function refresh(){installDiscover();updateId();}
function boot(){
 refresh();
 document.addEventListener('click',ev=>{if(ev.target.closest('[data-capsule-period]'))setTimeout(updateId,0);});
 window.addEventListener('storage',ev=>{if(ev.key==='pulso_capsula_v1')setTimeout(updateId,0);});
 document.addEventListener('pulso:festival-catalog-updated',refresh);
 const metrics=$('.capsule-metrics');
 if(metrics&&'MutationObserver'in window){const observer=new MutationObserver(()=>updateId());observer.observe(metrics,{subtree:true,childList:true,characterData:true});}
 document.addEventListener('DOMContentLoaded',()=>setTimeout(updateId,60),{once:true});
 window.PULSO65={refresh,version:'6.5.0'};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();