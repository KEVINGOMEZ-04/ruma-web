/**
 * ruma — Página de invitación: https://ruma.kovex.studio/unirse?join=CODIGO
 * El código solo se lee aquí, en el teléfono; el nombre del grupo lo muestra la app.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const code = (new URLSearchParams(location.search).get('join') || '').trim().toUpperCase();
  const isAndroid = /android/i.test(navigator.userAgent);
  const isApple = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  if (isApple) {
    $('join-get-title').textContent = 'Por ahora, solo en Android';
    $('join-get-text').textContent = 'ruma todavía no está disponible para iPhone ni iPad. Abre esta invitación desde un teléfono Android.';
    $('join-play').hidden = true;
    $('join-beta').hidden = true;
  }

  if (!/^[A-Z0-9]{6}$/.test(code)) {
    $('join-title').textContent = 'Esta invitación está incompleta';
    $('join-lead').textContent = 'Al enlace le falta el código del grupo. Pídele a quien te invitó que te lo envíe otra vez.';
    return;
  }

  $('join-code').textContent = code;
  $('join-invite').hidden = false;

  if (isAndroid) {
    // Si ruma no está instalada, Android vuelve a esta página en la sección para instalarla
    const fallback = encodeURIComponent(`${location.origin}${location.pathname}?join=${code}#join-get`);
    $('join-open').href = `intent://unirse?join=${code}#Intent;scheme=app.ruma.social;package=app.ruma.social;S.browser_fallback_url=${fallback};end`;
  } else {
    $('join-open').hidden = true;
    $('join-manual').hidden = true;
    if (!isApple) $('join-get-text').textContent = 'Abre esta invitación en tu teléfono Android, o instala ruma y usa el código.';
  }

  $('join-copy').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(code);
      btn.textContent = 'Copiado';
    } catch (_) {
      getSelection().selectAllChildren($('join-code'));
      btn.textContent = 'Mantén pulsado el código';
    }
    setTimeout(() => { btn.textContent = 'Copiar código'; }, 2500);
  });
})();
