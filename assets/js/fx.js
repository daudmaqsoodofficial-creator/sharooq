/* Interaction layer: page-wide particles, landing letters, card glare and corner sparks.
   Loaded by core.js on every page. */
const gsap = window.gsap;
const touch = matchMedia('(hover: none)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1 · page particles: small planets that blast apart on click and wobble home like gel ---------- */
function dots(){
  if (reduced) return;
  const c = document.createElement('canvas'); c.id = 'dots'; document.body.prepend(c);
  const g = c.getContext('2d');
  let W = 0, H = 0, dpr = 1, P = [];
  const N = () => Math.round(Math.min(4200, (innerWidth * innerHeight) / (touch ? 900 : 380)));
  const palette = [[34, 33, 31], [34, 33, 31], [58, 55, 50], [247, 147, 30], [30, 30, 176]];   // ink ants, a few orange and brand blue
  const build = () => {
    dpr = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    P = Array.from({ length: N() }, () => {
      const col = palette[Math.floor(Math.random() * palette.length)];
      return { hx: Math.random() * W, hy: Math.random() * H, x: 0, y: 0, vx: 0, vy: 0, r: .45 + Math.random() * 1.15,
        orb: 4 + Math.random() * 18, sp: (.2 + Math.random() * .6) * (Math.random() < .5 ? -1 : 1), ph: Math.random() * 6.28,
        depth: .2 + Math.random() * .8, a: .14 + Math.random() * .34, col };
    });
    P.forEach(p => { p.x = p.hx; p.y = p.hy; });
  };
  build(); addEventListener('resize', build);
  let mx = -999, my = -999;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  addEventListener('pointerdown', e => {
    if (e.target.closest('a,button,input,select,textarea,.fx-card,[data-letters]')) return;
    P.forEach(p => {
      const dx = p.x - e.clientX, dy = p.y - e.clientY, d = Math.hypot(dx, dy) + 30;
      const f = 1400 / d;
      p.vx += dx / d * f * (.6 + p.depth * .8); p.vy += dy / d * f * (.6 + p.depth * .8);
    });
  });
  gsap.ticker.add(t => {
    g.clearRect(0, 0, W, H);
    const sy = scrollY;
    for (const p of P){
      // home drifts on a small orbit and parallaxes with scroll, wrapping vertically
      let hy = (p.hy - sy * p.depth * .25) % H; if (hy < 0) hy += H;
      const tx = p.hx + Math.cos(t * p.sp + p.ph) * p.orb, ty = hy + Math.sin(t * p.sp + p.ph) * p.orb;
      if (Math.abs(ty - p.y) > H * .6) p.y = ty;            // wrapped: jump, no streak
      p.vx += (tx - p.x) * .018; p.vy += (ty - p.y) * .018;   // soft spring
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 14000){ const f = (1 - d2 / 14000) * .9; p.vx += dx * f * .02; p.vy += dy * f * .02; }
      p.vx *= .93; p.vy *= .93;                               // underdamped: a jelly wobble on return
      p.x += p.vx; p.y += p.vy;
      const sp = Math.min(1, Math.hypot(p.vx, p.vy) / 12);
      g.fillStyle = `rgba(${p.col[0]},${p.col[1]},${p.col[2]},${Math.min(1, p.a + sp * .5)})`;
      g.beginPath(); g.arc(p.x, p.y, p.r * (1 + sp * .8), 0, 6.283); g.fill();
    }
  });
}

