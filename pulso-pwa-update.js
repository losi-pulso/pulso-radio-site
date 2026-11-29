/* PULSO 6.0 — detecção de atualização do PWA */
(() => {
  if (!('serviceWorker' in navigator)) return;

  let reloading = false;
  let registrationRef = null;

  function showUpdate(registration) {
    if (!registration || !registration.waiting || document.getElementById('pulsoUpdateNotice')) return;
    const notice = document.createElement('aside');
    notice.id = 'pulsoUpdateNotice';
    notice.setAttribute('role', 'status');
    notice.innerHTML = '<span class="pulso-update-copy"><strong>Nova versão do PULSO disponível</strong><small>Atualize para receber as novidades.</small></span><button type="button" id="pulsoUpdateNow">ATUALIZAR AGORA</button><button type="button" id="pulsoUpdateLater" aria-label="Atualizar depois">×</button>';
    Object.assign(notice.style, {
      position:'fixed', left:'16px', right:'16px', bottom:'max(16px, env(safe-area-inset-bottom))',
      zIndex:'99999', display:'flex', alignItems:'center', gap:'12px', padding:'14px',
      border:'1px solid rgba(201,255,83,.38)', borderRadius:'16px',
      background:'rgba(10,14,11,.97)', color:'#f4f7ef',
      boxShadow:'0 12px 40px rgba(0,0,0,.42)', fontFamily:'inherit'
    });
    const copy = notice.querySelector('.pulso-update-copy');
    Object.assign(copy.style,{display:'grid',gap:'4px',flex:'1',minWidth:'0'});
    copy.querySelector('strong').style.cssText='font-size:13px;color:#d1ff61';
    copy.querySelector('small').style.cssText='font-size:11px;color:#aeb8a8';
    const button = notice.querySelector('#pulsoUpdateNow');
    Object.assign(button.style,{border:'0',borderRadius:'10px',padding:'11px 12px',background:'#d1ff61',color:'#10170b',fontSize:'10px',fontWeight:'900',whiteSpace:'nowrap',cursor:'pointer'});
    const later = notice.querySelector('#pulsoUpdateLater');
    Object.assign(later.style,{border:'0',background:'transparent',color:'#aeb8a8',fontSize:'22px',cursor:'pointer',padding:'0 4px'});
    button.addEventListener('click', () => {
      button.disabled = true;
      button.textContent = 'ATUALIZANDO…';
      registration.waiting.postMessage({type:'PULSO_SKIP_WAITING'});
    });
    later.addEventListener('click', () => notice.remove());
    document.body.appendChild(notice);
  }

  function watch(registration) {
    registrationRef = registration;
    if (registration.waiting && navigator.serviceWorker.controller) showUpdate(registration);
    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && navigator.serviceWorker.controller) showUpdate(registration);
      });
    });
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });

  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js?v=6.0.3', {scope:'/', updateViaCache:'none'});
      watch(registration);
      registration.update().catch(() => {});
    } catch (error) {
      console.warn('[PULSO] Não foi possível registrar atualização automática:', error);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && registrationRef) registrationRef.update().catch(() => {});
  });
})();
