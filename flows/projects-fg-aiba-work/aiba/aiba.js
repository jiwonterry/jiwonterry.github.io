/* AIBA (AI Buying Agent) layer — loaded after the base script. Base functions stay untouched;
   AIBA features hook in through the helpers below. One feature per file in aiba/ (e.g. aiba/agent-home.js),
   so two people can work on different features without touching the same file. */
window.AIBA = window.AIBA || {
  /* Run cb after a base render function, e.g. AIBA.after('renderBag', () => {...}).
     Base calls these by global name, so the wrapper is picked up everywhere. */
  after(name, cb) {
    const orig = window[name];
    if (typeof orig !== 'function') { console.warn('[AIBA] no base function', name); return; }
    window[name] = function () { const r = orig.apply(this, arguments); try { cb.apply(this, arguments); } catch (e) { console.error('[AIBA]', name, e); } return r; };
  },
  /* Run cb with the current hash route (e.g. 'home', 'bag', 'aiba') on load and on every route change. */
  onRoute(cb) {
    const run = () => { try { cb((location.hash || '#home').slice(1)); } catch (e) { console.error('[AIBA] route', e); } };
    window.addEventListener('hashchange', run); run();
  }
};
