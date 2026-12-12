# All In One Calculator

A plain HTML, CSS and JavaScript website. No build step is needed to run it.

## Open it on your computer
Unzip the folder and double-click `index.html`.

## Folder map
- `index.html`: home page
- `blog.html` and `blog/`: blog list and articles
- `tools/`: one page for each of the 21 calculators and converters
- `about.html`, `faq.html`, `contact.html`, `privacy.html`, `terms.html`, `404.html`
- `assets/style.css`: all styling and colours (see the `:root` block at the top)
- `assets/tools.js`: the logic of every tool
- `assets/site.js`: theme button, search, contact form. Put your real email in the first line.
- `sitemap.xml`, `robots.txt`, `ads.txt`: for search engines and ads

## Put it online (free)
Drag the whole folder to Netlify Drop (app.netlify.com/drop), Cloudflare Pages or GitHub Pages.

## Before you go live

1. Replace `https://your-domain.com` in `sitemap.xml` and `robots.txt` with your real address.
2. Have `privacy.html` and `terms.html` reviewed. They are templates.

## Add Google AdSense
1. Apply at adsense.google.com with your live domain. Sites with real content and Privacy and Terms pages are approved more easily.
2. When approved, paste the AdSense `<script>` tag where each page head says `ADSENSE`.
3. Replace each `<div class="ad ...">` box with the `<ins class="adsbygoogle">` unit AdSense gives you.
4. Put the line AdSense gives you into `ads.txt`.
