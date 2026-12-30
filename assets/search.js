// 의사결정 목록: 검색과 주제 필터. 찾을 내용은 build.py가 만드는 search-index.js
(() => {
  const STOP = new Set('a an the to of in on at for and or with when how why what which is are was do does did we it i my by from'.split(' '));
  const PART = { Lead: 6, Decision: 5, Why: 4, Situation: 3, 'Options considered': 2, Impact: 2, Flow: 1.5, Sources: 1 };
  const hangul = /[\uac00-\ud7a3]/;
  const safe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const stem = w => w.length > 3 && /[^su]s$/.test(w) ? w.slice(0, -1) : w;
  let docs, dict, ko, asked, told, rare;

  const group = new Map();
  // 문장의 특징: 아는 말의 묶음(#), 한국어 두 글자씩, 영어 낱말. 조사나 어미가 달라도 비슷한 문장을 알아본다
  const root = w => w.replace(/(?:ing|ed|es|s)$/, m => w.length - m.length > 2 ? '' : m);
  const traits = text => {
    const out = new Set(), words = text.toLowerCase().replace(/[^a-z0-9\uac00-\ud7a3]+/g, ' ').trim().split(' ');
    // "ux writing"처럼 두세 낱말이 한 뜻인 말은 묶음으로만 세고, 낱말로 따로 세지 않는다
    const used = new Set();
    words.forEach((w, n) => [3, 2].forEach(k => { const p = words.slice(n, n + k); if (p.length === k && !p.some(x => hangul.test(x)) && group.has(p.map(stem).join(' '))) { out.add('#' + group.get(p.map(stem).join(' '))); p.forEach((_, i) => used.add(n + i)); } }));
    words.forEach((w, n) => {
      if (!hangul.test(w)) {
        if (group.has(stem(w))) out.add('#' + group.get(stem(w)));
        if (!STOP.has(w) && w && !used.has(n)) out.add(root(w));
        return;
      }
      for (let i = 0; i < w.length;) {
        const hit = ko.find(([k]) => w.startsWith(k, i) && (k.length > 1 || !i));
        if (hit) { out.add('#' + hit[2]); i += hit[0].length; } else i++;
      }
      if (w.length === 1) out.add(w);
      for (let i = 0; i + 1 < w.length; i++) out.add(w.slice(i, i + 2));
    });
    // 띄어쓰기가 달라도 같은 말로 본다 (켜 둘까 = 켜둘까)
    words.forEach((w, n) => { const p = words[n - 1]; if (n && hangul.test(w) && hangul.test(p)) out.add(p.slice(-1) + w[0]); });
    return out;
  };
  // 물어본 문장과 결정의 질문이 얼마나 비슷한지 (0~1). 가장 비슷한 질문 하나와, 질문 전체를 함께 본다
  const alike = (mine, sets, body) => {
    const all = [...mine].reduce((n, t) => n + rare(t), 0);
    if (!all || !sets.length) return 0;
    const share = has => [...mine].reduce((n, t) => n + (has(t) ? rare(t) : 0), 0) / all;
    return .6 * Math.max(...sets.map(s => share(t => s.has(t)))) + .4 * share(t => body.has(t) || sets.some(s => s.has(t)));
  };
  const ready = () => {
    if (docs || !window.UXDOCS) return !!docs;
    docs = UXDOCS.docs; dict = new Map(); ko = []; group.clear();
    UXDOCS.words.forEach((g, at) => {
      const en = g.filter(w => !hangul.test(w)).map(w => w.toLowerCase());
      en.forEach(w => { const k = w.split(' ').map(stem).join(' '); dict.set(k, [...(dict.get(k) || []), ...en]); });
      g.filter(w => hangul.test(w)).forEach(w => ko.push([w.replace(/\s/g, ''), en, at]));
      en.forEach(w => { const k = w.split(' ').map(stem).join(' '); group.set(k, at); });
    });
    ko.sort((a, b) => b[0].length - a[0].length);
    // 실무 질문. 여러 결정에 두루 나오는 말은 가볍게, 드문 말은 무겁게 본다
    asked = docs.map(d => (d.q || []).map(traits));
    told = docs.map(d => d.q ? traits([d.t, ...d.x.filter(([n]) => n in { Lead: 1, Decision: 1, Why: 1 }).map(x => x[1])].join(' ')) : new Set());
    const seen = new Map(), many = asked.filter(a => a.length).length;
    asked.forEach((a, n) => new Set([...a, told[n]].flatMap(s => [...s])).forEach(t => seen.set(t, (seen.get(t) || 0) + 1)));
    rare = t => seen.has(t) ? Math.log(1 + many / seen.get(t)) * (t[0] === '#' ? 1.5 : 1) : 1; // 어디에도 없는 말은 거의 따지지 않는다
    return true;
  };

  // 낱말 하나를 찾는 식. 그대로인 말(1), 앞부분이 같은 말(.4), 같은 뜻의 말(.5)
  const whole = w => `(?<![a-z0-9])${safe(w).replace(/ /g, '[\\s-]+')}(?:s|es|d|ed|ing)?(?![a-z0-9])`;
  const term = (word, same) => {
    const pats = [];
    if (word) pats.push([1, whole(word)], [.4, `(?<![a-z0-9])${safe(word).replace(/ /g, '[\\s-]+')}[a-z0-9]*`]);
    const near = [...new Set(same)].filter(w => w !== word);
    if (near.length) pats.push([word ? .5 : 1, near.map(w => whole(w.split(' ').map(stem).join(' '))).join('|')]);
    return pats.map(([w, p]) => [w, new RegExp(p, 'i'), p]);
  };
  // 한국어는 띄어쓰기와 조사에 상관없이, 아는 말을 긴 것부터 찾는다. 한 글자 말은 낱말의 첫머리에서만
  const korean = words => {
    const text = words.join(''), heads = new Set(), out = [];
    words.reduce((n, w) => (heads.add(n), n + w.length), 0);
    for (let i = 0; i < text.length;) {
      const hit = ko.find(([w]) => text.startsWith(w, i) && (w.length > 1 || heads.has(i)));
      if (hit) { out.push(term('', hit[1])); i += hit[0].length; } else i++;
    }
    return out;
  };
  const parse = q => {
    const all = q.toLowerCase().replace(/[“”"'‘’,?!]/g, ' ').split(/\s+/).filter(Boolean);
    const latin = all.filter(w => !hangul.test(w)), kept = latin.filter(w => !STOP.has(w)), out = [];
    const phrase = (list, i, n) => list.slice(i, i + n).map(stem).join(' ');
    // "log in"처럼 두세 낱말이 한 뜻인 말을 먼저 본다
    for (let i = 0; i < latin.length;) {
      const n = [3, 2].find(n => i + n <= latin.length && dict.has(phrase(latin, i, n)));
      if (n) { const p = phrase(latin, i, n); out.push(term(p, dict.get(p))); i += n; continue; }
      const w = stem(latin[i++]);
      if (kept.length && STOP.has(w)) continue;
      out.push(term(w, dict.get(w) || []));
    }
    const kr = all.filter(w => hangul.test(w)), found = kr.length ? korean(kr) : [];
    return { terms: [...out, ...found], unknown: kr.length > 0 && !found.length };
  };
  const best = (t, text) => { const hit = t.find(([, re]) => re.test(text)); return hit ? hit[0] : 0; };

  const find = q => {
    const { terms } = parse(q), mine = traits(q), sentence = q.trim().split(/\s+/).length > 2;
    const scored = docs.map((d, i) => {
      let sum = 0, met = 0, at = -1, top = 0;
      const seen = d.x.map(() => 0);
      terms.forEach(t => {
        let s = best(t, d.t) * 12 + best(t, (d.g || []).join(' | ')) * 8 + best(t, d.p) * 4;
        d.x.forEach(([name, text], n) => { const v = best(t, text) * (d.k ? 3 : PART[name] || 2); s += v; seen[n] += v; });
        sum += s; met += s > 0;
      });
      seen.forEach((v, n) => { if (v > top) { top = v; at = n; } });
      const like = alike(mine, asked[i], told[i]), whole = terms.length > 0 && met === terms.length;
      // 단어 점수는 낱말 수로 나누고, 질문이 비슷할수록 크게 더한다
      return { d, i, at, met, like, whole, sum: (terms.length ? sum / terms.length : 0) * (whole ? 1 : .3) * (sentence ? .4 : 1) + like * (sentence ? 60 : 15) };
    });
    const order = list => list.sort((a, b) => b.sum - a.sum || a.i - b.i);
    let hits = order(scored.filter(h => h.whole || h.like >= (sentence ? .25 : .45))), partial = false;
    // 문장으로 물으면 가까운 것만 남긴다
    if (sentence && hits.length) {
      hits = hits.filter(h => h.sum >= hits[0].sum * .5);
      if (hits.length < 4) { const has = new Set(hits); hits = hits.concat(order(scored.filter(h => !has.has(h) && h.like > .12)).slice(0, 4 - hits.length)); }
    }
    if (!hits.length) { // 꼭 맞는 것이 없으면 가장 비슷한 것 몇 개
      hits = order(scored.filter(h => h.like > .1 || (terms.length > 1 && h.met > terms.length / 2))).slice(0, 5); partial = hits.length > 0;
    }
    return { hits, terms, partial };
  };
  // 찾은 말이 있는 곳의 글. 한 줄 설명 자리에 그대로 넣는다
  const near = (h, terms, size) => {
    const text = (h.d.x[Math.max(h.at, 0)] || ['', ''])[1];
    let from = h.at < 0 ? 0 : Math.min(...terms.map(t => { const p = t.find(p => p[1].test(text)); return p ? text.search(p[1]) : Infinity; }));
    from = from < size * .6 || from === Infinity ? 0 : text.lastIndexOf(' ', from - size * .3) + 1;
    const cut = text.length > from + size ? text.lastIndexOf(' ', from + size) : text.length;
    return (from ? '… ' : '') + text.slice(from, cut) + (cut < text.length ? ' …' : '');
  };

  // 맨 위 화면(theme-ask.js)이 직접 묻는 질문에 쓴다. 의사결정만 돌려준다
  window.UXASK = text => {
    if (!ready() || !text.trim()) return { hits: [], partial: false };
    const r = find(text), any = t => docs.some(d => !d.k && [d.t, ...(d.q || []), ...d.x.map(x => x[1])].some(s => best(t, s)));
    // nowhere: 어느 결정에도 없는 낱말의 수. 엉뚱한 질문을 알아보는 데 쓴다
    return { partial: r.partial, sentence: text.trim().split(/\s+/).length > 2, nowhere: r.terms.filter(t => !any(t)).length, hits: r.hits.filter(h => !h.d.k).map(h => ({ u: h.d.u, t: h.d.t, like: h.like, met: h.met, of: r.terms.length })) };
  };

  const list = document.getElementById('dlist');
  if (!list || !ready()) return;
  const q = document.getElementById('q'), rows = [...list.children], chips = [...document.querySelectorAll('.chips button')];
  const count = document.getElementById('count'), empty = document.getElementById('empty');
  rows.forEach(r => { r.say = r.querySelector('p'); r.was = r.say.textContent; });
  let tag = '', extra = [];
  // 케이스 스터디의 글도 의사결정과 같은 모양의 줄로 이어 붙인다
  const row = (h, terms) => {
    const li = rows[0].cloneNode(true), [project, kind] = li.querySelectorAll('.mono');
    li.hidden = false; li.dataset.tags = ''; li.style.setProperty('--ground', h.d.c);
    li.querySelector('a').href = h.d.u; li.querySelector('h2').textContent = h.d.t; li.querySelector('p').textContent = near(h, terms, 260);
    project.lastChild.textContent = h.d.p; kind.textContent = 'Case study, ' + h.d.k;
    return li;
  };
  const apply = () => {
    const text = q.value.trim(), res = text ? find(text) : null;
    const rank = res && new Map(res.hits.map((h, n) => [h.d.u, [n, h]]));
    const ok = rows.filter(r => (!tag || r.dataset.tags.split('|').includes(tag)) && (!rank || rank.has(r.dataset.u)));
    const shown = new Set(ok);
    rows.forEach(r => {
      r.hidden = !shown.has(r);
      const h = rank && rank.get(r.dataset.u);
      r.say.textContent = h && !['Lead', 'Decision'].includes((h[1].d.x[h[1].at] || ['Decision'])[0]) ? near(h[1], res.terms, 260) : r.was;
    });
    extra.forEach(r => r.remove());
    extra = res && !tag ? res.hits.filter(h => h.d.k).slice(0, 20).map(h => row(h, res.terms)) : [];
    // 검색할 때는 잘 맞는 순서로, 지우면 원래 순서로
    list.append(...(rank ? ok.sort((a, b) => rank.get(a.dataset.u)[0] - rank.get(b.dataset.u)[0]) : rows), ...extra);
    count.textContent = (res && res.partial && ok.length + extra.length ? 'No exact match. Closest: ' : '') + ok.length + (ok.length === 1 ? ' decision' : ' decisions')
      + (extra.length ? ` and ${extra.length} from the case studies` : '');
    empty.hidden = ok.length + extra.length > 0;
  };
  // 결정을 보고 뒤로 왔을 때 찾던 말과 고른 태그를 그대로 되살린다
  const keep = () => history.replaceState({ ...history.state, find: { q: q.value, tag } }, '');
  const press = () => chips.forEach(x => x.setAttribute('aria-pressed', x.dataset.tag === tag));
  const was = history.state && history.state.find;
  if (was) { q.value = was.q; if (chips.some(c => c.dataset.tag === was.tag)) tag = was.tag; press(); }
  q.addEventListener('input', () => { apply(); keep(); });
  chips.forEach(c => c.addEventListener('click', () => {
    tag = c.dataset.tag;
    press(); apply(); keep();
  }));
  apply();
  addEventListener('pageshow', () => { if (was && q.value !== was.q) q.value = was.q; else if (!was && q.value) apply(); });
})();
