/* Shared engine for every page: smooth scroll, crystal background, cursor, nav, reveals, transitions. */
import * as THREE from '../vendor/three.module.js';
import { letters } from './fx.js';

const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(hover: none)').matches;
// phones get the light copies in assets/m/ (800 px photos, 640 px cut-outs)
export const small = matchMedia('(max-width: 760px)').matches;
export const pic = p => small ? p.replace(/^assets\/(img|photo|cut)\//, 'assets/m/$1/') : p;
if (small) document.querySelectorAll('img[src^="assets/img/"]:not([src$=".png"]), img[src^="assets/photo/"], img[src^="assets/cut/"]').forEach(i => i.src = pic(i.getAttribute('src')));
if (small) document.querySelectorAll('svg image[href^="assets/cut/"]').forEach(i => i.setAttribute('href', pic(i.getAttribute('href'))));

/* ---------- smooth scroll, wired into ScrollTrigger ---------- */
export const lenis = new window.Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: !reduced });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

/* ---------- crystal background: drifting prism facets that ripple outward from every touch ---------- */
function crystal(){
  const canvas = document.getElementById('crystal'); if (!canvas) return;
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5) * .7);
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const RIPS = 8, rip = Array.from({ length: RIPS }, () => new THREE.Vector3(-9, -9, -99));
  const U = { uT: { value: 0 }, uRes: { value: new THREE.Vector2() }, uRip: { value: rip }, uMouse: { value: new THREE.Vector2(.5, .5) }, uScroll: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */`
      precision highp float;
      varying vec2 vUv; uniform float uT, uScroll; uniform vec2 uRes, uMouse; uniform vec3 uRip[${RIPS}];
      vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      // returns: x distance to nearest edge, y cell id
      vec2 voro(vec2 p){
        vec2 i = floor(p), f = fract(p); vec2 mb, mr; float md = 8.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
          vec2 b = vec2(x, y), o = h2(i + b); o = .5 + .45 * sin(uT * .25 + 6.2831 * o);
          vec2 rr = b + o - f; float d = dot(rr, rr); if (d < md){ md = d; mr = rr; mb = b; }
        }
        float ed = 8.;
        for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++){
          vec2 b = mb + vec2(x, y), o = h2(i + b); o = .5 + .45 * sin(uT * .25 + 6.2831 * o);
          vec2 rr = b + o - f; if (dot(mr - rr, mr - rr) > .00001) ed = min(ed, dot(.5 * (mr + rr), normalize(rr - mr)));
        }
        return vec2(ed, fract(sin(dot(i + mb, vec2(7.1, 3.7))) * 91.3));
      }
      vec3 irid(float t){ return .5 + .5 * cos(6.2831 * (t + vec3(0., .33, .67))); }
      void main(){
        vec2 asp = vec2(uRes.x / uRes.y, 1.);
        vec2 p = vUv * asp;
        // ripples bend the facets like light through a cut crystal
        float ring = 0.;
        for (int k = 0; k < ${RIPS}; k++){
          vec3 R = uRip[k]; float age = uT - R.z; if (age < 0. || age > 3.2) continue;
          vec2 d = p - R.xy * asp; float dist = length(d), rad = age * .55;
          float w = exp(-pow((dist - rad) * 14., 2.)) * (1. - age / 3.2);
          p += normalize(d + 1e-5) * w * .045; ring += w;
        }
        p.y += uScroll * .00012;
        vec2 v = voro(p * 4.2);
        float edge = 1. - smoothstep(.0, .035, v.x);
        float facet = smoothstep(.15, .0, v.x) * .25;
        float glow = exp(-length((vUv - uMouse) * asp) * 3.5);
        vec3 col = mix(vec3(1.), irid(v.y + uT * .02 + vUv.x * .3), .55);
        float a = edge * (.07 + glow * .18 + ring * .6) + facet * (.05 + glow * .08) + ring * .05;
        // keep the reading column calm: fade toward the centre
        a *= mix(.45, 1., smoothstep(.15, .55, abs(vUv.x - .42)));
        gl_FragColor = vec4(mix(col, vec3(.97, .58, .12), ring * .5), a);
      }`,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  const size = () => { r.setSize(innerWidth, innerHeight, false); U.uRes.value.set(innerWidth, innerHeight); };
  addEventListener('resize', size); size();
  let ri = 0; const t0 = performance.now();
  addEventListener('pointerdown', e => { rip[ri++ % RIPS].set(e.clientX / innerWidth, 1 - e.clientY / innerHeight, (performance.now() - t0) / 1000); });
  let mx = .5, my = .5; addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = 1 - e.clientY / innerHeight; });
  gsap.ticker.add(() => {
    U.uT.value = (performance.now() - t0) / 1000; U.uScroll.value = scrollY;
    U.uMouse.value.x += (mx - U.uMouse.value.x) * .06; U.uMouse.value.y += (my - U.uMouse.value.y) * .06;
    r.render(scene, cam);
  });
}

