/* AIBA · Mark (shared by the GNB entry, the search entry and the agent view)
   Line agent head (ink) with a teal spark: AIBA.mark(size, extraClass).
   Small bouncy personality, kept to the mark itself:
   - Hover on an entry (GNB button, search row): the head hops, the antenna springs, the eyes blink, the spark twinkles.
   - In the GNB the robot blinks now and then while idle.
   - .aiba-think (agent is working): the head bobs, the antenna wiggles, the spark twinkles, the eyes blink.
   All motion is off under prefers-reduced-motion. */
(function () {
  const A = window.AIBA;

  const css = `
.aiba-bot{overflow:visible}
.aiba-bot .aiba-ant,.aiba-bot .aiba-eyes,.aiba-bot .aiba-spk{transform-box:fill-box}
.aiba-bot .aiba-ant{transform-origin:50% 100%}
.aiba-bot .aiba-eyes,.aiba-bot .aiba-spk{transform-origin:50% 50%}
@keyframes aibaHop{0%{transform:translateY(0)}30%{transform:translateY(-3px)}55%{transform:translateY(0)}75%{transform:translateY(-1px)}100%{transform:translateY(0)}}
@keyframes aibaAnt{0%{transform:rotate(0)}20%{transform:rotate(-24deg)}45%{transform:rotate(18deg)}70%{transform:rotate(-8deg)}100%{transform:rotate(0)}}
@keyframes aibaBlink{0%,100%{transform:scaleY(1)}40%,60%{transform:scaleY(.1)}}
@keyframes aibaTwinkle{0%{transform:scale(1) rotate(0)}45%{transform:scale(1.45) rotate(45deg)}100%{transform:scale(1) rotate(90deg)}}
@keyframes aibaIdleBlink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes aibaBob{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
@keyframes aibaWiggle{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}
.aiba-gnb .aiba-bot .aiba-eyes{animation:aibaIdleBlink 6s 2s infinite}
.aiba-gnb:hover .aiba-bot,.aiba-ask:hover .aiba-bot{animation:aibaHop .6s cubic-bezier(.3,.7,.4,1)}
.aiba-gnb:hover .aiba-bot .aiba-ant,.aiba-ask:hover .aiba-bot .aiba-ant{animation:aibaAnt .75s ease-out}
.aiba-gnb:hover .aiba-bot .aiba-eyes,.aiba-ask:hover .aiba-bot .aiba-eyes{animation:aibaBlink .3s .15s ease-in-out}
.aiba-gnb:hover .aiba-bot .aiba-spk,.aiba-ask:hover .aiba-bot .aiba-spk{animation:aibaTwinkle .65s .05s ease-out}
.aiba-bot.aiba-think{transform-origin:50% 85%;animation:aibaBob 1.1s ease-in-out infinite}
.aiba-bot.aiba-think .aiba-ant{animation:aibaWiggle .55s ease-in-out infinite}
.aiba-bot.aiba-think .aiba-eyes{animation:aibaIdleBlink 2.6s infinite}
.aiba-bot.aiba-think .aiba-spk{animation:aibaTwinkle 1.4s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.aiba-bot,.aiba-bot *{animation:none!important}}`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-mark">' + css + '</style>');

  const star = 'M12 1.5C12.6 7 17 11.4 22.5 12 17 12.6 12.6 17 12 22.5 11.4 17 7 12.6 1.5 12 7 11.4 11.4 7 12 1.5Z';
  A.mark = function (size, cls) {
    return '<svg class="aiba-bot' + (cls ? ' ' + cls : '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<g class="aiba-ant"><path d="M12 2.5v3"/><circle cx="12" cy="2.3" r=".6" fill="currentColor"/></g>' +
      '<path d="M18.5 12.5V9.5a3.5 3.5 0 0 0-3.5-3.5H8A3.5 3.5 0 0 0 4.5 9.5v5A3.5 3.5 0 0 0 8 18h5"/>' +
      '<path class="aiba-eyes" d="M9.2 11v1.2M14.8 11v1.2"/>' +
      '<g transform="translate(14.6 14.6) scale(.36)"><path class="aiba-spk" fill="var(--aiba)" stroke="none" d="' + star + '"/></g></svg>';
  };
})();
