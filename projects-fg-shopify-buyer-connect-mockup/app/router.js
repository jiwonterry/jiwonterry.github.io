/* Mockup router: loads screens/<route>.html into #app-root.
 * Routes use plain hashes (#dashboard) because only those survive in an Artifact link.
 * Each screen file = Polaris markup + optional <script> (runs with `App`) +
 * optional <script type="application/json" data-scenarios> listing sample states. */
(function () {
  'use strict';
  var ROUTES = [
    { id: 'connect', title: 'Connect account', group: 'Onboarding' },
    { id: 'setup', title: 'Initial setup', group: 'Onboarding' },
    { id: 'dashboard', title: 'Dashboard', group: 'App', nav: true },
    { id: 'push-product', title: 'Push products', group: 'App', nav: true },
    { id: 'my-products', title: 'Manage products', group: 'App', nav: true },
    { id: 'match', title: 'Link existing product', group: 'App' },
    // Bulk matching (2026-11-17): opens when 2+ Shopify products are picked on Match existing product
    { id: 'match-bulk', title: 'Bulk link', group: 'App' },
    { id: 'app-settings', title: 'Settings', group: 'App', nav: true },
    // admin: true = a Shopify admin page (not the app), drawn with Shopify's resource page header and "Products" open in the left nav
    { id: 'admin-block', title: 'Products', group: 'Shopify admin', admin: true }
  ];
  var DEFAULT = 'dashboard';
  var cache = {};
  var scenarioByRoute = {};
  try { scenarioByRoute = JSON.parse(localStorage.getItem('fg-mockup-scenarios') || '{}'); } catch (e) { scenarioByRoute = {}; }

  var App = window.App = {
    route: null,
    params: {},
    scenario: 'default',
    data: window.MOCK,
    go: function (route, params) { App.params = params || {}; if (location.hash === '#' + route) render(route); else location.hash = route; },
    setScenario: function (name) {
      scenarioByRoute[App.route] = name;
      try { localStorage.setItem('fg-mockup-scenarios', JSON.stringify(scenarioByRoute)); } catch (e) {}
      render(App.route);
    },
    esc: function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },
    root: function () { return document.getElementById('app-root'); },
    $: function (sel) { return document.getElementById('app-root').querySelector(sel); },
    $$: function (sel) { return Array.prototype.slice.call(document.getElementById('app-root').querySelectorAll(sel)); }
  };

  function current() {
    var h = (location.hash || '').replace(/^#/, '');
    return ROUTES.some(function (r) { return r.id === h; }) ? h : DEFAULT;
  }

  // Over http(s) screens are fetched fresh; opened by double-click (file://) they come from app/screens-bundle.js.
  var useBundle = location.protocol === 'file:' || /[?&]bundle=1/.test(location.search);
  function fromBundle(route) {
    var b = window.__SCREENS__ || {};
    if (b[route] == null) throw new Error('Screen not found: ' + route + ' (run python3 tools/validate_mockup.py to rebuild the bundle)');
    return b[route];
  }
  function load(route) {
    if (cache[route]) return Promise.resolve(cache[route]);
    if (useBundle) {
      try { cache[route] = fromBundle(route); return Promise.resolve(cache[route]); } catch (e) { return Promise.reject(e); }
    }
    return fetch('screens/' + route + '.html', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('Screen not found: ' + route);
      return r.text();
    }).then(function (t) { cache[route] = t; return t; }, function (err) {
      if (window.__SCREENS__ && window.__SCREENS__[route] != null) { cache[route] = window.__SCREENS__[route]; return cache[route]; }
      throw err;
    });
  }

  // Opened by double-clicking index.html (file://): browsers block loading the screen files.
  function fileNotice() {
    return '<div data-mockup-chrome style="max-width:560px;margin:48px auto;padding:24px;background:#fff;border-radius:20px;box-shadow:0 0 2px rgba(0,0,0,.24),0 4px 16px rgba(0,0,0,.04);font:13px/20px ShopifyInter,system-ui,sans-serif;color:#303030">' +
      '<div style="font-size:15px;line-height:22px;font-weight:600;color:#101010;margin-bottom:8px">Open with a local server to preview</div>' +
      '<p style="margin:0 0 12px">If you double-click index.html, the browser blocks the screen files from loading (when the address starts with file://).</p>' +
      '<ol style="margin:0 0 12px;padding-left:20px"><li><b>mockup</b> folder’s <b>start-preview.command</b>: double-click it. The server starts and the browser opens.</li>' +
      '<li>The first time, if an "unidentified developer" warning appears, right-click the file → <b>Open</b> → <b>Open</b>.</li>' +
      '<li>Keep the Terminal window open while previewing. Closing it stops the server.</li></ol>' +
      '<p style="margin:0;color:#616161">You do not need these steps when opening a shared artifact link.</p></div>';
  }

  function render(route) {
    App.route = route;
    var info = ROUTES.filter(function (x) { return x.id === route; })[0];
    document.body.classList.toggle('admin-page', !!(info && info.admin));
    // Connect + Initial setup: the app menu stays hidden until setup is done (PRD: settings must be completed before push)
    document.body.classList.toggle('onboarding', !!(info && info.group === 'Onboarding'));
    if (useBundle && !window.__SCREENS__) { App.root().innerHTML = fileNotice(); return Promise.resolve(); }
    App.scenario = scenarioByRoute[route] || 'default';
    if (window.__mockSaveBar) window.__mockSaveBar.clear();
    var root = App.root();
    return load(route).then(function (html) {
      var tpl = document.createElement('template');
      tpl.innerHTML = html;
      var scenarios = ['default'];
      var labels = {};   // optional display names for the Mockup panel (data-scenario-labels), e.g. { "default": "with products" }
      var scripts = [];
      Array.prototype.slice.call(tpl.content.querySelectorAll('script')).forEach(function (s) {
        if (s.hasAttribute('data-scenarios')) { try { scenarios = JSON.parse(s.textContent); } catch (e) {} }
        else if (s.hasAttribute('data-scenario-labels')) { try { labels = JSON.parse(s.textContent); } catch (e) {} }
        else scripts.push(s.textContent);
        s.remove();
      });
      if (scenarios.indexOf(App.scenario) < 0) App.scenario = scenarios[0];
      root.innerHTML = '';
      // 2026-11-18: each screen + scenario gets its own wrapper with a stable id (e.g. dashboard-withproducts).
      // Artifact comments attach to the nearest element with an id; without this they attached to #app-root,
      // which every screen shares, so a comment showed on every screen and scenario.
      var wrap = document.createElement('div');
      // Id shaped like the ids comments did use (app-root, cn-form): lowercase letters, one hyphen, e.g. dashboard-withproducts.
      // (The first try, screen-dashboard--with-products, was not used by comments: they fell back to "#app-root > div".)
      var scnName = String(labels[App.scenario] || App.scenario).toLowerCase().replace(/[^a-z]+/g, '');
      wrap.id = route.replace(/[^a-z]+/g, '') + '-' + scnName;
      wrap.setAttribute('data-mockup-screen', route);
      wrap.appendChild(tpl.content);
      root.appendChild(wrap);
      document.getElementById('appframe').scrollTop = 0;
      scripts.forEach(function (code) {
        try { (new Function('App', code))(App); } catch (e) { console.error('[screen ' + route + ']', e); }
      });
      drawChrome(scenarios, labels);
      setTimeout(function () { if (window.polarisRefreshBadge) window.polarisRefreshBadge(root); }, 50);
    }).catch(function (e) {
      root.innerHTML = '<p class="loading">' + App.esc(e.message) + '</p>';
    });
  }

  function navLinks() {
    var nav = document.querySelector('s-app-nav');
    return nav ? Array.prototype.map.call(nav.querySelectorAll('s-link'), function (l) { return { href: l.getAttribute('href'), label: l.textContent.trim() }; }) : [];
  }

  function drawChrome(scenarios, labels) {
    labels = labels || {};
    var links = navLinks();
    var navHtml = links.map(function (l) {
      var on = l.href === '#' + App.route || ((App.route === 'match' || App.route === 'match-bulk') && l.href === '#my-products') || (App.route === 'setup' && l.href === '#app-settings');
      return '<a class="sub" href="' + l.href + '"' + (on ? ' aria-current="page"' : '') + '>' + App.esc(l.label) + '</a>';
    }).join('');
    document.getElementById('app-nav-links').innerHTML = navHtml;
    document.getElementById('mobile-nav').innerHTML = links.map(function (l) {
      return '<a href="' + l.href + '"' + (l.href === '#' + App.route ? ' aria-current="page"' : '') + '>' + App.esc(l.label) + '</a>';
    }).join('');
    var groups = {};
    ROUTES.forEach(function (r) { (groups[r.group] = groups[r.group] || []).push(r); });
    // Mockup panel: screens grouped; the current screen's scenarios open right under it in a shaded box
    var scnHtml = scenarios.length > 1 ? '<div class="scn" role="radiogroup" aria-label="Scenario"><div class="scn-title">Scenario</div>' + scenarios.map(function (s) {
      return '<label><input type="radio" name="mock-scn" value="' + App.esc(s) + '"' + (s === App.scenario ? ' checked' : '') + '>' + App.esc(labels[s] || s.replace(/-/g, ' ')) + '</label>';
    }).join('') + '</div>' : '';
    document.getElementById('mock-screens').innerHTML = Object.keys(groups).map(function (g) {
      return '<div class="hint" style="margin:6px 6px 2px">' + g + '</div>' + groups[g].map(function (r) {
        var on = r.id === App.route;
        return '<a href="#' + r.id + '"' + (on ? ' aria-current="page"' : '') + '>' + App.esc(r.title) + '</a>' + (on ? scnHtml : '');
      }).join('');
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('input[name="mock-scn"]'), function (i) {
      i.addEventListener('change', function () { App.setScenario(i.value); });
    });
    var r = ROUTES.filter(function (x) { return x.id === App.route; })[0];
    document.title = (r ? r.title + ' · ' : '') + 'FASHIONGO Buyer App Mockup';
  }

  document.getElementById('mock-tools-btn').addEventListener('click', function () {
    document.getElementById('mock-tools').classList.toggle('open');
  });
  // 2026-12-02 (Emily): a click outside the Mockup panel, or Esc, closes it
  document.addEventListener('click', function (e) {
    var tools = document.getElementById('mock-tools');
    // composedPath: still right when the clicked item was redrawn (scenario switch) or sits inside a shadow root
    var path = e.composedPath ? e.composedPath() : [e.target];
    if (!tools.classList.contains('open') || path.indexOf(tools) >= 0 || tools.contains(e.target)) return;
    // 2026-12-02 (Emily): using a popup (modal, popover, menu) or a button that opens one keeps the panel open
    var inPopup = path.some(function (n) {
      var t = n && n.tagName;
      return t === 'S-MODAL' || t === 'S-POPOVER' || t === 'S-MENU' || t === 'DIALOG' || (n.hasAttribute && n.hasAttribute('commandfor'));
    });
    if (inPopup) return;
    // Buttons that open a popup from script: wait a tick, then keep the panel if a popup is now open
    setTimeout(function () {
      var open = Array.prototype.some.call(document.querySelectorAll('s-modal, s-popover'), function (m) { return m._open || m._openState; });
      if (!open) tools.classList.remove('open');
    }, 0);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.getElementById('mock-tools').classList.remove('open');
  });
  window.addEventListener('hashchange', function () { render(current()); });
  render(current());
})();
