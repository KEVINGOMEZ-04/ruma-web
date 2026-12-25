/* Movimiento: respeta el ajuste del sistema, pero deja que cada visitante decida.
   Va en <head>, despues de los estilos y antes de los demas scripts. */
(() => {
  'use strict';
  const KEY = 'motion';
  const root = document.documentElement;
  const native = window.matchMedia.bind(window);
  const system = native('(prefers-reduced-motion: reduce)').matches;
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* sin almacenamiento */ }
  const on = saved ? saved === 'on' : !system;
  root.classList.add(on ? 'motion' : 'calm');

  // Si la eleccion difiere del sistema, se ajustan las consultas de CSS y JS
  if (on === system) {
    const YES = '(min-width: 0px)', NO = '(max-width: 0px)';
    const fix = (q) => q
      .replace(/\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/g, on ? YES : NO)
      .replace(/\(\s*prefers-reduced-motion(\s*:\s*reduce)?\s*\)/g, on ? NO : YES);
    window.matchMedia = (q) => native(fix(q));
    const walk = (rules) => {
      for (const r of rules) {
        if (r.media && r.media.mediaText.includes('prefers-reduced-motion')) r.media.mediaText = fix(r.media.mediaText);
        if (r.cssRules) walk(r.cssRules);
      }
    };
    for (const s of document.styleSheets) { try { walk(s.cssRules); } catch { /* hoja externa */ } }
  }

  const set = (v) => {
    try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch { return; }
    window.scrollTo(0, 0);
    location.reload();
  };
  document.addEventListener('DOMContentLoaded', () => {
    const q = (c) => document.querySelector(`.site-footer ${c}`);
    const foot = q('.footer-bottom') || q('.wrap') || q('.container') || document.querySelector('.site-footer');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'motion-switch';
    b.textContent = on ? 'Desactivar animaciones' : 'Activar animaciones';
    b.addEventListener('click', () => set(!on));
    foot?.append(b);
    if (system && !saved) {
      const tip = document.createElement('div');
      tip.className = 'motion-tip';
      tip.innerHTML = '<p>Tu equipo tiene las animaciones desactivadas.</p><button type="button">Verlas aquí</button><button type="button" aria-label="Cerrar aviso">✕</button>';
      const [yes, no] = tip.querySelectorAll('button');
      yes.addEventListener('click', () => set(true));
      no.addEventListener('click', () => { try { localStorage.setItem(KEY, 'off'); } catch { /* nada */ } tip.remove(); });
      document.body.append(tip);
    }
  });
})();
