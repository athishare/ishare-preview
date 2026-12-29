// iSHARE — small progressive enhancements. The site works without this file.
(function () {
  var header = document.querySelector('[data-header]');
  var nav = document.querySelector('[data-nav]');
  var toggle = document.querySelector('[data-menu-toggle]');
  var mobile = window.matchMedia('(max-width: 1023.98px)');

  // Header shadow once the page scrolls
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', open);
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    // keep Tab inside the full-screen menu: the page behind it is not reachable while it is open
    document.querySelectorAll('main, .site-footer').forEach(function (el) { el.inert = open; });
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    // desktop: Escape closes the open sub-menu, also one shown by hover, and focus goes back to its toggle
    var a = document.activeElement, sub = a && a.closest && a.closest('.sub');
    if (sub && !mobile.matches) sub.closest('.nav-item').querySelector('[data-sub-toggle]').focus();
    document.querySelectorAll('.nav-item.has-sub:hover').forEach(function (li) {
      li.classList.add('is-dismissed');
      li.addEventListener('mouseleave', function () { li.classList.remove('is-dismissed'); }, { once: true });
    });
    closeSubs();
  });
  mobile.addEventListener('change', function () { setMenu(false); closeSubs(); });

  // Sub menus (accordion on mobile, click-to-open on desktop in addition to hover)
  function closeSubs(except) {
    document.querySelectorAll('.nav-item.is-open').forEach(function (li) {
      if (li === except) return;
      li.classList.remove('is-open');
      li.querySelector('[data-sub-toggle]').setAttribute('aria-expanded', 'false');
    });
  }
  document.querySelectorAll('[data-sub-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.closest('.nav-item');
      var open = !li.classList.contains('is-open');
      if (!mobile.matches) closeSubs(li);
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', function (e) { if (!mobile.matches && !e.target.closest('.nav-item')) closeSubs(); });
  // desktop: with JavaScript the sub-menu follows its toggle (CSS no longer opens it on focus),
  // so close it once keyboard focus leaves the menu item
  document.querySelectorAll('.nav-item.has-sub').forEach(function (li) {
    li.addEventListener('focusout', function (e) {
      if (!mobile.matches && li.classList.contains('is-open') && !li.matches(':hover') && !(e.relatedTarget && li.contains(e.relatedTarget))) closeSubs();
    });
  });

  // Step timeline (pages with body.has-step-timeline): the numbered steps become nodes on a
  // line; choosing a node (click, arrow keys or the arrow buttons) shows that step's text.
  // Without JavaScript the plain numbered list stays.
  document.querySelectorAll('.has-step-timeline .stack > .steps').forEach(function (ol, n) {
    var items = Array.prototype.slice.call(ol.children);
    if (items.length < 2) return;
    var nl = document.documentElement.lang === 'nl';
    var word = nl ? 'Stap ' : 'Step ';
    var wrap = document.createElement('div');
    wrap.className = 'step-tl';
    wrap.style.setProperty('--n', items.length);
    var track = document.createElement('div');
    track.className = 'step-tl-track';
    track.setAttribute('role', 'tablist');
    track.setAttribute('aria-label', nl ? 'Stappen' : 'Steps');
    var fill = document.createElement('span');
    fill.className = 'step-tl-fill';
    fill.setAttribute('aria-hidden', 'true');
    track.appendChild(fill);
    var panels = document.createElement('div');
    var tabs = [];
    items.forEach(function (li, i) {
      var b = li.querySelector('b');
      var id = 'step-tl-' + n + '-' + i;
      var t = document.createElement('button');
      t.type = 'button';
      t.className = 'step-tl-tab';
      t.id = id + '-tab';
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', id);
      var num = document.createElement('span');
      num.className = 'step-tl-num';
      num.textContent = i + 1;
      var label = document.createElement('span');
      label.className = 'step-tl-label';
      label.textContent = b ? b.textContent.replace(/[.:]\s*$/, '') : word + (i + 1);
      t.appendChild(num);
      t.appendChild(label);
      var p = document.createElement('div');
      p.className = 'step-tl-panel';
      p.id = id;
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-labelledby', t.id);
      var kicker = document.createElement('span');
      kicker.className = 'step-tl-kicker';
      kicker.textContent = word + (i + 1) + (nl ? ' van ' : ' of ') + items.length;
      p.appendChild(kicker);
      while (li.firstChild) p.appendChild(li.firstChild);
      track.appendChild(t);
      panels.appendChild(p);
      tabs.push(t);
    });
    var navEl = document.createElement('div');
    navEl.className = 'carousel-nav';
    function arrow(dir, text, aria) {
      var a = document.createElement('button');
      a.type = 'button';
      a.className = 'carousel-btn';
      a.textContent = text;
      a.setAttribute('aria-label', aria);
      a.addEventListener('click', function () { select(cur + dir); });
      navEl.appendChild(a);
      return a;
    }
    var cur = 0;
    var prev = arrow(-1, '←', nl ? 'Vorige stap' : 'Previous step');
    var next = arrow(1, '→', nl ? 'Volgende stap' : 'Next step');
    function select(i, focus) {
      i = Math.max(0, Math.min(tabs.length - 1, i));
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-done', j < i);
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      wrap.style.setProperty('--p', i / (tabs.length - 1));
      prev.disabled = i === 0;
      next.disabled = i === tabs.length - 1;
      cur = i;
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, j) { t.addEventListener('click', function () { select(j); }); });
    track.addEventListener('keydown', function (e) {
      var k = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      select(k, true);
    });
    wrap.appendChild(track);
    wrap.appendChild(panels);
    wrap.appendChild(navEl);
    ol.parentNode.replaceChild(wrap, ol);
    select(0);
  });

  // Compare explorer (pages with body.has-compare-explorer): a comparison table becomes a list
  // of the first-column names as tabs; choosing one (click or arrow keys) shows the other
  // columns for that row as coloured boxes. Without JavaScript the plain table stays.
  document.querySelectorAll('.has-compare-explorer table.compare').forEach(function (table, n) {
    var heads = Array.prototype.map.call(table.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
    if (rows.length < 2 || heads.length < 2) return;
    var wrap = document.createElement('div');
    wrap.className = 'cmp';
    var list = document.createElement('div');
    list.className = 'cmp-list';
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', heads[0]);
    list.setAttribute('aria-orientation', 'vertical');
    var listHead = document.createElement('p');
    listHead.className = 'cmp-head';
    listHead.setAttribute('aria-hidden', 'true');
    listHead.textContent = heads[0];
    var panels = document.createElement('div');
    panels.className = 'cmp-panels';
    var tabs = [];
    rows.forEach(function (tr, i) {
      var cells = tr.children;
      var id = 'cmp-' + n + '-' + i;
      var t = document.createElement('button');
      t.type = 'button';
      t.className = 'cmp-tab';
      t.id = id + '-tab';
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', id);
      t.textContent = cells[0].textContent.trim();
      var p = document.createElement('div');
      p.className = 'cmp-panel';
      p.id = id;
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-labelledby', t.id);
      var name = document.createElement('h3');
      name.className = 'cmp-name';
      name.textContent = t.textContent;
      p.appendChild(name);
      var boxes = document.createElement('div');
      boxes.className = 'cmp-boxes';
      for (var c = 1; c < cells.length; c++) {
        var box = document.createElement('div');
        box.className = 'cmp-box cmp-box-' + c;
        var label = document.createElement('p');
        label.className = 'cmp-label';
        label.textContent = heads[c] || '';
        var text = document.createElement('p');
        text.className = 'cmp-text';
        text.innerHTML = cells[c].innerHTML;
        box.appendChild(label);
        box.appendChild(text);
        boxes.appendChild(box);
      }
      p.appendChild(boxes);
      list.appendChild(t);
      panels.appendChild(p);
      tabs.push(t);
    });
    var cur = 0;
    function select(i, focus) {
      i = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      cur = i;
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, j) { t.addEventListener('click', function () { select(j); }); });
    list.addEventListener('keydown', function (e) {
      var k = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      select(k, true);
    });
    var side = document.createElement('div');
    side.className = 'cmp-side';
    side.appendChild(listHead);
    side.appendChild(list);
    wrap.appendChild(side);
    wrap.appendChild(panels);
    table.parentNode.replaceChild(wrap, table);
    select(0);
  });

  // Step guide (pages with body.has-step-guide): the numbered step cards ("01", "Name: text")
  // become a six-stop route in the brand colours. Choosing a stop (click, arrow keys, or the
  // Previous / Next buttons) shows that step; the line fills up to it. Without JavaScript the
  // plain cards stay.
  document.querySelectorAll('.has-step-guide main .cards').forEach(function (cards, n) {
    var items = Array.prototype.slice.call(cards.children);
    if (items.length < 3 || !items.every(function (li) { return /^\d+$/.test((li.querySelector('.card-title') || {}).textContent ? li.querySelector('.card-title').textContent.trim() : ''); })) return;
    var nl = (document.documentElement.lang || '').indexOf('nl') === 0;
    var T = nl ? { step: 'Stap', of: 'van', prev: 'Vorige', next: 'Volgende' } : { step: 'Step', of: 'of', prev: 'Previous', next: 'Next' };
    var heading = cards.parentNode.querySelector('.h2');
    var wrap = document.createElement('div');
    wrap.className = 'route';
    var track = document.createElement('div');
    track.className = 'route-track';
    track.setAttribute('role', 'tablist');
    if (heading) track.setAttribute('aria-label', heading.textContent.trim());
    var line = document.createElement('span');
    line.className = 'route-line';
    line.setAttribute('aria-hidden', 'true');
    line.innerHTML = '<span class="route-fill"></span>';
    track.appendChild(line);
    var panels = document.createElement('div');
    panels.className = 'route-panels';
    wrap.style.setProperty('--route-n', items.length);
    var tabs = [];
    items.forEach(function (li, i) {
      var num = li.querySelector('.card-title').textContent.trim();
      var p = li.querySelector('.card-body > p');
      var full = p ? p.innerHTML.trim() : '';
      var cut = full.indexOf(':');
      var name = cut > 0 && cut < 80 ? full.slice(0, cut).trim() : '';
      var text = name ? full.slice(cut + 1).trim() : full;
      var link = li.querySelector('.card-title a');
      var cta = li.querySelector('.card-cta');
      var id = 'route-' + n + '-' + i;
      var t = document.createElement('button');
      t.type = 'button';
      t.className = 'route-node';
      t.id = id + '-tab';
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', id);
      t.innerHTML = '<span class="route-num">' + num + '</span><span class="route-name">' + (name || T.step + ' ' + (i + 1)) + '</span>';
      var panel = document.createElement('div');
      panel.className = 'route-panel';
      panel.id = id;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', t.id);
      var html = '<span class="route-big" aria-hidden="true">' + num + '</span>' +
        '<div class="route-copy"><p class="route-kicker">' + T.step + ' ' + (i + 1) + ' ' + T.of + ' ' + items.length + '</p>' +
        '<h3 class="route-title">' + (name || T.step + ' ' + (i + 1)) + '</h3><p class="route-text">' + text + '</p>';
      if (link) {
        html += '<a class="route-link" href="' + link.getAttribute('href') + '"' + (link.target ? ' target="_blank" rel="noopener"' : '') + '>' +
          (cta ? cta.textContent.replace(/[→\s]+$/, '') : 'Discover more') + ' <span aria-hidden="true">→</span></a>';
      }
      html += '</div><div class="route-nav"><button type="button" class="route-prev">← ' + T.prev + '</button><button type="button" class="route-next">' + T.next + ' →</button></div>';
      panel.innerHTML = html;
      track.appendChild(t);
      panels.appendChild(panel);
      tabs.push(t);
    });
    var cur = 0;
    function select(i, focus) {
      i = Math.max(0, Math.min(tabs.length - 1, i));
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.classList.toggle('is-done', j < i);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      wrap.style.setProperty('--route-at', i / (tabs.length - 1));
      wrap.setAttribute('data-step', i + 1);
      cur = i;
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, j) { t.addEventListener('click', function () { select(j); }); });
    track.addEventListener('keydown', function (e) {
      var k = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      select(k, true);
    });
    panels.addEventListener('click', function (e) {
      if (e.target.closest('.route-prev')) select(cur - 1, true);
      else if (e.target.closest('.route-next')) select(cur + 1, true);
    });
    Array.prototype.forEach.call(panels.querySelectorAll('.route-panel'), function (pn, j) {
      pn.querySelector('.route-prev').disabled = j === 0;
      pn.querySelector('.route-next').disabled = j === tabs.length - 1;
    });
    wrap.appendChild(track);
    wrap.appendChild(panels);
    cards.parentNode.replaceChild(wrap, cards);
    select(0);
  });

  // Image zoom (pages with body.has-image-zoom): content figures open full size in a dialog.
  var zoom;
  function openZoom(fill, nl) {
    if (!zoom) {
      zoom = document.createElement('dialog');
      zoom.className = 'zoom';
      zoom.setAttribute('aria-label', nl ? 'Vergrote weergave' : 'Enlarged view');
      zoom.innerHTML = '<button type="button" class="zoom-close" aria-label="' + (nl ? 'Sluiten' : 'Close') + '">\u00d7</button><div class="zoom-body"></div>';
      zoom.addEventListener('click', function (e) { if (e.target === zoom || e.target.closest('.zoom-close')) zoom.close(); });
      document.body.appendChild(zoom);
    }
    var body = zoom.querySelector('.zoom-body');
    body.innerHTML = '';
    fill(body);
    zoom.showModal();
  }
  // Table zoom (pages with body.has-table-zoom): a content table opens enlarged in the same dialog.
  if (document.body.classList.contains('has-table-zoom') && window.HTMLDialogElement) {
    document.querySelectorAll('main .prose > table').forEach(function (table) {
      var nl = (document.documentElement.lang || '').indexOf('nl') === 0;
      // The table stays a table (not inside the button, where assistive technology would
      // lose its rows); the round hint is the button, and a click anywhere on the table works too.
      var wrap = document.createElement('div');
      wrap.className = 'zoom-table';
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'zoom-hint zoom-table-btn';
      b.setAttribute('aria-label', nl ? 'Vergroot tabel' : 'Enlarge table');
      b.textContent = '\u2922';
      wrap.appendChild(b);
      wrap.addEventListener('click', function () {
        // on a phone a table-cards table is already readable as cards: no zoom there (CSS hides the button)
        if (table.classList.contains('table-cards') && window.matchMedia && window.matchMedia('(max-width: 759.98px)').matches) return;
        openZoom(function (body) { var t = table.cloneNode(true); t.classList.add('zoom-tbl'); body.appendChild(t); }, nl);
      });
    });
  }
  if (document.body.classList.contains('has-image-zoom') && window.HTMLDialogElement) {
    document.querySelectorAll('main .figure img').forEach(function (im) {
      var nl = (document.documentElement.lang || '').indexOf('nl') === 0;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'zoom-trigger';
      b.setAttribute('aria-label', (nl ? 'Vergroot afbeelding' : 'Enlarge image') + (im.alt ? ': ' + im.alt : ''));
      im.parentNode.insertBefore(b, im);
      b.appendChild(im);
      b.insertAdjacentHTML('beforeend', '<span class="zoom-hint" aria-hidden="true">⤢</span>');
      b.addEventListener('click', function () {
        openZoom(function (body) {
          var big = document.createElement('img');
          big.src = im.srcset ? im.srcset.split(',').pop().trim().split(' ')[0] : im.src;
          big.alt = im.alt;
          body.appendChild(big);
        }, nl);
      });
    });
  }

  // Carousels: the arrows scroll one card at a time and grey out at either end
  document.querySelectorAll('[data-carousel]').forEach(function (c) {
    var track = c.querySelector('.cards');
    var btns = c.querySelectorAll('.carousel-btn');
    function step() {
      var card = track.querySelector('.card');
      return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth;
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      btns[0].disabled = track.scrollLeft <= 2;
      btns[1].disabled = track.scrollLeft >= max;
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () { track.scrollBy({ left: step() * Number(b.dataset.dir) }); setTimeout(update, 450); });
    });
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('scrollend', update);
    window.addEventListener('resize', update);
    update();
  });

  // Lightweight YouTube embeds: show a thumbnail, load the player on click
  document.querySelectorAll('lite-yt').forEach(function (el) {
    var id = el.getAttribute('data-id');
    el.style.backgroundImage = 'url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)';
    el.textContent = '';  // the no-JS fallback link to youtube.com gives way to the play button
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', (document.documentElement.lang === 'nl' ? 'Video afspelen' : 'Play video') + (el.dataset.title ? ': ' + el.dataset.title : ''));
    el.appendChild(btn);
    el.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      f.title = el.dataset.title || 'YouTube video';
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      el.innerHTML = '';
      el.appendChild(f);
      f.focus();  // the play button that had focus is gone: keep keyboard users on the video
    }, { once: true });
  });

  // Tabs: blocks.js (the visual kit)

  // Forms without a configured endpoint: explain instead of failing silently
  document.querySelectorAll('form[data-unconfigured]').forEach(function (form) {
    form.querySelector('button[type=submit]').disabled = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.querySelector('.form-note').hidden = false;
    });
  });

  // Forms with an endpoint. The send button is disabled in the HTML (the function only takes
  // JSON, so without this script a visitor would land on an error): enabled here. The script
  // checks the fields itself: each wrong field is marked (aria-invalid + its message under it)
  // and focus goes to a summary at the top of the form. Sent as JSON (field label + value) and
  // the result shown in place. /contact/?topic=<value> preselects "What is this about?".
  var topicQ = (location.search.match(/[?&]topic=([a-z-]+)/) || [])[1];
  document.querySelectorAll('form[data-form]:not([data-unconfigured])').forEach(function (form) {
    var button = form.querySelector('button[type=submit]');
    var sent = form.querySelector('[data-form-sent]');
    var failed = form.querySelector('[data-form-error]');
    var summary = form.querySelector('[data-form-invalid]');
    var msgs = JSON.parse(form.getAttribute('data-msgs') || '{}');
    var started = Date.now();
    var labelOf = function (el) {
      var label = el.type === 'checkbox' ? el.closest('label') : form.querySelector('label[for="' + el.id + '"]');
      return label ? label.textContent.replace(/\s*\*\s*$/, '').replace(/^\s*\*/, '').trim() : el.name;
    };
    var topic = form.querySelector('select[data-role=topic]');
    if (topic && topicQ && topic.querySelector('option[value="' + topicQ + '"]')) topic.value = topicQ;
    form.noValidate = true;  // the checks below replace the browser's bubbles, which screen readers miss
    button.disabled = false;

    function setError(el, text) {
      var id = el.id + '-err';
      var old = document.getElementById(id);
      if (old) old.remove();
      var desc = (el.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x !== id; });
      if (text) {
        var p = document.createElement('span');
        p.className = 'field-error';
        p.id = id;
        p.textContent = text;
        (el.type === 'checkbox' ? el.closest('label') : el).insertAdjacentElement('afterend', p);
        desc.push(id);
        el.setAttribute('aria-invalid', 'true');
      } else {
        el.removeAttribute('aria-invalid');
      }
      if (desc.length) el.setAttribute('aria-describedby', desc.join(' ')); else el.removeAttribute('aria-describedby');
    }
    function problemOf(el) {
      if (el.type === 'checkbox') return el.required && !el.checked ? (el.hasAttribute('data-consent') ? msgs.consent : msgs.required) : '';
      var v = el.value.trim();
      if (el.required && !v) return msgs.required;
      if (el.type === 'email' && v && (el.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))) return msgs.email;
      return '';
    }
    var fieldsOf = function () { return Array.prototype.slice.call(form.querySelectorAll('input:not(.hp), textarea, select')); };
    // a marked field is checked again as soon as it changes, so the mark goes once it is right
    form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) setError(e.target, problemOf(e.target)); });
    form.addEventListener('change', function (e) { if (e.target.getAttribute('aria-invalid')) setError(e.target, problemOf(e.target)); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      sent.hidden = failed.hidden = true;
      var wrong = [];
      fieldsOf().forEach(function (el) {
        var text = problemOf(el);
        setError(el, text);
        if (text) wrong.push(labelOf(el).replace(/[.:]\s*$/, ''));
      });
      if (wrong.length) {
        summary.hidden = false;
        summary.textContent = '';
        // filled after it is shown, so screen readers announce it (role="alert")
        setTimeout(function () { summary.textContent = msgs.invalid + ' ' + wrong.join(', ') + '.'; summary.focus(); }, 30);
        return;
      }
      summary.hidden = true;
      var fields = [];
      var consent;
      fieldsOf().forEach(function (el) {
        var value = el.type === 'checkbox' ? (el.checked ? 'Yes' : 'No')
          : el.tagName === 'SELECT' ? (el.value ? el.options[el.selectedIndex].text : '') : el.value;
        if (el.hasAttribute('data-consent')) consent = el.checked;
        if (el.tagName === 'SELECT' && !el.required && !el.value) return;  // an optional choice left open
        fields.push({ label: labelOf(el), value: value });
      });
      var email = form.querySelector('input[type=email]');
      var org = form.querySelector('[data-role=organisation]');
      button.disabled = true;
      // give up after 15 s so a hung request cannot leave the button disabled for good
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : 0;
      var body = {
        form: form.getAttribute('data-form-name'), page: location.href, lang: document.documentElement.lang,
        fields: fields, email: email ? email.value.trim() : '', website: form.querySelector('.hp').value,
        elapsed: Date.now() - started
      };
      if (consent !== undefined) body.consent = consent;
      if (topic && topic.value) body.topic = topic.value;
      if (org && org.value.trim()) body.organisation = org.value.trim();
      fetch(form.getAttribute('data-endpoint'), {
        method: 'POST',
        signal: ctl ? ctl.signal : undefined,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }).then(function (res) {
        if (!res.ok) throw new Error(res.status);
        form.reset();
        sent.hidden = false;
        sent.focus();  // the form was reset: take keyboard and screen-reader users to the result
        if (window.dataLayer) window.dataLayer.push({ event: 'form_submit_ok', form_name: form.getAttribute('data-form-name') });
      }).catch(function () {
        failed.hidden = false;
        failed.focus();
      }).then(function () {
        clearTimeout(timer);
        button.disabled = false;
      });
    });
  });
  // "Ask iSHARE" support block: match a question to the iSHARE source that answers it (all in the browser)
  var support = document.querySelector('[data-support]');
  if (support) {
    var section = support.closest('section');
    var ui = JSON.parse(section.querySelector('[data-support-data]').textContent);
    var index = JSON.parse(section.querySelector('[data-support-index]').textContent);
    var lang = document.documentElement.lang === 'nl' ? 'nl' : 'en';
    var input = support.querySelector('[data-support-q]');
    var answer = support.querySelector('[data-support-answer]');
    var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
    var pick = function (v) { return typeof v === 'object' ? v[lang] : v; };
    var track = function (id) { if (window.dataLayer) window.dataLayer.push({ event: 'support_source_click', support_source: id }); };

    var ask = function (q) {
      var text = ' ' + q.toLowerCase() + ' ';
      var hits = index.map(function (r) {
        var score = r.keywords.reduce(function (n, k) { return n + (text.indexOf(k) > -1 ? (k.indexOf(' ') > -1 ? 3 : 1) : 0); }, 0);
        return { r: r, score: score };
      }).filter(function (h) { return h.score > 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
      var html = '<div class="support-msg"><span class="support-who">' + esc(lang === 'nl' ? 'Jij' : 'You') + '</span><p>' + esc(q) + '</p></div>';
      if (hits.length) {
        html += '<p>' + esc(ui.results) + '</p>' + hits.map(function (h) {
          var href = pick(h.r.href), ext = href.indexOf('http') === 0;
          return '<a class="support-hit" href="' + href + '"' + (ext ? ' rel="noopener" target="_blank"' : '') + ' data-support-link="' + h.r.id + '">' +
            '<span class="support-icon" aria-hidden="true">' + esc(h.r.icon) + '</span><strong>' + esc(h.r.title[lang]) + '</strong>' +
            '<em>' + esc(ui.open) + ' →</em><span>' + esc(h.r.text[lang]) + '</span></a>';
        }).join('');
      } else {
        html += '<div class="support-msg"><span class="support-who">iSHARE</span><p>' + esc(ui.nomatch) + '</p></div>' +
          '<a class="support-hit" href="' + ui.desk + '" rel="noopener" target="_blank" data-support-link="desk"><span class="support-icon" aria-hidden="true">?</span>' +
          '<strong>' + esc(ui.deskLabel) + '</strong><em>' + esc(ui.open) + ' →</em><span>support.ishare.eu</span></a>';
      }
      answer.innerHTML = html;
      answer.hidden = false;
      if (window.dataLayer) window.dataLayer.push({ event: 'support_question', support_match: hits.length ? hits[0].r.id : 'none' });
    };

    support.querySelector('[data-support-form]').addEventListener('submit', function (e) {
      e.preventDefault();
      if (input.value.trim()) ask(input.value.trim());
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (input.value.trim()) ask(input.value.trim()); }
    });
    support.querySelectorAll('[data-support-example]').forEach(function (b) {
      b.addEventListener('click', function () { input.value = b.textContent; ask(b.textContent); });
    });
    section.addEventListener('click', function (e) {
      var a = e.target.closest('[data-support-link]');
      if (a) track(a.getAttribute('data-support-link'));
    });
    // hand the question over to the contact form
    var toForm = support.querySelector('[data-support-toform]');
    if (toForm) toForm.addEventListener('click', function (e) {
      var form = document.querySelector('form[data-form]');
      if (!form) return;
      e.preventDefault();
      var msg = form.querySelector('textarea');
      if (msg && input.value.trim() && !msg.value) msg.value = input.value.trim();
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (form.querySelector('input:not(.hp)') || msg).focus({ preventScroll: true });
    });
  }

  // Text compare that ignores case and accents ("Éénmalig" matches "eenmalig")
  function fold(t) { return (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  // Site search: the header button opens a dialog; the index for this language
  // (/assets/search-<lang>.json, written by build.py) is fetched the first time it opens.
  // Every word typed must match the start of a word in the title, a heading or the
  // description (weighted in that order); pages come before news posts.
  var dlg = document.querySelector('[data-search]');
  var openBtn = document.querySelector('[data-search-open]');
  if (dlg && openBtn && window.HTMLDialogElement) {
    var T = JSON.parse(dlg.getAttribute('data-text'));
    var input = dlg.querySelector('#site-search-input');
    var status = dlg.querySelector('#site-search-status');
    var list = dlg.querySelector('[data-search-results]');
    var lang = document.documentElement.lang === 'nl' ? 'nl' : 'en';
    var entries = null, loading = null, timer = 0;
    var words = function (t) { return fold(t).split(/[^a-z0-9]+/).filter(Boolean); };
    var load = function () {
      if (!loading) {
        status.textContent = T.loading;
        loading = fetch(dlg.getAttribute('data-index'), { cache: 'no-cache' }).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          return r.json();
        }).then(function (data) {
          entries = data.map(function (e) {
            return { e: e, t: words(e.title), h: words((e.headings || []).join(' ')), d: words(e.description) };
          });
        }).catch(function () { loading = null; status.textContent = T.error; });
      }
      return loading;
    };
    // 1 for a whole word, .6 for the start of one, 0 when no word in the field starts with q
    var hit = function (ws, q) {
      var best = 0;
      for (var i = 0; i < ws.length && best < 1; i++) {
        if (ws[i] === q) best = 1; else if (ws[i].indexOf(q) === 0) best = .6;
      }
      return best;
    };
    var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
    var run = function () {
      var q = input.value.trim();
      list.innerHTML = '';
      if (!entries) return;
      if (fold(q).replace(/[^a-z0-9]/g, '').length < 2) { status.textContent = T.hint; return; }
      var qs = words(q);
      var found = [];
      entries.forEach(function (x, n) {
        var score = 0;
        for (var i = 0; i < qs.length; i++) {
          var s = Math.max(10 * hit(x.t, qs[i]), 4 * hit(x.h, qs[i]), 2 * hit(x.d, qs[i]));
          if (!s) return;  // every word must match somewhere
          score += s;
        }
        if (fold(x.e.title).indexOf(fold(q)) > -1) score += 5;  // the whole phrase in the title
        found.push({ x: x, score: score, n: n });
      });
      found.sort(function (a, b) {
        return (a.x.e.type === 'post') - (b.x.e.type === 'post') || b.score - a.score || a.n - b.n;
      });
      found.slice(0, 50).forEach(function (f) {
        var e = f.x.e;
        var meta = e.type === 'post' ? T.news + (e.date ? ' · ' + new Date(e.date + 'T12:00:00').toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' }) : '') : '';
        var li = document.createElement('li');
        li.innerHTML = '<a href="' + esc(e.url) + '" data-hit>' + (meta ? '<span class="search-hit-meta">' + esc(meta) + '</span>' : '') +
          '<span class="search-hit-title">' + esc(e.title) + '</span>' +
          (e.description ? '<span class="search-hit-text">' + esc(e.description) + '</span>' : '') + '</a>';
        list.appendChild(li);
      });
      if (!found.length && T.links) {
        // nothing found: a few pages to start from, reachable like results (Tab or the arrow keys)
        var li = document.createElement('li');
        li.className = 'search-suggest';
        li.textContent = T.suggest;
        list.appendChild(li);
        T.links.forEach(function (l) {
          var item = document.createElement('li');
          item.innerHTML = '<a href="' + esc(l.href) + '"><span class="search-hit-title">' + esc(l.label) + '</span></a>';
          list.appendChild(item);
        });
      }
      status.textContent = !found.length ? T.none : found.length === 1 ? T.one : T.count.replace('{n}', found.length);
    };
    var opener = openBtn;
    // open the dialog, optionally with a query already typed (the search field on the 404 page)
    var openSearch = function (q, from) {
      if (nav.classList.contains('is-open')) setMenu(false);
      opener = from || openBtn;
      if (q !== undefined) input.value = q;
      dlg.showModal();
      input.focus();
      load().then(function () { if (dlg.open) run(); });
    };
    openBtn.hidden = false;
    openBtn.addEventListener('click', function () { openSearch(); });
    document.querySelectorAll('[data-search-inline]').forEach(function (f) {
      f.hidden = false;
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var field = f.querySelector('input');
        openSearch(field.value.trim(), field);
      });
    });
    dlg.addEventListener('close', function () { (opener || openBtn).focus(); });
    dlg.querySelector('[data-search-close]').addEventListener('click', function () { dlg.close(); });
    // a click on the backdrop (the dialog element itself, outside its box) closes it
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    // the status line is a polite live region: wait for a pause in typing before it changes
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 180); });
    dlg.querySelector('[data-search-form]').addEventListener('submit', function (e) {
      e.preventDefault();
      clearTimeout(timer);
      run();
      var first = list.querySelector('a[data-hit]');  // a real result, not one of the suggested pages
      if (first) location.href = first.href;
    });
    // arrow keys: from the field into the results and between them; up from the first goes back
    dlg.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var links = Array.prototype.slice.call(list.querySelectorAll('a'));
      if (!links.length) return;
      var i = links.indexOf(document.activeElement);
      if (document.activeElement === input) { if (e.key === 'ArrowDown') { e.preventDefault(); links[0].focus(); } return; }
      if (i < 0) return;
      e.preventDefault();
      if (e.key === 'ArrowDown') links[Math.min(i + 1, links.length - 1)].focus();
      else if (i === 0) input.focus();
      else links[i - 1].focus();
    });
  }

  // Footer "Cookie settings": re-opens the consent banner through its own API. CookieScript
  // arrives through Google Tag Manager, so the link stays hidden until it is there (and for good
  // when it never comes, e.g. with a blocker): no link that does nothing.
  var cookieItem = document.querySelector('[data-cookie-settings]');
  if (cookieItem) {
    var banner = function () { var c = window.CookieScript; return c && c.instance && typeof c.instance.show === 'function' ? c.instance : null; };
    var tries = 0;
    var look = function () {
      if (banner()) { cookieItem.hidden = false; return; }
      if (++tries < 60) setTimeout(look, 1000);
    };
    look();
    cookieItem.querySelector('button').addEventListener('click', function () { var b = banner(); if (b) b.show(); });
  }

  // Glossary filter (shown only with JavaScript): hides the terms that do not contain the
  // typed text, and the letters left empty, and says how many terms are shown.
  document.querySelectorAll('[data-glossary]').forEach(function (g) {
    // the filter and the A-Z row may stand in the hero (round 3, E4), outside the list
    var box = g.querySelector('[data-glossary-filter]') || document.querySelector('[data-glossary-filter]');
    if (!box) return;
    var field = box.querySelector('input');
    var count = box.querySelector('[role=status]');
    var none = g.querySelector('[data-glossary-none]');
    var items = Array.prototype.map.call(g.querySelectorAll('[data-glossary-item]'), function (el) { return { el: el, text: fold(el.textContent) }; });
    var wait = 0;
    box.hidden = false;
    field.addEventListener('input', function () {
      clearTimeout(wait);
      wait = setTimeout(function () {
        var q = fold(field.value.trim());
        var shown = 0;
        items.forEach(function (it) { it.el.hidden = q && it.text.indexOf(q) < 0; if (!it.el.hidden) shown++; });
        g.querySelectorAll('[data-glossary-group]').forEach(function (grp) {
          var empty = !grp.querySelector('[data-glossary-item]:not([hidden])');
          grp.hidden = empty;
          var link = document.querySelector('.glossary-index a[href="#' + grp.querySelector('.glossary-letter').id + '"]');
          if (link) link.parentNode.hidden = empty;
        });
        none.hidden = shown > 0;
        count.textContent = !q ? '' : shown === 1 ? g.getAttribute('data-count-one') : g.getAttribute('data-count-text').replace('{n}', shown);
      }, 150);
    });
  });

  // ---- round 3, E4: news index. Without this script every post shows and there is no filter
  // (blocks.css hides it). With it: ten posts (the wide first one and three full rows; twelve when a
  // topic leaves that one out), "Show more" adds twelve; the topic buttons in the
  // hero (aria-pressed) show one category, "All" resets; the choice is kept in the URL hash
  // (#topic-trends) and the number shown is announced politely.
  document.querySelectorAll('[data-news]').forEach(function (box) {
    var list = box.querySelector('[data-news-list]');
    if (!list) return;
    var more = box.querySelector('[data-news-more]');
    var step = Number(box.getAttribute('data-step')) || 12;
    var cards = Array.prototype.slice.call(list.children);
    var filter = document.querySelector('[data-news-filter]');
    var btns = filter ? Array.prototype.slice.call(filter.querySelectorAll('[data-topic]')) : [];
    var count = filter ? filter.querySelector('[role=status]') : null;
    var topics = btns.map(function (b) { return b.getAttribute('data-topic'); });
    var topic = '', limit = step;
    var start = function () { return !topic || (cards[0] && cards[0].getAttribute('data-topic') === topic) ? Number(box.getAttribute('data-first')) || step : step; };
    var render = function (announce) {
      var match = cards.filter(function (c) { return !topic || c.getAttribute('data-topic') === topic; });
      cards.forEach(function (c) { c.hidden = true; });
      match.forEach(function (c, i) { c.hidden = i >= limit; });
      if (more) more.hidden = match.length <= limit;
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-topic') === topic)); });
      if (count && announce) {
        var n = Math.min(limit, match.length);
        count.textContent = n === 1 ? filter.getAttribute('data-count-one') : filter.getAttribute('data-count-text').replace('{n}', n);
      }
      return match;
    };
    var fromHash = function () {
      var h = decodeURIComponent(location.hash.slice(1));
      return topics.indexOf(h) > 0 ? h : '';
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        topic = b.getAttribute('data-topic');
        limit = start();
        if (history.replaceState) history.replaceState(null, '', topic ? '#' + topic : location.pathname + location.search);
        render(true);
      });
    });
    if (more) {
      more.addEventListener('click', function () {
        var before = limit;
        limit += step;
        var match = render(true);
        var first = match[before] && match[before].querySelector('a');
        if (first) first.focus();  // keyboard users continue at the first post just shown
      });
    }
    window.addEventListener('hashchange', function () {
      var h = decodeURIComponent(location.hash.slice(1));
      if (h && topics.indexOf(h) < 0) return;  // another anchor on the page
      if (h !== topic) { topic = h; limit = start(); render(true); }
    });
    topic = fromHash();
    limit = start();
    render(!!topic);
  });

  // ---- round 3, E4: "Copy text" of a boilerplate quote (kit.html). The clipboard API, else the
  // text is selected and copied the old way (or left selected for the visitor to copy); the result
  // is announced in the status line.
  document.querySelectorAll('[data-copy]').forEach(function (box) {
    var btn = box.querySelector('[data-copy-btn]');
    var text = box.querySelector('[data-copy-text]');
    var said = box.querySelector('[role=status]');
    if (!btn || !text) return;
    btn.hidden = false;
    var select = function () {
      var r = document.createRange();
      r.selectNodeContents(text);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      return ok;
    };
    var tell = function (msg) { said.textContent = msg; setTimeout(function () { if (said.textContent === msg) said.textContent = ''; }, 4000); };
    btn.addEventListener('click', function () {
      var value = text.textContent.replace(/\s+/g, ' ').trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () { tell(btn.getAttribute('data-done')); },
          function () { tell(btn.getAttribute(select() ? 'data-done' : 'data-fail')); });
      } else {
        tell(btn.getAttribute(select() ? 'data-done' : 'data-fail'));
      }
    });
  });

  // In-page contents ("toc": true): the bar of chips under the header (fresh-page.css). The chip of
  // the section being read is marked and, where the line scrolls sideways, brought into view.
  var toc = document.querySelector('[data-toc]');
  if (toc) {
    var tocRow = toc.querySelector('ol'), tocAt = -1;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    var tocLinks = Array.prototype.slice.call(toc.querySelectorAll('a'));
    var heads = tocLinks.map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); });
    var queued = false;
    var mark = function () {
      queued = false;
      var line = header.offsetHeight + toc.offsetHeight + 120, at = -1;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < line) at = i; });
      // from the moment the bar is at its place under the header there is always one current chip
      if (at < 0 && toc.getBoundingClientRect().top <= header.offsetHeight + 1) at = 0;
      if (at === tocAt) return;
      tocAt = at;
      tocLinks.forEach(function (a, i) { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (tocRow && tocRow.scrollWidth > tocRow.clientWidth) {
        var chip = at < 0 ? null : tocLinks[at].getBoundingClientRect(), row = tocRow.getBoundingClientRect();
        tocRow.scrollTo({ left: chip ? tocRow.scrollLeft + chip.left - row.left - (row.width - chip.width) / 2 : 0, behavior: calm.matches ? 'auto' : 'smooth' });
      }
    };
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }
})();

