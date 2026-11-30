/* PULSO 6.0.10 — mantém o Service Worker, sem recarga automática.
   Atualizações ficam para uma abertura/reinicialização normal do app. */
(() => {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('/sw.js?v=6.0.10-manual-reopen', {
        scope: '/',
        updateViaCache: 'none'
      });
      // Não chamar registration.update(), não enviar SKIP_WAITING
      // e não recarregar a página em controllerchange.
    } catch (error) {
      console.warn('[PULSO] Registro do app indisponível:', error);
    }
  });
})();
