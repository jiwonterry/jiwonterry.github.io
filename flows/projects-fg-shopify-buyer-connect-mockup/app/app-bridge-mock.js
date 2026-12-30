/* App Bridge stand-in (mockup only).
 * In the real embedded app these APIs come from https://cdn.shopify.com/shopifycloud/app-bridge.js:
 *   shopify.toast.show(message, { isError, duration })
 *   shopify.resourcePicker({ type: 'product', multiple, filter })
 *   <form data-save-bar> -> contextual save bar
 * Screens call them exactly like the real API, so no screen code changes when this file is removed. */
(function () {
  'use strict';
  if (window.shopify && !window.shopify.__mock) return;

  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  /* ---------------- toast */
  var toastBox = null;
  function toast(message, opts) {
    opts = opts || {};
    if (!toastBox) {
      toastBox = document.createElement('div');
      toastBox.setAttribute('data-mockup-chrome', '');
      toastBox.style.cssText = 'position:fixed;left:50%;bottom:max(24px, env(safe-area-inset-bottom, 0px));transform:translateX(-50%);z-index:10000;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none';
      document.body.appendChild(toastBox);
    }
    var t = document.createElement('div');
    t.style.cssText = 'pointer-events:auto;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 32px);padding:10px 14px;border-radius:12px;font:500 13px/20px ShopifyInter,system-ui,sans-serif;letter-spacing:-0.13px;box-shadow:0 8px 20px rgba(0,0,0,.25);' +
      (opts.isError ? 'background:#e51c00;color:#fff' : 'background:#1a1a1a;color:#fff');
    t.textContent = message;
    toastBox.appendChild(t);
    setTimeout(function () { t.remove(); }, opts.duration || 4000);
    return 'toast-' + Date.now();
  }

  /* ---------------- resource picker (products) */
  function resourcePicker(options) {
    options = options || {};
    return new Promise(function (resolve) {
      var products = (window.MOCK && window.MOCK.shopifyProducts) || [];
      var exclude = (options.filter && options.filter.query === 'not-linked') ? null : null;
      void exclude;
      var modal = el('<s-modal id="mock-resource-picker" heading="Select product" size="base" data-mockup-chrome>' +
        '<s-stack gap="base">' +
        '<s-search-field id="rp-search" label="Search products" labelaccessibilityvisibility="exclusive" placeholder="Search products"></s-search-field>' +
        '<s-stack id="rp-list" gap="none"></s-stack></s-stack>' +
        '<s-button slot="secondary-actions" id="rp-cancel">Cancel</s-button>' +
        '<s-button slot="primary-action" variant="primary" id="rp-select" disabled>Select</s-button></s-modal>');
      document.body.appendChild(modal);
      var chosen = null;
      function draw(q) {
        var list = modal.querySelector('#rp-list');
        q = (q || '').toLowerCase();
        list.innerHTML = products.filter(function (p) {
          return !q || p.title.toLowerCase().indexOf(q) >= 0 || p.variants.some(function (v) { return (v.sku || '').toLowerCase().indexOf(q) >= 0; });
        }).map(function (p) {
          return '<s-clickable padding="small" borderradius="base" data-id="' + esc(p.id) + '">' +
            '<s-stack direction="inline" gap="small" alignitems="center">' +
            '<s-checkbox label="' + esc(p.title) + '" labelaccessibilityvisibility="exclusive"' + (chosen === p.id ? ' checked' : '') + '></s-checkbox>' +
            '<s-thumbnail size="small" alt=""' + (p.image ? ' src="' + esc(p.image) + '"' : '') + '></s-thumbnail>' +
            '<s-stack gap="none"><s-text type="strong">' + esc(p.title) + '</s-text><s-text color="subdued">' + p.variants.length + ' variant' + (p.variants.length === 1 ? '' : 's') + '</s-text></s-stack>' +
            '</s-stack></s-clickable>';
        }).join('') || '<s-text color="subdued">No products found</s-text>';
      }
      draw('');
      modal.addEventListener('click', function (e) {
        var c = e.target.closest('[data-id]');
        if (c && modal.contains(c)) { chosen = c.getAttribute('data-id'); draw(modal.querySelector('#rp-search').value); modal.querySelector('#rp-select').removeAttribute('disabled'); }
      });
      modal.querySelector('#rp-search').addEventListener('input', function (e) { draw(e.target.value); });
      function finish(sel) { modal.hideOverlay(); setTimeout(function () { modal.remove(); }, 200); resolve(sel); }
      modal.querySelector('#rp-cancel').addEventListener('click', function () { finish(undefined); });
      modal.querySelector('#rp-select').addEventListener('click', function () {
        var p = products.filter(function (x) { return x.id === chosen; })[0];
        finish(p ? [{ id: p.id, title: p.title, variants: p.variants.map(function (v) { return { id: v.id, title: v.option, sku: v.sku }; }) }] : undefined);
      });
      modal.addEventListener('hide', function () { if (modal.isConnected) setTimeout(function () { if (modal.isConnected) { modal.remove(); resolve(undefined); } }, 200); });
      setTimeout(function () { modal.showOverlay(); }, 0);
    });
  }

  /* ---------------- contextual save bar for <form data-save-bar> */
  var dirtyForm = null;
  function bar() { return document.getElementById('savebar'); }
  function markDirty(form) {
    dirtyForm = form;
    if (bar()) bar().classList.add('open');
  }
  function clearBar() { dirtyForm = null; if (bar()) bar().classList.remove('open'); }
  document.addEventListener('input', function (e) {
    var f = e.composedPath().filter(function (n) { return n.tagName === 'FORM' && n.hasAttribute('data-save-bar'); })[0];
    if (f) markDirty(f);
  }, true);
  document.addEventListener('change', function (e) {
    var f = e.target && e.target.closest && e.target.closest('form[data-save-bar]');
    if (f) markDirty(f);
  }, true);
  document.addEventListener('DOMContentLoaded', function () {
    var d = document.getElementById('savebar-discard'), s = document.getElementById('savebar-save');
    if (d) d.addEventListener('click', function () { var f = dirtyForm; clearBar(); if (f) f.dispatchEvent(new Event('reset', { bubbles: true })); });
    if (s) s.addEventListener('click', function () { var f = dirtyForm; clearBar(); if (f) f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
  });

  /* ---------------- admin title bar (App Bridge renders <s-page> heading/breadcrumb/actions outside the iframe) */
  function forward(orig) {
    return function (e) {
      e.preventDefault();
      var href = orig.getAttribute('href');
      if (href && href.charAt(0) === '#') { location.hash = href.slice(1); return; }
      var inner = orig.shadowRoot && orig.shadowRoot.querySelector('button, a');
      (inner || orig).click();
    };
  }
  function syncTitleBar() {
    var bar = document.getElementById('titlebar');
    if (!bar) return;
    var page = document.querySelector('#app-root s-page');
    if (!page) { bar.innerHTML = ''; bar.style.display = 'none'; return; }
    bar.style.display = '';
    var heading = page.getAttribute('heading') || '';
    var kids = Array.prototype.slice.call(page.children);
    var crumb = kids.filter(function (c) { return c.getAttribute('slot') === 'breadcrumb-actions'; })[0];
    var secondary = kids.filter(function (c) { return c.getAttribute('slot') === 'secondary-actions'; });
    var primary = kids.filter(function (c) { return c.getAttribute('slot') === 'primary-action'; })[0];
    var adminPage = document.body.classList.contains('admin-page');
    var titleBox = document.getElementById('admin-title');
    function btn(orig, primaryAction) {
      var attrs = ['icon', 'tone', 'disabled', 'loading', 'accessibilitylabel'].map(function (a) {
        return orig.hasAttribute(a) ? ' ' + a + '="' + esc(orig.getAttribute(a)) + '"' : '';
      }).join('');
      // A button that opens an s-menu gets a trailing caret, like "More actions" in the admin
      var menu = orig.getAttribute('commandfor') && document.getElementById(orig.getAttribute('commandfor'));
      var caret = menu && menu.tagName === 'S-MENU' ? '<span class="caret"><s-icon type="chevron-down" size="small"></s-icon></span>' : '';
      return '<s-button' + attrs + (primaryAction ? ' variant="primary"' : '') + ' data-forward="' + (primaryAction ? 'p' : 's') + '">' + esc(orig.textContent.trim()) + caret + '</s-button>';
    }
    var html;
    if (adminPage) {
      // Shopify's own resource page (e.g. product details): back button + resource breadcrumb, page actions, previous/next.
      // The page title (big, with the status badge) scrolls with the page, so it is drawn in #admin-title.
      // Opened from an app: the back button carries the app icon ("‹ [icon]", tooltip = app name) and returns to the app
      var fromApp = crumb && crumb.getAttribute('data-from-app');
      html = (fromApp
        ? '<button class="back from-app" type="button" aria-label="Back to ' + esc(fromApp) + '" data-back><s-icon type="chevron-left"></s-icon><img src="app/assets/app-icon.svg" alt=""><span class="tip" role="tooltip">' + esc(fromApp) + '</span></button>'
        : '<button class="back" type="button" aria-label="Back" data-back><s-icon type="chevron-left"></s-icon></button>') +
        '<span class="res"><svg class="res-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m13.042 6.067-1.596-3.451a1.5 1.5 0 0 0-1.644-.844l-3.734.717a1.5 1.5 0 0 0-1.052.789l-3.075 5.995a1.5 1.5 0 0 0 .647 2.018l5.333 2.748a1.5 1.5 0 0 0 2.022-.65l3.073-6.01a1.5 1.5 0 0 0 .026-1.312"/><circle cx="9" cy="5.5" r="1" fill="currentColor" stroke="none"/></svg><span class="res-name">' + esc(crumb ? crumb.textContent.trim() : '') + '</span>' +
        // Once the big title scrolls away, the admin shows "Products / <title>" here (see .admin-scrolled in index.html)
        '<span class="res-sep">/</span><span class="res-title">' + esc(heading) + '</span></span><span class="grow"></span><span class="actions">';
    } else {
      // Admin app header (as seen in the current admin): app icon + app name, then the page's actions and the app menu (…).
      // The admin does not show the s-page heading or breadcrumb here, so they are not drawn.
      html = '<img class="appicon" src="app/assets/app-icon.svg" alt=""><h1 class="appname">FASHIONGO</h1><span class="grow"></span><span class="actions">';
    }
    secondary.forEach(function (b) { html += btn(b, false); });
    if (primary) html += btn(primary, true);
    html += adminPage
      ? '</span><span class="pager"><button type="button" aria-label="Previous" data-more><s-icon type="chevron-up"></s-icon></button><button type="button" aria-label="Next" data-more><s-icon type="chevron-down"></s-icon></button></span>'
      // Admin app menu (drawn by Shopify, same for every app): Manage app / Get support / Pin to your navigation / Uninstall
      : '</span><span class="more-wrap"><button class="more" type="button" aria-label="More actions" aria-haspopup="menu" aria-expanded="false" data-appmenu><s-icon type="menu-horizontal"></s-icon></button>' +
        '<div class="app-menu" role="menu" hidden>' +
          '<button type="button" role="menuitem" data-msg="Opens the app details page in Shopify admin (Settings › Apps)"><s-icon type="apps"></s-icon>Manage app</button>' +
          '<button type="button" role="menuitem" data-msg="Opens FASHIONGO support"><s-icon type="question-circle"></s-icon>Get support</button>' +
          '<button type="button" role="menuitem" data-msg="FASHIONGO is pinned to the admin navigation"><s-icon type="pin"></s-icon>Pin to your navigation</button>' +
          '<button type="button" role="menuitem" class="danger" data-msg="Opens Shopify\'s uninstall confirmation"><s-icon type="delete"></s-icon>Uninstall</button>' +
        '</div></span>';
    bar.innerHTML = html;
    Array.prototype.forEach.call(bar.querySelectorAll('[data-more]'), function (m) {
      m.addEventListener('click', function () { window.shopify.toast.show(adminPage ? 'Shopify admin control (not part of the app)' : 'Admin app menu (not part of the app)'); });
    });
    var mb = bar.querySelector('[data-appmenu]');
    if (mb) {
      var menu = bar.querySelector('.app-menu');
      var setOpen = function (on) { menu.hidden = !on; mb.setAttribute('aria-expanded', on ? 'true' : 'false'); };
      mb.addEventListener('click', function (e) { e.stopPropagation(); setOpen(menu.hidden); });
      Array.prototype.forEach.call(menu.querySelectorAll('[data-msg]'), function (it) {
        it.addEventListener('click', function () { setOpen(false); window.shopify.toast.show(it.getAttribute('data-msg')); });
      });
    }
    var back = bar.querySelector('[data-back]');
    if (back && crumb) back.addEventListener('click', forward(crumb));
    if (titleBox) {
      if (adminPage) {
        // Status badge next to the title follows the page's Status select (Active = green, Draft = blue)
        var status = document.querySelector('#app-root s-select[label="Status"]');
        var sv = status ? (status.value || status.getAttribute('value') || '') : '';
        var badge = sv ? '<s-badge tone="' + (sv === 'active' ? 'success' : 'info') + '">' + esc(sv.charAt(0).toUpperCase() + sv.slice(1)) + '</s-badge>' : '';
        titleBox.innerHTML = '<div class="inner"><h1>' + esc(heading) + '</h1>' + badge + '</div>';
      } else titleBox.innerHTML = '';
    }
    var fwd = bar.querySelectorAll('[data-forward]'), si = 0;
    Array.prototype.forEach.call(fwd, function (b) {
      var orig = b.getAttribute('data-forward') === 'p' ? primary : secondary[si++];
      b.addEventListener('click', forward(orig));
    });
  }
  // Close the app menu on an outside click or Escape (one listener for the whole page; the title bar is redrawn often)
  function closeAppMenu(focusButton) {
    var menu = document.querySelector('#titlebar .app-menu'), mb = document.querySelector('#titlebar [data-appmenu]');
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    if (mb) { mb.setAttribute('aria-expanded', 'false'); if (focusButton) mb.focus(); }
  }
  document.addEventListener('click', function (e) { var w = document.querySelector('#titlebar .more-wrap'); if (!w || !w.contains(e.target)) closeAppMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAppMenu(true); });
  // Admin page: when the big page title has scrolled under the header, show it in the header and add the header's bottom line + shadow
  function syncAdminScroll() {
    var frame = document.getElementById('appframe');
    document.body.classList.toggle('admin-scrolled', !!frame && document.body.classList.contains('admin-page') && frame.scrollTop > 60);
  }
  document.addEventListener('DOMContentLoaded', function () {
    var frame = document.getElementById('appframe');
    if (frame) frame.addEventListener('scroll', syncAdminScroll, { passive: true });
  });
  window.addEventListener('hashchange', function () { setTimeout(syncAdminScroll, 0); });
  var tbTimer = null;
  function scheduleTitleBar() { clearTimeout(tbTimer); tbTimer = setTimeout(syncTitleBar, 0); }
  document.addEventListener('DOMContentLoaded', function () {
    var root = document.getElementById('app-root');
    if (!root) return;
    new MutationObserver(function (muts) {
      var relevant = muts.some(function (m) {
        var t = m.target;
        if (m.type === 'childList') return t === root || (t.tagName === 'S-PAGE') || (t.parentElement && t.parentElement.tagName === 'S-PAGE');
        return t.tagName === 'S-PAGE' || (t.parentElement && t.parentElement.tagName === 'S-PAGE' && t.hasAttribute('slot'));
      });
      if (relevant) scheduleTitleBar();
    }).observe(root, { childList: true, subtree: true, attributes: true, characterData: true, attributeFilter: ['heading', 'disabled', 'loading', 'href', 'slot'] });
    scheduleTitleBar();
  });

  window.shopify = {
    __mock: true,
    toast: { show: toast, hide: function () {} },
    resourcePicker: resourcePicker,
    saveBar: { show: function () { if (bar()) bar().classList.add('open'); return Promise.resolve(); }, hide: function () { clearBar(); return Promise.resolve(); } },
    loading: function () {}
  };
  window.__mockSaveBar = { clear: clearBar };
})();
