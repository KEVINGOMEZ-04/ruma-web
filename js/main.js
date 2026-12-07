/**
 * ruma — Sitio Web Oficial (v1.2.2)
 * Interactividad global: tema claro/oscuro, barra de lectura, escenario 3D Hero,
 * demos interactivas de novedades v1.2 (salidas próximas, calendario unificado, perfiles),
 * experiencias interactivas de parejas, recorrido guiado, galería, lightbox y eliminación de cuenta.
 */

(function () {
  const THEME_KEY = 'ruma_web_theme';

  const SUN_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const MOON_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const SCREENS_CATALOG = [
    {
      id: 'home',
      src: 'assets/screens/screen-home.webp',
      kicker: 'Inicio del espacio',
      title: 'Tu refugio privado en un toque',
      desc: 'Portada personalizada, alerta viva de salidas próximas, fechas especiales, código privado de 6 caracteres (RUMA26), miembros clicables con perfil real y accesos directos a los 6 módulos.'
    },
    {
      id: 'activities',
      src: 'assets/screens/screen-activities.webp',
      kicker: 'Planes y Metas',
      title: 'Salidas próximas, metas y notas claras',
      desc: 'Separa Metas a largo plazo, Salidas/Actividades con fecha y Notas compartidas. Todo se sincroniza automáticamente con el Calendario de Recuerdos y los avisos anti-spam del grupo.'
    },
    {
      id: 'activity-detail',
      src: 'assets/screens/screen-activity-detail.webp',
      kicker: 'Detalle de actividad',
      title: 'Responsabilidades reales por persona',
      desc: 'Cada salida (cine, viaje, cena o cita) tiene fecha, lugar, estado (Planeando, Confirmada, En curso, Completada), participantes y tareas asignadas con barra de progreso automática.'
    },
    {
      id: 'memories',
      src: 'assets/screens/screen-memories.webp',
      kicker: 'Recuerdos · Google Drive',
      title: 'Calendario unificado y subcarpetas HD en Drive',
      desc: 'Reúne fotos y videos en calidad original, salidas próximas, metas con fecha y cumpleaños. Cada espacio propio crea su subcarpeta independiente dentro de tu carpeta privada Ruma 🌷 (scope drive.file).'
    },
    {
      id: 'movies',
      src: 'assets/screens/screen-movies.webp',
      kicker: 'Club de Cine',
      title: 'Películas conectadas a TMDb',
      desc: 'Lleva el estado individual de cada integrante (Por ver, Vista, Favorita), califica, comparte reseñas y decide qué ver hoy usando Match secreto o votación en el chat.'
    },
    {
      id: 'series',
      src: 'assets/screens/screen-series.webp',
      kicker: 'Centro de Series',
      title: 'Maratones con avance capítulo a capítulo',
      desc: 'Añade series desde TMDb, marca cada episodio visto por temporada, sigue tu avance y el de tu grupo, y califica al completar la serie sin spoilers.'
    },
    {
      id: 'books',
      src: 'assets/screens/screen-books.webp',
      kicker: 'Club de Libros',
      title: 'Biblioteca grupal con avance de páginas',
      desc: 'Busca libros con Google Books y Open Library, actualiza la página en la que vas, guarda calificaciones y destaca tus lecturas favoritas en tu perfil.'
    },
    {
      id: 'music',
      src: 'assets/screens/screen-music.webp',
      kicker: 'Música compartida',
      title: 'Playlist colaborativa con avances de 30s',
      desc: 'Añade canciones con dedicatorias, escucha avances oficiales, consulta letras y abre cada canción directamente en Spotify, YouTube o Apple Music.'
    },
    {
      id: 'chat',
      src: 'assets/screens/screen-chat.webp',
      kicker: 'Chat 2.0 interactivo',
      title: 'Conversa citando contenido y juega en vivo',
      desc: 'Cita recuerdos, planes o películas en el chat y lanza dinámicas en tiempo real: «¿Qué vemos hoy?» con Match secreto, Encuestas, «¿Quién es más probable?» con corona y Pregunta con Velo.'
    }
  ];

  // Ideas de cita reales de `ruma-app/src/core/couple-content.js`
  const COUPLE_DATE_IDEAS = [
    { emoji: '🎬', cat: 'En casa', title: 'Cine en casa con entradas hechas a mano', cost: 'Gratis', duration: '2–3 h' },
    { emoji: '🌅', cat: 'Romántica', title: 'Picnic al atardecer con playlist propia', cost: 'Bajo', duration: '2 h' },
    { emoji: '🍕', cat: 'En casa', title: 'Competencia de pizza casera personalizada', cost: 'Bajo', duration: '1.5 h' },
    { emoji: '✨', cat: 'Romántica', title: 'Mirador nocturno bajo las estrellas', cost: 'Gratis', duration: '2 h' },
    { emoji: '📚', cat: 'Económica', title: 'Cita de librería + recomendación mutua', cost: 'Gratis', duration: '1.5 h' },
    { emoji: '🌮', cat: 'Comida', title: 'Tour gastronómico de 3 paradas', cost: 'Medio', duration: '3 h' },
    { emoji: '🚗', cat: 'Aventura', title: 'Mini roadtrip a un pueblo cercano', cost: 'Medio', duration: 'Medio día' },
    { emoji: '💌', cat: 'Romántica', title: 'Intercambio de cartas para la Cápsula del Tiempo', cost: 'Bajo', duration: '1.5 h' }
  ];

  function getScreen(id) {
    return SCREENS_CATALOG.find(s => s.id === id) || SCREENS_CATALOG[0];
  }

  /* ── Tema Claro / Oscuro ─────────────────────────────────────────────── */
  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#100E15' : '#FBF9F6');
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.innerHTML = next === 'dark' ? SUN_SVG : MOON_SVG;
      btn.setAttribute('aria-label', next === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
      btn.setAttribute('title', next === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
    }
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
  }

  function initTheme() {
    let saved = 'light';
    try { saved = localStorage.getItem(THEME_KEY) || 'light'; } catch (_) {}
    applyTheme(saved);
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ── Barra de Progreso de Lectura y Header Elevado ───────────────────── */
  function initScrollChrome() {
    const bar = document.getElementById('scroll-progress');
    const header = document.querySelector('.site-header');
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY || 0;
      if (header) header.classList.toggle('is-scrolled', y > 16);
      if (bar) {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const p = Math.min(1, Math.max(0, y / docH));
        bar.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* ── Menú Móvil ──────────────────────────────────────────────────────── */
  function initMobileNav() {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (!btn || !drawer) return;

    const close = () => {
      drawer.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    };

    btn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    drawer.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  /* ── Lightbox Global ─────────────────────────────────────────────────── */
  function initLightbox() {
    const lb = document.getElementById('screen-lightbox');
    if (!lb) return;

    const imgEl = document.getElementById('lb-img');
    const kickerEl = document.getElementById('lb-kicker');
    const titleEl = document.getElementById('lb-title');
    const descEl = document.getElementById('lb-desc');
    const counterEl = document.getElementById('lb-counter');
    let currentIdx = 0;

    function renderIdx(idx) {
      currentIdx = (idx + SCREENS_CATALOG.length) % SCREENS_CATALOG.length;
      const item = SCREENS_CATALOG[currentIdx];
      if (imgEl) { imgEl.src = item.src; imgEl.alt = item.title; }
      if (kickerEl) kickerEl.textContent = item.kicker;
      if (titleEl) titleEl.textContent = item.title;
      if (descEl) descEl.textContent = item.desc;
      if (counterEl) counterEl.textContent = `${currentIdx + 1} / ${SCREENS_CATALOG.length}`;
    }

    function open(screenId) {
      const idx = SCREENS_CATALOG.findIndex(s => s.id === screenId);
      renderIdx(idx >= 0 ? idx : 0);
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    document.getElementById('lb-close')?.addEventListener('click', close);
    document.getElementById('lb-prev')?.addEventListener('click', () => renderIdx(currentIdx - 1));
    document.getElementById('lb-next')?.addEventListener('click', () => renderIdx(currentIdx + 1));

    lb.addEventListener('click', (e) => {
      if (e.target === lb) close();
    });

    let touchX = null;
    lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 50) renderIdx(currentIdx + (dx < 0 ? 1 : -1));
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') renderIdx(currentIdx - 1);
      else if (e.key === 'ArrowRight') renderIdx(currentIdx + 1);
    });

    document.querySelectorAll('[data-open-lightbox]').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const sid = trigger.getAttribute('data-open-lightbox');
        open(sid);
      });
    });
  }

  function swapImage(viewportEl, imgEl, nextSrc, nextAlt) {
    if (!imgEl || imgEl.getAttribute('src') === nextSrc) return;
    viewportEl?.classList.add('switching');
    setTimeout(() => {
      imgEl.src = nextSrc;
      imgEl.alt = nextAlt || '';
      viewportEl?.classList.remove('switching');
    }, 130);
  }

  /* ── Escenario 3D del Hero ───────────────────────────────────────────── */
  function initHeroStage() {
    const heroImg = document.getElementById('hero-phone-img');
    const heroVp = document.getElementById('hero-phone-viewport');
    const heroZoom = document.getElementById('hero-zoom-btn');
    const cluster = document.getElementById('hero-stage-cluster');
    const tiltGroup = document.getElementById('hero-tilt-group');
    const tabs = document.querySelectorAll('[data-hero-screen]');
    const peeks = document.querySelectorAll('[data-peek-screen]');
    const copyCodeBtn = document.getElementById('hero-copy-code');

    if (heroImg && tabs.length) {
      function selectHero(screenId) {
        const item = getScreen(screenId);
        swapImage(heroVp, heroImg, item.src, item.title);
        heroZoom?.setAttribute('data-open-lightbox', item.id);
        tabs.forEach(t => {
          const active = t.getAttribute('data-hero-screen') === screenId;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      }

      tabs.forEach(t => t.addEventListener('click', () => selectHero(t.getAttribute('data-hero-screen'))));
      peeks.forEach(p => p.addEventListener('click', () => selectHero(p.getAttribute('data-peek-screen'))));
    }

    // Inclinación 3D sutil reactiva al puntero (solo desktop, respeta reduced-motion)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (cluster && tiltGroup && !reduce) {
      cluster.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = cluster.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        tiltGroup.style.transform = `rotateY(${(nx * 6.5).toFixed(2)}deg) rotateX(${(-ny * 5.5).toFixed(2)}deg)`;
      });
      cluster.addEventListener('pointerleave', () => {
        tiltGroup.style.transform = '';
      });
    }

    // Copiar código privado de ejemplo RUMA26
    copyCodeBtn?.addEventListener('click', async () => {
      const sub = copyCodeBtn.querySelector('.stage-float-sub');
      try { await navigator.clipboard?.writeText('RUMA26'); } catch (_) {}
      if (sub) {
        const prev = sub.textContent;
        sub.textContent = '¡Código copiado! ✓';
        setTimeout(() => { sub.textContent = prev; }, 1800);
      }
    });
  }

  /* ── Laboratorios Interactivos de Novedades v1.2 ─────────────────────── */
  function initWhatsNewLabs() {
    // 1. Alerta de Salida Próxima + Recordatorios Anti-Spam (max 3)
    const remindBtn = document.getElementById('demo-outing-remind');
    const remindToast = document.getElementById('demo-outing-toast');
    if (remindBtn && remindToast) {
      let remaining = 3;
      remindBtn.addEventListener('click', () => {
        if (remaining <= 0) {
          remaining = 3;
          remindBtn.classList.remove('is-sent');
          remindBtn.textContent = '🔔 Recordar al grupo (3/3)';
          remindToast.textContent = 'Demo reiniciada · En la app aplica un enfriamiento real de 30 min entre avisos.';
          return;
        }
        remaining -= 1;
        remindBtn.classList.add('is-sent');
        if (remaining > 0) {
          remindBtn.textContent = `🔔 Recordar al grupo (${remaining}/3)`;
          remindToast.textContent = `✅ Aviso push y mensaje enviados al chat · Quedan ${remaining}/3 (cooldown real: 30 min).`;
        } else {
          remindBtn.textContent = '↺ Límite 3/3 alcanzado · Reiniciar demo';
          remindToast.textContent = '🛡️ Protección anti-spam activa: máx. 3 recordatorios manuales por salida.';
        }
      });
    }

    // 2. Calendario Unificado (Recuerdos + Salidas + Metas + Cumpleaños)
    const calDays = document.querySelectorAll('[data-cal-day]');
    const calDetail = document.getElementById('demo-cal-detail');
    const CAL_EVENTS = {
      '6': {
        title: '📸 Recuerdo en Drive · Tarde de Mirador y Café',
        sub: '14 fotos HD + nota de voz en Ruma 🌷 / Los de Siempre'
      },
      '14': {
        title: '🎂 Cumpleaños automático · Sofi',
        sub: 'Sincronizado desde su fecha de nacimiento · Celebración en Inicio'
      },
      '21': {
        title: '🎬 Salida próxima · Cine — Estreno viernes',
        sub: '7:30 p. m. · 3/4 responsabilidades listas · Recordatorios activos'
      },
      '28': {
        title: '🎯 Meta del grupo · Escapada a la montaña',
        sub: 'Fecha objetivo · 75 % de avance · Cotización y notas compartidas'
      }
    };

    if (calDays.length && calDetail) {
      calDays.forEach(btn => {
        btn.addEventListener('click', () => {
          const day = btn.getAttribute('data-cal-day');
          const info = CAL_EVENTS[day];
          if (!info) return;
          calDays.forEach(d => d.classList.toggle('active', d === btn));
          calDetail.innerHTML = `<b>${info.title}</b><small>${info.sub}</small>`;
        });
      });
    }

    // 3. Perfil Real de Miembro (Basic vs Premium + Marcos Celestial / Gold / Neon)
    const profileCard = document.getElementById('demo-profile-card');
    const tierBtns = document.querySelectorAll('[data-profile-tier]');
    const frameBtns = document.querySelectorAll('[data-profile-frame]');
    const tierPill = document.getElementById('demo-profile-pill');

    if (profileCard && tierBtns.length) {
      let currentTier = 'premium';
      let currentFrame = 'celestial';

      const syncProfile = () => {
        profileCard.setAttribute('data-demo-tier', currentTier);
        profileCard.setAttribute('data-demo-frame', currentFrame);
        tierBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-profile-tier') === currentTier));
        frameBtns.forEach(b => {
          const isLocked = currentTier === 'basic';
          b.disabled = isLocked;
          b.classList.toggle('active', !isLocked && b.getAttribute('data-profile-frame') === currentFrame);
        });
        if (tierPill) {
          tierPill.textContent = currentTier === 'basic'
            ? '🌱 Basic · Marco Ajolote'
            : `✨ Plus · Marco ${currentFrame.charAt(0).toUpperCase() + currentFrame.slice(1)}`;
        }
      };

      tierBtns.forEach(b => b.addEventListener('click', () => {
        currentTier = b.getAttribute('data-profile-tier') || 'basic';
        syncProfile();
      }));

      frameBtns.forEach(b => b.addEventListener('click', () => {
        if (currentTier === 'basic') return;
        currentFrame = b.getAttribute('data-profile-frame') || 'celestial';
        syncProfile();
      }));

      syncProfile();
    }
  }

  /* ── Experiencias Interactivas del Apartado de Parejas ───────────────── */
  function initCoupleDemos() {
    // 1. Latido en vivo
    const heartBtn = document.getElementById('demo-heart-btn');
    const heartOrb = document.getElementById('demo-heart-orb');
    const heartStatus = document.getElementById('demo-heart-status');
    let beats = 0;

    heartBtn?.addEventListener('click', () => {
      beats += 1;
      if (heartOrb) {
        heartOrb.classList.remove('pulsing');
        void heartOrb.offsetWidth;
        heartOrb.classList.add('pulsing');
      }
      if (heartStatus) {
        heartStatus.textContent = beats === 1
          ? '💓 Latido enviado a tu pareja justo ahora'
          : `💓 ${beats} latidos enviados · «Pensando en ti»`;
      }
      heartBtn.classList.add('is-done');
      heartBtn.textContent = '💓 Enviar otro latido';
    });

    // 2. Pregunta Diaria con Velo
    const veilBtn = document.getElementById('demo-veil-btn');
    const veilBox = document.getElementById('demo-veil-answers');
    const streakBadge = document.getElementById('demo-couple-streak');
    let veilOpen = false;

    veilBtn?.addEventListener('click', () => {
      veilOpen = !veilOpen;
      veilBox?.classList.toggle('revealed', veilOpen);
      veilBtn.classList.toggle('is-done', veilOpen);
      veilBtn.textContent = veilOpen ? '🔒 Volver a cubrir con velo' : '✨ Desvelar respuestas (+1 racha)';
      if (streakBadge) streakBadge.textContent = veilOpen ? 'Racha 🔥 15 días' : 'Racha 🔥 14 días';
    });

    // 3. Generador de Ideas de Cita
    const dateBtn = document.getElementById('demo-date-btn');
    const dateBox = document.getElementById('demo-date-preview');
    let dateIdx = 0;

    dateBtn?.addEventListener('click', () => {
      dateIdx = (dateIdx + 1) % COUPLE_DATE_IDEAS.length;
      const idea = COUPLE_DATE_IDEAS[dateIdx];
      if (!dateBox) return;
      dateBox.classList.add('spinning');
      setTimeout(() => {
        dateBox.innerHTML = `<b>${idea.emoji} ${idea.title}</b><small>${idea.cat} · 💸 ${idea.cost} · ⏱️ ${idea.duration}</small>`;
        dateBox.classList.remove('spinning');
      }, 170);
    });

    // 4. Talonario de Vales de Amor
    const couponBtn = document.getElementById('demo-coupon-btn');
    const couponTicket = document.getElementById('demo-coupon-ticket');
    const couponSub = document.getElementById('demo-coupon-sub');
    let redeemed = false;

    couponBtn?.addEventListener('click', () => {
      redeemed = !redeemed;
      couponTicket?.classList.toggle('redeemed', redeemed);
      couponBtn.classList.toggle('is-done', redeemed);
      if (couponSub) {
        couponSub.textContent = redeemed
          ? '✅ Canjeado · Aviso automático enviado al chat privado'
          : '✨ Disponible · Regalo de tu pareja';
      }
      couponBtn.textContent = redeemed ? '↺ Restaurar vale' : '🎟️ Canjear vale ahora';
    });
  }

  /* ── Recorrido Guiado Interactivo ────────────────────────────────────── */
  function initGuidedTour() {
    const steps = Array.from(document.querySelectorAll('[data-tour-step]'));
    const tourImg = document.getElementById('tour-phone-img');
    const tourVp = document.getElementById('tour-phone-viewport');
    const tourZoom = document.getElementById('tour-zoom-btn');
    const capTitle = document.getElementById('tour-cap-title');
    const capText = document.getElementById('tour-cap-text');
    const prevBtn = document.getElementById('tour-prev-btn');
    const nextBtn = document.getElementById('tour-next-btn');
    if (!steps.length || !tourImg) return;

    let activeStepIdx = 0;

    function showScreen(screenId) {
      const item = getScreen(screenId);
      swapImage(tourVp, tourImg, item.src, item.title);
      tourZoom?.setAttribute('data-open-lightbox', item.id);
      if (capTitle) capTitle.textContent = item.title;
      if (capText) capText.textContent = item.desc;
    }

    function activateStep(idx) {
      activeStepIdx = (idx + steps.length) % steps.length;
      const stepEl = steps[activeStepIdx];
      steps.forEach((s, i) => {
        const on = i === activeStepIdx;
        s.classList.toggle('active', on);
        s.setAttribute('aria-expanded', on ? 'true' : 'false');
      });

      const activeSub = stepEl.querySelector('.tour-subpill.active');
      const screenId = activeSub?.getAttribute('data-sub-screen') || stepEl.getAttribute('data-tour-screen');
      showScreen(screenId);
    }

    steps.forEach((stepEl, idx) => {
      stepEl.addEventListener('click', (e) => {
        if (e.target.closest('.tour-subpill')) return;
        activateStep(idx);
      });
      stepEl.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === stepEl) {
          e.preventDefault();
          activateStep(idx);
        }
      });
    });

    document.querySelectorAll('.tour-subpill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        const parentStep = pill.closest('[data-tour-step]');
        const stepIdx = steps.indexOf(parentStep);
        if (stepIdx >= 0 && stepIdx !== activeStepIdx) {
          activeStepIdx = stepIdx;
          steps.forEach((s, i) => {
            s.classList.toggle('active', i === activeStepIdx);
            s.setAttribute('aria-expanded', i === activeStepIdx ? 'true' : 'false');
          });
        }
        parentStep?.querySelectorAll('.tour-subpill').forEach(p => p.classList.toggle('active', p === pill));
        showScreen(pill.getAttribute('data-sub-screen'));
      });
    });

    prevBtn?.addEventListener('click', () => activateStep(activeStepIdx - 1));
    nextBtn?.addEventListener('click', () => activateStep(activeStepIdx + 1));
  }

  /* ── Filtros de Galería ──────────────────────────────────────────────── */
  function initGalleryFilters() {
    const pills = document.querySelectorAll('[data-gallery-filter]');
    const cards = document.querySelectorAll('[data-screen-cat]');
    if (!pills.length || !cards.length) return;

    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        const filter = pill.getAttribute('data-gallery-filter');
        pills.forEach(p => {
          const active = p === pill;
          p.classList.toggle('active', active);
          p.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        cards.forEach(card => {
          const cat = card.getAttribute('data-screen-cat');
          card.hidden = filter !== 'all' && cat !== filter;
        });
      });
    });
  }

  /* ── Animaciones de Revelado al Scroll ───────────────────────────────── */
  function initScrollReveal() {
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      els.forEach(el => el.classList.add('revealed'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -28px 0px' });

    els.forEach(el => io.observe(el));
  }

  /* ── Formulario de Eliminación de Cuenta (eliminar-cuenta.html) ──────── */
  function initDeleteForm() {
    const form = document.getElementById('delete-account-form');
    if (!form) return;

    const feedback = document.getElementById('delete-form-feedback');
    const copyBtn = document.getElementById('btn-copy-delete-request');

    function buildPayload() {
      const identifier = (document.getElementById('del-identifier')?.value || '').trim();
      const scope = document.getElementById('del-scope')?.value || 'cuenta-completa';
      const notes = (document.getElementById('del-notes')?.value || '').trim();
      const scopeText = scope === 'solo-datos'
        ? 'Eliminar solo datos específicos (mantener cuenta)'
        : 'Eliminar cuenta completa y todos los datos asociados';

      const subject = `[ruma] Solicitud de eliminación de datos — ${identifier || 'Usuario'}`;
      const body = [
        'Hola equipo de ruma,',
        '',
        'Solicito el siguiente trámite sobre mi cuenta y datos personales:',
        `- Tipo de solicitud: ${scopeText}`,
        `- Cuenta (@usuario, correo o teléfono): ${identifier || '(indicar aquí)'}`,
        notes ? `- Detalles adicionales: ${notes}` : null,
        '',
        'Confirmo que soy el titular de esta cuenta y entiendo que la eliminación definitiva es irreversible.'
      ].filter(Boolean).join('\n');

      return { identifier, subject, body };
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const { identifier, subject, body } = buildPayload();
      if (!identifier) {
        if (feedback) feedback.textContent = 'Ingresa tu @usuario, correo o teléfono registrado.';
        return;
      }
      const mailto = `mailto:kovex.apps@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      if (feedback) {
        feedback.textContent = 'Se abrió tu aplicación de correo con la solicitud lista. Si no se abrió, usa el botón "Copiar texto de solicitud".';
      }
    });

    copyBtn?.addEventListener('click', async () => {
      const { subject, body } = buildPayload();
      const text = `Para: kovex.apps@gmail.com\nAsunto: ${subject}\n\n${body}`;
      try {
        await navigator.clipboard.writeText(text);
        if (feedback) feedback.textContent = 'Solicitud copiada al portapapeles. Envíala a kovex.apps@gmail.com.';
      } catch (_) {
        if (feedback) feedback.textContent = 'Envía tu solicitud directamente a kovex.apps@gmail.com indicando tu @usuario o correo.';
      }
    });
  }

  function initPolish() {
    const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    const map = new Map();
    links.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) map.set(t, a); });
    if ('IntersectionObserver' in window && map.size) {
      const io = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) { links.forEach(l => l.classList.remove('is-active')); map.get(e.target).classList.add('is-active'); } });
      }, { rootMargin: '-45% 0px -50% 0px' });
      map.forEach((_, t) => io.observe(t));
    }
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.btn-primary, .btn-lg').forEach(b => {
        b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.12}px, ${(e.clientY - r.top - r.height / 2) * 0.2}px)`; });
        b.addEventListener('pointerleave', () => { b.style.transform = ''; });
      });
      document.querySelectorAll('.hero-metric').forEach(c => {
        c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPolish();
    initTheme();
    initScrollChrome();
    initMobileNav();
    initLightbox();
    initHeroStage();
    initWhatsNewLabs();
    initCoupleDemos();
    initGuidedTour();
    initGalleryFilters();
    initScrollReveal();
    initDeleteForm();
  });
})();
