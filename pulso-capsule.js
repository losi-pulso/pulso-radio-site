/* PULSO 6.0 — Cápsula Sonora: estatisticas locais de escuta e faixas identificadas. */
(()=>{
 'use strict';
 const KEY='pulso_capsula_v1',DAY_MS=86400000,MAX_AGE_DAYS=400;
 const $=id=>document.getElementById(id);
 let data={version:1,listens:[],tracks:[]},period='week';
 let cloudRows=[],capsuleClient=null,capsuleUser=null,cloudReady=false,cloudTimer=null,cloudBusy=false;
 const DEVICE_KEY='pulso_capsule_device_v1';
 function deviceId(){
   try{let id=localStorage.getItem(DEVICE_KEY);if(!id){id='dev_'+(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2));localStorage.setItem(DEVICE_KEY,id);}return id;}catch{return 'dev_'+location.hostname+'_'+navigator.userAgent.slice(0,35);}
 }
 const thisDevice=deviceId();
 function initCloud(){
   const cfg=window.PULSO_CONFIG||{};
   if(!window.supabase?.createClient||!cfg.supabaseUrl||!cfg.supabaseAnonKey)return;
   try{
     capsuleClient=window.supabase.createClient(cfg.supabaseUrl.trim().replace(/\/$/,''),cfg.supabaseAnonKey.trim(),{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
     capsuleClient.auth.getUser().then(({data,error})=>{capsuleUser=error?null:data?.user||null;syncCloud(true);});
     capsuleClient.auth.onAuthStateChange((_event,session)=>{capsuleUser=session?.user||null;syncCloud(true);});
   }catch(err){console.warn('PULSO cápsula: sincronização indisponível',err);}
 }
 function mergedData(){
   // O histórico remoto é a referência para todos os dispositivos; mantém também
   // eventos locais que ainda não conseguiram sincronizar com a conta.
   const cloudListenKeys=new Set(cloudRows.filter(r=>r.event_type==='listen').map(r=>String(r.device_id)+'|'+String(r.day).slice(0,10)+'|'+String(r.item_key)));
   const cloudTrackKeys=new Set(cloudRows.filter(r=>r.event_type!=='listen').map(r=>String(r.device_id)+'|'+String(r.day).slice(0,10)+'|'+String(r.item_key)));
   const listens=data.listens
     .filter(x=>!cloudListenKeys.has(thisDevice+'|'+String(x.day).slice(0,10)+'|'+String(x.id)))
     .map(x=>({...x,_device:thisDevice}));
   const tracks=data.tracks
     .filter(x=>!cloudTrackKeys.has(thisDevice+'|'+String(x.day).slice(0,10)+'|'+[x.artist,x.title,x.source].join('|').toLowerCase().slice(0,240)))
     .map(x=>({...x,_device:thisDevice}));
   for(const r of cloudRows){
     if(r.event_type==='listen')listens.push({day:String(r.day).slice(0,10),id:r.item_key,artist:r.artist,title:r.title,seconds:Number(r.seconds)||0,cover:r.cover||'',_device:r.device_id});
     else tracks.push({day:String(r.day).slice(0,10),title:r.title,artist:r.artist,source:r.source==='identified'?'identified':'manual',count:Number(r.count)||1,setId:'',_device:r.device_id});
   }
   return {listens,tracks};
 }
 function scheduleCloudSync(){
   if(!capsuleUser||!capsuleClient)return;
   if(cloudTimer)clearTimeout(cloudTimer);
   cloudTimer=setTimeout(()=>syncCloud(true),1800);
 }
 async function syncCloud(pushLocal=false){
   if(!capsuleClient||!capsuleUser){cloudRows=[];cloudReady=false;draw();return;}
   if(cloudBusy)return;
   cloudBusy=true;
   try{
     if(pushLocal){
       const rows=[
         ...data.listens.map(r=>({user_id:capsuleUser.id,device_id:thisDevice,day:r.day,event_type:'listen',item_key:String(r.id),artist:r.artist,title:r.title||r.artist,seconds:Number(r.seconds)||0,count:0,source:'listen',cover:r.cover||null,updated_at:new Date().toISOString()})),
         ...data.tracks.map(r=>({user_id:capsuleUser.id,device_id:thisDevice,day:r.day,event_type:'track',item_key:[r.artist,r.title,r.source].join('|').toLowerCase().slice(0,240),artist:r.artist,title:r.title,seconds:0,count:Number(r.count)||1,source:r.source==='identified'?'identified':'manual',cover:null,updated_at:new Date().toISOString()}))
       ];
       if(rows.length){
         const {error}=await capsuleClient.from('pulso_capsule_events').upsert(rows,{onConflict:'user_id,device_id,day,event_type,item_key'});
         if(error)throw error;
       }
     }
     const {data:rows,error}=await capsuleClient.from('pulso_capsule_events').select('device_id,day,event_type,item_key,artist,title,seconds,count,source,cover,updated_at').eq('user_id',capsuleUser.id).order('day',{ascending:false}).limit(10000);
     if(error)throw error;
     cloudRows=rows||[];cloudReady=true;draw();
   }catch(err){console.warn('PULSO cápsula: falha ao sincronizar histórico',err);setCloudStatus('Não foi possível sincronizar agora. Seu histórico continua salvo neste aparelho.');}
   finally{cloudBusy=false;}
 }
 function setCloudStatus(message){
   const el=$('pulsoCapsuleStatus');if(el)el.textContent=message;
 }
 let ytPlayer=null,ytSet=null,ytPlaying=false,ytLastTime=null,ytTick=null;
 let nativeAudio=null,nativeSet=null,nativeLastTime=null,nativeTick=null;
 const escape=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const norm=s=>String(s||'').trim().replace(/\s+/g,' ').slice(0,110);
 const dayString=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 function startDay(p){
   const d=new Date();d.setHours(0,0,0,0);
   if(p==='month')d.setDate(1);
   else d.setDate(d.getDate()-((d.getDay()+6)%7));
   return d;
 }
 function clean(){
   const limit=new Date(Date.now()-MAX_AGE_DAYS*DAY_MS).toISOString().slice(0,10);
   data.listens=data.listens.filter(r=>r&&r.day>=limit&&r.artist&&Number.isFinite(Number(r.seconds))).slice(-2000);
   data.tracks=data.tracks.filter(r=>r&&r.day>=limit&&r.title&&r.artist).slice(-1000);
 }
 function load(){
   try{
     const raw=JSON.parse(localStorage.getItem(KEY)||'null');
     if(raw?.version===1&&Array.isArray(raw.listens)&&Array.isArray(raw.tracks))data=raw;
   }catch{}
   clean();
 }
 function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}}
 const dateLabel=p=>{
   const d=new Date();
   return p==='all'?'Todo o histórico':p==='month'?new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(d):
     'Semana de '+new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}).format(startDay('week'));
 };
 function addSeconds(set,seconds){
   if(!set?.artist||!set?.id)return;
   const delta=Number(seconds);if(!Number.isFinite(delta)||delta<=0||delta>12)return;
   const day=dayString(new Date()),id=String(set.id);
   let r=data.listens.find(x=>x.day===day&&x.id===id);
   if(!r){r={day,id,artist:norm(set.artist),title:norm(set.title)||norm(set.artist),seconds:0,cover:set.cover||''};data.listens.push(r);}
   r.seconds+=delta;
   save();
   scheduleCloudSync();
   draw();
 }
 function observed(youtubePlayer,set){
   ytPlayer=youtubePlayer||null;
   ytSet=set||null;
   ytPlaying=false;
   ytLastTime=null;
   if(ytTick)clearInterval(ytTick);
   if(!ytPlayer||!ytSet)return;
   ytTick=setInterval(()=>{
     if(!ytPlayer||!ytSet){ytLastTime=null;return;}
     try{
       const state=ytPlayer.getPlayerState?.(),muted=ytPlayer.isMuted?.();
       const t=Number(ytPlayer.getCurrentTime?.());
       if(state!==1||muted!==false||!Number.isFinite(t)){ytLastTime=null;return;}
       if(ytLastTime!==null){
         const d=t-ytLastTime;
         if(d>0&&d<=45)addSeconds(ytSet,Math.min(d,30));
       }
       ytLastTime=t;
     }catch{ytLastTime=null}
   },4000);
 }
 function ytState(state){
   ytPlaying=Number(state)===1;
   if(!ytPlaying)ytLastTime=null;
 }
 function detachYouTube(){ytPlayer=null;ytSet=null;ytPlaying=false;ytLastTime=null;if(ytTick)clearInterval(ytTick);ytTick=null;}
 function observeNative(post,audio){
   if(nativeTick)clearInterval(nativeTick);
   nativeAudio=audio;nativeSet=post;nativeLastTime=null;
   if(!audio||!post?.id)return;
   nativeTick=setInterval(()=>{
     if(!nativeAudio||!nativeSet||nativeAudio.paused||nativeAudio.muted||nativeAudio.volume===0){nativeLastTime=null;return;}
     const t=Number(nativeAudio.currentTime);
     if(!Number.isFinite(t)){nativeLastTime=null;return}
     if(nativeLastTime!==null){const d=t-nativeLastTime;if(d>0&&d<=45)addSeconds(nativeSet,Math.min(d,30))}
     nativeLastTime=t;
   },4000);
 }
 function recordTrack({title,artist,source='manual',setId=''}){
   const cleaned={title:norm(title),artist:norm(artist),source:source==='identified'?'identified':'manual',setId:String(setId||''),day:dayString(new Date())};
   if(!cleaned.title||!cleaned.artist)return false;
   const todaySame=data.tracks.find(x=>x.day===cleaned.day&&x.title.toLowerCase()===cleaned.title.toLowerCase()&&x.artist.toLowerCase()===cleaned.artist.toLowerCase()&&x.source===cleaned.source);
   if(todaySame)todaySame.count=Math.min(999,(Number(todaySame.count)||1)+1);
   else data.tracks.push({...cleaned,count:1});
   save();scheduleCloudSync();draw();
   return true;
 }
 const rangeRows=()=>{const cutoff=period==='all'?'0000-01-01':dayString(startDay(period));return mergedData().listens.filter(x=>x.day>=cutoff);};
 const rangeTracks=()=>{const cutoff=period==='all'?'0000-01-01':dayString(startDay(period));return mergedData().tracks.filter(x=>x.day>=cutoff);};
 const collect=(rows,key)=>{
   const m=new Map();
   for(const r of rows){const name=r[key];if(!name)continue;const a=m.get(name)||{name,seconds:0,cover:r.cover||'',times:0};a.seconds+=Number(r.seconds)||0;a.times++;m.set(name,a);}
   return [...m.values()].sort((a,b)=>b.seconds-a.seconds);
 };

 const artistKey=name=>norm(name).replace(/[øØ]/g,'o').replace(/[æÆ]/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ').trim();
 const catalogKey=name=>String(name||'').replace(/[øØ]/g,'o').replace(/[æÆ]/g,'ae').replace(/[œŒ]/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g,' ').trim();
 const photoLookupPending=new Set(),photoFallbackTried=new Set();
 function applyArtistPhoto(name,url){
   const key=artistKey(name);
   const button=[...document.querySelectorAll('#pulsoCapsuleArtists [data-capsule-artist]')].find(el=>el.dataset.capsuleArtist===key);
   const avatar=button?.querySelector('.capsule-avatar');
   if(!avatar||!url)return;
   const current=avatar.querySelector('img');
   if(current?.dataset.photoUrl===url)return;
   const img=document.createElement('img');img.src=url;img.alt='Foto de '+name;img.loading='lazy';img.decoding='async';img.dataset.photoUrl=url;
   img.onerror=()=>{img.remove();requestArtistPhoto(name,true);};
   avatar.replaceChildren(img);
 }
 async function requestArtistPhoto(name,force=false){
   const clean=norm(name),key=catalogKey(clean),photos=window.PULSO_ARTIST_PHOTOS||(window.PULSO_ARTIST_PHOTOS={});
   if(!clean||key.length<3||photoLookupPending.has(key)||(!force&&Object.keys(photos).some(k=>key===catalogKey(k)||key.includes(catalogKey(k)))))return;
   if(photoFallbackTried.has(key))return;
   photoLookupPending.add(key);photoFallbackTried.add(key);
   const cachedKey='pulso_artist_photo_cache_v2';
   try{
     const cached=JSON.parse(sessionStorage.getItem(cachedKey)||'{}');
     if(cached[key]){photos[clean.toLowerCase()]=cached[key];applyArtistPhoto(clean,cached[key]);return;}
   }catch{}
   try{
     const params=new URLSearchParams({action:'query',list:'search',srsearch:'"'+clean+'" DJ',srlimit:'6',format:'json',origin:'*'});
     const response=await fetch('https://en.wikipedia.org/w/api.php?'+params.toString(),{headers:{Accept:'application/json'}});
     if(!response.ok)throw new Error('Wikipedia search unavailable');
     const result=await response.json(),matches=(result?.query?.search||[]);
     const title=matches.find(item=>catalogKey(item.title).includes(key)||key.includes(catalogKey(item.title)))?.title||matches[0]?.title;
     if(!title)return;
     const pageParams=new URLSearchParams({action:'query',prop:'pageimages',piprop:'thumbnail',pithumbsize:'640',titles:title,format:'json',origin:'*'});
     const pageResponse=await fetch('https://en.wikipedia.org/w/api.php?'+pageParams.toString(),{headers:{Accept:'application/json'}});
     if(!pageResponse.ok)throw new Error('Wikipedia image unavailable');
     const pageData=await pageResponse.json(),page=Object.values(pageData?.query?.pages||{})[0],url=page?.thumbnail?.source;
     if(!url||!/^https:\/\/upload\.wikimedia\.org\//i.test(url))return;
     photos[clean.toLowerCase()]=url;
     try{const cached=JSON.parse(sessionStorage.getItem(cachedKey)||'{}');cached[key]=url;sessionStorage.setItem(cachedKey,JSON.stringify(cached));}catch{}
     applyArtistPhoto(clean,url);
   }catch(error){console.info('PULSO: foto indisponível para '+clean,error);}
   finally{photoLookupPending.delete(key);}
 }
 function artistPhoto(name){
   const photos=window.PULSO_ARTIST_PHOTOS||{},key=catalogKey(name);
   const match=Object.keys(photos).find(k=>key===catalogKey(k)||key.includes(catalogKey(k))||catalogKey(k).includes(key));
   if(match)return photos[match];
   requestArtistPhoto(name);
   return '';
 }
 function canonicalArtist(row){
   const catalog=Array.isArray(window.PULSO54?.sets)?window.PULSO54.sets:[];
   const id=String(row?.id||'');
   // Primeiro usa o ID estável do set (inclui IDs db-... do catálogo Supabase).
   let match=catalog.find(set=>String(set.id||'')===id||String(set.video_id||set.videoId||'')===id);
   // Para registros antigos cujo ID mudou, usa o título exato do set como segunda referência.
   if(!match){
     const titleKey=catalogKey(row?.title);
     if(titleKey)match=catalog.find(set=>catalogKey(set.title)===titleKey);
   }
   // Corrige registros legados em que o campo artist recebeu o próprio título do vídeo.
   if(!match){
     const artistKeyFromRow=catalogKey(row?.artist);
     if(artistKeyFromRow)match=catalog.find(set=>catalogKey(set.title)===artistKeyFromRow);
   }
   return norm(match?.artist)||norm(row?.artist);
 }
 function collectArtists(rows){
   const map=new Map();
   for(const row of rows){
     const artist=canonicalArtist(row);
     if(!artist)continue;
     const key=artistKey(artist),item=map.get(key)||{name:artist,seconds:0,sets:new Map()};
     item.seconds+=Number(row.seconds)||0;
     const setKey=String(row.id||'')+'|'+String(row.title||'').toLowerCase();
     const set=item.sets.get(setKey)||{id:String(row.id||''),title:norm(row.title)||artist,seconds:0};
     set.seconds+=Number(row.seconds)||0;item.sets.set(setKey,set);map.set(key,item);
   }
   return [...map.values()].map(a=>({...a,sets:[...a.sets.values()].sort((x,y)=>y.seconds-x.seconds)})).sort((a,b)=>b.seconds-a.seconds);
 }
 let expandedArtist='';
 function renderArtistSets(artists){
   const list=$('pulsoCapsuleArtists');if(!list)return;
   let host=$('pulsoCapsuleArtistSets');
   if(!host){host=document.createElement('div');host.id='pulsoCapsuleArtistSets';list.insertAdjacentElement('afterend',host);}
   const artist=artists.find(a=>artistKey(a.name)===expandedArtist);
   if(!artist){host.hidden=true;if(host.innerHTML)host.innerHTML='';host.dataset.renderKey='';return;}
   host.hidden=false;
   const detailMarkup='<div class="capsule-artist-detail-head"><strong>'+escape(artist.name)+'</strong><span>'+artist.sets.length+' set(s) · '+dur(artist.seconds)+'</span></div>'+
     (artist.sets.length?artist.sets.map((set,i)=>'<div class="capsule-artist-set"><span class="capsule-number">'+(i+1)+'</span><span class="capsule-list-name">'+escape(set.title)+'<small>'+dur(set.seconds)+' ouvidos</small></span>'+(set.id?'<button type="button" class="capsule-play-set" data-capsule-play="'+escape(set.id)+'">OUVIR</button>':'')+'</div>').join(''):'<p class="capsule-empty">Nenhum set associado a este artista neste período.</p>');
   if(host.dataset.renderKey!==detailMarkup){host.innerHTML=detailMarkup;host.dataset.renderKey=detailMarkup;}
   if(!$('pulsoCapsuleArtistSetStyles')){const style=document.createElement('style');style.id='pulsoCapsuleArtistSetStyles';style.textContent=`
#pulsoCapsuleArtists .capsule-artist-link{position:relative;width:100%;text-align:left;cursor:pointer;color:#eff8ed;border:1px solid #ffffff10;border-radius:13px;padding:12px 11px;background:linear-gradient(110deg,#ffffff08,#ffffff02);font:inherit;transition:transform .18s,border-color .18s,background .18s;grid-template-columns:30px minmax(0,1fr) auto;align-items:center;gap:11px}
#pulsoCapsuleArtists .capsule-artist-link:hover{transform:translateY(-1px);border-color:#c7ed8360;background:linear-gradient(110deg,#c7ed8315,#ffffff03)}
#pulsoCapsuleArtists .capsule-artist-link[aria-expanded=true]{border-color:#c7ed83a0;background:linear-gradient(110deg,#c7ed831b,#ffffff05);box-shadow:inset 3px 0 #c7ed83,0 8px 22px #0003}
#pulsoCapsuleArtists .capsule-artist-link .capsule-number{display:grid;place-items:center;width:27px;height:27px;border:1px solid #c7ed8330;border-radius:9px;background:#c7ed8312;color:#d5f59d;font-size:13px}
#pulsoCapsuleArtists .capsule-artist-link .capsule-list-name{font-size:12px;font-weight:800;line-height:1.35}
#pulsoCapsuleArtists .capsule-artist-link .capsule-list-name small,.capsule-artist-set .capsule-list-name small{display:block;color:#9eae99;font-size:10px;font-weight:500;margin-top:5px}
#pulsoCapsuleArtists .capsule-artist-link .capsule-duration{padding:5px 8px;border-radius:999px;background:#c7ed8312;color:#d5f59d;font-size:10px}
.capsule-artist-detail-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 15px;margin:12px 0 5px;background:radial-gradient(ellipse at 90% 0%,#c7ed8318,transparent 55%),linear-gradient(135deg,#1a271b,#111812);border:1px solid #c7ed8340;border-radius:13px;color:#e8f6df;font-size:12px}
.capsule-artist-detail-head strong{font:800 14px/1.3 'Space Grotesk',sans-serif}
.capsule-artist-detail-head span{color:#c7ed83;font-size:10px;font-weight:700;white-space:nowrap}
.capsule-artist-set{display:flex;align-items:center;gap:11px;padding:11px 10px;border-bottom:1px solid #ffffff0c;transition:background .18s}
.capsule-artist-set:hover{background:#ffffff06}
.capsule-artist-set .capsule-number{display:grid;place-items:center;min-width:25px;height:25px;border-radius:8px;background:#ffffff09;color:#a9ba9f;font-size:11px}
.capsule-artist-set .capsule-list-name{flex:1;min-width:0;font-size:11px;line-height:1.4;font-weight:700}
.capsule-play-set{border:1px solid #c7ed8360;background:linear-gradient(135deg,#c7ed83,#a9d76b);color:#172113;border-radius:999px;padding:7px 13px;font-size:9px;letter-spacing:.07em;font-weight:900;cursor:pointer;transition:filter .18s,transform .18s}
.capsule-play-set:hover{filter:brightness(1.1);transform:translateY(-1px)}
#pulsoCapsuleArtistSets[hidden]{display:none}
@media(max-width:680px){#pulsoCapsuleArtists .capsule-artist-link{padding:11px 9px;grid-template-columns:27px minmax(0,1fr) auto;gap:8px}.capsule-artist-detail-head{align-items:flex-start;flex-direction:column;gap:5px}.capsule-artist-set{gap:8px;padding:10px 6px}.capsule-play-set{padding:7px 10px}}
` ;document.head.appendChild(style);}
 }
 const minutes=seconds=>Math.floor((Number(seconds)||0)/60);
 const dur=secs=>{
   const n=Math.floor(secs);
   if(n<60)return n+' s';
   const h=Math.floor(n/3600),m=Math.floor(n%3600/60);
   return h?h+'h '+m+'min':m+' min';
 };
 function safeImg(url){try{const u=new URL(url);return u.protocol==='https:'?u.href:''}catch{return''}}
 function draw(){
   const root=$('pulsoCapsule');if(!root)return;
   const rows=rangeRows(),total=rows.reduce((a,b)=>a+Number(b.seconds||0),0);
   const artistGroups=collectArtists(rows),artists=artistGroups.slice(0,5),sets=collect(rows,'title').slice(0,5);
   const trackMap=new Map();
   for(const t of rangeTracks()){const key=(t.artist+'|'+t.title).toLowerCase(),v=trackMap.get(key)||{artist:t.artist,title:t.title,count:0,confirmed:false,manual:false};v.count+=Number(t.count)||1;v.confirmed||=t.source==='identified';v.manual||=t.source==='manual';trackMap.set(key,v);}
   const tracks=[...trackMap.values()].sort((a,b)=>b.count-a.count).slice(0,5);
   $('pulsoCapsuleWhen').textContent=dateLabel(period);
   $('pulsoCapsuleMinutes').textContent=new Intl.NumberFormat('pt-BR').format(minutes(total));
   $('pulsoCapsuleSetsCount').textContent=String(rows.length?new Set(rows.map(r=>r.id)).size:0);
   document.querySelectorAll('[data-capsule-period]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.capsulePeriod===period)));
   const empty=what=>'<div class="capsule-empty">'+what+'</div>';
   const artistMarkup=artists.length?artists.map((a,i)=>{const photo=artistPhoto(a.name);const initials=a.name.split(/\s+/).slice(0,2).map(v=>v[0]||'').join('').toUpperCase();return '<button type="button" class="capsule-list-item capsule-artist-link" data-capsule-artist="'+escape(artistKey(a.name))+'" aria-expanded="'+(expandedArtist===artistKey(a.name))+'"><span class="capsule-number">'+(i+1)+'</span><span class="capsule-avatar">'+(photo?'<img src="'+escape(photo)+'" alt="Foto de '+escape(a.name)+'" loading="lazy" decoding="async">':'<b>'+escape(initials)+'</b>')+'</span><span class="capsule-list-name">'+escape(a.name)+'<small>'+a.sets.length+' set(s) vinculados · toque para ver sets</small></span><span class="capsule-duration">'+dur(a.seconds)+'</span></button>';}).join(''):empty('Seus DJs mais ouvidos aparecerão aqui assim que você ouvir um set com som.');
   const artistList=$('pulsoCapsuleArtists');if(artistList.innerHTML!==artistMarkup)artistList.innerHTML=artistMarkup;
   renderArtistSets(artistGroups);
   const setsMarkup=sets.length?sets.map((a,i)=>'<div class="capsule-list-item"><span class="capsule-number">'+(i+1)+'</span><span class="capsule-list-name">'+escape(a.name)+'</span><span class="capsule-duration">'+dur(a.seconds)+'</span></div>').join(''):empty('Os sets mais reproduzidos aparecerão aqui.');
   const setsList=$('pulsoCapsuleSets');if(setsList.innerHTML!==setsMarkup)setsList.innerHTML=setsMarkup;
   const tracksMarkup=tracks.length?tracks.map((a,i)=>'<div class="capsule-list-item"><span class="capsule-number">'+(i+1)+'</span><span class="capsule-list-name">'+escape(a.title)+'<small>'+escape(a.artist)+' · '+(a.confirmed?'Identificada':'Registrada manualmente')+'</small></span><span class="capsule-duration">'+a.count+'×</span></div>').join(''):empty('Ainda não há faixas identificadas. O nome do DJ set não é considerado uma música.');
   const tracksList=$('pulsoCapsuleTracks');if(tracksList.innerHTML!==tracksMarkup)tracksList.innerHTML=tracksMarkup;
   const scope=$('pulsoCapsuleStatus');
   if(scope)scope.textContent=cloudReady?'Histórico sincronizado da sua conta, reunindo os dispositivos que enviaram dados ao PULSO.':'Histórico local deste aparelho. Entre na conta e aguarde a sincronização para reunir dados de outros dispositivos.';
   const personal=document.querySelector('.capsule-personal');if(personal)personal.textContent=cloudReady?'CONTA SINCRONIZADA · DISPOSITIVOS CONECTADOS':'DADOS LOCAIS · SINCRONIZAÇÃO PENDENTE';
   return {artists,sets,tracks,total,setsCount:new Set(rows.map(r=>r.id)).size};
 }
 function saveImage(){
   const summary=draw();if(!summary)return;
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1650;
   const g=canvas.getContext('2d');if(!g)return;
   const bg=g.createLinearGradient(0,0,1080,1410);bg.addColorStop(0,'#182b21');bg.addColorStop(1,'#0a100e');g.fillStyle=bg;g.fillRect(0,0,1080,1650);
   const txt=(t,x,y,size=30,color='#e8f4dc',weight=600)=>{g.fillStyle=color;g.font=weight+' '+size+'px Arial,sans-serif';g.fillText(String(t),x,y)};
   g.fillStyle='#d1ff6b';g.fillRect(66,72,7,64);
   txt('PULSO RADIO × LØSI',93,111,31,'#d1ff6b',800);
   txt('MINHA CÁPSULA SONORA',66,205,51,'#fff',800);
   txt(dateLabel(period).toUpperCase(),66,253,26,'#aac49f',700);
   txt('TEMPO REPRODUZIDO COM SOM',66,350,28,'#d2ff90',800);
   txt(new Intl.NumberFormat('pt-BR').format(minutes(summary.total))+' MINUTOS',66,435,63,'#84e9a8',800);
   const cols=[['ARTISTAS MAIS OUVIDOS',summary.artists],['SETS MAIS OUVIDOS',summary.sets],['FAIXAS REGISTRADAS',summary.tracks]];
   let y=542;
   for(const [head,list] of cols){
     txt(head,66,y,28,'#e4ffbe',800);y+=50;
     if(!list.length){txt(period==='all'?'Sem dados no histórico disponível':'Sem dados nesta '+(period==='week'?'semana':'mês'),73,y,23,'#8da892',500);y+=43;}
     else for(let i=0;i<Math.min(list.length,5);i++){let item=list[i];let label=item.name||item.title||'';if(label.length>40)label=label.slice(0,37)+'…';txt((i+1)+'. '+label,77,y,25,'#fff',600);y+=39;}
     y+=36;
   }
   txt('Dados locais do PULSO · Faixas dos sets não são inferidas automaticamente',66,1545,20,'#8ca48c',500);
   txt('pulso-radio-site.pages.dev',66,1590,21,'#d1ff6b',600);
   const link=document.createElement('a');link.download='capsula-sonora-pulso-'+period+'.png';link.href=canvas.toDataURL('image/png');link.click();
 }
 function onIdentification(event){
   const match=event?.detail;
   if(match?.title&&match?.artist)recordTrack({title:match.title,artist:match.artist,source:'identified'});
 }
 document.addEventListener('click',event=>{
   const artistButton=event.target.closest('[data-capsule-artist]');
   if(artistButton){const key=artistButton.dataset.capsuleArtist;expandedArtist=expandedArtist===key?'':key;draw();return;}
   const playButton=event.target.closest('[data-capsule-play]');
   if(playButton){
     const id=playButton.dataset.capsulePlay;
     const catalogSet=(window.PULSO54?.sets||[]).find(set=>String(set.id)===String(id));
     if(catalogSet?.url&&window.PULSO_VIDEO?.open?.(catalogSet))return;
     if(window.PULSO_APP?.playById){window.PULSO_APP.playById(id);return;}
     const card=document.querySelector('[data-id="'+CSS.escape(id)+'"] [data-action="play"]');card?.click();return;
   }
 });
 document.addEventListener('DOMContentLoaded',()=>{
   load();draw();initCloud();
   document.querySelectorAll('[data-capsule-period]').forEach(button=>button.addEventListener('click',()=>{period=button.dataset.capsulePeriod;draw()}));
   $('pulsoCapsuleIdentify')?.addEventListener('click',()=>{$('identifyRadio')?.click();});
   $('pulsoCapsuleTrackForm')?.addEventListener('submit',event=>{
     event.preventDefault();
     const form=event.currentTarget,title=form.elements.namedItem('trackTitle')?.value,artist=form.elements.namedItem('trackArtist')?.value;
     if(recordTrack({title,artist})){form.reset();$('pulsoCapsuleFormStatus').textContent='Faixa adicionada ao histórico como registro manual.';}
   });
   document.addEventListener('pulso:track-identified',onIdentification);
   document.addEventListener('pulso:festival-catalog-updated',()=>draw());
   window.addEventListener('storage',event=>{if(event.key===KEY){load();draw();}});
 });
 window.PULSO_CAPSULE={observeYouTube:observed,onYouTubeState:ytState,detachYouTube,observeNative,recordTrack,refresh:draw,getSnapshot:()=>({...(draw()||{artists:[],sets:[],tracks:[],total:0}),period,label:dateLabel(period)}),sync:()=>syncCloud(true)};
})();