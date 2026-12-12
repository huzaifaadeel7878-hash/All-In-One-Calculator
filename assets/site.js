/* All In One Calculator: site-wide behaviour (theme, search, hero demo, contact form). */
(function () {
  var CONTACT_EMAIL = 'alinonecalculator@gmail.com'; /* replace with your real address */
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

  /* contact form: opens the visitor's email app, with a copy fallback */
  var form = document.getElementById('contact-form');
  if (form) {
    var out = document.getElementById('contact-out');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var name = v('c-n'), email = v('c-e'), topic = v('c-t'), msg = v('c-m');
      out.hidden = false; out.className = 'sent'; out.textContent = '';
      if (!name || !/^\S+@\S+\.\S+$/.test(email) || !msg) {
        var er = document.createElement('span'); er.className = 'err';
        er.textContent = 'Please fill in your name, a valid email and a message.'; out.appendChild(er); return;
      }
      var body = 'From: ' + name + ' <' + email + '>\n\n' + msg;
      function fallback() {
        out.textContent = '';
        var a = document.createElement('a');
        a.className = 'btn small'; a.textContent = 'Open in my email app';
        a.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(topic) + '&body=' + encodeURIComponent(body);
        var t = document.createElement('strong'); t.textContent = 'We could not send this automatically.';
        var p = document.createElement('span'); p.textContent = 'Press the button to send it from your email app, or copy it and email ' + CONTACT_EMAIL + '.';
        var pre = document.createElement('pre'); pre.textContent = 'Topic: ' + topic + '\n' + body;
        out.appendChild(t); out.appendChild(p); out.appendChild(pre); out.appendChild(a);
      }
      var btn = form.querySelector('button[type=submit]');
      /* opened as a local file: online sending is not possible, use the email app straight away */
      if (location.protocol === 'file:') { fallback(); return; }
      btn.disabled = true; out.textContent = 'Sending…';
      var ctl = ('AbortController' in window) ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      /* Sends the message straight to CONTACT_EMAIL through formsubmit.co (free). Falls back to the email app if it fails. */
      fetch('https://formsubmit.co/ajax/' + CONTACT_EMAIL, {
        method: 'POST', signal: ctl ? ctl.signal : undefined,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name: name, email: email, topic: topic, message: msg, _subject: 'New message: ' + topic, _replyto: email, _template: 'table', _captcha: 'false' })
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          clearTimeout(timer); btn.disabled = false;
          if (res.ok && String(res.j.success) !== 'false') {
            out.textContent = '';
            var t = document.createElement('strong'); t.textContent = 'Message sent. Thank you!';
            var p = document.createElement('span'); p.textContent = 'We will reply to ' + email + ' within two working days.';
            out.appendChild(t); out.appendChild(p); form.reset();
          } else { fallback(); }
        })
        .catch(function () { clearTimeout(timer); btn.disabled = false; fallback(); });
    });
  }
})();
