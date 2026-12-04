# Vinothini S — Cinematic Developer Portfolio

A premium, animated personal portfolio for **Vinothini S**, an aspiring Java Full Stack Developer and Computer Science Engineering student.

Built with plain **HTML5, CSS3 and JavaScript** — no frameworks, no build step, no backend required.

## Preview locally

Open `index.html` in any modern browser, or serve the folder for a more realistic test:

```bash
cd portfolio
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
portfolio/
├── index.html              # All sections and markup
├── css/
│   └── style.css           # Theme tokens, layout, animations, responsive rules
├── js/
│   └── script.js           # Loader, particles, typing, reveals, copy-email, etc.
├── assets/
│   ├── images/
│   │   └── profile-monogram.svg
│   ├── icons/
│   │   └── favicon.svg
│   └── resume.pdf          # Resume generated from the details on this site
└── README.md
```

## Sections

Home · About Me · Technical Skills · Projects · Sports & Achievements · Drone Knowledge · Education · Contact

## Features

- Cinematic loading animation with curtain reveal
- Golden particle field with mouse interaction and a mouse-follow glow
- Glowing animated name, typing animation for the developer title
- Orbiting technology chips in the hero
- Glassmorphism cards with spotlight hover and subtle 3D tilt (project cards)
- Scroll-triggered reveals, animated counters, gold timeline that fills as you scroll
- Animated drone illustration and sports marquee
- Copy-to-clipboard email button with toast feedback
- Sticky navigation with scroll-spy, scroll progress bar and an animated mobile menu
- Fully responsive (mobile, tablet, desktop)
- Accessible: skip link, semantic landmarks, keyboard focus styles, ARIA labels, and full support for `prefers-reduced-motion`
- SEO: descriptive title and meta tags, Open Graph tags, JSON-LD `Person` data

## Customising

| What | Where |
| --- | --- |
| Colours | CSS variables at the top of `css/style.css` (`:root`) |
| Typing phrases | `phrases` array in `initTyping()` in `js/script.js` |
| Text, links, projects | `index.html` |
| Resume | Replace `assets/resume.pdf` with your own PDF (keep the same file name) |
| Profile picture | Replace `assets/images/profile-monogram.svg`, or swap the `<img>` in the About section for a photo |

### Notes on content

- The final-year project is shown as **50% completed / under development**, exactly as supplied.
- Skills have **no percentages**; only the levels you stated are shown (C: Basic, Python: Basic, Automation: Learning, Drone Knowledge: Basic).
- The Ad Blocker card includes a small **UI preview** (ON/OFF switch with a demo counter) for visual effect. The counter is a demonstration, not real statistics.
- The two education entries for the B.E. degree were merged into one timeline card showing CGPA 7.74 and 2023–2027 (Pursuing).
- Fonts (Playfair Display and Poppins) load from Google Fonts; sensible serif / sans-serif fallbacks are used if they are unavailable.

## Deploying

Because the site is fully static, it can be hosted for free on **GitHub Pages**, **Netlify**, **Vercel** or any static host. Upload the contents of the `portfolio/` folder and point the host at `index.html`.

Once you have a live URL, consider adding `<link rel="canonical">` and an `og:image` / `og:url` to the `<head>` of `index.html` for richer link previews.

## Links used

- GitHub profile: https://github.com/svinosekar80-prog
- Ad Blocker repository: https://github.com/svinosekar80-prog/Ad-Free-Goldshield
- LinkedIn: https://www.linkedin.com/in/vinothini-s-408064404/
- Email: svinosekar80@gmail.com
