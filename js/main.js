/**
 * ruma — Sitio Web Oficial (v1.3.7)
 * Interactividad global: tema claro/oscuro, barra de lectura, escenario 3D Hero,
 * demos interactivas de novedades v1.3.7 (cartelera CO, afinidad, 7 paletas, chat local-first,
 * salidas próximas y perfiles), experiencias de parejas, recorrido guiado, galería, lightbox
 * y eliminación de cuenta.
 */

(function () {
  const THEME_KEY = 'ruma_web_theme_v2';
  const PALETTE_KEY = 'ruma_web_palette_v1';
  const THEME_COLORS = {
    indigo: { dark: '#0F1422', light: '#F8FAFF' },
    original: { dark: '#15111E', light: '#FCFAFF' },
    graphite: { dark: '#101114', light: '#FAFAFB' },
    emerald: { dark: '#0C1714', light: '#F5FBF8' },
    ocean: { dark: '#0A1524', light: '#F4F9FF' },
    amber: { dark: '#17130E', light: '#FFFBF5' },
    lavender: { dark: '#141222', light: '#FAF9FF' }
  };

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
      kicker: 'Club de Cine · Cartelera CO',
      title: 'Películas TMDb y Cartelera de Cine en Colombia',
      desc: 'Lleva el estado individual de cada integrante, califica y decide qué ver en el chat. En los espacios Premium desbloqueas la Cartelera de Cine en Colombia (5 cadenas en 21+ ciudades) con afinidad grupal y planes con checklist.'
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
      kicker: 'Chat 2.0 · Local-First',
      title: 'Local-first, citas, juegos y copia opcional en Drive',
      desc: 'Historial en tu dispositivo (ventana en nube de 7 días), deslizar para responder, menú Bottom Sheet multi-tema, @menciones, galería, relay R2 de 14 días, respaldo opcional en Drive y 4 dinámicas en vivo.'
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

  /* ── Tema Claro / Oscuro y Paleta Oficial (Noche Índigo por defecto) ── */
  function syncMetaThemeColor() {
    const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const pal = document.documentElement.getAttribute('data-palette') || 'indigo';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', (THEME_COLORS[pal] || THEME_COLORS.indigo)[theme]);
  }

  function applyPalette(paletteId) {
    const next = Object.prototype.hasOwnProperty.call(THEME_COLORS, paletteId) ? paletteId : 'indigo';
    document.documentElement.setAttribute('data-palette', next);
    syncMetaThemeColor();
    try { localStorage.setItem(PALETTE_KEY, next); } catch (_) {}
  }

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    syncMetaThemeColor();
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.innerHTML = next === 'dark' ? SUN_SVG : MOON_SVG;
      btn.setAttribute('aria-label', next === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
      btn.setAttribute('title', next === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
    }
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
  }

  function initTheme() {
    let savedTheme = 'dark';
    let savedPalette = 'indigo';
    try {
      savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
      savedPalette = localStorage.getItem(PALETTE_KEY) || 'indigo';
    } catch (_) {}
    applyPalette(savedPalette);
    applyTheme(savedTheme);
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ── Fondo Ambiental Cósmico (port ligero de ruma-app) ───────────────── */
  function initCosmicBackground() {
    if (document.body.classList.contains('home')) return; // la portada usa js/home.js
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'ruma-cosmic-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = 0, h = 0, raf = null, running = true, lastFrame = 0;
    let stars = [], nebulae = [];
    let cachedKey = '';
    let colors = { n1: 'rgba(79,70,229,0.16)', n2: 'rgba(56,189,248,0.11)', n3: 'rgba(99,102,241,0.10)', sp: '224,231,255', sa: '125,211,252' };

    const syncColors = () => {
      const root = document.documentElement;
      const key = `${root.getAttribute('data-theme') || 'dark'}|${root.getAttribute('data-palette') || 'indigo'}`;
      if (key === cachedKey) return colors;
      cachedKey = key;
      const cs = getComputedStyle(root);
      const gv = (n, f) => (cs.getPropertyValue(n) || '').trim() || f;
      colors = {
        n1: gv('--nebula-1', colors.n1),
        n2: gv('--nebula-2', colors.n2),
        n3: gv('--nebula-3', colors.n3),
        sp: gv('--star-primary-rgb', '224, 231, 255'),
        sa: gv('--star-accent-rgb', '125, 211, 252')
      };
      return colors;
    };

    const resize = () => {
      const compact = window.innerWidth < 768;
      w = canvas.width = compact ? Math.max(180, Math.round(window.innerWidth * 0.5)) : window.innerWidth;
      h = canvas.height = compact ? Math.max(260, Math.round(window.innerHeight * 0.5)) : window.innerHeight;
      stars = Array.from({ length: compact ? 14 : 42 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 1.4 + 0.4,
        alpha: Math.random() * 0.36 + 0.1,
        spd: (Math.random() * 0.008 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
        vy: -Math.random() * 0.08 - 0.02,
        acc: Math.random() > 0.62
      }));
      nebulae = [
        { x: w * 0.15, y: h * 0.18, r: Math.min(w, h) * 0.5, k: 'n1', vx: 0.04, vy: 0.028 },
        { x: w * 0.85, y: h * 0.44, r: Math.min(w, h) * 0.46, k: 'n2', vx: -0.032, vy: 0.032 },
        { x: w * 0.48, y: h * 0.88, r: Math.min(w, h) * 0.52, k: 'n3', vx: 0.028, vy: -0.028 }
      ];
    };

    const tick = (now = 0) => {
      if (!running) return;
      const minMs = window.innerWidth < 768 ? 64 : 24;
      if (!lastFrame || now - lastFrame >= minMs) {
        lastFrame = now;
        const c = syncColors();
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        ctx.clearRect(0, 0, w, h);
        for (const n of nebulae) {
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
          g.addColorStop(0, c[n.k] || c.n1);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!isLight) {
          for (const s of stars) {
            s.y += s.vy;
            if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; }
            s.alpha += s.spd;
            if (s.alpha > 0.48 || s.alpha < 0.08) s.spd *= -1;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${s.acc ? c.sa : c.sp}, ${Math.max(0.05, Math.min(0.5, s.alpha))})`;
            ctx.fill();
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }
      else if (!running) { running = true; raf = requestAnimationFrame(tick); }
    });
    resize();
    raf = requestAnimationFrame(tick);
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

  /* ── Novedades v1.3.4 a v1.3.7: preguntas, solicitudes y sin conexión ─── */
  function initLatestLabs() {
    // Cartas reales de `ruma-app/src/core/party-decks.js`
    const DECKS = [
      ['Fiesta & Risas', 'Osos, confesiones y retos para que nadie salga ileso.', [['Verdad', '¿Qué mentira ridícula dijiste una vez y te tocó sostener durante meses?'], ['Reto', 'Narra lo que está haciendo la persona de tu izquierda como si fuera la final del mundial.'], ['Castigo', 'Habla como narrador de telenovela durante toda la próxima ronda.']]],
      ['Preguntas incómodas', 'Exes, celos, tusas y todo eso que nadie pregunta de frente.', [['Verdad', '¿Qué perdonaste en una relación y hoy sabes que no debías perdonar?'], ['Verdad', '¿Cuál es la señal de alerta más grande que tienes tú, no tus ex?']]],
      ['Chisme en la mesa', 'Aquí se señala, se opina y se dice en la cara.', [['Verdad', '¿Quién de esta mesa cambia más cuando tiene pareja?'], ['Reto', 'Imita cómo cuenta un chisme alguien de la mesa hasta que adivinen quién es.']]],
      ['Charla de 3 a. m.', 'Para cuando la fiesta baja y la conversación se pone buena.', [['Verdad', '¿Qué amistad perdiste y todavía te preguntas qué pasó?'], ['Reto', 'Dile a cada persona de la mesa, en una frase, qué tiene que tú admiras.']]],
      ['Calentando motores', 'Para arrancar cuando no todos se conocen.', [['Verdad', '¿Qué cosa aprendiste vergonzosamente tarde y todo el mundo ya sabía?'], ['Reto', 'Cuenta la trama de una película conocida como si fuera un chisme de tu barrio.']]],
      ['¿Para dónde vamos?', 'Solo en pareja. Plata, convivencia, familia y planes.', [['Verdad', '¿Qué sueño tuyo crees que yo no me estoy tomando en serio?'], ['Reto', 'Describe nuestra casa ideal en 30 segundos. Yo digo qué le quito.']]]
    ];
    const $id = (id) => document.getElementById(id);
    const list = $id('demo-deck-list');
    if (list) {
      let deck = 0;
      let card = 0;
      const paint = () => {
        const [, desc, cards] = DECKS[deck];
        const [kind, text] = cards[card % cards.length];
        $id('demo-deck-kind').textContent = kind;
        $id('demo-deck-text').textContent = text;
        $id('demo-deck-desc').textContent = desc;
        Array.from(list.children).forEach((b, i) => {
          b.classList.toggle('active', i === deck);
          b.setAttribute('aria-pressed', String(i === deck));
        });
      };
      DECKS.forEach(([name], i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cinema-city-btn';
        b.textContent = name;
        b.addEventListener('click', () => { deck = i; card = 0; paint(); });
        list.append(b);
      });
      $id('demo-deck-next').addEventListener('click', () => { card += 1; paint(); });
      paint();
    }

    const joinToggle = $id('demo-join-toggle');
    if (joinToggle) {
      const state = $id('demo-join-state');
      const acts = $id('demo-join-acts');
      const reset = $id('demo-join-reset');
      const start = () => {
        const ask = joinToggle.checked;
        $id('demo-join-note').textContent = ask
          ? 'Con el código solo se envía una solicitud. Un administrador decide.'
          : 'Ahora entra cualquiera que tenga el código o el enlace.';
        state.textContent = ask ? 'Quiere entrar a Los de Siempre' : 'Entró directo con el código';
        acts.hidden = !ask;
        reset.hidden = true;
      };
      joinToggle.addEventListener('change', start);
      reset.addEventListener('click', start);
      acts.querySelectorAll('[data-join]').forEach((b) => b.addEventListener('click', () => {
        state.textContent = b.dataset.join === '1' ? 'Ya está en el grupo 🎉' : 'Solicitud rechazada';
        acts.hidden = true;
        reset.hidden = false;
      }));
    }

    const netBtn = $id('demo-net-btn');
    if (netBtn) {
      const banner = $id('demo-net-banner');
      const state = $id('demo-net-state');
      let off = false;
      netBtn.addEventListener('click', () => {
        off = !off;
        banner.classList.toggle('is-off', off);
        banner.textContent = off ? 'Modo sin conexión. Tus cambios quedan guardados' : 'Conexión recuperada';
        state.textContent = off ? 'Pendiente, guardado en tu teléfono' : 'Enviado al volver la señal';
        netBtn.textContent = off ? 'Recuperar la señal' : 'Quitar la señal';
      });
    }
  }

  /* ── Laboratorios Interactivos de Novedades v1.3.7 ───────────────────── */
  function initWhatsNewLabs() {
    initLatestLabs();

    // 1. Cartelera de Cine en Colombia (5 cadenas reales por ciudad)
    const CINEMA_CITIES_DATA = {
      bogota: {
        name: 'Bogotá',
        chains: ['Cine Colombia', 'Cinemark', 'Cineprox', 'Cinépolis', 'Royal Films'],
        aff: '✨ 91 % afinidad',
        sub: '5 cadenas disponibles · Abre horarios oficiales en Chrome Custom Tabs.'
      },
      medellin: {
        name: 'Medellín',
        chains: ['Cine Colombia', 'Cinemark', 'Cineprox', 'Cinépolis', 'Royal Films'],
        aff: '✨ 89 % afinidad',
        sub: '5 cadenas disponibles · Filtra estrenos del jueves y próximos 95 días.'
      },
      cali: {
        name: 'Cali',
        chains: ['Cine Colombia', 'Cinemark', 'Cinépolis', 'Royal Films'],
        aff: '✨ 87 % afinidad',
        sub: '4 cadenas disponibles · Sin venta directa de boletas dentro de ruma.'
      },
      barranquilla: {
        name: 'Barranquilla',
        chains: ['Cine Colombia', 'Cinemark', 'Cineprox', 'Cinépolis', 'Royal Films'],
        aff: '✨ 88 % afinidad',
        sub: '5 cadenas disponibles · Crea el plan con formato, sillas y checklist.'
      },
      pereira: {
        name: 'Pereira',
        chains: ['Cine Colombia', 'Cinemark', 'Royal Films'],
        aff: '✨ 85 % afinidad',
        sub: '3 cadenas disponibles · Sincroniza la salida con el calendario del grupo.'
      }
    };

    const cinemaCityBtns = document.querySelectorAll('[data-cinema-city]');
    const cinemaChainsEl = document.getElementById('demo-cinema-chains');
    const cinemaTitleEl = document.getElementById('demo-cinema-title');
    const cinemaAffEl = document.getElementById('demo-cinema-aff');
    const cinemaSubEl = document.getElementById('demo-cinema-sub');

    if (cinemaCityBtns.length && cinemaChainsEl) {
      cinemaCityBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-cinema-city');
          const info = CINEMA_CITIES_DATA[id];
          if (!info) return;
          cinemaCityBtns.forEach(b => {
            const on = b === btn;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          cinemaChainsEl.innerHTML = info.chains.map(c => `<span class="cinema-chain-pill">${c}</span>`).join('');
          if (cinemaTitleEl) cinemaTitleEl.textContent = `🎟️ Estreno del jueves · ${info.name}`;
          if (cinemaAffEl) cinemaAffEl.textContent = info.aff;
          if (cinemaSubEl) cinemaSubEl.textContent = info.sub;
        });
      });
    }

    // 2. Compatibilidad de Gustos (espacios Premium)
    const TASTE_PROFILES = {
      sofi: {
        pct: '92%',
        tier: '✨ Almas gemelas culturales',
        basis: '7 obras en común (2 desde fuera) + géneros afines',
        cats: { Pelis: '95%', Series: '90%', Música: '88%', Libros: '94%' },
        genres: ['Sci-Fi', 'Indie', 'Drama', 'Fantasía']
      },
      meli: {
        pct: '81%',
        tier: '🔥 Súper compatibles',
        basis: '5 obras en común (1 desde fuera) + géneros afines',
        cats: { Pelis: '84%', Series: '82%', Música: '79%', Libros: '77%' },
        genres: ['Comedia', 'Pop', 'Animación', 'Aventura']
      },
      mateo: {
        pct: '68%',
        tier: '🎬 Buena sintonía',
        basis: '3 obras en común + afinidad por géneros favoritos',
        cats: { Pelis: '74%', Series: '69%', Música: '62%', Libros: '65%' },
        genres: ['Acción', 'Thriller', 'Rock']
      }
    };

    const tasteBtns = document.querySelectorAll('[data-taste-member]');
    const tastePctEl = document.getElementById('demo-taste-pct');
    const tasteTierEl = document.getElementById('demo-taste-tier');
    const tasteBasisEl = document.getElementById('demo-taste-basis');
    const tasteCatsEl = document.getElementById('demo-taste-cats');
    const tasteGenresEl = document.getElementById('demo-taste-genres');

    if (tasteBtns.length && tastePctEl) {
      tasteBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-taste-member');
          const data = TASTE_PROFILES[id];
          if (!data) return;
          tasteBtns.forEach(b => {
            const on = b === btn;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          tastePctEl.textContent = data.pct;
          if (tasteTierEl) tasteTierEl.textContent = data.tier;
          if (tasteBasisEl) tasteBasisEl.textContent = data.basis;
          if (tasteCatsEl) {
            tasteCatsEl.innerHTML = Object.entries(data.cats)
              .map(([k, v]) => `<div class="taste-cat-cell"><b>${v}</b><small>${k}</small></div>`)
              .join('');
          }
          if (tasteGenresEl) {
            tasteGenresEl.innerHTML = data.genres.map(g => `<span>${g}</span>`).join('');
          }
        });
      });
    }

    // 3. Selector interactivo de las 7 paletas oficiales de ruma
    const APP_PALETTES_DATA = {
      indigo: { name: 'Noche Índigo', desc: 'Moderno, limpio y equilibrado en índigo y cian.', dot: '#6366F1', acc: '#38BDF8', darkBg: '#0F1422', tier: 'Gratis' },
      original: { name: 'Rosa Violeta', desc: 'La paleta clásica original de ruma en violeta y rosa.', dot: '#7C3AED', acc: '#F0ABFC', darkBg: '#15111E', tier: 'Gratis' },
      graphite: { name: 'Grafito Minimal', desc: 'Neutro sobrio y elegante con acento azul acero.', dot: '#475569', acc: '#93C5FD', darkBg: '#101114', tier: 'Extra' },
      emerald: { name: 'Bosque Esmeralda', desc: 'Verde profundo con turquesa, ideal para lectura.', dot: '#059669', acc: '#2DD4BF', darkBg: '#0C1714', tier: 'Extra' },
      ocean: { name: 'Océano Profundo', desc: 'Azul marino nítido con acentos aqua y celeste.', dot: '#0284C7', acc: '#22D3EE', darkBg: '#0A1524', tier: 'Extra' },
      amber: { name: 'Ámbar Nocturno', desc: 'Tonos café espresso y ámbar cálido estilo cine.', dot: '#D97706', acc: '#FB923C', darkBg: '#17130E', tier: 'Extra' },
      lavender: { name: 'Lavanda Suave', desc: 'Violeta limpio y azul lavanda sin tonos fucsia.', dot: '#6D28D9', acc: '#818CF8', darkBg: '#141222', tier: 'Extra' }
    };

    const paletteBtns = document.querySelectorAll('[data-palette-id]');
    const palettePreview = document.getElementById('demo-palette-preview');
    const paletteName = document.getElementById('demo-palette-name');
    const paletteTier = document.getElementById('demo-palette-tier');
    const paletteDesc = document.getElementById('demo-palette-desc');

    if (paletteBtns.length && palettePreview) {
      const selectPaletteUi = (id, syncGlobal = false) => {
        const meta = APP_PALETTES_DATA[id] || APP_PALETTES_DATA.indigo;
        const safeId = APP_PALETTES_DATA[id] ? id : 'indigo';
        paletteBtns.forEach(b => {
          const on = b.getAttribute('data-palette-id') === safeId;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        palettePreview.style.setProperty('--pv-bg', meta.darkBg);
        palettePreview.style.setProperty('--pv-dot', meta.dot);
        palettePreview.style.setProperty('--pv-acc', meta.acc);
        if (paletteName) paletteName.textContent = meta.name;
        if (paletteTier) paletteTier.textContent = meta.tier;
        if (paletteDesc) paletteDesc.textContent = meta.desc;
        if (syncGlobal) applyPalette(safeId);
      };

      selectPaletteUi(document.documentElement.getAttribute('data-palette') || 'indigo', false);

      paletteBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          selectPaletteUi(btn.getAttribute('data-palette-id'), true);
        });
      });
    }

    // 4. Chat Local-First: menú Bottom Sheet y respaldo opcional en Google Drive
    const sheetBtn = document.getElementById('demo-chat-sheet-btn');
    const sheetEl = document.getElementById('demo-chat-sheet');
    if (sheetBtn && sheetEl) {
      sheetBtn.addEventListener('click', () => {
        const isHidden = sheetEl.hasAttribute('hidden');
        if (isHidden) {
          sheetEl.removeAttribute('hidden');
          sheetBtn.setAttribute('aria-expanded', 'true');
          sheetBtn.textContent = '✕ Cerrar menú Bottom Sheet';
        } else {
          sheetEl.setAttribute('hidden', '');
          sheetBtn.setAttribute('aria-expanded', 'false');
          sheetBtn.textContent = '⋮ Abrir menú Bottom Sheet';
        }
      });
    }

    const backupBtn = document.getElementById('demo-chat-backup-btn');
    const backupStatus = document.getElementById('demo-chat-backup-status');
    if (backupBtn && backupStatus) {
      let backedUp = false;
      backupBtn.addEventListener('click', () => {
        backedUp = !backedUp;
        backupBtn.classList.toggle('is-done', backedUp);
        if (backedUp) {
          backupBtn.textContent = '✅ Copia guardada en tu Drive';
          backupStatus.innerHTML = '✅ Copia guardada en <code>Ruma 🌷 / ruma-chat-backup-v1.json</code> (scope <code>drive.file</code>).';
        } else {
          backupBtn.textContent = '☁️ Respaldo opcional en Drive';
          backupStatus.innerHTML = 'Local-first · Relay R2 14 días · <code>ruma-chat-backup-v1.json</code> en <code>Ruma 🌷</code>';
        }
      });
    }

    // 5. Alerta de Salida Próxima + Recordatorios Anti-Spam (max 3)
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

    // 6. Perfil Real de Miembro (Basic vs Premium + Marcos Celestial / Gold / Neon)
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
            ? '🌱 Basic · Degradados + Ajolote'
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
      document.querySelectorAll('.hero-metric, .feature-lab-card').forEach(c => {
        c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPolish();
    initTheme();
    initCosmicBackground();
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
