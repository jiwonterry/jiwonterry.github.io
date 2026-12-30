/* flows.json의 app에 "rush": 배수를 적은 목업 사본에만 들어간다. 첫 화면을 준비하는 동안만 타이머를 그 배수만큼 빠르게 돌리고,
   아직 남은 타이머 수(left)를 센다. 스스로 계속 이어지는 타이머(배너 넘김 등)는 네 번까지만 센다. 원본은 그대로 */
(by => {
  const real = window.setTimeout.bind(window), stop = window.clearTimeout.bind(window), rush = window.__flowRush = { on: true, left: 0 }, open = new Set();
  let depth = 0;
  window.setTimeout = (f, ms = 0, ...a) => {
    if (!rush.on || typeof f !== 'function' || !(ms > 0 && ms <= 4000)) return real(f, ms, ...a);
    const d = depth + 1, id = real(() => { if (open.delete(id)) rush.left--; const was = depth; depth = d; try { f(...a); } finally { depth = was; } }, ms / by); // 순서가 바뀌지 않게 모두 같은 비율로
    if (ms < 100 || depth > 3) return id;
    rush.left++;
    open.add(id); return id;
  };
  window.clearTimeout = id => { if (open.delete(id)) rush.left--; stop(id); };
})(RUSH);