;
// iSHARE — enhance.js: optional motion on top of main.js. The site is complete without it.
// Three independent features, each in its own guard so a failure in one leaves the others
// (and main.js) working: the explainer diagram, reveal-on-scroll and count-up numbers.
// No libraries, no requests. Under prefers-reduced-motion nothing moves on its own.
(function () {
  'use strict';
  var doc = document;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var hasIO = 'IntersectionObserver' in window;
  function reduced() { return !!(mq && mq.matches); }
  function all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function now() { return window.performance && performance.now ? performance.now() : Date.now(); }
  function guard(name, fn) { try { fn(); } catch (e) { if (window.console) console.warn('enhance.js (' + name + '):', e); } }
  function belowFold(el) { return el.getBoundingClientRect().top > (window.innerHeight || doc.documentElement.clientHeight); }

  // ---------------------------------------------------------------- explainer
  // Markup: tools/templates/explainer.html. The static lists become a stage: the actors stay
  // where CSS grid puts them and the connectors are drawn in an SVG over them, from the nodes'
  // measured positions (again on every resize). One step is shown at a time.
  var NS = 'http://www.w3.org/2000/svg';
  var GAP = 6;          // space between a node's edge and the end of a connector
  // The motion tokens of style.css (:root --dur-1/2/3), read once; the numbers are the fallback.
  function token(name, fallback) {
    var v = '';
    try { v = getComputedStyle(doc.documentElement).getPropertyValue(name).trim(); } catch (e) {}
    var n = parseFloat(v);
    return isFinite(n) ? (/ms$/.test(v) ? n : /s$/.test(v) ? n * 1000 : n) : fallback;
  }
  var DUR1 = token('--dur-1', 150), DUR3 = token('--dur-3', 600);
  var TRAVEL = DUR3;    // ms a token takes along a connector (--dur-3)

  function svgEl(name, cls, parent) {
    var e = doc.createElementNS(NS, name);
    e.setAttribute('class', cls);
    parent.appendChild(e);
    return e;
  }
  function centre(r) { return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
  // where a ray from o (inside rectangle r) along d leaves r, plus a margin
  function exitPoint(r, o, d) {
    var tx = d.x > 0 ? (r.x + r.w + GAP - o.x) / d.x : d.x < 0 ? (r.x - GAP - o.x) / d.x : Infinity;
    var ty = d.y > 0 ? (r.y + r.h + GAP - o.y) / d.y : d.y < 0 ? (r.y - GAP - o.y) / d.y : Infinity;
    var t = Math.min(tx, ty);
    if (!isFinite(t)) t = 0;
    return { x: o.x + d.x * t, y: o.y + d.y * t };
  }
  function bez(g, t) {
    var u = 1 - t;
    return { x: u * u * g.p0.x + 2 * u * t * g.c.x + t * t * g.p1.x, y: u * u * g.p0.y + 2 * u * t * g.c.y + t * t * g.p1.y };
  }
  function inRect(p, r, pad) { return p.x > r.x - pad && p.x < r.x + r.w + pad && p.y > r.y - pad && p.y < r.y + r.h + pad; }
  function overlap(a, b) {
    var w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return w > 0 && h > 0 ? w * h : 0;
  }
  function easeInOut(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function n1(v) { return Math.round(v * 10) / 10; }

  function explainer(root) {
    var stage = root.querySelector('[data-ex-stage]');
    var controls = root.querySelector('[data-ex-controls]');
    var actors = all('.ex-actor', root);
    var items = all('.ex-step', root);
    if (!stage || !controls || actors.length < 2 || !items.length) return;
    var pills = all('[data-ex-go]', root);
    var prevB = root.querySelector('[data-ex-prev]');
    var nextB = root.querySelector('[data-ex-next]');
    var toggle = root.querySelector('[data-ex-toggle]');
    var toggleText = root.querySelector('[data-ex-toggle-text]');
    var replay = root.querySelector('[data-ex-replay]');
    var live = root.querySelector('[data-ex-live]');
    var bar = root.querySelector('.ex-progress');
    var nav = root.querySelector('.ex-nav');
    var list = root.querySelector('.ex-steps');
    var last = items.length - 1;
    var byId = {};
    actors.forEach(function (a) { byId[a.getAttribute('data-actor')] = a; });

    var svg = svgEl('svg', 'ex-links', stage);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    stage.insertBefore(svg, stage.firstChild);
    var gPaths = svgEl('g', 'ex-paths', svg);

    function tag(text, cls) {
      var t = doc.createElement('span');
      t.className = 'ex-tag' + (cls ? ' ' + cls : '');
      t.setAttribute('aria-hidden', 'true');
      t.textContent = text;
      stage.appendChild(t);
      return t;
    }
    function whatOf(li, back) {
      var w = li.querySelector(back ? '.ex-route-back .ex-route-what' : '.ex-route:not(.ex-route-back) .ex-route-what');
      return w ? w.textContent.trim() : '';
    }

    // one object per step: its two actors, connector(s), labels and reading time
    var lanes = {};
    var steps = items.map(function (li) {
      var s = { li: li, a: byId[li.getAttribute('data-from')], b: byId[li.getAttribute('data-to')] };
      var words = (li.querySelector('.ex-step-text') || li).textContent.trim().split(/\s+/).length;
      s.pace = Math.max(4200, Math.min(7500, 1800 + words * 110));
      if (!s.a || !s.b || s.a === s.b) return s;
      s.path = svgEl('path', 'ex-path', gPaths);
      s.head = svgEl('path', 'ex-tip', gPaths);
      var label = whatOf(li, false), back = whatOf(li, true);
      if (label) s.tag = tag(label);
      if (li.querySelector('.ex-route-back')) {
        s.bpath = svgEl('path', 'ex-path ex-path-back', gPaths);
        s.bhead = svgEl('path', 'ex-tip ex-tip-back', gPaths);
        if (back) s.btag = tag(back, 'ex-tag-back');
      }
      // steps between the same two actors run side by side instead of on top of each other
      var ia = actors.indexOf(s.a), ib = actors.indexOf(s.b);
      s.key = Math.min(ia, ib) + '-' + Math.max(ia, ib);
      s.flip = ia > ib;
      s.lane = lanes[s.key] = (lanes[s.key] || 0) + 1;
      return s;
    });
    steps.forEach(function (s) {
      if (!s.key) return;
      var k = lanes[s.key];
      var off = (s.lane - 1 - (k - 1) / 2) * 14;
      s.laneOwn = s.flip ? -off : off;  // offsets are measured in the pair's own direction
    });
    var token = svgEl('circle', 'ex-token', svg);
    var btoken = svgEl('circle', 'ex-token ex-token-back', svg);
    token.setAttribute('r', 7);
    btoken.setAttribute('r', 7);

    // ---- geometry
    var W = 0, H = 0, narrow = false;
    function measure() {
      var sr = stage.getBoundingClientRect();
      W = sr.width; H = sr.height;
      actors.forEach(function (a) {
        var r = a.getBoundingClientRect();
        a._r = { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height };
      });
    }
    function hits(g, s) {
      var h = 0;
      for (var i = 1; i < 12; i++) {
        var p = bez(g, i / 12);
        for (var j = 0; j < actors.length; j++) {
          if (actors[j] !== s.a && actors[j] !== s.b && inRect(p, actors[j]._r, 8)) h++;
        }
      }
      return h;
    }
    // A straight line between the nodes' edges; when it would cross another node it bends
    // (a quadratic curve through a point beside the midpoint), inwards first.
    function route(s, lane, bends) {
      var ra = s.a._r, rb = s.b._r, ca = centre(ra), cb = centre(rb);
      var dx = cb.x - ca.x, dy = cb.y - ca.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var n = { x: -dy / len, y: dx / len };
      var mid = { x: (ca.x + cb.x) / 2, y: (ca.y + cb.y) / 2 };
      var inward = (W / 2 - mid.x) * n.x + (H / 2 - mid.y) * n.y >= 0 ? 1 : -1;
      bends = bends || [0, 34 * inward, -34 * inward, 68 * inward, -68 * inward, 104 * inward, -104 * inward];
      var best = null, bestHits = Infinity;
      for (var k = 0; k < bends.length; k++) {
        var off = lane + bends[k];
        var oa = { x: ca.x + n.x * lane, y: ca.y + n.y * lane }, ob = { x: cb.x + n.x * lane, y: cb.y + n.y * lane };
        var m = { x: mid.x + n.x * off, y: mid.y + n.y * off };
        var p0 = exitPoint(ra, oa, { x: m.x - oa.x, y: m.y - oa.y });
        var p1 = exitPoint(rb, ob, { x: m.x - ob.x, y: m.y - ob.y });
        var g = { p0: p0, p1: p1, m: m, n: n, bend: bends[k], c: { x: 2 * m.x - (p0.x + p1.x) / 2, y: 2 * m.y - (p0.y + p1.y) / 2 } };
        var h = hits(g, s);
        if (h < bestHits) { best = g; bestHits = h; }
        if (!h) break;
      }
      return best;
    }
    function reverse(g) { return { p0: g.p1, p1: g.p0, c: g.c, m: g.m, n: { x: -g.n.x, y: -g.n.y }, bend: g.bend }; }
    function lengthOf(g) {
      var l = 0, a = g.p0;
      for (var i = 1; i <= 16; i++) { var b = bez(g, i / 16); l += Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)); a = b; }
      return l;
    }
    function draw(path, head, g) {
      path.setAttribute('d', 'M' + n1(g.p0.x) + ' ' + n1(g.p0.y) + 'Q' + n1(g.c.x) + ' ' + n1(g.c.y) + ' ' + n1(g.p1.x) + ' ' + n1(g.p1.y));
      var tx = g.p1.x - g.c.x, ty = g.p1.y - g.c.y, tl = Math.sqrt(tx * tx + ty * ty);
      if (tl < 1) { tx = g.p1.x - g.p0.x; ty = g.p1.y - g.p0.y; tl = Math.sqrt(tx * tx + ty * ty) || 1; }
      tx /= tl; ty /= tl;
      var bx = g.p1.x - tx * 10, by = g.p1.y - ty * 10;
      head.setAttribute('d', 'M' + n1(g.p1.x) + ' ' + n1(g.p1.y) + 'L' + n1(bx - ty * 5.5) + ' ' + n1(by + tx * 5.5) + 'L' + n1(bx + ty * 5.5) + ' ' + n1(by - tx * 5.5) + 'Z');
    }
    // a label sits on its connector's midpoint, or is moved (sideways first, then along the
    // line) to the nearest spot where it covers no node and no other label
    var CANDS = [];
    [0, 1, -1, 2, -2].forEach(function (t) {
      [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6].forEach(function (n) { CANDS.push([n, t, Math.abs(n) + 1.5 * Math.abs(t)]); });
    });
    CANDS.sort(function (a, b) { return a[2] - b[2]; });
    function place(t, g, side, taken) {
      if (!t) return;
      var w = t.offsetWidth, h = t.offsetHeight, best = null, bestScore = Infinity;
      for (var i = 0; i < CANDS.length; i++) {
        var dn = (CANDS[i][0] * (side || 1) + side) * 18, dt = CANDS[i][1] * 16;
        var x = g.m.x + g.n.x * dn + g.n.y * dt, y = g.m.y + g.n.y * dn - g.n.x * dt;
        x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x));
        var box = { x: x - w / 2, y: y - h / 2, w: w, h: h }, score = 0;
        actors.forEach(function (a) { score += overlap(box, { x: a._r.x - 4, y: a._r.y - 4, w: a._r.w + 8, h: a._r.h + 8 }); });
        taken.forEach(function (o) { score += overlap(box, o) * 2; });
        if (y - h / 2 < -h / 2 || y + h / 2 > H + h / 2) score += w * h;
        if (score < bestScore) { best = box; bestScore = score; }
        if (!score) break;
      }
      taken.push(best);
      t.style.left = n1(best.x + w / 2) + 'px';
      t.style.top = n1(best.y + h / 2) + 'px';
    }
    function layout() {
      measure();
      narrow = W < 480;
      svg.setAttribute('viewBox', '0 0 ' + n1(W) + ' ' + n1(H));
      svg.setAttribute('width', n1(W));
      svg.setAttribute('height', n1(H));
      steps.forEach(function (s) {
        if (!s.path) return;
        s.g = route(s, s.laneOwn + (s.bpath ? 6 : 0));
        draw(s.path, s.head, s.g);
        s.len = lengthOf(s.g);
        s.path.style.strokeDasharray = s.path.style.strokeDashoffset = '';
        var taken = [];
        if (s.bpath) {
          s.bg = reverse(route(s, s.laneOwn - 6, [s.g.bend]));
          draw(s.bpath, s.bhead, s.bg);
          // a narrow stage shows one label at a time, each on the line; a wide one shows both
          place(s.tag, s.g, narrow ? 0 : 1, narrow ? [] : taken);
          place(s.btag, s.g, narrow ? 0 : -1, narrow ? [] : taken);
        } else {
          place(s.tag, s.g, 0, taken);
        }
      });
    }

    // ---- state
    var reduce = reduced();
    var cur = 0, playing = false, started = false, touched = false;
    var holds = {}, timer = 0, due = 0, left = 0, gen = 0, later = [];
    function held() { for (var k in holds) if (holds[k]) return true; return false; }
    function wait(ms, fn) { var g = gen; later.push(setTimeout(function () { if (g === gen) fn(); }, ms)); }
    function cls(el, name, on) { if (el) el.classList.toggle(name, !!on); }

    function travel(tok, getG, done) {
      var g0 = gen, t0 = now();
      tok.classList.add('is-on');
      function frame(t) {
        if (g0 !== gen) return;
        var k = Math.min(1, ((t || now()) - t0) / TRAVEL), p = bez(getG(), easeInOut(k));
        tok.setAttribute('transform', 'translate(' + n1(p.x) + ' ' + n1(p.y) + ')');
        if (k < 1) requestAnimationFrame(frame);
        else { tok.classList.remove('is-on'); done(); }
      }
      requestAnimationFrame(frame);
    }
    function hit(a) { a.classList.add('is-hit'); wait(DUR3 + 50, function () { a.classList.remove('is-hit'); }); }

    // show step i; animate: draw the connector and send the token(s); user: announce it
    function show(i, animate, user) {
      i = Math.max(0, Math.min(last, i));
      gen++;
      later.forEach(clearTimeout);
      later = [];
      cur = i;
      root.classList.remove('is-idle');
      var s = steps[i];
      animate = !!(animate && !reduce && s.path);
      items.forEach(function (li, j) { cls(li, 'is-active', j === i); cls(li, 'is-done', j < i); });
      pills.forEach(function (p, j) {
        if (j === i) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
        cls(p, 'is-done', j < i);
        p.tabIndex = j === i ? 0 : -1;
      });
      if (prevB) prevB.setAttribute('aria-disabled', i === 0 ? 'true' : 'false');
      if (nextB) nextB.setAttribute('aria-disabled', i === last ? 'true' : 'false');
      actors.forEach(function (a) {
        var on = !!s.path && (a === s.a || a === s.b);
        cls(a, 'is-on', on); cls(a, 'is-from', on && a === s.a); cls(a, 'is-to', on && a === s.b);
        cls(a, 'is-dim', !!s.path && !on);
        a.classList.remove('is-hit');
      });
      token.classList.remove('is-on');
      btoken.classList.remove('is-on');
      steps.forEach(function (o, j) {
        if (!o.path) return;
        [o.path, o.head].forEach(function (e) { cls(e, 'is-active', j === i); cls(e, 'is-done', j < i); });
        [o.bpath, o.bhead].forEach(function (e) { cls(e, 'is-active', j === i && !animate); cls(e, 'is-done', j < i); });
        cls(o.tag, 'is-on', j === i && !(narrow && o.btag && !animate));
        cls(o.btag, 'is-on', j === i && !animate);
        o.path.style.strokeDasharray = o.path.style.strokeDashoffset = '';
        o.path.classList.remove('is-drawing');
      });
      if (user) announce(i);
      if (!animate) return;
      // draw the line from start to end, then the token travels; the answer comes back after
      var len = Math.ceil(s.len || 1);
      s.path.style.strokeDasharray = len + ' ' + len;
      s.path.style.strokeDashoffset = len;
      s.path.getBoundingClientRect();
      s.path.classList.add('is-drawing');
      s.path.style.strokeDashoffset = 0;
      // the line draws over --dur-3; the token sets off a beat (--dur-1) later and takes --dur-3
      wait(DUR3 + 50, function () { s.path.style.strokeDasharray = s.path.style.strokeDashoffset = ''; s.path.classList.remove('is-drawing'); });
      wait(DUR1, function () { travel(token, function () { return s.g; }, function () { hit(s.b); }); });
      if (s.bpath) {
        wait(DUR1 + TRAVEL + DUR1, function () {
          [s.bpath, s.bhead].forEach(function (e) { e.classList.add('is-active'); });
          cls(s.btag, 'is-on', true);
          if (narrow) cls(s.tag, 'is-on', false);
          travel(btoken, function () { return s.bg; }, function () { hit(s.a); });
        });
      }
    }
    function announce(i) {
      if (!live) return;
      var text = items[i].querySelector('.ex-step-text');
      live.textContent = '';
      setTimeout(function () {
        live.textContent = (pills[i] ? pills[i].getAttribute('aria-label') + '. ' : '') + (text ? text.textContent.trim() : '');
      }, 60);
    }

    // ---- playing: one step after another at reading pace, once, never looping
    function setToggle() {
      cls(toggle, 'is-playing', playing);
      cls(root, 'is-playing', playing);
      if (toggleText) toggleText.textContent = toggle.getAttribute(playing ? 'data-pause' : 'data-play');
    }
    function runBar(restart) {
      if (!bar) return;
      if (restart) {
        bar.style.setProperty('--ex-ms', left + 'ms');
        bar.classList.remove('is-run');
        bar.getBoundingClientRect();
      }
      bar.classList.add('is-run');
      cls(bar, 'is-held', held());
    }
    function stopBar() { if (bar) bar.classList.remove('is-run', 'is-held'); }
    function schedule() {
      clearTimeout(timer);
      timer = 0;
      if (!playing) return;
      cls(bar, 'is-held', held());
      if (held()) return;
      due = now() + left;
      timer = setTimeout(advance, left);
    }
    function advance() {
      timer = 0;
      if (cur >= last) { playing = false; stopBar(); setToggle(); return; }
      show(cur + 1, true);
      left = steps[cur].pace;
      runBar(true);
      schedule();
    }
    function play(from) {
      if (reduce) return;
      started = true;
      playing = true;
      show(from, true);
      left = steps[from].pace;
      runBar(true);
      schedule();
      setToggle();
    }
    function pause() {
      if (timer) { left = Math.max(0, due - now()); clearTimeout(timer); timer = 0; }
      playing = false;
      stopBar();
      setToggle();
    }
    function hold(k, on) {
      if (!!holds[k] === !!on) return;
      var was = held();
      holds[k] = on;
      if (!playing || was === held()) return;
      if (held() && timer) { left = Math.max(0, due - now()); clearTimeout(timer); timer = 0; cls(bar, 'is-held', true); }
      else schedule();
    }
    function choose(i, focus) {
      touched = true;
      if (playing) pause();
      show(i, !reduce, true);
      left = steps[cur].pace;
      if (focus && pills[cur]) pills[cur].focus();
    }

    // ---- controls
    pills.forEach(function (p, j) { p.addEventListener('click', function () { choose(j); }); });
    if (prevB) prevB.addEventListener('click', function () { if (cur > 0) choose(cur - 1); });
    if (nextB) nextB.addEventListener('click', function () { if (cur < last) choose(cur + 1); });
    if (nav) nav.addEventListener('keydown', function (e) {
      var k = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: last }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      if (k >= 0 && k <= last && k !== cur) choose(k, true); else if (pills[cur]) pills[cur].focus();
    });
    if (toggle) toggle.addEventListener('click', function () {
      touched = true;
      if (playing) pause();
      else if (cur >= last || !started) play(cur >= last ? 0 : cur);
      else { playing = true; if (left <= 0) left = steps[cur].pace; runBar(true); schedule(); setToggle(); }
    });
    if (replay) replay.addEventListener('click', function () { touched = true; if (reduce) choose(0); else play(0); });
    // any touch or click on the diagram itself also stops the autoplay where it is
    stage.addEventListener('pointerdown', function () { touched = true; if (playing) pause(); });
    // reading pauses the clock: the pointer over the text, or keyboard focus in the steps
    if (list) {
      list.addEventListener('mouseenter', function () { hold('hover', true); });
      list.addEventListener('mouseleave', function () { hold('hover', false); });
    }
    root.addEventListener('focusin', function (e) { hold('focus', !!(e.target.closest && e.target.closest('.ex-nav, .ex-steps'))); });
    root.addEventListener('focusout', function (e) { if (!e.relatedTarget || !root.contains(e.relatedTarget)) hold('focus', false); });
    doc.addEventListener('visibilitychange', function () { hold('hidden', doc.hidden); });

    // ---- resize: the connectors follow the nodes
    var queued = false;
    function relayout() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; guard('explainer layout', layout); });
    }
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(relayout);
      ro.observe(stage);
      actors.forEach(function (a) { ro.observe(a); });
    } else {
      window.addEventListener('resize', relayout);
    }
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(relayout);

    function setMode() {
      reduce = reduced();
      cls(root, 'is-reduced', reduce);
      if (bar) bar.hidden = reduce;
      if (reduce && playing) pause();
    }
    if (mq) {
      var onChange = function () { setMode(); show(cur, false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
    }

    // ---- go
    root.classList.add('is-enhanced');
    controls.hidden = false;
    setMode();
    layout();
    setToggle();
    // never by itself (VISUAL-SPEC: nothing autoplays): step 1 is shown, every step is one click
    // or arrow key away, and it plays only when the visitor presses play
    show(0, false);
    if (hasIO) new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { hold('away', !e.isIntersecting); });
    }).observe(root);
    root._ex = { show: show, play: play, pause: pause, choose: choose, state: function () { return { cur: cur, playing: playing, started: started, held: held(), holds: holds, left: left }; } };
  }

  function initExplainers() {
    all('[data-explainer]').forEach(function (el, i) { guard('explainer ' + (el.id || i), function () { explainer(el); }); });
  }

  // ---------------------------------------------------------------- reveal on scroll
  // Content that starts below the fold rises 14px and fades in once (enhance.css .rv), as soon as
  // any part of it arrives; the items of a card row follow each other 60 ms apart (capped). The
  // hiding class is set here, never by CSS alone, so without this script (or with reduced
  // motion) all is visible. Nothing in view at load is ever hidden; a page opened at an #anchor
  // is not animated at all; after an in-page jump (hash link, contents list), when keyboard focus
  // lands in a hidden block, or before printing, everything still waiting shows at once. The
  // observer's root reaches far above the window, so whatever the visitor has already scrolled
  // past (also after the browser restores a scroll position) counts as seen and is shown.
  // Only IntersectionObserver: no scroll handler, no layout reads while scrolling.
  var LISTS = '.cards, .audience-list, .stepcards, .stats, .next-list, .logos, .people, .video-grid, .faq, .compare, .boxes, .news-grid, .facts';
  function units() {
    var out = [];
    all('main .section > .wrap > * > .stack > *, main .section > .wrap > * > .split > *').forEach(function (b) {
      var list = b.matches(LISTS) ? b : null, kids = [];
      if (!list) for (var i = 0; i < b.children.length; i++) if (b.children[i].matches(LISTS)) { list = b.children[i]; break; }
      if (list && list.children.length > 1 && list.children.length <= 24) {
        if (list !== b) for (var j = 0; j < b.children.length; j++) if (b.children[j] !== list && !b.children[j].matches('.carousel-nav')) kids.push(b.children[j]);
        out.push.apply(out, kids.concat(Array.prototype.slice.call(list.children)));
      } else out.push(b);
    });
    return out;
  }
  function initReveal() {
    if (reduced() || !hasIO || location.hash) return;
    var els = units().filter(belowFold);
    var rows = all('.stepcards, .cards-flow').filter(belowFold);
    if (!els.length && !rows.length) return;
    var settle = token('--dur-2', 300) + 5 * 60 + 50;
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        show(e.target, Math.min(n++, 5));
      });
    }, { rootMargin: '100000px 0px -6% 0px', threshold: 0 });
    function show(el, i) {
      if (el.classList.contains('sc-wait')) {
        el.classList.add('sc-in');
        setTimeout(function () { el.classList.remove('sc-wait', 'sc-in'); }, DUR3 + 700);
        return;
      }
      if (i) el.style.setProperty('--rv-i', i);
      el.classList.add('rv-in');
      setTimeout(function () { el.classList.remove('rv', 'rv-in'); el.style.removeProperty('--rv-i'); }, settle);
    }
    function showAll() {
      io.disconnect();
      all('.rv, .sc-wait').forEach(function (el) { el.classList.remove('rv', 'rv-in', 'sc-wait', 'sc-in'); el.style.removeProperty('--rv-i'); });
    }
    els.forEach(function (el) { el.classList.add('rv'); io.observe(el); });
    rows.forEach(function (el) { el.classList.add('sc-wait'); io.observe(el); });
    window.addEventListener('hashchange', showAll);
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="#"]');
      if (a && a.hash && a.pathname === location.pathname) showAll();
    });
    doc.addEventListener('focusin', function (e) { if (e.target.closest && e.target.closest('.rv, .sc-wait')) showAll(); });
    window.addEventListener('beforeprint', showAll);
    if (mq) {
      var off = function () { if (mq.matches) showAll(); };
      if (mq.addEventListener) mq.addEventListener('change', off); else if (mq.addListener) mq.addListener(off);
    }
  }

  // ---------------------------------------------------------------- count-up
  // <span data-count="9">9</span>: counts from 0 when it scrolls into view and always ends on
  // the text the server wrote. Only plain whole numbers; anything else is left alone.
  function initCount() {
    if (reduced() || !hasIO) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        count(e.target);
      });
    });
    all('[data-count]').forEach(function (el) {
      var target = (el.getAttribute('data-count') || '').trim(), text = el.textContent;
      var m = /\d(?:[\d.,   ]*\d)?/.exec(text);
      if (!/^\d{1,9}$/.test(target) || !m || +m[0].replace(/\D/g, '') !== +target || +target < 2) return;
      if (!belowFold(el)) return;  // already on screen: no reset in front of the visitor
      el._count = { n: +target, text: text, pre: text.slice(0, m.index), post: text.slice(m.index + m[0].length), sep: (/[^\d]/.exec(m[0]) || [''])[0] };
      io.observe(el);
    });
    window.addEventListener('beforeprint', function () { all('[data-count]').forEach(function (el) { if (el._count) el.textContent = el._count.text; }); });
  }
  function count(el) {
    var c = el._count, t0 = now(), dur = DUR3;  // --dur-3, the longest duration of the spec
    // keep the final width while the digits change, so nothing around it moves
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block';
    function fmt(v) { return c.sep ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, c.sep) : String(v); }
    function frame(t) {
      var k = Math.min(1, ((t || now()) - t0) / dur);
      if (k < 1) {
        el.textContent = c.pre + fmt(Math.round(c.n * (1 - Math.pow(1 - k, 3)))) + c.post;
        requestAnimationFrame(frame);
      } else {
        el.textContent = c.text;
        el.style.minWidth = el.style.display = '';
      }
    }
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- glossary term tooltips
  // <a class="term" data-def="…" title="…"> (build.py link_terms()): on hover and keyboard
  // focus the definition shows in one shared box above the term (below it when there is no room),
  // kept inside the window. It is aria-hidden: screen readers get the definition from title.
  // On touch the tap simply follows the link to the glossary.
  function initTerms() {
    var terms = all('a.term[data-def]');
    if (!terms.length) return;
    var tip = doc.createElement('div'), cur = null, stash = null;
    tip.className = 'term-tip';
    tip.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(tip);
    function show(a, mouse) {
      hide();
      cur = a;
      // the native title tooltip would show the same text a second time under the pointer
      if (mouse && a.title) { stash = a.title; a.removeAttribute('title'); }
      tip.textContent = a.getAttribute('data-def');
      tip.style.left = '0px'; tip.style.top = '0px';
      var r = a.getClientRects()[0] || a.getBoundingClientRect(), t = tip.getBoundingClientRect();
      var vw = doc.documentElement.clientWidth, m = 8;
      var x = Math.max(m, Math.min(vw - t.width - m, r.left + r.width / 2 - t.width / 2));
      var y = r.top - t.height - 8;
      if (y < m) y = r.bottom + 8;
      tip.style.left = Math.round(x) + 'px';
      tip.style.top = Math.round(y) + 'px';
      tip.classList.add('is-on');
    }
    function hide() {
      if (cur && stash !== null) cur.setAttribute('title', stash);
      stash = null; cur = null;
      tip.classList.remove('is-on');
    }
    terms.forEach(function (a) {
      a.addEventListener('mouseenter', function () { show(a, true); });
      a.addEventListener('mouseleave', hide);
      a.addEventListener('focus', function () { var fv = true; try { fv = a.matches(':focus-visible'); } catch (e) {} if (fv) show(a, false); });
      a.addEventListener('blur', hide);
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
    window.addEventListener('scroll', hide, { passive: true });
  }

  function start() {
    guard('terms', initTerms);
    guard('explainer', initExplainers);
    guard('reveal', initReveal);
    guard('count', initCount);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();

  // Page-to-page transitions are switched on in enhance.css. The browser skips one when the tab is
  // hidden or the window is resized during the navigation, and then rejects the transition's
  // promises. Nothing here depends on them, so take the rejection instead of leaving an
  // "Uncaught (in promise)" line in the console.
  ['pageswap', 'pagereveal'].forEach(function (type) {
    window.addEventListener(type, function (e) {
      var vt = e.viewTransition;
      if (!vt) return;
      [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (p) {
        if (p && typeof p.catch === 'function') p.catch(function () {});
      });
    });
  });
})();

;
// iSHARE — blocks.js: the controls and the motion of the visual kit (templates/kit.html,
// tools/BLOCKS.md). Every block is complete without this file: a row scrolls sideways by itself,
// every tab panel shows, a diagram is drawn. Each feature has its own guard, so one failure leaves
// the others (and main.js, enhance.js) working. Nothing moves on its own; under
// prefers-reduced-motion nothing animates at all.
(function () {
  'use strict';
  var doc = document;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(mq && mq.matches); }
  function all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function guard(name, fn) { try { fn(); } catch (e) { if (window.console) console.warn('blocks.js (' + name + '):', e); } }
  function onChange(m, fn) { if (!m) return; if (m.addEventListener) m.addEventListener('change', fn); else if (m.addListener) m.addListener(fn); }

  // ---------------------------------------------------------------- rows (carousel, timeline)
  // [data-row]: a track that scrolls sideways with snap. Previous/next move it by one item, the
  // arrow keys too (Home and End to the ends) while focus is in the track; the status line says
  // which item comes first ("2 of 6"). The browser does the swiping.
  function row(root, track) {
    track = track || root.querySelector('[data-row-track]');
    var prev = root.querySelector('[data-row-prev]');
    var next = root.querySelector('[data-row-next]');
    var status = root.querySelector('[data-row-status]');
    var dotBox = root.querySelector('[data-row-dots]');
    if (!track || !prev || !next) return;
    var items = Array.prototype.slice.call(track.children);
    // one dot per item, the first visible one filled (decoration: the status line says it in words)
    var dots = dotBox && items.length <= 16 ? items.map(function () { return dotBox.appendChild(doc.createElement('i')); }) : [];
    var of = status ? status.getAttribute('data-of') || '{i} / {n}' : '';
    function behavior() { return reduced() ? 'auto' : 'smooth'; }
    function step() {
      var a = items[0] && items[0].getBoundingClientRect(), b = items[1] && items[1].getBoundingClientRect();
      return a ? (b ? Math.abs(b.left - a.left) : a.width) : track.clientWidth;
    }
    function update() {
      var tr = track.getBoundingClientRect(), i = 0;
      for (; i < items.length - 1; i++) {
        var r = items[i].getBoundingClientRect();
        if (r.left + r.width / 2 >= tr.left) break;
      }
      var max = track.scrollWidth - track.clientWidth;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
      // FIX-KIT-2: when several items are in view the line names them all ("1–4 of 5") and their
      // dots are filled, so it never says "1 of 5" while four cards show
      var s = step(), vis = s ? Math.max(1, Math.round(track.clientWidth / s)) : 1;
      var last = Math.min(i + vis - 1, items.length - 1);
      if (status) {
        var t = of.replace('{i}', last > i ? (i + 1) + '\u2013' + (last + 1) : i + 1).replace('{n}', items.length);
        if (status.textContent !== t) status.textContent = t;
      }
      dots.forEach(function (d, k) { d.className = k >= i && k <= last ? 'is-on' : ''; });
    }
    function go(d) { track.scrollBy({ left: d * step(), behavior: behavior() }); }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('keydown', function (e) {
      if (track.scrollWidth <= track.clientWidth + 2) return;  // a vertical timeline: the page scrolls
      var k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); go(k === 'ArrowRight' ? 1 : -1); }
      else if ((k === 'Home' || k === 'End') && e.target === track) {
        e.preventDefault();
        track.scrollTo({ left: k === 'Home' ? 0 : track.scrollWidth, behavior: behavior() });
      }
    });
    var queued = false;
    function later() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; update(); }); } }
    track.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    update();
  }

  // ---------------------------------------------------------------- tabs
  // [data-tabs] (blocks.html): from 640px a tab row (WAI-ARIA tabs: arrow keys and Home/End move
  // and select, one tab stop); below 640px an accordion (CSS swaps what shows, this keeps the roles
  // right: the panels become regions labelled by their own button). /page/#<panel id> opens a
  // panel, and choosing one writes its id in the address, so it can be shared.
  var narrow = window.matchMedia ? window.matchMedia('(max-width: 639.98px)') : null;
  function tabs(box) {
    var tabEls = all('[role=tab]', box);
    var accs = all('[data-tab-acc]', box);
    var panels = tabEls.map(function (t) { return doc.getElementById(t.getAttribute('aria-controls')); });
    if (!tabEls.length || panels.indexOf(null) > -1) return;
    var cur = 0, vertical = box.classList.contains('tabs-vertical');
    tabEls.forEach(function (t, j) { if (t.getAttribute('aria-selected') === 'true') cur = j; });
    function acc() { return !!(narrow && narrow.matches) && accs.length === panels.length; }
    function show(j, on, animate) {
      var p = panels[j];
      if (!on) { p.setAttribute('data-hidden', ''); return; }
      var was = p.hasAttribute('data-hidden');
      p.removeAttribute('data-hidden');
      if (animate && was && !reduced()) { p.classList.remove('is-shown'); void p.offsetWidth; p.classList.add('is-shown'); }
    }
    function remember(j) {
      if (window.history && history.replaceState) history.replaceState(history.state, '', '#' + panels[j].id);
    }
    function select(j, focus, user) {
      cur = j;
      tabEls.forEach(function (t, k) {
        t.setAttribute('aria-selected', k === j ? 'true' : 'false');
        t.tabIndex = k === j ? 0 : -1;
      });
      if (!acc()) {
        panels.forEach(function (p, k) { show(k, k === j, user); });
        accs.forEach(function (a, k) { a.setAttribute('aria-expanded', k === j ? 'true' : 'false'); });
      }
      if (focus) tabEls[j].focus();
      if (user) remember(j);
    }
    function mode() {
      var a = acc();
      panels.forEach(function (p, k) {
        p.setAttribute('role', a ? 'region' : 'tabpanel');
        p.setAttribute('aria-labelledby', a ? accs[k].id : tabEls[k].id);
        if (!a) show(k, k === cur);
        else show(k, accs[k].getAttribute('aria-expanded') === 'true');
      });
      if (!a) select(cur);
    }
    tabEls.forEach(function (t, j) {
      t.addEventListener('click', function () { select(j, false, true); });
      t.addEventListener('keydown', function (e) {
        var n = tabEls.length;
        var k = { ArrowRight: (j + 1) % n, ArrowLeft: (j - 1 + n) % n, ArrowDown: (j + 1) % n, ArrowUp: (j - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
        if (k !== undefined && /^Arrow(Up|Down)$/.test(e.key) && !vertical) return;
        if (k === undefined) return;
        e.preventDefault();
        select(k, true, true);
      });
    });
    accs.forEach(function (a, j) {
      a.addEventListener('click', function () {
        var open = a.getAttribute('aria-expanded') !== 'true';
        a.setAttribute('aria-expanded', open ? 'true' : 'false');
        show(j, open, true);
        if (open) { cur = j; tabEls.forEach(function (t, k) { t.setAttribute('aria-selected', k === j ? 'true' : 'false'); t.tabIndex = k === j ? 0 : -1; }); remember(j); }
      });
    });
    function fromHash() {
      var id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      for (var j = 0; j < panels.length; j++) {
        if (panels[j].id === id || tabEls[j].id === id) {
          if (acc()) { accs[j].setAttribute('aria-expanded', 'true'); show(j, true); }
          select(j);
          return;
        }
      }
    }
    // roving tab stop: set here, so without JavaScript every tab stays reachable
    tabEls.forEach(function (t, j) { t.tabIndex = j === cur ? 0 : -1; });
    fromHash();
    mode();
    onChange(narrow, mode);
    window.addEventListener('hashchange', fromHash);
  }

  // ---------------------------------------------------------------- drawing in
  // A diagram's lines and a timeline's line draw once as the block comes into view. Only blocks
  // that start below the fold wait (blocks.css .is-wait); a diagram in the hero draws on load in
  // CSS. An in-page jump, focus inside, printing or switching to reduced motion shows all at once.
  function initDraw() {
    if (reduced() || !('IntersectionObserver' in window)) return;
    var vh = window.innerHeight || doc.documentElement.clientHeight;
    var els = all('[data-dg]:not(.dg-hero), [data-draw]').filter(function (el) { return el.getBoundingClientRect().top > vh; });
    if (!els.length || location.hash) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target;
        el.classList.add('is-in');
        setTimeout(function () { el.classList.remove('is-wait', 'is-in'); }, 2000);
      });
    }, { rootMargin: '100000px 0px -6% 0px', threshold: 0 });
    function showAll() {
      io.disconnect();
      all('.is-wait').forEach(function (el) { el.classList.remove('is-wait', 'is-in'); });
    }
    els.forEach(function (el) { el.classList.add('is-wait'); io.observe(el); });
    window.addEventListener('hashchange', showAll);
    window.addEventListener('beforeprint', showAll);
    doc.addEventListener('focusin', function (e) { if (e.target.closest && e.target.closest('.is-wait')) showAll(); });
    onChange(mq, function () { if (reduced()) showAll(); });
  }

  // ---------------------------------------------------------------- phone swipe rows (fix round, FIX-KIT-2)
  // Four or more cards or audience cards, and the video grid, swipe sideways on phones (CSS,
  // blocks.css "FIX-KIT-2", and the video grid's own rule);
  // this adds the carousel's controls under the row: "2 of 4", dots, previous and next, arrow
  // keys while focus is in the row. From 640px the controls are hidden and the grid is as before.
  function swipeRows() {
    var nl = (doc.documentElement.lang || '').slice(0, 2) === 'nl';
    var of = nl ? '{i} van {n}' : '{i} of {n}';
    all('.cards:not(.cards-flow):not(.news-grid), .audience-list, .video-grid').forEach(function (list, i) {
      var min = list.classList.contains('video-grid') ? 2 : 4;   // the video grid swipes from two
      if (list.children.length < min || list.closest('.carousel, .split-form, .kc')) return;
      guard('swipe ' + i, function () {
        var nav = doc.createElement('div');
        nav.className = 'row-nav sw-nav';
        nav.innerHTML = '<p class="row-status" data-row-status aria-live="polite"></p><span class="row-dots" data-row-dots aria-hidden="true"></span>' +
          '<button type="button" class="carousel-btn" data-row-prev disabled>\u2190</button><button type="button" class="carousel-btn" data-row-next>\u2192</button>';
        nav.querySelector('[data-row-status]').setAttribute('data-of', of);
        nav.querySelector('[data-row-prev]').setAttribute('aria-label', nl ? 'Vorige' : 'Previous');
        nav.querySelector('[data-row-next]').setAttribute('aria-label', nl ? 'Volgende' : 'Next');
        list.classList.add('sw-row');
        list.parentNode.insertBefore(nav, list.nextSibling);
        row(nav, list);
      });
    });
  }

  function start() {
    guard('swipe', swipeRows);
    all('[data-row]').forEach(function (el, i) { guard('row ' + i, function () { row(el); }); });
    all('[data-tabs]').forEach(function (el, i) { guard('tabs ' + i, function () { tabs(el); }); });
    guard('draw', initDraw);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();

;
// iSHARE — moments.js: the steps path, the switch and the picker (templates/moments.html,
// css/fresh-moments.css, tools/BLOCKS.md). The page is complete without this file. Nothing plays
// by itself; the only movement answers a choice, or fills the path's line once on arrival.
(function () {
  'use strict';
  var doc = document;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(mq && mq.matches); }
  function all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function guard(name, fn) { try { fn(); } catch (e) { if (window.console) console.warn('moments.js (' + name + '):', e); } }

  // ---------------------------------------------------------------- steps path
  // The line fills step by step as the steps enter the view. The text is never dimmed. What the
  // visitor has already scrolled past counts as seen; printing or reduced motion fills it all.
  function paths() {
    var lists = all('[data-steppath]').filter(function (el) { return el.getBoundingClientRect().top > window.innerHeight * 0.75; });
    if (!lists.length || reduced() || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.classList.add('is-on');
      });
    }, { rootMargin: '100000px 0px -25% 0px', threshold: 0 });
    function full() {
      io.disconnect();
      lists.forEach(function (el) { el.classList.remove('is-filling'); });
    }
    lists.forEach(function (el) {
      el.classList.add('is-filling');
      Array.prototype.forEach.call(el.children, function (li) { io.observe(li); });
    });
    window.addEventListener('beforeprint', full);
    if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (reduced()) full(); });
  }

  // The radio buttons decide; show(i, old) puts the chosen part in view. A browser may restore an
  // earlier choice after the page has loaded (back button), so the state is read again then.
  function radios(root, parts, show) {
    var inputs = all('input[type="radio"]', root);
    var cur = 0;
    parts.forEach(function (p, i) { if (!p.hasAttribute('data-hidden')) cur = i; });
    function sync(user) {
      var i = inputs.findIndex(function (r) { return r.checked; });
      if (i < 0 || i === cur) return;
      var old = cur;
      cur = i;
      show(i, old, user);
    }
    root.addEventListener('change', function () { sync(true); });
    window.addEventListener('pageshow', function () { sync(false); });
    sync(false);
  }

  // ---------------------------------------------------------------- switch
  function initSwitch(root) {
    var panels = all('.sw-panel', root), timer;
    radios(root, panels, function (i, old, user) {
      clearTimeout(timer);
      panels.forEach(function (p, k) {
        p.classList.remove('is-drawing', 'is-leaving');
        p.toggleAttribute('data-hidden', k !== i);
      });
      if (!user || reduced()) return;
      panels[i].classList.add('is-drawing');
      panels[old].classList.add('is-leaving');
      timer = setTimeout(function () {
        panels[old].classList.remove('is-leaving');
        timer = setTimeout(function () { panels[i].classList.remove('is-drawing'); }, 500);
      }, 300);
    });
  }

  // ---------------------------------------------------------------- picker
  function initPicker(root) {
    var cards = all('.pk-card', root), rows = all('.pk-row', root);
    var say = root.querySelector('[data-picker-say]');
    radios(root, cards, function (i, old, user) {
      var top = rows[i].getBoundingClientRect().top;
      root.classList.toggle('is-changed', user);
      cards.forEach(function (c, k) { c.toggleAttribute('data-hidden', k !== i); });
      if (!user) return;
      // in one column the card above closes: the chosen row stays where the visitor touched it
      var by = rows[i].getBoundingClientRect().top - top;
      if (Math.abs(by) > 1) window.scrollBy({ top: by, behavior: 'instant' });
      if (say) say.textContent = cards[i].getAttribute('data-say') || '';
    });
  }

  function start() {
    guard('path', paths);
    all('[data-switch]').forEach(function (el, i) { guard('switch ' + i, function () { initSwitch(el); }); });
    all('[data-picker]').forEach(function (el, i) { guard('picker ' + i, function () { initPicker(el); }); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
