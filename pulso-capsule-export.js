/* PULSO 5.16 | Story 9:16 e quadrado 1:1, sem dados inventados. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const URL_API=window.URL||window.webkitURL;
 const photoCache=new Map();
 const normalizeArtist=s=>String(s||'').replace(/[øØ]/g,'o').replace(/[æÆ]/g,'ae').replace(/[œŒ]/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const storyPhotoFallbacks=new Set();
 async function fallbackStoryPhoto(name,img){
   const key=normalizeArtist(name);if(!key||storyPhotoFallbacks.has(key))return;
   storyPhotoFallbacks.add(key);
   try{
     const params=new URLSearchParams({action:'query',list:'search',srsearch:'"'+name+'" DJ',srlimit:'6',format:'json',origin:'*'});
     const response=await fetch('https://en.wikipedia.org/w/api.php?'+params.toString(),{headers:{Accept:'application/json'}});
     if(!response.ok)return;
     const data=await response.json(),matches=data?.query?.search||[];
     const title=matches.find(item=>normalizeArtist(item.title).includes(key)||key.includes(normalizeArtist(item.title)))?.title||matches[0]?.title;
     if(!title)return;
     const p=new URLSearchParams({action:'query',prop:'pageimages',piprop:'thumbnail',pithumbsize:'640',titles:title,format:'json',origin:'*'});
     const pageResponse=await fetch('https://en.wikipedia.org/w/api.php?'+p.toString(),{headers:{Accept:'application/json'}});
     if(!pageResponse.ok)return;
     const pageData=await pageResponse.json(),url=Object.values(pageData?.query?.pages||{})[0]?.thumbnail?.source;
     if(!url||!/^https:\/\/upload\.wikimedia\.org\//i.test(url))return;
     const cached=new Image();cached.crossOrigin='anonymous';cached.decoding='async';cached.src=url;photoCache.set(url,cached);
     window.PULSO_ARTIST_PHOTOS=window.PULSO_ARTIST_PHOTOS||{};window.PULSO_ARTIST_PHOTOS[String(name).toLowerCase()]=url;
     img.src=url;
   }catch(error){console.info('PULSO Story: fallback de foto indisponível',error);}
 }
 function artistPhoto(name){
   const photos=window.PULSO_ARTIST_PHOTOS||{},n=normalizeArtist(name);
   const key=Object.keys(photos).find(k=>n===normalizeArtist(k)||n.includes(normalizeArtist(k))||normalizeArtist(k).includes(n));
   if(!key)return null;
   const url=photos[key];
   if(!photoCache.has(url)){
     const img=new Image();img.crossOrigin='anonymous';img.decoding='async';img.referrerPolicy='no-referrer';
     img.onerror=()=>fallbackStoryPhoto(name,img);
     img.src=url;photoCache.set(url,img);
   }
   return photoCache.get(url);
 }
 Object.keys(window.PULSO_ARTIST_PHOTOS||{}).slice(0,36).forEach(name=>artistPhoto(name));
 let previewUrl=null,previewFile=null;
 let isBusy=false;
 const getData=()=>window.PULSO_CAPSULE?.getSnapshot?.();
 const num=v=>new Intl.NumberFormat('pt-BR').format(Math.max(0,Math.floor(Number(v)||0)));
 const time=v=>{const n=Math.max(0,Number(v)||0);return n>=3600?Math.floor(n/3600)+'h '+Math.floor(n%3600/60)+'min':Math.floor(n/60)+'min';};
 const style=(ctx,font,color)=>{ctx.font=font;ctx.fillStyle=color;ctx.textBaseline='alphabetic';};
 function t(ctx,str,x,y,font,color,maxWidth){
   style(ctx,font,color);let text=String(str||'');
   if(maxWidth){
     while(text.length>2&&ctx.measureText(text).width>maxWidth)text=text.slice(0,-2)+'…';
   }
   ctx.fillText(text,x,y);
 }
 function rect(ctx,x,y,w,h,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fill();
 }
 function background(ctx,kind,leader,phase=0){
   const w=1080,h=kind==='story'?1920:1080;
   ctx.fillStyle='#0a110d';ctx.fillRect(0,0,w,h);
   const grad=ctx.createLinearGradient(0,0,w,h);
   grad.addColorStop(0,'#17271c');grad.addColorStop(.48,'#0b1510');grad.addColorStop(1,'#050a08');
   ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
   const pulse=.5+.5*Math.sin(phase*Math.PI*2);
   const flare=ctx.createRadialGradient(885,215,0,885,215,520+Math.sin(phase*Math.PI*2)*55);
   flare.addColorStop(0,'rgba(149,255,158,'+(0.12+pulse*.10)+')');flare.addColorStop(1,'rgba(149,255,158,0)');
   ctx.fillStyle=flare;ctx.fillRect(0,0,w,720);
   ctx.strokeStyle='rgba(197,255,124,'+(.16+pulse*.15)+')';ctx.lineWidth=3;
   [155,211,271].forEach((r,i)=>{ctx.beginPath();ctx.arc(885,215,r+Math.sin(phase*Math.PI*2+i)*8,0,Math.PI*2);ctx.stroke()});
   ctx.strokeStyle='rgba(216,255,169,.28)';ctx.lineWidth=2;
   for(let a=0;a<24;a++){const theta=a*Math.PI/12+phase*Math.PI*.16;const x=885+236*Math.cos(theta),y=215+236*Math.sin(theta);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+10*Math.cos(theta),y+10*Math.sin(theta));ctx.stroke();}
   ctx.fillStyle='rgba(198,255,128,'+(.05+pulse*.04)+')';ctx.beginPath();ctx.arc(885,215,145+pulse*7,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#c6ff7c';ctx.beginPath();ctx.arc(885,215,26,0,Math.PI*2);ctx.fill();
 }
 function header(ctx,snapshot,kind){
   const isStory=kind==='story';
   rect(ctx,73,83,9,54,4,'#c7ff7d');
   t(ctx,'PULSO  /  RADIO × LØSI',104,119,'800 31px Arial,sans-serif','#d0ff98');
   t(ctx,snapshot.period==='month'?'MÊS  /  '+snapshot.label.toUpperCase():'SEMANA  /  '+snapshot.label.toUpperCase(),76,176,'700 21px Arial,sans-serif','#a6cbb1',710);
   t(ctx,'MINHA CÁPSULA',74,isStory?435:330,'900 79px Arial,sans-serif','#ffffff',920);
   t(ctx,'SONORA.',74,isStory?522:415,'900 86px Arial,sans-serif','#a9fcad');
   const labelY=isStory?610:490;
   t(ctx,'TEMPO REPRODUZIDO COM SOM',77,labelY,'800 26px Arial,sans-serif','#b9e1ba');
   const value= num((snapshot.total||0)/60);
   t(ctx,value+' MINUTOS',74,isStory?698:573,'900 73px Arial,sans-serif','#80ebae',935);
   t(ctx,'PESSOAL • '+(snapshot.period==='month'?'MENSAL':'SEMANAL')+' • '+num(snapshot.setsCount??snapshot.sets.length)+' SETS',77,isStory?747:616,'700 21px Arial,sans-serif','#bcd5bb',900);
 }
 function rows(ctx,items,x,y,maxWidth,kind,limit=5,rankPrefix=''){
   const rowH=kind==='story'?64:72;
   if(!items.length){t(ctx,'Comece a ouvir para gerar seu ranking.',x,y+32,'500 22px Arial,sans-serif','#91a995',maxWidth);return;}
   items.slice(0,limit).forEach((item,i)=>{
     const rowY=y+i*rowH,label=item.name||item.title||'';
     t(ctx,rankPrefix+String(i+1).padStart(2,'0'),x,rowY,'900 23px Arial,sans-serif','#b7ffa5');
     t(ctx,label,x+57,rowY,'700 25px Arial,sans-serif','#f6fff1',maxWidth-58);
     const sub=item.seconds!==undefined?time(item.seconds):(item.artist||'')+' · '+(Number(item.count)||0)+'×';
     t(ctx,sub,x+57,rowY+28,'500 19px Arial,sans-serif','#9bb59c',maxWidth-58);
   });
 }
 function artistRows(ctx,items,x,y,maxWidth,kind,limit=5,startRank=1){
   const rowH=kind==='story'?64:72;
   if(!items.length){t(ctx,'Comece a ouvir para gerar seu ranking.',x,y+32,'500 22px Arial,sans-serif','#91a995',maxWidth);return;}
   items.slice(0,limit).forEach((item,i)=>{
     const rowY=y+i*rowH;
     t(ctx,String(i+startRank).padStart(2,'0'),x,rowY,'900 24px Arial,sans-serif','#b7ffa5');
     t(ctx,item.name||'',x+57,rowY,'700 23px Arial,sans-serif','#f6fff1',maxWidth-62);
     t(ctx,time(item.seconds),x+57,rowY+27,'500 18px Arial,sans-serif','#9bb59c',maxWidth-62);
     if(i<Math.min(items.length,limit)-1){ctx.strokeStyle='rgba(199,255,125,.12)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+57,rowY+39);ctx.lineTo(x+maxWidth-8,rowY+39);ctx.stroke();}
   });
 }
 function waitForArtistPhotos(snapshot,timeout=900){
   const names=(snapshot.artists||[]).map(a=>a.name).filter(Boolean);
   const images=names.map(name=>artistPhoto(name)).filter(Boolean);
   const pending=images.filter(img=>!img.complete);
   if(!pending.length)return Promise.resolve();
   return Promise.race([
     Promise.all(pending.map(img=>new Promise(resolve=>{
       img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true});
     }))),
     new Promise(resolve=>setTimeout(resolve,timeout))
   ]);
 }
 function drawPortrait(ctx,img,cx,cy,r){
   ctx.save();ctx.beginPath();ctx.arc(cx,cy,r+8,0,Math.PI*2);ctx.fillStyle='rgba(199,255,125,.13)';ctx.fill();
   ctx.beginPath();ctx.arc(cx,cy,r+2,0,Math.PI*2);ctx.strokeStyle='#c7ff7d';ctx.lineWidth=3;ctx.stroke();
   ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
   if(img?.complete&&img.naturalWidth){
     const scale=Math.max((r*2)/img.naturalWidth,(r*2)/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
     ctx.drawImage(img,cx-w/2,cy-h/2,w,h);
     const shade=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);shade.addColorStop(0,'rgba(0,0,0,.02)');shade.addColorStop(1,'rgba(0,0,0,.28)');ctx.fillStyle=shade;ctx.fillRect(cx-r,cy-r,r*2,r*2);
   }else{
     const g=ctx.createRadialGradient(cx-r*.3,cy-r*.4,4,cx,cy,r);g.addColorStop(0,'#557c42');g.addColorStop(1,'#101c13');ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2);
     t(ctx,'L',cx-25,cy+27,'900 82px Arial,sans-serif','#e1ffb6');
   }
   ctx.restore();
 }
 function leaderHero(ctx,snapshot){
   const leader=snapshot.artists?.[0],x=60,y=790,w=960,h=235;
   const grad=ctx.createLinearGradient(x,y,x+w,y+h);grad.addColorStop(0,'#314b2d');grad.addColorStop(.42,'#1b3021');grad.addColorStop(1,'#0b1510');
   rect(ctx,x,y,w,h,26,grad);
   const glow=ctx.createRadialGradient(x+790,y+80,5,x+790,y+80,250);glow.addColorStop(0,'rgba(199,255,125,.19)');glow.addColorStop(1,'rgba(199,255,125,0)');ctx.fillStyle=glow;ctx.fillRect(x+530,y,w-530,h);
   ctx.save();ctx.strokeStyle='rgba(199,255,125,.56)';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2);ctx.restore();
   t(ctx,'✦  ARTISTA Nº 01',x+38,y+56,'900 20px Arial,sans-serif','#d6ff9a');
   t(ctx,leader?.name||'Sua jornada começa aqui',x+38,y+119,'900 43px Arial,sans-serif','#ffffff',620);
   t(ctx,time(leader?.seconds||0)+' DE ESCUTA',x+40,y+160,'800 22px Arial,sans-serif','#d1f0c0',610);
   t(ctx,'O SOM QUE DEFINIU SUA SEMANA',x+40,y+199,'800 14px Arial,sans-serif','#a9c69e',610);
   const photo=leader?.name?artistPhoto(leader.name):null;
   drawPortrait(ctx,photo,x+810,y+116,84);
   t(ctx,'PULSO SELECTED',x+700,y+220,'900 11px Arial,sans-serif','#d6ff9a',220);
 }
 function paintCanvas(canvas,snapshot,kind,phase=0){
   const story=kind==='story',ctx=canvas.getContext('2d',{alpha:false});
   if(!ctx)throw new Error('Seu navegador não liberou a criação da imagem.');
   background(ctx,kind,snapshot.artists?.[0],phase);header(ctx,snapshot,kind);
   if(story){
     leaderHero(ctx,snapshot);
     rect(ctx,60,1050,960,795,24,'rgba(13,27,19,.91)');
     t(ctx,'SEU RANKING',86,1110,'900 23px Arial,sans-serif','#c7ff97');
     t(ctx,'ARTISTAS MAIS OUVIDOS',86,1170,'900 26px Arial,sans-serif','#c7ff97');
     t(ctx,'FAIXAS',556,1170,'900 26px Arial,sans-serif','#c7ff97');
     ctx.strokeStyle='rgba(170,233,171,.20)';ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(537,1140);ctx.lineTo(537,1510);ctx.stroke();
     const leaderKey=normalizeArtist(snapshot.artists?.[0]?.name||'');
     const remainingArtists=(snapshot.artists||[]).filter((artist,index)=>index>0&&normalizeArtist(artist.name)!==leaderKey).filter((artist,index,array)=>array.findIndex(other=>normalizeArtist(other.name)===normalizeArtist(artist.name))===index).slice(0,4);
     artistRows(ctx,remainingArtists,88,1230,425,kind,4,2);
     rows(ctx,snapshot.tracks,556,1230,405,kind,5,'FAIXA ');
     ctx.beginPath();ctx.moveTo(85,1550);ctx.lineTo(992,1550);ctx.stroke();
     t(ctx,'SETS QUE MARCARAM SUA SESSÃO',87,1605,'900 25px Arial,sans-serif','#c7ff97');
     rows(ctx,snapshot.sets,89,1665,865,kind,2,'SET ');
     t(ctx,'SUA MÚSICA. SUA HISTÓRIA. SUA FREQUÊNCIA.',81,1880,'800 18px Arial,sans-serif','#b8d3b5');
     t(ctx,'PULSO RADIO × LØSI  ·  pulso-radio-site.pages.dev',81,1913,'700 16px Arial,sans-serif','#c7ff97');
   }else{
     rect(ctx,57,674,966,335,22,'rgba(19,37,28,.8)');
     t(ctx,'DJS FAVORITOS',79,723,'900 29px Arial,sans-serif','#c7ff97');
     t(ctx,'FAIXAS REGISTRADAS',544,723,'900 28px Arial,sans-serif','#c7ff97');
     artistRows(ctx,(snapshot.artists||[]).filter((artist,index,array)=>array.findIndex(other=>normalizeArtist(other.name)===normalizeArtist(artist.name))===index),81,774,437,kind,3);
     rows(ctx,snapshot.tracks,547,774,425,kind,3,'FAIXA ');
     t(ctx,'pulso-radio-site.pages.dev',74,1046,'700 23px Arial,sans-serif','#c7ff97');
   }
 }
 function exportCanvas(snapshot,kind){
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=kind==='story'?1920:1080;
   paintCanvas(canvas,snapshot,kind,0);return canvas;
 }
 async function generateAnimatedStory(){
   const snapshot=getData();if(!snapshot)throw new Error('Abra a Cápsula Sonora e tente novamente.');
   await waitForArtistPhotos(snapshot,1800);
   if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw new Error('Este navegador não oferece gravação de vídeo.');
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;paintCanvas(canvas,snapshot,'story',0);
   paintCanvas(canvas,snapshot,'story',0);
   const stream=canvas.captureStream(12);
   const mime=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));
   if(!mime)throw new Error('Formato de vídeo não disponível neste navegador.');
   const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000}),parts=[];
   const blob=await new Promise((resolve,reject)=>{
     recorder.ondataavailable=e=>{if(e.data?.size)parts.push(e.data)};
     recorder.onerror=e=>reject(e.error||new Error('Falha ao gerar o vídeo.'));
     recorder.onstop=()=>resolve(new Blob(parts,{type:mime.split(';')[0]}));
     recorder.start(500);
     const start=performance.now();
     const timer=setInterval(()=>{
       const elapsed=performance.now()-start;
       paintCanvas(canvas,snapshot,'story',Math.min(1,elapsed/6000));
       if(elapsed>=6000){clearInterval(timer);recorder.stop();stream.getTracks().forEach(track=>track.stop());}
     },80);
   });
   const ext=mime.includes('mp4')?'mp4':'webm';
   return new File([blob],'pulso-capsula-story-animado-'+snapshot.period+'.'+ext,{type:blob.type,lastModified:Date.now()});
 }
 function dataURLtoBlob(dataURI){
   const parts=dataURI.split(','),raw=atob(parts[1]),array=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)array[i]=raw.charCodeAt(i);
   return new Blob([array],{type:'image/png'});
 }
 async function generate(kind){
   const snapshot=getData();
   if(!snapshot)throw new Error('Abra a Cápsula Sonora e tente novamente.');
   await waitForArtistPhotos(snapshot,1800);
   const canvas=exportCanvas(snapshot,kind);
   const blob=dataURLtoBlob(canvas.toDataURL('image/png'));
   const fileName='pulso-capsula-'+(kind==='story'?'story-9x16':'quadrada-1x1')+'-'+snapshot.period+'.png';
   return new File([blob],fileName,{type:'image/png',lastModified:Date.now()});
 }
 const canNativeShare=file=>{
   if(typeof navigator.share!=='function')return false;
   try{return typeof navigator.canShare==='function'&&navigator.canShare({files:[file]});}catch{return false}
 };
 const setStatus=msg=>{
   const el=$('pulsoCapsuleExportStatus');if(el)el.textContent=msg;
 };
 const resetPreview=()=>{
   if(previewUrl&&URL_API?.revokeObjectURL)URL_API.revokeObjectURL(previewUrl);
   previewUrl=null;previewFile=null;
 };
 function preview(file,why){
   if(!URL_API?.createObjectURL)throw new Error('Seu navegador não oferece pré-visualização de arquivos.');
   resetPreview();previewFile=file;previewUrl=URL_API.createObjectURL(file);
   const image=$('pulsoCapsulePreviewImage'),save=$('pulsoCapsulePreviewSave'),dialog=$('pulsoCapsulePreview');
   if(!image||!save||!dialog)throw new Error('A janela de pré-visualização não está disponível.');
   image.src=previewUrl;image.alt='Prévia da sua Cápsula Sonora PULSO, pronta para salvar e postar';
   save.href=previewUrl;save.download=file.name;save.textContent='BAIXAR IMAGEM PNG';
   $('pulsoCapsulePreviewHelp').textContent=why||'No iPhone, toque e segure a imagem e escolha Salvar em Fotos. Depois abra o Instagram Stories e selecione a imagem.';
   if(!dialog.open)dialog.showModal();
 }
 const download=file=>{
   if(!URL_API?.createObjectURL)throw new Error('Seu navegador não permite baixar esta imagem.');
   const obj=URL_API.createObjectURL(file);
   const link=document.createElement('a');link.href=obj;link.download=file.name;
   document.body.appendChild(link);link.click();link.remove();
   setTimeout(()=>URL_API.revokeObjectURL(obj),60000);
 };
 const isAppleMobile=()=>{
   const ua=navigator.userAgent||'';
   return /iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
 };
 async function onExport(kind,mode){
   if(isBusy)return;
   isBusy=true;
   try{
     const snapshot=getData();if(!snapshot)throw new Error('Abra a Cápsula Sonora e tente novamente.');
     setStatus('Montando seu Story da Cápsula Sonora…');
     const file=await generate(kind);
     if(mode==='story'&&canNativeShare(file)){
       setStatus('Escolha Instagram e, quando disponível, Stories no compartilhamento do celular.');
       try{await navigator.share({files:[file],title:'Minha Cápsula Sonora PULSO'});setStatus('Imagem entregue ao compartilhamento do celular.');}
       catch(e){if(e?.name==='AbortError')setStatus('Compartilhamento cancelado.');else{preview(file);setStatus('A prévia está pronta para salvar e publicar no Instagram.');}}
       return;
     }
     if(mode==='story'){
       preview(file,'Seu Story PULSO está pronto. Salve a imagem e abra Instagram → Seu Story. No iPhone, toque e segure a prévia para salvar em Fotos.');
       setStatus('Story 9:16 gerado com ranking tipográfico.');
     }else if(isAppleMobile()){
       if(canNativeShare(file)){
         try{await navigator.share({files:[file],title:'Cápsula Sonora PULSO'});setStatus('Imagem enviada ao compartilhamento do dispositivo.');}
         catch(e){if(e?.name!=='AbortError')preview(file);}
       }else{
         preview(file,'No iPhone ou iPad: toque e segure a imagem e selecione Salvar em Fotos.');
         setStatus('Imagem pronta: toque e segure a prévia para salvar.');
       }
     }else{
       download(file);
       setStatus(kind==='story'?'Download do Story vertical 1080 × 1920 iniciado.':'Download da imagem quadrada 1080 × 1080 iniciado.');
     }
   }catch(e){console.warn('PULSO Capsula export:',e);setStatus('Não foi possível gerar a imagem: '+(e?.message||'tente novamente.'));}
   finally{isBusy=false}
 }
 document.addEventListener('DOMContentLoaded',()=>{
   $('pulsoCapsuleInstagram')?.addEventListener('click',()=>onExport('story','story'));
   $('pulsoCapsuleAnimated')?.addEventListener('click',async()=>{
     if(isBusy)return;isBusy=true;setStatus('Criando Story animado com o DJ líder em destaque…');
     try{
       const file=await generateAnimatedStory();
       if(canNativeShare(file)){
         try{await navigator.share({files:[file],title:'Minha Cápsula Sonora PULSO'});setStatus('Story animado enviado ao compartilhamento do celular.');}
         catch(e){if(e?.name==='AbortError')setStatus('Compartilhamento cancelado.');else{download(file);setStatus('Vídeo gerado. Salve e publique pelo Instagram.');}}
       }else{download(file);setStatus('Vídeo gerado. Salve e publique pelo Instagram.');}
     }catch(e){console.warn('PULSO capsule animated story:',e);setStatus('Não foi possível gerar o Story animado: '+(e?.message||'tente novamente.'));}
     finally{isBusy=false;}
   });
   $('pulsoCapsuleStorySave')?.addEventListener('click',()=>onExport('story','save'));
   $('pulsoCapsuleImage')?.addEventListener('click',()=>onExport('square','save'));
   $('pulsoCapsulePreviewClose')?.addEventListener('click',()=>$('pulsoCapsulePreview')?.close());
   $('pulsoCapsulePreview')?.addEventListener('click',event=>{
     if(event.target===event.currentTarget)event.currentTarget.close();
   });
   $('pulsoCapsulePreview')?.addEventListener('close',resetPreview);
 });
})();