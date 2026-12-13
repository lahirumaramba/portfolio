# lahirumaramba.com

Personal portfolio of Lahiru Maramba — DIY hardware builds, local-AI companions, smart-glasses prototyping, and HCI research.

## Architecture

Zero-dependency static HTML/CSS/JS site hosted directly on GitHub Pages (`.nojekyll`, no build step, no package dependencies).

- `index.html` — Homepage with interactive DIY hardware spotlight, earlier case studies, publications, and bio
- `projects/` — Individual case study pages
- `assets/css/optics.css` — Shared stylesheet
- `assets/images/` — Project photography and favicon
- `CNAME` — Custom domain (`lahirumaramba.com`)

## Local Preview

```bash
python3 -m http.server 8000
```
