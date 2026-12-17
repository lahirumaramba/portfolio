# lahirumaramba.com

Personal portfolio of Lahiru Maramba: Firebase Admin SDKs, DIY hardware builds, local-AI companions, smart-glasses prototyping, and HCI research.

## Architecture

Zero-dependency static HTML/CSS/JS site hosted directly on GitHub Pages (`.nojekyll`, no build step, no package dependencies).

- `index.html` - Homepage with a reverse-chronological dual timeline (work and featured side projects), publications, and patent
- `side-projects.html` - Filterable archive of side projects grouped by year
- `projects/` - Individual case study pages
- `assets/css/optics.css` - Shared stylesheet
- `assets/images/` - Project photography and favicon
- `CNAME` - Custom domain (`lahirumaramba.com`)

## Local Preview

```bash
python3 -m http.server 8000
```
