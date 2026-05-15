/* mv-push.js — Marcus Vance Web Push Notifications
   VAPID public key and subscription endpoint set via PHP localization */
(function () {
  'use strict';

  const STORAGE_KEY = 'mv_push_state';
  const DELAY_MS    = 8000; // show prompt 8s after page load
  const SUPABASE_FN = (typeof mvPush !== 'undefined') ? mvPush.subscribeUrl : '';
  const VAPID_KEY   = (typeof mvPush !== 'undefined') ? mvPush.vapidPublicKey : '';

  // Don't show if already decided
  const state = localStorage.getItem(STORAGE_KEY);
  if (state === 'accepted' || state === 'declined') return;

  // Only show on supported browsers
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;

  function showPrompt() {
    const el = document.getElementById('mv-push-prompt');
    if (el) el.classList.add('visible');
  }

  async function subscribe() {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_KEY),
      });
      // Send subscription to Supabase Edge Function
      if (SUPABASE_FN) {
        await fetch(SUPABASE_FN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscription: sub.toJSON() }),
        });
      }
      localStorage.setItem(STORAGE_KEY, 'accepted');
    } catch (e) {
      console.warn('[MV Push] Subscribe error:', e);
    }
  }

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64  = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw     = window.atob(base64);
    return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
  }

  // Wire up UI
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(showPrompt, DELAY_MS);

    const acceptBtn  = document.querySelector('.mv-push-accept');
    const declineBtn = document.querySelector('.mv-push-decline');
    const closeBtn   = document.querySelector('#mv-push-prompt .push-close');
    const prompt     = document.getElementById('mv-push-prompt');

    if (acceptBtn) acceptBtn.addEventListener('click', async function () {
      if (prompt) prompt.classList.remove('visible');
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        await subscribe();
      } else {
        localStorage.setItem(STORAGE_KEY, 'declined');
      }
    });

    if (declineBtn) declineBtn.addEventListener('click', function () {
      if (prompt) prompt.classList.remove('visible');
      localStorage.setItem(STORAGE_KEY, 'declined');
    });

    if (closeBtn) closeBtn.addEventListener('click', function () {
      if (prompt) prompt.classList.remove('visible');
    });
  });
})();