/* ---------- cursor ---------- */
function cursor(){
  if (touch) return;
  const c = document.createElement('div'); c.className = 'cursor'; c.innerHTML = '<b></b><i></i><span></span>'; document.body.appendChild(c);
  const lab = c.querySelector('span'); let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
  gsap.ticker.add(() => { cx += (x - cx) * .22; cy += (y - cy) * .22; c.style.transform = `translate(${cx}px,${cy}px)`; });
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('a,button,[data-cursor]');
    c.classList.toggle('hot', !!t);
    const l = t && t.dataset.cursor; c.classList.toggle('label', !!l); if (l) lab.textContent = l;
  });
}

/* ---------- nav ---------- */
function nav(){
  const n = document.querySelector('.nav'); if (!n) return;
  ScrollTrigger.create({ start: 40, onUpdate: s => n.classList.toggle('glass', s.scroll() > 40) });
  n.querySelectorAll('.menu a').forEach(a => { a.dataset.t = a.textContent.trim(); a.innerHTML = `<span>${a.textContent.trim()}</span>`; });
  const b = document.querySelector('.burger'); if (b) b.addEventListener('click', () => document.body.classList.toggle('menu-open'));
  const here = location.pathname.split('/').pop() || 'index.html';
  n.querySelectorAll('.menu a').forEach(a => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });
}

/* ---------- headline split and reveals ---------- */
export function split(el){
  el.innerHTML = el.innerHTML.replace(/(<[^>]+>)|([^\s<]+)/g, (m, tag, w) => tag ? tag : `<span class="w"><span>${w}</span></span>`);
  return el.querySelectorAll('.w>span');
}
function reveals(){
  // headings land letter by letter (fx.js); click one to scatter it
  document.querySelectorAll('.split').forEach(el => letters(el));
  document.querySelectorAll('.reveal').forEach(el => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', delay: +(el.dataset.d || 0), scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = +el.dataset.count, o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('en-US') + (el.dataset.suffix || '') });
  });
  document.querySelectorAll('[data-parallax]').forEach(el => {
    gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el.parentElement, scrub: true } });
  });
}

/* ---------- page transition: five shutters drop, page swaps, shutters lift ---------- */
function curtain(){
  const c = document.createElement('div'); c.className = 'curtain'; c.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'; document.body.appendChild(c);
  const bars = c.querySelectorAll('i');
  gsap.set(bars, { scaleY: 1, transformOrigin: 'bottom' });
  gsap.to(bars, { scaleY: 0, duration: .9, ease: 'expo.inOut', stagger: .06, delay: .05 });
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank' || /^https?:/.test(href) || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    gsap.set(bars, { transformOrigin: 'top' });
    gsap.to(bars, { scaleY: 1, duration: .7, ease: 'expo.inOut', stagger: .05, onComplete: () => location.href = href });
  });
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { offset: -20 });
  }));
}

/* ---------- live Jubail clock in the footer ---------- */
function clock(){
  const el = document.querySelectorAll('[data-clock]'); if (!el.length) return;
  const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' });
  const tick = () => el.forEach(e => e.textContent = f.format(new Date()) + ' AST'); tick(); setInterval(tick, 20000);
}

// each part runs on its own, so one failure (for example no WebGL on an old phone) never blanks the page
[crystal, cursor, nav, reveals, curtain, clock].forEach(f => { try { f(); } catch (e) { console.warn('core:', f.name, e); } });
window.__sharooqReady = true; document.documentElement.classList.remove("fallback");
addEventListener('load', () => ScrollTrigger.refresh());
export { gsap, ScrollTrigger, THREE };
