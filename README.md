# Alinonecalculator

A plain HTML, CSS and JavaScript website. No build step or package installation is needed.

## Run locally

Open `index.html` in a browser, or serve this folder with any local static server. The published folder must contain `index.html` at its root.

## Project map

- `index.html`: home page and tool highlights
- `calculator/index.html`: searchable directory of all calculators and converters (`/calculator/`)
- `tools/`: calculator and converter pages
- `blog.html` and `blog/`: guides and articles
- `about.html`, `faq.html`, `contact.html`, `privacy.html`, `terms.html`, `404.html`: information and support pages
- `assets/style.css`: site styling and colour variables
- `assets/tools.js`: calculator and converter logic
- `assets/site.js`: theme toggle, search, and contact form
- `sitemap.xml`, `robots.txt`: search engine discovery files
- `ads.txt`: publisher authorization file, only needed after AdSense approval

## Launch checklist

### Before publishing

- [ ] Choose the final domain and decide which version is canonical (for example, `https://www.example.com` or `https://example.com`).
- [ ] Replace every `https://your-domain.com` placeholder in `sitemap.xml` and `robots.txt` with that exact HTTPS domain.
- [ ] Check that every public page is listed in `sitemap.xml`; do not list `404.html`.
- [ ] Review `privacy.html` and `terms.html` against the real site, hosting provider, contact form, and any advertising or analytics. They are templates, not legal advice.
- [ ] Confirm the contact email in `contact.html` and `CONTACT_EMAIL` in `assets/site.js` is `alinonecalculator@gmail.com`.
- [ ] In Web3Forms, configure and verify the destination inbox for the access key in `assets/site.js`. The email address in this code only controls the `mailto:` fallback; it does not change the provider's destination.
- [ ] After deployment, submit the contact form from a normal browser. Check the Web3Forms dashboard and the destination inbox's spam folder. A success message means the provider accepted the submission; check provider delivery status if the email is missing.
- [ ] Check page titles, descriptions, links, and spelling. The site currently offers a GPA calculator, not a CGPA or tax calculator; avoid advertising unavailable tools.
- [ ] If applying for AdSense, wait for approval before adding its script or replacing the ad placeholders.

### Publish

- [ ] Deploy the entire project folder to a static host such as Netlify, Cloudflare Pages, or GitHub Pages. No build command is required; set the publish directory to the project root.
- [ ] Connect the custom domain using the host's DNS instructions and enable HTTPS.
- [ ] Confirm the home page and a few nested URLs load directly, including a tool page and a blog article. Confirm the host serves `404.html` for missing pages.

### After publishing

- [ ] Test every calculator and converter with a known example; check navigation, search, theme toggle, and the contact form.
- [ ] Check the live site on a phone and desktop. Look for horizontal overflow, broken links, missing fonts, and browser-console errors.
- [ ] Open `https://YOUR-DOMAIN/robots.txt` and `https://YOUR-DOMAIN/sitemap.xml` and confirm neither contains `your-domain.com`.
- [ ] Add the site to Google Search Console and submit `https://YOUR-DOMAIN/sitemap.xml`.
- [ ] If AdSense approves the site, add the provided script at each `ADSENSE` marker, replace the placeholder ad boxes with the provided ad units, and replace the example line in `ads.txt` with the exact publisher line AdSense supplies.

## AdSense notes

Do not publish example publisher IDs. Only use the script, ad units, and `ads.txt` line provided in your AdSense account after approval. Keep the privacy policy accurate for any ads, cookies, or analytics you enable.
