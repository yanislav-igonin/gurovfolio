# Gurovfolio

Static copy of the portfolio: plain HTML, CSS and one small JS file. No build step, no dependencies.

## Files

- `*.html` - English pages, `ru/*.html` - Russian pages
- `assets/style.css` - shared styles. Hand-written behaviour (parallax speeds, hover states, menu, cursor) is at the bottom
- `assets/<page>.css` - styles used by one or two pages
- `assets/site.js` - parallax, dragging, card hover, cursor, phone menu, checklist, videos
- `assets/img`, `assets/video`, `assets/fonts` - everything is self-hosted

The markup and the `framer-*` class names come from the original Framer export. Each text can appear up to three times in a page (desktop, tablet, phone), so change all of them.

## Run locally

    npx serve .

## Move to another domain

1. Put the new domain into `CNAME` (GitHub Pages), or delete the file on any other hosting.
2. Replace `https://gurovfolio.framer.website` (canonical, hreflang) and `https://gurov.h0b0.dev` (link previews) with the new domain in all HTML files.

Pages must be served from the domain root. `/about` has to open `about.html` (GitHub Pages, Cloudflare Pages and Netlify do this by default).
