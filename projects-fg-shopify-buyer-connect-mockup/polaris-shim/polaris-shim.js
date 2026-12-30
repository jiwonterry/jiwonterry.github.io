/*!
 * Polaris web components SHIM (mockup only)
 * ------------------------------------------------------------
 * Draws <s-*> elements so they look like Shopify Polaris 2 ("admin-next") without loading
 * https://cdn.shopify.com/shopifycloud/polaris-2.js (which an Artifact cannot load).
 *
 * Swap rule: screens must only use real Polaris tags/attributes (checked by validate.js).
 * When the mockup is done, remove polaris-icons.js + polaris-shim.js and load polaris-2.js;
 * the screen markup stays exactly as it is.
 *
 * Visual values were measured from polaris-2.js (Polaris types 2.0.0) rendered outside the admin.
 */
(function () {
  'use strict';
  if (window.__POLARIS_SHIM__) return;
  window.__POLARIS_SHIM__ = { version: '2.0.0-shim.1' };

  var ICONS = window.__POLARIS_SHIM_ICONS || {};

  /* ---------------------------------------------------------------- tokens */
  var SPACE = { none: '0px', 'small-500': '2px', 'small-400': '4px', 'small-300': '6px', 'small-200': '8px', 'small-100': '12px', small: '12px', base: '16px', large: '20px', 'large-100': '20px', 'large-200': '24px', 'large-300': '32px', 'large-400': '40px', 'large-500': '48px' };
  var RADIUS = { none: '0px', 'small-300': '2px', 'small-200': '4px', 'small-100': '6px', small: '6px', base: '8px', large: '12px', 'large-100': '12px', 'large-200': '16px', 'large-300': '20px', max: '0px', auto: '' };
  var BWIDTH = { none: '0px', 'small-100': '0.5px', small: '0.5px', base: '1px', large: '2px', 'large-100': '2px', 'large-200': '3px' };
  var BCOLOR = { subdued: '#f2f2f2', base: '#dddddd', strong: '#c0c0c0' };
  var BSTYLE = { none: 'none', solid: 'solid', dashed: 'dashed', dotted: 'dotted', auto: 'solid' };
  var BG = { subdued: '#f7f7f7', base: '#ffffff', strong: '#f2f2f2', transparent: 'transparent' };

  var FONT = "ShopifyInter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui, sans-serif";

  /* ---------------------------------------------------------------- document level */
  (function injectDocument() {
    var head = document.head || document.documentElement;
    var s = document.createElement('style');
    s.setAttribute('data-polaris-shim', '');
    s.textContent = [
      's-avatar,s-badge,s-banner,s-box,s-button,s-button-group,s-checkbox,s-chip,s-choice,s-choice-list,s-clickable,s-clickable-chip,s-color-field,s-color-picker,s-date-field,s-date-picker,s-divider,s-drop-zone,s-email-field,s-empty-state,s-grid,s-grid-item,s-heading,s-icon,s-image,s-link,s-list-item,s-menu,s-modal,s-money-field,s-number,s-number-field,s-ordered-list,s-page,s-paragraph,s-password-field,s-popover,s-press-button,s-progress,s-query-container,s-scroll-box,s-search-field,s-section,s-select,s-spinner,s-stack,s-switch,s-table,s-table-body,s-table-cell,s-table-header,s-table-header-row,s-table-row,s-text,s-text-area,s-text-field,s-thumbnail,s-tooltip,s-unordered-list,s-url-field{display:contents}',
      's-option,s-option-group,s-tooltip,s-app-nav{display:none}',
      's-banner[hidden],s-clickable-chip[hidden]{display:none}'
    ].join('\n');
    head.appendChild(s);
  })();

  /* ---------------------------------------------------------------- helpers */
  function sheet(text) { var s = new CSSStyleSheet(); s.replaceSync(text); return s; }
  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var uid = 0;
  function nextId(p) { uid += 1; return (p || 'ps') + '-' + uid; }

  function iconSvg(name, sz) {
    var ic = ICONS[name];
    if (ic == null) return '';
    if (typeof ic === 'string') return '<svg viewBox="0 0 16 16" aria-hidden="true">' + ic + '</svg>';
    var small = sz === 'small' && ic.sb;
    return '<svg viewBox="' + (small ? ic.svb : ic.vb) + '"' + (ic.f ? ' class="fill"' : '') + ' aria-hidden="true">' + (small ? ic.sb : ic.b) + '</svg>';
  }
  function icon(name, size, extraClass) {
    if (!name) return '';
    return '<span class="icon size-' + (size || 'base') + (extraClass ? ' ' + extraClass : '') + '" aria-hidden="true">' + iconSvg(name, size) + '</span>';
  }

  // Responsive values: "@container (inline-size > 500px) large, small" -> evaluate against host width, fallback last value.
  function resolveResponsive(value, el) {
    if (!value || value.charAt(0) !== '@') return value;
    var m = value.match(/^@container\s*(\w+)?\s*\(\s*inline-size\s*([<>]=?)\s*(\d+)px\s*\)\s*([^,]+),\s*(.+)$/);
    if (!m) return value.split(',').pop().trim();
    var w = (el && el.parentElement ? el.parentElement.getBoundingClientRect().width : window.innerWidth) || window.innerWidth;
    var n = parseFloat(m[3]), op = m[2], ok = op === '>' ? w > n : op === '>=' ? w >= n : op === '<' ? w < n : w <= n;
    return (ok ? m[4] : m[5]).trim();
  }
  function spaceList(v) { return String(v).trim().split(/\s+/).map(function (t) { return SPACE[t] != null ? SPACE[t] : t; }).join(' '); }
  function radiusList(v) { return String(v).trim().split(/\s+/).map(function (t) { return RADIUS[t] != null ? RADIUS[t] : t; }).join(' '); }
  function size(v) { if (v == null || v === '' || v === 'auto' || v === 'none') return v === 'none' ? 'none' : ''; return /^-?\d+(\.\d+)?$/.test(v) ? v + 'px' : v; }

  // Shared "box" style props used by s-box, s-stack, s-grid, s-grid-item, s-clickable, s-scroll-box
  function boxStyle(el) {
    var st = [];
    var g = function (n) { var v = el.getAttribute(n); return v == null || v === '' ? null : resolveResponsive(v, el); };
    var bg = g('background'); if (bg && BG[bg]) st.push('background-color:' + BG[bg]);
    var b = g('border');
    var bw = '0px', bs = 'solid', bc = BCOLOR.base, hasBorder = false;
    if (b && b !== 'none') {
      b.split(/\s+/).forEach(function (t) {
        if (BWIDTH[t] != null) { bw = BWIDTH[t]; hasBorder = true; } else if (BCOLOR[t]) bc = BCOLOR[t]; else if (BSTYLE[t]) bs = BSTYLE[t];
      });
    }
    var w = g('borderwidth'); if (w) { bw = w.split(/\s+/).map(function (t) { return BWIDTH[t] || t; }).join(' '); hasBorder = true; }
    var s = g('borderstyle'); if (s) { bs = s.split(/\s+/).map(function (t) { return BSTYLE[t] || t; }).join(' '); }
    var c = g('bordercolor'); if (c && BCOLOR[c]) bc = BCOLOR[c];
    if (hasBorder) st.push('border-width:' + bw, 'border-style:' + bs, 'border-color:' + bc);
    var r = g('borderradius'); if (r) st.push('border-radius:' + radiusList(r));
    var p = g('padding'); if (p) st.push('padding:' + spaceList(p));
    var pb = g('paddingblock'); if (pb) { var a = spaceList(pb).split(' '); st.push('padding-block-start:' + a[0], 'padding-block-end:' + (a[1] || a[0])); }
    var pi = g('paddinginline'); if (pi) { var q = spaceList(pi).split(' '); st.push('padding-inline-start:' + q[0], 'padding-inline-end:' + (q[1] || q[0])); }
    ['blockstart', 'blockend', 'inlinestart', 'inlineend'].forEach(function (k) {
      var v = g('padding' + k); if (v) st.push('padding-' + k.replace(/(block|inline)/, '$1-') + ':' + spaceList(v));
    });
    [['blocksize', 'block-size'], ['minblocksize', 'min-block-size'], ['maxblocksize', 'max-block-size'], ['inlinesize', 'inline-size'], ['mininlinesize', 'min-inline-size'], ['maxinlinesize', 'max-inline-size']].forEach(function (pair) {
      var v = g(pair[0]); var sv = size(v); if (sv) st.push(pair[1] + ':' + sv);
    });
    var ov = g('overflow'); if (ov === 'hidden') st.push('overflow:hidden');
    if (g('display') === 'none') st.push('display:none');
    return st;
  }
  function a11yAttrs(el) {
    var out = '';
    var role = el.getAttribute('accessibilityrole');
    var map = { 'ordered-list': 'list', 'unordered-list': 'list', 'list-item': 'listitem', 'list-item-separator': 'separator', generic: '' };
    if (role && map[role] !== '') out += ' role="' + esc(map[role] || role) + '"';
    var label = el.getAttribute('accessibilitylabel'); if (label) out += ' aria-label="' + esc(label) + '"';
    var vis = el.getAttribute('accessibilityvisibility'); if (vis === 'hidden') out += ' aria-hidden="true"';
    return out;
  }
  function hasContent(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.textContent.trim()) return true;
      if (n.nodeType === 1 && !n.hasAttribute('slot')) return true;
    }
    return false;
  }
  function hasSlot(el, name) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (c.getAttribute('slot') === name) return true;
    return false;
  }
  function slotted(el) { return el.getAttribute('slot') || ''; }

  /* ---------------------------------------------------------------- shared CSS */
  var BASE_CSS = sheet([
    ':host{font-family:' + FONT + ';-webkit-font-smoothing:antialiased}',
    '.p-root{font-size:13px;line-height:20px;letter-spacing:-0.13px}',
    '*,*::before,*::after{box-sizing:border-box}',
    '.sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}',
    '.icon{display:block;flex:none;width:20px;height:20px;line-height:13px}',
    '.icon svg{display:block;width:16px;height:16px;margin:2px;fill:none;stroke:currentColor;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round;overflow:visible}',
    '.icon svg [fill="currentColor"]{stroke:none;fill:currentColor}',
    '.icon svg.fill{fill:currentColor;stroke:none}',
    '.icon.size-small{width:16px;height:16px}',
    '.icon.size-small svg{width:12px;height:12px}',
    '.spinner{display:inline-block;animation:p-spin .8s linear infinite}',
    '.spinner circle{fill:none;stroke-linecap:round}',
    '.spinner .bg{stroke:currentColor;opacity:.12}',
    '.spinner .fg{stroke:currentColor;stroke-dasharray:3 7}',
    '@keyframes p-spin{to{transform:rotate(360deg)}}',
    'button{font:inherit;letter-spacing:inherit;color:inherit;margin:0}'
  ].join('\n'));
  function spinnerSvg(px) {
    return '<svg class="spinner" width="' + px + '" height="' + px + '" viewBox="0 0 44 44" aria-hidden="true"><circle class="bg" r="14" stroke-width="3" cx="22" cy="22"></circle><circle class="fg" pathLength="10" r="14" stroke-width="3" cx="22" cy="22"></circle></svg>';
  }

  /* ---------------------------------------------------------------- base element */
  function define(tag, Cls) { if (!customElements.get(tag)) customElements.define(tag, Cls); }

  class PolarisElement extends HTMLElement {
    constructor() {
      super();
      this._shadow = this.attachShadow(this.constructor.shadowInit || { mode: 'open' });
      var own = this.constructor.styles;
      this._shadow.adoptedStyleSheets = own ? [BASE_CSS, own] : [BASE_CSS];
    }
    static get observedAttributes() { return this.attrs || []; }
    connectedCallback() {
      this._render();
      if (this.constructor.watchChildren !== false && !this._mo) {
        var self = this;
        this._mo = new MutationObserver(function () { self._render(); });
        this._mo.observe(this, { childList: true, subtree: !!this.constructor.watchSubtree, characterData: true, attributes: !!this.constructor.watchSubtree });
      }
    }
    disconnectedCallback() { if (this._mo) { this._mo.disconnect(); this._mo = null; } }
    attributeChangedCallback() { if (this.isConnected) this._render(); }
    attr(n, d) { var v = this.getAttribute(n); return v == null || v === '' ? (d === undefined ? '' : d) : v; }
    flag(n) { return this.hasAttribute(n) && this.getAttribute(n) !== 'false'; }
    _render() {
      var html = this.render();
      if (html === this._last) return;
      this._last = html;
      this._shadow.innerHTML = html;
      if (this.afterRender) this.afterRender();
    }
    render() { return '<slot></slot>'; }
  }

  /* ================================================================ LAYOUT */
  class SBox extends PolarisElement {
    render() {
      var st = boxStyle(this).concat(this.extraStyle ? this.extraStyle() : []);
      return '<span class="box"' + a11yAttrs(this) + ' style="' + esc(st.join(';')) + '"><slot></slot></span>';
    }
  }
  SBox.attrs = ['background', 'border', 'borderwidth', 'borderstyle', 'bordercolor', 'borderradius', 'padding', 'paddingblock', 'paddingblockstart', 'paddingblockend', 'paddinginline', 'paddinginlinestart', 'paddinginlineend', 'display', 'blocksize', 'minblocksize', 'maxblocksize', 'inlinesize', 'mininlinesize', 'maxinlinesize', 'accessibilityvisibility', 'accessibilityrole', 'accessibilitylabel', 'overflow'];
  SBox.styles = sheet('.box{display:block;border:0 solid #dddddd}');
  define('s-box', SBox);

  class SStack extends SBox {
    extraStyle() {
      var st = [], g = this.getAttribute.bind(this);
      var dir = resolveResponsive(g('direction') || 'block', this);
      st.push('flex-direction:' + (dir === 'inline' ? 'row' : 'column'));
      if (dir === 'inline') st.push('flex-wrap:wrap');
      var gap = g('gap'); if (gap) { var gg = spaceList(resolveResponsive(gap, this)).split(' '); st.push('row-gap:' + gg[0], 'column-gap:' + (gg[1] || gg[0])); }
      if (g('rowgap')) st.push('row-gap:' + spaceList(g('rowgap')));
      if (g('columngap')) st.push('column-gap:' + spaceList(g('columngap')));
      if (g('justifycontent')) st.push('justify-content:' + g('justifycontent'));
      if (g('alignitems')) st.push('align-items:' + g('alignitems'));
      if (g('aligncontent')) st.push('align-content:' + g('aligncontent'));
      return st;
    }
  }
  SStack.attrs = SBox.attrs.concat(['direction', 'gap', 'rowgap', 'columngap', 'justifycontent', 'alignitems', 'aligncontent']);
  SStack.styles = sheet('.box{display:flex;border:0 solid #dddddd}');
  define('s-stack', SStack);

  class SGrid extends SBox {
    extraStyle() {
      var st = [], g = this.getAttribute.bind(this);
      var cols = g('gridtemplatecolumns'); if (cols) st.push('grid-template-columns:' + resolveResponsive(cols, this));
      var rows = g('gridtemplaterows'); if (rows) st.push('grid-template-rows:' + resolveResponsive(rows, this));
      var gap = g('gap'); if (gap) { var gg = spaceList(resolveResponsive(gap, this)).split(' '); st.push('row-gap:' + gg[0], 'column-gap:' + (gg[1] || gg[0])); }
      if (g('rowgap')) st.push('row-gap:' + spaceList(g('rowgap')));
      if (g('columngap')) st.push('column-gap:' + spaceList(g('columngap')));
      ['alignitems', 'justifyitems', 'placeitems', 'aligncontent', 'justifycontent', 'placecontent'].forEach(function (k) {
        var v = g(k); if (v) st.push(k.replace(/(align|justify|place)(items|content)/, '$1-$2') + ':' + v);
      });
      return st;
    }
  }
  SGrid.attrs = SBox.attrs.concat(['gridtemplatecolumns', 'gridtemplaterows', 'gap', 'rowgap', 'columngap', 'alignitems', 'justifyitems', 'placeitems', 'aligncontent', 'justifycontent', 'placecontent']);
  SGrid.styles = sheet('.box{display:grid;border:0 solid #dddddd}');
  define('s-grid', SGrid);

  class SGridItem extends SBox {
    extraStyle() {
      var st = [];
      var c = this.getAttribute('gridcolumn'); if (c && c !== 'auto') st.push('grid-column:' + resolveResponsive(c, this));
      var r = this.getAttribute('gridrow'); if (r && r !== 'auto') st.push('grid-row:' + resolveResponsive(r, this));
      return st;
    }
  }
  SGridItem.attrs = SBox.attrs.concat(['gridcolumn', 'gridrow']);
  define('s-grid-item', SGridItem);

  class SScrollBox extends SBox {
    extraStyle() {
      var ov = this.getAttribute('overflow') || 'auto';
      var p = ov.split(' ');
      return ['overflow-x:' + p[0], 'overflow-y:' + (p[1] || p[0])];
    }
  }
  SScrollBox.attrs = SBox.attrs.concat(['snaptype', 'scrollpadding', 'scrollmargin']);
  define('s-scroll-box', SScrollBox);

  class SQueryContainer extends PolarisElement {
    render() { return '<div style="container-type:inline-size;' + (this.getAttribute('containername') ? 'container-name:' + esc(this.getAttribute('containername')) : '') + '"><slot></slot></div>'; }
  }
  SQueryContainer.attrs = ['containername'];
  define('s-query-container', SQueryContainer);

  class SDivider extends PolarisElement {
    render() {
      var d = this.attr('direction', 'inline'), c = this.attr('color', 'base');
      return '<hr class="direction-' + d + ' color-' + c + '">';
    }
  }
  SDivider.attrs = ['direction', 'color'];
  SDivider.styles = sheet('hr{margin:0;border:0;flex:none}hr.direction-inline{display:block;width:100%;height:0;border-bottom:1px solid #f2f2f2}hr.direction-block{align-self:stretch;width:1px;min-height:1em;border-right:1px solid #f2f2f2}hr.color-strong{border-color:#dddddd}');
  define('s-divider', SDivider);

  /* ================================================================ TYPOGRAPHY */
  var TEXT_TONE = { info: 'oklch(0.2715 0.0576 221.37)', success: 'oklch(0.2334 0.0796 134.14)', caution: 'oklch(0.2708 0.0638 90.28)', warning: 'oklch(0.2475 0.0726 51.49)', critical: 'oklch(0.2121 0.0942 30.9)' };
  var TEXT_CSS = [
    ':host{font-family:inherit;font-size:inherit;line-height:inherit;letter-spacing:inherit}',
    '.text{font-size:inherit}',
    '.size-small-200{font-size:10px;line-height:14px;letter-spacing:-0.1px}',
    '.size-small-100{font-size:11px;line-height:16px;letter-spacing:-0.11px}',
    '.size-small{font-size:12px;line-height:18px;letter-spacing:normal}',
    '.size-base{font-size:13px;line-height:20px;letter-spacing:-0.13px}',
    '.size-large,.size-large-100{font-size:15px;line-height:22px;letter-spacing:normal}',
    '.weight-base{font-weight:400}.weight-medium{font-weight:500}.weight-semibold{font-weight:600}.weight-bold{font-weight:600}',
    '.color-subdued{color:#4a4a4a}',
    '.tone-info{color:' + TEXT_TONE.info + '}.tone-success{color:' + TEXT_TONE.success + '}.tone-caution{color:' + TEXT_TONE.caution + '}.tone-warning{color:' + TEXT_TONE.warning + '}.tone-critical{color:' + TEXT_TONE.critical + '}',
    '.tone-neutral{color:#101010}',
    '.nums-tabular-nums{font-variant-numeric:tabular-nums}',
    '.vis-exclusive{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}',
    '.clamp{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}',
    '.redundant{text-decoration:line-through}'
  ].join('\n');
  function textClasses(el, kind) {
    var c = [kind];
    var fs = el.getAttribute('fontsize'); if (fs && fs !== 'auto') c.push('size-' + fs);
    var fw = el.getAttribute('fontweight'); if (fw && fw !== 'auto') c.push('weight-' + fw);
    var col = el.getAttribute('color'); if (col === 'subdued') c.push('color-subdued');
    var tone = el.getAttribute('tone'); if (tone && tone !== 'auto') c.push('tone-' + tone);
    var fv = el.getAttribute('fontvariantnumeric'); if (fv && fv !== 'auto' && fv !== 'normal') c.push('nums-' + fv);
    var vis = el.getAttribute('accessibilityvisibility'); if (vis === 'exclusive') c.push('vis-exclusive');
    return c;
  }
  function clampStyle(el) { var n = el.getAttribute('lineclamp'); return n && n !== 'Infinity' ? ' style="-webkit-line-clamp:' + parseInt(n, 10) + '"' : ''; }

  class SText extends PolarisElement {
    render() {
      var c = textClasses(this, 'text'), type = this.attr('type', 'generic');
      if (type === 'redundant') c.push('redundant');
      var tag = type === 'strong' ? 'strong' : type === 'address' ? 'address' : 'span';
      var aria = this.getAttribute('accessibilityvisibility') === 'hidden' ? ' aria-hidden="true"' : '';
      var dir = this.getAttribute('dir') ? ' dir="' + esc(this.getAttribute('dir')) + '"' : '';
      return '<' + tag + ' class="' + c.join(' ') + '"' + aria + dir + '><slot></slot></' + tag + '>';
    }
  }
  SText.attrs = ['color', 'type', 'tone', 'fontvariantnumeric', 'fontsize', 'fontweight', 'accessibilityvisibility', 'dir', 'interestfor'];
  SText.styles = sheet(TEXT_CSS + '\nstrong{font-weight:inherit}address{font-style:normal}');
  define('s-text', SText);

  class SNumber extends SText {}
  SNumber.attrs = ['tone', 'color', 'fontsize', 'fontweight', 'accessibilityvisibility', 'dir'];
  SNumber.styles = sheet(TEXT_CSS + '\n.text{font-variant-numeric:tabular-nums}');
  define('s-number', SNumber);

  class SParagraph extends PolarisElement {
    render() {
      var c = textClasses(this, 'text');
      if (this.getAttribute('lineclamp') && this.getAttribute('lineclamp') !== 'Infinity') c.push('clamp');
      return '<p class="' + c.join(' ') + '"' + clampStyle(this) + '><slot></slot></p>';
    }
  }
  SParagraph.attrs = ['color', 'tone', 'fontsize', 'fontweight', 'fontvariantnumeric', 'accessibilityvisibility', 'dir', 'lineclamp'];
  SParagraph.styles = sheet(TEXT_CSS + '\np{margin:0;display:block}');
  define('s-paragraph', SParagraph);

  class SHeading extends PolarisElement {
    render() {
      var c = ['heading'];
      var fs = this.getAttribute('fontsize'); if (fs && fs !== 'auto') c.push('size-' + fs);
      if (this.getAttribute('accessibilityvisibility') === 'exclusive') c.push('vis-exclusive');
      if (this.getAttribute('lineclamp') && this.getAttribute('lineclamp') !== 'Infinity') c.push('clamp');
      var role = this.getAttribute('accessibilityrole');
      var tag = role === 'presentation' || role === 'none' ? 'div' : 'h2';
      return '<' + tag + ' class="' + c.join(' ') + '"' + clampStyle(this) + '><slot></slot></' + tag + '>';
    }
  }
  SHeading.attrs = ['fontsize', 'accessibilityrole', 'accessibilityvisibility', 'lineclamp'];
  SHeading.styles = sheet(TEXT_CSS + '\n.heading{display:block;margin:0;font-weight:500;font-size:13px;line-height:20px}' +
    '.heading.size-small{font-size:12px;line-height:18px}.heading.size-large,.heading.size-large-100{font-size:15px;line-height:22px;letter-spacing:-0.15px}' +
    '.heading.size-large-200{font-size:20px;line-height:26px}.heading.size-large-300{font-size:26px;line-height:32px}.heading.size-large-400{font-size:30px;line-height:36px}');
  define('s-heading', SHeading);

  class SLink extends PolarisElement {
    render() {
      var tone = this.attr('tone', 'auto');
      var cls = ['link', 'tone-' + tone];
      if (this.closest('s-banner')) cls.push('in-banner');
      if (slotted(this) === 'breadcrumb-actions') cls.push('breadcrumb');
      var href = this.getAttribute('href');
      var target = this.getAttribute('target');
      var attrs = (href != null ? ' href="' + esc(href) + '"' : ' role="button" tabindex="0"') +
        (target && target !== 'auto' ? ' target="' + esc(target) + '"' : '') +
        (this.getAttribute('download') != null ? ' download="' + esc(this.getAttribute('download')) + '"' : '') +
        (this.getAttribute('accessibilitylabel') ? ' aria-label="' + esc(this.getAttribute('accessibilitylabel')) + '"' : '');
      return '<a class="' + cls.join(' ') + '"' + attrs + '><slot></slot></a>';
    }
  }
  SLink.attrs = ['tone', 'accessibilitylabel', 'lang', 'interestfor', 'download', 'target', 'command', 'commandfor', 'href'];
  SLink.styles = sheet([
    ':host{font-family:inherit;font-size:inherit;line-height:inherit;letter-spacing:inherit}',
    '.link{color:oklch(0.484 0.2413 262.8);text-decoration:none;border-radius:4px;cursor:pointer;outline:none}',
    '.link:hover{text-decoration:underline}',
    '.link:focus-visible{outline:2px solid #005bd3;outline-offset:1px}',
    '.link.tone-critical{color:oklch(0.5462 0.2365 28.88)}',
    '.link.tone-neutral{color:inherit;text-decoration:underline}',
    '.link.in-banner{color:inherit;text-decoration:underline}',
    '.link.breadcrumb{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:4px;border-radius:9999px;color:#4a4a4a;font-weight:500;overflow:hidden;white-space:nowrap}',
    '.link.breadcrumb:hover{text-decoration:none;background:rgba(0,0,0,.05)}'
  ].join('\n'));
  define('s-link', SLink);

  /* ================================================================ LISTS */
  function markLastItems(list) {
    var items = Array.prototype.filter.call(list.children, function (c) { return c.tagName === 'S-LIST-ITEM'; });
    items.forEach(function (it, i) { it.toggleAttribute('data-shim-last', i === items.length - 1); });
  }
  class SUnorderedList extends PolarisElement { render() { return '<ul><slot></slot></ul>'; } _render() { super._render(); markLastItems(this); } }
  SUnorderedList.styles = sheet('ul{margin:0;padding:0 0 0 16px;list-style:disc}');
  define('s-unordered-list', SUnorderedList);
  class SOrderedList extends PolarisElement { render() { return '<ol><slot></slot></ol>'; } _render() { super._render(); markLastItems(this); } }
  SOrderedList.styles = sheet('ol{margin:0;padding:0 0 0 16px;list-style:decimal}');
  define('s-ordered-list', SOrderedList);
  class SListItem extends PolarisElement {
    render() { return '<li><slot></slot></li>'; }
  }
  SListItem.styles = sheet('li{display:list-item;margin:0 0 4px}:host([data-shim-last]) li{margin-bottom:0}');
  define('s-list-item', SListItem);

  /* ================================================================ ICON / MEDIA */
  var ICON_TONE = { info: 'oklch(0.7045 0.1543 225.11)', success: 'oklch(0.7477 0.2647 137.07)', caution: 'oklch(0.8849 0.2086 94.82)', warning: 'oklch(0.7194 0.2136 47.51)', critical: 'oklch(0.5849 0.2543 28.97)' };
  class SIcon extends PolarisElement {
    render() {
      var tone = this.attr('tone', 'auto'), color = this.attr('color', 'base'), sz = this.attr('size', 'base');
      var cls = 'icon size-' + sz + ' tone-' + tone + ' color-' + color;
      return '<span class="' + cls + '" aria-hidden="true">' + iconSvg(this.getAttribute('type'), sz) + '</span>';
    }
  }
  SIcon.attrs = ['type', 'tone', 'color', 'size', 'interestfor'];
  SIcon.styles = sheet('.icon{color:inherit}.color-subdued{color:#606060}' + Object.keys(ICON_TONE).map(function (t) { return '.tone-' + t + '{color:' + ICON_TONE[t] + '}'; }).join('') + '.tone-neutral{color:#101010}');
  define('s-icon', SIcon);

  var THUMB = { 'small-200': 24, 'small-100': 32, small: 40, base: 60, large: 80, 'large-100': 100 };
  class SThumbnail extends PolarisElement {
    render() {
      var sz = this.attr('size', 'base'), px = THUMB[sz] || 60, src = this.getAttribute('src');
      var inner = src
        ? '<img src="' + esc(src) + '" alt="' + esc(this.getAttribute('alt') || '') + '" loading="' + esc(this.attr('loading', 'eager')) + '">'
        : '<div class="empty">' + icon('image', 'base') + '</div>';
      return '<div class="thumbnail" style="width:' + px + 'px;height:' + px + 'px">' + inner + '</div>';
    }
  }
  SThumbnail.attrs = ['size', 'src', 'alt', 'loading'];
  SThumbnail.styles = sheet([
    '.thumbnail{position:relative;flex:none;border-radius:clamp(6px, round(25%, 2px), 12px);overflow:hidden;background:#fff}',
    '.thumbnail::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);pointer-events:none}',
    '.thumbnail img{display:block;width:100%;height:100%;object-fit:cover}',
    '.empty{display:flex;width:100%;height:100%;align-items:center;justify-content:center;color:#606060}'
  ].join('\n'));
  define('s-thumbnail', SThumbnail);

  class SImage extends PolarisElement {
    render() {
      var ar = this.attr('aspectratio', '1/1'), fit = this.attr('objectfit', 'contain'), inl = this.attr('inlinesize', 'fill');
      var st = ['aspect-ratio:' + ar.replace(/\s/g, ''), 'object-fit:' + fit, 'width:' + (inl === 'fill' ? '100%' : 'auto')];
      boxStyle(this).forEach(function (s) { if (/^border|^border-radius/.test(s)) st.push(s); });
      return '<img src="' + esc(this.getAttribute('src') || '') + '" alt="' + esc(this.getAttribute('alt') || '') + '"' +
        (this.getAttribute('srcset') ? ' srcset="' + esc(this.getAttribute('srcset')) + '"' : '') +
        ' loading="' + esc(this.attr('loading', 'eager')) + '" style="' + esc(st.join(';')) + '">';
    }
  }
  SImage.attrs = ['loading', 'accessibilityrole', 'inlinesize', 'aspectratio', 'objectfit', 'src', 'alt', 'srcset', 'sizes', 'border', 'bordercolor', 'borderradius', 'borderstyle', 'borderwidth'];
  SImage.styles = sheet('img{display:block;max-width:100%;border:0 solid #dddddd}');
  define('s-image', SImage);

  var AVATAR = { 'small-200': 20, 'small-100': 24, small: 24, base: 28, large: 32, 'large-100': 40, 'large-200': 48 };
  var AVATAR_COLORS = ['oklch(0.7194 0.2136 47.51)', 'oklch(0.7477 0.2647 137.07)', 'oklch(0.7045 0.1543 225.11)', 'oklch(0.6 0.2 300)', 'oklch(0.5849 0.2543 28.97)', 'oklch(0.75 0.15 180)', 'oklch(0.55 0.2 262)'];
  class SAvatar extends PolarisElement {
    render() {
      var px = AVATAR[this.attr('size', 'base')] || 28, ini = this.getAttribute('initials') || '', src = this.getAttribute('src');
      var code = 0; for (var i = 0; i < ini.length; i++) code += ini.charCodeAt(i);
      var color = AVATAR_COLORS[code % AVATAR_COLORS.length];
      var inner = src ? '<img src="' + esc(src) + '" alt="' + esc(this.getAttribute('alt') || '') + '">'
        : ini ? '<svg class="initials" viewBox="0 0 40 40" width="' + px + '" height="' + px + '"><text x="50%" y="50%" dy="0.35em" text-anchor="middle" font-size="16" fill="#fff">' + esc(ini) + '</text></svg>'
          : icon('person', 'base');
      return '<span class="avatar" style="width:' + px + 'px;height:' + px + 'px;background:' + color + '">' + inner + '</span>';
    }
  }
  SAvatar.attrs = ['size', 'alt', 'src', 'initials'];
  SAvatar.styles = sheet('.avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:clamp(6px, round(30%, 2px), 12px);color:#fff;overflow:hidden;font-weight:400}.avatar img{width:100%;height:100%;object-fit:cover}');
  define('s-avatar', SAvatar);

  class SSpinner extends PolarisElement {
    render() {
      var sz = this.attr('size', 'base'), px = sz === 'large-100' ? 64 : sz === 'large' ? 44 : 20;
      return '<span class="wrap" role="status" aria-label="' + esc(this.attr('accessibilitylabel', 'Loading')) + '">' + spinnerSvg(px) + '</span>';
    }
  }
  SSpinner.attrs = ['size', 'accessibilitylabel'];
  SSpinner.styles = sheet('.wrap{display:inline-flex;color:#101010;line-height:0}');
  define('s-spinner', SSpinner);

  var PROGRESS = { auto: '#101010', neutral: '#101010', info: 'rgb(91,201,235)', success: 'rgb(138,225,86)', caution: 'rgb(255,221,52)', warning: 'rgb(255,138,62)', critical: 'oklch(0.5656 0.2454 28.92)' };
  class SProgress extends PolarisElement {
    render() {
      var max = parseFloat(this.attr('max', '1')) || 1, val = Math.max(0, Math.min(max, parseFloat(this.attr('value', '0')) || 0));
      return '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + val + '"' +
        (this.getAttribute('accessibilitylabel') ? ' aria-label="' + esc(this.getAttribute('accessibilitylabel')) + '"' : '') +
        '><div class="indicator" style="width:' + (val / max * 100) + '%;background:' + (PROGRESS[this.attr('tone', 'auto')] || PROGRESS.auto) + '"></div></div>';
    }
  }
  SProgress.attrs = ['accessibilitylabel', 'max', 'tone', 'value'];
  SProgress.styles = sheet('.progress{width:100%;height:6px;border-radius:9999px;background:#f2f2f2;overflow:hidden}.indicator{height:100%;border-radius:9999px;transition:width .3s}');
  define('s-progress', SProgress);

  /* ================================================================ BADGE / CHIP */
  var BADGE = {
    auto: ['rgba(0,0,0,0.05)', '#4a4a4a'], neutral: ['rgba(0,0,0,0.05)', '#4a4a4a'],
    info: ['oklch(0.8637 0.1018 216.95)', 'rgb(1,89,111)'], success: ['oklch(0.9053 0.1942 133.49)', 'rgb(33,75,3)'],
    caution: ['oklch(0.9167 0.1785 98)', 'rgb(87,65,0)'], warning: ['oklch(0.8497 0.1229 65.04)', 'rgb(111,46,1)'],
    critical: ['oklch(0.897 0.0609 23.88)', 'rgb(126,16,12)']
  };
  class SBadge extends PolarisElement {
    render() {
      var tone = this.attr('tone', 'auto'), ic = this.getAttribute('icon'), t = BADGE[tone] || BADGE.auto;
      return '<div class="p-root badge' + (ic ? ' with-icon' : '') + '" style="background:' + t[0] + ';color:' + t[1] + '">' +
        (ic ? icon(ic, 'small') : '') + '<span class="content"><slot></slot></span></div>';
    }
  }
  SBadge.attrs = ['color', 'icon', 'size', 'tone'];
  SBadge.styles = sheet('.badge{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:1px 6px;border-radius:8px;font-size:12px;font-weight:500;line-height:18px;letter-spacing:-0.12px;vertical-align:middle;width:max-content}.badge.with-icon{padding-left:4px}.content{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}');
  define('s-badge', SBadge);

  var CHIP_CSS = [
    '.chip{display:inline-flex;align-items:center;gap:2px;max-width:100%;height:20px;padding:2px 8px;border-radius:8px;background:rgba(0,0,0,0.05);color:#4a4a4a;font-size:12px;font-weight:500;line-height:18px;letter-spacing:-0.12px;overflow:hidden;width:max-content}',
    '.chip.color-subdued{background:rgba(0,0,0,0.03)}.chip.color-strong{background:rgba(0,0,0,0.1);color:#101010}',
    '.content{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
    '.graphic{display:inline-flex;margin-left:-4px}',
    'button{all:unset;display:inline-flex;align-items:center;gap:2px;cursor:pointer;min-width:0;line-height:18px}',
    '.clickable{cursor:pointer}.clickable:hover{background:rgba(0,0,0,0.08)}',
    '.chip.has-remove{padding:2px 2px 2px 8px}',
    '.remove{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:6px;color:#606060}.remove:hover{background:rgba(0,0,0,0.08)}',
    '.disabled{opacity:.5;cursor:default}'
  ].join('\n');
  class SChip extends PolarisElement {
    render() {
      return '<span class="p-root chip color-' + this.attr('color', 'base') + '"' + (this.getAttribute('accessibilitylabel') ? ' aria-label="' + esc(this.getAttribute('accessibilitylabel')) + '"' : '') + '>' +
        (hasSlot(this, 'graphic') ? '<span class="graphic"><slot name="graphic"></slot></span>' : '') + '<span class="content"><slot></slot></span></span>';
    }
  }
  SChip.attrs = ['color', 'accessibilitylabel', 'removable'];
  SChip.styles = sheet(CHIP_CSS);
  define('s-chip', SChip);

  class SClickableChip extends PolarisElement {
    render() {
      var rem = this.flag('removable');
      return '<div class="p-root chip clickable color-' + this.attr('color', 'base') + (rem ? ' has-remove' : '') + (this.flag('disabled') ? ' disabled' : '') + '">' +
        '<button class="content-button"' + (this.flag('disabled') ? ' disabled' : '') + '>' + (hasSlot(this, 'graphic') ? '<span class="graphic"><slot name="graphic"></slot></span>' : '') + '<span class="content"><slot></slot></span></button>' +
        (rem ? '<button class="remove" aria-label="Remove">' + icon('x', 'small') + '</button>' : '') + '</div>';
    }
    afterRender() {
      var self = this, r = this._shadow.querySelector('.remove');
      if (r) r.addEventListener('click', function (e) { e.stopPropagation(); self.dispatchEvent(new Event('remove', { bubbles: true })); self.hidden = true; self.dispatchEvent(new Event('afterhide', { bubbles: true })); });
    }
  }
  SClickableChip.attrs = ['hidden', 'disabled', 'href', 'removable', 'color', 'interestfor', 'accessibilitylabel', 'command', 'commandfor'];
  SClickableChip.styles = sheet(CHIP_CSS);
  SClickableChip.watchChildren = true;
  define('s-clickable-chip', SClickableChip);

  /* ================================================================ BUTTON */
  var PRIMARY_IMG = 'radial-gradient(50% 50% at 50% 0%, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 100%), radial-gradient(49.59% 37.11% at 50.41% 101.56%, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 66.46%)';
  var PRIMARY_SHADOW = 'rgba(0,0,0,0.13) 0px 1px 0.5px -0.5px, rgba(0,0,0,0.13) 0px 1px 2px -0.5px, rgba(0,0,0,0.13) 0px 4px 6px -2px, rgba(0,0,0,0.13) 0px 2px 3px -1.5px, rgb(16,16,16) 0px 0px 4px 1px inset, rgba(255,255,255,0.1) 0px 0px 4px 2px inset, rgba(255,255,255,0.75) 0px 0px 12px -6px inset';
  var CRIT_SHADOW = 'rgba(229,0,0,0.16) 0px 1px 0.5px -0.5px, rgba(229,0,0,0.16) 0px 1px 2px -0.5px, rgba(229,0,0,0.16) 0px 4px 6px -2px, rgba(255,0,0,0.1) 0px 2px 3px -1.5px, rgb(245,0,0) 0px 0px 4px 1px inset, rgba(255,255,255,0.1) 0px 0px 4px 2px inset, rgba(255,255,255,0.75) 0px 0px 12px -6px inset';
  var ELEVATED_SHADOW = 'rgba(0,0,0,0.07) 0px 0px 0px 1px, rgba(0,0,0,0.03) 0px 2px 20px 0px, rgba(0,0,0,0.03) 0px 5px 20px 0px, rgba(0,0,0,0.03) 0px 8px 60px 0px';
  var BANNER_TONE = {
    info: { bg: 'oklch(0.95 0.0448 212.63)', fg: 'oklch(0.2715 0.0576 221.37)', body: 'rgb(1,89,111)', icon: 'oklch(0.7045 0.1543 225.11)', center: '#ffffff', name: 'info-filled' },
    success: { bg: 'oklch(0.9672 0.0599 131.73)', fg: 'oklch(0.2334 0.0796 134.14)', body: 'rgb(33,75,3)', icon: 'oklch(0.7477 0.2647 137.07)', center: '#ffffff', name: 'check-circle-filled' },
    warning: { bg: 'oklch(0.9662 0.0722 97.61)', fg: 'oklch(0.2708 0.0638 90.28)', body: 'rgb(87,65,0)', icon: 'oklch(0.8849 0.2086 94.82)', center: 'oklch(0.2708 0.0638 90.28)', name: 'alert-circle-filled' },
    critical: { bg: 'oklch(0.9516 0.0263 17.5)', fg: 'oklch(0.2121 0.0942 30.9)', body: 'rgb(126,16,12)', icon: 'oklch(0.5849 0.2543 28.97)', center: '#ffffff', name: 'alert-circle-filled' }
  };

  var BUTTON_CSS = [
    '.button{all:unset;box-sizing:border-box;position:relative;display:inline-flex;align-items:center;justify-content:center;gap:2px;height:28px;min-height:28px;padding:6px 12px;border-radius:9999px;font-family:inherit;font-size:12px;font-weight:500;line-height:16px;letter-spacing:-0.12px;white-space:nowrap;cursor:pointer;color:#101010;max-width:100%;vertical-align:middle;-webkit-tap-highlight-color:transparent}',
    '.button:focus-visible{outline:2px solid #005bd3;outline-offset:1px}',
    '.fill,.deco{position:absolute;inset:0;border-radius:inherit;pointer-events:none}',
    '.content{position:relative;display:flex;align-items:center;gap:2px;min-width:0}',
    '.text{display:flex;min-width:0}',
    '.text ::slotted(*){min-width:0}',
    '.icon-with-text{padding:4px 12px 4px 6px}',
    // Text button that opens an s-menu (real Polaris "menu-activator"): text + small chevron-down, no leading icon
    '.menu-activator{padding:4px 6px 4px 12px}.menu-activator .content{gap:2px}.disclosure{display:inline-flex}',
    '.icon-only{width:28px;padding:4px}',
    '.icon-only .text{display:none}',
    /* auto/secondary (gray fill) */
    '.look-secondary .fill{background:#ebebeb}',
    '.look-secondary:hover .fill{background:#e3e3e3}',
    '.look-secondary:active .fill{background:#d4d4d4}',
    /* elevated white (page header / modal) */
    '.look-elevated .fill{background:#ffffff}',
    '.look-elevated .deco{box-shadow:' + ELEVATED_SHADOW + '}',
    '.look-elevated:hover .fill{background:#f7f7f7}',
    /* primary */
    '.look-primary{background-color:#101010;background-image:' + PRIMARY_IMG + ';box-shadow:' + PRIMARY_SHADOW + ';color:#fff}',
    '.look-primary:hover{background-color:#2a2a2a}',
    '.look-primary.tone-critical{background-color:oklch(0.5656 0.2454 28.92);box-shadow:' + CRIT_SHADOW + '}',
    '.look-primary.tone-critical:hover{background-color:oklch(0.52 0.23 28.92)}',
    /* tertiary */
    '.look-tertiary:hover .fill{background:rgba(0,0,0,0.05)}',
    '.look-tertiary:active .fill{background:rgba(0,0,0,0.08)}',
    /* critical (non primary) */
    '.look-secondary.tone-critical,.look-elevated.tone-critical,.look-tertiary.tone-critical{color:rgb(126,16,12)}',
    '.look-secondary.tone-critical .fill{background:oklch(0.947 0.03 20.5)}',
    '.look-secondary.tone-critical:hover .fill{background:oklch(0.92 0.045 20.5)}',
    /* banner tinted */
    '.look-banner .fill{background:var(--banner-btn)}',
    '.look-banner .fill::after{content:"";position:absolute;inset:0;border-radius:inherit;background:rgba(0,0,0,0.06)}',
    '.look-banner:hover .fill::after{background:rgba(0,0,0,0.1)}',
    /* menu items */
    '.look-menu{width:100%;justify-content:flex-start;border-radius:8px;padding:6px 8px;font-size:13px;line-height:20px;font-weight:400;letter-spacing:-0.13px;height:auto;min-height:32px}',
    '.look-menu.icon-with-text{padding:6px 8px 6px 6px}',
    '.look-menu .content{gap:6px}',
    '.look-menu:hover .fill{background:rgba(0,0,0,0.05)}',
    '.look-menu.tone-critical{color:oklch(0.5462 0.2365 28.88)}',
    /* disabled */
    '.disabled{cursor:default;color:#a6a6a6!important}',
    '.disabled .fill{background:rgba(0,0,0,0.03)!important}',
    '.disabled .deco{box-shadow:none!important}',
    '.disabled.look-primary{background:rgba(0,0,0,0.08)!important;box-shadow:none!important;color:#fff!important}',
    '.disabled.look-tertiary .fill{background:transparent!important}',
    /* loading */
    '.loading .content{color:transparent}',
    '.loading .spin{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#4a4a4a}',
    '.loading.look-primary{background:rgba(0,0,0,0.08)!important;box-shadow:none!important}',
    '.fill-width{display:flex;width:100%}',
    '.press-pressed .fill{background:#d4d4d4!important}'
  ].join('\n');

  function buttonLook(el, variant) {
    var slot = slotted(el);
    var inModal = el.closest('s-modal'), inPage = el.closest('s-page');
    var inBanner = el.closest('s-banner');
    var inMenu = el.closest('s-menu');
    if (inMenu && el.parentElement && el.parentElement.closest('s-menu') === inMenu) return 'menu';
    if (variant === 'primary') return 'primary';
    if (variant === 'tertiary') return 'tertiary';
    var container = el.parentElement;
    if (variant === 'auto' && slot === 'primary-action') {
      if (container && /^S-(PAGE|MODAL|EMPTY-STATE|BUTTON-GROUP|SECTION)$/.test(container.tagName)) return 'primary';
    }
    if (inBanner && !inModal) return 'banner';
    if (container && (container.tagName === 'S-PAGE' || container.tagName === 'S-MODAL') && (slot === 'secondary-actions' || slot === 'primary-action')) return 'elevated';
    if (container && container.tagName === 'S-PAGE' && slot === 'breadcrumb-actions') return 'elevated';
    void inPage;
    return 'secondary';
  }

  class SButton extends PolarisElement {
    render() {
      var variant = this.attr('variant', 'auto'), tone = this.attr('tone', 'auto'), ic = this.getAttribute('icon');
      var look = buttonLook(this, variant);
      var textual = hasContent(this);
      // Real Polaris: a text button whose commandfor is an s-menu shows a trailing chevron and drops its icon (checked 2026-11-17)
      var cf = this.getAttribute('commandfor'), cfEl = cf && document.getElementById(cf);
      var activator = textual && look !== 'menu' && cfEl && cfEl.tagName === 'S-MENU';
      if (activator) ic = null;
      var cls = ['button', 'look-' + look, 'tone-' + tone];
      if (activator) cls.push('menu-activator');
      if (ic && textual) cls.push('icon-with-text');
      if (ic && !textual) cls.push('icon-only');
      var disabled = this.flag('disabled'), loading = this.flag('loading');
      if (disabled) cls.push('disabled');
      if (loading) cls.push('loading');
      if (this.attr('inlinesize', 'auto') === 'fill') cls.push('fill-width');
      if (this.pressedClass) cls.push(this.pressedClass());
      var style = '';
      if (look === 'banner') { var b = this.closest('s-banner'); var bt = BANNER_TONE[(b && b.getAttribute('tone')) || 'info'] || BANNER_TONE.info; style = ' style="--banner-btn:' + bt.bg + ';color:' + bt.fg + '"'; }
      var href = this.getAttribute('href');
      var label = this.getAttribute('accessibilitylabel');
      var common = ' class="' + cls.join(' ') + '"' + style + (label ? ' aria-label="' + esc(label) + '"' : '') + (disabled ? ' aria-disabled="true"' : '');
      var inner = '<span class="fill"></span><span class="deco"></span><span class="content">' + (ic ? icon(ic, 'base') : '') + '<span class="text"><slot></slot></span>' + (activator ? '<span class="disclosure">' + icon('chevron-down', 'small') + '</span>' : '') + '</span>' +
        (loading ? '<span class="spin">' + spinnerSvg(16) + '</span>' : '');
      if (href && !disabled) {
        var tg = this.getAttribute('target');
        return '<a' + common + ' href="' + esc(href) + '"' + (tg && tg !== 'auto' ? ' target="' + esc(tg) + '"' : '') + (this.getAttribute('download') != null ? ' download' : '') + '>' + inner + '</a>';
      }
      return '<button' + common + ' type="' + esc(this.attr('type', 'button')) + '"' + (disabled ? ' disabled' : '') + '>' + inner + '</button>';
    }
    afterRender() {
      var self = this, b = this._shadow.querySelector('.button');
      b.addEventListener('click', function (e) {
        if (self.flag('disabled') || self.flag('loading')) { e.preventDefault(); e.stopPropagation(); return; }
        var type = self.attr('type', 'button');
        if (type === 'submit' || type === 'reset') {
          var form = self.closest('form');
          if (form) { if (type === 'submit') { if (form.requestSubmit) form.requestSubmit(); else form.submit(); } else form.reset(); }
        }
      });
    }
  }
  SButton.attrs = ['tone', 'icon', 'accessibilitylabel', 'variant', 'lang', 'type', 'interestfor', 'disabled', 'download', 'target', 'command', 'commandfor', 'href', 'inlinesize', 'loading', 'slot'];
  SButton.styles = sheet(BUTTON_CSS);
  SButton.watchChildren = true;
  define('s-button', SButton);

  class SPressButton extends SButton {
    pressedClass() { return this.flag('pressed') ? 'press-pressed' : ''; }
    afterRender() {
      super.afterRender();
      var self = this;
      this._shadow.querySelector('.button').setAttribute('aria-pressed', String(this.flag('pressed')));
      this._shadow.querySelector('.button').addEventListener('click', function () {
        if (self.flag('disabled')) return;
        self.toggleAttribute('pressed', !self.flag('pressed'));
      });
    }
  }
  SPressButton.attrs = ['tone', 'icon', 'variant', 'disabled', 'accessibilitylabel', 'lang', 'inlinesize', 'loading', 'pressed'];
  define('s-press-button', SPressButton);

  class SButtonGroup extends PolarisElement {
    render() {
      var gap = this.attr('gap', 'base') === 'none' ? '0px' : '8px';
      return '<div class="group" role="group"' + (this.getAttribute('accessibilitylabel') ? ' aria-label="' + esc(this.getAttribute('accessibilitylabel')) + '"' : '') + ' style="gap:' + gap + '"><slot name="secondary-actions"></slot><slot></slot><slot name="primary-action"></slot></div>';
    }
  }
  SButtonGroup.attrs = ['accessibilitylabel', 'gap'];
  SButtonGroup.styles = sheet('.group{display:flex;flex-wrap:wrap;align-items:center}');
  define('s-button-group', SButtonGroup);

  class SClickable extends SBox {
    render() {
      var st = boxStyle(this);
      var href = this.getAttribute('href'), dis = this.flag('disabled');
      var tag = href ? 'a' : 'button';
      return '<' + tag + ' class="p-root clickable' + (dis ? ' disabled' : '') + '"' + (href ? ' href="' + esc(href) + '"' : ' type="' + esc(this.attr('type', 'button')) + '"') + (dis ? ' disabled' : '') + a11yAttrs(this) + ' style="' + esc(st.join(';')) + '"><slot></slot></' + tag + '>';
    }
  }
  SClickable.attrs = SBox.attrs.concat(['loading', 'lang', 'disabled', 'type', 'interestfor', 'download', 'target', 'command', 'commandfor', 'href']);
  SClickable.styles = sheet('.clickable{all:unset;box-sizing:border-box;display:block;cursor:pointer;border:0 solid #dddddd;color:inherit;font:inherit}.clickable:hover{background-color:rgba(0,0,0,0.03)}.clickable:focus-visible{outline:2px solid #005bd3;outline-offset:1px}.disabled{cursor:default;opacity:.5}');
  define('s-clickable', SClickable);

  /* ================================================================ BANNER */
  class SBanner extends PolarisElement {
    connectedCallback() {
      super.connectedCallback();
      var self = this;
      if (!this._ro) {
        this._ro = new ResizeObserver(function () {
          var b = self._shadow.querySelector('.banner'); if (!b) return;
          b.classList.toggle('narrow', b.getBoundingClientRect().width < 490);
        });
        setTimeout(function () { var b = self._shadow.querySelector('.banner'); if (b) { self._ro.observe(b); b.classList.toggle('narrow', b.getBoundingClientRect().width > 0 && b.getBoundingClientRect().width < 490); } }, 0);
      }
    }
    afterRender() {
      var self = this, d = this._shadow.querySelector('.dismiss button');
      if (d) d.addEventListener('click', function () { self.dispatchEvent(new Event('dismiss', { bubbles: true })); self.hidden = true; self.dispatchEvent(new Event('afterhide', { bubbles: true })); });
      var b = this._shadow.querySelector('.banner');
      if (b && this._ro) { b.classList.toggle('narrow', b.getBoundingClientRect().width > 0 && b.getBoundingClientRect().width < 490); this._ro.disconnect(); this._ro.observe(b); }
    }
    render() {
      var tone = this.attr('tone', 'auto'); if (tone === 'auto') tone = 'info';
      var t = BANNER_TONE[tone] || BANNER_TONE.info;
      var heading = this.getAttribute('heading');
      var actions = hasSlot(this, 'secondary-actions');
      var center = 'radial-gradient(circle, ' + t.center + ' 0px, ' + t.center + ' 43.4%, transparent 43.4%)';
      return '<div class="p-root banner' + (this.parentElement && this.parentElement.tagName === 'S-PAGE' ? ' in-page' : '') + '" role="' + (tone === 'critical' ? 'alert' : 'status') + '" style="background:' + t.bg + ';color:' + t.fg + '">' +
        '<div class="body"><div class="content"><div class="lead"><div class="bicon" style="color:' + t.icon + ';background-image:' + center + '">' + icon(t.name, 'base') + '</div>' +
        (heading ? '<h2 class="heading">' + esc(heading) + '</h2>' : '') + '</div>' +
        '<span class="text" style="color:' + t.body + '"><slot></slot></span></div>' +
        (actions ? '<div class="actions"><slot name="secondary-actions"></slot></div>' : '') +
        (this.flag('dismissible') ? '<div class="dismiss"><button aria-label="Dismiss">' + icon('x', 'small') + '</button></div>' : '') +
        '</div></div>';
    }
  }
  SBanner.attrs = ['tone', 'heading', 'dismissible', 'hidden'];
  SBanner.styles = sheet([
    '.banner{position:relative;display:block;width:100%;border-radius:20px}',
    '.banner.in-page{margin-bottom:16px}',
    '.body{display:flex;align-items:center;gap:12px 16px;padding:16px}',
    '.content{flex:1;min-width:0;line-height:20px}',
    '.lead{display:inline-flex;align-items:center;gap:6px;margin-right:6px;vertical-align:top;height:20px}',
    '.bicon{display:flex;flex:none;width:20px;height:20px;border-radius:16px;line-height:0;align-self:flex-start}',
    '.heading{display:block;margin:0;font-size:13px;font-weight:500;line-height:20px}',
    '.text{display:inline-block;max-width:100%;vertical-align:top}',
    '.actions{display:flex;gap:10px;align-items:flex-start;flex:none}',
    /* admin-next: round dismiss button sits on the top-right corner (-6px / -5px), banner-colored with a 2px white ring; shown on hover */
    '.dismiss{position:absolute;top:-6px;right:-5px;display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;opacity:0;transition:opacity .1s;background:inherit}',
    '.dismiss::after{content:"";position:absolute;inset:0;border:2px solid #fff;border-radius:inherit;pointer-events:none}',
    '@media (pointer:coarse){.dismiss{opacity:1}}',
    '.banner:hover .dismiss,.dismiss:focus-within{opacity:1}',
    '.dismiss button{all:unset;display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;cursor:pointer;color:inherit}',
    '.dismiss button:hover{background:rgba(0,0,0,0.06)}',
    '.narrow .body{flex-wrap:wrap;align-items:flex-start}',
    '.narrow .content{flex:1 1 0}',
    '.narrow .actions{order:3;flex-basis:100%}'
  ].join('\n'));
  define('s-banner', SBanner);

  /* ================================================================ PAGE / SECTION */
  var PAGE_MAX = { small: 784, base: 966, large: 1200 };
  class SPage extends PolarisElement {
    render() {
      var heading = this.getAttribute('heading');
      var crumbs = hasSlot(this, 'breadcrumb-actions'), sec = hasSlot(this, 'secondary-actions'), prim = hasSlot(this, 'primary-action'), aside = hasSlot(this, 'aside');
      // inlinesize: small / base / large, or a length the Polaris schema allows ("100%", "1600px") — 2026-11-18
      var isz = this.attr('inlinesize', 'base');
      var custom = /^(\d+(\.\d+)?(px|%)|0)$/.test(isz) ? isz : null;
      var max = PAGE_MAX[isz] || PAGE_MAX.base;
      var maxCss = custom || (max + 'px');
      if (window.shopify) {
        // Embedded in the Shopify admin: App Bridge shows the heading, breadcrumb and actions in the admin title bar,
        // so the page only lays out its content (measured from polaris-2.js with App Bridge present).
        return '<main class="p-root page embedded' + (aside ? ' has-aside' : '') + '">' +
          (hasSlot(this, 'supplemental-start') ? '<div class="supplemental"><slot name="supplemental-start"></slot></div>' : '') +
          '<div class="egrid"' + (aside ? '' : ' style="grid-template-columns:min(100%, ' + maxCss + ')"') + '><div class="page-content"><slot></slot></div>' +
          (aside ? '<aside class="aside"><slot name="aside"></slot></aside>' : '') + '</div></main>';
      }
      var header = (crumbs || sec || prim)
        ? '<div class="page-header"><div class="toolbar"><span class="crumbs"><slot name="breadcrumb-actions"></slot></span><div class="spacer"></div><div class="actions"><slot name="secondary-actions"></slot><slot name="primary-action"></slot></div></div></div>'
        : '';
      return '<main class="p-root page' + (aside ? ' has-aside' : '') + '">' + header +
        '<div class="grid" style="max-width:' + (custom ? 'calc(' + custom + ' + 64px)' : (max + 64) + 'px') + '">' +
        '<div class="main">' + (heading ? '<div class="inline-header"><h1 class="page-heading">' + esc(heading) + '</h1></div>' : '') +
        (hasSlot(this, 'supplemental-start') ? '<div class="supplemental"><slot name="supplemental-start"></slot></div>' : '') +
        '<div class="page-content"><slot></slot></div></div>' +
        (aside ? '<aside class="aside"><slot name="aside"></slot></aside>' : '') +
        '</div></main>';
    }
  }
  SPage.attrs = ['inlinesize', 'heading'];
  SPage.watchChildren = true;
  SPage.styles = sheet([
    '.page{display:block;padding:0 0 16px;color:#101010}',
    '.page-header{display:flex;align-items:center;min-height:52px}',
    '.toolbar{display:flex;align-items:center;width:100%;margin:0 auto;padding:0 4px 0 16px;min-height:28px}',
    '.crumbs{display:flex;align-items:center}',
    '.spacer{flex:1}',
    '.actions{display:flex;gap:6px;align-items:center;justify-content:flex-end}',
    '.grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px 48px;margin:0 auto;padding:8px 32px 0}',
    '.has-aside .grid{grid-template-columns:minmax(0,1fr) 280px}',
    '.page:not(:has(.page-header)) .grid{padding-top:20px}',
    '.inline-header{padding:0 0 12px}',
    '.page-heading{margin:0;font-size:26px;font-weight:500;line-height:32px;letter-spacing:-0.55px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
    '.page-content{padding-top:1px;display:flex;flex-direction:column}',
    '.aside{display:flex;flex-direction:column;min-width:0;padding-top:6px;margin-top:-6px}',
    '.supplemental{margin-bottom:16px}',
    '@media (max-width:760px){.has-aside .grid{grid-template-columns:minmax(0,1fr)}}',
    '.embedded{container-type:inline-size;container-name:s-internal-page;padding:16px 0}',
    '.egrid{display:grid;justify-content:center;column-gap:48px;row-gap:16px;padding:0 32px}',
    '.embedded.has-aside .egrid{grid-template-columns:minmax(auto, 760px)}',
    '@container s-internal-page (inline-size >= 784px){.embedded.has-aside .egrid{grid-template-columns:minmax(400px, 760px) minmax(240px, 280px)}}',
    /* Mockup frame only: on Shopify admin pages (product page around the admin block) the frame draws the big page title above the main column,
       and the right column starts level with that title. --mock-admin-title-offset is 0 everywhere else. */
    '@container s-internal-page (inline-size >= 784px){.embedded.has-aside .aside{margin-top:calc(-6px - var(--mock-admin-title-offset, 0px))}}',
    '.embedded .page-content{padding-top:0;min-width:0}'
  ].join('\n'));
  define('s-page', SPage);

  class SSection extends PolarisElement {
    render() {
      var level = 1, p = this.parentElement, aside = slotted(this) === 'aside';
      while (p) { if (p.tagName === 'S-SECTION') level++; if (p.getAttribute && p.getAttribute('slot') === 'aside') aside = true; if (p.tagName === 'S-MODAL') level = Math.max(level, 2); p = p.parentElement; }
      var heading = this.getAttribute('heading'), sub = this.getAttribute('subheading');
      var pad = this.attr('padding', 'base');
      var hasActions = hasSlot(this, 'primary-action') || hasSlot(this, 'secondary-actions') || hasSlot(this, 'accessory');
      var header = (heading || sub || hasActions)
        ? '<div class="header"><div class="header-start">' + (heading ? '<h2 class="heading">' + esc(heading) + '</h2>' : '') + (sub ? '<p class="sub">' + esc(sub) + '</p>' : '') + '</div>' +
        (hasActions ? '<div class="header-actions"><slot name="accessory"></slot><slot name="secondary-actions"></slot><slot name="primary-action"></slot></div>' : '') + '</div>'
        : '';
      var kind = aside && level === 1 ? 'aside' : level === 1 ? 'top' : 'nested';
      if (kind === 'top' && this.parentElement && this.parentElement.tagName === 'S-PAGE') kind += ' in-page';
      return '<section class="p-root section ' + kind + ' padding-' + pad + '"' + (this.getAttribute('accessibilitylabel') ? ' aria-label="' + esc(this.getAttribute('accessibilitylabel')) + '"' : '') + '>' +
        header + '<div class="card">' + (hasSlot(this, 'graphic') ? '<slot name="graphic"></slot>' : '') + '<slot></slot>' + (hasSlot(this, 'supplemental') ? '<slot name="supplemental"></slot>' : '') + '</div></section>';
    }
  }
  SSection.attrs = ['accessibilitylabel', 'heading', 'subheading', 'padding'];
  SSection.watchChildren = true;
  SSection.styles = sheet([
    '.section{display:flex;flex-direction:column;min-width:0}',
    '.card{display:flex;flex-direction:column;gap:8px;min-width:0}',
    '.heading{margin:0;font-weight:500}',
    '.sub{margin:2px 0 0;color:#4a4a4a}',
    '.header{display:flex;align-items:center;gap:8px 16px}',
    '.header-start{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
    '.header-actions{display:flex;gap:8px;align-items:center}',
    /* top level */
    '.top.in-page{margin:0 0 16px}',
    '.top .header{padding:16px 0 0;margin:0 0 12px;min-height:44px}',
    '.top .heading{font-size:15px;line-height:22px;letter-spacing:-0.15px}',
    '.top .card{padding:16px;border-radius:20px;background:#fff;box-shadow:rgba(0,0,0,0.24) 0px 0px 2px 0px, rgba(0,0,0,0.02) 0px 2px 12px 0px, rgba(0,0,0,0.02) 0px 4px 16px 0px, rgba(0,0,0,0.02) 0px 4px 48px 0px;overflow:clip}',
    '.top.padding-none .card{padding:0}',
    /* in a grid row the card stretches to the tallest card (like real Polaris) */
    '.top .card{flex:1 1 auto}',
    /* first top section directly under the page heading: no top padding on header */
    /* aside */
    '.aside{padding:0 0 16px;margin:0 0 17px}',
    '.aside .header{margin:0 0 8px;min-height:28px}',
    '.aside .heading{font-size:13px;color:#606060}',
    '.aside .card{background:transparent}',
    /* nested */
    '.nested .header{margin:0 0 8px}',
    '.nested .heading{font-size:13px;line-height:20px}',
    '.nested.padding-none .card{padding:0}'
  ].join('\n'));
  define('s-section', SSection);

  /* ================================================================ EMPTY STATE */
  class SEmptyState extends PolarisElement {
    render() {
      var heading = this.getAttribute('heading');
      var hasActions = hasSlot(this, 'primary-action') || hasSlot(this, 'secondary-actions');
      return '<div class="p-root empty-state">' + (hasSlot(this, 'graphic') ? '<div class="graphic"><slot name="graphic"></slot></div>' : '') +
        '<div class="text-content">' + (heading ? '<h2 class="heading">' + esc(heading) + '</h2>' : '') + (hasSlot(this, 'subheading') ? '<div class="subheading"><slot name="subheading"></slot></div>' : '') + '</div>' +
        (hasActions ? '<div class="actions"><slot name="secondary-actions"></slot><slot name="primary-action"></slot></div>' : '') + '</div>';
    }
  }
  SEmptyState.attrs = ['heading'];
  SEmptyState.watchChildren = true;
  SEmptyState.styles = sheet([
    '.empty-state{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px 0;text-align:center}',
    '.graphic{display:flex;justify-content:center;max-width:226px}',
    '.text-content{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:400px}',
    '.heading{margin:0;font-size:15px;font-weight:500;line-height:22px;letter-spacing:-0.15px}',
    '.subheading{color:#4a4a4a}',
    '.actions{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}'
  ].join('\n'));
  define('s-empty-state', SEmptyState);

  /* ================================================================ FORM FIELDS */
  var FIELD_CSS = [
    '.field{display:flex;flex-direction:column;gap:6px;min-width:0;width:100%}',
    '.label{font-weight:500;cursor:default;color:#101010}',
    '.label .req{color:oklch(0.2121 0.0942 30.9)}',
    '.wrap{position:relative;display:flex;align-items:center;gap:8px;min-height:30px;padding:0 12px;border-radius:12px;background:#fff;box-shadow:rgba(0,0,0,0.04) 0px 2px 3px -1px, rgba(0,0,0,0.04) 0px 3px 4px -1.5px, rgba(0,0,0,0.13) 0px 0px 0px 1px;overflow:hidden;white-space:nowrap;cursor:text}',
    '.wrap:hover{box-shadow:rgba(0,0,0,0.04) 0px 2px 3px -1px, rgba(0,0,0,0.04) 0px 3px 4px -1.5px, rgba(0,0,0,0.22) 0px 0px 0px 1px}',
    '.wrap:focus-within{box-shadow:rgba(0,0,0,0.04) 0px 2px 3px -1px, rgba(0,0,0,0.04) 0px 3px 4px -1.5px, #101010 0px 0px 0px 1px}',
    '.wrap.error{box-shadow:rgb(235,0,20) 0px 0px 0px 1px, rgba(0,0,0,0.04) 0px 4px 5px -2px, rgba(0,0,0,0.04) 0px 3px 4px -1.5px, rgba(0,0,0,0.04) 0px 2px 3px -1px, rgba(224,61,80,0.05) 0px 0px 8px 1px inset}',
    '.inner{display:flex;align-items:center;gap:4px;flex:1;min-width:0}',
    'input,textarea{all:unset;box-sizing:border-box;flex:1;min-width:0;width:100%;height:20px;font:inherit;letter-spacing:inherit;color:#101010}',
    'textarea{height:auto;white-space:pre-wrap;padding:5px 0;resize:none;display:block}',
    'input::placeholder,textarea::placeholder{color:#4a4a4a;opacity:1}',
    'input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}',
    '.affix{display:flex;align-items:center;gap:4px;color:#4a4a4a;flex:none}',
    '.prefix-icon{margin-left:-4px;color:#606060}',
    '.prefix-icon .icon{color:#606060}',
    '.details{color:#4a4a4a;font-size:12px;line-height:18px;letter-spacing:-0.06px;display:flex;gap:2px;align-items:flex-start}',
    '.err{color:oklch(0.5462 0.2365 28.88);font-size:12px;line-height:18px;letter-spacing:-0.12px;display:flex;gap:2px;align-items:flex-start}',
    '.err .icon{margin-top:1px}',
    '.hidden{display:none!important}',
    '.disabled .label{color:#a6a6a6}',
    '.disabled .wrap{background:#fff;box-shadow:rgba(0,0,0,0.1) 0px 0px 0px 1px;cursor:default}',
    '.disabled input,.disabled textarea,.disabled input::placeholder,.disabled .affix{color:#a6a6a6}',
    '.readonly .wrap{background:#f7f7f7}',
    '.iconbtn{all:unset;display:flex;align-items:center;justify-content:center;width:20px;height:20px;margin:0 -3px;border-radius:6px;cursor:pointer;color:#606060;flex:none}',
    '.iconbtn:hover{background:rgba(0,0,0,0.06)}',
    '.chevrons{display:flex;flex-direction:column;flex:none;width:28px;height:32px;margin:0 -12px 0 0}',
    '.chevrons button{all:unset;box-sizing:border-box;display:flex;width:28px;height:16px;cursor:pointer;color:#4a4a4a}',
    '.chevrons .inc{padding:4px 4px 0}.chevrons .dec{padding:0 4px 4px}',
    '.inner-bg{display:flex;align-items:center;justify-content:center;width:20px;height:12px;background:rgba(0,0,0,0.08)}',
    '.inc .inner-bg{border-radius:8px 8px 0 0}.dec .inner-bg{border-radius:0 0 8px 8px}',
    '.chevrons button:hover .inner-bg{background:rgba(0,0,0,0.13)}',
    '.wrap:has(.chevrons){min-height:32px}'
  ].join('\n');

  class FieldBase extends PolarisElement {
    constructor() { super(); this._id = nextId('field'); this._value = null; }
    get value() { return this._value != null ? this._value : (this.getAttribute('value') || ''); }
    set value(v) { this._value = v == null ? '' : String(v); var i = this._input(); if (i && i.value !== this._value) i.value = this._value; }
    get name() { return this.getAttribute('name') || ''; }
    get disabled() { return this.flag('disabled'); }
    set disabled(v) { this.toggleAttribute('disabled', !!v); }
    _input() { return this._shadow.querySelector('input,textarea'); }
    focus() { var i = this._input(); if (i) i.focus(); }
    blur() { var i = this._input(); if (i) i.blur(); }
    attributeChangedCallback(name, oldV, newV) {
      if (name === 'value') { this._value = null; var i = this._input(); if (i) { i.value = newV || ''; return; } }
      super.attributeChangedCallback();
    }
    inputType() { return 'text'; }
    extraInputAttrs() { return ''; }
    prefixHtml() {
      var ic = this.getAttribute('icon'), pre = this.getAttribute('prefix');
      var out = '';
      if (ic) out += '<span class="affix prefix-icon">' + icon(ic, 'base') + '</span>';
      if (pre) out += '<span class="affix">' + esc(pre) + '</span>';
      return out;
    }
    suffixHtml() { var s = this.getAttribute('suffix'); return s ? '<span class="affix">' + esc(s) + '</span>' : ''; }
    rightHtml() { return ''; }
    controlHtml() {
      var val = this.value;
      return '<input id="' + this._id + '" type="' + this.inputType() + '" value="' + esc(val) + '"' +
        (this.getAttribute('placeholder') ? ' placeholder="' + esc(this.getAttribute('placeholder')) + '"' : '') +
        (this.flag('disabled') ? ' disabled' : '') + (this.flag('readonly') ? ' readonly' : '') + (this.flag('required') ? ' required' : '') +
        (this.getAttribute('name') ? ' name="' + esc(this.getAttribute('name')) + '"' : '') +
        (this.getAttribute('autocomplete') ? ' autocomplete="' + esc(this.getAttribute('autocomplete')) + '"' : '') +
        (this.getAttribute('maxlength') && this.getAttribute('maxlength') !== 'Infinity' ? ' maxlength="' + esc(this.getAttribute('maxlength')) + '"' : '') +
        (this.getAttribute('minlength') ? ' minlength="' + esc(this.getAttribute('minlength')) + '"' : '') +
        (this.getAttribute('label') && this.getAttribute('labelaccessibilityvisibility') === 'exclusive' ? ' aria-label="' + esc(this.getAttribute('label')) + '"' : '') +
        this.extraInputAttrs() + '>';
    }
    render() {
      var label = this.getAttribute('label'), vis = this.attr('labelaccessibilityvisibility', 'visible');
      var details = this.getAttribute('details'), error = this.getAttribute('error');
      var hasDetails = !!details || hasSlot(this, 'details'), hasError = !!error || hasSlot(this, 'error');
      var cls = ['p-root', 'field']; if (this.flag('disabled')) cls.push('disabled'); if (this.flag('readonly')) cls.push('readonly');
      return '<div class="' + cls.join(' ') + '">' +
        (label ? '<label class="label' + (vis === 'exclusive' ? ' sr-only' : '') + '" for="' + this._id + '"><span class="label-content">' + esc(label) + (this.flag('required') ? '<span class="req" aria-hidden="true"> *</span>' : '') + '</span></label>' : '') +
        '<div class="wrap' + (hasError ? ' error' : '') + '">' +
        '<div class="inner">' + this.prefixHtml() + this.controlHtml() + this.suffixHtml() + '</div>' + this.rightHtml() +
        (hasSlot(this, 'accessory') ? '<slot name="accessory"></slot>' : '') +
        '</div>' +
        (hasError ? '<div class="err">' + icon('alert-circle', 'small') + '<span><slot name="error">' + esc(error || '') + '</slot></span></div>' : '') +
        (hasDetails ? '<div class="details"><slot name="details">' + esc(details || '') + '</slot></div>' : '') +
        '</div>';
    }
    afterRender() {
      var self = this, i = this._input(), w = this._shadow.querySelector('.wrap');
      if (w && i) w.addEventListener('mousedown', function (e) { if (e.target === w || e.target.classList.contains('inner')) { e.preventDefault(); i.focus(); } });
      if (!i) return;
      i.addEventListener('input', function () { self._value = i.value; });
      i.addEventListener('change', function () { self._value = i.value; self.dispatchEvent(new Event('change', { bubbles: true })); });
      i.addEventListener('focus', function () { self.dispatchEvent(new FocusEvent('focus')); });
      i.addEventListener('blur', function () { self.dispatchEvent(new FocusEvent('blur')); });
      if (this.wire) this.wire(i);
    }
  }
  FieldBase.styles = sheet(FIELD_CSS);
  FieldBase.watchChildren = true;
  var FIELD_ATTRS = ['id', 'disabled', 'name', 'value', 'details', 'error', 'label', 'required', 'labelaccessibilityvisibility', 'placeholder', 'readonly', 'autocomplete'];

  class STextField extends FieldBase {}
  STextField.attrs = FIELD_ATTRS.concat(['icon', 'maxlength', 'minlength', 'suffix', 'prefix']);
  define('s-text-field', STextField);

  class SEmailField extends FieldBase { inputType() { return 'email'; } }
  SEmailField.attrs = FIELD_ATTRS.concat(['maxlength', 'minlength']);
  define('s-email-field', SEmailField);

  class SUrlField extends FieldBase { inputType() { return 'url'; } }
  SUrlField.attrs = FIELD_ATTRS.concat(['maxlength', 'minlength']);
  define('s-url-field', SUrlField);

  class SSearchField extends FieldBase {
    inputType() { return 'search'; }
    prefixHtml() { return '<span class="affix prefix-icon">' + icon('search', 'base') + '</span>'; }
  }
  SSearchField.attrs = FIELD_ATTRS.concat(['maxlength', 'minlength']);
  define('s-search-field', SSearchField);

  class SPasswordField extends FieldBase {
    inputType() { return this._show ? 'text' : 'password'; }
    rightHtml() { return '<button class="iconbtn" type="button" aria-label="' + (this._show ? 'Hide password' : 'Show password') + '">' + icon(this._show ? 'hide' : 'view', 'base') + '</button>'; }
    wire() {
      var self = this, b = this._shadow.querySelector('.iconbtn');
      b.addEventListener('click', function () { self._show = !self._show; self._last = null; self._render(); self.focus(); });
    }
  }
  SPasswordField.attrs = FIELD_ATTRS.concat(['maxlength', 'minlength']);
  define('s-password-field', SPasswordField);

  class SNumberField extends FieldBase {
    inputType() { return 'number'; }
    extraInputAttrs() {
      var o = ' inputmode="' + esc(this.attr('inputmode', 'decimal')) + '"';
      ['min', 'max', 'step'].forEach(function (k) { var v = this.getAttribute(k); if (v && !/Infinity/.test(v)) o += ' ' + k + '="' + esc(v) + '"'; }, this);
      return o;
    }
    rightHtml() { return '<div class="chevrons"><button type="button" class="inc" tabindex="-1" aria-hidden="true"><span class="inner-bg">' + icon('chevron-up', 'small') + '</span></button><button type="button" class="dec" tabindex="-1" aria-hidden="true"><span class="inner-bg">' + icon('chevron-down', 'small') + '</span></button></div>'; }
    wire(i) {
      var self = this;
      function step(d) {
        if (self.flag('disabled') || self.flag('readonly')) return;
        var st = parseFloat(self.attr('step', '1')) || 1, v = parseFloat(i.value || '0') || 0, n = v + d * st;
        var mn = parseFloat(self.getAttribute('min')), mx = parseFloat(self.getAttribute('max'));
        if (!isNaN(mn)) n = Math.max(mn, n); if (!isNaN(mx)) n = Math.min(mx, n);
        var dec = (String(st).split('.')[1] || '').length;
        i.value = n.toFixed(dec); self._value = i.value;
        self.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        self.dispatchEvent(new Event('change', { bubbles: true }));
      }
      this._shadow.querySelector('.inc').addEventListener('click', function () { step(1); });
      this._shadow.querySelector('.dec').addEventListener('click', function () { step(-1); });
    }
  }
  SNumberField.attrs = FIELD_ATTRS.concat(['inputmode', 'max', 'suffix', 'prefix', 'min', 'step']);
  define('s-number-field', SNumberField);

  class SMoneyField extends FieldBase {
    inputType() { return 'text'; }
    prefixHtml() {
      var cc = this.attr('currencycode', 'auto');
      var sym = { auto: '$', USD: '$', CAD: '$', AUD: '$', EUR: '\u20ac', GBP: '\u00a3', JPY: '\u00a5', KRW: '\u20a9' }[cc] || cc;
      return '<span class="affix">' + esc(sym) + '</span>';
    }
    extraInputAttrs() { return ' inputmode="decimal"'; }
    wire(i) {
      var self = this;
      i.addEventListener('blur', function () {
        var n = parseFloat(i.value.replace(/[^0-9.\-]/g, ''));
        if (!isNaN(n)) { i.value = n.toFixed(2); self._value = i.value; }
      });
    }
  }
  SMoneyField.attrs = FIELD_ATTRS.concat(['max', 'min', 'currencycode']);
  define('s-money-field', SMoneyField);

  class SDateField extends FieldBase {
    rightHtml() { return '<span class="affix">' + icon('calendar', 'base') + '</span>'; }
  }
  SDateField.attrs = FIELD_ATTRS.concat(['view', 'allow', 'disallow', 'allowdays', 'disallowdays']);
  define('s-date-field', SDateField);

  class SColorField extends FieldBase {
    prefixHtml() { return '<span class="affix"><span style="display:block;width:16px;height:16px;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15);background:' + esc(this.value || '#ffffff') + '"></span></span>'; }
  }
  SColorField.attrs = FIELD_ATTRS.concat(['alpha']);
  define('s-color-field', SColorField);

  class STextArea extends FieldBase {
    controlHtml() {
      var rows = parseInt(this.attr('rows', '2'), 10) || 2;
      return '<textarea id="' + this._id + '" rows="' + rows + '" style="height:' + (rows * 20 + 12) + 'px"' +
        (this.getAttribute('placeholder') ? ' placeholder="' + esc(this.getAttribute('placeholder')) + '"' : '') +
        (this.flag('disabled') ? ' disabled' : '') + (this.flag('readonly') ? ' readonly' : '') +
        (this.getAttribute('maxlength') && this.getAttribute('maxlength') !== 'Infinity' ? ' maxlength="' + esc(this.getAttribute('maxlength')) + '"' : '') + '>' + esc(this.value) + '</textarea>';
    }
  }
  STextArea.attrs = FIELD_ATTRS.concat(['maxlength', 'minlength', 'rows']);
  STextArea.styles = sheet(FIELD_CSS + '\n.wrap{align-items:flex-start;padding:0 2px 0 12px}textarea{padding:6px 0}');
  define('s-text-area', STextArea);

  /* ---------------- select */
  class SOption extends HTMLElement {
    static get observedAttributes() { return ['value', 'selected', 'disabled']; }
    attributeChangedCallback() { var s = this.closest('s-select'); if (s && s._render) { s._last = null; s._render(); } }
  }
  define('s-option', SOption);
  class SOptionGroup extends HTMLElement {}
  define('s-option-group', SOptionGroup);

  class SSelect extends PolarisElement {
    constructor() { super(); this._id = nextId('select'); this._value = null; }
    get value() {
      if (this._value != null) return this._value;
      if (this.getAttribute('value') != null) return this.getAttribute('value');
      var sel = this.querySelector('s-option[selected]');
      if (sel) return sel.getAttribute('value') || '';
      if (this.getAttribute('placeholder')) return '';
      var first = this.querySelector('s-option');
      return first ? first.getAttribute('value') || '' : '';
    }
    set value(v) { this._value = v == null ? '' : String(v); this._last = null; this._render(); }
    attributeChangedCallback(n) { if (n === 'value') this._value = null; super.attributeChangedCallback(); }
    optionsHtml(val) {
      var out = '';
      if (this.getAttribute('placeholder')) out += '<option value="" disabled' + (val === '' ? ' selected' : '') + ' hidden>' + esc(this.getAttribute('placeholder')) + '</option>';
      Array.prototype.forEach.call(this.children, function (c) {
        if (c.tagName === 'S-OPTION') out += '<option value="' + esc(c.getAttribute('value') || '') + '"' + ((c.getAttribute('value') || '') === val ? ' selected' : '') + (c.hasAttribute('disabled') ? ' disabled' : '') + '>' + esc(c.textContent.trim()) + '</option>';
        if (c.tagName === 'S-OPTION-GROUP') {
          out += '<optgroup label="' + esc(c.getAttribute('label') || '') + '"' + (c.hasAttribute('disabled') ? ' disabled' : '') + '>';
          Array.prototype.forEach.call(c.querySelectorAll('s-option'), function (o) { out += '<option value="' + esc(o.getAttribute('value') || '') + '"' + ((o.getAttribute('value') || '') === val ? ' selected' : '') + (o.hasAttribute('disabled') ? ' disabled' : '') + '>' + esc(o.textContent.trim()) + '</option>'; });
          out += '</optgroup>';
        }
      });
      return out;
    }
    render() {
      var val = this.value, label = this.getAttribute('label'), vis = this.attr('labelaccessibilityvisibility', 'visible');
      var opt = Array.prototype.filter.call(this.querySelectorAll('s-option'), function (o) { return (o.getAttribute('value') || '') === val; })[0];
      var shown = opt ? opt.textContent.trim() : '';
      var error = this.getAttribute('error'), details = this.getAttribute('details');
      var hasError = !!error || hasSlot(this, 'error'), hasDetails = !!details || hasSlot(this, 'details');
      var dis = this.flag('disabled');
      return '<div class="p-root field' + (dis ? ' disabled' : '') + '">' + (label ? '<label class="label' + (vis === 'exclusive' ? ' sr-only' : '') + '" for="' + this._id + '"><span class="label-content">' + esc(label) + (this.flag('required') ? '<span class="req" aria-hidden="true"> *</span>' : '') + '</span></label>' : '') +
        '<div class="select wrap' + (hasError ? ' error' : '') + '">' + (this.getAttribute('icon') ? '<span class="affix prefix-icon">' + icon(this.getAttribute('icon'), 'base') + '</span>' : '') +
        '<span class="value' + (shown ? '' : ' placeholder') + '">' + esc(shown || this.getAttribute('placeholder') || '') + '</span>' + icon('select', 'base', 'chev') +
        '<select id="' + this._id + '"' + (dis ? ' disabled' : '') + (this.getAttribute('name') ? ' name="' + esc(this.getAttribute('name')) + '"' : '') + '>' + this.optionsHtml(val) + '</select></div>' +
        (hasError ? '<div class="err">' + icon('alert-circle', 'small') + '<span><slot name="error">' + esc(error || '') + '</slot></span></div>' : '') +
        (hasDetails ? '<div class="details"><slot name="details">' + esc(details || '') + '</slot></div>' : '') + '</div>';
    }
    afterRender() {
      var self = this, s = this._shadow.querySelector('select');
      s.addEventListener('change', function () {
        self._value = s.value; self._last = null; self._render();
        self.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        self.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
  }
  SSelect.attrs = ['value', 'icon', 'id', 'disabled', 'name', 'details', 'error', 'label', 'required', 'labelaccessibilityvisibility', 'placeholder'];
  SSelect.watchChildren = true;
  SSelect.watchSubtree = true;
  SSelect.styles = sheet(FIELD_CSS + '\n.select{display:flex;gap:0;padding:5px 8px 5px 12px;cursor:pointer}.select .prefix-icon{margin-right:8px}.field>.details:last-child{margin-bottom:6px}.select .value{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.select .value.placeholder{color:#8a8a8a}.chev{color:#707070}select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font:inherit}.select:focus-within{box-shadow:rgba(0,0,0,0.04) 0px 2px 3px -1px, rgba(0,0,0,0.04) 0px 3px 4px -1.5px, #101010 0px 0px 0px 1px}');
  define('s-select', SSelect);

  /* ---------------- checkbox / switch / choice */
  var CHECK_CSS = [
    'label.row{display:inline-flex;align-items:flex-start;gap:8px;padding:4px 0;line-height:20px;cursor:pointer;max-width:100%}',
    'label.row.no-visible-label{padding:2px 0}',
    '.control{position:relative;display:flex;align-items:center;width:16px;height:20px;flex:none}',
    '.control input{position:absolute;inset:0;margin:0;opacity:0;cursor:pointer}',
    '.box{display:flex;align-items:center;justify-content:center;width:14px;height:14px;margin:1px;border-radius:4px;background:#fff;box-shadow:rgba(0,0,0,0.04) 0px 2px 3px -1px, rgba(0,0,0,0.04) 0px 3px 4px -1.5px, rgba(0,0,0,0.2) 0px 0px 0px 1px;color:#fff}',
    '.box svg{display:none;width:12px;height:12px;flex:none;fill:none;stroke:#fff;stroke-width:1.5px;stroke-linecap:round;stroke-linejoin:round}',
    '.box .ind{width:12px;height:12px;fill:#fff;stroke:none}',
    '.on .box{width:16px;height:16px;margin:0;border-radius:5px;background:#101010;box-shadow:rgba(0,0,0,0.13) 0px 1px 1px -0.5px, rgba(0,0,0,0.4) 0px 0px 0px 0.5px inset, rgba(255,255,255,0.42) 0px 1.5px 2px -1px inset}',
    '.on.checked .box .chk{display:block}',
    '.on.indeterminate .box .ind{display:block}',
    '.radio{display:block;width:14px;height:14px;margin:1px;border-radius:50%;background:#fff;box-shadow:rgba(0,0,0,0.04) 0px 2px 3px -1px, rgba(0,0,0,0.04) 0px 3px 4px -1.5px, rgba(0,0,0,0.2) 0px 0px 0px 1px;position:relative}',
    '.on .radio{width:16px;height:16px;margin:0;background:#101010;box-shadow:rgba(0,0,0,0.13) 0px 1px 1px -0.5px, rgba(0,0,0,0.4) 0px 0px 0px 0.5px inset, rgba(255,255,255,0.42) 0px 1.5px 2px -1px inset}',
    '.on .radio::after{content:"";position:absolute;left:4px;top:4px;width:8px;height:8px;border-radius:50%;background:#fff}',
    '.details{padding:0 0 0 24px;color:#4a4a4a;font-size:12px;line-height:16px;letter-spacing:-0.06px}',
    '.err{padding:0 0 0 24px;color:oklch(0.5462 0.2365 28.88);font-size:12px;line-height:16px;display:flex;gap:2px}',
    '.disabled{cursor:default;color:#a6a6a6}',
    '.disabled .box,.disabled .radio{background:rgba(0,0,0,0.03);box-shadow:rgba(0,0,0,0.08) 0px 0px 0px 1px}',
    '.root{line-height:0}',
    '.root>label{line-height:20px}',
    '.root>.details,.root>.err{line-height:16px}'
  ].join('\n');
  var CHECK_SVG = '<svg class="chk" viewBox="0 0 12 12"><path d="M2.625 6.5L4.31197 8.74929C4.40826 8.87769 4.59887 8.88338 4.70266 8.76097L9.375 3.25"></path></svg>' +
    '<svg class="ind" viewBox="0 0 12 12"><path fill-rule="evenodd" d="M2 6c0-.345.28-.625.625-.625h6.748a.625.625 0 1 1 0 1.25h-6.748a.625.625 0 0 1-.625-.625"></path></svg>';

  class SCheckbox extends PolarisElement {
    constructor() { super(); this._checked = null; this._ind = null; }
    get checked() { return this._checked != null ? this._checked : this.flag('checked'); }
    set checked(v) { this._checked = !!v; this._last = null; this._render(); }
    get indeterminate() { return this._ind != null ? this._ind : this.flag('indeterminate'); }
    set indeterminate(v) { this._ind = !!v; this._last = null; this._render(); }
    get value() { return this.getAttribute('value') || 'on'; }
    attributeChangedCallback(n) { if (n === 'checked') this._checked = null; if (n === 'indeterminate') this._ind = null; super.attributeChangedCallback(); }
    render() {
      var chk = this.checked, ind = this.indeterminate, dis = this.flag('disabled');
      var label = this.getAttribute('label'), vis = this.attr('labelaccessibilityvisibility', 'visible');
      var details = this.getAttribute('details'), error = this.getAttribute('error');
      var on = chk || ind;
      return '<div class="p-root root"><label class="row' + (on ? ' on' : '') + (chk && !ind ? ' checked' : '') + (ind ? ' indeterminate' : '') + (dis ? ' disabled' : '') + (vis === 'exclusive' || !label ? ' no-visible-label' : '') + '">' +
        '<span class="control"><input type="checkbox"' + (chk ? ' checked' : '') + (dis ? ' disabled' : '') + (this.getAttribute('accessibilitylabel') ? ' aria-label="' + esc(this.getAttribute('accessibilitylabel')) + '"' : '') + '><span class="box">' + CHECK_SVG + '</span></span>' +
        (label ? '<span class="' + (vis === 'exclusive' ? 'sr-only' : 'lbl') + '">' + esc(label) + '</span>' : '') + '</label>' +
        (error || hasSlot(this, 'error') ? '<div class="err">' + icon('alert-circle', 'small') + '<span><slot name="error">' + esc(error || '') + '</slot></span></div>' : '') +
        (details || hasSlot(this, 'details') ? '<div class="details"><slot name="details">' + esc(details || '') + '</slot></div>' : '') + '</div>';
    }
    afterRender() {
      var self = this, i = this._shadow.querySelector('input');
      i.addEventListener('change', function () {
        self._checked = i.checked; self._ind = false; self._last = null; self._render();
        self.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        self.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
  }
  SCheckbox.attrs = ['indeterminate', 'required', 'labelaccessibilityvisibility', 'value', 'disabled', 'accessibilitylabel', 'checked', 'details', 'error', 'label', 'name'];
  SCheckbox.styles = sheet(CHECK_CSS);
  SCheckbox.watchChildren = true;
  define('s-checkbox', SCheckbox);

  class SSwitch extends SCheckbox {
    render() {
      var chk = this.checked, dis = this.flag('disabled');
      var label = this.getAttribute('label'), vis = this.attr('labelaccessibilityvisibility', 'visible');
      var details = this.getAttribute('details'), error = this.getAttribute('error');
      return '<div class="p-root root"><label class="sw' + (chk ? ' on' : '') + (dis ? ' disabled' : '') + '"><input type="checkbox" role="switch"' + (chk ? ' checked' : '') + (dis ? ' disabled' : '') + (this.getAttribute('accessibilitylabel') ? ' aria-label="' + esc(this.getAttribute('accessibilitylabel')) + '"' : '') + '><span class="track"><span class="knob"></span></span>' +
        (label ? '<span class="' + (vis === 'exclusive' ? 'sr-only' : 'lbl') + '">' + esc(label) + '</span>' : '') + '</label>' +
        (error ? '<div class="err" style="padding-left:40px">' + icon('alert-circle', 'small') + '<span>' + esc(error) + '</span></div>' : '') +
        (details ? '<div class="sdetails">' + esc(details) + '</div>' : '') + '</div>';
    }
  }
  SSwitch.attrs = ['value', 'disabled', 'accessibilitylabel', 'checked', 'details', 'error', 'label', 'required', 'name', 'labelaccessibilityvisibility'];
  SSwitch.styles = sheet(CHECK_CSS + '\n' + [
    '.sw{position:relative;display:inline-flex;align-items:center;gap:8px;padding:4px 0;cursor:pointer;line-height:20px}',
    '.sw input{position:absolute;opacity:0;width:32px;height:16px;margin:0;cursor:pointer}',
    '.track{display:flex;align-items:center;width:32px;height:16px;padding:0 2px;border-radius:9999px;background:#fff;border:0.5px solid #8c8c8c;flex:none;transition:background .15s}',
    '.knob{display:block;width:16px;height:12px;border-radius:9999px;background:#606060;transition:transform .15s}',
    '.sw.on .track{background:#101010;border-color:transparent}',
    '.sw.on .knob{background:#fff;transform:translateX(11px)}',
    '.sw.disabled{cursor:default;color:#a6a6a6}.sw.disabled .track{opacity:.5}',
    '.sdetails{margin:0 0 0 40px;color:#4a4a4a;font-size:12px;line-height:16px;letter-spacing:-0.06px}'
  ].join('\n'));
  define('s-switch', SSwitch);

  class SChoiceList extends PolarisElement {
    get values() { return Array.prototype.filter.call(this.querySelectorAll('s-choice'), function (c) { return c.selected; }).map(function (c) { return c.getAttribute('value') || ''; }); }
    set values(arr) { arr = arr || []; Array.prototype.forEach.call(this.querySelectorAll('s-choice'), function (c) { c._sel = arr.indexOf(c.getAttribute('value') || '') >= 0; c._last = null; c._render(); }); }
    render() {
      var label = this.getAttribute('label'), vis = this.attr('labelaccessibilityvisibility', 'visible');
      var details = this.getAttribute('details'), error = this.getAttribute('error');
      return '<fieldset class="p-root list' + (this.flag('disabled') ? ' disabled' : '') + '">' + (label ? (vis === 'exclusive' ? '<div class="legend hidden-legend"><span class="sr-only">' + esc(label) + '</span></div>' : '<legend class="legend">' + esc(label) + '</legend>') : '') +
        '<div class="choices"><slot></slot></div>' +
        (error ? '<div class="err">' + icon('alert-circle', 'small') + '<span>' + esc(error) + '</span></div>' : '') +
        (details ? '<div class="ldetails">' + esc(details) + '</div>' : '') + '</fieldset>';
    }
    _pick(choice) {
      if (this.flag('disabled') || choice.flag('disabled')) return;
      var multiple = this.flag('multiple');
      Array.prototype.forEach.call(this.querySelectorAll('s-choice'), function (c) {
        if (multiple) { if (c === choice) c._sel = !c.selected; } else c._sel = c === choice;
        c._last = null; c._render();
      });
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  SChoiceList.attrs = ['disabled', 'multiple', 'details', 'error', 'label', 'name', 'labelaccessibilityvisibility', 'values'];
  SChoiceList.styles = sheet('fieldset{border:0;margin:0;padding:0;min-width:0;display:flex;flex-direction:column}.legend{padding:0;margin:0 0 4px;font-weight:500}.hidden-legend{height:0}.choices{display:flex;flex-direction:column}.ldetails{color:#4a4a4a;font-size:12px;line-height:16px;letter-spacing:-0.12px;padding:4px 0}.err{color:oklch(0.5462 0.2365 28.88);font-size:12px;line-height:16px;display:flex;gap:2px;padding:4px 0}');
  define('s-choice-list', SChoiceList);

  class SChoice extends PolarisElement {
    constructor() { super(); this._sel = null; }
    get selected() { return this._sel != null ? this._sel : this.flag('selected'); }
    set selected(v) { this._sel = !!v; this._last = null; this._render(); }
    attributeChangedCallback(n) { if (n === 'selected') this._sel = null; super.attributeChangedCallback(); }
    render() {
      var list = this.closest('s-choice-list'), multiple = list && list.flag('multiple');
      var on = this.selected, dis = this.flag('disabled') || (list && list.flag('disabled'));
      var control = multiple ? '<span class="box">' + CHECK_SVG + '</span>' : '<span class="radio"></span>';
      return '<div class="p-root root"><label class="row' + (on ? ' on checked' : '') + (dis ? ' disabled' : '') + '"><span class="control"><input type="' + (multiple ? 'checkbox' : 'radio') + '"' + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '>' + control + '</span><span class="lbl"><slot></slot></span></label>' +
        (hasSlot(this, 'details') ? '<div class="cdetails"><slot name="details"></slot></div>' : '') +
        (hasSlot(this, 'secondary-content') ? '<div class="choice-slot-wrapper"><slot name="secondary-content"></slot></div>' : '') + '</div>';
    }
    afterRender() {
      var self = this, i = this._shadow.querySelector('input');
      i.addEventListener('click', function (e) { e.preventDefault(); var l = self.closest('s-choice-list'); if (l && l._pick) l._pick(self); });
    }
  }
  SChoice.attrs = ['disabled', 'accessibilitylabel', 'value', 'selected'];
  SChoice.styles = sheet(CHECK_CSS + '\n.cdetails{margin-left:24px;padding-bottom:4px;color:#4a4a4a;font-size:12px;line-height:16px;letter-spacing:-0.06px}.choice-slot-wrapper{margin:4px 0 0 24px;padding-bottom:4px;line-height:20px}');
  SChoice.watchChildren = true;
  define('s-choice', SChoice);

  class SDropZone extends PolarisElement {
    render() {
      var label = this.getAttribute('label');
      return '<div class="p-root dz-field">' + (label ? '<div class="label">' + esc(label) + '</div>' : '') + '<label class="dz' + (this.flag('disabled') ? ' disabled' : '') + '"><input type="file"' + (this.flag('multiple') ? ' multiple' : '') + (this.getAttribute('accept') ? ' accept="' + esc(this.getAttribute('accept')) + '"' : '') + '><slot><span class="btn">Add file</span></slot></label>' +
        (this.getAttribute('error') ? '<div class="err">' + esc(this.getAttribute('error')) + '</div>' : '') + '</div>';
    }
  }
  SDropZone.attrs = ['accessibilitylabel', 'multiple', 'accept', 'disabled', 'error', 'label', 'required', 'name', 'labelaccessibilityvisibility', 'value'];
  SDropZone.styles = sheet('.dz-field{display:flex;flex-direction:column;gap:6px}.label{font-weight:500}.dz{display:flex;align-items:center;justify-content:center;min-height:96px;border:1px dashed #c0c0c0;border-radius:12px;cursor:pointer}.dz:hover{background:#f7f7f7}.dz input{display:none}.btn{display:inline-flex;height:28px;align-items:center;padding:0 12px;border-radius:9999px;background:#ebebeb;font-size:12px;font-weight:500}.err{color:oklch(0.5462 0.2365 28.88);font-size:12px}');
  define('s-drop-zone', SDropZone);

  class SNotDrawn extends PolarisElement {
    render() { return '<div style="padding:12px;border:1px dashed #c0c0c0;border-radius:12px;color:#4a4a4a;font-size:12px">&lt;' + this.tagName.toLowerCase() + '&gt; is a real Polaris component; the mockup shim draws a placeholder.</div>'; }
  }
  class SDatePicker extends SNotDrawn {}
  SDatePicker.attrs = ['type', 'value', 'allow', 'allowdays', 'disallow', 'disallowdays', 'view', 'visiblemonths', 'name'];
  define('s-date-picker', SDatePicker);
  class SColorPicker extends SNotDrawn {}
  SColorPicker.attrs = ['value', 'alpha', 'id', 'name'];
  define('s-color-picker', SColorPicker);

  /* ================================================================ TABLE */
  class STable extends PolarisElement {
    render() {
      var headerRow = this.querySelector('s-table-header-row');
      var cols = headerRow ? headerRow.querySelectorAll('s-table-header').length : 0;
      if (!cols) { var r = this.querySelector('s-table-row'); cols = r ? r.querySelectorAll('s-table-cell').length : 1; }
      var pag = this.flag('paginate');
      var list = this.hasAttribute('data-shim-list');
      return '<div class="p-root table-wrapper' + (list ? ' list-variant' : '') + '">' + (hasSlot(this, 'filters') ? '<div class="filters"><slot name="filters"></slot></div>' : '') +
        '<div class="scroll"><div class="table" role="table" style="grid-template-columns:repeat(' + cols + ', auto)"><slot></slot></div>' +
        (this.flag('loading') ? '<div class="loading">' + spinnerSvg(28) + '</div>' : '') + '</div>' +
        (pag ? '<div class="pagination"><button class="pg prev"' + (this.flag('haspreviouspage') ? '' : ' disabled') + ' aria-label="Previous">' + icon('chevron-left', 'base') + '</button><button class="pg next"' + (this.flag('hasnextpage') ? '' : ' disabled') + ' aria-label="Next">' + icon('chevron-right', 'base') + '</button></div>' : '') +
        '</div>';
    }
    afterRender() {
      var self = this;
      if (this._ro && this._shadow.firstElementChild) { this._ro.disconnect(); this._ro.observe(this._shadow.firstElementChild); this._checkList(); }
      var p = this._shadow.querySelector('.prev'), n = this._shadow.querySelector('.next');
      if (p) p.addEventListener('click', function () { self.dispatchEvent(new Event('previouspage', { bubbles: true })); });
      if (n) n.addEventListener('click', function () { self.dispatchEvent(new Event('nextpage', { bubbles: true })); });
      Array.prototype.forEach.call(this.querySelectorAll('s-table-header,s-table-cell,s-table-row'), function (c) { if (c._render) { c._last = null; c._render(); } });
    }
  }
  STable.attrs = ['variant', 'loading', 'paginate', 'haspreviouspage', 'hasnextpage', 'data-shim-list'];
  STable.prototype._checkList = function () {
    var el = this._shadow.firstElementChild;
    if (!el || !el.isConnected) return;
    var w = el.getBoundingClientRect().width;
    if (!w) return;
    var list = this.getAttribute('variant') === 'list' || w < 490;
    if (list !== this.hasAttribute('data-shim-list')) {
      this.toggleAttribute('data-shim-list', list);
      Array.prototype.forEach.call(this.querySelectorAll('s-table-header-row,s-table-row,s-table-cell,s-table-header'), function (c) { if (c._render) { c._last = null; c._render(); } });
    }
  };
  STable.prototype.connectedCallback = function () {
    PolarisElement.prototype.connectedCallback.call(this);
    var self = this;
    if (!this._ro) {
      this._ro = new ResizeObserver(function () { self._checkList(); });
      this._onResize = function () { self._checkList(); };
      window.addEventListener('resize', this._onResize);
      setTimeout(function () { self._checkList(); }, 0);
    }
    if (!this._cellMo) {
      this._cellMo = new MutationObserver(function () {
        if (self._pending) return;
        self._pending = true;
        setTimeout(function () { self._pending = false; self._last = null; self._render(); }, 0);
      });
      this._cellMo.observe(this, { childList: true, subtree: true });
    }
  };
  STable.styles = sheet([
    '.table-wrapper{display:block;background:#fff;min-width:0;contain:inline-size}',
    '.filters{padding:8px}',
    '.scroll{position:relative;overflow:auto hidden}',
    '.table{display:grid;width:100%;background:#fff}',
    '.list-variant .table{display:block;width:auto;min-width:0}',
    '.list-variant .scroll{overflow:visible}',
    '.loading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.6)}',
    '.pagination{display:flex;gap:2px;justify-content:flex-start;padding:8px;border-top:1px solid #dddddd;background:#fff}',
    '.pg{all:unset;display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;color:#606060;cursor:pointer}',
    '.pg:hover:not([disabled]){background:rgba(0,0,0,0.05)}',
    '.pg[disabled]{color:#a6a6a6;cursor:default}'
  ].join('\n'));
  define('s-table', STable);

  class STableBody extends PolarisElement { render() { return '<slot></slot>'; } }
  define('s-table-body', STableBody);

  function inList(el) { var t = el.closest('s-table'); return !!(t && t.hasAttribute('data-shim-list')); }
  class STableHeaderRow extends PolarisElement { render() { return inList(this) ? '' : '<div class="row" role="row" style="display:contents"><slot></slot></div>'; } }
  define('s-table-header-row', STableHeaderRow);

  function colInfo(cell) {
    var row = cell.parentElement, idx = 0, n = 0;
    if (row) { var sibs = Array.prototype.filter.call(row.children, function (c) { return c.tagName === cell.tagName; }); idx = sibs.indexOf(cell); n = sibs.length; }
    var table = cell.closest('s-table'), header = null;
    if (table) { var hs = table.querySelectorAll('s-table-header-row s-table-header'); header = hs[idx] || null; }
    return { idx: idx, n: n, format: header ? header.getAttribute('format') || 'base' : 'base' };
  }
  class STableHeader extends PolarisElement {
    render() {
      if (inList(this)) return '';
      var ci = colInfo(this), f = this.attr('format', 'base');
      return '<div class="th format-' + f + (ci.idx === 0 ? ' first' : '') + (ci.idx === ci.n - 1 ? ' last' : '') + '" role="columnheader"><slot></slot></div>';
    }
  }
  STableHeader.attrs = ['listslot', 'format'];
  STableHeader.styles = sheet('.th{display:flex;align-items:center;padding:6px;background:#f7f7f7;color:#4a4a4a;font-size:12px;font-weight:500;line-height:18px;letter-spacing:-0.12px;white-space:nowrap;border-bottom:1px solid transparent}.th.first{padding-left:12px;border-radius:10px 0 0 10px}.th.last{padding-right:12px;border-radius:0 10px 10px 0}.format-numeric,.format-currency{justify-content:flex-end;text-align:right}');
  define('s-table-header', STableHeader);

  class STableRow extends PolarisElement {
    _cells() { return Array.prototype.filter.call(this.children, function (c) { return c.tagName === 'S-TABLE-CELL'; }); }
    render() {
      var first = this.parentElement && this.parentElement.querySelector('s-table-row') === this;
      var cells = this._cells();
      if (!inList(this)) {
        return '<div class="tr' + (first ? ' first' : '') + '" role="row" style="display:contents"><slot data-all></slot></div>';
      }
      var table = this.closest('s-table');
      var headers = table ? table.querySelectorAll('s-table-header-row s-table-header') : [];
      var heads = '', labeled = '', inline = '';
      cells.forEach(function (c, i) {
        var h = headers[i], ls = h ? (h.getAttribute('listslot') || 'labeled') : 'labeled', label = h ? h.textContent.trim() : '';
        if (ls === 'primary') heads += '<div class="list-primary"><span class="sr">' + esc(label) + ' </span><slot data-i="' + i + '"></slot></div>';
        else if (ls === 'kicker') heads = '<div class="list-kicker"><slot data-i="' + i + '"></slot></div>' + heads;
        else if (ls === 'secondary') heads += '<div class="list-secondary"><slot data-i="' + i + '"></slot></div>';
        else if (ls === 'inline') inline += '<span class="list-inline"><slot data-i="' + i + '"></slot></span>';
        else labeled += '<div class="list-labeled"><dt>' + esc(label) + '</dt><dd><slot data-i="' + i + '"></slot></dd></div>';
      });
      return '<section class="list-container' + (first ? ' first' : '') + '">' + (heads ? '<div class="list-headers">' + heads + '</div>' : '') +
        (inline ? '<div class="list-inlines">' + inline + '</div>' : '') + (labeled ? '<dl class="list-labeled-container">' + labeled + '</dl>' : '') + '</section>';
    }
    _render() {
      super._render();
      var cells = this._cells();
      Array.prototype.forEach.call(this._shadow.querySelectorAll('slot'), function (sl) {
        if (sl.hasAttribute('data-all')) sl.assign.apply(sl, cells);
        else { var c = cells[+sl.getAttribute('data-i')]; if (c) sl.assign(c); }
      });
    }
    connectedCallback() {
      super.connectedCallback();
      var self = this;
      if (!this._wired) {
        this._wired = true;
        this.addEventListener('click', function (e) {
          var id = self.getAttribute('clickdelegate'); if (!id) return;
          var t = document.getElementById(id); if (!t || e.composedPath().indexOf(t) >= 0) return;
          if (e.composedPath().some(function (n) { return n.tagName && /^(S-BUTTON|S-LINK|S-CHECKBOX|S-CLICKABLE|A|BUTTON|INPUT)$/.test(n.tagName); })) return;
          t.click();
        });
      }
    }
  }
  STableRow.shadowInit = { mode: 'open', slotAssignment: 'manual' };
  STableRow.styles = sheet([
    '.list-container{display:block;padding:12px 16px;border-top:1px solid #e3e3e3;font-size:13px;line-height:20px;letter-spacing:-0.13px}',
    '.list-container.first{border-top:0}',
    '.list-headers{display:flex;flex-direction:column;gap:4px;margin-bottom:6px}',
    '.list-primary{font-weight:600}',
    '.list-kicker,.list-secondary{color:#4a4a4a}',
    '.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}',
    '.list-inlines{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}',
    'dl{margin:0;display:flex;flex-direction:column;gap:6px}',
    '.list-labeled{display:flex;gap:4px;align-items:center}',
    'dt{flex:1;margin:0}',
    'dd{margin:0;display:flex;justify-content:flex-end;text-align:right}'
  ].join('\n'));
  STableRow.attrs = ['clickdelegate'];
  define('s-table-row', STableRow);

  class STableCell extends PolarisElement {
    render() {
      if (inList(this)) return '<span class="lv"><slot></slot></span>';
      var ci = colInfo(this), row = this.parentElement;
      var firstRow = row && row.parentElement && row.parentElement.querySelector('s-table-row') === row;
      var clickable = row && row.getAttribute && row.getAttribute('clickdelegate');
      return '<div class="td format-' + ci.format + (ci.idx === 0 ? ' first' : '') + (ci.idx === ci.n - 1 ? ' last' : '') + (firstRow ? ' first-row' : '') + (clickable ? ' clickable' : '') + '" role="cell"><slot></slot></div>';
    }
  }
  STableCell.styles = sheet('.td{display:flex;align-items:center;padding:6px;background:#fff;font-size:12px;line-height:18px;letter-spacing:-0.12px;white-space:nowrap;border-top:1px solid #f2f2f2;min-height:32px}.td.first-row{border-top:0}.td.first{padding-left:12px}.td.last{padding-right:12px}.format-numeric,.format-currency{justify-content:flex-end;text-align:right;font-feature-settings:"tnum"}.td.clickable{cursor:pointer}.lv{display:contents}');
  define('s-table-cell', STableCell);

  /* ================================================================ OVERLAYS */
  var MODAL_W = { 'small-100': 380, small: 460, base: 620, large: 980, 'large-100': 1180 };
  class SModal extends PolarisElement {
    render() {
      var heading = this.getAttribute('heading');
      var hasFooter = hasSlot(this, 'primary-action') || hasSlot(this, 'secondary-actions');
      var w = MODAL_W[this.attr('size', 'base')] || 620;
      return '<dialog class="p-root modal" style="width:min(' + w + 'px, calc(100vw - 32px))"' + (this.getAttribute('accessibilitylabel') || heading ? ' aria-label="' + esc(this.getAttribute('accessibilitylabel') || heading) + '"' : '') + '>' +
        '<div class="header' + (heading ? '' : ' no-heading') + '"><h2 class="heading">' + esc(heading || '') + '</h2><button class="close" aria-label="Close"><span class="fill"></span><span class="deco"></span>' + icon('x', 'base') + '</button></div>' +
        '<div class="content padding-' + this.attr('padding', 'base') + '"><slot></slot></div>' +
        (hasFooter ? '<div class="footer"><div class="footer-actions"><slot name="secondary-actions"></slot><slot name="primary-action"></slot></div></div>' : '') +
        '</dialog>';
    }
    afterRender() {
      var self = this, d = this._shadow.querySelector('dialog');
      this._shadow.querySelector('.close').addEventListener('click', function () { self.hideOverlay(); });
      d.addEventListener('cancel', function (e) { e.preventDefault(); self.hideOverlay(); });
      d.addEventListener('click', function (e) { if (e.target === d) { var r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) self.hideOverlay(); } });
      if (this._open) { d.showModal(); }
    }
    showOverlay() {
      var d = this._shadow.querySelector('dialog'); if (!d || d.open) return;
      this._open = true; this.dispatchEvent(new Event('show', { bubbles: true })); d.showModal();
      var self = this; setTimeout(function () { self.dispatchEvent(new Event('aftershow', { bubbles: true })); }, 150);
    }
    hideOverlay() {
      var d = this._shadow.querySelector('dialog'); if (!d || !d.open) return;
      this._open = false; this.dispatchEvent(new Event('hide', { bubbles: true })); d.close();
      var self = this; setTimeout(function () { self.dispatchEvent(new Event('afterhide', { bubbles: true })); }, 150);
    }
    toggleOverlay() { var d = this._shadow.querySelector('dialog'); if (d && d.open) this.hideOverlay(); else this.showOverlay(); }
  }
  SModal.attrs = ['size', 'heading', 'accessibilitylabel', 'padding'];
  SModal.watchChildren = true;
  SModal.styles = sheet([
    'dialog{padding:0;border:0;border-radius:24px;background:#fff;color:#101010;max-height:calc(100vh - 64px);overflow:auto;box-shadow:rgba(0,0,0,0.06) 0px 2px 3px -1px, rgba(0,0,0,0.06) 0px 4px 6px -2px, rgba(0,0,0,0.06) 0px 8px 12px -4px, rgba(0,0,0,0.06) 0px 16px 24px -6px, rgba(0,0,0,0.06) 0px 32px 48px -8px, rgba(0,0,0,0.08) 0px 0px 0px 1px;font:inherit;letter-spacing:inherit}',
    'dialog::backdrop{background:rgba(0,0,0,0.5)}',
    'dialog[open]{display:flex;flex-direction:column}',
    '.header{display:flex;align-items:center;gap:16px;padding:16px 16px 16px 20px;min-height:60px}',
    '.heading{flex:1;min-width:0;margin:0;font-size:15px;font-weight:500;line-height:22px;letter-spacing:-0.15px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
    '.close{all:unset;position:relative;display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;cursor:pointer;flex:none}',
    '.close .fill,.close .deco{position:absolute;inset:0;border-radius:inherit}',
    '.close .fill{background:#fff}',
    '.close .deco{box-shadow:' + ELEVATED_SHADOW + '}',
    '.close:hover .fill{background:#f7f7f7}',
    '.close .icon{position:relative}',
    '.content{padding:4px 20px;overflow:auto}',
    '.content.padding-none{padding:0}',
    '.footer{display:flex;align-items:center;justify-content:flex-end;gap:16px;padding:12px 16px 16px}',
    '.footer-actions{display:flex;gap:8px}',
    '.content:last-child{padding-bottom:20px}'
  ].join('\n'));
  define('s-modal', SModal);

  class SPopover extends PolarisElement {
    render() {
      var st = [];
      [['inlinesize', 'width'], ['blocksize', 'height'], ['mininlinesize', 'min-width'], ['maxinlinesize', 'max-width'], ['minblocksize', 'min-height'], ['maxblocksize', 'max-height']].forEach(function (p) { var v = size(this.getAttribute(p[0])); if (v) st.push(p[1] + ':' + v); }, this);
      return '<div class="p-root popover" role="dialog" style="' + st.join(';') + '"><slot></slot></div>';
    }
    get _el() { return this._shadow.querySelector('.popover'); }
    showOverlay(anchor) {
      var p = this._el; if (!p) return;
      closeAllPopovers(this);
      anchor = anchor || this._anchor;
      p.classList.add('open');
      this._openState = true;
      var r = anchor ? anchor.getBoundingClientRect() : { left: 100, bottom: 100, right: 100, top: 100 };
      var pw = p.offsetWidth, ph = p.offsetHeight;
      var left = Math.min(Math.max(8, r.left), window.innerWidth - pw - 8);
      if (r.right - pw > 8 && r.left + pw > window.innerWidth - 8) left = r.right - pw;
      var top = r.bottom + 4; if (top + ph > window.innerHeight - 8) top = Math.max(8, r.top - ph - 4);
      p.style.left = left + 'px'; p.style.top = top + 'px';
      this.dispatchEvent(new Event('show', { bubbles: true })); this.dispatchEvent(new Event('toggle', { bubbles: true }));
    }
    hideOverlay() {
      var p = this._el; if (!p || !this._openState) return;
      p.classList.remove('open'); this._openState = false;
      this.dispatchEvent(new Event('hide', { bubbles: true })); this.dispatchEvent(new Event('toggle', { bubbles: true }));
    }
    toggleOverlay(anchor) { if (this._openState) this.hideOverlay(); else this.showOverlay(anchor); }
  }
  SPopover.attrs = ['blocksize', 'inlinesize', 'maxblocksize', 'maxinlinesize', 'minblocksize', 'mininlinesize'];
  var POPOVER_CSS = '.popover{position:fixed;z-index:1000;display:none;min-width:120px;max-width:min(400px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;border-radius:16px;background:#fff;box-shadow:rgba(0,0,0,0.06) 0px 2px 2px -1px, rgba(0,0,0,0.06) 0px 3px 4px -2px, rgba(0,0,0,0.06) 0px 6px 8px -3px, rgba(0,0,0,0.06) 0px 12px 16px -4px, rgba(0,0,0,0.08) 0px 0px 0px 1px}.popover.open{display:block}';
  SPopover.styles = sheet(POPOVER_CSS);
  define('s-popover', SPopover);

  class SMenu extends SPopover {
    render() { return '<div class="p-root popover menu" role="menu"' + (this.getAttribute('accessibilitylabel') ? ' aria-label="' + esc(this.getAttribute('accessibilitylabel')) + '"' : '') + '><div class="items"><slot></slot></div></div>'; }
  }
  SMenu.attrs = ['accessibilitylabel', 'id'];
  SMenu.styles = sheet(POPOVER_CSS + '.items{display:flex;flex-direction:column;padding:6px;gap:0}');
  define('s-menu', SMenu);

  function closeAllPopovers(except) {
    Array.prototype.forEach.call(document.querySelectorAll('s-popover,s-menu'), function (p) { if (p !== except && p.hideOverlay) p.hideOverlay(); });
  }

  class STooltip extends PolarisElement { render() { return '<slot></slot>'; } }
  STooltip.attrs = ['id'];
  define('s-tooltip', STooltip);

  /* ---------------- command / commandfor (Invoker commands) */
  document.addEventListener('click', function (e) {
    var path = e.composedPath();
    var invoker = null;
    for (var i = 0; i < path.length; i++) { var n = path[i]; if (n.nodeType === 1 && n.hasAttribute && n.hasAttribute('commandfor') && /^S-/.test(n.tagName)) { invoker = n; break; } }
    if (invoker) {
      if (invoker.hasAttribute('disabled')) return;
      var target = document.getElementById(invoker.getAttribute('commandfor'));
      var cmd = invoker.getAttribute('command') || '--auto';
      if (target) {
        var anchorEl = invoker.shadowRoot && invoker.shadowRoot.querySelector('.button,.link,a,button') || invoker;
        if (cmd === '--copy') { if (navigator.clipboard) navigator.clipboard.writeText(target.textContent || target.value || ''); return; }
        if (target.tagName === 'S-MODAL') {
          if (cmd === '--hide') target.hideOverlay(); else if (cmd === '--toggle') target.toggleOverlay(); else target.showOverlay();
        } else if (target.showOverlay) {
          target._anchor = anchorEl;
          if (cmd === '--show') target.showOverlay(anchorEl); else if (cmd === '--hide') target.hideOverlay(); else target.toggleOverlay(anchorEl);
        }
        e.stopPropagation();
        return;
      }
    }
    // click inside a menu item closes the menu
    for (var j = 0; j < path.length; j++) { if (path[j].tagName === 'S-MENU') { var m = path[j]; setTimeout(function () { m.hideOverlay(); }, 0); return; } if (path[j].tagName === 'S-POPOVER') return; }
    closeAllPopovers(null);
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAllPopovers(null); });
  window.addEventListener('resize', function () { closeAllPopovers(null); });

  /* ---------------- interestfor (tooltips) */
  var tip = null;
  function tipEl() {
    if (tip) return tip;
    tip = document.createElement('div');
    tip.setAttribute('data-polaris-shim-tooltip', '');
    tip.style.cssText = 'position:fixed;z-index:2000;pointer-events:none;display:none;max-width:280px;padding:4px 8px;border-radius:8px;background:#303030;color:#fff;font-size:12px;line-height:18px;letter-spacing:-0.12px;box-shadow:0 4px 12px rgba(0,0,0,.2)';
    document.body.appendChild(tip);
    return tip;
  }
  // Hosts are display:contents (no box of their own), so measure what they actually render.
  function boxOf(el) {
    var r = el.getBoundingClientRect();
    if (r.width || r.height) return r;
    var kids = [].concat(el.shadowRoot ? Array.prototype.slice.call(el.shadowRoot.children) : [], Array.prototype.slice.call(el.children));
    var box = null;
    kids.forEach(function (k) {
      if (k.tagName === 'STYLE' || k.tagName === 'SLOT') return;
      var b = boxOf(k);
      if (!b || !(b.width || b.height)) return;
      box = box ? { left: Math.min(box.left, b.left), top: Math.min(box.top, b.top), right: Math.max(box.right, b.right), bottom: Math.max(box.bottom, b.bottom) } : { left: b.left, top: b.top, right: b.right, bottom: b.bottom };
    });
    if (!box) return r;
    box.width = box.right - box.left; box.height = box.bottom - box.top;
    return box;
  }
  document.addEventListener('mouseover', function (e) {
    var path = e.composedPath(), host = null;
    for (var i = 0; i < path.length; i++) { if (path[i].nodeType === 1 && path[i].hasAttribute && path[i].hasAttribute('interestfor')) { host = path[i]; break; } }
    var t = tipEl();
    if (!host) { t.style.display = 'none'; return; }
    var src = document.getElementById(host.getAttribute('interestfor'));
    if (!src) return;
    t.textContent = src.textContent.trim();
    t.style.display = 'block';
    var r = boxOf(host);
    var left = Math.max(8, Math.min(window.innerWidth - t.offsetWidth - 8, r.left + r.width / 2 - t.offsetWidth / 2));
    var top = r.top - t.offsetHeight - 6; if (top < 8) top = r.bottom + 6;
    t.style.left = left + 'px'; t.style.top = top + 'px';
  });
})();
