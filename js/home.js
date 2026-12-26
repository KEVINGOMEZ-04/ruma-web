/* ruma — portada inmersiva: fondo de olas, ajolote, telefono 3D, notas y carrusel. Sin dependencias. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

  /* ---------- Fondo: las olas del icono. Toma los colores de la paleta activa ---------- */
  const FRAG = `
precision highp float;
uniform vec2 uRes, uPointer; uniform float uTime, uShift, uEnergy, uLight; uniform vec3 uBase, uA, uB;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  vec2 p = (uv - .5) * vec2(asp, 1.);
  vec2 q = vec2(.86 * p.x + .51 * p.y, -.51 * p.x + .86 * p.y) + uPointer * .035;
  vec3 col = uBase;
  float glowA = exp(-3. * length(p - vec2(-asp*.52, .5))), glowB = exp(-2.7 * length(p - vec2(asp*.5, -.5)));
  col = mix(col, uA, glowA * mix(.34, .20, uLight)); col = mix(col, uB, glowB * mix(.20, .16, uLight));
  for (int i = 0; i < 4; i++) {
    float f = float(i), side = mod(f, 2.) < .5 ? 1. : -1., n = floor(f * .5);
    float x = q.x * (1. + n * .18) + uShift * (.35 + n * .12);
    float wave = sin(x * 1.9 + uTime * (.11 + n * .03) + f * 1.7) * .13 + sin(x * 3.7 - uTime * .08 + f * 2.3) * .045;
    float d = (q.y - side * (.41 - uEnergy * .2 + n * .09) - wave) * side;
    float edge = exp(-abs(d) * 150.) * .7 + exp(-abs(d) * 34.) * .16;
    float body = smoothstep(-.004, .014, d) * exp(-d * 5.);
    float vary = (.5 + .5 * sin(x * 1.3 + f * 2. + uTime * .15)) * (.75 + uEnergy * .6);
    vec3 tint = mix(uA, uB, .38 + .38 * sin(x * .9 + f));
    col = mix(col, tint, body * vary * mix(.55, .22, uLight));
    col = mix(col, mix(tint, vec3(1.), .45), clamp(edge * vary * mix(.75, .55, uLight), 0., 1.));
  }
  col += (hash(gl_FragCoord.xy + uTime) - .5) / 160.;
  gl_FragColor = vec4(col, 1.);
}`;
  const canvas = document.createElement('canvas');
  canvas.className = 'silk';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  const color = { base: [0.06, 0.08, 0.13], a: [0.31, 0.27, 0.9], b: [0.22, 0.74, 0.97], light: 0 };
  const goal = { base: color.base.slice(), a: color.a.slice(), b: color.b.slice(), light: 0 };
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const toRgb = (css) => { probe.clearRect(0, 0, 1, 1); probe.fillStyle = css; probe.fillRect(0, 0, 1, 1); return Array.from(probe.getImageData(0, 0, 1, 1).data.slice(0, 3), (n) => n / 255); };
  const readPalette = () => {
    const cs = getComputedStyle(root);
    goal.light = root.dataset.theme === 'light' ? 1 : 0;
    const base = toRgb(cs.getPropertyValue('--bg-main').trim());
    goal.base = goal.light ? base : base.map((n) => n * 0.62);
    goal.a = toRgb(cs.getPropertyValue('--primary-solid').trim());
    goal.b = toRgb(cs.getPropertyValue('--accent').trim());
  };
  let draw = null;
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const u = Object.fromEntries(['uRes', 'uPointer', 'uTime', 'uShift', 'uEnergy', 'uLight', 'uBase', 'uA', 'uB'].map((n) => [n, gl.getUniformLocation(pr, n)]));
      draw = (time, px, py, shift, energy) => {
        gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform2f(u.uPointer, px, py);
        gl.uniform1f(u.uTime, time); gl.uniform1f(u.uShift, shift); gl.uniform1f(u.uEnergy, energy); gl.uniform1f(u.uLight, color.light);
        gl.uniform3fv(u.uBase, color.base); gl.uniform3fv(u.uA, color.a); gl.uniform3fv(u.uB, color.b);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      document.body.prepend(canvas);
      root.classList.add('has-silk');
    }
  }
  readPalette();
  ['base', 'a', 'b'].forEach((k) => { color[k] = goal[k].slice(); }); color.light = goal.light;
  let W = 0, H = 0;
  const still = () => { if (calm && draw) draw(20, 0, 0, 0, 0); };
  const resize = () => {
    const w = root.clientWidth, h = canvas.clientHeight || window.innerHeight;
    if (w === W && h === H) return; // la barra de Safari no cuenta como cambio de tamano
    W = w; H = h;
    const k = Math.min(devicePixelRatio || 1, 1.5) * 0.7;
    canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    still();
  };
  resize();
  window.addEventListener('resize', resize);
  new MutationObserver(() => {
    readPalette();
    if (calm) { ['base', 'a', 'b'].forEach((k) => { color[k] = goal[k].slice(); }); color.light = goal.light; still(); }
  }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });

  /* ---------- Notas de la version: una a la vez ---------- */
  const notes = $('.notes');
  if (notes) {
    const tabs = $$('.note-tab', notes);
    const panels = $$('.feature-lab-card', notes);
    const pick = (n, focus) => {
      tabs.forEach((t, i) => { t.setAttribute('aria-selected', String(i === n)); t.tabIndex = i === n ? 0 : -1; });
      panels.forEach((p, i) => { p.hidden = i !== n; });
      if (focus) tabs[n].focus();
      const list = tabs[n].parentElement;
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: tabs[n].offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' });
    };
    panels.forEach((p, i) => { p.id = p.id || `nota-${i + 1}`; p.setAttribute('role', 'tabpanel'); p.classList.add('revealed'); tabs[i].setAttribute('aria-controls', p.id); });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
      });
    });
    pick(0);
  }

  /* ---------- Carrusel de pantallas ---------- */
  const reel = $('.reel');
  if (reel) {
    const cards = Array.from(reel.children);
    const shape = () => {
      const mid = reel.scrollLeft + reel.clientWidth / 2;
      cards.forEach((c) => {
        const d = clamp((c.offsetLeft + c.offsetWidth / 2 - mid) / (c.offsetWidth * 1.15), -3, 3);
        c.style.setProperty('--d', calm ? 0 : d.toFixed(3));
        c.style.setProperty('--a', Math.min(1, Math.abs(d)).toFixed(3));
        c.classList.toggle('is-mid', Math.abs(d) < 0.5);
      });
    };
    const go = (n) => {
      const now = cards.findIndex((c) => c.classList.contains('is-mid'));
      const c = cards[clamp(now + n, 0, cards.length - 1)];
      reel.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - reel.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' });
    };
    $('[data-reel="-1"]').addEventListener('click', () => go(-1));
    $('[data-reel="1"]').addEventListener('click', () => go(1));
    reel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(e.key === 'ArrowLeft' ? -1 : 1); }
    });
    reel.addEventListener('scroll', () => requestAnimationFrame(shape), { passive: true });
    window.addEventListener('resize', shape);
    reel.scrollLeft = cards[1].offsetLeft + cards[1].offsetWidth / 2 - reel.clientWidth / 2;
    shape();
  }

  if (calm) return;

  /* ---------- Estrella guia ---------- */
  const slots = $$('main .section h2').map((h) => { const s = document.createElement('span'); s.className = 'star-stop'; s.setAttribute('aria-hidden', 'true'); h.append(s); return s; });
  const beatSlots = $$('.beat .star-slot');
  const star = document.createElement('div');
  star.className = 'guide-star';
  star.setAttribute('aria-hidden', 'true');
  star.innerHTML = '<svg viewBox="1180 37 300 300"><path d="M1330 37C1338 130 1387 180 1480 187C1387 195 1338 244 1330 337C1322 244 1273 195 1180 187C1273 180 1322 130 1330 37Z"/></svg>';
  document.body.append(star);

  /* ---------- Recorrido ---------- */
  const journey = $('.journey');
  const hero = $('.beat-hero');
  const beats = $$('.beat-step');
  const phone = $('.device');
  const axo = $('.axo');
  const shots = $$('.device-screen img');
  const BEAT0 = 1.45, STEP = 0.95;
  const show = (el, o, y) => {
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o < 0.02 ? 'hidden' : 'visible';
    el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
  };
  // En la portada, el telefono baja lo justo para que el ajolote quepa bajo el encabezado
  let drop = 0;
  const measure = () => {
    const w = phone.offsetWidth;
    drop = Math.max(0, 78 + w * 0.815 + (W < 820 ? 0 : H * 0.03) - phone.offsetTop);
  };
  measure();
  window.addEventListener('resize', measure);
  let px = 0, py = 0, ax = 0, ay = 0, sx = null, sy = 0, vx = 0, vy = 0, time = 0, last = performance.now(), lastY = scrollY, speed = 0, on = true, t = null, shotNow = 0;
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => { ax = (e.clientX / W) * 2 - 1; ay = 1 - (e.clientY / H) * 2; }, { passive: true });
  }

  const frame = (now) => {
    if (!on) return;
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now; time += dt;
    px = damp(px, ax, 4, dt); py = damp(py, ay, 4, dt);
    speed = damp(speed, clamp(Math.abs(scrollY - lastY) / H / Math.max(dt, 0.008) / 3), 4, dt); lastY = scrollY;
    ['base', 'a', 'b'].forEach((k) => { color[k] = color[k].map((n, i) => damp(n, goal[k][i], 5, dt)); });
    color.light = damp(color.light, goal.light, 5, dt);

    const jr = journey.getBoundingClientRect();
    const live = jr.bottom > -H * 0.2;
    const goalT = Math.max(0, -jr.top / H);
    t = t === null ? goalT : damp(t, goalT, 9, dt);
    const b = (t - BEAT0) / STEP, lastB = beats.length - 1;
    const mobile = W < 820 && H > 520;
    if (draw) draw(time + 20, px, py, (scrollY / H) * 0.42, clamp(speed * 0.7 + Math.sin(clamp(t / BEAT0) * Math.PI) * 0.8));

    if (live) {
      show(hero, 1 - ramp(t, 0.15, 0.6), -t * H * 0.2);
      beats.forEach((el, n) => {
        const d = b - n;
        const hold = n === lastB && d > 0;
        show(el, hold ? 1 : 1 - ramp(Math.abs(d), 0.27, 0.5), hold ? 0 : -clamp(d, -1, 1) * 90);
      });
      const go = ramp(t, 0.35, BEAT0);
      const base = Math.floor(clamp(b, 0, lastB));
      const mix = ramp(clamp(b, 0, lastB) - base, 0.22, 0.78);
      const sideOf = (n) => (n % 2 ? 1 : -1);
      const path = lerp(sideOf(base), sideOf(Math.min(base + 1, lastB)), mix);
      const side = lerp(1, path, go);
      const turn = Math.sin(mix * Math.PI) * go + Math.sin(go * Math.PI);
      const x = mobile ? side * W * 0.03 * go : side * Math.min(W * 0.21, 330);
      const y = (1 - go) * drop + Math.sin(time * 0.8) * 6;
      const ry = -side * lerp(14, mobile ? 15 : 25, go) + px * 7;
      const rx = 4 - py * 5 + turn * 7;
      phone.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${(-turn * 190).toFixed(0)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${(side * lerp(0, 2.5, go)).toFixed(2)}deg)`;
      phone.style.setProperty('--glare', `${(50 + ry * 2.4).toFixed(1)}%`);
      // El ajolote mira al cursor y se esconde detras del telefono al bajar
      const hide = ramp(t, 0.08, 0.5);
      axo.style.transform = `translate3d(${(px * 10).toFixed(1)}px,${(hide * 82 + Math.sin(time * 1.3) * 0.8).toFixed(2)}%,${hide > 0.02 ? -40 : 26}px) rotate(${(px * 4 + Math.sin(time * 0.9) * 1.2).toFixed(2)}deg)`;
      axo.style.visibility = hide > 0.97 ? 'hidden' : '';
      const want = t < 1 ? 0 : clamp(Math.round(b), 0, lastB) + 1;
      if (want !== shotNow) {
        shots.forEach((im, n) => { im.classList.toggle('is-under', n === shotNow); im.classList.toggle('is-on', n === want); });
        shotNow = want;
      }
    }

    let target = null, gap = Infinity;
    if (live && jr.bottom > H * 0.75) target = t < 0.75 ? beatSlots[0] : beatSlots[clamp(Math.round(b), 0, lastB) + 1];
    else slots.forEach((s) => { const g = Math.abs(s.getBoundingClientRect().top - H * 0.4); if (g < gap) { gap = g; target = s; } });
    const r = target.getBoundingClientRect();
    const tx = clamp(r.left + r.width / 2, 14, W - 14), ty = clamp(r.top + r.height / 2, -40, H + 40);
    if (sx === null) { sx = tx; sy = ty; }
    const nx = damp(sx, tx, 9, dt), ny = damp(sy, ty, 9, dt);
    vx = damp(vx, nx - sx, 14, dt); vy = damp(vy, ny - sy, 14, dt); sx = nx; sy = ny;
    const pull = clamp(Math.hypot(vx, vy) / 26), ang = Math.atan2(vy, vx);
    star.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) rotate(${ang.toFixed(3)}rad) scale(${(1 + pull * 1.5).toFixed(3)},${(1 - pull * 0.45).toFixed(3)}) rotate(${(-ang).toFixed(3)}rad)`;
  };
  requestAnimationFrame(frame);
  // La entrada arranca una sola vez, con el telefono ya en su sitio y sus imagenes listas
  const first = [shots[0], $('.axo img')].map((im) => im.decode().catch(() => {}));
  Promise.race([Promise.all(first), new Promise((r) => setTimeout(r, 1800))]).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('staged')));
    const rest = () => shots.forEach((im) => { if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; im.decode?.().catch(() => {}); } });
    setTimeout(rest, 600);
  });
  document.addEventListener('visibilitychange', () => {
    const was = on; on = !document.hidden;
    if (on && !was) { last = performance.now(); requestAnimationFrame(frame); }
  });
})();
