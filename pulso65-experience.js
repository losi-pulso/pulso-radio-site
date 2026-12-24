/* PULSO 6.5.1 — safe experience enhancement hooks */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s);
function markHero(){
 const hero=$('#desert');if(!hero||hero.dataset.p651Ready)return;
 hero.dataset.p651Ready='true';
 const kicker=$('.p54-kicker',hero);
 if(kicker)kicker.textContent='PULSO RADIO × LØSI  /  DESERT FREQUENCIES  /  EXPERIÊNCIA SONORA';
 const title=$('#p54Title',hero);
 if(title)title.setAttribute('aria-label','Além do Amanhecer — PULSO Radio');
}
function markFestivalChapter(){
 const section=$('#p54Catalog');if(!section||section.dataset.p651Ready)return;
 section.dataset.p651Ready='true';
 const heading=$('#p54CatalogTitle',section);
 if(heading)heading.setAttribute('aria-label','Festivais e grandes sessions do PULSO');
}

function installUniverse(){
 const hero=$('#desert');if(!hero||$('.p651-universe',hero))return;
 const art=$('.p54-desert-art',hero);if(!art)return;
 const universe=document.createElement('div');universe.className='p651-universe';universe.setAttribute('aria-hidden','true');
 universe.innerHTML='<div class="p651-starfield"></div><div class="p651-scan"></div><div class="p651-core"><div class="p651-ring r2"></div><div class="p651-ring"></div><div class="p651-ring r3"></div><div class="p651-sun"></div><span class="p651-orbit-dot"></span></div><div class="p651-hud"><strong>FREQUENCY PORTAL</strong><span>BLACK ROCK CITY · 40°47′N</span><span>TRANSMITTING WORLDWIDE</span></div><div class="p651-side-label">SOUND IS THE UNIVERSAL LANGUAGE · PULSO 6.5</div><div class="p651-label">A JOURNEY BEYOND THE NIGHT<b>FOLLOW THE FREQUENCY</b></div><div class="p651-bottomline"></div><div class="p651-signal"><i></i>SIGNAL ONLINE / 24—7</div>';
 art.appendChild(universe);
 const meter=$('.p54-desert-meter',hero);
 if(meter&&!meter.dataset.p651Bars){meter.dataset.p651Bars='1';Array.from(meter.children).forEach((bar,i)=>{bar.style.setProperty('--p65-bar',(7+Math.round((Math.sin(i*1.7)+1)*12))+'px');bar.style.setProperty('--p65-delay',(i*.065)+'s');bar.style.setProperty('--p65-speed',(0.55+(i%5)*.17)+'s');});}
}

function init(){markHero();markFestivalChapter();installUniverse();window.PULSO651={version:'6.5.1',refresh(){markHero();markFestivalChapter();installUniverse();}};}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();