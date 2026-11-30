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
   const image=leader?.name?artistPhoto(leader.name):null;
   if(image?.complete&&image.naturalWidth){
     ctx.save();ctx.filter='blur(30px) saturate(1.35)';
     const scale=Math.max(w/image.width,h/image.height)*1.18,iw=image.width*scale,ih=image.height*scale;
     ctx.drawImage(image,(w-iw)/2,(h-ih)/2,iw,ih);ctx.restore();
   }else{ctx.fillStyle='#0a110d';ctx.fillRect(0,0,w,h);}
   const grad=ctx.createLinearGradient(0,0,w,h);
   grad.addColorStop(0,'rgba(25,52,44,.90)');grad.addColorStop(.48,'rgba(9,18,16,.94)');grad.addColorStop(1,'rgba(5,10,8,.98)');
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
 function rows(ctx,items,x,y,maxWidth,kind,limit=5){
   const rowH=kind==='story'?64:72;
   if(!items.length){t(ctx,'Comece a ouvir para gerar seu ranking.',x,y+32,'500 22px Arial,sans-serif','#91a995',maxWidth);return;}
   items.slice(0,limit).forEach((item,i)=>{
     const rowY=y+i*rowH,label=item.name||item.title||'';
     t(ctx,String(i+1).padStart(2,'0'),x,rowY,'900 27px Arial,sans-serif','#b7ffa5');
     t(ctx,label,x+57,rowY,'700 25px Arial,sans-serif','#f6fff1',maxWidth-58);
     const sub=item.seconds!==undefined?time(item.seconds):(item.artist||'')+' · '+(Number(item.count)||0)+'×';
     t(ctx,sub,x+57,rowY+28,'500 19px Arial,sans-serif','#9bb59c',maxWidth-58);
   });
 }
 function artistRows(ctx,items,x,y,maxWidth,kind,limit=5){
   const rowH=kind==='story'?64:72;
   if(!items.length){t(ctx,'Comece a ouvir para gerar seu ranking.',x,y+32,'500 22px Arial,sans-serif','#91a995',maxWidth);return;}
   items.slice(0,limit).forEach((item,i)=>{
     const rowY=y+i*rowH,img=artistPhoto(item.name),cx=x+66,cy=rowY-10,r=21;
     ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.closePath();ctx.clip();
     if(img?.complete&&img.naturalWidth)ctx.drawImage(img,cx-r,cy-r,r*2,r*2);
     else{ctx.fillStyle='#294333';ctx.fillRect(cx-r,cy-r,r*2,r*2);style(ctx,'800 15px Arial,sans-serif','#d4ff9d');ctx.textAlign='center';ctx.fillText(String(item.name||'DJ').split(/\s+/).slice(0,2).map(v=>v[0]||'').join('').toUpperCase(),cx,cy+5);ctx.textAlign='left';}
     ctx.restore();
     ctx.strokeStyle=i===0?'#d7ff9b':'rgba(199,237,131,.5)';ctx.lineWidth=i===0?3:2;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();
     t(ctx,String(i+1).padStart(2,'0'),x,rowY,'900 24px Arial,sans-serif','#b7ffa5');
     t(ctx,item.name||'',x+99,rowY,'700 23px Arial,sans-serif','#f6fff1',maxWidth-103);
     t(ctx,time(item.seconds),x+99,rowY+27,'500 18px Arial,sans-serif','#9bb59c',maxWidth-103);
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
 function leaderHero(ctx,snapshot){
   const leader=snapshot.artists?.[0],x=60,y=790,w=960,h=235;
   const grad=ctx.createLinearGradient(x,y,x+w,y+h);grad.addColorStop(0,'#243d2b');grad.addColorStop(.55,'#15251b');grad.addColorStop(1,'#0d1712');
   rect(ctx,x,y,w,h,26,grad);
   ctx.save();ctx.strokeStyle='rgba(199,255,125,.45)';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2);ctx.restore();
   const cx=x+145,cy=y+117,r=87,img=leader?.name?artistPhoto(leader.name):null;
   ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
   if(img?.complete&&img.naturalWidth){const scale=Math.max((r*2)/img.width,(r*2)/img.height);const iw=img.width*scale,ih=img.height*scale;ctx.drawImage(img,cx-iw/2,cy-ih/2,iw,ih);}
   else{const g=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,'#8cbf64');g.addColorStop(1,'#1b3423');ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2);style(ctx,'900 43px Arial,sans-serif','#efffdc');ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(leader?.name||'PULSO').split(/\s+/).slice(0,2).map(v=>v[0]||'').join('').toUpperCase(),cx,cy);ctx.textAlign='left';ctx.textBaseline='alphabetic';}
   ctx.restore();
   ctx.strokeStyle='#d7ff9b';ctx.lineWidth=5;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();
   t(ctx,'#1  DJ MAIS OUVIDO',x+270,y+72,'900 22px Arial,sans-serif','#c7ff97',620);
   t(ctx,leader?.name||'Sua jornada começa aqui',x+270,y+132,'900 43px Arial,sans-serif','#ffffff',625);
   t(ctx,time(leader?.seconds||0)+' DE ESCUTA',x+272,y+176,'700 23px Arial,sans-serif','#b5d6b0',620);
   t(ctx,'PULSO SELECTED · SUA FREQUÊNCIA',x+272,y+207,'700 15px Arial,sans-serif','#8eae91',620);
 }
 function paintCanvas(canvas,snapshot,kind,phase=0){
   const story=kind==='story',ctx=canvas.getContext('2d',{alpha:false});
   if(!ctx)throw new Error('Seu navegador não liberou a criação da imagem.');
   background(ctx,kind,snapshot.artists?.[0],phase);header(ctx,snapshot,kind);
   if(story){
     leaderHero(ctx,snapshot);
     rect(ctx,60,1050,960,795,24,'rgba(13,27,19,.91)');
     t(ctx,'SEU RANKING',86,1110,'900 23px Arial,sans-serif','#c7ff97');
     t(ctx,'ARTISTAS',86,1170,'900 26px Arial,sans-serif','#c7ff97');
     t(ctx,'FAIXAS',556,1170,'900 26px Arial,sans-serif','#c7ff97');
     ctx.strokeStyle='rgba(170,233,171,.20)';ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(537,1140);ctx.lineTo(537,1510);ctx.stroke();
     artistRows(ctx,(snapshot.artists||[]).slice(1),88,1230,425,kind,4);
     rows(ctx,snapshot.tracks,556,1230,405,kind,5);
     ctx.beginPath();ctx.moveTo(85,1550);ctx.lineTo(992,1550);ctx.stroke();
     t(ctx,'SETS QUE MARCARAM SUA SESSÃO',87,1605,'900 25px Arial,sans-serif','#c7ff97');
     rows(ctx,snapshot.sets,89,1665,865,kind,2);
     t(ctx,'SUA MÚSICA. SUA HISTÓRIA. SUA FREQUÊNCIA.',81,1880,'800 18px Arial,sans-serif','#b8d3b5');
     t(ctx,'PULSO RADIO × LØSI  ·  pulso-radio-site.pages.dev',81,1913,'700 16px Arial,sans-serif','#c7ff97');
   }else{
     rect(ctx,57,674,966,335,22,'rgba(19,37,28,.8)');
     t(ctx,'DJS FAVORITOS',79,723,'900 29px Arial,sans-serif','#c7ff97');
     t(ctx,'FAIXAS REGISTRADAS',544,723,'900 28px Arial,sans-serif','#c7ff97');
     artistRows(ctx,snapshot.artists,81,774,437,kind,3);
     rows(ctx,snapshot.tracks,547,774,425,kind,3);
     t(ctx,'pulso-radio-site.pages.dev',74,1046,'700 23px Arial,sans-serif','#c7ff97');
   }
 }
 function exportCanvas(snapshot,kind){
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=kind==='story'?1920:1080;
   paintCanvas(canvas,snapshot,kind,0);return canvas;
 }
 async function generateAnimatedStory(){
   const snapshot=getData();if(!snapshot)throw new Error('Abra a Cápsula Sonora e tente novamente.');
   if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw new Error('Este navegador não oferece gravação de vídeo.');
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;paintCanvas(canvas,snapshot,'story',0);
   await waitForArtistPhotos(snapshot,1200);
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
 function generate(kind){
   const snapshot=getData();
   if(!snapshot)throw new Error('Abra a Cápsula Sonora e tente novamente.');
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
     setStatus('Preparando os retratos e montando seu Story…');
     await waitForArtistPhotos(snapshot,700);
     const file=generate(kind);
     if(mode==='story'&&canNativeShare(file)){
       setStatus('Escolha Instagram e, quando disponível, Stories no compartilhamento do celular.');
       try{await navigator.share({files:[file],title:'Minha Cápsula Sonora PULSO'});setStatus('Imagem entregue ao compartilhamento do celular.');}
       catch(e){if(e?.name==='AbortError')setStatus('Compartilhamento cancelado.');else{preview(file);setStatus('A prévia está pronta para salvar e publicar no Instagram.');}}
       return;
     }
     if(mode==='story'){
       preview(file,'Seu Story PULSO está pronto. Salve a imagem e abra Instagram → Seu Story. No iPhone, toque e segure a prévia para salvar em Fotos.');
       setStatus('Story 9:16 gerado com os retratos disponíveis.');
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