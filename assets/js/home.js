import { gsap, ScrollTrigger, THREE, reduced, touch, pic } from './core.js';

const $ = s => document.querySelector(s);
const mobile = () => innerWidth < 760;
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/* ==========================================================================
   01 · Hero swarm: our machines drawn in particles. Click to scatter.
   ========================================================================== */
const MACHINES = [
  ['diesel-unit',  'Diesel pump unit',        'Skid mounted · automatic control'],
  ['boiler',       'Steam boiler',            '2 to 6 tons per hour'],
  ['skid-open',    'Engine driven pump set',  'Centrifugal · 100 to 800 m³/hr'],
  ['holding-tank', 'Holding tank',            '5 to 80 m³'],
  ['pump-cart',    'Pneumatic pump cart',     '5 to 500 m³/hr'],
  ['tower-light',  'Tower light',             '6 kW · night shifts'],
  ['pump-red',     'Centrifugal pump skid',   'Electric drive · 4,550 kg'],
  ['truck-flatbed','Flatbed trailer',         'Loaded with our pump skids'],
  ['truck-load',   'Low-bed trailer',         'Heavy haul · equipment mobilisation'],
  ['tanker-vac',   'Vacuum tanker',           '12 to 22 m³'],
  ['truck-crane',  'Boom truck',              'Lift and haul'],
  ['forklift',     'Forklift',                'Yard and site handling'],
  ['wheel-loader', 'Wheel loader',            'Earthmoving · loading'],
  ['excavator',    'Excavator',               'Excavation · trenching'],
  ['man-lift',     'Man-lift',                'Work at height'],
  ['container',    'Site container',          'Office or store on site'],
];
async function swarm(){
  const canvas = $('#swarm'); if (!canvas) return;
  const N = mobile() ? 8000 : 16000;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 1, 8000);
  let W = 1, H = 1, dist = 1000;
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false);
    cam.aspect = W / H; dist = (H / 2) / Math.tan(THREE.MathUtils.degToRad(16)); cam.position.z = dist; cam.updateProjectionMatrix();
    U.uDist.value = dist; U.uDpr.value = renderer.getPixelRatio();
  };
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), sz = new Float32Array(N);
  const vel = new Float32Array(N * 3), tgt = new Float32Array(N * 3), tcol = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  const U = { uDist: { value: 1000 }, uDpr: { value: 1 }, uFade: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute float aSize; varying vec3 vC; uniform float uDist, uDpr;
      void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = aSize * uDpr * (uDist / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; uniform float uFade;
      void main(){ vec2 q = gl_PointCoord - .5; float d = length(q); if (d > .5) discard; gl_FragColor = vec4(vC, uFade * smoothstep(.5, .32, d)); }`,
    vertexColors: true,
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
  const rig = new THREE.Group(); rig.add(pts); scene.add(rig);
  size(); addEventListener('resize', size);

  // start as a swirling ring of blue and orange dust, like a sunrise halo
  const blue = new THREE.Color('#1e1eb0'), sun = new THREE.Color('#f7931e'), ink = new THREE.Color('#2a2a2c');
  for (let i = 0; i < N; i++){
    const a = Math.random() * Math.PI * 2, r = 200 + (Math.random() - .5) * 90 * Math.random();
    pos[i*3] = Math.cos(a) * r * 1.25; pos[i*3+1] = Math.sin(a) * r * .55; pos[i*3+2] = (Math.random() - .5) * 160;
    const c = Math.random() < .55 ? sun : Math.random() < .5 ? blue : ink; col.set([c.r, c.g, c.b], i*3); tcol.set([c.r, c.g, c.b], i*3);
    tgt.set([pos[i*3], pos[i*3+1], pos[i*3+2]], i*3); sz[i] = 1.8 + Math.random() * 2.2;
  }

  // sample each cut-out into particle targets with its own colours
  const shapes = [];
  for (const [file] of MACHINES){
    const img = await loadImg(pic(`assets/cut/${file}.webp`));
    const cw = 170, ch = Math.round(cw * img.height / img.width);
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch).data, pix = [];
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++){ const k = (y * cw + x) * 4; if (d[k+3] > 150) pix.push(x, y, d[k], d[k+1], d[k+2]); }
    shapes.push({ cw, ch, pix });
  }
  let current = -1;
  function form(i, burst){
    current = (i + shapes.length) % shapes.length;
    const s = shapes[current], cnt = s.pix.length / 5;
    const scale = Math.min((W * .82) / s.cw, (H * .7) / s.ch);
    if (!s.order){ s.order = Uint32Array.from({ length: cnt }, (_, i) => i); for (let i = cnt - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [s.order[i], s.order[j]] = [s.order[j], s.order[i]]; } }
    for (let p = 0; p < N; p++){
      const k = s.order[p % cnt] * 5;                // shuffled, no repeats until every pixel is used
      const jx = (Math.random() - .5) * .6, jy = (Math.random() - .5) * .6;
      tgt[p*3] = (s.pix[k] + jx - s.cw / 2) * scale;
      tgt[p*3+1] = -(s.pix[k+1] + jy - s.ch / 2) * scale + H * .04;
      tgt[p*3+2] = (Math.random() - .5) * 8;
      // on stone: deepen pale paint a little so white tanks and steel still read against the page
      const l = (s.pix[k+2] * .3 + s.pix[k+3] * .59 + s.pix[k+4] * .11) / 255, dk = l > .7 ? .7 : .92;
      tcol[p*3] = Math.pow(s.pix[k+2] / 255, 1.2) * dk; tcol[p*3+1] = Math.pow(s.pix[k+3] / 255, 1.2) * dk; tcol[p*3+2] = Math.pow(s.pix[k+4] / 255, 1.2) * dk;
      if (burst){ const a = Math.random() * 6.283, b = Math.random() * 3.14; vel[p*3] += Math.cos(a) * Math.sin(b) * 22; vel[p*3+1] += Math.sin(a) * Math.sin(b) * 22; vel[p*3+2] += Math.cos(b) * 30; }
      else { const ang = Math.atan2(pos[p*3+1], pos[p*3]); vel[p*3] += -Math.sin(ang) * 6; vel[p*3+1] += Math.cos(ang) * 6; }
    }
    const [, t, sub] = MACHINES[current];
    gsap.timeline().to(['#mN', '#mT', '#mS'], { y: -14, opacity: 0, duration: .3, stagger: .04 })
      .add(() => { $('#mN').textContent = String(current + 1).padStart(2, '0'); $('#mT').textContent = t; $('#mS').textContent = sub; })
      .to(['#mN', '#mT', '#mS'], { y: 0, opacity: 1, duration: .6, ease: 'expo.out', stagger: .06 });
  }
  let next = performance.now() + 1600, held = false;
  const stage = canvas.parentElement;
  stage.addEventListener('pointerdown', () => { form(current + 1, true); next = performance.now() + 5200; });

  // pointer pushes particles aside
  let mx = 99999, my = 99999;
  stage.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left - W / 2; my = -(e.clientY - r.top - H / 2); });
  stage.addEventListener('pointerleave', () => { mx = my = 99999; });

  // as the hero leaves, the swarm streams toward the camera
  let leave = 0;
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => leave = s.progress });

  let tilt = 0;
  gsap.ticker.add(() => {
    const now = performance.now();
    if (now > next){ form(current + 1, false); next = now + 4800; }
    // fixed 60 Hz physics steps, so the swarm settles identically on slow and fast screens
    const R2 = 90 * 90, steps = Math.max(1, Math.min(4, Math.round(gsap.ticker.deltaRatio())));
    for (let st = 0; st < steps; st++) for (let i = 0; i < N; i++){
      const ix = i*3;
      let vx = vel[ix], vy = vel[ix+1], vz = vel[ix+2];
      vx += (tgt[ix] - pos[ix]) * .045; vy += (tgt[ix+1] - pos[ix+1]) * .045; vz += (tgt[ix+2] - pos[ix+2]) * .045;
      const dx = pos[ix] - mx, dy = pos[ix+1] - my, d2 = dx*dx + dy*dy;
      if (d2 < R2){ const f = (1 - d2 / R2) * 5 / Math.sqrt(d2 + 1); vx += dx * f; vy += dy * f; vz += 4 * (1 - d2 / R2); }
      vx *= .82; vy *= .82; vz *= .82;
      pos[ix] += vx; pos[ix+1] += vy; pos[ix+2] += vz; vel[ix] = vx; vel[ix+1] = vy; vel[ix+2] = vz;
      col[ix] += (tcol[ix] - col[ix]) * .06; col[ix+1] += (tcol[ix+1] - col[ix+1]) * .06; col[ix+2] += (tcol[ix+2] - col[ix+2]) * .06;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    tilt += ((mx < 9999 ? mx / W : 0) * .5 - tilt) * .04;
    rig.rotation.y = tilt + Math.sin(now / 3000) * .12 + leave * 1.2;
    rig.rotation.x = Math.sin(now / 4100) * .06;
    rig.position.z = leave * dist * .85;
    U.uFade.value = 1 - leave * .9;
    renderer.render(scene, cam);
  });
}

/* ---------- headline word swap and underline ---------- */
function headline(){
  const words = [...document.querySelectorAll('#swap > span')];
  // shrink the headline until the widest rotating word fits its column, so no letter is ever clipped
  const h1 = $('.hero h1'), col = $('.hero-copy');
  const fit = () => {
    h1.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(h1).fontSize);
    const widest = () => Math.max(...words.map(w => w.scrollWidth), ...[...h1.querySelectorAll('.line > span')].map(s => s.scrollWidth));
    while (widest() > col.clientWidth - 8 && fs > 30){ fs -= 2; h1.style.fontSize = fs + 'px'; }
  };
  document.fonts.ready.then(fit); addEventListener('resize', fit);
  let i = 0;
  gsap.set(words.slice(1), { yPercent: 100, opacity: 0 });
  setInterval(() => {
    const a = words[i], b = words[(i + 1) % words.length]; i = (i + 1) % words.length;
    gsap.to(a, { yPercent: -100, opacity: 0, duration: .7, ease: 'expo.inOut', onComplete: () => a.classList.remove('on') });
    b.classList.add('on'); gsap.fromTo(b, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: 'expo.inOut' });
  }, 2300);
  setTimeout(() => $('#uline').style.setProperty('--u', 1), 900);
  gsap.from('.hero h1 .line>span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: .1, delay: .4 });
  gsap.from(['.hero .tag', '.hero .lede', '.hero .ctas'], { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, delay: .8 });
}

/* ---------- proof strip ---------- */
function strip(){
  const star = '<svg class="star" viewBox="0 0 24 24"><path d="M12 0l2.6 8.4L24 12l-9.4 3.6L12 24l-2.6-8.4L0 12l9.4-3.6z" fill="#f7931e"/></svg>';
  const A = ['16 <span class="voice">years</span> in the Kingdom', 'ISO 9001 <sup>QUALITY</sup>', 'ISO 14001 <sup>ENVIRONMENT</sup>', 'ISO 45001 <sup>SAFETY</sup>', '3 bases in <span class="voice">Al Jubail</span>', '12 service lines'];
  const B = ['Dewatering', 'Hydro jetting to <span class="voice">40,000 psi</span>', 'Oil flushing', 'Chemical cleaning', 'Steam boilers', 'Tankers', 'Scaffolding', 'Manpower', 'Shutdown rentals'];
  const row = arr => arr.map(t => `<span class="it">${t}${star}</span>`).join('');
  $('#stripA').innerHTML = row(A) + row(A); $('#stripB').innerHTML = row(B) + row(B);
}

/* ==========================================================================
   03 · Deep dive: twelve service cards hung in depth, the camera flies through
   ========================================================================== */
const SERVICES = [
  ['Civil Works', 'Foundations, concrete, masonry, finishes, building rehabilitation, landscaping', '01-civil'],
  ['Manpower Solutions', 'Engineers, technicians, operators, LV and HV drivers, QA and QC, welders', '02-manpower'],
  ['Facility Management', 'Janitorial, housekeeping, hospitality, pantry and waste management', '03-facility'],
  ['MEP Services', 'HVAC and BMS, MDB and SMDB, PPR and HDPE plumbing, fire sprinkler pumps', '04-mep'],
  ['Hydraulic Repair', 'High and low pressure hoses, power packs, cylinders, pumps, motors, valves', '05-hydraulic'],
  ['Scaffolding Works', 'Ring-lock, cup-lock, aluminium and suspended scaffolding', '06-scaffolding'],
  ['Steel Fabrication', 'Structural steel, process piping in SS and CS, ducting, safety guards', '07-steel'],
  ['Material Trading', 'Rotary parts, E and I, hydraulic and pneumatic parts, valves, consumables', '08-trading'],
  ['Heavy Equipment Rental', 'Loaders, graders, forklifts, cranes, trucks, trailers, rollers, excavators', '09-heavy'],
  ['Tanker Services', 'Vacuum tankers, super suckers, water and diesel tankers', '10-tanker'],
  ['Shutdown Rentals', 'Pumps, steam boilers, compressors, generators, holding tanks, nitrogen units', '11-shutdown'],
  ['Industrial Services', 'Chemical cleaning, oil flushing, hydro jetting, decontamination, hydrotesting', '12-industrial'],
  // the Industrial Services Division in depth: twelve sub-services, from the Company Profile and the Register Film
  ['Chemical Cleaning', 'Piping of all metallurgies, boilers, vessels and heat exchangers', 'ind/i01-chemical-cleaning', 1],
  ['Oil Flushing', 'Compressor, seal oil and turbine lube systems, particle counted to NAS 1638 and ISO 4406', 'ind/i02-oil-flushing', 2],
  ['Disinfection', 'Fire water, ventilation ducts, drainage, potable water and chillers, lab tested on site', 'ind/i03-disinfection', 3],
  ['Chemical Handling', 'Acids, alkalis, DMDS sulphiding and solvents, run by chemical engineers', 'ind/i04-chemical-handling', 4],
  ['Tank Neutralisation', '3D nozzle and robotic cleaning, desludging, floating and fixed roof tanks', 'ind/i05-tank-neutralisation', 5],
  ['Hydro Jetting', 'High pressure water jetting to 40,000 psi, hydro milling, lancing, steam jetting', 'ind/i06-hydro-jetting', 6],
  ['Dewatering', 'Ponds, sumps and pits. Centrifugal 100 to 800 m³/hr, submersible 50 to 300 m³/hr', 'ind/i07-dewatering', 7],
  ['Decontamination', 'LEL, H₂S and pyrophoric. Liquid and vapour phase, crude to olefins units', 'ind/i08-decontamination', 8],
  ['Hydrotesting', '300 to 4,000 psi on site, with oxygen scavenger against internal rust', 'ind/i09-hydrotesting', 9],
  ['On-site Laboratory', 'pH, TDS, COD, BOD, chlorides, E. coli and TSS measured at the job', 'ind/i10-onsite-laboratory', 10],
  ['Steam Supply', 'Rental steam boilers, 2 to 6 tons per hour, commissioned and run', 'ind/i11-steam-supply', 11],
  ['Industrial Equipment Rental', 'Pumps, generators, tanks, compressors and tower lights', 'ind/i12-equipment-rental', 12],
];
const MAIN = 12;
const label = (s, i) => s[3] ? `12.${String(s[3]).padStart(2, '0')}` : String(i + 1).padStart(2, '0');
function dive(){
  const world = $('#world'), GAP = 1100, n = SERVICES.length;
  // the first card opens on the right so the heading on the left stays clear
  const base = [[.55,.22],[.95,-.25],[-.6,-.55],[.7,.45],[-.95,-.1],[.55,-.5],[-.7,.5],[.95,.1],[-.45,-.45],[.8,.4],[-.9,.35],[.3,-.4]];
  const offs = SERVICES.map((s, i) => base[i % base.length]);
  const cards = SERVICES.map((s, i) => {
    const f = document.createElement('figure'); f.className = 'card3d glare' + (s[3] ? ' sub' : '');
    f.innerHTML = `<img src="${pic(`assets/img/${s[2]}.webp`)}" alt="${s[0]}" loading="lazy"><figcaption><b>${s[0]}</b><span>${s[3] ? 'ISD · ' : ''}${label(s, i)}</span></figcaption>`;
    world.appendChild(f); return f;
  });
  const head = $('.dive-head');
  const ticks = $('#dTicks'); ticks.innerHTML = SERVICES.map(() => '<i></i>').join('');
  let shown = -1;
  const show = i => {
    if (i === shown) return; shown = i;
    gsap.timeline().to(['#dN', '#dT', '#dS'], { y: -20, opacity: 0, duration: .25, stagger: .03 })
      .add(() => { const s = SERVICES[i]; $('#dN').textContent = label(s, i); $('#dT').textContent = s[0]; $('#dS').textContent = s[1];
        $('#dC').textContent = s[3] ? `Industrial Services · ${s[3]} of 12` : `${String(i+1).padStart(2,'0')} of ${MAIN}`; })
      .to(['#dN', '#dT', '#dS'], { y: 0, opacity: 1, duration: .5, ease: 'expo.out', stagger: .05 });
    [...ticks.children].forEach((t, k) => t.classList.toggle('on', k === i));
  };
  const place = p => {
    const camZ = p * (n - .4) * GAP;
    const spread = mobile() ? .18 : .34;
    cards.forEach((c, i) => {
      const z = -i * GAP + camZ - 200, [ox, oy] = offs[i];
      const near = Math.min(1, Math.max(0, (z + 3200) / 2600));
      const gone = z > 520 ? 0 : 1;
      c.style.transform = `translate3d(${ox * innerWidth * spread}px,${oy * innerHeight * .22}px,${z}px) rotateY(${-ox * 14}deg) rotateX(${oy * 8}deg)`;
      c.style.opacity = (near * gone).toFixed(3);
      c.style.visibility = gone && near > 0 ? 'visible' : 'hidden';
    });
    show(Math.min(n - 1, Math.max(0, Math.round(p * (n - .4) - .15))));
    // the heading makes way as soon as the flight starts
    const h = Math.max(0, 1 - p * 40); head.style.opacity = h; head.style.transform = `translateY(${(1 - h) * -30}px)`; head.style.pointerEvents = h ? '' : 'none';
  };
  place(0);
  ScrollTrigger.create({ trigger: '.dive', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => place(s.progress) });
}

/* ---------- videos play only while on screen ---------- */
function videos(){
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting){ if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '200px' });
  document.querySelectorAll('video[data-src]').forEach(v => io.observe(v));
}

/* ---------- 04 · horizontal reel ---------- */
function reel(){
  const track = $('#reelTrack');
  gsap.to(track, { x: () => -(track.scrollWidth - innerWidth + 60), ease: 'none',
    scrollTrigger: { trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
  track.querySelectorAll('.clip').forEach((c, i) => gsap.fromTo(c, { y: i % 2 ? 60 : -30, rotate: i % 2 ? 1.5 : -1.5 }, { y: i % 2 ? -40 : 40, rotate: 0, ease: 'none',
    scrollTrigger: { trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: true } }));
}

/* ==========================================================================
   05 · How it works: three scroll-scrubbed explainers
   ========================================================================== */
function stepper(list, p){ const li = list.children, k = Math.min(li.length - 1, Math.floor(p * li.length * .999)); [...li].forEach((l, i) => l.classList.toggle('on', i === k)); }
function how(){
  // dash flow animation driven by a ticker so it keeps moving while the reader pauses
  let off = 0; gsap.ticker.add(() => { off -= 1.2; document.querySelectorAll('.flow').forEach(f => f.style.strokeDashoffset = off); const lf = $('#loopFlow'); if (lf) lf.style.strokeDashoffset = off; });

  // A · dewatering
  const water = $('#water'), wave = $('#waveL'), tank = $('#tankFill');
  ScrollTrigger.create({ trigger: '#how-dewater', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => {
    const p = s.progress, run = Math.min(1, Math.max(0, (p - .3) / .55));
    const y = 132 + run * 128; water.setAttribute('y', y); wave.setAttribute('transform', `translate(${(p * 400) % 30} ${y - 132})`);
    tank.setAttribute('y', 259 - run * 46); tank.setAttribute('height', run * 46);
    document.querySelectorAll('#svgDew .flow').forEach(f => f.style.opacity = p > .3 && p < .95 ? 1 : .1);
    $('#dewFlow').textContent = Math.round((p > .3 && p < .95 ? Math.min(1, (p - .3) / .15) : 0) * 800);
    $('#dewLvl').textContent = Math.round(100 - run * 95) + '%';
    stepper($('#dewSteps'), p);
  }});

  // B · hydro jetting: tube sheet with a lance cleaning row by row
  const tubes = $('#tubes'), holes = [];
  for (let r = -5; r <= 5; r++) for (let c = -5; c <= 5; c++){
    const x = 170 + c * 19 + (r % 2 ? 9.5 : 0), y = 150 + r * 17;
    if (Math.hypot(x - 170, y - 150) > 106) continue;
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    e.setAttribute('cx', x); e.setAttribute('cy', y); e.setAttribute('r', 7); e.setAttribute('fill', '#6b4a2b'); e.setAttribute('stroke', '#0c0c0d'); e.setAttribute('stroke-width', '.8');
    tubes.appendChild(e); holes.push(e);
  }
  const lance = $('#lance'), needle = $('#needle'), arc = $('#gaugeArc');
  ScrollTrigger.create({ trigger: '#how-jet', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => {
    const p = s.progress, run = Math.min(1, Math.max(0, (p - .35) / .5)), n = Math.floor(run * holes.length);
    holes.forEach((h, i) => h.setAttribute('fill', i < n ? '#f4f6f8' : '#6b4a2b'));
    const cur = holes[Math.min(holes.length - 1, n)]; lance.setAttribute('transform', `translate(${cur.getAttribute('cx')} ${cur.getAttribute('cy')})`);
    const psi = p < .3 ? 0 : p > .9 ? Math.max(0, 1 - (p - .9) / .1) : Math.min(1, (p - .3) / .12);
    needle.setAttribute('transform', `rotate(${psi * 180})`); arc.setAttribute('stroke-dashoffset', 346 * (1 - psi));
    $('#jetPsi').textContent = Math.round(psi * 40000).toLocaleString('en-US'); $('#jetTubes').textContent = n + ' / ' + holes.length;
    stepper($('#jetSteps'), p);
  }});

  // C · oil flushing: the loop's fluid runs from dark varnish to clear
  const dirty = [122, 74, 18], clean = [140, 200, 235];
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
  ScrollTrigger.create({ trigger: '#how-flush', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => {
    const p = s.progress, c = Math.min(1, Math.max(0, (p - .25) / .6));
    $('#flA').setAttribute('stop-color', mix(dirty, clean, c)); $('#flB').setAttribute('stop-color', mix([162, 103, 28], [190, 228, 250], c));
    $('#impeller').setAttribute('transform', `rotate(${p * 2200})`);
    $('#flushClean').textContent = Math.round(c * 100) + '%';
    $('#nas').textContent = c > .98 ? 'PASS' : 'SAMPLE';
    stepper($('#flushSteps'), p);
  }});
}

/* ==========================================================================
   06 · Load and go: the loaded trailer pulls out across a Jubail skyline
   ========================================================================== */
function skylineSVG(){
  let x = 0, d = '', extra = '';
  const H = 300, seed = n => (Math.sin(n * 91.7) * 43758.5) % 1;
  for (let k = 0; k < 90; k++){
    const r = Math.abs(seed(k + 1)), w = 30 + r * 70, h = 40 + Math.abs(seed(k + 7)) * 150, kind = Math.floor(Math.abs(seed(k + 3)) * 6);
    if (kind === 0){ d += `M${x} ${H}V${H - h - 60}h10V${H}Z`; extra += `<circle cx="${x + 5}" cy="${H - h - 66}" r="4" fill="#f7931e" opacity=".9"><animate attributeName="r" values="3;6;3" dur="${1 + r}s" repeatCount="indefinite"/></circle>`; }
    else if (kind === 1){ d += `M${x} ${H}V${H - h * .5}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${H}Z`; }
    else if (kind === 2){ d += `M${x} ${H}V${H - h}h${w * .3}V${H - h * .7}h${w * .4}V${H - h * 1.1}h${w * .3}V${H}Z`; }
    else if (kind === 3){ d += `M${x + w * .45} ${H}V${H - h * 1.3}h6V${H}Z`; }
    else d += `M${x} ${H}V${H - h * .6}h${w}V${H}Z`;
    x += w + 6;
  }
  return `<svg viewBox="0 0 ${x} ${H}" preserveAspectRatio="none"><path d="${d}" fill="#0c0c0d" opacity=".11"/>${extra}</svg>`;
}
/* real, free-licence photographs (Pexels): a flatbed shot on an Eastern Province highway and a polished steel tanker,
   both in straight side view. They face left, so the convoy drives right to left. Our logo sits on each cab door. */
const RIGS = [
  { file: 'flatbed-ksa', w: 1600, h: 456, wheel: 114, decal: { left: 12.2, top: 10, width: 8.5 }, chip: 1 },
  { file: 'tanker-steel', w: 1600, h: 275, wheel: 97, decal: { left: 16.3, top: 40, width: 5.6 }, chip: 4 },
];
function haul(){
  const sky = $('#skyline'); sky.innerHTML = skylineSVG();
  const truck = $('#truck'), road = $('#road');
  truck.innerHTML = RIGS.map(r => `<div class="rig"><img src="${pic(`assets/cut/${r.file}.webp`)}" alt="" draggable="false"><img class="decal" src="assets/img/logo-color.png" alt="" style="left:${r.decal.left}%;top:${r.decal.top}%;width:${r.decal.width}%"></div>`).join('');
  const rigs = [...truck.querySelectorAll('.rig')], chips = [...document.querySelectorAll('.tankers > div')];
  const dust = $('#dust'), g = dust.getContext('2d'), parts = [];
  let speed = 0, lastX = null, x = 0, total = 0;
  const layout = () => {
    dust.width = dust.clientWidth; dust.height = dust.clientHeight;
    const hf = Math.min(innerHeight * .3, 300), s = hf / RIGS[0].h, gap = Math.max(80, innerWidth * .08);
    total = 0;
    rigs.forEach((el, i) => {                                      // same wheel size on both photos, so the scale is true
      const r = RIGS[i], k = s * (RIGS[0].wheel / r.wheel), w = r.w * k;
      el.style.width = w + 'px'; el.style.height = r.h * k + 'px'; el.style.marginRight = i < rigs.length - 1 ? gap + 'px' : '0';
      total += w + (i < rigs.length - 1 ? gap : 0);
    });
  };
  layout(); addEventListener('resize', layout);
  const stages = [['Jubail yard', 'Loads checked and strapped'], ['On the road', 'Escorted, permits in the cab'], ['On site', 'Off-loaded and commissioned']];
  let st = -1;
  ScrollTrigger.create({ trigger: '.haul', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => {
    const p = s.progress;
    x = innerWidth + 20 - p * (innerWidth + total + 60);             // enters from the right, leaves on the left
    truck.style.transform = `translateX(${x}px)`;
    rigs.forEach((el, i) => el.style.transform = `translateY(${Math.sin(p * 160 + i * 1.7) * 1.1}px)`);
    if (lastX !== null) speed = x - lastX; lastX = x;
    sky.style.transform = `translateX(${-(1 - p) * 45}%)`;
    road.style.setProperty('--road', `${p * 6000}px`);
    const mid = innerWidth / 2; let off = 0;
    chips.forEach(c => c.classList.remove('on'));
    rigs.forEach((el, i) => { const w = el.offsetWidth; if (x + off < mid && x + off + w > mid && chips[RIGS[i].chip]) chips[RIGS[i].chip].classList.add('on'); off += w + parseFloat(el.style.marginRight || 0); });
    const k = p < .2 ? 0 : p < .8 ? 1 : 2;
    if (k !== st){ st = k; gsap.timeline().to(['#haulStage', '#haulSub'], { y: -16, opacity: 0, duration: .25 })
      .add(() => { $('#haulStage').textContent = stages[k][0]; $('#haulSub').textContent = stages[k][1]; })
      .to(['#haulStage', '#haulSub'], { y: 0, opacity: 1, duration: .5, ease: 'expo.out' }); }
  }});
  // dust kicks up behind the rear axles of whichever rig is on screen
  gsap.ticker.add(() => {
    const hr = dust.getBoundingClientRect();
    if (Math.abs(speed) > .5) rigs.forEach(el => {
      const r = el.getBoundingClientRect(); if (r.right < 0 || r.left > innerWidth) return;
      for (let i = 0; i < 3; i++) parts.push({ x: r.right - r.width * (.04 + Math.random() * .3) - hr.left, y: r.bottom - hr.top - 4, vx: Math.random() * 2 + Math.abs(speed) * .04, vy: -Math.random() * 1.1, a: .42, s: 5 + Math.random() * 10 });
    });
    speed *= .9;
    g.clearRect(0, 0, dust.width, dust.height);
    for (let i = parts.length - 1; i >= 0; i--){
      const q = parts[i]; q.x += q.vx; q.y += q.vy; q.s += .5; q.a -= .012;
      if (q.a <= 0){ parts.splice(i, 1); continue; }
      g.fillStyle = `rgba(196,176,146,${q.a * .45})`; g.beginPath(); g.arc(q.x, q.y, q.s, 0, 6.283); g.fill();
    }
  });
}

/* ==========================================================================
   07 · Fleet: cut-outs on a polished floor with reflections
   ========================================================================== */
const FLEET = [
  ['boiler', 'Steam boiler', '2 to 6 t/hr', 'Fire tube, skid mounted'],
  ['skid-open', 'Engine driven pump set', '100 to 800 m³/hr', 'Centrifugal, dewatering'],
  ['diesel-unit', 'Diesel pump unit', 'Auto start', 'Fuel tank on board'],
  ['pump-cart', 'Pneumatic pump cart', '5 to 500 m³/hr', 'Diaphragm transfer'],
  ['holding-tank', 'Holding tank', '5 to 80 m³', 'Holding and circulation'],
  ['pump-red', 'Centrifugal pump skid', '4,550 kg', 'Electric, framed'],
  ['tower-light', 'Tower light', '6 kW', 'Night operations'],
  ['tanker-vac', 'Vacuum tanker', '12 to 22 m³', 'Third party approved'],
  ['truck-crane', 'Boom truck', 'Lift and haul', 'Heavy equipment rental'],
];
function fleet(){
  const t = $('#fleetTrack');
  t.innerHTML = FLEET.map((f, i) => `<article class="unit" data-cursor="${f[1]}"><span class="no">№ ${String(i+1).padStart(2,'0')}</span>
    <div class="pedestal"><img class="m" src="${pic(`assets/cut/${f[0]}.webp`)}" alt="${f[1]}" loading="lazy"><img class="r" src="${pic(`assets/cut/${f[0]}.webp`)}" alt="" aria-hidden="true" loading="lazy"></div>
    <div class="spec"><div><b>${f[1]}</b><span>${f[3]}</span></div><div class="rg">${f[2]}</div></div></article>`).join('');
  gsap.to(t, { x: () => -(t.scrollWidth - innerWidth + 40), ease: 'none',
    scrollTrigger: { trigger: '.fleet', start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
  t.querySelectorAll('.unit img.m').forEach((im, i) => gsap.fromTo(im, { rotate: -2, y: 30 }, { rotate: 2, y: -20, ease: 'none', scrollTrigger: { trigger: '.fleet', scrub: true } }));
}

/* ==========================================================================
   09 · Saudi flag in WebGL, waving from the pole
   ========================================================================== */
async function flag(){
  const canvas = $('#flag'); if (!canvas) return;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100); cam.position.set(0, 0, 4.4);
  const img = await loadImg('assets/flag/saudi-flag.svg');
  const cv = document.createElement('canvas'); cv.width = 1800; cv.height = 1200; cv.getContext('2d').drawImage(img, 0, 0, 1800, 1200);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const U = { uT: { value: 0 }, uTex: { value: tex } };
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: `uniform float uT; varying vec2 vUv; varying float vShade;
      float wave(vec2 p){ float k = p.x + 1.5; return k * (.11 * sin(p.x * 3.1 - uT * 2.6 + p.y * .7) + .05 * sin(p.x * 6.3 - uT * 3.7 + p.y * 1.9)); }
      void main(){ vUv = uv; vec3 p = position; float z = wave(p.xy);
        float dx = wave(p.xy + vec2(.01, 0.)) - z; vShade = clamp(.82 + dx * 22., .55, 1.18);
        p.z += z; p.y -= (p.x + 1.5) * .03 * (1. + sin(uT * 1.3) * .3);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform sampler2D uTex; varying vec2 vUv; varying float vShade;
      void main(){ vec4 c = texture2D(uTex, vUv); gl_FragColor = vec4(c.rgb * vShade, 1.);
      #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3, 2, 90, 60), m); mesh.position.set(.1, .15, 0); mesh.rotation.y = -.18; scene.add(mesh);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  let vis = false; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(canvas);
  gsap.ticker.add(t => { if (!vis) return; U.uT.value = t; r.render(scene, cam); });
}

/* ==========================================================================
   10 · Clients: logos float on two tilted orbits, always facing the visitor
   ========================================================================== */
const CLIENTS = ['Saudi-Aramco', 'SABIC', 'Maaden', 'Sadara', 'Marafiq', 'Yasref', 'ArcelorMittal', 'Tenaris', 'Exiros', 'JESCO', 'Chemanol', 'UNICOIL', 'SULB', 'Tecnicas-Reunidas', 'COX-Energy', 'BCI'];
function orbit(){
  const o = $('#orbit'), wrap = o.parentElement, n = CLIENTS.length;
  const rings = [{ rx: .44, ry: .16, tilt: -.22, dir: 1 }, { rx: .34, ry: .12, tilt: .26, dir: -1 }];
  rings.forEach(r => { const e = document.createElement('i'); e.className = 'orbit-ring'; wrap.appendChild(e); r.el = e; });
  const items = CLIENTS.map((c, i) => {
    const d = document.createElement('div'); d.className = 'logo3d';
    d.innerHTML = `<img src="assets/clients/${c}.png" alt="${c.replace(/-/g, ' ')}" loading="lazy">`;
    o.appendChild(d);
    const ring = i % 2, perRing = Math.ceil(n / 2);
    return { d, ring, a: (Math.floor(i / 2) / perRing) * Math.PI * 2 + ring * .4, bob: Math.random() * 6.28 };
  });
  let speed = .0035, boost = 0, drag = null;
  wrap.addEventListener('pointerdown', e => { drag = e.clientX; });
  addEventListener('pointermove', e => { if (drag === null) return; boost += (e.clientX - drag) * .00025; drag = e.clientX; });
  addEventListener('pointerup', () => drag = null);
  gsap.ticker.add(t => {
    const W = wrap.clientWidth, H = wrap.clientHeight, small = W < 760;
    boost *= .95;
    rings.forEach(r => { r.el.style.width = W * r.rx * 2 + 'px'; r.el.style.height = H * r.ry * 2 * (small ? 1.6 : 1) + 'px'; r.el.style.transform = `translate(-50%,-50%) rotate(${r.tilt * 57}deg)`; });
    items.forEach(it => {
      const r = rings[it.ring]; it.a += (speed + boost) * r.dir;
      const cx = Math.cos(it.a) * W * r.rx, cy = Math.sin(it.a) * H * r.ry * (small ? 1.6 : 1);
      const x = cx * Math.cos(r.tilt) - cy * Math.sin(r.tilt), y = cx * Math.sin(r.tilt) + cy * Math.cos(r.tilt);
      const depth = (Math.sin(it.a) + 1) / 2;                       // 0 far, 1 near
      const s = (small ? .62 : .78) + depth * .42, fy = Math.sin(t * 1.4 + it.bob) * 6;
      it.d.style.transform = `translate(${x}px,${y + fy}px) scale(${s}) rotate(${Math.cos(it.a) * 4}deg)`;
      it.d.style.opacity = (.35 + depth * .65).toFixed(2);
      it.d.style.zIndex = depth > .5 ? 6 : 2;
      it.d.style.filter = depth < .35 ? `blur(${(.35 - depth) * 5}px)` : 'none';
    });
  });
  const row = CLIENTS.map(c => `<img src="assets/clients/${c}.png" alt="">`).join(''); $('#logoRow').innerHTML = row + row;
}

/* ==========================================================================
   05 · More explainers: chemical cleaning, hydrotesting, decontamination, tank cleaning
   ========================================================================== */
function howMore(){
  const on = (sel, fn) => ScrollTrigger.create({ trigger: sel, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => fn(s.progress) });
  const clamp = v => Math.min(1, Math.max(0, v));
  const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

  // D · chemical cleaning: scale thins while acid circulates, then the loop is neutralised back to pH 7
  on('#how-chem', p => {
    const dissolve = clamp((p - .25) / .4), neut = clamp((p - .62) / .25);
    const th = 24 * (1 - dissolve);
    $('#scaleT').setAttribute('height', th); $('#scaleB').setAttribute('y', 204 - th); $('#scaleB').setAttribute('height', th);
    const ph = p < .25 ? 7 : 7 - 5 * clamp((p - .25) / .08) + 5 * neut;
    $('#phMark').setAttribute('transform', `translate(0 ${240 - ph / 14 * 180})`);
    $('#chemPh').textContent = ph.toFixed(1); $('#chemScale').textContent = Math.round(dissolve * 100) + '%';
    $('#chA').setAttribute('stop-color', mix([214, 227, 106], [140, 200, 235], neut)); $('#chB').setAttribute('stop-color', mix([185, 207, 69], [120, 185, 228], neut));
    stepper($('#chemSteps'), p);
  });

  // E · hydrotesting: fill, pressurise, hold, drain
  on('#how-hydro', p => {
    const fill = clamp(p / .22), press = clamp((p - .22) / .25), hold = clamp((p - .47) / .33), drain = clamp((p - .82) / .18);
    $('#hydroFill').setAttribute('width', 240 * fill * (1 - drain));
    const lvl = press * (1 - drain);                       // gauge shows 0 to 75 percent of the 4,000 psi scale
    $('#hydroNeedle').setAttribute('transform', `rotate(${-135 + lvl * .75 * 270})`);
    $('#hydroArc').setAttribute('stroke-dashoffset', 254 * (1 - lvl * .75));
    $('#hydroPsi').textContent = Math.round(lvl * 3000).toLocaleString('en-US');
    const mins = Math.round(hold * 30); $('#hydroHold').textContent = `00:${String(mins).padStart(2, '0')}`;
    $('#hydroTag').textContent = drain > 0 ? 'PASS · DRAINING' : hold > 0 ? 'HOLDING · NO DROP' : press > 0 ? 'PRESSURISING' : fill > 0 ? 'FILLING' : 'STANDBY';
    stepper($('#hydroSteps'), p);
  });

  // F · decontamination: vapour rises through the trays, LEL and H2S fall to zero
  const vap = $('#vapour'), bubbles = [];
  for (let i = 0; i < 26; i++){ const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 3 + Math.random() * 4); c.setAttribute('fill', '#f7931e'); c.setAttribute('opacity', .55); vap.appendChild(c); bubbles.push({ c, x: 168 + Math.random() * 84, o: Math.random() }); }
  let decP = 0;
  gsap.ticker.add(t => bubbles.forEach(b => { const y = 260 - ((t * 40 + b.o * 240) % 240); b.c.setAttribute('cx', b.x + Math.sin(t * 2 + b.o * 9) * 4); b.c.setAttribute('cy', y); b.c.setAttribute('fill', decP > .85 ? '#6fb7e8' : '#f7931e'); b.c.setAttribute('opacity', decP > .15 ? .55 : .1); }));
  on('#how-decon', p => {
    decP = p; const k = clamp((p - .2) / .6);
    const lel = Math.round(40 * (1 - k)), h2s = Math.round(150 * (1 - k));
    $('#lelVal').textContent = lel + '%'; $('#h2sVal').textContent = h2s + ' ppm'; $('#deconLel').textContent = lel + '%'; $('#deconH2s').textContent = h2s;
    $('#lelBar').setAttribute('width', 200 * (1 - k)); $('#h2sBar').setAttribute('width', 200 * (1 - k));
    $('#gasTag').textContent = k >= 1 ? 'GAS FREE · ENTRY PERMIT' : 'NOT SAFE FOR ENTRY'; $('#gasTag').setAttribute('fill', k >= 1 ? '#4caf50' : '#e0362c');
    stepper($('#deconSteps'), p);
  });

  // G · tank cleaning: the 3D nozzle sweeps, the sludge bed drops, nobody enters the tank
  const jets = $('#jets'); for (let i = 0; i < 8; i++){ const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('x1', 0); l.setAttribute('y1', 0); jets.appendChild(l); }
  let tankP = 0;
  gsap.ticker.add(t => { const run = tankP > .2 && tankP < .9; [...jets.children].forEach((l, i) => { const a = t * 2.2 + i * .785; l.setAttribute('x2', Math.cos(a) * (run ? 120 : 0)); l.setAttribute('y2', Math.sin(a) * (run ? 80 : 0)); l.setAttribute('opacity', run ? .75 : 0); }); });
  on('#how-tank', p => {
    tankP = p; const k = clamp((p - .2) / .65), y = 200 + k * 54;
    $('#sludge').setAttribute('d', `M60 260 V${y} Q140 ${y - 14 * (1 - k)} 230 ${y} T400 ${y - 4 * (1 - k)} V260 Z`);
    $('#tankSl').textContent = Math.round(k * 100) + '%';
    stepper($('#tankSteps'), p);
  });
}

/* ---------- boot ---------- */
[headline, strip, dive, videos, reel, how, howMore, haul, fleet, orbit].forEach(f => { try { f(); } catch (e) { console.warn('home:', f.name, e); } });
swarm().catch(e => console.warn('swarm', e)); flag().catch(e => console.warn('flag', e));
addEventListener('load', () => ScrollTrigger.refresh());
