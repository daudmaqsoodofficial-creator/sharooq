import { gsap, ScrollTrigger, lenis, pic } from './core.js';

const $ = s => document.querySelector(s);

/* ---------- Services: content from Flyer Rev4 and the Company Profile ---------- */
const SVC = [
  ['civil', 'Civil Works', 'img', 'img/01-civil.webp', 'Building and plant civil works, from new foundations to keeping an ageing site sound.',
    ['Preventive and corrective maintenance', 'Foundations', 'Concrete', 'Masonry', 'Finishes', 'Building rehabilitation', 'Landscaping']],
  ['manpower', 'Manpower Solutions', 'img', 'img/02-manpower.webp', 'Trade-tested people mobilised with PPE, certificates and a supervisor. Short shutdowns or long contracts.',
    ['Engineers', 'Technicians', 'Machine operators', 'Skilled labour', 'LV and HV drivers', 'QA and QC personnel', 'Fabricators and welders']],
  ['facility', 'Facility Management', 'img', 'img/03-facility.webp', 'Soft services that keep offices, camps and plant buildings clean, stocked and running.',
    ['Janitorial services', 'Housekeeping', 'Hospitality', 'Pantry management', 'Waste management']],
  ['mep', 'MEP Services', 'img', 'img/04-mep.webp', 'Mechanical, electrical and plumbing installation and maintenance, plus firefighting systems.',
    ['HVAC and building management systems', 'MDB, SMDB, circuit breakers, illuminance', 'PPR and HDPE plumbing', 'Fire sprinkler pumps and extinguishers']],
  ['hydraulic', 'Hydraulic Repair Services', 'img', 'img/05-hydraulic.webp', 'Diagnosis, repair and replacement for hydraulic circuits on plant and mobile equipment.',
    ['Low and high pressure hoses', 'Power packs', 'Cylinders', 'Pumps', 'Motors', 'Valves']],
  ['scaffolding', 'Scaffolding Works', 'img', 'img/06-scaffolding.webp', 'Erected, inspected and tagged access for maintenance, shutdowns and construction.',
    ['Ring-lock systems', 'Cup-lock scaffolding', 'Aluminium scaffolds', 'Suspended scaffolding']],
  ['steel', 'Steel Fabrication', 'video', 'video/weld.mp4', 'Shop and site fabrication in carbon and stainless steel.',
    ['Structural frames, columns, beams, pipe racks', 'Process piping: vessels, tanks, spools, silos', 'Stainless and carbon steel', 'Sheet metal, ducting, enclosures', 'Safety guards']],
  ['trading', 'Industrial Material Trading', 'img', 'img/08-trading.webp', 'Spares and consumables sourced to specification and delivered to site.',
    ['Mechanical and rotary parts', 'Electrical and instrumentation', 'Hydraulic and pneumatic parts', 'Valves, flow controllers, fasteners', 'Civil structural material', 'Site consumables, tools and safety items']],
  ['heavy', 'Heavy Equipment Rental', 'video', 'video/forklift.mp4', 'Construction and lifting equipment, with operators or on dry hire.',
    ['Loaders and graders', 'Forklifts and cranes', 'Trucks and trailers', 'Rollers and excavators'], 'All the heavy equipment used for construction works, with service or on rental basis.'],
  ['tanker', 'Tanker Services', 'video', 'video/tanker.mp4', 'Liquid haulage and vacuum services anywhere in the Kingdom.',
    ['Vacuum tanker · 12 to 22 m³', 'Super sucker', 'Water tanker · 15 to 30 t', 'Diesel tanker · 5 to 15 t'], 'Vehicles are third party approved and designed for hazardous workplaces.'],
  ['shutdown', 'Shutdown Equipment Rentals', 'video', 'video/steam.mp4', 'The temporary plant a turnaround needs, delivered, commissioned and supported.',
    ['Pumps · 5 to 500 m³/hr', 'Steam boilers · 2 to 6 t/hr', 'Compressors · 185 to 1500 cfm', 'Diesel generators · 50 to 500 kVA', 'Holding tanks · 5 to 80 m³', 'Tower lights · 6 kW', 'Nitrogen generators']],
  ['industrial', 'Industrial Services', 'video', 'video/jet.mp4', 'Specialist cleaning, flushing and testing, run by chemical engineers and chemists on site.',
    ['Chemical cleaning: piping, boilers, vessels, exchangers', 'Oil flushing: compressors, seal oil, turbines', 'Hydro jetting to 40,000 psi, hydro milling, lancing', 'Disinfection: fire water, ducts, potable water, chillers', 'Dewatering: centrifugal 100 to 800 m³/hr', 'Decontamination: LEL, H₂S, pyrophoric', 'Chemical handling: acids, alkalis, DMDS, solvents', 'Hydrotesting 300 to 4,000 psi', 'Tank neutralisation without manway entry'],
    'On-site particle counter to NAS 1638 and ISO 4406. On-site water laboratory for pH, TDS, COD, BOD, chlorides, E. coli and TSS.'],
];
function services(){
  const list = $('#svcList'); if (!list) return;
  list.innerHTML = SVC.map((s, i) => `<article class="svc" id="${s[0]}">
    <div class="svc-media glare">${s[2] === 'video'
      ? `<video muted loop playsinline preload="none" data-src="assets/${s[3]}" poster="assets/${s[3].replace('.mp4', '.jpg')}" data-parallax></video>`
      : `<img src="${pic('assets/' + s[3])}" alt="${s[1]}" loading="lazy" data-parallax>`}<span class="num">${String(i + 1).padStart(2, '0')}</span></div>
    <div><p class="tag"><b>${String(i + 1).padStart(2, '0')}</b>${i < 6 ? 'Contracting services' : i < 11 ? 'Equipment and supply' : 'Industrial services division'}</p>
      <h2>${s[1]}</h2><p class="lede">${s[4]}</p><ul>${s[5].map(b => `<li>${b}</li>`).join('')}</ul>${s[6] ? `<p class="note">${s[6]}</p>` : ''}</div></article>`).join('');
  const idx = $('#svcIndex');
  idx.innerHTML = SVC.map((s, i) => `<a href="#${s[0]}">${String(i + 1).padStart(2, '0')} ${s[1]}</a>`).join('');
  idx.querySelectorAll('a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lenis.scrollTo(a.getAttribute('href'), { offset: -150 }); }));
  list.querySelectorAll('.svc').forEach((sec, i) => {
    ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: st => {
      if (!st.isActive) return;
      idx.querySelectorAll('a').forEach((a, k) => a.classList.toggle('on', k === i));
      const on = idx.children[i]; idx.scrollTo({ left: on.offsetLeft - 40, behavior: 'smooth' });
    }});
    gsap.from(sec.querySelectorAll('h2, .lede, li, .note'), { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: sec, start: 'top 75%' } });
    gsap.from(sec.querySelector('.svc-media'), { clipPath: 'inset(12% 12% 12% 12% round 20px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 80%' } });
    const m = sec.querySelector('[data-parallax]'); gsap.fromTo(m, { yPercent: -9 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: sec, scrub: true } });
  });
}

