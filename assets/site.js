/* All In One Calculator: site-wide behaviour (theme, search, hero demo, contact form). */
(function () {
  var CONTACT_EMAIL = 'alinakhan45610@gmail.com'; /* mailto fallback address */
  var WEB3FORMS_KEY = '60d1687a-de6d-484c-9e2e-4c0e13d2ff71'; /* Must be configured in Web3Forms for CONTACT_EMAIL. */
  var root = document.documentElement;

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

  /* contact form: Web3Forms only. Client's name, email, topic and message arrive in CONTACT_EMAIL. */
  var form = document.getElementById('contact-form');
  if (form) {
    var out = document.getElementById('contact-out');
    function show(cls, title, text) {
      out.hidden = false; out.className = cls; out.textContent = '';
      var t = document.createElement('strong'); t.textContent = title; out.appendChild(t);
      if (text) { var p = document.createElement('span'); p.textContent = text; out.appendChild(p); }
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var name = v('c-n'), email = v('c-e'), topic = v('c-t'), msg = v('c-m');
      if (!name || !/^\S+@\S+\.\S+$/.test(email) || !msg) { show('sent', 'Please fill in your name, a valid email and a message.'); return; }
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; show('sent', 'Sending…');

      function fail(text) {
        btn.disabled = false;
        var href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('[' + topic + '] from ' + name) +
          '&body=' + encodeURIComponent(msg + '\n\n— ' + name + ' (' + email + ')');
        out.hidden = false; out.className = 'sent'; out.textContent = '';
        var t = document.createElement('strong'); t.textContent = 'Message could not be sent. '; out.appendChild(t);
        if (text) out.appendChild(document.createTextNode(text + ' '));
        var a = document.createElement('a'); a.href = href; a.textContent = 'Open a draft to ' + CONTACT_EMAIL; out.appendChild(a);
        out.appendChild(document.createTextNode('. Your email app will open; press Send there to deliver it.'));
      }

      var ctl = ('AbortController' in window) ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
      fetch('https://api.web3forms.com/submit', {
        method: 'POST', signal: ctl ? ctl.signal : undefined,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: '[All In One Calculator] ' + topic + ' - from ' + name,
          from_name: name, name: name, email: email, topic: topic, message: msg, page: location.href
        })
      }).then(function (r) { return r.json(); })
        .then(function (j) {
          clearTimeout(timer);
          if (j && j.success) { btn.disabled = false; show('sent', 'Message submitted. Thank you!', 'We will reply to ' + email + ' within two working days.'); form.reset(); }
          else { fail((j && j.message) ? String(j.message) : ''); }
        })
        .catch(function () { clearTimeout(timer); fail('Check your internet connection.'); });
    });
  }
})();