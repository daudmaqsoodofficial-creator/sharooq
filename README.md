# Sharooq Al Jubail · Website

Four-page, scroll-driven marketing site for **Sharooq Al Jubail International General Contracting Est.**
Built to replace the current site at **sharooqaljubail.com**.

| | |
|---|---|
| Pages | `index.html` (home), `services.html`, `equipment.html`, `contact.html` |
| Stack | Plain HTML, CSS and JavaScript modules. **No build step, no framework, no Node needed.** |
| Libraries | Shipped locally in `assets/vendor/`: GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13, three.js 0.160.0 |
| Fonts | Google Fonts: Syne, DM Serif Display, Hanken Grotesk, Geist Mono, Reem Kufi |
| Size | About 17 MB of assets, of which 8 MB is site video. Videos load only when they come into view. |
| History | Every change is a git commit in this folder (`git log`). |

---

## Run it locally

Any static web server works. From this folder:

```bash
python -m http.server 5501
```

Then open http://localhost:5501. Opening `index.html` directly from disk will **not** work, because the JavaScript modules need an http server.

## Deploy

1. Upload everything **except** these folders and files, which are source material only:
   `archive/`, `Source Film (nt122)/`, `Sharooq All Equipment Photos/`, `.git/`, `PLAN.md`, `README.md`.
2. Serve over HTTPS. No server-side code is required.
3. Recommended response headers: long cache (`Cache-Control: public, max-age=31536000, immutable`) on `assets/`, short cache on the four `.html` pages.
4. Make sure `.webp`, `.mp4` and `.js` (as `text/javascript`) are served with correct MIME types. Most hosts do this already.
5. Add redirects from the old site's URLs to the new pages so search rankings carry over.

## File map

```
index.html            home: hero, 24-card fly-through, site footage, 7 process explainers, convoy, fleet, crew, KSA, clients
services.html         all 12 service lines in depth (content rendered from assets/js/pages.js)
equipment.html        rental catalogue with filters (from assets/js/pages.js)
contact.html          offices, direct contacts, map, enquiry form
assets/css/site.css   layout and components (base theme: white paper)
assets/css/theme-stone.css  current colour theme, layered over site.css; also card glare and letter styles
assets/js/core.js     shared engine: smooth scroll, crystal background, cursor, nav, reveals, page transitions
assets/js/fx.js       page dot swarm, landing letters, card glare and corner sparks
assets/js/home.js     everything on the home page
assets/js/pages.js    services, equipment and contact pages
assets/vendor/        third-party libraries, pinned versions
assets/cut/           equipment cut-outs (transparent WebP)
assets/img/, photo/   service and site photographs (WebP)
assets/video/         short silent site clips (H.264 MP4) with poster frames
assets/clients/       client logos
assets/flag/          flag of Saudi Arabia (SVG)
assets/credits/       licence record for every image not owned by Sharooq
```

## Where to change content

| What | File | Look for |
|---|---|---|
| Hero machines and captions | `assets/js/home.js` | `const MACHINES` |
| Fly-through cards (12 services + 12 industrial) | `assets/js/home.js` | `const SERVICES` |
| Convoy photos and logo decals | `assets/js/home.js` | `const RIGS` |
| Rental fleet strip on home | `assets/js/home.js` | `const FLEET` |
| Client logos | `assets/js/home.js` | `const CLIENTS` (file names in `assets/clients/`) |
| Services page text | `assets/js/pages.js` | `const SVC` |
| Equipment catalogue | `assets/js/pages.js` | `const EQ` |
| Addresses, phones, emails | the four `.html` files | search for `Building 8036` or `+966` |
| Colours | `assets/css/theme-stone.css` | `:root` |

To return to the white theme, delete the `theme-stone.css` `<link>` line in the four pages.

## Behaviour notes

* `prefers-reduced-motion` is respected: animation stops and content shows statically.
* On phones (under 760 px) the layout stacks, the custom cursor is off and the particle counts drop.
* The enquiry form opens the visitor's email app addressed to `info@sharooqaljubail.com`; nothing is stored. Replace with a server endpoint or form service if submissions should be logged.
* Every process explainer is scroll-scrubbed: dewatering, hydro jetting, oil flushing, chemical cleaning, hydrotesting, decontamination, tank neutralisation. Readings marked "illustrative" are example values, not test data.

## Before going live (owner sign-off)

- [ ] Written consent from each client whose logo appears (`assets/clients/`).
- [ ] Confirm the two direct contacts on `contact.html` may be published.
- [ ] Confirm the current headcount before adding any staff figure.
- [ ] Decide on analytics (and a cookie notice if required).
- [ ] Add a social share image (`og:image`) and favicon set.
- [ ] Submit `sitemap.xml` in Google Search Console.
- [ ] Test on iPhone Safari, Android Chrome, and desktop Chrome, Edge and Safari.

## Image rights

* Photographs of Sharooq equipment, sites and crews: owned by Sharooq Al Jubail.
* Third-party images used: see `assets/credits/image-credits.json`. All are CC0, public domain or Pexels licence (free commercial use, no attribution required). Edits made are listed per image.
* Libraries: GSAP (free for commercial use under the GSAP standard licence), Lenis (MIT), three.js (MIT).
