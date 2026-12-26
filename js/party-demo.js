/**
 * ruma — Simulador Interactivo del Modo Fiesta Multi-Teléfono (Canvas 2D 60fps)
 * Reproduce la física real de `ruma-app` (`motion-fx.js`, `party-canvas-fx.js`, `party-decks.js`):
 *  - Geometría física 2D de la mesa (2 frente a frente, 4 en cruz, 6 en círculo)
 *  - Ola arcoíris de calibración (#1 -> #2 -> #3...)
 *  - Cometa prismático saltando de borde a borde con portales luminosos
 *  - Curva de frenado dramático en los últimos 7 saltos + anillo de fijación (lock-on)
 *  - Explosión Supernova + flechas direccionales físicas en los demás teléfonos
 *  - Abanico de cartas 3D holográficas (Verdad · Reto · Castigo · Reto Fijo) y reacciones en vivo
 */

(function () {
  const SEAT_PALETTE = [
    { id: 'magenta', primary: '#FF2A85', secondary: '#C026D3', rgb: '255, 42, 133' },
    { id: 'cyan', primary: '#00F0FF', secondary: '#3B82F6', rgb: '0, 240, 255' },
    { id: 'gold', primary: '#FFB800', secondary: '#FF5E3A', rgb: '255, 184, 0' },
    { id: 'lime', primary: '#39FF14', secondary: '#00F5A0', rgb: '57, 255, 20' },
    { id: 'violet', primary: '#A855F7', secondary: '#EC4899', rgb: '168, 85, 247' },
    { id: 'coral', primary: '#FF5E3A', secondary: '#FF2A85', rgb: '255, 94, 58' }
  ];

  const RAINBOW = ['#FF2A85', '#FFB800', '#39FF14', '#00F0FF', '#A855F7', '#FF5E3A'];
  const DRAMATIC_TAIL_MS = [165, 205, 255, 325, 420, 540, 740];
  const BASE_FAST_MS = 125;

  const PLAYERS_BY_COUNT = {
    2: [
      { id: 'p1', name: 'Ana', initials: 'AN' },
      { id: 'p2', name: 'Kevin', initials: 'KV' }
    ],
    4: [
      { id: 'p1', name: 'Kevin', initials: 'KV' },
      { id: 'p2', name: 'Sofi', initials: 'SF' },
      { id: 'p3', name: 'Meli', initials: 'ML' },
      { id: 'p4', name: 'Mateo', initials: 'MT' }
    ],
    6: [
      { id: 'p1', name: 'Kevin', initials: 'KV' },
      { id: 'p2', name: 'Sofi', initials: 'SF' },
      { id: 'p3', name: 'Meli', initials: 'ML' },
      { id: 'p4', name: 'Mateo', initials: 'MT' },
      { id: 'p5', name: 'Valen', initials: 'VL' },
      { id: 'p6', name: 'Nico', initials: 'NC' }
    ]
  };

  // Cartas reales de `ruma-app/src/core/party-decks.js` (v1.3.7)
  const DECKS = {
    friends: {
      name: 'Fiesta & Risas (Amigos)',
      badge: 'Mazo de Amigos · Aislado',
      cards: {
        verdad: [
          '¿Cuál es el oso más grande que has hecho en una fiesta y quién de aquí fue testigo?',
          '¿Qué mentira ridícula dijiste una vez y te tocó sostener durante meses?',
          '¿Qué canción te da vergüenza admitir que te sabes de memoria, con coreografía y todo?',
          '¿Cuál ha sido tu peor corte de pelo o pinta, y quién te dejó salir así de la casa?'
        ],
        reto: [
          'Baila 20 segundos sin música y con cara de que vas ganando el concurso.',
          'Narra lo que está haciendo la persona de tu izquierda como si fuera la final del mundial.',
          'Haz un comercial de 20 segundos vendiendo a la persona de tu derecha como electrodoméstico.',
          'Inventa un paso de baile, ponle nombre y enséñaselo a toda la mesa.'
        ],
        castigo: [
          'Habla como narrador de telenovela durante toda la próxima ronda.',
          'El grupo te pone un nombre artístico y solo te pueden llamar así durante lo que queda de la noche.',
          'Durante la próxima ronda, todo lo que digas tiene que terminar en «y no me arrepiento de nada».',
          'Pide perdón a un objeto de la mesa por cómo lo has tratado. Con sinceridad.'
        ]
      }
    },
    couple: {
      name: 'Nuestra historia (Pareja)',
      badge: 'Mazo de Pareja · Estricto',
      cards: {
        verdad: [
          '¿Qué pensaste de mí la primera vez que me viste y nunca me has contado completo?',
          '¿Qué día nuestro repetirías igualito, y cuál le borrarías solo una parte?',
          '¿Cuándo sentiste por primera vez que esto iba en serio?',
          '¿Qué cosa mía al principio te parecía rara y ahora te haría falta?'
        ],
        reto: [
          'Cuenta nuestra historia en 30 segundos como si fuera el resumen de una telenovela.',
          'Imita cómo me río, cómo me enojo y cómo pido un favor.',
          'Pon la canción que más te recuerda a mí y cuéntame en qué momento se volvió esa.',
          'Mírame 20 segundos sin hablar y después dime qué fue lo primero que pensaste.'
        ],
        castigo: [
          'Escribe en nuestro chat tres líneas sobre un día nuestro que no quieras olvidar.',
          'Hazme un masaje de manos o de hombros mientras me cuentas tu recuerdo favorito.',
          'Vuelve a pedirme que salga contigo, como si fuera la primera vez. Yo decido si acepto.',
          'Escoge una foto nuestra y ponla de fondo de pantalla durante una semana.'
        ]
      }
    },
    fixed: {
      name: 'Reto Fijo Pactado',
      badge: 'Reto único de la mesa',
      presets: [
        '🎵 Elige la próxima canción del grupo sin derecho a veto',
        '📸 Toma una selfie grupal graciosa y mándala como evidencia al chat',
        '🎭 Imita a otro integrante de la mesa durante 15 segundos',
        '🥤 Sirve agua o snacks a todos para la siguiente ronda'
      ]
    }
  };

  const CATEGORIES = [
    { id: 'verdad', label: 'VERDAD', emoji: '💎', tagline: 'Confesión sincera', theme: 'cyan' },
    { id: 'reto', label: 'RETO', emoji: '⚡', tagline: 'Acción en vivo', theme: 'rose' },
    { id: 'castigo', label: 'CASTIGO', emoji: '🔥', tagline: 'Penitencia creativa', theme: 'amber' }
  ];

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  /* ── Audio Procedural (Web Audio API ligero) ─────────────────────────── */
  let audioCtx = null;
  let soundEnabled = true;

  function ensureAudio() {
    if (!soundEnabled || typeof window === 'undefined') return null;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) {
      try { audioCtx = new Ctor(); } catch (_) { return null; }
    }
    if (audioCtx.state === 'suspended') {
      try { audioCtx.resume().catch(() => {}); } catch (_) {}
    }
    return audioCtx;
  }

  function playTone({ freq = 440, endFreq = null, duration = 0.08, type = 'sine', gain = 0.06, delay = 0 }) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + Math.max(0, delay);
      const stop = start + Math.max(0.02, duration);
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (typeof endFreq === 'number' && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, stop);
      }
      amp.gain.setValueAtTime(0.0001, start);
      amp.gain.exponentialRampToValueAtTime(gain, start + 0.008);
      amp.gain.exponentialRampToValueAtTime(0.0001, stop);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(start);
      osc.stop(stop + 0.01);
    } catch (_) {}
  }

  const SFX = {
    countdown(n) {
      playTone({ freq: n === 1 ? 784 : 523, endFreq: n === 1 ? 988 : 587, duration: 0.11, type: 'triangle', gain: 0.06 });
    },
    tick(idx, isDrama) {
      const scale = [392, 440, 494, 523, 587, 659];
      const base = scale[idx % scale.length];
      playTone({ freq: isDrama ? base * 1.15 : base, endFreq: base * 0.85, duration: isDrama ? 0.095 : 0.055, type: isDrama ? 'triangle' : 'sine', gain: isDrama ? 0.065 : 0.042 });
    },
    waveChime(idx) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const f = notes[idx % notes.length];
      playTone({ freq: f, endFreq: f * 1.03, duration: 0.18, type: 'sine', gain: 0.055 });
    },
    lockOn() {
      playTone({ freq: 523, endFreq: 1046, duration: 0.22, type: 'triangle', gain: 0.06 });
    },
    supernova() {
      playTone({ freq: 180, endFreq: 68, duration: 0.36, type: 'sine', gain: 0.09 });
      playTone({ freq: 523.25, duration: 0.26, type: 'triangle', gain: 0.055, delay: 0.03 });
      playTone({ freq: 659.25, duration: 0.3, type: 'triangle', gain: 0.055, delay: 0.08 });
      playTone({ freq: 783.99, duration: 0.38, type: 'sine', gain: 0.06, delay: 0.13 });
    },
    cardFlip() {
      playTone({ freq: 340, endFreq: 880, duration: 0.15, type: 'sine', gain: 0.055 });
    },
    reactPop() {
      playTone({ freq: 620, endFreq: 960, duration: 0.075, type: 'sine', gain: 0.045 });
    }
  };

  /* ── Matemática de Ruleta y Dirección Física (idéntica a motion-fx.js) ─ */
  function buildSchedule(count, winnerIndex, startMs, countdownMs) {
    const minSteps = Math.max(14, count * 3);
    let totalSteps = minSteps;
    const rem = (totalSteps - 1) % count;
    const delta = (winnerIndex - rem + count) % count;
    totalSteps += delta;

    const tailCount = Math.min(DRAMATIC_TAIL_MS.length, Math.max(1, totalSteps - 1));
    const fastCount = totalSteps - tailCount;
    const spinStartMs = startMs + countdownMs;
    const steps = [];
    let cursor = spinStartMs;

    for (let i = 0; i < totalSteps; i++) {
      let durationMs;
      if (i < fastCount) {
        const p = fastCount > 1 ? i / (fastCount - 1) : 1;
        if (p < 0.24) durationMs = Math.round(215 - 90 * (p / 0.24));
        else if (p < 0.78) durationMs = BASE_FAST_MS;
        else durationMs = Math.round(BASE_FAST_MS + 28 * ((p - 0.78) / 0.22));
      } else {
        const tailIdx = i - fastCount;
        durationMs = DRAMATIC_TAIL_MS[DRAMATIC_TAIL_MS.length - tailCount + tailIdx];
      }
      steps.push({
        stepIndex: i,
        seatIndex: i % count,
        startMs: cursor,
        endMs: cursor + durationMs,
        durationMs
      });
      cursor += durationMs;
    }

    return { count, winnerIndex, startMs, countdownMs, spinStartMs, endMs: cursor, steps };
  }

  function evaluateSchedule(sched, nowMs) {
    if (nowMs < sched.spinStartMs) {
      const rem = Math.max(0, sched.spinStartMs - nowMs);
      const beat = Math.max(1, sched.countdownMs / 3);
      return {
        phase: 'countdown',
        countdownNum: clamp(Math.ceil(rem / beat), 1, 3)
      };
    }
    if (nowMs >= sched.endMs) {
      return { phase: 'landed', seatIndex: sched.winnerIndex };
    }
    let found = sched.steps[0];
    for (let i = 0; i < sched.steps.length; i++) {
      const s = sched.steps[i];
      if (nowMs >= s.startMs && nowMs < s.endMs) {
        found = s;
        break;
      }
    }
    const hopProgress = clamp((nowMs - found.startMs) / Math.max(1, found.durationMs), 0, 1);
    const isFinalStep = found.stepIndex === sched.steps.length - 1;
    const isDramaZone = found.stepIndex >= sched.steps.length - DRAMATIC_TAIL_MS.length;
    const isLocking = isFinalStep && hopProgress >= 0.56;
    const lockProgress = isLocking ? clamp((hopProgress - 0.56) / 0.44, 0, 1) : 0;
    return {
      phase: 'spinning',
      stepIndex: found.stepIndex,
      seatIndex: found.seatIndex,
      durationMs: found.durationMs,
      hopProgress,
      isFinalStep,
      isDramaZone,
      isLocking,
      lockProgress
    };
  }

  function getTableDirection(fromIdx, toIdx, n) {
    if (fromIdx === toIdx) return 'self';
    const aFrom = -Math.PI / 2 + (fromIdx * 2 * Math.PI) / n;
    const aTo = -Math.PI / 2 + (toIdx * 2 * Math.PI) / n;
    const vx = Math.cos(aTo) - Math.cos(aFrom);
    const vy = Math.sin(aTo) - Math.sin(aFrom);
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len;
    const uy = vy / len;
    const rx = Math.sin(aFrom);
    const ry = -Math.cos(aFrom);
    const dirX = ux * rx + uy * ry;
    if (Math.abs(dirX) < 0.16) return 'front';
    return dirX < 0 ? 'left' : 'right';
  }

  /* ── Inicializador del Simulador ─────────────────────────────────────── */
  function initPartySimulator() {
    const studio = document.getElementById('party-studio');
    if (!studio) return;

    const arenaEl = document.getElementById('party-table-arena');
    const canvas = document.getElementById('party-canvas');
    const phonesLayer = document.getElementById('party-phones-layer');
    const reactionsLayer = document.getElementById('party-reactions-float');
    const centerHub = document.getElementById('party-center-hub');
    const centerBig = document.getElementById('party-center-big');
    const centerSub = document.getElementById('party-center-sub');
    const telTag = document.getElementById('party-tel-tag');
    const telSpeed = document.getElementById('party-tel-speed');
    const telTitle = document.getElementById('party-tel-title');
    const telDesc = document.getElementById('party-tel-desc');
    const cardsStage = document.getElementById('party-cards-stage');
    const spinBtn = document.getElementById('party-spin-btn');
    const waveBtn = document.getElementById('party-wave-btn');
    const soundBtn = document.getElementById('party-sound-btn');
    const phaseSteps = Array.from(studio.querySelectorAll('[data-party-phase]'));
    const countBtns = Array.from(studio.querySelectorAll('[data-party-count]'));
    const deckBtns = Array.from(studio.querySelectorAll('[data-party-deck]'));
    const reactBtns = Array.from(studio.querySelectorAll('[data-party-react]'));

    if (!arenaEl || !canvas || !phonesLayer) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phoneCount = 4;
    let deckMode = 'friends'; // 'friends' | 'couple' | 'fixed'
    let modeState = 'idle';   // 'idle' | 'wave' | 'spinning' | 'impact' | 'cards'
    let phoneNodes = [];
    let seatCoords = [];
    let particles = [];
    let pulseRings = [];
    let supernova = null;
    let cometTrail = [];
    let activePortal = null;
    let lockVisual = null;
    let rafId = null;
    let impactTimer = null;
    let currentWinnerIdx = -1;
    let activeRun = null;
    let lastCountdown = -1;
    let lastStepIdx = -1;
    let hasAutoPreviewed = false;
    let fixedPresetIdx = 0;
    let usedCardIdx = { verdad: 0, reto: 0, castigo: 0 };
    let arenaW = 540;
    let arenaH = 520;

    function setPhaseIndicator(phaseKey) {
      phaseSteps.forEach(el => {
        el.classList.toggle('active', el.getAttribute('data-party-phase') === phaseKey);
      });
    }

    function setTelemetry({ tag, speed, title, desc }) {
      if (telTag && tag !== undefined) telTag.textContent = tag;
      if (telSpeed && speed !== undefined) telSpeed.textContent = speed;
      if (telTitle && title !== undefined) telTitle.textContent = title;
      if (telDesc && desc !== undefined) telDesc.textContent = desc;
    }

    function resizeCanvas() {
      const rect = arenaEl.getBoundingClientRect();
      arenaW = Math.max(260, Math.round(rect.width));
      arenaH = Math.max(360, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(arenaW * dpr);
      canvas.height = Math.round(arenaH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layoutPhones();
    }

    function buildPhones() {
      const players = PLAYERS_BY_COUNT[phoneCount] || PLAYERS_BY_COUNT[4];
      const isCompact = phoneCount >= 6;
      phonesLayer.innerHTML = players.map((p, idx) => {
        const pal = SEAT_PALETTE[idx % SEAT_PALETTE.length];
        return `
          <div class="table-phone ${isCompact ? 'is-compact' : ''}" data-seat-idx="${idx}" style="--seat-color:${pal.primary};--seat-rgb:${pal.rgb};">
            <div class="table-phone-screen">
              <div class="table-phone-notch"></div>
              <span class="table-phone-seat">#${idx + 1}</span>
              <div class="table-phone-avatar">${p.initials}</div>
              <div class="table-phone-name">${p.name}</div>
              <div class="table-phone-status" data-phone-status>Listo ✓</div>
            </div>
          </div>
        `;
      }).join('');
      phoneNodes = Array.from(phonesLayer.querySelectorAll('.table-phone'));
      layoutPhones();
    }

    function layoutPhones() {
      const players = PLAYERS_BY_COUNT[phoneCount] || PLAYERS_BY_COUNT[4];
      const cx = arenaW * 0.5;
      const cy = arenaH * 0.5;
      const phoneH = phoneNodes[0]?.offsetHeight || (phoneCount >= 6 ? 120 : 144);
      const halfRadial = phoneH * 0.5;
      const pad = 16;
      // Garantiza que ningún teléfono rote fuera del borde en escritorio ni en móvil 390px
      const safeMaxX = Math.max(76, (arenaW * 0.5) - halfRadial - pad);
      const safeMaxY = Math.max(76, (arenaH * 0.5) - halfRadial - pad);
      const safeMaxR = Math.min(safeMaxX, safeMaxY);
      const idealR = phoneCount === 2 ? 136 : (phoneCount === 4 ? 158 : 168);
      const radius = Math.min(idealR, safeMaxR);

      const ringEl = studio.querySelector('.party-table-ring');
      if (ringEl) {
        const d = Math.round(radius * 2);
        ringEl.style.width = `${d}px`;
        ringEl.style.height = `${d}px`;
      }

      seatCoords = players.map((player, idx) => {
        const angleRad = -Math.PI / 2 + (idx * 2 * Math.PI) / phoneCount;
        const dx = Math.cos(angleRad) * radius;
        const dy = Math.sin(angleRad) * radius;
        // Rotación para que el borde SUPERIOR de cada teléfono apunte hacia el centro de la mesa
        const rotDeg = ((angleRad * 180) / Math.PI) - 90;
        const el = phoneNodes[idx];
        if (el) {
          el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rotDeg.toFixed(1)}deg)`;
        }
        const topX = cx + dx - Math.cos(angleRad) * (halfRadial * 0.92);
        const topY = cy + dy - Math.sin(angleRad) * (halfRadial * 0.92);
        return {
          x: cx + dx,
          y: cy + dy,
          topX,
          topY,
          angleRad,
          palette: SEAT_PALETTE[idx % SEAT_PALETTE.length],
          player
        };
      });
    }

    function resetPhoneStates(statusText = 'Listo ✓') {
      phoneNodes.forEach(node => {
        node.classList.remove('is-lit', 'is-winner', 'is-pointing');
        node.style.removeProperty('--win-rgb');
        const st = node.querySelector('[data-phone-status]');
        if (st) st.textContent = statusText;
      });
    }

    function spawnParticles({ x, y, count = 16, colors = RAINBOW, speedMin = 1.5, speedMax = 5.5, lifeMs = 720, size = 3.2 }) {
      const now = performance.now();
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = speedMin + Math.random() * (speedMax - speedMin);
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: colors[i % colors.length],
          size: size * (0.65 + Math.random() * 0.7),
          born: now,
          life: lifeMs * (0.7 + Math.random() * 0.45)
        });
      }
      if (particles.length > 140) particles.splice(0, particles.length - 140);
    }

    function addPulseRing(x, y, color, maxR = 110, duration = 560) {
      pulseRings.push({ x, y, color, maxR, start: performance.now(), duration });
    }

    function renderIdleCardsStage() {
      const deckInfo = DECKS[deckMode];
      const fixedExample = DECKS.fixed.presets[fixedPresetIdx];
      cardsStage.innerHTML = `
        <div style="width:100%;padding:1rem;border-radius:15px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);text-align:center;">
          <div style="font-family:var(--font-mono);font-size:0.68rem;color:#00F0FF;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:0.35rem;">
            ${deckInfo.badge}
          </div>
          <div style="font-family:var(--font-display);font-size:1.02rem;font-weight:800;color:#FFFFFF;margin-bottom:0.35rem;">
            ${deckInfo.name}
          </div>
          <p style="font-size:0.8rem;color:rgba(246,244,250,0.72);line-height:1.48;">
            ${deckMode === 'fixed'
              ? `Reto pactado para el ganador: «${fixedExample}»`
              : 'Pulsa <strong>¡Girar ruleta!</strong> para ver el cometa viajar por los teléfonos y desbloquear las 3 cartas 3D holográficas.'}
          </p>
        </div>
      `;
    }

    function attachCardTilt(selector, baseFlipY = 0) {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      cardsStage.querySelectorAll(selector).forEach(card => {
        const inner = card.querySelector('.party-card-inner');
        if (!inner) return;
        card.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'touch') return;
          const r = card.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
          const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
          inner.style.transform = `rotateY(${(baseFlipY + nx * 11).toFixed(1)}deg) rotateX(${(-ny * 9).toFixed(1)}deg) scale(1.03)`;
        });
        card.addEventListener('pointerleave', () => {
          inner.style.transform = '';
        });
      });
    }

    function renderCardChoiceFan(winnerSeat) {
      modeState = 'cards';
      setPhaseIndicator('cards');
      setTelemetry({
        tag: `ESCENA 4 · CARTAS 3D · #${currentWinnerIdx + 1} ${winnerSeat.player.name.toUpperCase()}`,
        speed: 'Flip 3D',
        title: `¡Elige el destino de ${winnerSeat.player.name}!`,
        desc: 'Toca cualquiera de las 3 cartas holográficas: girará en 3D al mismo instante en todas las pantallas de la mesa.'
      });

      cardsStage.innerHTML = `
        <div class="party-cards-fan">
          ${CATEGORIES.map(c => `
            <button type="button" class="party-card-3d" data-pick-card="${c.id}">
              <div class="party-card-inner">
                <div class="party-card-face theme-${c.theme}">
                  <span class="party-card-emoji">${c.emoji}</span>
                  <span class="party-card-title">${c.label}</span>
                  <span class="party-card-sub">${c.tagline}</span>
                </div>
              </div>
            </button>
          `).join('')}
        </div>
      `;

      attachCardTilt('.party-card-3d', 0);
      cardsStage.querySelectorAll('[data-pick-card]').forEach(btn => {
        btn.addEventListener('click', () => {
          revealChallengeCard(btn.getAttribute('data-pick-card'), winnerSeat);
        });
      });
    }

    function revealChallengeCard(catId, winnerSeat, isFixed = false) {
      modeState = 'cards';
      setPhaseIndicator('cards');
      SFX.cardFlip();

      let catMeta;
      let challengeText;
      if (isFixed) {
        catMeta = { id: 'fijo', label: 'RETO FIJO', emoji: '🎯', tagline: 'Reto pactado', theme: 'emerald' };
        challengeText = DECKS.fixed.presets[fixedPresetIdx % DECKS.fixed.presets.length];
        fixedPresetIdx = (fixedPresetIdx + 1) % DECKS.fixed.presets.length;
      } else {
        catMeta = CATEGORIES.find(c => c.id === catId) || CATEGORIES[1];
        const pool = (DECKS[deckMode]?.cards?.[catMeta.id]) || DECKS.friends.cards[catMeta.id];
        const idx = usedCardIdx[catMeta.id] % pool.length;
        usedCardIdx[catMeta.id] = idx + 1;
        challengeText = pool[idx];
      }

      phoneNodes.forEach((node, idx) => {
        const st = node.querySelector('[data-phone-status]');
        if (!st) return;
        if (idx === currentWinnerIdx) st.textContent = `${catMeta.emoji} ${catMeta.label}`;
        else st.textContent = `${catMeta.emoji} ${winnerSeat.player.name}`;
      });

      addPulseRing(winnerSeat.x, winnerSeat.y, winnerSeat.palette.primary, 120, 620);
      spawnParticles({ x: winnerSeat.x, y: winnerSeat.y, count: 20, colors: [winnerSeat.palette.primary, '#FFFFFF', '#00F0FF'], lifeMs: 750 });
      ensureLoop();

      setTelemetry({
        tag: 'CARTA REVELADA EN TODA LA MESA',
        speed: 'Sincronizado',
        title: `${catMeta.emoji} ${catMeta.label} para ${winnerSeat.player.name}`,
        desc: 'Todas las pantallas giran la carta al unísono. Puedes pedir otra carta o enviar evidencia al chat del grupo.'
      });

      cardsStage.innerHTML = `
        <div class="party-reveal-wrap" id="party-reveal-card">
          <div class="party-card-inner" id="party-reveal-inner">
            <div class="party-card-face theme-${catMeta.theme}">
              <span class="party-card-emoji">${catMeta.emoji}</span>
              <span class="party-card-title">${catMeta.label}</span>
              <span class="party-card-sub">${catMeta.tagline}</span>
            </div>
            <div class="party-card-face party-card-back theme-${catMeta.theme}">
              <span class="party-reveal-badge">${catMeta.emoji} ${catMeta.label} · ${winnerSeat.player.name}</span>
              <div class="party-reveal-text">${challengeText}</div>
              <span class="party-reveal-foot">${isFixed ? 'Reto fijo de la mesa · ruma' : `${DECKS[deckMode].name} · ruma`}</span>
            </div>
          </div>
        </div>
        <div class="party-reveal-actions">
          ${!isFixed ? `<button type="button" id="party-reroll-btn">🔀 Otra carta</button>` : ''}
          <button type="button" id="party-evidence-btn">📸 Evidencia al chat</button>
        </div>
      `;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const inner = document.getElementById('party-reveal-inner');
          inner?.classList.add('is-flipped');
        });
      });

      attachCardTilt('#party-reveal-card', 180);

      document.getElementById('party-reroll-btn')?.addEventListener('click', () => {
        revealChallengeCard(catMeta.id, winnerSeat, false);
      });

      document.getElementById('party-evidence-btn')?.addEventListener('click', (e) => {
        const btn = e.currentTarget;
        btn.textContent = '✅ ¡Enviado al chat del grupo!';
        spawnReaction('📸', winnerSeat.player.name, winnerSeat.palette.primary);
        setTimeout(() => {
          if (btn.isConnected) btn.textContent = '📸 Evidencia al chat';
        }, 2000);
      });
    }

    function spawnReaction(emoji, sender = 'Mesa', color = '#FF2A85') {
      SFX.reactPop();
      const pill = document.createElement('div');
      pill.className = 'party-float-pill';
      const leftPct = 14 + Math.random() * 68;
      pill.style.left = `${leftPct.toFixed(1)}%`;
      pill.style.setProperty('--rx-color', color);
      pill.innerHTML = `<span>${emoji}</span><small>${sender}</small>`;
      reactionsLayer?.appendChild(pill);
      setTimeout(() => pill.remove(), 2150);

      spawnParticles({
        x: (leftPct / 100) * arenaW,
        y: arenaH * 0.85,
        count: 14,
        colors: [color, '#FFFFFF', '#FFB800', '#00F0FF'],
        speedMin: 1.4,
        speedMax: 4.8,
        lifeMs: 680
      });
      ensureLoop();
    }

    /* ── Lanzadores: Ola Arcoíris y Ruleta ─────────────────────────────── */
    function cancelActiveRun() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (impactTimer) {
        clearTimeout(impactTimer);
        impactTimer = null;
      }
      activeRun = null;
      cometTrail = [];
      activePortal = null;
      lockVisual = null;
      supernova = null;
      pulseRings = [];
      particles = [];
      ctx.clearRect(0, 0, arenaW, arenaH);
      centerHub?.classList.remove('is-countdown');
      if (spinBtn) spinBtn.disabled = false;
      if (waveBtn) waveBtn.disabled = false;
    }

    function startCalibrationWave(silent = false) {
      cancelActiveRun();
      modeState = 'wave';
      setPhaseIndicator('calibration');
      resetPhoneStates('Calibrando');
      if (waveBtn) waveBtn.disabled = true;

      const now = performance.now();
      const hopMs = 310;
      const totalSteps = phoneCount + 1;
      const steps = [];
      for (let i = 0; i < totalSteps; i++) {
        steps.push({
          stepIndex: i,
          seatIndex: i % phoneCount,
          startMs: now + i * hopMs,
          endMs: now + (i + 1) * hopMs,
          durationMs: hopMs
        });
      }

      activeRun = {
        type: 'wave',
        silent,
        startMs: now,
        endMs: now + totalSteps * hopMs,
        steps
      };
      lastStepIdx = -1;

      setTelemetry({
        tag: 'ESCENA 1 · OLA ARCOÍRIS DE CALIBRACIÓN',
        speed: `${hopMs} ms`,
        title: 'Verificando el orden físico en la mesa',
        desc: 'La ola arcoíris cruza cada teléfono en orden (#1 → #2 → #3…) para comprobar que todos están bien alineados.'
      });

      if (centerBig) centerBig.textContent = '🌈';
      if (centerSub) centerSub.textContent = 'Ola arcoíris';
      ensureLoop();
    }

    function startSpinRoulette() {
      cancelActiveRun();
      modeState = 'spinning';
      setPhaseIndicator('spinning');
      resetPhoneStates('Listo');
      renderIdleCardsStage();

      if (spinBtn) spinBtn.disabled = true;
      if (waveBtn) waveBtn.disabled = true;

      let nextWinner = Math.floor(Math.random() * phoneCount);
      if (phoneCount > 1 && nextWinner === currentWinnerIdx) {
        nextWinner = (nextWinner + 1) % phoneCount;
      }
      currentWinnerIdx = nextWinner;

      const now = performance.now();
      const sched = buildSchedule(phoneCount, currentWinnerIdx, now, 900);
      activeRun = { type: 'spin', sched };
      lastCountdown = -1;
      lastStepIdx = -1;

      setTelemetry({
        tag: 'ESCENA 2 · SINCRONIZACIÓN RTDB',
        speed: '3 · 2 · 1',
        title: 'Todos los teléfonos arrancan al milisegundo',
        desc: 'Un reloj determinista garantiza que cada celular en la mesa ilumine exactamente el mismo instante.'
      });
      ensureLoop();
    }

    function triggerWinnerImpact() {
      const winnerSeat = seatCoords[currentWinnerIdx];
      if (!winnerSeat) return;
      modeState = 'impact';
      setPhaseIndicator('impact');
      cometTrail = [];
      activePortal = null;
      lockVisual = null;
      if (spinBtn) spinBtn.disabled = false;
      if (waveBtn) waveBtn.disabled = false;

      SFX.supernova();
      supernova = {
        x: winnerSeat.x,
        y: winnerSeat.y,
        start: performance.now(),
        duration: 1150,
        primary: winnerSeat.palette.primary,
        secondary: winnerSeat.palette.secondary
      };
      spawnParticles({
        x: winnerSeat.x,
        y: winnerSeat.y,
        count: 42,
        colors: [winnerSeat.palette.primary, winnerSeat.palette.secondary, '#FFB800', '#39FF14', '#FFFFFF'],
        speedMin: 2.2,
        speedMax: 7.4,
        lifeMs: 960,
        size: 3.8
      });

      if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        arenaEl.classList.remove('is-impact-shake');
        void arenaEl.offsetWidth;
        arenaEl.classList.add('is-impact-shake');
        setTimeout(() => arenaEl.classList.remove('is-impact-shake'), 440);
      }

      if (centerBig) centerBig.textContent = `#${currentWinnerIdx + 1}`;
      if (centerSub) centerSub.textContent = `🔥 ¡${winnerSeat.player.name}!`;

      phoneNodes.forEach((node, idx) => {
        node.classList.remove('is-lit');
        const st = node.querySelector('[data-phone-status]');
        if (idx === currentWinnerIdx) {
          node.classList.add('is-winner');
          if (st) st.textContent = '🔥 ¡QUEDASTE!';
        } else {
          node.classList.add('is-pointing');
          node.style.setProperty('--win-rgb', winnerSeat.palette.rgb);
          const dir = getTableDirection(idx, currentWinnerIdx, phoneCount);
          if (st) {
            if (dir === 'front') st.textContent = '▲▲ FRENTE';
            else if (dir === 'left') st.textContent = '◀◀ IZQ';
            else st.textContent = '▶▶ DER';
          }
        }
      });

      setTelemetry({
        tag: 'ESCENA 3 · IMPACTO SUPERNOVA',
        speed: 'Lock-On ✓',
        title: `🔥 ¡Quedó #${currentWinnerIdx + 1} ${winnerSeat.player.name}!`,
        desc: 'El teléfono ganador estalla en supernova y confeti, mientras los demás muestran flechas apuntando físicamente hacia él.'
      });

      impactTimer = setTimeout(() => {
        if (deckMode === 'fixed') {
          revealChallengeCard('fijo', winnerSeat, true);
        } else {
          renderCardChoiceFan(winnerSeat);
        }
      }, 880);
    }

    /* ── Render Loop Canvas 2D a 60fps (reloj único performance.now()) ─── */
    function computeCometPosition(seatIdx, nextSeatIdx, hopP, isFinal) {
      const curr = seatCoords[seatIdx];
      const next = seatCoords[nextSeatIdx];
      if (!curr || !next) return { x: arenaW * 0.5, y: arenaH * 0.5 };

      if (isFinal) {
        const t = clamp(hopP / 0.56, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        return {
          x: curr.topX + (curr.x - curr.topX) * eased,
          y: curr.topY + (curr.y - curr.topY) * eased
        };
      }

      if (hopP < 0.62) {
        const u = clamp(hopP / 0.62, 0, 1);
        const x = curr.topX + (curr.x - curr.topX) * Math.sin(u * Math.PI);
        const y = curr.topY + (curr.y - curr.topY) * Math.sin(u * Math.PI);
        return { x, y, inTransfer: false };
      }

      const u = clamp((hopP - 0.62) / 0.38, 0, 1);
      const cx = arenaW * 0.5;
      const cy = arenaH * 0.5;
      const omt = 1 - u;
      const midX = (curr.topX + next.topX) * 0.5 * 0.65 + cx * 0.35;
      const midY = (curr.topY + next.topY) * 0.5 * 0.65 + cy * 0.35;
      return {
        x: omt * omt * curr.topX + 2 * omt * u * midX + u * u * next.topX,
        y: omt * omt * curr.topY + 2 * omt * u * midY + u * u * next.topY,
        inTransfer: true,
        transferU: u
      };
    }

    function drawFrame() {
      // Liberar rafId al inicio para que un fotograma nunca bloquee la re-programación
      rafId = null;
      const now = performance.now();

      try {
        ctx.clearRect(0, 0, arenaW, arenaH);

        // 1. Lógica de ola arcoíris o ruleta
        if (activeRun?.type === 'wave') {
          if (now >= activeRun.endMs) {
            activeRun = null;
            cometTrail = [];
            activePortal = null;
            modeState = 'idle';
            resetPhoneStates('Listo ✓');
            if (waveBtn) waveBtn.disabled = false;
            if (centerBig) centerBig.textContent = `${phoneCount} 📱`;
            if (centerSub) centerSub.textContent = 'Calibrada ✓';
            setTelemetry({
              tag: 'CALIBRACIÓN COMPLETADA',
              speed: '60 fps',
              title: 'Mesa sincronizada y lista para girar',
              desc: 'Todos los celulares respondieron en orden. Pulsa ¡Girar ruleta! para vivir el cometa y las cartas 3D.'
            });
          } else {
            const step = activeRun.steps.find(s => now >= s.startMs && now < s.endMs) || activeRun.steps[0];
            const hopP = clamp((now - step.startMs) / Math.max(1, step.durationMs), 0, 1);
            const nextIdx = (step.seatIndex + 1) % phoneCount;
            const pos = computeCometPosition(step.seatIndex, nextIdx, hopP, false);
            const seat = seatCoords[step.seatIndex];

            if (step.stepIndex !== lastStepIdx) {
              lastStepIdx = step.stepIndex;
              phoneNodes.forEach((n, i) => {
                n.classList.toggle('is-lit', i === step.seatIndex);
                const st = n.querySelector('[data-phone-status]');
                if (st) st.textContent = i === step.seatIndex ? '🌈 ¡OLA!' : 'En orden';
              });
              if (centerSub && seat) centerSub.textContent = `Ola #${step.seatIndex + 1} ${seat.player.name}`;
              if (seat) {
                addPulseRing(seat.x, seat.y, seat.palette.primary, 84, 480);
                if (!activeRun.silent) SFX.waveChime(step.seatIndex);
              }
            }

            cometTrail.push({ x: pos.x, y: pos.y, color: RAINBOW[step.stepIndex % RAINBOW.length] });
            if (cometTrail.length > 22) cometTrail.shift();
            if (pos.inTransfer && seat) {
              activePortal = { x: seat.topX, y: seat.topY, color: seat.palette.primary, alpha: Math.sin(pos.transferU * Math.PI) };
            } else {
              activePortal = null;
            }
          }
        } else if (activeRun?.type === 'spin') {
          const ev = evaluateSchedule(activeRun.sched, now);
          if (ev.phase === 'countdown') {
            if (ev.countdownNum !== lastCountdown) {
              lastCountdown = ev.countdownNum;
              centerHub?.classList.add('is-countdown');
              if (centerBig) centerBig.textContent = String(ev.countdownNum);
              if (centerSub) centerSub.textContent = 'Listos…';
              const pal = SEAT_PALETTE[ev.countdownNum % SEAT_PALETTE.length];
              addPulseRing(arenaW * 0.5, arenaH * 0.5, pal.primary, 145, 480);
              SFX.countdown(ev.countdownNum);
              phoneNodes.forEach(n => {
                const st = n.querySelector('[data-phone-status]');
                if (st) st.textContent = `⏳ ${ev.countdownNum}…`;
              });
            }
          } else if (ev.phase === 'spinning') {
            centerHub?.classList.remove('is-countdown');
            const seat = seatCoords[ev.seatIndex];
            const nextIdx = (ev.seatIndex + 1) % phoneCount;
            const pos = computeCometPosition(ev.seatIndex, nextIdx, ev.hopProgress, ev.isFinalStep);

            if (ev.stepIndex !== lastStepIdx) {
              lastStepIdx = ev.stepIndex;
              SFX.tick(ev.seatIndex, ev.isDramaZone);
              phoneNodes.forEach((n, i) => {
                const isHit = i === ev.seatIndex;
                const isNext = !ev.isFinalStep && i === nextIdx;
                n.classList.toggle('is-lit', isHit);
                const st = n.querySelector('[data-phone-status]');
                if (st) {
                  if (isHit) st.textContent = ev.isDramaZone ? '🔥 ¡FRENA!' : '⚡ ¡AQUÍ!';
                  else if (isNext) st.textContent = '✨ VIENE';
                  else st.textContent = 'En espera';
                }
              });
              if (seat) {
                if (centerBig) centerBig.textContent = `#${ev.seatIndex + 1}`;
                if (centerSub) centerSub.textContent = ev.isDramaZone ? `🔥 ${seat.player.name}` : `Luz en ${seat.player.name}`;
                if (ev.isDramaZone) addPulseRing(seat.x, seat.y, seat.palette.primary, 92, 460);
                setTelemetry({
                  tag: ev.isDramaZone ? 'FRENADO DRAMÁTICO (ÚLTIMOS 7 SALTOS)' : 'COMETA SALTANDO BORDE A BORDE',
                  speed: `${ev.durationMs} ms`,
                  title: ev.isDramaZone ? `🔥 Desacelerando en #${ev.seatIndex + 1} ${seat.player.name}` : `⚡ Cruzando por #${ev.seatIndex + 1} ${seat.player.name}`,
                  desc: ev.isDramaZone
                    ? 'Cada salto dura más milisegundos para generar suspenso real hasta clavarse en el elegido.'
                    : 'Los portales de luz en los bordes crean continuidad física al pasar de una pantalla a otra.'
                });
              }
            }

            if (ev.isLocking && seat) {
              if (!lockVisual) {
                SFX.lockOn();
                addPulseRing(seat.x, seat.y, '#FFFFFF', 100, 420);
              }
              lockVisual = { x: seat.x, y: seat.y, color: seat.palette.primary, progress: ev.lockProgress };
              const st = phoneNodes[ev.seatIndex]?.querySelector('[data-phone-status]');
              if (st) st.textContent = '🎯 ¡DETENIDO!';
            } else {
              lockVisual = null;
            }

            if (seat) {
              cometTrail.push({ x: pos.x, y: pos.y, color: seat.palette.primary });
              if (cometTrail.length > (ev.isDramaZone ? 24 : 18)) cometTrail.shift();
              if (Math.random() < (ev.isDramaZone ? 0.55 : 0.32)) {
                spawnParticles({ x: pos.x, y: pos.y, count: 1, colors: [seat.palette.primary, '#FFFFFF', seat.palette.secondary], speedMin: 0.7, speedMax: 2.6, lifeMs: 360, size: 2.4 });
              }
              if (pos.inTransfer) {
                activePortal = { x: seat.topX, y: seat.topY, color: seat.palette.primary, alpha: Math.sin(pos.transferU * Math.PI) };
              } else {
                activePortal = null;
              }
            }
          } else if (ev.phase === 'landed') {
            activeRun = null;
            triggerWinnerImpact();
          }
        }

        // 2. Estela prismática del cometa (3 capas luminosas)
        if (cometTrail.length >= 2) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          const head = cometTrail[cometTrail.length - 1];

          const layers = [
            { width: 22, alpha: 0.28, color: head.color },
            { width: 11, alpha: 0.78, color: head.color },
            { width: 4.5, alpha: 0.96, color: '#FFFFFF' }
          ];
          layers.forEach(layer => {
            ctx.beginPath();
            for (let i = 0; i < cometTrail.length; i++) {
              const pt = cometTrail[i];
              if (i === 0) ctx.moveTo(pt.x, pt.y);
              else ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = layer.color;
            ctx.lineWidth = layer.width;
            ctx.globalAlpha = layer.alpha;
            ctx.stroke();
          });

          const g = ctx.createRadialGradient(head.x, head.y, 1, head.x, head.y, 38);
          g.addColorStop(0, 'rgba(255,255,255,0.98)');
          g.addColorStop(0.35, head.color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.globalAlpha = 0.95;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 38, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 3. Portal luminoso en borde de transferencia
        if (activePortal && activePortal.alpha > 0.05) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const pg = ctx.createRadialGradient(activePortal.x, activePortal.y, 2, activePortal.x, activePortal.y, 44);
          pg.addColorStop(0, '#FFFFFF');
          pg.addColorStop(0.35, activePortal.color);
          pg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = clamp(activePortal.alpha * 0.92, 0, 1);
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(activePortal.x, activePortal.y, 44, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 4. Anillo convergente de fijación (Lock-On)
        if (lockVisual) {
          const lp = clamp(lockVisual.progress, 0, 1);
          const eased = 1 - Math.pow(1 - lp, 2.4);
          const r = Math.max(4, 72 - eased * 36);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.beginPath();
          ctx.arc(lockVisual.x, lockVisual.y, r, 0, Math.PI * 2);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5 + lp * 2.5;
          ctx.globalAlpha = clamp(0.7 + lp * 0.3, 0, 1);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(lockVisual.x, lockVisual.y, Math.max(4, r + 9 * (1 - eased)), 0, Math.PI * 2);
          ctx.strokeStyle = lockVisual.color;
          ctx.lineWidth = 3.5;
          ctx.globalAlpha = 0.8;
          ctx.stroke();
          ctx.restore();
        }

        // 5. Explosión Supernova
        if (supernova) {
          const p = (now - supernova.start) / Math.max(1, supernova.duration);
          if (p >= 1) {
            supernova = null;
          } else {
            const pc = clamp(p, 0, 1);
            const fade = 1 - pc;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 6; i++) {
              const a0 = pc * 1.15 + (i * Math.PI * 2) / 6;
              ctx.globalAlpha = fade * 0.25;
              ctx.fillStyle = SEAT_PALETTE[i % SEAT_PALETTE.length].primary;
              ctx.beginPath();
              ctx.moveTo(supernova.x, supernova.y);
              ctx.arc(supernova.x, supernova.y, Math.max(4, 175 * (0.5 + pc * 0.7)), a0, a0 + 0.22);
              ctx.closePath();
              ctx.fill();
            }
            [0, 0.14, 0.28].forEach((off, idx) => {
              const rp = clamp((pc - off) / 0.72, 0, 1);
              if (rp <= 0 || rp >= 1) return;
              ctx.beginPath();
              ctx.arc(supernova.x, supernova.y, Math.max(4, 16 + rp * 155), 0, Math.PI * 2);
              ctx.strokeStyle = idx === 0 ? '#FFFFFF' : (idx === 1 ? supernova.primary : supernova.secondary);
              ctx.lineWidth = Math.max(1.5, (1 - rp) * 6.5);
              ctx.globalAlpha = (1 - rp) * 0.88;
              ctx.stroke();
            });
            ctx.restore();
          }
        }

        // 6. Anillos de pulso
        if (pulseRings.length > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          pulseRings = pulseRings.filter(r => {
            const p = (now - r.start) / Math.max(1, r.duration);
            if (p >= 1) return false;
            const pc = clamp(p, 0, 1);
            const eased = 1 - Math.pow(1 - pc, 2.2);
            const rad = Math.max(2, 12 + eased * r.maxR);
            ctx.beginPath();
            ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
            ctx.strokeStyle = r.color;
            ctx.lineWidth = Math.max(1.2, (1 - pc) * 5);
            ctx.globalAlpha = (1 - pc) * 0.78;
            ctx.stroke();
            return true;
          });
          ctx.restore();
        }

        // 7. Partículas neón
        if (particles.length > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          particles = particles.filter(pt => {
            const age = Math.max(0, now - pt.born);
            if (age >= pt.life) return false;
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.vx *= 0.955;
            pt.vy *= 0.955;
            const alpha = clamp(1 - age / pt.life, 0, 1);
            const rad = Math.max(0.6, pt.size * (0.45 + 0.65 * alpha));
            ctx.globalAlpha = alpha;
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
            ctx.fill();
            return true;
          });
          ctx.restore();
        }
      } catch (err) {
        console.error('[ruma party-demo]', err);
      }

      const needsMore = Boolean(activeRun || supernova || pulseRings.length || particles.length || cometTrail.length);
      if (needsMore && !rafId) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    function ensureLoop() {
      if (!rafId) rafId = requestAnimationFrame(drawFrame);
    }

    /* ── Eventos de Control del Simulador ──────────────────────────────── */
    countBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const nextCount = Number(btn.getAttribute('data-party-count')) || 4;
        if (nextCount === phoneCount) return;
        cancelActiveRun();
        modeState = 'idle';
        phoneCount = nextCount;
        if (phoneCount === 2 && deckMode === 'friends') {
          deckMode = 'couple';
        } else if (phoneCount > 2 && deckMode === 'couple') {
          deckMode = 'friends';
        }
        syncControlPills();
        buildPhones();
        renderIdleCardsStage();
        setPhaseIndicator('calibration');
        if (centerBig) centerBig.textContent = `${phoneCount} 📱`;
        if (centerSub) centerSub.textContent = phoneCount === 2 ? 'Frente a frente' : 'En círculo';
        setTelemetry({
          tag: phoneCount === 2 ? 'MODO PAREJA · FRENTE A FRENTE' : `MESA DE ${phoneCount} TELÉFONOS`,
          speed: '60 fps',
          title: phoneCount === 2 ? '2 teléfonos frente a frente por el borde superior' : `${phoneCount} teléfonos apuntando al centro`,
          desc: phoneCount === 2
            ? 'La luz salta directamente entre ambos bordes superiores con mazos exclusivos de pareja.'
            : 'Cada teléfono detecta a sus vecinos físicos (◀ Izquierda y Derecha ▶) automáticamente.'
        });
      });
    });

    deckBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const nextDeck = btn.getAttribute('data-party-deck') || 'friends';
        cancelActiveRun();
        modeState = 'idle';
        deckMode = nextDeck;
        if (deckMode === 'couple' && phoneCount !== 2) {
          phoneCount = 2;
          buildPhones();
        } else if (deckMode === 'friends' && phoneCount === 2) {
          phoneCount = 4;
          buildPhones();
        }
        syncControlPills();
        resetPhoneStates('Listo ✓');
        renderIdleCardsStage();
        if (centerBig) centerBig.textContent = `${phoneCount} 📱`;
        if (centerSub) centerSub.textContent = DECKS[deckMode].name.split(' ')[0];
      });
    });

    function syncControlPills() {
      countBtns.forEach(b => b.classList.toggle('active', Number(b.getAttribute('data-party-count')) === phoneCount));
      deckBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-party-deck') === deckMode));
    }

    spinBtn?.addEventListener('click', startSpinRoulette);
    waveBtn?.addEventListener('click', () => startCalibrationWave(false));

    soundBtn?.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundBtn.textContent = soundEnabled ? '🔊 Sonido' : '🔇 Silencio';
      soundBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
      if (soundEnabled) SFX.reactPop();
    });

    reactBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const emoji = btn.getAttribute('data-party-react') || '🔥';
        const pal = SEAT_PALETTE[Math.floor(Math.random() * SEAT_PALETTE.length)];
        const players = PLAYERS_BY_COUNT[phoneCount];
        const sender = players[Math.floor(Math.random() * players.length)].name;
        spawnReaction(emoji, sender, pal.primary);
      });
    });

    /* ── Inicialización y Preview Silenciosa al Entrar en Pantalla ─────── */
    buildPhones();
    resizeCanvas();
    renderIdleCardsStage();
    setPhaseIndicator('calibration');

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 90);
    }, { passive: true });

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !hasAutoPreviewed && modeState === 'idle') {
            hasAutoPreviewed = true;
            setTimeout(() => {
              if (modeState === 'idle') startCalibrationWave(true);
            }, 320);
            io.disconnect();
          }
        });
      }, { threshold: 0.35 });
      io.observe(studio);
    }
  }

  document.addEventListener('DOMContentLoaded', initPartySimulator);
})();
