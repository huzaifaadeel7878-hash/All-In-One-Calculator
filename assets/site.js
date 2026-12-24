/* Alinonecalculator: site-wide behaviour (theme, search, hero demo, contact form). */
(function () {
  var root = document.documentElement;

  var scriptElement = document.querySelector('script[src*="assets/site.js"]');
  var scriptUrl = scriptElement ? new URL(scriptElement.getAttribute('src'), location.href) : new URL('assets/site.js', location.href);
  var siteRoot = new URL('../', scriptUrl);
  function siteUrl(path) { return new URL(path, siteRoot).href; }

  /* Shared navigation and active section state. */
  var nav = document.querySelector('nav.main');
  if (nav) {
    var navLinks = [
      ['Home', 'index.html', 'home'],
      ['About Us', 'about.html', 'about'],
      ['Calculator', 'calculator/', 'calculator'],
      ['Blog', 'blog.html', 'blog'],
      ['FAQs', 'faq.html', 'faq'],
      ['Contact Us', 'contact.html', 'contact']
    ];
    var currentPath = location.pathname;
    var rootPath = siteRoot.pathname;
    var section = 'other';
    if (currentPath === rootPath || currentPath === new URL('index.html', siteRoot).pathname) section = 'home';
    else if (currentPath.indexOf(rootPath + 'calculator') === 0 || currentPath.indexOf(rootPath + 'tools/') === 0) section = 'calculator';
    else if (currentPath.indexOf(rootPath + 'blog') === 0) section = 'blog';
    else if (currentPath.indexOf(rootPath + 'about.html') === 0) section = 'about';
    else if (currentPath.indexOf(rootPath + 'faq.html') === 0) section = 'faq';
    else if (currentPath.indexOf(rootPath + 'contact.html') === 0) section = 'contact';
    nav.replaceChildren();
    navLinks.forEach(function (item) {
      var link = document.createElement('a');
      link.href = siteUrl(item[1]);
      link.textContent = item[0];
      if (section === item[2]) {
        link.className = 'on';
      }
      nav.appendChild(link);
    });
    var themeButton = document.createElement('button');
    themeButton.className = 'icon-btn theme-toggle';
    themeButton.id = 'theme';
    themeButton.type = 'button';
    themeButton.setAttribute('aria-label', 'Switch colour theme');
    nav.appendChild(themeButton);
  }

  /* Theme choice is shared by all pages and retained in this browser. */
  var tb = document.getElementById('theme');
  function isDark() { return root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; }
  function updateThemeButton() {
    if (!tb) return;
    var dark = isDark();
    tb.textContent = dark ? '☀' : '☾';
    tb.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    tb.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  updateThemeButton();
  if (tb) tb.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    updateThemeButton();
  });

  /* One source of truth for the Home and Calculator tool directories. */
  var catalog = [
    ['calc', 'Grade Calculator', 'Use our easy grader free online tool to calculate exam scores and find letter grades based on your marks. This online grader makes checking academic performance simple.', 'grade', 'A+'],
    ['calc', 'GPA Calculator', 'Calculate your GPA on a 4.0 scale using course grades and credit hours to understand your academic performance and track your educational progress.', 'gpa', '4.0'],
    ['calc', 'Percentage Calculator', 'Calculate percentage changes using an increase percentage calculator or find average values with an average percentage calculator for quick and reliable results.', 'percentage', '%'],
    ['calc', 'Tip Calculator', 'Calculate tips, divide restaurant bills, and find out how much each person should pay to make sharing expenses simple and convenient.', 'tip', '+%'],
    ['calc', 'Loan Calculator', 'Estimate monthly loan payments, calculate total interest, and understand the overall repayment amount to plan your borrowing and manage finances more effectively.', 'loan', 'Pmt'],
    ['calc', 'BMI Calculator', 'Calculate your Body Mass Index using your height and weight with our CDC BMI calculator to understand your BMI category and assess your weight range.', 'bmi', 'BMI'],
    ['calc', 'Discount Calculator', 'Find discounted prices by calculating discount price, estimate your savings, and compare original and reduced costs to make smarter purchasing decisions.', 'discount', '−%'],
    ['calc', 'Basic Calculator', 'Perform everyday mathematical calculations, including addition, subtraction, multiplication, and division, to solve simple number problems quickly and get accurate results.', 'basic', '±'],
    ['calc', 'Age Calculator', 'Find your exact age in years, months, and days using your date of birth with our age difference calculator for quick and easy results.', 'age', 'Age'],
    ['calc', 'Date Difference Calculator', 'Calculate the number of days, weeks, and months between two dates to track important events, plan schedules, and measure time intervals.', 'date', 'Δd'],
    ['calc', 'Interest Calculator', 'Calculate simple and compound interest to understand how savings grow or loan balances increase over time and make informed financial decisions.', 'interest', '%/yr'],
    ['calc', 'Average Calculator', 'Calculate the mean, median, minimum, maximum, and sum of numbers, or use an average time calculator to find average durations quickly.', 'average', 'x̄'],
    ['calc', 'Fuel Cost Calculator', 'Estimate fuel requirements and total travel costs based on journey distance and vehicle efficiency to plan trips and manage transportation expenses.', 'fuel', 'L'],
    ['converter', 'Length Converter', 'Convert between metres, feet, inches, miles, kilometres, and other common length units with our convert length online tool for quick and accurate measurement.', 'length', 'm'],
    ['converter', 'Mass Converter', 'Convert kilograms, pounds, ounces, stones, and other weight measurements with ease.', 'mass', 'kg'],
    ['converter', 'Temperature Converter', 'Convert temperatures between Celsius, Fahrenheit, and Kelvin.', 'temperature', '°'],
    ['converter', 'Area Converter', 'Use the area calculator to convert square metres, square feet, acres, hectares, and other area measurements.', 'area', 'm²'],
    ['converter', 'Volume Converter', 'Use the volume calculator to convert litres, gallons, cups, millilitres, and other volume measurements.', 'volume', 'L'],
    ['converter', 'Speed Converter', 'Convert speed measurements between kilometres per hour, miles per hour, knots, and metres per second.', 'speed', 'v'],
    ['converter', 'Data Converter', 'Convert between bytes, kilobytes, megabytes, gigabytes, terabytes, and binary data units.', 'data', 'GB'],
    ['converter', 'Time Converter', 'Convert seconds, minutes, hours, days, and years into different time units.', 'time', 's']
  ];
  var directory = document.getElementById('tools');
  if (directory) {
    directory.innerHTML = '<div class="wrap"><div class="sec-head"><div><p class="eyebrow">21 tools</p><h2>Find the Right Calculator for Your Needs</h2><p class="catalog-intro">Looking for a quick and reliable calculation? Explore our free online calculators and converters. From an online grader calculator to an area calculator, find the right tool for everyday needs.</p></div><input class="search" id="q" type="search" placeholder="Search tools..." aria-label="Search tools"></div><div class="catalog-group" data-group="calc"><div class="sec-head"><h2>Calculators</h2></div><div class="grid" data-cards="calc"></div></div><div class="catalog-group" data-group="converter"><div class="sec-head"><h2>Unit Converters</h2></div><div class="grid" data-cards="converter"></div></div><p class="empty" id="none" hidden>No tool matches that search. Try another word, or ask for it on the <a href="' + siteUrl('contact.html') + '">Contact Us page</a>.</p></div>';
    catalog.forEach(function (item) {
      var card = document.createElement('a');
      card.className = 'card';
      card.href = siteUrl('tools/' + item[3] + '.html');
      card.dataset.s = (item[1] + ' ' + item[2]).toLowerCase();
      var tile = document.createElement('span');
      tile.className = 'tile';
      tile.textContent = item[4];
      var title = document.createElement('h3');
      title.textContent = item[1];
      var description = document.createElement('p');
      description.textContent = item[2];
      card.append(tile, title, description);
      directory.querySelector('[data-cards="' + item[0] + '"]').appendChild(card);
    });
  }

  /* home: live grade demo */
  var hs = document.getElementById('hs');
  if (hs) {
    var num = document.getElementById('hero-num'), gr = document.getElementById('hero-grade');
    var letter = function (p) { return p >= 90 ? 'A' : p >= 80 ? 'B' : p >= 70 ? 'C' : p >= 60 ? 'D' : 'F'; };
    hs.addEventListener('input', function () { num.textContent = hs.value; gr.textContent = 'Grade: ' + letter(+hs.value); });
  }

  /* Home and Calculator page: tool search */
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

  /* Shared footer content and directory links. */
  var footer = document.querySelector('footer .wrap');
  if (footer) {
    var calculatorLinks = [
      ['Grade', 'grade'], ['GPA', 'gpa'], ['Percentage', 'percentage'], ['Tip', 'tip'], ['Loan', 'loan'], ['BMI', 'bmi'],
      ['Discount', 'discount'], ['Basic', 'basic'], ['Age', 'age'], ['Date Difference', 'date'], ['Interest', 'interest'],
      ['Average', 'average'], ['Fuel Cost', 'fuel']
    ];
    var converterLinks = [
      ['Length', 'length'], ['Mass', 'mass'], ['Temperature', 'temperature'], ['Area', 'area'], ['Volume', 'volume'],
      ['Speed', 'speed'], ['Data', 'data'], ['Time', 'time']
    ];
    function footerAnchors(items, toolLinks) {
      return items.map(function (item) {
        var href = toolLinks ? 'tools/' + item[1] + '.html' : item[1];
        return '<a href="' + siteUrl(href) + '">' + item[0] + '</a>';
      }).join('');
    }
    footer.innerHTML = '<div class="foot"><div><a class="brand" href="' + siteUrl('index.html') + '" style="padding:0"><span class="logo">=</span>All In One Calculator</a><p>All In One Calculator brings useful calculators and unit converters together in one place. Calculate, convert, and find answers quickly with free, simple, and easy-to-use online tools.</p></div><div><h3>Calculators</h3>' + footerAnchors(calculatorLinks, true) + '</div><div><h3>Converters</h3>' + footerAnchors(converterLinks, true) + '</div><div><h3>Company</h3>' + footerAnchors([['Blog', 'blog.html'], ['About', 'about.html'], ['FAQ', 'faq.html'], ['Contact', 'contact.html'], ['Privacy Policy', 'privacy.html'], ['Terms & Conditions', 'terms.html']], false) + '</div></div><div class="copy">© 2026 All In One Calculator. All rights reserved. Your numbers never leave your device.</div>';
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
  var faviconUrl = 'favicon.svg';
  var manifestUrl = 'site.webmanifest';
  faviconUrl = siteUrl('favicon.svg');
  manifestUrl = siteUrl('site.webmanifest');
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