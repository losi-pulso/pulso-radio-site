/* PULSO 6.0 — atualizações silenciosas do PWA (sem aviso ao usuário) */
(() => {
  if (!('serviceWorker' in navigator)) return;

  let reloading = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });

  async function activateWaitingWorker(registration) {
    if (registration.waiting && navigator.serviceWorker.controller) {
      registration.waiting.postMessage({type:'PULSO_SKIP_WAITING'});
    }
  }

  function watchRegistration(registration) {
    activateWaitingWorker(registration);
    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          activateWaitingWorker(registration);
        }
      });
    });
  }

  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js?v=6.0.4-silent-update', {
        scope:'/',
        updateViaCache:'none'
      });
      watchRegistration(registration);
      registration.update().catch(() => {});
    } catch (error) {
      console.warn('[PULSO] Verificação de atualização indisponível:', error);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigator.serviceWorker.controller) {
      navigator.serviceWorker.getRegistration('/').then(registration => {
        if (registration) registration.update().catch(() => {});
      }).catch(() => {});
    }
  });
})();
