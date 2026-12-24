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
function init(){markHero();markFestivalChapter();window.PULSO651={version:'6.5.1',refresh(){markHero();markFestivalChapter();}};}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();