/*!
 * Polaris markup validator (mockup only)
 * Checks every <s-*> element on the page against the official Polaris 2.0 type manifest
 * (polaris-schema.json, generated from @shopify/polaris-types). Anything reported here would
 * break or look different after swapping the shim for the real polaris.js.
 *
 *   window.polarisValidate(root?)  -> array of issues
 *   The floating "Polaris check" badge shows the result for the current screen.
 */
(function () {
  'use strict';
  var schema = null;
  var GLOBAL_ATTRS = ['id', 'slot', 'hidden', 'lang', 'dir', 'tabindex', 'title', 'name'];
  // App Bridge web components are not part of Polaris but are provided by app-bridge.js in the real app.
  var APP_BRIDGE = { 's-app-nav': true };
  // Raw HTML that is fine inside screens (structure, not visuals).
  var ALLOWED_HTML = { TEMPLATE: 1, SCRIPT: 1, FORM: 1, BR: 1, STRONG: 1, EM: 1, B: 1, I: 1, A: 0, STYLE: 0 };

  function load() {
    if (schema) return Promise.resolve(schema);
    if (window.__POLARIS_SCHEMA__) { schema = window.__POLARIS_SCHEMA__; return Promise.resolve(schema); }
    var base = (document.currentScript && document.currentScript.src) || '';
    var url = (window.__POLARIS_SCHEMA_URL__ || 'polaris-shim/polaris-schema.json');
    return fetch(url).then(function (r) { return r.json(); }).then(function (j) { schema = j; return j; });
  }
  var thisScript = document.currentScript;
  if (thisScript && !window.__POLARIS_SCHEMA_URL__) {
    window.__POLARIS_SCHEMA_URL__ = thisScript.src.replace(/validate\.js(\?.*)?$/, 'polaris-schema.json');
  }

  function check(root) {
    var issues = [];
    var els = root.querySelectorAll('*');
    var icons = {}; (schema.icons || []).forEach(function (n) { icons[n] = 1; });
    Array.prototype.forEach.call(els, function (el) {
      var tag = el.tagName.toLowerCase();
      if (el.closest('[data-mockup-chrome]')) return; // mockup tooling, not screen markup
      if (tag.indexOf('s-') !== 0) {
        if (/-/.test(tag)) { issues.push({ el: el, level: 'error', msg: '<' + tag + '> is not a Polaris element' }); return; }
        if (ALLOWED_HTML[el.tagName] === 1) return;
        if (el.tagName === 'A') { issues.push({ el: el, level: 'error', msg: 'Use <s-link> instead of <a>' }); return; }
        if (el.tagName === 'STYLE') { issues.push({ el: el, level: 'error', msg: '<style> in a screen will not survive the swap' }); return; }
        issues.push({ el: el, level: 'warning', msg: 'Raw <' + tag + '> - prefer Polaris layout (s-stack / s-box / s-grid)' });
        return;
      }
      if (APP_BRIDGE[tag]) return;
      var spec = schema.elements[tag];
      if (!spec) { issues.push({ el: el, level: 'error', msg: '<' + tag + '> does not exist in Polaris 2.0' }); return; }
      Array.prototype.forEach.call(el.attributes, function (a) {
        var name = a.name.toLowerCase();
        if (name.indexOf('data-') === 0 || name.indexOf('aria-') === 0) return;
        if (name === 'class' || name === 'style') { issues.push({ el: el, level: 'error', msg: '<' + tag + '> ' + name + '="..." is ignored by real Polaris (shadow DOM). Use component attributes.' }); return; }
        if (name.indexOf('on') === 0) { issues.push({ el: el, level: 'warning', msg: '<' + tag + '> inline ' + name + ' handler - use addEventListener in the screen script' }); return; }
        var at = spec.attributes[name];
        if (!at) {
          if (GLOBAL_ATTRS.indexOf(name) >= 0) return;
          issues.push({ el: el, level: 'error', msg: '<' + tag + '> has no attribute "' + name + '"' });
          return;
        }
        var v = a.value;
        if (at.enum) {
          var list = at.enum === '@icons' ? icons : null;
          var ok = list ? (v === '' || list[v]) : at.enum.indexOf(v) >= 0 || (at.pattern && new RegExp(at.pattern).test(v));
          if (!ok && v.charAt(0) !== '@') issues.push({ el: el, level: 'error', msg: '<' + tag + ' ' + name + '="' + v + '"> is not a valid value' + (list ? ' (unknown icon)' : ' (allowed: ' + at.enum.join(', ') + ')') });
        }
      });
      var slot = el.getAttribute('slot');
      if (slot && el.parentElement) {
        var ptag = el.parentElement.tagName.toLowerCase();
        var pspec = schema.elements[ptag];
        if (pspec && pspec.slots.indexOf(slot) < 0) issues.push({ el: el, level: 'error', msg: 'slot="' + slot + '" is not a slot of <' + ptag + '> (slots: ' + (pspec.slots.filter(Boolean).join(', ') || 'default only') + ')' });
        if (!pspec && !APP_BRIDGE[ptag]) issues.push({ el: el, level: 'warning', msg: 'slot="' + slot + '" on a child of non-Polaris <' + ptag + '>' });
      }
    });
    return issues;
  }

  window.polarisValidate = function (root) {
    return load().then(function () { return check(root || document.body); });
  };

  /* ---------------- badge */
  var badge = null, panel = null;
  function ensureBadge() {
    if (badge) return;
    badge = document.createElement('button');
    badge.setAttribute('data-mockup-chrome', '');
    badge.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;font:500 12px/16px system-ui,sans-serif;padding:6px 10px;border-radius:999px;border:0;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)';
    panel = document.createElement('div');
    panel.setAttribute('data-mockup-chrome', '');
    panel.style.cssText = 'position:fixed;left:12px;bottom:48px;z-index:9999;width:420px;max-height:50vh;overflow:auto;background:#1f1f1f;color:#eee;font:12px/18px ui-monospace,monospace;border-radius:10px;padding:10px;display:none;box-shadow:0 8px 24px rgba(0,0,0,.3)';
    badge.addEventListener('click', function () { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; });
    document.body.appendChild(badge); document.body.appendChild(panel);
  }
  function describe(el) {
    var s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    var h = el.getAttribute('heading') || el.getAttribute('label');
    if (h) s += ' "' + h.slice(0, 30) + '"';
    return s;
  }
  window.polarisRefreshBadge = function (root) {
    if (!document.body) return;
    ensureBadge();
    window.polarisValidate(root).then(function (issues) {
      var errs = issues.filter(function (i) { return i.level === 'error'; }).length, warns = issues.length - errs;
      badge.textContent = errs ? 'Polaris check: ' + errs + ' error(s)' + (warns ? ', ' + warns + ' warning(s)' : '') : warns ? 'Polaris check: ' + warns + ' warning(s)' : 'Polaris check: OK';
      badge.style.background = errs ? '#c70a24' : warns ? '#ffb800' : '#29845a';
      badge.style.color = errs || !warns ? '#fff' : '#1a1a1a';
      panel.innerHTML = issues.length ? '' : 'All &lt;s-*&gt; tags and attributes match Polaris 2.0.';
      issues.forEach(function (i) {
        var row = document.createElement('div');
        row.style.cssText = 'padding:4px 0;border-bottom:1px solid #333;cursor:pointer';
        row.textContent = (i.level === 'error' ? '✖ ' : '△ ') + describe(i.el) + ' — ' + i.msg;
        row.addEventListener('click', function () { i.el.scrollIntoView({ block: 'center' }); });
        panel.appendChild(row);
      });
    });
  };
})();
