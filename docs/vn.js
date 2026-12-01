// 비주얼노벨형 대화 장면. 인물 이미지는 slot.img(경로)가 있으면 사용, 없으면 실루엣 대체 표시.
const CSS = `#vn{background-size:cover;background-position:center;position:absolute;inset:0;z-index:50;background:linear-gradient(#141a2c,#0b0d14);display:flex;flex-direction:column;justify-content:flex-end;touch-action:manipulation}
#vn .stagebox{position:absolute;inset:26px 0 0 0;display:flex;align-items:flex-start;justify-content:space-around;pointer-events:none}
#vn .ch{height:100%;aspect-ratio:3/5;display:flex;align-items:flex-start;justify-content:center;transition:opacity .25s,filter .25s}
#vn .ch img{height:92%;max-width:none;object-fit:contain}
#vn .ch.dim{opacity:.45;filter:brightness(.55)}
#vn .sil{width:70%;height:70%;margin-top:26%;border-radius:45% 45% 8% 8%/30% 30% 8% 8%;background:linear-gradient(#2a3350,#161b2c);border:2px solid #556;position:relative}
#vn .sil::before{content:'';position:absolute;left:50%;top:-14%;width:42%;aspect-ratio:1;border-radius:50%;transform:translateX(-50%);background:#2a3350;border:2px solid #556}
#vn .box{position:relative;margin:0 auto 12px;width:min(96%,900px);min-height:26vh;background:rgba(8,11,20,.92);border:2px solid #8a92aa;border-radius:10px;padding:14px 18px;text-align:left;font:clamp(14px,2.4vw,19px)/1.6 Galmuri11,sans-serif}
#vn .nm{position:absolute;top:-16px;left:14px;background:#2f4fd0;border-radius:6px;padding:2px 12px;font-size:14px}
#vn .tx{white-space:pre-wrap;min-height:3.2em}
#vn .nx{position:absolute;right:14px;bottom:8px;color:#ffd34a;animation:vnb .8s infinite}@keyframes vnb{50%{transform:translateY(4px)}}
#vn .vbar{position:absolute;top:8px;right:8px;display:flex;gap:6px;z-index:2}
#vn .vbar button{background:rgba(0,0,0,.5);border:1px solid #667;border-radius:8px;padding:4px 10px;font-size:13px}
#vn .log{position:absolute;inset:40px 10px 10px;background:rgba(5,7,14,.96);border:1px solid #667;border-radius:8px;padding:12px;overflow:auto;text-align:left;font-size:14px;line-height:1.6;z-index:3}
#vn .log b{color:#9bd}`;
export function playScene(scene, onDone) {
  if (!document.getElementById('vnCss')) { const s = document.createElement('style'); s.id = 'vnCss'; s.textContent = CSS; document.head.appendChild(s); }
  const root = document.getElementById('stage'); const el = document.createElement('div'); el.id = 'vn';
  el.innerHTML = '<div class="vbar"><button data-a="log">기록</button><button data-a="skip">건너뛰기</button></div><div class="stagebox"></div><div class="box"><div class="nm"></div><div class="tx"></div><span class="nx">▼</span></div>';
  root.appendChild(el);
  const sb = el.querySelector('.stagebox'), nm = el.querySelector('.nm'), tx = el.querySelector('.tx');
  const chars = scene.chars || {}, slots = {}, history = [];
  for (const side of ['left', 'right']) { const id = Object.keys(chars).find((k) => chars[k].side === side); if (id) { const d = document.createElement('div'); d.className = 'ch'; sb.appendChild(d); slots[id] = d; } }
  if (scene.bg) el.style.backgroundImage = `linear-gradient(rgba(8,10,18,.35),rgba(8,10,18,.55)),url(${scene.bg})`;
  let i = -1, full = '', pos = 0, timer = 0, done = false, logOpen = null;
  const finish = () => { if (done) return; done = true; clearInterval(timer); document.removeEventListener('keydown', key); el.remove(); onDone && onDone(); };
  const setPortrait = (id, face) => { const c = chars[id], d = slots[id]; if (!c || !d) return; const src = c.faces && (c.faces[face] || c.faces.neutral); d.innerHTML = src ? `<img src="${src}" alt="">` : '<div class="sil"></div>'; };
  const next = () => {
    if (done || logOpen) return;
    if (pos < full.length) { pos = full.length; tx.textContent = full; clearInterval(timer); return; }
    i++; if (i >= scene.lines.length) return finish();
    const L = scene.lines[i]; if (L.bg !== undefined) el.style.backgroundImage = L.bg ? `linear-gradient(rgba(8,10,18,.35),rgba(8,10,18,.55)),url(${L.bg})` : ''; full = L.t; pos = 0; tx.textContent = '';
    const c = chars[L.who]; nm.textContent = c ? c.name : (L.who || ''); nm.style.display = c || L.who ? '' : 'none';
    for (const id in slots) { setPortrait(id, id === L.who ? (L.face || 'neutral') : 'neutral'); slots[id].classList.toggle('dim', id !== L.who); }
    history.push((nm.textContent ? '<b>' + nm.textContent + '</b> ' : '') + full.replace(/</g, '&lt;'));
    clearInterval(timer); timer = setInterval(() => { pos++; tx.textContent = full.slice(0, pos); if (pos >= full.length) clearInterval(timer); }, 28);
  };
  const key = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); next(); } else if (e.code === 'Escape' && logOpen) { logOpen.remove(); logOpen = null; } };
  document.addEventListener('keydown', key);
  el.addEventListener('click', (e) => {
    const a = e.target.dataset && e.target.dataset.a;
    if (a === 'skip') return finish();
    if (a === 'log') { if (logOpen) { logOpen.remove(); logOpen = null; } else { logOpen = document.createElement('div'); logOpen.className = 'log'; logOpen.innerHTML = history.join('<br>') || '(아직 기록 없음)'; el.appendChild(logOpen); } return; }
    if (logOpen) { logOpen.remove(); logOpen = null; return; }
    next();
  });
  next();
}
// 도입 장면 초안(사용자 검토 전, 확정 아님).
const F = (k) => ({ neutral: `vn/${k}-neutral.webp`, alert: `vn/${k}-alert.webp`, resolve: `vn/${k}-resolve.webp` });
export const ASSETS = { bg: { forest: 'vn/bg-forest.jpg', castle: 'vn/bg-castle.jpg', arena: 'vn/bg-arena.jpg' }, guide: F('guide'), rival: F('rival') };
// 대사는 사용자가 12/1 10:18 승인함. false로 바꾸면 일반 접속에서 장면을 숨긴다(?vndev=1 은 항상 표시).
export const VN_LIVE = true;
export const INTRO = {
  chars: { guide: { name: '숲의 안내자', side: 'left', faces: ASSETS.guide }, rival: { name: '붉은 망토', side: 'right', faces: ASSETS.rival } },
  lines: [
    { bg: ASSETS.bg.forest, t: '(초안) 불꽃 숲 어귀. 안개 너머로 낯선 불빛이 흔들린다.' },
    { t: '여기까지 오다니. 불꽃의 경계를 넘은 자는 오래간만이군.', who: 'guide' },
    { t: '이곳에서 길을 얻는 방법은 하나다. 상대의 칼끝을 읽는 것.', who: 'guide', face: 'alert' },
    { t: '막고, 받아치고, 빈틈이 보이면 놓치지 마라. 연타로는 이 숲을 못 나간다.', who: 'guide', face: 'resolve' },
    { bg: ASSETS.bg.castle, t: '(초안) 성채 앞마당. 횃불 사이로 붉은 망토가 서 있다.' },
    { t: '네가 숲의 소문이냐. 소문보다 작군.', who: 'rival', face: 'resolve' },
    { t: '내 칼은 한 번 보인 틈을 두 번 놓치지 않는다. 도망치지 마라.', who: 'rival', face: 'alert' },
    { bg: ASSETS.bg.arena, t: '(초안) 결투가 끝난 뒤. 먼지가 가라앉는다.' },
    { t: '틈을 읽는 눈은 생겼군. 하지만 이건 시작이다.', who: 'guide' },
    { t: '다음 상대는 더 빠르다. 준비되면 다시 불꽃 앞으로 와라.', who: 'guide', face: 'resolve' },
  ],
};