/* ---------- 2 · landing letters: headings drop in letter by letter and settle; click to scatter ---------- */
export function letters(el){
  // split text nodes into word and letter spans, keeping inner tags such as the italic voice spans
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3){
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          [...part].forEach(ch => { const s = document.createElement('span'); s.className = 'c'; s.textContent = ch; w.appendChild(s); });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('c')) walk(n);
    });
  };
  walk(el); el.dataset.letters = '1';
  const cs = el.querySelectorAll('.c');
  if (reduced) return cs;
  const rnd = (a, b) => a + Math.random() * (b - a);
  gsap.set(cs, { y: () => rnd(-220, -90), x: () => rnd(-30, 30), rotation: () => rnd(-70, 70), opacity: 0 });
  // headings inside a pinned scene stay put while the scene scrolls, so they follow the whole scene
  const pin = el.closest('.dive-pin, .reel-pin, .haul-pin, .fleet-pin, .how-pin');
  const st = pin ? { trigger: pin.parentElement, start: 'top 80%', end: 'bottom top', toggleActions: 'play reverse play reverse' }
                 : { trigger: el, start: 'top 88%', end: 'bottom 8%', toggleActions: 'play reverse play reverse' };
  gsap.to(cs, { y: 0, x: 0, rotation: 0, opacity: 1, duration: 1.15, ease: 'bounce.out', stagger: { each: .018, from: 'random' }, scrollTrigger: st });
  el.addEventListener('click', () => {
    gsap.timeline()
      .to(cs, { x: () => rnd(-140, 140), y: () => rnd(-120, 90), rotation: () => rnd(-120, 120), duration: .32, ease: 'power3.out', stagger: .004 })
      .to(cs, { x: 0, y: 0, rotation: 0, duration: 1.3, ease: 'elastic.out(1,.35)', stagger: { each: .01, from: 'center' } });
  });
  return cs;
}

/* ---------- 3 · cards: border glare that follows the pointer, amber glow, sparks from all four corners on click ---------- */
const FX = '.card3d, .clip .vbox, .item, .close-grid a, .how-media, .svc-media, .people div, .office';
function cards(){
  const sc = document.createElement('canvas'); sc.id = 'sparks'; document.body.appendChild(sc);
  const g = sc.getContext('2d'); let dpr = 1;
  const size = () => { dpr = Math.min(devicePixelRatio, 2); sc.width = innerWidth * dpr; sc.height = innerHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const sparks = [], rings = [];
  document.addEventListener('pointerover', e => {
    const el = e.target.closest(FX); if (!el || el.classList.contains('fx-card')) return;
    el.classList.add('fx-card'); if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  });
  document.addEventListener('pointermove', e => {
    const el = e.target.closest('.fx-card'); if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%'); el.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%');
  });
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest(FX); if (!el || reduced) return;
    const r = el.getBoundingClientRect();
    const corners = [[r.left, r.top, -1, -1], [r.right, r.top, 1, -1], [r.left, r.bottom, -1, 1], [r.right, r.bottom, 1, 1]];
    corners.forEach(([x, y, sx, sy]) => {
      for (let i = 0; i < 18; i++){
        const a = Math.atan2(sy, sx) + (Math.random() - .5) * 1.6, v = 2 + Math.random() * 6;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: .012 + Math.random() * .02, hue: Math.random() < .7 ? 38 : 50 });
      }
    });
    rings.push({ x: e.clientX, y: e.clientY, r: 4, a: .9 });
    gsap.fromTo(el, { scale: .985 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' });
  });
  gsap.ticker.add(() => {
    g.clearRect(0, 0, innerWidth, innerHeight);
    g.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--){
      const s = sparks[i]; const px = s.x, py = s.y;
      s.vy += .06; s.vx *= .985; s.vy *= .985; s.x += s.vx; s.y += s.vy; s.life -= s.decay;
      if (s.life <= 0){ sparks.splice(i, 1); continue; }
      g.strokeStyle = `hsla(${s.hue},100%,${60 + s.life * 25}%,${s.life})`; g.lineWidth = 1.6 * s.life + .4;
      g.beginPath(); g.moveTo(px, py); g.lineTo(s.x, s.y); g.stroke();
    }
    for (let i = rings.length - 1; i >= 0; i--){
      const q = rings[i]; q.r += 7; q.a -= .03; if (q.a <= 0){ rings.splice(i, 1); continue; }
      g.strokeStyle = `rgba(247,147,30,${q.a})`; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.283); g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  });
}

dots(); cards();