/* ---------- Equipment catalogue: capacity ranges from the Company Profile ---------- */
const EQ = [
  ['pump', 'cut', 'skid-open', 'Engine driven pump set', '100 to 800 m³/hr', 'Centrifugal, dewatering duty'],
  ['pump', 'cut', 'diesel-unit', 'Diesel pump unit', 'Auto start', 'Fuel tank and controller on the skid'],
  ['pump', 'cut', 'pump-red', 'Centrifugal pump skid', '4,550 kg', 'Electric drive, lifting frame'],
  ['pump', 'cut', 'pump-cart', 'Pneumatic pump cart', '5 to 500 m³/hr', 'Diaphragm transfer, wheeled'],
  ['pump', 'photo', 'diaphragm-pump', 'Air operated diaphragm pump', 'Chemical duty', 'Acids, alkalis, slurries'],
  ['pump', 'photo', 'blue-pumps', 'Towable pump sets', 'Quick hook-up', 'Trailer mounted'],
  ['pump', 'photo', 'trailer-unit', 'Trailer mounted pump unit', 'Mobile', 'Road towable to site'],
  ['steam', 'cut', 'boiler', 'Steam boiler', '2 to 6 t/hr', 'Fire tube, skid mounted'],
  ['tank', 'cut', 'holding-tank', 'Holding tank', '5 to 80 m³', 'Holding and circulation'],
  ['tank', 'photo', 'iso-tank', 'ISO tank', 'Holding', 'Framed, stackable'],
  ['tank', 'photo', 'tank-open', 'Open top tank', 'Settling', 'Dewatering and wash water'],
  ['power', 'cut', 'tower-light', 'Tower light', '6 kW', 'Night operations'],
  ['power', 'type', '⚡', 'Diesel generators', '50 to 500 kVA', 'Prime and standby power'],
  ['power', 'type', '◎', 'Air compressors', '185 to 1500 cfm', 'Diesel, towable'],
  ['fleet', 'cut', 'tanker-vac', 'Vacuum tanker', '12 to 22 m³', 'Third party approved'],
  ['fleet', 'type', '◐', 'Water tanker', '15 to 30 t', 'Site water supply'],
  ['fleet', 'type', '◑', 'Diesel tanker', '5 to 15 t', 'Fuel delivery on site'],
  ['fleet', 'cut', 'truck-crane', 'Boom truck', 'Lift and haul', 'Truck mounted crane'],
  ['fleet', 'cut', 'truck-load', 'Low-bed trailer', 'Heavy haul', 'Equipment mobilisation'],
  ['fleet', 'photo', 'forklift', 'Forklift', 'Yard and site', 'With operator'],
  ['shop', 'photo', 'filters', 'Filter housings', 'Oil flushing', 'Stainless, multi-bag'],
  ['shop', 'photo', 'welding-set', 'Welding sets', 'Fabrication', 'MIG and stick'],
  ['shop', 'cut', 'container', 'Site container', 'Office or store', 'With stairs and door'],
];
function equipment(){
  const cat = $('#cat'); if (!cat) return;
  cat.innerHTML = EQ.map((e, i) => `<article class="item" data-f="${e[0]}" data-cursor="${e[3]}">
    <span class="k">№ ${String(i + 1).padStart(2, '0')}</span>
    <div class="ph ${e[1] === 'photo' ? 'photo' : ''}">${e[1] === 'type'
      ? `<span style="font:400 italic 120px/1 var(--voice);color:var(--sun)">${e[2]}</span>`
      : `<img src="${pic(`assets/${e[1] === 'cut' ? 'cut' : 'photo'}/${e[2]}.webp`)}" alt="${e[3]}" loading="lazy">`}</div>
    <h3>${e[3]}</h3><div class="rg">${e[4]}</div><p>${e[5]}</p></article>`).join('');
  const items = [...cat.children];
  gsap.from(items, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: cat, start: 'top 85%' } });
  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $('#filters').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    gsap.to(items, { opacity: 0, y: 20, duration: .2, onComplete: () => {
      items.forEach(it => it.classList.toggle('hide', f !== 'all' && it.dataset.f !== f));
      gsap.to(items.filter(it => !it.classList.contains('hide')), { opacity: 1, y: 0, duration: .6, ease: 'expo.out', stagger: .04 });
      ScrollTrigger.refresh();
    }});
  });
  // tilt each card toward the pointer
  items.forEach(it => {
    it.addEventListener('pointermove', e => { const r = it.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(it, { rotateY: x * 8, rotateX: -y * 8, transformPerspective: 800, duration: .5 }); });
    it.addEventListener('pointerleave', () => gsap.to(it, { rotateY: 0, rotateX: 0, duration: .8, ease: 'expo.out' }));
  });
}

/* ---------- Contact form: opens the visitor's email app, stores nothing ---------- */
function form(){
  const f = $('#quote'); if (!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault(); const d = new FormData(f);
    const subject = `Enquiry: ${d.get('service')} · ${d.get('company') || d.get('name')}`;
    const body = `${d.get('msg')}\n\nName: ${d.get('name')}\nCompany: ${d.get('company')}\nService: ${d.get('service')}`;
    location.href = `mailto:info@sharooqaljubail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

/* ---------- lazy videos ---------- */
function videos(){
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting){ if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '200px' });
  document.querySelectorAll('video[data-src]').forEach(v => io.observe(v));
}

services(); equipment(); form(); videos();
ScrollTrigger.refresh();
