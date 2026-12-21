/* Alinonecalculator: site-wide behaviour (theme, search, hero demo, contact form). */
(function () {
  var root = document.documentElement;

  /* Use the new website name consistently in rendered text and document metadata. */
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  var textNode;
  while ((textNode = walker.nextNode())) {
    if (textNode.nodeValue.indexOf('All In One Calculator') !== -1) {
      textNode.nodeValue = textNode.nodeValue.replace(/All In One Calculator/g, 'Alinonecalculator');
    }
  }
  document.querySelectorAll('meta[content], title').forEach(function (element) {
    if (element.tagName === 'TITLE') element.textContent = element.textContent.replace(/All In One Calculator/g, 'Alinonecalculator');
    else if (element.hasAttribute('content')) element.setAttribute('content', element.getAttribute('content').replace(/All In One Calculator/g, 'Alinonecalculator'));
  });

  /* theme toggle: remembers the choice in this browser */
  var tb = document.getElementById('theme');
  if (tb) tb.addEventListener('click', function () {
    var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
    var next = dark ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* home: live grade demo */
  var hs = document.getElementById('hs');
  if (hs) {
    var num = document.getElementById('hero-num'), gr = document.getElementById('hero-grade');
    var letter = function (p) { return p >= 90 ? 'A' : p >= 80 ? 'B' : p >= 70 ? 'C' : p >= 60 ? 'D' : 'F'; };
    hs.addEventListener('input', function () { num.textContent = hs.value; gr.textContent = 'Grade: ' + letter(+hs.value); });
  }

  /* home: tool search */
  var q = document.getElementById('q');
  if (q) {
    var cards = [].slice.call(document.querySelectorAll('#tools .card'));
    var groups = [].slice.call(document.querySelectorAll('#tools [data-group]'));
    var none = document.getElementById('none');
    q.addEventListener('input', function () {
      var s = q.value.trim().toLowerCase(), shown = 0;
      cards.forEach(function (c) { var m = !s || c.dataset.s.indexOf(s) > -1; c.hidden = !m; if (m) shown++; });
      groups.forEach(function (g) { g.hidden = !g.querySelector('.card:not([hidden])'); });
      none.hidden = shown > 0;
    });
  }

  /* contact form: submit directly to Web3Forms without reloading the page */
  var form = document.getElementById('contact-form');
  if (form) {
    var out = document.getElementById('contact-out');
    function show(cls, title, text) {
      out.hidden = false; out.className = cls; out.textContent = '';
      var heading = document.createElement('strong'); heading.textContent = title; out.appendChild(heading);
      if (text) { var detail = document.createElement('span'); detail.textContent = text; out.appendChild(detail); }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('c-n').value.trim();
      var email = document.getElementById('c-e').value.trim();
      var message = document.getElementById('c-m').value.trim();

      if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) {
        show('sent', 'Please fill in your name, a valid email and a message.');
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      var originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Sending...';
      show('sent', 'Sending…');

      var data = new FormData(form);
      data.set('from_name', name);
      data.set('page', location.href);

      var ctl = ('AbortController' in window) ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);

      fetch(form.action, {
        method: 'POST',
        signal: ctl ? ctl.signal : undefined,
        headers: { 'Accept': 'application/json' },
        body: data
      }).then(function (response) {
        return response.json().catch(function () { return { success: false, message: 'The server returned an invalid response.' }; });
      }).then(function (result) {
        clearTimeout(timer);
        btn.disabled = false;
        btn.textContent = originalText;

        if (result && result.success) {
          show('sent', 'Message sent successfully.', 'Thank you! We will reply to ' + email + ' soon.');
          form.reset();
        } else {
          show('sent', 'Message could not be sent.', (result && result.message) ? ' ' + String(result.message) : ' Please try again.');
        }
      }).catch(function () {
        clearTimeout(timer);
        btn.disabled = false;
        btn.textContent = originalText;
        show('sent', 'Message could not be sent.', ' Please check your internet connection and try again.');
      });
    });
  }

  /* canonical: one preferred URL for the current page on the deployed HTTPS domain */
  if (location.protocol === 'https:' || location.protocol === 'http:') {
    var canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = location.origin + location.pathname;
  }

  /* site-wide brand icons (works on root, tool and blog pages) */
  var siteScript = document.querySelector('script[src*="assets/site.js"]');
  var faviconUrl = 'favicon.svg';
  var manifestUrl = 'site.webmanifest';
  if (siteScript) {
    var scriptUrl = new URL(siteScript.getAttribute('src'), location.href);
    var baseUrl = new URL('../', scriptUrl);
    faviconUrl = new URL('favicon.svg', baseUrl).href;
    manifestUrl = new URL('site.webmanifest', baseUrl).href;
  }
  function addIcon(rel, href, type, sizes) {
    var existing = document.querySelector('link[rel="' + rel + '"]');
    if (existing) existing.remove();
    var link = document.createElement('link');
    link.rel = rel;
    link.href = href;
    if (type) link.type = type;
    if (sizes) link.sizes = sizes;
    document.head.appendChild(link);
  }
  addIcon('icon', faviconUrl, 'image/svg+xml');
  addIcon('shortcut icon', faviconUrl, 'image/svg+xml');
  addIcon('apple-touch-icon', faviconUrl, 'image/svg+xml', '180x180');
  addIcon('manifest', manifestUrl);
})();