# Sharooq Website · Build Plan

Started 2026-12-01. Served locally at http://localhost:5501 from this folder.

## The idea
A white, light-filled site where Sharooq's own equipment, crews and footage carry the story.
Visitors scroll *into* the work: equipment builds itself out of particles, the camera dives through the twelve services, pumps dewater a pit, a lance jets a tube bundle clean, a loaded trailer pulls out, and the Saudi flag flies over Jubail.
Real photos and real video only. No invented 3D machines.

## Sources of truth
| What | Where |
|---|---|
| Service names and scope | Flyer Rev4 (2026-11-04) |
| Capacities, history, Industrial Services detail | Sharooq Company Profile |
| Equipment photos | Company Profile pages 7 and 8, ISD photo set |
| Site footage | `01 New Trailer Edited/isd photos` and `M capture` |
| Field photos | `01 New Trailer Edited/Bilal share` |
| Logo | Official blue and orange mark, never white, never on a plate |

## Build order (hierarchy)

**A · Foundation**
1. Asset pipeline: copy (never move) photos and clips; cut equipment out of its background with OpenCV; compress clips to short silent loops with FFmpeg.
2. Design system: white paper base, ink black text, brand blue and orange as accents only. Fonts: Syne (display), DM Serif Display italic (voice), Hanken Grotesk (text), Geist Mono (labels), Reem Kufi (Arabic).
3. Scroll engine: Lenis smooth scroll with GSAP ScrollTrigger driving every scene.
4. Crystal background: a live WebGL layer of soft prismatic facets that ripples outward wherever the visitor clicks or touches.

**B · Home page, scene by scene**
5. Hero: our orange equipment assembled from thousands of particles. Click and it bursts apart, then pulls back together. It morphs generator → pump skid → boiler → hose reel → holding tank.
6. Proof strip: 16 years · ISO 9001, 14001, 45001 · three bases in Jubail · twelve service lines.
7. Deep dive: the camera flies forward through twelve service cards hung in 3D space, with a large counter for the card in view.
8. On site reel: a pinned horizontal run of real, muted, looping clips.
9. How it works, scroll-scrubbed: dewatering (pit drains, flow counts up), hydro jetting (deposit cleared, gauge to 40,000 psi), oil flushing and chemical cleaning (dirty loop runs clean).
10. Load and go: the trailer is loaded, then drives out across a Jubail skyline as you scroll.
11. Rental fleet: the cut-out equipment slides past with real capacity ranges from the profile.
12. Manpower and facilities: roles from the flyer over real crew photos.
13. Saudi owned: a waving Saudi flag rendered in WebGL, with the three Jubail addresses.
14. Clients wall and closing call to action.

**C · Inner pages**
15. Services (all twelve in depth), Equipment (fleet catalogue), Contact (offices, direct lines, map).

**D · Later, on Daud's go-ahead**
Leadership, project case studies, Arabic version, hosting and domain.

## Open checks before going public
- Client logos on a public site need each client's consent.
- Headcount: confirm before any staff figure appears (profile says 400, older document).
- Direct contact names and mobiles are taken from the flyer; confirm they should be public.
