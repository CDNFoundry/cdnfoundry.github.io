// Loaded in <head> so the saved theme applies before the page paints. Without a saved choice the system setting decides.
// After the page loads it wires the theme button, the hero video, the screenshot modal, the flow tabs, and the copy button. Without this script every
// flow is shown in turn and the commands stay selectable.
(function () {
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var saved = null;
  try { saved = localStorage.getItem('cdnf-theme'); } catch (e) {}

  function systemTheme() { return media && media.matches ? 'dark' : 'light'; }
  function apply(theme) { root.setAttribute('data-theme', theme); }
  apply(saved === 'light' || saved === 'dark' ? saved : systemTheme());

  function wireTheme() {
    var button = document.getElementById('theme');
    if (!button) return;
    function label() {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      button.setAttribute('aria-label', 'Switch to ' + next + ' theme');
      button.setAttribute('title', 'Switch to ' + next + ' theme');
    }
    label();
    button.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem('cdnf-theme', next); } catch (e) {}
      label();
    });
    if (media && media.addEventListener) {
      media.addEventListener('change', function () {
        var stored = null;
        try { stored = localStorage.getItem('cdnf-theme'); } catch (e) {}
        if (!stored) { apply(systemTheme()); label(); }
      });
    }
  }

  // Tabs follow the WAI-ARIA tabs pattern: arrow keys, Home and End move between tabs, and the panel follows.
  function wireTabs(list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (tab) { return document.getElementById(tab.getAttribute('aria-controls')); });
    if (panels.indexOf(null) !== -1) return;

    function select(index, focus) {
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      if (focus) tabs[index].focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i, false); });
      tab.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        select(next, true);
      });
    });
    panels.forEach(function (panel, i) {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tabs[i].id);
      // A panel whose content scrolls is focusable itself; otherwise the panel takes focus.
      if (!panel.querySelector('[tabindex="0"]')) panel.tabIndex = 0;
    });
    list.closest('[data-tabs-root]').classList.add('has-tabs');
    list.hidden = false;
    select(0, false);
  }

  function wireCopy() {
    var button = document.querySelector('[data-copy]');
    if (!button || !navigator.clipboard) return;
    var source = document.getElementById(button.getAttribute('data-copy'));
    var status = document.getElementById(button.getAttribute('aria-describedby'));
    var timer = null;
    button.hidden = false;
    button.addEventListener('click', function () {
      // Copy the commands only: comment lines explain them and are not meant to be pasted.
      var text = source.textContent.split('\n').filter(function (line) { return line.trim() && line.trim().charAt(0) !== '#'; }).join('\n') + '\n';
      navigator.clipboard.writeText(text).then(function () {
        button.setAttribute('data-state', 'done');
        status.textContent = 'Commands copied.';
      }, function () {
        status.textContent = 'Copying is blocked in this browser. Select the commands and copy them.';
      });
      clearTimeout(timer);
      timer = setTimeout(function () { button.removeAttribute('data-state'); status.textContent = ''; }, 2500);
    });
  }

  function wireOverview() {
    var trigger = document.querySelector('.hero-play');
    var dialog = document.getElementById('overview');
    if (!trigger || !dialog || !dialog.showModal) return;
    var video = dialog.querySelector('video');
    var captions = video.querySelector('track');
    trigger.hidden = false;
    trigger.addEventListener('click', function () {
      dialog.showModal();
      // Keep the video and captions off the network until the visitor presses play.
      captions.src = captions.dataset.src;
      video.src = video.dataset.src;
      video.play().catch(function () { /* Native controls remain available if playback is blocked. */ });
    });
    dialog.querySelector('button').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () {
      video.pause();
      video.removeAttribute('src');
      captions.removeAttribute('src');
      video.load();
    });
  }

  // Each gallery screenshot becomes a button that opens the image for the current theme at full size in one shared modal.
  function wireShots() {
    var figures = document.querySelectorAll('.screen');
    if (!figures.length || typeof HTMLDialogElement !== 'function') return;
    var dialog = document.createElement('dialog');
    dialog.className = 'shot-dialog';
    dialog.innerHTML = '<div class="shot-dialog-bar"><span class="shot-dialog-title"></span>' +
      '<button type="button" class="button secondary small">Close</button></div><img alt="">';
    document.body.appendChild(dialog);
    var title = dialog.querySelector('.shot-dialog-title');
    var image = dialog.querySelector('img');
    dialog.querySelector('button').addEventListener('click', function () { dialog.close(); });
    // A click on the backdrop lands on the dialog element itself, not on its content.
    dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });

    Array.prototype.forEach.call(figures, function (figure) {
      var light = figure.querySelector('.shot-light');
      var dark = figure.querySelector('.shot-dark');
      if (!light || !dark) return;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'shot-open';
      light.parentNode.insertBefore(button, light);
      button.appendChild(light);
      button.appendChild(dark);
      var hint = document.createElement('span');
      hint.className = 'visually-hidden';
      hint.textContent = 'Open the full-size image';
      button.appendChild(hint);
      var heading = figure.querySelector('figcaption h3');
      button.addEventListener('click', function () {
        var shown = root.getAttribute('data-theme') === 'dark' ? dark : light;
        image.src = shown.currentSrc || shown.src;
        image.alt = shown.alt;
        image.width = Number(shown.getAttribute('width'));
        image.height = Number(shown.getAttribute('height'));
        title.textContent = heading ? heading.textContent : light.alt;
        dialog.setAttribute('aria-label', light.alt);
        dialog.showModal();
      });
    });
  }

  // While a new year is celebrated, by the date of the visitor, its scene stands on the hero screenshot. The drawing and
  // its styles load only then, and take no space in the page.
  function wireSeason() {
    var shot = document.querySelector('.hero-shot');
    var button = document.getElementById('theme');
    if (!shot || !button) return;
    import('/season/season.js').then(function (module) {
      var season = module.seasonOn();
      if (!season) return;
      module.restore();
      var sheet = document.createElement('link');
      sheet.rel = 'stylesheet';
      sheet.href = '/season/season.css';
      sheet.onload = function () {
        fetch('/season/' + season.name + '.svg').then(function (response) { return response.ok ? response.text() : Promise.reject(); }).then(function (drawing) {
          var place = document.createElement('div');
          place.className = 'season-place';
          place.appendChild(module.banner(season, drawing));
          shot.before(place);
          button.before(module.toggle('icon-button'));
          document.body.appendChild(module.fall(season));
        }).catch(function () { /* the page is complete without it */ });
      };
      document.head.appendChild(sheet);
    }).catch(function () { /* the page is complete without it */ });
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireTheme();
    wireSeason();
    wireOverview();
    wireShots();
    Array.prototype.forEach.call(document.querySelectorAll('[data-tabs]'), wireTabs);
    wireCopy();
  });
})();
