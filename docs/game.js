// 기사단 난투: 2D 대전 (1:1 / 팀 대난투 / 개인 대난투)
import { SPRITE_META } from './meta.js?v=b35';
import { FxLayer } from './fxlayer.js?v=b35';

const W = 1280, H = 720, GROUND = 585, S = 3.1, GRAV = 2300, RK = 1.3;
let ICE = false; let PLATFORMS = []; let PCACHE = null;
const LAYOUTS = {
  tiers: [{ x: 100, w: 280, y: 450 }, { x: 900, w: 280, y: 450 }, { x: 470, w: 340, y: 315 }],
  stairs: [{ x: 50, w: 210, y: 470 }, { x: 260, w: 200, y: 355 }, { x: 820, w: 200, y: 355 }, { x: 1020, w: 210, y: 470 }, { x: 520, w: 240, y: 450 }],
  tower: [{ x: 200, w: 250, y: 440 }, { x: 830, w: 250, y: 440 }, { x: 540, w: 200, y: 295 }, { x: 40, w: 130, y: 320 }, { x: 1110, w: 130, y: 320 }],
  deck: [{ x: 280, w: 720, y: 455 }, { x: 500, w: 280, y: 315 }, { x: 60, w: 150, y: 330 }, { x: 1070, w: 150, y: 330 }],
};
const MAP_LAYOUT = { forest: 'tiers', canopy: 'stairs', grotto: 'stairs', hollow: 'tower', kiln: 'tower', mesa: 'deck', sodium: 'deck', tundra: 'tiers' };
const WALL_L = 80, WALL_R = W - 80;
const TEAM_COL = ['#4aa3ff', '#ff5a5a', '#5fd36b', '#ffd34a', '#c07bff', '#ff9a3c', '#3fe0d0', '#ff7bc0'];
const MAPS = [
  { id: 'forest', name: '숲 공터' }, { id: 'canopy', name: '늪지 유적' }, { id: 'grotto', name: '수정 동굴' },
  { id: 'hollow', name: '보랏빛 황무지' }, { id: 'kiln', name: '용암 분지' }, { id: 'mesa', name: '사막 폐허' },
  { id: 'sodium', name: '성채 광장' }, { id: 'tundra', name: '설원' },
];
const GAME_TITLE = '블레이즈 바운드';
const NAMES = ['레온', '미라', '카이', '엘사', '볼트', '니나', '로건', '사샤', '진', '하루', '테오', '리아'];

// ---------- 클래스 정의 ----------
const CLASSES = {
  knight: {
    name: '기사', desc: '단단하고 묵직한 근접. 방패 돌진은 맞아도 밀리지 않는다.', hp: 1250, speed: 290, jump: 880,
    stats: { 체력: 5, 공격: 3, 속도: 2, 사거리: 2 }, kiter: false,
    atk: [
      { a: 'atk1', f: [3, 5], dmg: 38, reach: 70, kb: [320, -120], stun: .34, lunge: 150, rate: .056, wind: .20 },
      { a: 'atk2', f: [4, 6], dmg: 51, reach: 140, kb: [520, -240], stun: .45, lunge: 170, rate: .06, wind: .26 },
    ],
    skill: { name: '방패 돌진', cd: 6.5 }, skill2: { name: '방패 자세', cd: 9 },
  },
  swordsman: {
    name: '검사', desc: '3연타 콤보와 검기. 균형 잡힌 만능형.', hp: 860, speed: 330, jump: 900,
    stats: { 체력: 3, 공격: 4, 속도: 4, 사거리: 3 }, kiter: false,
    atk: [
      { a: 'atk1', f: [4, 6], dmg: 24, reach: 105, kb: [240, -80], stun: .3, lunge: 140, rate: .04, wind: .10 },
      { a: 'atk2', f: [2, 4], dmg: 26, reach: 110, kb: [260, -90], stun: .3, lunge: 150, rate: .04, wind: .08 },
      { a: 'atk3', f: [4, 7], dmg: 37, reach: 135, kb: [520, -260], stun: .42, lunge: 190, rate: .05, wind: .24, heavy: true },
    ],
    skill: { name: '검기', cd: 5 }, skill2: { name: '발도 반격', cd: 8 },
  },
  spearman: {
    name: '창병', desc: '긴 사거리로 거리를 지키는 찌르기. 창 투척은 관통한다.', hp: 920, speed: 340, jump: 940,
    stats: { 체력: 3, 공격: 3, 속도: 4, 사거리: 5 }, kiter: true,
    atk: [
      { a: 'atk1', f: [3, 3], dmg: 17, reach: 110, kb: [220, -60], stun: .16, lunge: 40, rate: .055 },
      { a: 'atk2', f: [3, 3], dmg: 19, reach: 110, kb: [240, -70], stun: .16, lunge: 40, rate: .055 },
      { a: 'atk3', f: [3, 5], dmg: 31, reach: 200, kb: [480, -220], stun: .4, lunge: 120, rate: .058, wind: .20, heavy: true },
    ],
    skill: { name: '창 투척', cd: 5.5 }, skill2: { name: '장창 찌르기', cd: 6 },
  },
  brawler: {
    name: '격투가', desc: '빠른 주먹 연타. 승천권으로 공중의 적을 끌어내린다.', hp: 1120, speed: 360, jump: 920,
    stats: { 체력: 4, 공격: 4, 속도: 5, 사거리: 1 }, kiter: false,
    atk: [
      { a: 'atk1', f: [4, 5], dmg: 30, reach: 130, kb: [200, -60], stun: .26, lunge: 160, rate: .048, wind: .07 },
      { a: 'atk2', f: [4, 5], dmg: 40, reach: 150, kb: [480, -220], stun: .38, lunge: 190, rate: .052 },
    ],
    skill: { name: '승천권', cd: 7 }, skill2: { name: '잡기', cd: 9 },
  },
  mage: {
    name: '마법사', desc: '마력탄 연사와 폭발하는 화염구. 몸은 약하다.', hp: 960, speed: 300, jump: 900,
    stats: { 체력: 1, 공격: 5, 속도: 3, 사거리: 5 }, kiter: true,
    atk: [{ a: 'atk1', f: [4, 4], dmg: 22, reach: 0, kb: [140, -40], stun: .3, lunge: 0, rate: .05, bolt: true }],
    skill: { name: '화염구', cd: 6 }, skill2: { name: '화염 장판', cd: 10 },
  },
  assassin: {
    name: '암살자', desc: '순식간에 적 뒤로 이동한다. 연타는 빠르지만 약하다.', hp: 780, speed: 400, jump: 980,
    stats: { 체력: 2, 공격: 4, 속도: 5, 사거리: 2 }, kiter: false,
    atk: [
      { a: 'atk1', f: [2, 2], dmg: 18, reach: 110, kb: [160, -50], stun: .15, lunge: 220, rate: .05, wind: .12 },
      { a: 'atk2', f: [2, 3], dmg: 21, reach: 115, kb: [180, -60], stun: .15, lunge: 220, rate: .05, wind: .12 },
      { a: 'atk1', f: [1, 2], dmg: 33, reach: 100, kb: [420, -200], stun: .36, lunge: 240, rate: .055, wind: .30, heavy: true },
    ],
    skill: { name: '그림자 이동', cd: 5.5 }, skill2: { name: '연막 후퇴', cd: 8 },
  },
};
CLASSES.king = {
  name: '왕', desc: '대검과 왕홀의 중갑 근접. 호령으로 잠시 공격력을 끌어올린다.', hp: 1250, speed: 305, jump: 880,
  stats: { 체력: 4, 공격: 4, 속도: 2, 사거리: 3 }, kiter: false,
  atk: [
    { a: 'atk1', f: [3, 3], dmg: 40, reach: 110, kb: [300, -100], stun: .36, lunge: 120, rate: .055, wind: .16 },
    { a: 'atk2', f: [3, 5], dmg: 52, reach: 160, kb: [480, -200], stun: .45, lunge: 150, rate: .055, wind: .24, heavy: true },
  ],
  skill: { name: '왕의 호령', cd: 9 }, skill2: { name: '내려찍기', cd: 7 },
};
CLASSES.warlock = {
  name: '흑마법사', desc: '느리지만 큰 암흑탄과 폭발. 순간이동으로 거리를 벌린다.', hp: 860, speed: 300, jump: 900,
  stats: { 체력: 1, 공격: 5, 속도: 3, 사거리: 5 }, kiter: true,
  atk: [{ a: 'atk1', f: [8, 8], dmg: 28, reach: 0, kb: [150, -40], stun: .2, lunge: 0, rate: .04, bolt: true, pk: 'dbolt', ps: 520 }],
  skill: { name: '암흑 폭발', cd: 6 }, skill2: { name: '순간이동', cd: 8 },
};
CLASSES.champion = {
  name: '투사', desc: '맨몸에 가까운 3연타 검투. 돌진 연타와 기합으로 압박한다.', hp: 940, speed: 345, jump: 920,
  stats: { 체력: 3, 공격: 4, 속도: 4, 사거리: 3 }, kiter: false,
  atk: [
    { a: 'atk1', f: [4, 5], dmg: 21, reach: 105, kb: [220, -80], stun: .26, lunge: 150, rate: .04, wind: .08 },
    { a: 'atk2', f: [3, 4], dmg: 23, reach: 110, kb: [240, -90], stun: .26, lunge: 150, rate: .04, wind: .08 },
    { a: 'atk3', f: [6, 7], dmg: 36, reach: 130, kb: [500, -240], stun: .42, lunge: 200, rate: .045, wind: .24, heavy: true },
  ],
  skill: { name: '돌진 연타', cd: 6 }, skill2: { name: '기합', cd: 10 },
};
CLASSES.warrior = {
  name: '전사', desc: '검 한 자루의 균형형. 회전 베기와 도약베기로 싸운다.', hp: 1100, speed: 310, jump: 900,
  stats: { 체력: 4, 공격: 3, 속도: 3, 사거리: 3 }, kiter: false,
  atk: [
    { a: 'atk1', f: [2, 2], dmg: 33, reach: 105, kb: [260, -90], stun: .3, lunge: 130, rate: .05, wind: .10 },
    { a: 'atk2', f: [2, 3], dmg: 44, reach: 130, kb: [480, -220], stun: .4, lunge: 170, rate: .055, wind: .24, heavy: true },
  ],
  skill: { name: '회전 베기', cd: 6.5 }, skill2: { name: '도약베기', cd: 9 },
};
const CLASS_IDS = Object.keys(CLASSES);

// ---------- 에셋 ----------
const IMG = {};
function loadImg(src) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(i); i.src = src; }); }
async function loadAssets(onProg) {
  const jobs = [];
  for (const cid of CLASS_IDS) for (const a of Object.keys(SPRITE_META[cid].anims)) jobs.push(loadImg(`assets/spr/${cid}/${a}.png`).then((i) => { IMG[cid + '/' + a] = i; }));
  for (const m of MAPS) jobs.push(loadImg(`assets/bg/${m.id}.jpg`).then((i) => { IMG['bg/' + m.id] = i; }));
  jobs.push(loadImg('assets/tiles/dungeon.png').then((i) => { IMG.tiles = i; }));
  jobs.push(loadImg('assets/spr/fx/spear.png').then((i) => { IMG.spear = i; }));
  let n = 0; jobs.forEach((j) => j.then(() => onProg && onProg(++n / jobs.length)));
  await Promise.all(jobs);
  // 검사 공격 스프라이트에 그려진 큰 시안 베기 호는 몸과 맞는 상대를 가리므로 반투명 처리한다(몸 픽셀은 그대로)
  const SOFT = [['swordsman', 'atk1'], ['swordsman', 'atk2'], ['swordsman', 'atk3'], ['knight', 'atk1'], ['knight', 'atk2'], ['brawler', 'atk1'], ['brawler', 'atk2'], ['mage', 'atk1'], ['mage', 'atk2'], ['king', 'atk1'], ['king', 'atk2'], ['champion', 'atk1'], ['champion', 'atk2'], ['champion', 'atk3'], ['warrior', 'atk1'], ['warrior', 'atk2']];
  for (const [cid, a] of SOFT) {
    const im = IMG[cid + '/' + a]; if (!im || !im.width) continue;
    try {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 40 && ((p[i + 1] > 150 && p[i + 2] > 190 && p[i] < 170 && p[i + 2] - p[i] > 40) || (p[i] >= 250 && p[i + 1] >= 250 && p[i + 2] >= 250))) p[i + 3] = Math.round(p[i + 3] * .3);
      x.putImageData(d, 0, 0); IMG[cid + '/' + a] = c;
    } catch (e) { /* file:// 등에서 픽셀 읽기가 막히면 원본 유지 */ }
  }
}

let PK = 0;
const PC = {};
function platColor(id) {
  if (PC[id]) return PC[id];
  const img = IMG['bg/' + id]; let r = 90, g = 90, b = 100;
  if (img && img.width) { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.drawImage(img, 0, img.height * .55, img.width, img.height * .45, 0, 0, 4, 4); const d = x.getImageData(0, 0, 4, 4).data; r = g = b = 0; for (let i = 0; i < 16; i++) { r += d[i * 4]; g += d[i * 4 + 1]; b += d[i * 4 + 2]; } r /= 16; g /= 16; b /= 16; }
  const mix = (k, a) => `rgb(${Math.round(clamp(r * k + a, 0, 255))},${Math.round(clamp(g * k + a, 0, 255))},${Math.round(clamp(b * k + a, 0, 255))})`;
  return (PC[id] = { base: mix(.55, 10), top: mix(1.0, 70), dark: mix(.3, 0), glow: mix(1, 120) });
}
// ---------- 입력 ----------
const KEYS = {};
const touchHeld = {};
const ctrlP1 = { left: 0, right: 0, jump: 0, down: 0, atk: 0, skill: 0, skill2: 0, guard: 0, dash: 0, pressed: {} };
const KEYMAP = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'jump', ArrowUp: 'jump', Space: 'jump',
  KeyS: 'down', ArrowDown: 'down', KeyJ: 'atk', KeyZ: 'atk', KeyK: 'skill', KeyX: 'skill', KeyL: 'guard', KeyC: 'guard',
  KeyE: 'grab', KeyI: 'skill2', KeyB: 'skill2', KeyO: 'special', KeyN: 'special',
};
function setAct(act, v) {
  if (v && !ctrlP1[act]) ctrlP1.pressed[act] = true;
  ctrlP1[act] = v ? 1 : 0;
}
addEventListener('keydown', (e) => {
  if (e.code === 'KeyH') { if (!e.repeat) setKeyHelp(!keyHelp); e.preventDefault(); return; }
  if (e.code === 'KeyT' && !e.repeat) { setAuto(); return; }
  const a = KEYMAP[e.code]; if (!a) return;
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  KEYS[e.code] = 1; setAct(a, true);
});
addEventListener('keyup', (e) => {
  const a = KEYMAP[e.code]; if (!a) return;
  KEYS[e.code] = 0;
  const still = Object.keys(KEYMAP).some((k) => KEYMAP[k] === a && KEYS[k]);
  if (!still) setAct(a, touchHeld[a] ? true : false);
});
const tState = {}; // act -> 눌린 pointerId 집합
function relAct(act) { touchHeld[act] = 0; const still = Object.keys(KEYMAP).some((k) => KEYMAP[k] === act && KEYS[k]); if (!still) setAct(act, false); }
function releaseAllTouch() { // 포커스 이탈·멀티터치 꼬임 대비 전체 해제
  for (const k of Object.keys(tState)) tState[k].clear();
  document.querySelectorAll('#touch [data-act]').forEach((b) => { b.classList.remove('on'); relAct(b.dataset.act); });
  stickReset();
}
const STK = { id: null, cx: 0, cy: 0, R: 1, jumpArm: true };
function stickReset() { STK.id = null; STK.jumpArm = true; for (const a of ['left', 'right', 'down']) relAct(a); touchHeld.jump = 0; const k = document.getElementById('knob'); if (k) k.style.transform = 'translate(-50%,-50%)'; }
function stickMove(e) {
  const dx = e.clientX - STK.cx, dy = e.clientY - STK.cy, R = STK.R, d = Math.hypot(dx, dy) || 1, m = Math.min(d, R * .9);
  const k = document.getElementById('knob'); k.style.transform = `translate(calc(-50% + ${dx / d * m}px),calc(-50% + ${dy / d * m}px))`;
  const dz = R * .22; // 아날로그 느낌: 중앙 데드존 밖으로 기울이면 그 방향으로 이동
  const L = dx < -dz, Rr = dx > dz, D = dy > R * .45, U = dy < -R * .45;
  for (const [a, v] of [['left', L], ['right', Rr], ['down', D]]) { if (v) { touchHeld[a] = 1; setAct(a, true); } else relAct(a); }
  if (U) { if (STK.jumpArm) { STK.jumpArm = false; setAct('jump', true); touchHeld.jump = 1; setTimeout(() => relAct('jump'), 90); } } else if (dy > -R * .25) STK.jumpArm = true;
}
function bindTouch() {
  const root = document.getElementById('touch');
  root.addEventListener('contextmenu', (e) => e.preventDefault());
  root.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  root.addEventListener('selectstart', (e) => e.preventDefault());
  root.addEventListener('dragstart', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => { if (match) e.preventDefault(); });
  document.querySelectorAll('#touch [data-act]').forEach((b) => {
    const act = b.dataset.act; tState[act] = tState[act] || new Set();
    const set = tState[act];
    const on = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ } set.add(e.pointerId); touchHeld[act] = 1; setAct(act, true); b.classList.add('on'); };
    const off = (e) => { e.preventDefault(); set.delete(e.pointerId); if (set.size === 0) { b.classList.remove('on'); relAct(act); } };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  });
  const st = document.getElementById('stick');
  st.addEventListener('pointerdown', (e) => { e.preventDefault(); if (STK.id !== null) return; const r = st.getBoundingClientRect(); STK.id = e.pointerId; STK.cx = r.left + r.width / 2; STK.cy = r.top + r.height / 2; STK.R = r.width / 2; try { st.setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ } stickMove(e); });
  st.addEventListener('pointermove', (e) => { if (e.pointerId === STK.id) { e.preventDefault(); stickMove(e); } });
  const se = (e) => { if (e.pointerId === STK.id) stickReset(); };
  st.addEventListener('pointerup', se); st.addEventListener('pointercancel', se); st.addEventListener('lostpointercapture', se);
  addEventListener('blur', releaseAllTouch); document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAllTouch(); });
  addEventListener('pagehide', releaseAllTouch); addEventListener('orientationchange', releaseAllTouch);
}


// ---------- 효과음 (Kenney CC0) ----------
const SFX = { ctx: null, buf: {}, on: true, last: {}, vol: 0.6 };
const SFX_GROUPS = {
  swing: ['knifeSlice', 'knifeSlice2'],
  hitL: ['impactMetal_light_000', 'impactMetal_light_001', 'impactMetal_light_002'],
  hitP: ['impactPunch_medium_000', 'impactPunch_medium_001'],
  hitH: ['impactPunch_heavy_000', 'impactPunch_heavy_001', 'impactPlate_heavy_000'],
  guard: ['impactMetal_medium_000', 'impactMetal_medium_001'], perfect: ['impactBell_heavy_000'],
  ko: ['impactPlate_heavy_003', 'impactSoft_heavy_000'], move: ['cloth1'], coin: ['handleCoins', 'handleCoins2'],
};
function sfxInit() {
  if (SFX.ctx) return; try { SFX.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const names = new Set(Object.values(SFX_GROUPS).flat());
  names.forEach((n) => fetch(`assets/sfx/${n}.ogg`).then((r) => r.arrayBuffer()).then((b) => SFX.ctx.decodeAudioData(b)).then((d) => { SFX.buf[n] = d; }).catch(() => {}));
}
function play(group, vol = 1, rate = 1) {
  if (!SFX.on || !SFX.ctx) return; const now = performance.now(); if (now - (SFX.last[group] || 0) < 45) return; SFX.last[group] = now;
  const g = SFX_GROUPS[group]; const n = g[Math.floor(Math.random() * g.length)]; const b = SFX.buf[n]; if (!b) return;
  if (SFX.ctx.state === 'suspended') SFX.ctx.resume();
  const src = SFX.ctx.createBufferSource(); src.buffer = b; src.playbackRate.value = rate * (0.94 + Math.random() * .12);
  const gn = SFX.ctx.createGain(); gn.gain.value = vol * SFX.vol; src.connect(gn); gn.connect(SFX.ctx.destination); src.start();
}
addEventListener('pointerdown', sfxInit, { once: true }); addEventListener('keydown', sfxInit, { once: true });

// ---------- 유틸 ----------
const ULT = {
  knight: { n: '방패 강타', r: 260, both: 1, dmg: 70, kb: [820, -380] }, swordsman: { n: '일섬 참격', r: 430, dmg: 75, kb: [760, -300], fx: 'slash' },
  spearman: { n: '창 일섬', r: 540, dmg: 70, kb: [700, -260], fx: 'thrust' }, brawler: { n: '승천 난무', r: 290, both: 1, dmg: 72, kb: [500, -700] },
  mage: { n: '대폭발', r: 420, dmg: 75, kb: [700, -480] }, assassin: { n: '섬광 돌진', r: 340, dmg: 78, kb: [600, -300], dash: 220, fx: 'thrust' },
  king: { n: '왕의 심판', r: 300, both: 1, dmg: 75, kb: [800, -420] }, warlock: { n: '암흑 폭풍', r: 420, both: 1, dmg: 72, kb: [700, -460] },
  champion: { n: '투사의 일격', r: 270, both: 1, dmg: 72, kb: [820, -300] }, warrior: { n: '대지 가르기', r: 310, both: 1, dmg: 72, kb: [760, -400] },
};
const AUX_HELP = {
  knight: '정면 방어 후 방패 강타', swordsman: '0.55초 안에 정면 근접을 받아 반격', spearman: '긴 사거리 전방 찌르기', brawler: '전방 돌진 · 가드 무시 잡기', mage: '앞쪽에 지속 화염 장판', assassin: '무적 후퇴 · 다음 반격 강화', king: '전방 강한 내려찍기', warlock: '적에게서 멀리 순간이동', champion: '이동속도 증가 3초 · 주변 밀기', warrior: '도약 후 착지 충격파'
};
const MUD = [[300, 500], [780, 980]];
const GLADE = [600, 760];
const ITEM_DEF = { heal: { n: '회복', c: '#5be08a', l: '+' }, speed: { n: '신속', c: '#ffd34a', l: '속' }, guard: { n: '방어', c: '#6ab0ff', l: '방' }, bomb: { n: '폭탄', c: '#ff7a4a', l: '폭', held: 1 }, beam: { n: '광선검', c: '#c69bff', l: '검', held: 1 } };
const ITEM_KEYS = Object.keys(ITEM_DEF);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sgn = (v) => (v < 0 ? -1 : 1);

// ---------- 전투원 ----------
let UID = 0;
class Fighter {
  constructor(cid, team, opt) {
    this.id = ++UID; this.cid = cid; this.cls = CLASSES[cid]; this.meta = SPRITE_META[cid];
    this.team = team; this.name = opt.name; this.isPlayer = !!opt.player; this.color = opt.color;
    const m = opt.mods || { hp: 1, dmg: 1, speed: 1, def: 0 };
    this.mods = m;
    this.maxhp = Math.round(this.cls.hp * m.hp); this.hp = this.maxhp;
    this.x = opt.x; this.y = GROUND; this.vx = 0; this.vy = 0; this.face = opt.face || 1;
    this.sc = clamp(52 / this.meta.bodyH, .6, 1.2); this.hw = this.meta.bodyW * S * this.sc * 0.9; this.hh = this.meta.bodyH * S * this.sc;
    this.state = 'idle'; this.t = 0; this.anim = 'idle'; this.at = 0;
    this.sta = 100; this.staDelay = 0; this.tired = 0; this.stamMax = 100 * (m.stam || 1); this.ground = true; this.guardT = 0; this.stam = this.stamMax; this.dashCd = 0; this.dashT = 0; this.skillCd = 0;
    this.air2 = true; this.inv = 0; this.stun = 0; this.armor = false; this.dropT = 0; this.queued = false; this.atkIdx = 0; this.hitSet = new Set();
    this.dead = false; this.kills = 0; this.deaths = 0; this.respawn = 0; this.sk = null; this.after = [];
    this.ai = opt.ai || null; this.flash = 0; this.lastHitBy = null; this.dmgDealt = 0;
    this.ctrl = opt.ctrl || { left: 0, right: 0, jump: 0, down: 0, atk: 0, skill: 0, skill2: 0, guard: 0, dash: 0, pressed: {} };
    this.cnt = 0; this.cntMul = 1; this.useCnt = 1; this.expose = 0; this.lock = 0; this.guardLock = 0; this.gBlk = false; this.atkSerial = 0; this.tele = 0; this.teleLeft = 0; this.skill2Cd = 0; this.dodgedAt = -9; this.wu = 0;
  }
  get cx() { return this.x; }
  get top() { return this.y - this.hh; }
  box() { return { l: this.x - this.hw / 2, r: this.x + this.hw / 2, t: this.y - this.hh, b: this.y }; }
  setAnim(a, loop = true) { if (this.anim !== a) { this.anim = a; this.at = 0; } this.loop = loop; }
  frameCount(a) { return this.meta.anims[a] || this.meta.anims.idle; }
}

// ---------- 매치 ----------
class Match {
  constructor(cfg, fx) {
    PLATFORMS = LAYOUTS[MAP_LAYOUT[cfg.map] || 'tiers']; this.cfg = cfg; ICE = cfg.map === 'tundra'; this.fx = fx; this.fighters = []; this.proj = []; this.zones = []; this.parts = []; this.texts = []; this.rings = []; this.items = []; this.itemT = 6; this.vents = []; this.ventT = 7; this.wind = null; this.windT = 8; this.spBtn = document.querySelector('#touch [data-act=special]'); this.spOn = null;
    this.map = cfg.map; this.time = 0; this.hitstop = 0; this.shake = 0; this.over = false; this.phase = 'intro'; this.phaseT = 0;
    this.round = 1; this.wins = {}; this.msg = ''; this.msgT = 0; this.timeLeft = cfg.rule === 'kill' ? cfg.killTime : 0;
    this.scores = {};
    this.setup();
  }
  setup() {
    const c = this.cfg; const list = [];
    if (c.type === 'duel') list.push([0, 'p'], [1, 'a']);
    else if (c.type === 'team') { for (let i = 0; i < c.size; i++) list.push([0, i === 0 ? 'p' : 'a']); for (let i = 0; i < c.size; i++) list.push([1, 'a']); }
    else { for (let i = 0; i < c.size; i++) list.push([i, i === 0 ? 'p' : 'a']); }
    const used = new Set([c.playerClass]); const nm = [...NAMES].sort(() => Math.random() - .5); let ni = 0;
    const n = list.length; this.slots = [];
    list.forEach(([team, kind], i) => {
      let cid = c.playerClass;
      if (kind !== 'p' && c.enemyClass) cid = c.enemyClass; else if (kind !== 'p') { const pool = CLASS_IDS.filter((x) => !used.has(x)); cid = (pool.length ? pool : CLASS_IDS)[Math.floor(Math.random() * (pool.length ? pool.length : CLASS_IDS.length))]; used.add(cid); if (used.size >= CLASS_IDS.length) used.clear(); }
      const teamSide = c.type === 'ffa' ? -1 : team;
      const color = c.type === 'ffa' ? TEAM_COL[i % 8] : TEAM_COL[team];
      const x = c.type === 'ffa' ? 200 + (i + .5) * (W - 400) / n : (team === 0 ? 260 + (i % 4) * 70 : W - 260 - (i % 4) * 70);
      const f = new Fighter(cid, c.type === 'ffa' ? i : team, {
        name: kind === 'p' ? (c.playerName || '나') : nm[ni++ % nm.length], player: kind === 'p', color,
        x, face: x < W / 2 ? 1 : -1, mods: kind === 'p' ? c.mods : (c.aiMods || { hp: 1, dmg: 1, speed: 1, def: 0 }),
        ctrl: kind === 'p' ? ctrlP1 : null,
        ai: kind === 'p' ? null : { t: rnd(0, .3), lvl: c.ai, dir: 0, wantAtk: 0, think: 0 },
      });
      f.spawnX = x; this.fighters.push(f);
      if (c.type === 'ffa') this.scores[i] = 0; else this.scores[team] = 0;
    });
    this.player = this.fighters.find((f) => f.isPlayer);
    this.startRoundBanner();
  }
  startRoundBanner() {
    this.phase = 'intro'; this.phaseT = 0;
    this.msg = this.cfg.type === 'duel' ? `라운드 ${this.round}` : '준비!';
  }
  alive(team) { return this.fighters.filter((f) => f.team === team && !f.dead); }
  enemiesOf(f) { return this.fighters.filter((o) => o.team !== f.team && !o.dead); }
  nearestEnemy(f) { let b = null, bd = 1e9; for (const o of this.enemiesOf(f)) { const d = Math.abs(o.x - f.x) + Math.abs(o.y - f.y) * .5; if (d < bd) { bd = d; b = o; } } return b; }

  // --- 효과 ---
  spark(x, y, face, big) {
    this.fx.add({ k: 'hit', x: x / 2, y: y / 2, flip: face < 0 }); // 큰 타격도 작은 불꽃 이펙트(큰 호는 화면 가독성을 해침)
  }
  text(x, y, s, c = '#fff', big = false) { const n = this.texts.length; this.texts.push({ x: x + ((n % 3) - 1) * 16, y: y - (n % 2) * 10, s, c, t: 0, big }); if (this.texts.length > 10) this.texts.shift(); }
  puff(x, y, n = 6, c = '#ddd') { for (let i = 0; i < n; i++) this.parts.push({ x: x + rnd(-14, 14), y, vx: rnd(-90, 90), vy: rnd(-90, -10), life: rnd(.3, .6), t: 0, c, s: rnd(3, 7), soft: 1 }); }

  // --- 피해 ---
  hurt(t, a, dmg, kb, stun, o = {}) {
    if (t.dead) return false;
    if (t.inv > 0) return false;
    dmg *= (a ? a.mods.dmg : 1) * (a && a.buffT > 0 ? 1.25 : 1) * (a && a.useCnt > 1 ? a.useCnt : 1) * (t.expose > 0 ? 1.3 : 1) * (1 - Math.min(.5, t.mods.def)) * (t.defT > 0 ? .6 : 1);
    const dir = a ? sgn(t.x - a.x) : 1;
    const front = a && t.face === -dir;
    const px = t.x, py = t.y - t.hh * .55;
    if (t.state === 'skill' && t.sk && t.sk.id === 'iai' && !t.sk.trig && front && !o.unblockable && !o.proj) {
      t.sk.trig = true; t.sk.trigAt = t.t; t.inv = Math.max(t.inv, .4); t.vx = 0; play('perfect', .7);
      this.text(px, t.top - 10, '발도 반격!', '#bff3ff', true); this.hitstop = Math.max(this.hitstop, .06);
      this.fx.add({ k: 'parry', x: (px + t.face * 34) / 2, y: t.y / 2, opt: { height: 16 } });
      return false;
    }
    if (t.state === 'skill' && t.sk && t.sk.id === 'knight2' && front && !o.unblockable && t.t < .6) { dmg *= .25; t.armor = true; play('guard', .8); this.text(px, t.top - 10, '방패!', '#ffe27a', false); }
    if (t.state === 'guard' && front && !o.unblockable) {
      t.gBlk = true;
      if (t.guardT < .38) {
        play('perfect', 1, .9); play('hitH', .8, 1.3); this.text(px, t.top - 10, '완벽 패링!', '#7fe9ff', true); this.hitstop = Math.max(this.hitstop, .16); this.shake = Math.max(this.shake, 36); this.zoomT = .22; this.zx = px + t.face * 30; this.zy = py;
        this.fx.add({ k: 'parry', x: (px + t.face * 34) / 2, y: t.y / 2, opt: { height: 30 } }); this.fx.add({ k: 'boss', x: (px + t.face * 46) / 2, y: (t.y - t.hh * .5) / 2, flip: t.face < 0 });
        if (o.proj) {
          const p = o.p; if (p) {
            if (p.refl) p.dead = true;
            else { p.refl = 1; p.owner = t; p.team = t.team; p.mods = t.mods; p.vx = -p.vx * 2; p.vy = -p.vy * 2; p.face = -p.face; p.dmg = Math.round(p.dmg * 1.2); p.t = 0; p.life = Math.max(p.life, 1.2); p.hit = new Set([t.id]); this.text(px, t.top - 26, '반사!', '#7fe9ff', true); }
          }
          t.cnt = .9; t.cntMul = 1.3;
        }
        else {
          if (a && !a.armor) { a.stun = 1.0; a.state = 'hit'; a.t = 0; a.vx = -dir * 1100; a.vy = -240; a.ground = false; this.cancelSkill(a); }
          if (a) { a.expose = 1.2; const pd = Math.min(40, 14 + dmg * .4); this.hurt(a, t, pd, [1000, -240], 1.0, { unblockable: true, parryDmg: true }); this.text(a.x, a.top - 24, '패링 피해 ' + Math.round(pd), '#ffe27a', false); }
          t.cnt = 1.4; t.cntMul = 1.8;
        }
        this.rings.push({ x: px + t.face * 30, y: py, t: 0, c: '#7fe9ff' }); t.stam = Math.min(t.stamMax, t.stam + 30);
        return false;
      }
      play('guard', .8); t.stam -= dmg * 1.3; dmg *= .3; t.vx += dir * 140;
      this.rings.push({ x: px + t.face * 30, y: py, t: 0, c: '#9bd4ff', k: 'shield', dir: t.face }); this.spark(px + t.face * 36, py, -dir, false);
      if (t.stam <= 0) { t.stam = 0; t.state = 'hit'; t.t = 0; t.stun = 1.0; this.text(px, t.top - 10, '가드 브레이크!', '#ff9a3c', true); t.vx = dir * 260; }
      t.hp -= dmg; this.gain(t, a, dmg); this.afterHit(t, a, dmg);
      return true;
    }
    play(dmg > 35 ? 'hitH' : (a && a.cid === 'brawler' ? 'hitP' : 'hitL'), dmg > 35 ? 1 : .8); t.hp -= dmg; this.gain(t, a, dmg); t.flash = .12;
    if (a && a.mods.ls) a.hp = Math.min(a.maxhp, a.hp + dmg * a.mods.ls);
    this.text(px + rnd(-14, 14), t.top - 4, String(Math.round(dmg)), a && a.isPlayer ? '#fff7a8' : '#ffb0b0', dmg > 35);
    this.spark(px, py, dir, dmg > 35);
    if (!t.armor) {
      const km = 1 + (1 - clamp(t.hp / t.maxhp, 0, 1)) * .7; // 체력이 줄수록 더 멀리 날아감(최대 1.7배)
      t.state = 'hit'; t.t = 0; t.stun = stun; this.cancelSkill(t); t.vx = clamp(dir * kb[0] * km, -1100, 1100); t.vy = kb[1] < 0 ? kb[1] * Math.pow(km, .7) : kb[1]; if (kb[1] < -150) t.ground = false; t.bounced = 0;
    }
    { const hs = clamp(.045 + dmg * .0018, .05, .14); this.hitstop = Math.max(this.hitstop, hs); this.hsT = t; this.shake = Math.max(this.shake, dmg > 35 ? 8 : 3);
      if (dmg > 35 || (a && a.isPlayer && dmg > 24) || t.isPlayer && dmg > 24) { this.zoomT = .2; this.zx = px; this.zy = py; } }
    if (a) { a.dmgDealt += dmg; t.lastHitBy = a; }
    this.afterHit(t, a, dmg);
    return true;
  }
  bounceFx(x, y, dir) { this.fx.add({ k: 'blunt', x: x / 2, y: y / 2, flip: dir < 0 }); play('hitH', .7, 1.2); this.shake = Math.max(this.shake, 5); this.hitstop = Math.max(this.hitstop, .05); this.text(x, y - 30, '튕김!', '#ffd36b', false); }

  afterHit(t, a) {
    if (t.hp <= 0 && !t.dead) {
      play('ko', 1); t.hp = 0; t.dead = true; t.state = 'dead'; t.t = 0; t.deaths++; t.setAnim('death', false);
      t.vx = (a ? sgn(t.x - a.x) : 1) * 300; t.vy = -380; t.ground = false;
      const k = a || t.lastHitBy; if (k && k !== t) { k.kills++; this.addScore(k); }
      this.puff(t.x, t.y - 20, 12); this.shake = 12; this.hitstop = .12;
      if (this.cfg.rule === 'kill') t.respawn = 3;
      this.text(t.x, t.top - 30, 'KO', '#ff5a5a', true);
    }
  }
  addScore(k) { const key = this.cfg.type === 'ffa' ? k.team : k.team; this.scores[key] = (this.scores[key] || 0) + 1; }
  gain(t, a, dmg) { if (a && a !== t && !a.dead && !(a.sk && a.sk.id === 'ult')) a.gauge = Math.min(100, (a.gauge || 0) + dmg * .35); t.gauge = Math.min(100, (t.gauge || 0) + dmg * .25); }
  ultBox(f) { const u = ULT[f.cid] || ULT.knight; return u.both ? { l: f.x - u.r, r: f.x + u.r } : (f.face > 0 ? { l: f.x - 30, r: f.x + u.r } : { l: f.x - u.r, r: f.x + 30 }); }
  startUlt(f) {
    f.gauge = 0; f.state = 'skill'; f.t = 0; f.hitSet = new Set(); f.sk = { id: 'ult', fired: false, wu: .65, dur: 1.2 }; f.setAnim(f.cls.atk[f.cls.atk.length - 1].a, false); f.atkSerial++;
    this.text(f.x, f.top - 22, (ULT[f.cid] || ULT.knight).n + '!', '#ff5a4a', true); play('perfect', .9, .7);
  }
  doUlt(f, dt) {
    const sk = f.sk; f.vx *= Math.exp(-12 * dt); f.at = Math.min(f.at, .01); if (!sk.sfx) { sk.sfx = 1; }
    if (f.t < sk.wu) { f.tele = 2; f.teleLeft = sk.wu - f.t; f.setAnim(f.cls.atk[f.cls.atk.length - 1].a, false); f.at = 0; return; }
    if (!sk.fired) {
      sk.fired = true; play('hitH', 1); this.shake = Math.max(this.shake, 16); this.zoomT = .3; this.zx = f.x; this.zy = f.y - f.hh / 2;
      const u = ULT[f.cid] || ULT.knight, bx = this.ultBox(f), yy = (f.y - f.hh * .4) / 2;
      if (u.dash) { const nx = clamp(f.x + f.face * u.dash, WALL_L + 20, WALL_R - 20); f.x = nx; this.fx.add({ k: 'blink', x: f.x / 2, y: f.y / 2 }); }
      if (u.fx === 'slash') { for (let i = 0; i < 3; i++) this.fx.add({ k: 'slash2', x: (f.x + f.face * (90 + i * 120)) / 2, y: yy, flip: f.face < 0 }); }
      else if (u.fx === 'thrust') { for (let i = 0; i < 3; i++) this.fx.add({ k: 'thrust', x: (f.x + f.face * (80 + i * 150)) / 2, y: yy, flip: f.face < 0 }); }
      else if (u.both) { for (const dx of [-1, 1]) for (let i = 0; i < 2; i++) this.fx.add({ k: 'boss', x: (f.x + dx * (80 + i * (u.r - 100))) / 2, y: yy, flip: dx < 0 }); this.fx.add({ k: 'spin', x: f.x / 2, y: f.y / 2 - 6, flip: false }); }
      else { for (let i = 0; i < 3; i++) this.fx.add({ k: 'boss', x: (f.x + f.face * (120 + i * 120)) / 2, y: yy, flip: f.face < 0 }); }
      for (const o of this.enemiesOf(f)) if (!o.dead && o.x > bx.l && o.x < bx.r && Math.abs(o.y - f.y) < 170) { this.hurt(o, f, u.dmg, u.kb, .7, { unblockable: true }); }
    }
    if (f.t > sk.dur) { f.state = 'idle'; f.t = 0; f.sk = null; }
  }
  cancelSkill(f) { if (f.sk) { f.sk = null; f.armor = false; } }

  // --- 업데이트 ---
  update(dt) {
    this.phaseT += dt;
    if (this.zoomT > 0) this.zoomT -= dt;
    if (this.hitstop > 0) { this.hitstop -= dt; if (this.cfg.rule === 'kill' && this.phase === 'fight' && !this.over) { this.timeLeft -= dt; if (this.timeLeft <= 0) this.endMatchKill(); } this.fx.update(0); if (this.hitstop <= 0) this.hsT = null; return; }
    this.time += dt;
    if (this.phase === 'intro') { if (this.phaseT > 1.4) { this.phase = 'fight'; this.phaseT = 0; this.msg = '시작!'; this.msgT = .7; } }
    const active = this.phase === 'fight';
    for (const f of this.fighters) this.updateFighter(f, dt, active);
    this.separate(dt);
    this.updateProj(dt); this.updateZones(dt); if (active) { this.updateItems(dt); this.updateVents(dt); this.updateWind(dt); this.updatePad(dt); } if (this.player && this.spBtn !== undefined) { const on = !this.player.dead && this.player.gauge >= 100; if (on !== this.spOn) { this.spOn = on; this.spBtn.classList.toggle('hide', !on); } }
    this.fx.update(dt * 1000);
    for (const p of this.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.soft ? 0 : 900) * dt; }
    this.parts = this.parts.filter((p) => p.t < p.life);
    for (const t of this.texts) { t.t += dt; t.y -= 40 * dt; } this.texts = this.texts.filter((t) => t.t < .9);
    for (const r of this.rings) r.t += dt; this.rings = this.rings.filter((r) => r.t < .3);
    this.shake = Math.max(0, this.shake - 30 * dt);
    if (this.msgT > 0) this.msgT -= dt;
    if (active) this.checkRules(dt);
    else if (this.phase === 'roundEnd') { if (this.phaseT > 2.4) this.nextRound(); }
    ctrlP1.pressed = {};
  }
  separate(dt) {
    const fs = this.fighters;
    for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) {
      const a = fs[i], b = fs[j]; if (a.dead || b.dead) continue;
      if (Math.abs(a.y - b.y) > a.hh * .7) continue;
      const dx = b.x - a.x, min = (a.hw + b.hw) * .55; if (Math.abs(dx) < min) { const p = (min - Math.abs(dx)) * 6 * dt * (dx === 0 ? (Math.random() < .5 ? 1 : -1) : sgn(dx)); if (a.state !== 'atk') a.x = clamp(a.x - p, WALL_L, WALL_R); if (b.state !== 'atk') b.x = clamp(b.x + p, WALL_L, WALL_R); }
    }
  }
  checkRules(dt) {
    const c = this.cfg;
    if (c.rule === 'kill') {
      this.timeLeft -= dt;
      for (const f of this.fighters) if (f.dead) { f.respawn -= dt; if (f.respawn <= 0) this.respawnFighter(f); }
      if (this.timeLeft <= 0) this.endMatchKill();
      return;
    }
    const teams = new Set(this.fighters.filter((f) => !f.dead).map((f) => f.team));
    if (teams.size <= 1) {
      const w = [...teams][0];
      this.phase = 'roundEnd'; this.phaseT = 0; this.roundWinner = w;
      if (c.type === 'duel') {
        this.wins[w] = (this.wins[w] || 0) + 1;
        this.msg = w === 0 ? '라운드 승리!' : (w === undefined ? '무승부' : '라운드 패배');
        if (w === undefined) this.msg = '무승부';
        if ((this.wins[0] || 0) >= 2 || (this.wins[1] || 0) >= 2) { this.finish((this.wins[0] || 0) >= 2); }
      } else { this.finish(this.player && w === this.player.team); }
    }
  }
  get spectating() { return !!(this.player && this.player.dead && this.player.state === 'dead' && !this.over && this.cfg.rule !== 'kill' && this.phase === 'fight'); }
  endMatchKill() {
    let best = -1, bt = null, tie = false;
    for (const k of Object.keys(this.scores)) { if (this.scores[k] > best) { best = this.scores[k]; bt = +k; tie = false; } else if (this.scores[k] === best) tie = true; }
    this.finish(!tie && bt === this.player.team, tie);
  }
  nextRound() {
    if (this.over) return;
    this.round++; this.fighters.forEach((f) => this.respawnFighter(f, true)); this.proj = []; this.zones = []; this.startRoundBanner();
  }
  respawnFighter(f, full) {
    f.dead = false; f.hp = f.maxhp; f.sta = 100; f.tired = 0; f.state = 'idle'; f.stam = f.stamMax; f.stun = 0; f.inv = 1.4; f.vx = f.vy = 0; f.sk = null; f.armor = false;
    f.x = full ? f.spawnX : rnd(200, W - 200); f.y = full ? GROUND : 120; f.ground = false; f.skillCd = 0; f.skill2Cd = 0; f.cnt = 0; f.expose = 0; f.lock = 0; f.guardLock = 0; f.useCnt = 1; f.tele = 0;
    this.puff(f.x, f.y, 8, '#fff');
  }
  finish(win, tie) {
    this.over = true; this.win = !!win; this.tie = !!tie; this.phase = 'over'; this.phaseT = 0;
    setTimeout(() => this.onEnd && this.onEnd(this), 1800);
  }

  // --- 전투원 ---
  updateFighter(f, dt, active) {
    f.t += dt; f.at += dt; if (f.flash > 0) f.flash -= dt; if (f.ground) f.airDodged = false; if (f.adT > 0) f.adT -= dt; if (f.buffT > 0) f.buffT -= dt; if (f.muddy > 0) f.muddy -= dt; if (f.defT > 0) f.defT -= dt; if (f.spdT > 0) f.spdT -= dt; if (f.inv > 0) f.inv -= dt; if (f.skillCd > 0) f.skillCd -= dt; if (f.dashCd > 0) f.dashCd -= dt; if (f.staDelay > 0) f.staDelay -= dt; if (f.tired > 0) f.tired -= dt; if (!f.dead && f.state !== 'atk' && f.staDelay <= 0 && f.sta < 100) f.sta = Math.min(100, f.sta + (f.tired > 0 ? 15 : 28) * dt);
    if (f.auxMsgT > 0) f.auxMsgT -= dt; if (f.skill2Cd > 0) f.skill2Cd -= dt; if (f.cnt > 0) { f.cnt -= dt; if (f.cnt <= 0) f.cntMul = 1; } if (f.expose > 0) f.expose -= dt; if (f.lock > 0) f.lock -= dt; if (f.guardLock > 0) f.guardLock -= dt;
    f.tele = 0; if (f.useCnt > 1 && f.state !== 'atk' && f.state !== 'skill') f.useCnt = 1;
    if (f.dropT > 0) f.dropT -= dt;
    if (!f.dead && f.state !== 'guard' && f.stam < f.stamMax) f.stam = Math.min(f.stamMax, f.stam + 14 * dt);
    const I = this.input(f, dt, active);
    const sp = f.cls.speed * f.mods.speed * (f.spdT > 0 ? 1.25 : 1) * (f.muddy > 0 ? .6 : 1);
    if (f.dead) { /* 물리만 */ }
    else if (f.state === 'hit') {
      f.setAnim('hit'); if (f.t >= f.stun) { f.state = 'idle'; f.t = 0; }
    } else if (f.state === 'atk') {
      this.doAttack(f, dt, I);
    } else if (f.state === 'skill') {
      this.doSkill(f, dt, I);
    } else if (f.state === 'guard') {
      this.faceNear(f); f.setAnim('idle'); f.guardT += dt; f.vx *= Math.exp(-10 * dt); f.stam -= 6 * dt;
      if (f.grabT > 0) {
        f.tele = 1; f.teleLeft = f.grabT; f.grabT -= dt;
        if (f.grabT <= 0) {
          const tg = this.enemiesOf(f).find((o) => !o.dead && o.inv <= 0 && o.ground && sgn(o.x - f.x) === f.face && Math.abs(o.x - f.x) < f.hw / 2 + 85 && Math.abs(o.y - f.y) < 60 && !(o.state === 'skill' && o.armor));
          if (tg) {
            const td = I.dir || f.face; tg.x = f.x + f.face * (f.hw / 2 + 30); play('hitH', 1);
            this.text(tg.x, tg.top - 10, '가드캔슬!', '#ff9a3c', true); this.hitstop = Math.max(this.hitstop, .08); this.rings.push({ x: tg.x, y: tg.y - tg.hh * .5, t: 0, c: '#ff9a3c', big: 1, k: 'break' }); this.puff(tg.x, tg.y - tg.hh * .5, 10, '#ff9a3c');
            this.hurt(tg, f, 16, [520 * (td === f.face ? 1 : 1), -330], .55, { unblockable: true }); if (td !== f.face) tg.vx = td * 620;
            if (tg.state === 'guard') { tg.state = 'hit'; tg.t = 0; }
            f.state = 'idle'; f.t = 0; f.guardT = 0; f.guardLock = .15;
          } else { this.text(f.x, f.top - 10, '가드캔슬 빗나감', '#aab', false); f.state = 'idle'; f.t = 0; f.guardT = 0; f.guardLock = .5; }
        }
      } else if ((I.grab || ((I.atk || f.bufAtk > 0) && f.guardT > .08)) && f.ground) this.startGrab(f);
      if ((!I.guard && !(f.grabT > 0)) || f.stam <= 0) { f.grabT = 0; if (f.guardT < .5 && !f.gBlk) f.guardLock = .25; f.state = 'idle'; f.t = 0; f.guardT = 0; }
    } else {
      // idle / run / air
      if (f.lock > 0) {
        const dir = I.dir; if (dir) f.face = dir; const tv = dir * sp * .6; f.vx += clamp(tv - f.vx, -3200 * dt, 3200 * dt); f.setAnim(Math.abs(f.vx) > 30 ? 'run' : 'idle');
      }
      else if (I.grab && f.ground && f.guardLock <= 0) this.startGrab(f);
      else if (I.guard && f.ground && f.stam > 8 && f.guardLock <= 0) { this.faceNear(f); f.state = 'guard'; f.t = 0; f.guardT = 0; f.gBlk = false; }
      else if ((I.special || (f.ai && this.ultAI(f))) && f.gauge >= 100) { this.faceNear(f); this.startUlt(f); }
      else if (I.skill2 && f.cls.skill2 && f.skill2Cd <= 0) { this.faceNear(f); this.startSkill2(f); }
      else if (I.skill && f.skillCd <= 0) { this.faceNear(f); this.startSkill(f, I); }
      else if (f.held && (I.atk || (f.ai && this.itemAIWants(f)))) { this.faceNear(f); this.useItem(f); }
      else if (I.atk) { this.faceNear(f); this.startAttack(f, 0); }
      else {
        const dir = I.dir;
        if (dir) f.face = dir; else this.faceNear(f);
        const tv = dir * sp; const ac = f.ground ? (ICE ? 1500 : 3200) : 1500;
        if (f.vx < tv) f.vx = Math.min(tv, f.vx + ac * dt); else if (f.vx > tv) f.vx = Math.max(tv, f.vx - ac * dt);
        if (I.jump && !f.ground && f.air2 && !I.down) { f.air2 = false; f.vy = -f.cls.jump * .85; this.puff(f.x, f.y - 10, 5, '#cfe'); if (f.isPlayer) play('move', .4, 1.2); }
        if (I.down && f.ground && f.y < GROUND - 6) { f.dropT = .25; f.ground = false; f.y += 4; f.vy = Math.max(80, f.vy); }
        if (I.jump && f.ground && !I.down) {
          if (I.down) { f.dropT = .25; f.ground = false; f.y += 4; } else { f.vy = -f.cls.jump; f.ground = false; this.puff(f.x, f.y, 4); if (f.isPlayer) play('move', .35); }
        }
        if (!f.ground) f.setAnim(f.vy < 0 ? 'jump' : 'fall'); else f.setAnim(Math.abs(f.vx) > 30 ? 'run' : 'idle');
      }
    }
    // 물리
    if (f.state !== 'guard' || f.dead) {
      if (f.state !== 'idle' || f.dead) { f.vx *= Math.exp(-(f.ground ? (ICE ? 3.4 : 7) : 1.2) * dt); }
    }
    f.vy += GRAV * dt;
    if (f.state === 'skill' && f.sk && f.sk.noGrav) f.vy = 0;
    const py = f.y; f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.state === 'hit' && !f.dead) { // 날아가는 중 벽·발판 아래에 부딪히면 튕김(추가 피해 없음)
      const bw = (f.x < WALL_L && f.vx < -350) || (f.x > WALL_R && f.vx > 350);
      if (bw) { f.x = clamp(f.x, WALL_L, WALL_R); f.vx = -f.vx * .55; f.vy = Math.min(f.vy, 0) - 90; f.stun += .1; this.bounceFx(f.x, f.y - f.hh * .5, f.vx > 0 ? 1 : -1); }
      else if (f.vy < -250) for (const p of PLATFORMS) if (f.x > p.x && f.x < p.x + p.w && py > p.y + 22 && f.y <= p.y + 22) { f.y = p.y + 24; f.vy = -f.vy * .35; f.stun += .08; this.bounceFx(f.x, f.y - f.hh, 0); break; }
    }
    f.x = clamp(f.x, WALL_L, WALL_R);
    let landed = false;
    if (f.y >= GROUND) { f.y = GROUND; landed = true; }
    else if (f.vy >= 0 && f.dropT <= 0) for (const p of PLATFORMS) if (f.x > p.x && f.x < p.x + p.w && py <= p.y + 6 && f.y >= p.y) { f.y = p.y; landed = true; }
    if (landed) { if (!f.ground && f.vy > 500) this.puff(f.x, f.y, 4); f.ground = true; f.vy = 0; f.air2 = true; } else f.ground = false;
    if (f.dead && f.ground) f.vx *= .9;
    // 애니메이션
    f.after = f.after.filter((a) => (a.t += dt) < .22);
  }
  input(f, dt, active) {
    const I = { dir: 0, jump: 0, down: 0, atk: 0, skill: 0, skill2: 0, guard: 0, dash: 0 };
    if (!active || f.dead) return I;
    if (f.ai) { this.runAI(f, dt, I); return I; }
    const c = f.ctrl;
    I.dir = (c.right ? 1 : 0) - (c.left ? 1 : 0); I.down = c.down || c.pressed.down; I.guard = c.guard;
    I.grab = c.pressed.grab; I.jump = c.pressed.jump; I.atk = c.pressed.atk; I.skill = c.pressed.skill; I.skill2 = c.pressed.skill2; I.dash = 0; I.special = c.pressed.special;
    if (c.pressed.atk) f.bufAtk = .18; if (f.bufAtk > 0) { f.bufAtk -= dt; if (f.state === 'atk') { I.atk = true; } }
    return I;
  }
  startGrab(f) {
    if (f.tired > 0 || f.sta < 13) { if (!(f.tired > 0)) { f.tired = .9; this.text(f.x, f.top - 12, '지침!', '#ffb04a', true); } return; }
    this.faceNear(f); f.sta -= 13; f.staDelay = .5; f.bufAtk = 0; f.state = 'guard'; f.t = 0; f.guardT = .4; f.grabT = .22;
  }
  startAttack(f, idx) {
    const cls = f.cls, a = cls.atk[idx % cls.atk.length];
    const cost = (a.heavy !== undefined ? a.heavy : a.dmg >= 36) ? 20 : 13;
    if (f.tired > 0 || f.sta < cost) {
      if (!(f.tired > 0)) { f.tired = .9; this.text(f.x, f.top - 12, '지침!', '#ffb04a', true); this.puff(f.x, f.top + 20, 6, '#cfd8e6'); play('guard', .5, .7); }
      f.state = 'idle'; f.t = 0; f.queued = false; f.bufAtk = 0; return;
    }
    f.sta -= cost; f.staDelay = .5;
    if (f.cnt > 0 && f.useCnt <= 1) { f.useCnt = f.cntMul; f.cnt = 0; f.cntMul = 1; }
    f.state = 'atk'; f.atkIdx = idx; f.t = 0; f.queued = false; f.hitSet = new Set(); f.setAnim(a.a, false); f.at = 0; f.fired = false; f.atkSerial++; f.lunged = false;
    f.heavy = a.heavy !== undefined ? a.heavy : a.dmg >= 36;
    f.wu = f.useCnt > 1 ? 0 : (a.wind !== undefined ? a.wind : (f.heavy ? .16 : .05));
    if (f.wu === 0 && a.lunge && f.ground) { f.lunged = true; f.vx = f.face * a.lunge * 1.6; }
    f.bufAtk = 0; play('swing', .5, 1 + f.atkIdx * .05);
  }
  doAttack(f, dt, I) {
    const a = f.cls.atk[f.atkIdx], n = f.frameCount(a.a), dur = n * a.rate;
    const te = Math.max(0, f.t - f.wu);
    f.setAnim(a.a, false); f.at = te;
    if (!f.lunged && f.t >= f.wu) { f.lunged = true; if (a.lunge && f.ground) f.vx = f.face * a.lunge * 1.6; }
    const fi = Math.floor(te / a.rate);
    const preEnd = f.wu + a.f[0] * a.rate; if (f.t < preEnd) { f.tele = f.heavy ? 2 : 1; f.teleLeft = preEnd - f.t; }
    if (I.atk && te > dur * .3) f.queued = true;
    if (a.bolt) {
      if (fi >= a.f[0] && !f.fired) { f.fired = true; this.fireProj(f, { kind: a.pk || 'bolt', speed: a.ps || 640, dmg: a.dmg, kb: a.kb, stun: a.stun, life: a.pk ? 1.1 : .8, r: a.pk ? 17 : 14, x: f.x + f.face * 80, y: f.y - f.hh * .55 }); }
    } else if (fi >= a.f[0] && fi <= a.f[1]) {
      const bx = f.face > 0 ? { l: f.x + f.hw * .1, r: f.x + f.hw / 2 + a.reach * RK } : { l: f.x - f.hw / 2 - a.reach * RK, r: f.x - f.hw * .1 };
      for (const o of this.enemiesOf(f)) {
        if (f.hitSet.has(o.id)) continue; const b = o.box();
        if (bx.r > b.l && bx.l < b.r && f.y > b.t - 10 && f.y - f.hh * 1.15 < b.b) { f.hitSet.add(o.id); this.hurt(o, f, a.dmg, a.kb, a.stun); }
      }
    }
    if (te >= dur) {
      if (f.queued && f.atkIdx + 1 < f.cls.atk.length) this.startAttack(f, f.atkIdx + 1);
      else { f.state = 'idle'; f.t = 0; f.atkRest = .08; if (f.cls.atk.length > 1 && f.atkIdx + 1 >= f.cls.atk.length) f.lock = Math.max(f.lock, .22); }
    }
  }
  // --- 스킬 ---
  startSkill(f, I) {
    const id = f.cid; play('swing', .7, .8); if (f.cnt > 0 && f.useCnt <= 1) { f.useCnt = f.cntMul; f.cnt = 0; f.cntMul = 1; } f.atkSerial++;
    f.state = 'skill'; f.t = 0; f.hitSet = new Set(); f.skillCd = f.cls.skill.cd * (1 - (f.mods.cdr || 0)); f.sk = { id, fired: false, wu: f.useCnt > 1 ? 0 : (id === 'brawler' ? .32 : id === 'assassin' ? .30 : .2) };
    if (id === 'knight') { f.sk.dur = .75; f.setAnim('atk2', false); f.armor = true; }
    if (id === 'swordsman') { f.sk.dur = .5; f.setAnim('atk3', false); }
    if (id === 'spearman') { f.sk.dur = .5; f.setAnim('atk3', false); }
    if (id === 'brawler') { f.sk.dur = .65; f.setAnim('atk2', false); f.sk.noGrav = false; }
    if (id === 'mage') { f.sk.dur = .65; f.setAnim('atk2', false); }
    if (id === 'assassin') { f.sk.dur = .55; f.setAnim('atk2', false); }
    if (id === 'king') { f.sk.dur = .8; f.sk.wu = f.useCnt > 1 ? 0 : .35; f.setAnim('atk1', false); }
    if (id === 'warlock') { f.sk.dur = .8; f.sk.wu = f.useCnt > 1 ? 0 : .3; f.setAnim('atk1', false); }
    if (id === 'champion') { f.sk.dur = .8; f.sk.wu = f.useCnt > 1 ? 0 : .3; f.setAnim('atk1', false); }
    if (id === 'warrior') { f.sk.dur = .6; f.sk.wu = f.useCnt > 1 ? 0 : .35; f.setAnim('atk2', false); }
    f.at = 0;
  }
  doSkill(f, dt) {
    const sk = f.sk; if (!sk) { f.state = 'idle'; return; }
    const id = sk.id; if (id === 'ult') return this.doUlt(f, dt); if (id === 'iai') return this.doIai(f, dt); if (id.endsWith('2')) return this.doSkill2(f, dt);
    const t = Math.max(0, f.t - sk.wu); f.at = t;
    if (f.t < sk.wu + .1) { f.tele = 2; f.teleLeft = sk.wu + .1 - f.t; }
    if (f.t >= sk.wu && !sk.go) {
      sk.go = true;
      { const KC = { knight: '#9fc6ff', brawler: '#ffb04a', assassin: '#b08cff', champion: '#ffd34a', warlock: '#b25cff' }[id]; if (KC) { this.rings.push({ x: f.x + f.face * 40, y: f.y - f.hh * .5, t: 0, c: KC, big: id === 'warlock' ? 1 : 0 }); this.puff(f.x + f.face * 50, f.y - f.hh * .5, id === 'warlock' ? 14 : 8, KC); if (id === 'warlock') { this.fx.add({ k: 'heal', x: (f.x + f.face * 50) / 2, y: (f.y - f.hh * .5) / 2 }); play('swing', .8, .6); } } }
      if (id === 'brawler') { f.vy = -820; f.ground = false; f.vx = f.face * 120; }
      if (id === 'assassin') {
        const tg = this.nearestEnemy(f);
        if (tg && Math.abs(tg.x - f.x) < 650) { const side = tg.face * -1; this.fx.add({ k: 'death', x: f.x / 2, y: f.y / 2 }); f.x = clamp(tg.x + side * 80, WALL_L, WALL_R); f.y = tg.y; f.ground = tg.ground; f.vy = 0; f.face = -side; f.inv = .3; this.puff(f.x, f.y - 30, 8, '#7a5cff'); sk.tp = true; }
        else sk.tp = false;
      }
    }
    const melee = (box, dmg, kb, stun, once = true) => {
      for (const o of this.enemiesOf(f)) {
        if (once && f.hitSet.has(o.id)) continue; const b = o.box();
        if (box.r > b.l && box.l < b.r && box.b > b.t && box.t < b.b) { f.hitSet.add(o.id); this.hurt(o, f, dmg, kb, stun); }
      }
    };
    const front = (reach, up = 1.15) => { reach *= RK; return f.face > 0 ? { l: f.x, r: f.x + f.hw / 2 + reach, t: f.y - f.hh * up, b: f.y } : { l: f.x - f.hw / 2 - reach, r: f.x, t: f.y - f.hh * up, b: f.y }; };
    if (id === 'knight') {
      if (t > .15 && t < .55) { f.vx = f.face * 640; melee(front(80), 40, [560, -260], .5); }
      if (t > .55) f.vx *= .85;
    } else if (id === 'swordsman') {
      if (t > .18 && !sk.fired) { sk.fired = true; this.fireProj(f, { kind: 'wave', speed: 760, dmg: 34, kb: [420, -180], stun: .4, life: .8, r: 52, pierce: true, x: f.x + f.face * 70, y: f.y - f.hh * .5 }); }
    } else if (id === 'spearman') {
      if (t > .2 && !sk.fired) { sk.fired = true; this.fireProj(f, { kind: 'spear', speed: 980, dmg: 32, kb: [420, -160], stun: .4, life: .9, r: 18, pierce: true, x: f.x + f.face * 70, y: f.y - f.hh * .55 }); }
    } else if (id === 'brawler') {
      if (t > .05 && t < .4) melee({ l: f.x - f.hw / 2 - 20, r: f.x + f.hw / 2 + 20, t: f.y - f.hh * 2.2, b: f.y }, 38, [140, -760], .6);
    } else if (id === 'mage') {
      if (t > .25 && !sk.fired) { sk.fired = true; this.fireProj(f, { kind: 'fire', speed: 460, dmg: 38, kb: [460, -300], stun: .5, life: 1.2, r: 26, boom: 120, x: f.x + f.face * 60, y: f.y - f.hh * .6 }); }
    } else if (id === 'assassin') {
      if (t > .06 && t < .3) melee({ l: f.x - 70, r: f.x + 70, t: f.y - f.hh * 1.2, b: f.y }, 36, [460, -220], .5);
    } else if (id === 'king') {
      f.vx *= Math.exp(-10 * dt);
      if (!sk.fired) { sk.fired = true; f.buffT = 4; this.fx.add({ k: 'heal', x: f.x / 2, y: f.y / 2 }); this.text(f.x, f.top - 6, '호령! 공격 강화', '#ffe27a', true); play('perfect', .7, .8); }
    } else if (id === 'warlock') {
      if (!sk.fired) { sk.fired = true; this.fireProj(f, { kind: 'dark', speed: 380, dmg: 40, kb: [460, -300], stun: .5, life: 1.6, r: 30, boom: 110, x: f.x + f.face * 60, y: f.y - f.hh * .6 }); }
    } else if (id === 'champion') {
      if (t < .4) { f.vx = f.face * 620; const k = Math.floor(t / .13); if (sk.tick !== k && k <= 2) { sk.tick = k; f.hitSet = new Set(); } melee(front(60), k === 2 ? 26 : 13, k === 2 ? [480, -200] : [160, -60], k === 2 ? .4 : .18); } else f.vx *= .85;
    } else if (id === 'warrior') {
      if (!sk.fired) { sk.fired = true; this.fx.add({ k: 'spin', x: f.x / 2, y: f.y / 2 - 6, flip: f.face < 0 }); play('swing', .9, .9); this.shake = Math.max(this.shake, 4); }
      if (t > .02 && t < .3) melee({ l: f.x - 125, r: f.x + 125, t: f.y - f.hh * 1.2, b: f.y }, 36, [420, -220], .4);
    }
    if (t >= sk.dur) { f.state = 'idle'; f.t = 0; f.sk = null; f.armor = false; }
  }
  startSkill2(f) {
    f.auxMsgT = 2.2; this.text(f.x, f.top - 12, f.cls.skill2.name + '!', '#bff3ff', true); this.fx.add({ k: 'shield', x: f.x / 2, y: (f.y - f.hh * .5) / 2 });
    f.skill2Cd = f.cls.skill2.cd * (1 - (f.mods.cdr || 0)); f.atkSerial++;
    const id = f.cid === 'swordsman' ? 'iai' : f.cid + '2', wu = { knight2: 0, spearman2: .38, brawler2: .36, mage2: .3, assassin2: 0, king2: .4, warlock2: 0, champion2: .35, warrior2: .35 }[id] || 0;
    if (f.cnt > 0 && f.useCnt <= 1 && id !== 'iai' && id !== 'knight2' && id !== 'assassin2') { f.useCnt = f.cntMul; f.cnt = 0; f.cntMul = 1; }
    f.state = 'skill'; f.t = 0; f.hitSet = new Set(); f.sk = { id, dur: id === 'iai' ? .95 : id === 'knight2' ? .95 : id === 'assassin2' ? .5 : .7, wu: f.useCnt > 1 ? 0 : wu, trig: false, trigAt: 0, fired: false }; f.setAnim(['assassin2', 'king2', 'warlock2', 'champion2', 'warrior2'].includes(id) ? 'atk2' : 'atk3', false); f.at = 0; play('swing', .5, .6);
    if (id === 'assassin2') { f.vx = -f.face * 760; f.inv = Math.max(f.inv, .28); this.puff(f.x, f.y - 20, 14, '#8a7aa8'); this.text(f.x, f.top - 6, '연막', '#c9bfe8', false); }
    if (id === 'knight2') f.armor = true;
    if (id === 'warlock2') {
      const tg = this.nearestEnemy(f); this.fx.add({ k: 'blink', x: f.x / 2, y: f.y / 2 });
      const away = tg ? sgn(f.x - tg.x) || 1 : -f.face; let nx = clamp(f.x + away * 320, WALL_L + 20, WALL_R - 20); if (tg && Math.abs(nx - tg.x) < 160) nx = clamp(f.x - away * 320, WALL_L + 20, WALL_R - 20);
      f.x = nx; f.inv = Math.max(f.inv, .3); f.vx = 0; if (tg) f.face = sgn(tg.x - f.x) || f.face; this.fx.add({ k: 'blink', x: f.x / 2, y: f.y / 2 }); this.text(f.x, f.top - 6, '순간이동', '#cfa8ff', false); f.sk.dur = .35;
    }
  }
  doSkill2(f, dt) {
    const sk = f.sk, id = sk.id, t = Math.max(0, f.t - (sk.wu || 0)); f.at = 0;
    const box = (reach) => (f.face > 0 ? { l: f.x, r: f.x + f.hw / 2 + reach, t: f.y - f.hh * 1.15, b: f.y } : { l: f.x - f.hw / 2 - reach, r: f.x, t: f.y - f.hh * 1.15, b: f.y });
    const hitBox = (bx, dmg, kb, stun, o, fxk) => { for (const e of this.enemiesOf(f)) { if (f.hitSet.has(e.id)) continue; const b = e.box(); if (bx.r > b.l && bx.l < b.r && bx.b > b.t && bx.t < b.b) { f.hitSet.add(e.id); if (this.hurt(e, f, dmg, kb, stun, o || {}) && fxk) this.fx.add({ k: fxk, x: e.x / 2, y: e.y / 2, flip: f.face < 0, opt: { height: 14 } }); } } };
    if (f.t < (sk.wu || 0) + .1 && sk.wu > 0) { f.tele = 2; f.teleLeft = sk.wu + .1 - f.t; }
    if (id === 'knight2') {
      f.vx *= Math.exp(-12 * dt); f.at = 0;
      if (f.t > .22 && f.t < .6) { f.tele = 2; f.teleLeft = .6 - f.t; }
      if (f.t >= .6 && !sk.fired) { sk.fired = true; f.armor = false; hitBox(box(95), 22, [560, -140], .6, null, 'shield'); play('hitH', .8); this.shake = Math.max(this.shake, 5); }
      if (f.t >= .75) f.armor = false;
    } else if (id === 'spearman2') {
      f.at = t * .6;
      if (f.t >= sk.wu && !sk.fired) { sk.fired = true; play('swing', .8, 1.3); f.vx = f.face * 120; this.fx.add({ k: 'thrust', x: (f.x + f.face * 30) / 2, y: f.y / 2, flip: f.face < 0, opt: { height: 14 } }); hitBox(box(340), 30, [420, -90], .45); this.rings.push({ x: f.x + f.face * 170, y: f.y - f.hh * .5, t: 0, c: '#ffe27a' }); }
    } else if (id === 'brawler2') {
      f.at = t * .5;
      if (f.t >= sk.wu && f.t < sk.wu + .2) { f.vx = f.face * 560; hitBox(box(40), 28, [140, -60], .9, { unblockable: true }, 'blunt'); }
    } else if (id === 'mage2') {
      f.vx *= Math.exp(-10 * dt);
      if (f.t >= sk.wu && !sk.fired) { sk.fired = true; this.zones.push({ x: clamp(f.x + f.face * 230, 100, W - 100), y: f.y, w: 170, t: 0, arm: .45, life: 3.2, tick: 0, owner: f, team: f.team }); play('swing', .6, .7); }
    } else if (id === 'king2') {
      f.vx *= Math.exp(-12 * dt);
      if (f.t >= sk.wu && !sk.fired) { sk.fired = true; hitBox(box(130), 46, [520, -300], .5, null, 'blunt'); play('hitH', 1); this.shake = Math.max(this.shake, 9); this.fx.add({ k: 'boss', x: (f.x + f.face * 90) / 2, y: f.y / 2 - 4, flip: false }); }
    } else if (id === 'warlock2') {
      f.vx = 0;
    } else if (id === 'champion2') {
      f.vx *= Math.exp(-12 * dt);
      if (f.t >= sk.wu && !sk.fired) { sk.fired = true; f.spdT = 3; this.text(f.x, f.top - 6, '기합!', '#ffb27a', true); play('perfect', .7, 1.2); this.shake = Math.max(this.shake, 5); this.fx.add({ k: 'spin', x: f.x / 2, y: f.y / 2 - 6, flip: false });
        for (const o of this.enemiesOf(f)) if (Math.abs(o.x - f.x) < 170 && Math.abs(o.y - f.y) < 90) this.hurt(o, f, 8, [520, -140], .3); }
    } else if (id === 'warrior2') {
      if (f.t >= sk.wu && !sk.fired) { sk.fired = true; f.vy = -760; f.vx = f.face * 480; f.ground = false; sk.air = true; }
      if (sk.fired && f.t > sk.wu + .18 && f.ground && !sk.land) { sk.land = true; f.vx = 0; hitBox({ l: f.x - 120, r: f.x + 120, t: f.y - f.hh * 1.1, b: f.y }, 40, [480, -260], .45, null, 'blunt'); play('hitH', 1); this.shake = Math.max(this.shake, 9); this.puff(f.x, f.y, 10); sk.dur = f.t - sk.wu + .25; }
      else if (sk.fired && !sk.land) sk.dur = 1.6;
    } else if (id === 'assassin2') {
      f.vx *= Math.exp(-5 * dt);
      if (f.t >= .28 && !sk.fired) { sk.fired = true; f.cnt = .9; f.cntMul = 1.3; this.text(f.x, f.top - 6, '반격 준비', '#e8d9ff', true); }
    }
    if (f.t - (sk.wu || 0) >= sk.dur) { f.state = 'idle'; f.t = 0; f.sk = null; f.armor = false; }
  }
  updateZones(dt) {
    for (const z of this.zones) {
      z.t += dt; if (z.t < z.arm) continue; z.tick -= dt;
      if (z.tick <= 0) { z.tick = .5; for (const o of this.fighters) { if (o.dead || o.team === z.team || o.inv > 0) continue; const b = o.box(); if (b.r > z.x - z.w / 2 && b.l < z.x + z.w / 2 && b.b >= z.y - 6 && b.b <= z.y + 10 || (b.r > z.x - z.w / 2 && b.l < z.x + z.w / 2 && Math.abs(o.y - z.y) < 20)) { const d = 9 * (z.owner.mods.dmg || 1); o.hp -= d; o.flash = .08; this.text(o.x, o.top - 4, String(Math.round(d)), '#ffb070', false); this.afterHit(o, z.owner, d); } } }
    }
    this.zones = this.zones.filter((z) => z.t < z.arm + z.life);
  }
  doIai(f, dt) {
    const sk = f.sk, t = f.t; f.vx *= Math.exp(-12 * dt);
    if (!sk.trig) {
      f.at = 0;
      if (t >= .55) { f.state = 'idle'; f.t = 0; f.sk = null; f.lock = Math.max(f.lock, .3); this.text(f.x, f.top - 6, '헛발도', '#aab', false); }
      return;
    }
    const k = t - sk.trigAt;
    if (k < .08) { f.at = 0; return; }
    f.at = k - .08;
    if (!sk.fired) {
      sk.fired = true; play('hitH', 1); this.shake = Math.max(this.shake, 8); this.hitstop = Math.max(this.hitstop, .05);
      this.fx.add({ k: 'slash2', x: (f.x + f.face * 60) / 2, y: f.y / 2, flip: f.face < 0, opt: { height: 14 } });
      const L = f.face > 0 ? f.x : f.x - 230, R = f.face > 0 ? f.x + 230 : f.x;
      for (const o of this.enemiesOf(f)) { const b = o.box(); if (R > b.l && L < b.r && f.y > b.t - 10 && f.y - f.hh * 1.3 < b.b) { f.useCnt = 1.0; this.hurt(o, f, 52, [560, -220], .65); } }
    }
    if (k >= .42) { f.state = 'idle'; f.t = 0; f.sk = null; }
  }
  fireProj(f, p) {
    let vy = 0; // 플레이어와 AI 모두 고지/저지 목표 쪽으로 투사체가 보정 조준된다(AI 전용 이점 방지)
    { // 같은 높이에 맞힐 적이 이미 정면에 있으면 보정하지 않는다(의도한 상대를 가로채지 않도록). 없을 때만 앞쪽 가장 가까운 적을 조준.
      const ahead = this.enemiesOf(f).filter((o) => sgn(o.x - f.x) === f.face && Math.abs(o.x - f.x) < 760);
      const online = ahead.some((o) => p.y + p.r > o.y - o.hh && p.y - p.r < o.y);
      if (ahead.length && !online) { const t = ahead.reduce((a, b) => (Math.abs(a.x - f.x) < Math.abs(b.x - f.x) ? a : b)); const ty = t.y - t.hh * .5, dx = Math.max(60, Math.abs(t.x - p.x)); if (Math.abs(ty - p.y) > 90) vy = clamp((ty - p.y) / (dx / p.speed), -520, 520); }
    }
    this.proj.push({ ...p, owner: f, team: f.team, vx: f.face * p.speed, vy, t: 0, face: f.face, hit: new Set(), mods: f.mods }); }
  updatePad(dt) {
    if (this.cfg.map === 'canopy') for (const f of this.fighters) if (!f.dead && f.ground && f.y >= GROUND - 4) for (const z of MUD) if (f.x > z[0] && f.x < z[1]) f.muddy = .15;
    if (this.cfg.map === 'forest') for (const f of this.fighters) if (!f.dead && f.ground && f.y >= GROUND - 4 && f.x > GLADE[0] && f.x < GLADE[1] && f.hp < f.maxhp) { f.hp = Math.min(f.maxhp, f.hp + 30 * dt); f.glade = .2; }
    if (this.cfg.map !== 'grotto' && this.cfg.map !== 'hollow') return;
    for (const f of this.fighters) {
      if (f.dead) continue; f.padCd = (f.padCd || 0) - dt;
      if (f.ground && f.padCd <= 0 && f.y >= GROUND - 4 && Math.abs(f.x - W / 2) < 46 && f.state !== 'skill') { f.vy = -1250; f.ground = false; f.padCd = .8; this.padT = .25; play('move', .6, 1.6); this.puff(f.x, f.y, 6, '#bff'); }
    }
    if (this.padT > 0) this.padT -= dt;
  }
  updateWind(dt) {
    if (this.cfg.map !== 'mesa') return;
    this.windT -= dt;
    if (!this.wind && this.windT <= 0) { this.wind = { dir: Math.random() < .5 ? -1 : 1, t: 0 }; this.text(W / 2, 140, this.wind.dir > 0 ? '모래바람 →' : '← 모래바람', '#ffd9a0', true); }
    if (this.wind) {
      const w = this.wind; w.t += dt;
      if (w.t > 1.2 && w.t < 4.2) for (const f of this.fighters) if (!f.dead && !(f.state === 'skill' && f.sk && f.sk.id === 'ult')) f.x = clamp(f.x + w.dir * 110 * dt, WALL_L + 10, WALL_R - 10);
      if (w.t > 4.4) { this.wind = null; this.windT = rnd(10, 15); }
    }
  }
  updateVents(dt) {
    if (this.cfg.map === 'canopy' && !this.iceMsg) { this.iceMsg = 1; this.text(W / 2, 140, '진흙탕: 느려짐', '#d9b27a', true); }
    if (this.cfg.map === 'tundra' && !this.iceMsg) { this.iceMsg = 1; this.text(W / 2, 140, '빙판! 미끄러움', '#9fe3ff', true); }
    if (this.cfg.map !== 'kiln' && this.cfg.map !== 'sodium') return;
    this.ventT -= dt;
    if (this.ventT <= 0) { this.ventT = rnd(9, 13); this.vents.push({ x: rnd(220, W - 220), t: 0, hit: false }); this.text(W / 2, 140, this.cfg.map === 'sodium' ? '포격 경고!' : '분출 경고!', '#ff7a4a', true); }
    for (const v of this.vents) {
      v.t += dt;
      if (v.t >= 1.4 && !v.hit) {
        v.hit = true; play('hitH', 1, .7); this.shake = Math.max(this.shake, 10); this.fx.add({ k: 'boss', x: v.x / 2, y: (GROUND - 30) / 2, flip: false });
        for (const o of this.fighters) if (!o.dead && Math.abs(o.x - v.x) < 55 && o.inv <= 0) { this.hurt(o, null, this.cfg.map === 'sodium' ? 34 : 38, [0, -760], .6, { unblockable: true }); o.vy = -820; o.ground = false; }
      }
    }
    this.vents = this.vents.filter((v) => v.t < 2);
  }
  updateItems(dt) {
    this.itemT -= dt;
    if (this.itemT <= 0) { this.itemT = rnd(9, 13); if (this.items.length < 2) { const k = ITEM_KEYS[Math.floor(Math.random() * ITEM_KEYS.length)]; this.items.push({ k, x: rnd(180, W - 180), y: -20, vy: 0, t: 0 }); } }
    for (const it of this.items) {
      it.t += dt; it.vy += 1400 * dt; it.y += it.vy * dt;
      let gy = GROUND; for (const p of PLATFORMS) if (it.x > p.x && it.x < p.x + p.w && it.y >= p.y - 4 && it.y - it.vy * dt <= p.y + 4) gy = Math.min(gy, p.y);
      if (it.y >= gy) { it.y = gy; it.vy = 0; }
      for (const f of this.fighters) {
        if (f.dead || it.got) continue;
        if (Math.abs(f.x - it.x) < 38 && Math.abs(f.y - it.y) < 60) {
          const d = ITEM_DEF[it.k]; if (d.held && f.held) continue; it.got = true; play('perfect', .6, 1.5);
          this.text(f.x, f.top - 14, d.n + '!', d.c, true);
          if (it.k === 'heal') f.hp = Math.min(f.maxhp, f.hp + f.maxhp * .2);
          else if (it.k === 'speed') f.spdT = 6;
          else if (it.k === 'guard') f.defT = 8;
          else { f.held = it.k; f.heldN = it.k === 'beam' ? 3 : 1; }
          this.fx.add({ k: 'heal', x: f.x / 2, y: f.y / 2 });
        }
      }
    }
    this.items = this.items.filter((i) => !i.got && i.t < 25);
  }
  ultAI(f) { const t = this.nearestEnemy(f), ub = this.ultBox(f); return !!t && t.x > ub.l + 20 && t.x < ub.r - 20 && Math.abs(t.y - f.y) < 120 && Math.random() < .03; }
  faceNear(f) { const t = this.nearestEnemy(f); if (t && Math.abs(t.x - f.x) > 6) f.face = sgn(t.x - f.x); }
  itemAIWants(f) { const t = this.nearestEnemy(f); if (!t) return false; const d = Math.abs(t.x - f.x); return sgn(t.x - f.x) === f.face && d > 120 && d < 520 && Math.abs(t.y - f.y) < 120 && Math.random() < .05; }
  useItem(f) {
    const k = f.held; f.at = 0;
    f.state = 'atk'; f.state = 'idle';
    if (k === 'bomb') this.fireProj(f, { kind: 'fire', speed: 560, dmg: 34, kb: [460, -300], stun: .5, life: 1.1, r: 16, boom: 100, x: f.x + f.face * 50, y: f.y - f.hh * .6 });
    else this.fireProj(f, { kind: 'wave', speed: 900, dmg: 20, kb: [260, -80], stun: .3, life: .7, r: 20, pierce: true, x: f.x + f.face * 60, y: f.y - f.hh * .5 });
    play('swing', .8, 1.1); f.heldN--; if (f.heldN <= 0) f.held = null; f.lock = Math.max(f.lock, .15);
  }
  updateProj(dt) {
    for (const p of this.proj) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'fire') p.y += Math.sin(p.t * 14) * 0.5;
      if (p.kind === 'dbolt') p.y += Math.cos(p.t * 20) * 130 * dt;
      if (p.kind === 'dark') { const tg = this.enemiesOf(p.owner).filter((o) => sgn(o.x - p.x) === sgn(p.vx)).sort((u, w) => Math.abs(u.x - p.x) - Math.abs(w.x - p.x))[0]; if (tg) p.y += clamp((tg.y - tg.hh * .5) - p.y, -150 * dt, 150 * dt); if (Math.random() < .5) this.parts.push({ x: p.x - sgn(p.vx) * 14 + rnd(-6, 6), y: p.y + rnd(-10, 10), vx: rnd(-30, 30), vy: rnd(-40, 20), t: 0, life: .45, c: Math.random() < .5 ? '#b25cff' : '#6a1fb0', s: 5, soft: 1 }); }
      let boom = false;
      for (const o of this.fighters) {
        if (o.team === p.team || o.dead || p.hit.has(o.id)) continue; const b = o.box();
        if (p.x + p.r > b.l && p.x - p.r < b.r && p.y + p.r > b.t && p.y - p.r < b.b) {
          p.hit.add(o.id); const ow0 = p.owner; this.hurt(o, p.owner, p.dmg, [p.kb[0] * sgn(p.vx) * sgn(o.x - p.owner.x) * sgn(p.vx) * 1, p.kb[1]].map((v, i) => (i === 0 ? Math.abs(v) : v)), p.stun, { proj: true, p });
          if (p.owner !== ow0) { /* 반사됨 */ } else if (!p.pierce) { p.dead = true; if (p.boom) boom = true; }
        }
      }
      if (p.x < 20 || p.x > W - 20 || p.y > GROUND + 10 && p.kind === 'fire') { if (p.boom) boom = true; p.dead = true; }
      if (p.t > p.life) { p.dead = true; if (p.boom) boom = true; }
      if (boom) this.explode(p);
    }
    this.proj = this.proj.filter((p) => !p.dead);
  }
  explode(p) {
    this.fx.add({ k: 'boss', x: p.x / 2, y: p.y / 2, flip: false }); this.shake = Math.max(this.shake, 10);
    this.rings.push({ x: p.x, y: p.y, t: 0, c: p.kind === 'dark' ? '#b25cff' : '#ffb04a', big: 1 });
    for (const o of this.fighters) {
      if (o.team === p.team || o.dead || p.hit.has(o.id)) continue;
      const dx = o.x - p.x, dy = (o.y - o.hh / 2) - p.y; if (Math.hypot(dx, dy) < p.boom + o.hw) this.hurt(o, p.owner, p.dmg * .6, [380 * sgn(dx), -300], .4);
    }
  }
  drawPlat(ctx, p, pc) {
    const key = this.map + '|' + p.x + '|' + p.y + '|' + p.w; PCACHE = PCACHE || {};
    let c = PCACHE[key]; const T = IMG.tiles;
    if (!c && T && T.width) {
      const ice = false, IC = 0; const wood = this.map === 'forest' || this.map === 'canopy'; const PC = 6, RO = ((wood && !ice) || this.map === 'mesa') ? 5 : 0;
      const filt = { tundra: 'saturate(.25) brightness(1.05)', grotto: 'brightness(.62) saturate(.8) hue-rotate(150deg)', kiln: 'brightness(.55) saturate(.7)', mesa: 'sepia(.75) saturate(.9) brightness(1.1)', hollow: 'sepia(1) hue-rotate(225deg) saturate(1.3) brightness(.5)', sodium: 'sepia(.35) brightness(.58) saturate(.9)', canopy: 'brightness(.8) saturate(.85)', forest: 'brightness(.9) saturate(.9)' }[this.map] || '';
      const SH = 64, top = p.y - 8, hh = GROUND + 8 - top; c = document.createElement('canvas'); c.width = Math.ceil(p.w); c.height = hh;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false; if (filt) x.filter = filt;
      const t = (col, row, dx, dy, dw = 32) => x.drawImage(T, col * 17, row * 17, 16, 16, Math.round(dx), Math.round(dy), Math.ceil(dw), 32);
      const cols = p.w > 300 ? [p.w * .2, p.w * .8] : [p.w * .5];
      for (const cx of cols) {
        const px = cx - 16;
        if (wood) {
          const sm = document.createElement('canvas'); sm.width = 16; sm.height = 16; const sx = sm.getContext('2d'); if (ice) sx.drawImage(T, (IC + 1) * 17, 11 * 17, 16, 16, 0, 0, 16, 16); else sx.drawImage(T, PC * 17, 3 * 17, 16, 16, 0, 0, 16, 16);
          const dd = sx.getImageData(0, 0, 16, 16).data, cnt = {}; for (let i = 0; i < dd.length; i += 4) if (dd[i + 3] > 200) { const k = dd[i] + ',' + dd[i + 1] + ',' + dd[i + 2]; cnt[k] = (cnt[k] || 0) + 1; }
          const ks = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]); const mid = ks[0] || '150,110,70', drk = ks[ks.length - 1] || '60,40,20';
          const bw = 30, bx = Math.round(cx - bw / 2), by = SH - 6;
          x.fillStyle = 'rgb(' + drk + ')'; x.fillRect(bx - 2, by, bw + 4, hh - by - 4);
          x.fillStyle = 'rgb(' + mid + ')'; x.fillRect(bx, by, bw, hh - by - 4);
          x.fillStyle = ice ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.25)'; for (let gx = bx + 4; gx < bx + bw - 2; gx += 6) x.fillRect(gx, by, 2, hh - by - 4);
          x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(bx, by, 4, hh - by - 4);
          x.fillStyle = 'rgb(' + drk + ')'; for (let gy = by + 20; gy < hh - 12; gy += 46) x.fillRect(bx - 2, gy, bw + 4, 4);
          // 사선 버팀대와 바닥 받침돌로 기둥이 판 밑을 받치는 구조를 보이게 한다
          x.lineCap = 'butt'; for (const sd of [-1, 1]) { x.strokeStyle = 'rgb(' + drk + ')'; x.lineWidth = 10; x.beginPath(); x.moveTo(cx + sd * bw / 2, by + 62); x.lineTo(cx + sd * (bw / 2 + 46), by + 6); x.stroke(); x.strokeStyle = 'rgb(' + mid + ')'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx + sd * bw / 2, by + 62); x.lineTo(cx + sd * (bw / 2 + 46), by + 6); x.stroke(); }
          x.fillStyle = 'rgb(' + drk + ')'; x.beginPath(); x.moveTo(bx - 12, hh - 4); x.lineTo(bx - 4, hh - 30); x.lineTo(bx + bw + 4, hh - 30); x.lineTo(bx + bw + 12, hh - 4); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(bx - 4, hh - 30, bw + 8, 4);
        } else {
          // 석조 버팀벽: 판과 같은 타일 몸체를 이음새 없이 이어 붙이고, 아래로 약간만 넓어지게 한다.
          const wt = Math.min(p.w * .3, 76), wb = wt + 16, y0 = SH - 4, y1 = hh - 2;
          x.save(); x.beginPath(); x.moveTo(cx - wt / 2, y0); x.lineTo(cx + wt / 2, y0); x.lineTo(cx + wb / 2, y1); x.lineTo(cx - wb / 2, y1); x.closePath(); x.clip();
          for (let yy = y0 - 8; yy < y1; yy += 32) for (let xx = cx - wb / 2 - 16; xx < cx + wb / 2 + 16; xx += 31) { const k = Math.abs(Math.sin(xx * 12.9 + yy * 7.3) * 4375.5) % 1; x.drawImage(T, (17 + Math.floor(k * 3)) * 17, (3 + RO) * 17, 16, 16, Math.round(xx), yy, 32, 32); }
          const sg = x.createLinearGradient(cx - wb / 2, 0, cx + wb / 2, 0); sg.addColorStop(0, 'rgba(255,255,255,.10)'); sg.addColorStop(.35, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.34)'); x.fillStyle = sg; x.fillRect(cx - wb / 2, y0, wb, y1 - y0);
          const tg = x.createLinearGradient(0, y0, 0, y0 + 26); tg.addColorStop(0, 'rgba(0,0,0,.42)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = tg; x.fillRect(cx - wb / 2, y0, wb, 26);
          const gg = x.createLinearGradient(0, y1 - 36, 0, y1); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = gg; x.fillRect(cx - wb / 2, y1 - 36, wb, 36);
          x.restore();
        }
      }
      const n = Math.max(1, Math.round((p.w - 64) / 32)), mw = (p.w - 64) / n;
      if (ice) { for (let row = 0; row < 2; row++) { const rw = 10 + row; t(IC, rw, 0, row * 32); for (let i = 0; i < n; i++) t(IC + 1, rw, 32 + i * mw, row * 32, mw + 1); t(IC + 2, rw, p.w - 32, row * 32); } } else
      for (let row = 0; row < 2; row++) { const rr = (row ? 3 : 0) + RO, cr = row ? 3 : 0; t(16, rr, 0, row * 32); for (let i = 0; i < n; i++) { const h = Math.abs(Math.sin((p.x * 7 + p.y * 3 + i * 31 + row * 11) * 12.9898) * 43758.5) % 1; const tr = row ? [2, 3, 3, 4][Math.floor(h * 4)] + RO : rr; t(17 + Math.floor(h * 977) % 3, tr, 32 + i * mw, row * 32, mw + 1); } t(20, rr, p.w - 32, row * 32); }
      // 불규칙한 깨진 윤곽: 아랫단 가장자리와 모서리를 4px 단위로 깎음
      const seed = (p.x * 13 + p.y * 7) | 0, rr = (i) => { const v = Math.sin(seed + i * 78.233) * 43758.5; return v - Math.floor(v); };
      x.globalCompositeOperation = 'destination-out';
      for (let px = 0; px < p.w; px += 4) { const d = Math.floor(rr(px) * 3) * 4 + (rr(px + 1) > .86 ? 8 : 0); if (d) x.fillRect(px, SH - d, 4, d); }
      for (let k = 0; k < 3; k++) { x.fillRect(0, k * 4, 12 - k * 4, 4); x.fillRect(p.w - 12 + k * 4, k * 4, 12 - k * 4, 4); }
      { // 끝단 비대칭 경사 절단: 슬랩 양끝이 서로 다르게 부서진 실루엣
        const cl = 4 * (2 + Math.floor(rr(21) * 5)), cr = 4 * (1 + Math.floor(rr(22) * 5));
        for (let k = 0; k * 4 < 40; k++) { const wl = Math.max(0, cl - k * 4), wr = Math.max(0, cr - k * 4); if (wl) x.fillRect(0, k * 4, wl, 4); if (wr) x.fillRect(p.w - wr, k * 4, wr, 4); }
        const nb = 1 + Math.floor(rr(23) * 2); for (let k = 0; k < nb; k++) { const ux = 24 + Math.floor(rr(30 + k) * (p.w - 80)); x.fillRect(ux, SH - 14, 12 + Math.floor(rr(40 + k) * 3) * 4, 14); } // 밑면 결손
      }
      for (let k = 0; k < 2; k++) { const bx2 = 20 + Math.floor(rr(k * 9 + 3) * (p.w - 80)), bw2 = 8 + Math.floor(rr(k * 5 + 1) * 3) * 4, bh2 = 8 + Math.floor(rr(k * 7 + 2) * 2) * 4; x.fillRect(bx2, 0, bw2, bh2); x.fillRect(bx2 + 4, 0, Math.max(4, bw2 - 8), bh2 + 4); } // 윗면 파손 홈
      x.globalCompositeOperation = 'source-over';
      if (!wood) for (const cx of cols) { x.drawImage(T, 1 * 17, 0, 16, 16, Math.round(cx - 40), hh - 28, 32, 32 * 0 + 28 * 1.1 | 0); }
      x.filter = 'none'; x.globalCompositeOperation = 'source-atop';
      if (this.map === 'kiln') { let g = x.createLinearGradient(0, SH - 22, 0, SH + 4); g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(1, 'rgba(255,150,40,.7)'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, SH - 22, c.width, 26); g = x.createLinearGradient(0, hh - 90, 0, hh); g.addColorStop(0, 'rgba(255,100,20,0)'); g.addColorStop(1, 'rgba(255,120,30,.6)'); x.fillStyle = g; x.fillRect(0, hh - 90, c.width, 90); }
      if (this.map === 'hollow') { x.globalAlpha = .22; x.fillStyle = '#a060ff'; x.fillRect(0, 0, c.width, 8); }
      { // 맵별 윗면 덮개(이끼/눈/모래/재/이끼): 불규칙 높이로 윗면과 앞면 위쪽을 덮는다
        const CV = { forest: ['#4c7a33', '#7aa84a'], canopy: ['#3f6b3a', '#6f9a4a'], tundra: ['#dfeaf2', '#b9d3e4'], grotto: ['#5db6c0', '#9be0e6'], mesa: ['#d8b574', '#ecd093'], sodium: ['#5d6150', '#8a8e70'], hollow: ['#6d46a8', '#a07ae0'], kiln: ['#5a2a1a', '#ff7a28'] }[this.map] || ['#555', '#888'];
        for (let px = 0; px < p.w; px += 4) { const h = 6 + Math.floor(rr(px + 40) * 3) * 4 + (rr(px * 2 + 9) > .82 ? 8 : 0), edge = px < 12 || px > p.w - 16 ? 4 : 0; x.fillStyle = CV[0]; x.fillRect(px, 0, 4, Math.max(4, h - edge)); x.fillStyle = CV[1]; x.fillRect(px, 0, 4, Math.max(4, h - 6 - edge)); }
      }
      { // 윗면 마감: 밝은 가장자리 선과 배경색에서 뽑은 잔돌/풀 점
        x.globalAlpha = .5; x.fillStyle = pc.glow; x.fillRect(4, 8, c.width - 8, 2);
        x.globalAlpha = .55; for (let px = 6; px < p.w - 6; px += 4) { const r2 = rr(px * 3 + 5); if (r2 > .55) { x.fillStyle = r2 > .8 ? pc.glow : pc.dark; x.fillRect(px, 6 - (r2 > .9 ? 4 : 0), 4, 4 + (r2 > .9 ? 4 : 0)); } }
        x.globalAlpha = 1; }
      x.globalAlpha = .3; x.fillStyle = pc.base; x.fillRect(0, 0, c.width, c.height);
      PCACHE[key] = c;
    }
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, GROUND + 10, p.w * .4, 10, 0, 0, 7); ctx.fill();
    if (c) { ctx.imageSmoothingEnabled = false; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.drawImage(c, p.x, p.y - 8); ctx.restore(); }
    else { ctx.fillStyle = '#777'; ctx.fillRect(p.x, p.y, p.w, 20); }
  }
  nodeOf(f) {
    if (f.y >= GROUND - 4) return -1;
    let bi = -1, by = GROUND;
    PLATFORMS.forEach((p, i) => { if (f.x > p.x - 6 && f.x < p.x + p.w + 6 && p.y >= f.y - 8 && p.y < by) { by = p.y; bi = i; } });
    return bi;
  }
  nextNode(f, t) {
    const R = (i) => i < 0 ? { x: -9999, w: 19999, y: GROUND } : PLATFORMS[i];
    const s0 = this.nodeOf(f), g = this.nodeOf(t); if (s0 === g) return null;
    const N = PLATFORMS.length, prev = {}, dist = { [s0]: 0 }, px = { [s0]: f.x }, done = {}; prev[s0] = null;
    const ok = (i, j) => { const A = R(i), B = R(j); const gap = Math.max(0, B.x - (A.x + A.w), A.x - (B.x + B.w)); const up = A.y - B.y; return up > 4 ? (up <= 200 && gap <= 130) : (up < -4 ? gap <= 220 : gap <= 200); };
    // 다익스트라: 가로 이동거리 + 점프/낙하 비용. 홉 수만 세던 BFS 대신 실제로 가까운 경로를 고른다.
    while (true) {
      let i = null, bd = 1e12; for (const k in dist) if (!done[k] && dist[k] < bd) { bd = dist[k]; i = +k; }
      if (i === null || i === g) break; done[i] = 1;
      for (let j = -1; j < N; j++) {
        if (j === i || done[j] || !ok(i, j)) continue;
        const B = R(j); const x0 = px[i]; const nx = j < 0 ? x0 : clamp(x0, B.x + 20, B.x + B.w - 20);
        const c = bd + Math.abs(nx - x0) + (j < 0 ? 40 : (R(i).y - B.y > 4 ? 120 : 30));
        if (!(j in dist) || c < dist[j]) { dist[j] = c; prev[j] = i; px[j] = nx; }
      }
    }
    if (!(g in prev)) return null; let c = g; while (prev[c] !== s0 && prev[c] !== null) c = prev[c]; return c;
  }
  platToward(f, t) {
    let best = null, bs = 1e9;
    for (const p of PLATFORMS) {
      if (p.y > f.y - 40) continue; if (p.y < t.y - 90) continue; if (f.y - p.y > (f.ground ? 165 : f.air2 ? 260 : 40)) continue;
      const hx = f.x < p.x ? p.x - f.x : (f.x > p.x + p.w ? f.x - p.x - p.w : 0);
      const sc = hx + Math.abs(p.y - t.y) * 1.2 + Math.abs(p.x + p.w / 2 - t.x) * .3; if (sc < bs) { bs = sc; best = p; }
    }
    return best;
  }
  // --- AI ---
  runAI(f, dt, I) {
    const ai = f.ai, L = ai.lvl; // 0 쉬움 1 보통 2 어려움
    ai.think -= dt;
    const t = this.nearestEnemy(f); if (!t) return;
    const dx = t.x - f.x, ad = Math.abs(dx), dy = t.y - f.y;
    const a0 = f.cls.atk[0]; const reach = a0.bolt ? 420 : a0.reach * RK + f.hw / 2;
    if (ai.think <= 0) {
      ai.think = [.28, .16, .08][L] * rnd(.7, 1.3);
      ai.dir = 0; ai.wantAtk = 0; ai.wantSkill = 0; ai.wantGuard = 0; ai.wantJump = 0; ai.wantDash = 0;
      const ideal = f.cls.kiter ? reach * .8 : reach * .75;
      if (ad > ideal + 20) ai.dir = sgn(dx); else if (f.cls.kiter && ad < ideal * .5) ai.dir = -sgn(dx);
      if (ad <= reach + 20 && Math.random() < [.35, .55, .8][L]) ai.wantAtk = 1;
      if (f.cls.kiter && ad < 520 && Math.random() < .5) ai.wantAtk = 1;
      const skillRange = { knight: 290, swordsman: 560, spearman: 680, brawler: 115, mage: 520, assassin: 620, king: 240, warlock: 560, champion: 280, warrior: 155 }[f.cid] || 240;
      const skillHeight = ['mage', 'warlock', 'spearman', 'swordsman', 'assassin'].includes(f.cid) ? 220 : f.cid === 'brawler' ? 230 : 100;
      if (f.skillCd <= 0 && ad < skillRange && Math.abs(dy) < skillHeight && Math.random() < [.2, .35, .5][L]) ai.wantSkill = 1;
      { const D2 = { spearman: [60, 330], brawler: [60, 190], mage: [140, 340], king: [30, 140], champion: [50, 200], warrior: [90, 300], warlock: [0, 190] }[f.cid]; if (f.skill2Cd <= 0 && D2 && ad < D2[1] && ad > D2[0] && Math.random() < [.15, .3, .45][L]) ai.wantSkill2 = 1; }
      if (f.ground) { ai.goX = null; ai.route = null; }
      // 고지 전술: 가까운 발판을 골라 잠시 올라가 사격/강하 공격을 노린다. 시간 제한과 쿨다운으로 교착을 막는다.
      let goal = t, gdy = dy;
      if (f.ground && !ai.perch && !(ai.perchCd > this.time) && Math.abs(dy) < 70 && f.state === 'idle') {
        if (Math.random() < [.1, .16, .22][L] * (f.cls.kiter ? .4 : 1)) {
          let bp = null, bs = 1e9;
          PLATFORMS.forEach((p, i) => {
            const rise = f.y - p.y; if (rise < 60 || rise > 190) return;
            const hx = f.x < p.x ? p.x - f.x : (f.x > p.x + p.w ? f.x - p.x - p.w : 0); if (hx > 300) return;
            const tx = Math.max(p.x, Math.min(p.x + p.w, t.x)); const sc = hx + Math.abs(tx - t.x) * (f.cls.kiter ? .3 : .8) - (f.cls.kiter ? rise * .5 : 0);
            if (sc < bs) { bs = sc; bp = i; }
          });
          if (bp !== null) ai.perch = { i: bp, t0: this.time, until: this.time + rnd(3.2, 5), up: false };
        }
      }
      if (ai.perch) {
        const P = PLATFORMS[ai.perch.i], on = f.ground && Math.abs(f.y - P.y) < 4 && f.x > P.x && f.x < P.x + P.w;
        if (on) ai.perch.up = true;
        const enemyOnLevel = Math.abs(t.y - P.y) < 30 && t.ground;
        if (this.time > ai.perch.until || (!ai.perch.up && this.time - ai.perch.t0 > 6) || enemyOnLevel || (ai.perch.up && f.ground && !on)) { ai.perch = null; ai.perchCd = this.time + rnd(1.5, 3.5); ai.dive = 0; }
        else if (!on) { goal = { x: P.x + P.w / 2, y: P.y - 1 }; gdy = goal.y - f.y; }
        else {
          gdy = 0; const edgeL = f.x < P.x + 26, edgeR = f.x > P.x + P.w - 26;
          if (f.cls.kiter) { ai.dir = (ad > reach * .9 && ((dx > 0 && !edgeR) || (dx < 0 && !edgeL))) ? sgn(dx) : 0; }
          else {
            const below = t.y - f.y > 50;
            if (below && ad < 230 && f.skillCd >= 0) { ai.dropNow = 1; ai.dive = 1; ai.dir = sgn(dx); ai.wantSkill = 0; }
            else ai.dir = ((dx > 0 && !edgeR) || (dx < 0 && !edgeL)) && ad > 120 ? sgn(dx) : 0;
          }
          ai.wantJump = 0; if (!ai.dive && !f.cls.kiter) ai.wantAtk = 0;
        }
      }
      if (f.ground && Math.abs(gdy) > 70) {
        const nx = this.nextNode(f, goal);
        if (nx !== null) {
          const B = nx < 0 ? { x: 0, w: W, y: GROUND } : PLATFORMS[nx]; ai.route = nx;
          const gx = clamp(f.x, B.x + 24, B.x + B.w - 24); const hxd = Math.abs(f.x - gx);
          if (B.y < f.y - 4) { ai.goX = gx; ai.dir = hxd > 6 ? sgn(gx - f.x) : 0; if (hxd < 190) ai.wantJump = 1; ai.wantAtk = 0; }
          else if (hxd < 6) ai.dropNow = 1; else { ai.goX = gx; ai.dir = sgn(gx - f.x); } if (!ai.dropNow) ai.wantAtk = 0;
        }
      }
      if (Math.random() < .03) ai.wantJump = 1;
      
      if (f.ground && f.y < GROUND - 50 && dy > 90 && Math.random() < .4) { ai.dropNow = 1; }
      f.facePending = sgn(dx);
    }
    if (!f.ground && f.air2 && ai.route !== null && ai.route !== undefined && ai.goX !== null) { const B = ai.route < 0 ? null : PLATFORMS[ai.route]; if (B && B.y < f.y - 20 && f.vy > -60) I.jump = 1; if (B && Math.abs(f.x - ai.goX) > 12) I.dir = sgn(ai.goX - f.x); }
    if (!(f.ground === false && ai.route != null && ai.goX !== null)) I.dir = ai.dir; if (ai.dir === 0 && f.state === 'idle' || f.state === 'run') { if (ai.wantAtk || ai.wantSkill) f.face = sgn(dx); }
    if (ai.dive) { if (f.ground) ai.dive = 0; else { I.dir = sgn(dx); if (ad < reach + 60 && dy > -20) I.atk = 1; } }
    if (t.tele && t.teleLeft > 0 && ad < 240 && t.face === sgn(f.x - t.x)) {
      if (ai.seenSerial !== t.atkSerial) {
        ai.seenSerial = t.atkSerial; ai.seenAt = this.time + [.34, .22, .14][L] * rnd(.8, 1.3);
        const r = Math.random(); ai.react = r < [.3, .5, .7][L] ? (r < [.3, .5, .7][L] * .6 ? 'parry' : 'skill2') : null;
        if (!ai.react && ['swordsman', 'knight', 'assassin'].includes(f.cid) && f.skill2Cd <= 0 && Math.random() < [.1, .25, .4][L]) ai.react = 'iai';
      }
      if (ai.react && this.time >= ai.seenAt && t.teleLeft < .2) {
        if (ai.react === 'parry') I.guard = 1; else I.skill2 = 1;
        ai.react = null;
      }
    }
    if (f.cnt > 0 && ad <= reach + 20) I.atk = 1;
    if (ai.wantAtk) { I.atk = 1; if (f.state === 'idle') f.face = sgn(dx); ai.wantAtk = 0; }
    if (ai.wantSkill) { I.skill = 1; f.face = sgn(dx); ai.wantSkill = 0; }
    { const zz = L > 0 && this.zones.find((z) => z.team !== f.team && Math.abs(f.x - z.x) < z.w / 2 + 24 && Math.abs(f.y - z.y) < 30); if (zz && f.state === 'idle') { I.dir = sgn(f.x - zz.x) || 1; if (Math.random() < .08) I.jump = 1; } }
    if (ai.wantSkill2) { I.skill2 = 1; f.face = sgn(dx); ai.wantSkill2 = 0; }
    if (ai.wantJump) { I.jump = 1; ai.wantJump = 0; }
    if (ai.dropNow) { I.down = 1; I.jump = 1; ai.dropNow = 0; }
    if (ai.grabT > 0) { ai.grabT -= dt; I.guard = 1; I.dir = 0; if (f.state === 'guard' && f.guardT > .1 && !(f.grabT > 0)) I.atk = 1; }
    else if (L >= 1 && f.ground && f.state === 'idle' && ad < 80 && !t.dead && t.ground && (t.state === 'idle' || t.state === 'guard') && !(ai.grabCd > 0) && Math.random() < .012 * (L + 1)) { ai.grabT = .6; ai.grabCd = 4; }
    if (ai.grabCd > 0) ai.grabCd -= dt;
    if (this.vents && L >= 1) for (const v of this.vents) if (v.t < 1.35 && Math.abs(f.x - v.x) < 110 && f.state === 'idle') { I.dir = sgn(f.x - v.x) || 1; }
    
    if (ai.wantGuard) { I.guard = 1; f.face = sgn(dx); if (f.state === 'guard') { ai.guardHold = (ai.guardHold || 0) + dt; } }
    if (f.state === 'guard') { I.guard = (ai.guardHold = (ai.guardHold || 0) + dt) < .6 ? 1 : 0; if (!I.guard) ai.guardHold = 0; }
    if (f.state === 'atk' && f.atkIdx + 1 < f.cls.atk.length && f.t > .1 && ad <= reach + 30 && Math.random() < [.4, .6, .85][L] * dt * 10) I.atk = 1;
    if (f.state === 'atk' && ad > reach + 40) f.queued = false;
    if ((f.tired > 0 || f.sta < 12) && f.state === 'idle') { I.atk = 0; if (ad < reach + 60 && !I.guard) { I.dir = -sgn(dx) || 1; if (Math.random() < dt * 2.5) I.guard = 1; } }
  }

  // --- 렌더 ---
  draw(ctx) {
    ctx.save();
    const sh = this.shake; if (sh > 0) ctx.translate(rnd(-sh, sh), rnd(-sh, sh));
    if (this.zoomT > 0) { const z = 1 + .05 * Math.sin(Math.PI * clamp(this.zoomT / .2, 0, 1)); ctx.translate(this.zx, this.zy); ctx.scale(z, z); ctx.translate(-this.zx, -this.zy); }
    const bg = IMG['bg/' + this.map];
    if (bg && bg.width) { const sc = W / bg.width; const bh = bg.height * sc; ctx.drawImage(bg, 0, -(bh - H) * .5 - 30, W, bh); } else { ctx.fillStyle = '#223'; ctx.fillRect(0, 0, W, H); }
    const pc = platColor(this.map);
    for (const p of PLATFORMS) this.drawPlat(ctx, p, pc);
    const list = [...this.fighters].sort((a, b) => a.y - b.y);
    for (const f of list) this.drawShadow(ctx, f);
    const atkNow = (f) => !f.dead && (f.state === 'atk' || f.state === 'skill');
    for (const f of list) if (!f.isPlayer && atkNow(f)) this.drawFighter(ctx, f); // 공격 중인 쪽(큰 베기 스프라이트)을 아래에 그려 맞는 쪽이 가려지지 않게
    if (this.player && atkNow(this.player)) this.drawFighter(ctx, this.player);
    for (const f of list) if (!f.isPlayer && !atkNow(f)) this.drawFighter(ctx, f);
    if (this.player && !atkNow(this.player)) this.drawFighter(ctx, this.player); // 다인전에서 내 캐릭터가 겹침에 가려지지 않도록 공격 중이 아니면 맨 위
    if (this.spectating) { ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 22px Galmuri11, sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.strokeText('탈락 · 관전 중 (빠르게 진행)', W / 2, 130); ctx.fillStyle = '#fff'; ctx.fillText('탈락 · 관전 중 (빠르게 진행)', W / 2, 130); ctx.restore(); }
    for (const z of this.zones) {
      const act = z.t >= z.arm, l = z.x - z.w / 2;
      if (!act) { ctx.strokeStyle = 'rgba(255,90,60,.95)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.strokeRect(l, z.y - 70, z.w, 70); ctx.setLineDash([]); ctx.fillStyle = 'rgba(255,90,60,.12)'; ctx.fillRect(l, z.y - 70, z.w, 70); }
      else { const zi = this.zones.indexOf(z), fade = Math.min(1, (z.arm + z.life - z.t) / .6); if (fade > .05) for (let i = -1; i <= 1; i++) this.fx.follow('campfire', 'z' + zi + '_' + i, (z.x + i * z.w * .32) / 2, z.y / 2 + 6, false, {}); }
    }
    if (this.cfg.map === 'canopy') for (const z of MUD) { ctx.fillStyle = 'rgba(40,28,12,.85)'; ctx.beginPath(); ctx.ellipse((z[0] + z[1]) / 2, GROUND + 2, (z[1] - z[0]) / 2, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(120,90,50,.5)'; for (let i = 0; i < 6; i++) ctx.fillRect(z[0] + 18 + i * ((z[1] - z[0] - 40) / 6), GROUND - 1 + (i % 2) * 3, 10, 2); }
    if (this.cfg.map === 'forest') { ctx.fillStyle = 'rgba(150,230,120,.35)'; ctx.beginPath(); ctx.ellipse((GLADE[0] + GLADE[1]) / 2, GROUND + 2, (GLADE[1] - GLADE[0]) / 2, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(210,255,180,.8)'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('회복 쉼터', (GLADE[0] + GLADE[1]) / 2, GROUND + 26); }
    if (this.cfg.map === 'grotto' || this.cfg.map === 'hollow') { const pw = 80, ph = this.padT > 0 ? 6 : 12; ctx.fillStyle = '#2b5f7a'; ctx.fillRect(W / 2 - pw / 2, GROUND - ph, pw, ph); ctx.fillStyle = '#7fe0ff'; ctx.fillRect(W / 2 - pw / 2, GROUND - ph, pw, 3); ctx.fillStyle = '#bff'; for (let i = 0; i < 4; i++) ctx.fillRect(W / 2 - 30 + i * 20, GROUND - ph + 5, 8, 3); }
    if (this.wind) { const w = this.wind, on = w.t > 1.2 && w.t < 4.2; ctx.strokeStyle = on ? 'rgba(255,235,190,.85)' : 'rgba(255,235,190,.4)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const yy = 90 + ((i * 97) % 480), xx = (((i * 211 + w.t * (on ? 900 : 200) * w.dir) % W) + W) % W; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + w.dir * (on ? 70 : 30), yy); ctx.stroke(); } }
    for (const v of this.vents) {
      if (v.t < 1.4) { ctx.strokeStyle = 'rgba(255,90,60,.95)'; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.strokeRect(v.x - 55, 0, 110, GROUND); ctx.setLineDash([]); ctx.fillStyle = 'rgba(255,90,60,' + (.06 + .1 * Math.abs(Math.sin(v.t * 8))) + ')'; ctx.fillRect(v.x - 55, 0, 110, GROUND); }
      else if (this.cfg.map === 'kiln') for (let i = 0; i < 5; i++) this.fx.follow('campfire', 'v' + this.vents.indexOf(v) + '_' + i, v.x / 2, (GROUND - i * 110) / 2, false, {});
    }
    for (const it of this.items) { const d = ITEM_DEF[it.k], b = Math.sin(it.t * 4) * 3; ctx.fillStyle = '#2a2230'; ctx.fillRect(it.x - 18, it.y - 38 + b, 36, 36); ctx.strokeStyle = d.c; ctx.lineWidth = 3; ctx.strokeRect(it.x - 18, it.y - 38 + b, 36, 36); ctx.fillStyle = d.c; ctx.font = 'bold 22px Galmuri11, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(d.l, it.x, it.y - 12 + b); }
    for (const f of this.fighters) if (f.held && !f.dead) { const d = ITEM_DEF[f.held]; ctx.font = 'bold 15px Galmuri11, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; const tx = d.n + (f.heldN > 1 ? ' x' + f.heldN : '') + ' [공격]'; ctx.strokeText(tx, f.x, f.top - 30); ctx.fillStyle = d.c; ctx.fillText(tx, f.x, f.top - 30); }
    for (const f of this.fighters) if (f.sk && f.sk.id === 'ult' && f.t < f.sk.wu && !f.dead) { ctx.strokeStyle = 'rgba(255,90,60,.95)'; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); const ub = this.ultBox(f); ctx.strokeRect(ub.l, f.y - 170, ub.r - ub.l, 170); ctx.setLineDash([]); ctx.fillStyle = 'rgba(255,90,60,.10)'; ctx.fillRect(ub.l, f.y - 170, ub.r - ub.l, 170); }
    for (const p of this.proj) this.drawProj(ctx, p);
    ctx.save(); ctx.globalAlpha = .72; ctx.scale(2, 2); this.fx.draw(ctx); ctx.restore(); ctx.globalAlpha = 1;
    for (const p of this.parts) { ctx.globalAlpha = clamp(1 - p.t / p.life, 0, 1); ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
    for (const r of this.rings) {
      const ra = clamp(1 - r.t / .3, 0, 1), rr = (r.big ? 44 : 24) * (.5 + r.t * 3);
      ctx.globalAlpha = ra; ctx.lineCap = 'round';
      if (r.k === 'shield') {
        const d = r.dir || 1, a0 = d > 0 ? -1.1 : Math.PI - 1.1, a1 = d > 0 ? 1.1 : Math.PI + 1.1, rad = 30 + r.t * 26;
        ctx.strokeStyle = '#000'; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(r.x, r.y, rad, a0, a1); ctx.stroke();
        ctx.strokeStyle = r.c; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(r.x, r.y, rad, a0, a1); ctx.stroke();
        ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.fillStyle = r.c;
        ctx.beginPath(); ctx.moveTo(r.x + d * (rad + 6), r.y - 17); ctx.lineTo(r.x + d * (rad + 22), r.y - 10); ctx.lineTo(r.x + d * (rad + 22), r.y + 7); ctx.lineTo(r.x + d * (rad + 14), r.y + 19); ctx.lineTo(r.x + d * (rad + 6), r.y + 7); ctx.closePath(); ctx.stroke(); ctx.fill();
      } else if (r.k === 'break') {
        ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(r.x, r.y, rr, 0, 7); ctx.stroke();
        ctx.strokeStyle = r.c; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(r.x, r.y, rr, 0, 7); ctx.stroke();
        const g = rr * .95;
        ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(r.x - g, r.y - g); ctx.lineTo(r.x + g, r.y + g); ctx.moveTo(r.x + g, r.y - g); ctx.lineTo(r.x - g, r.y + g); ctx.stroke();
        ctx.strokeStyle = '#ffe9c8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r.x - g, r.y - g); ctx.lineTo(r.x + g, r.y + g); ctx.moveTo(r.x + g, r.y - g); ctx.lineTo(r.x - g, r.y + g); ctx.stroke();
      } else {
        ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(r.x, r.y, rr, 0, 7); ctx.stroke();
        ctx.strokeStyle = r.c; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(r.x, r.y, rr, 0, 7); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    }
    ctx.globalAlpha = 1;
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const t of this.texts) { ctx.globalAlpha = clamp(1 - t.t / .9, 0, 1); ctx.font = `bold ${this.fighters.length > 4 ? (t.big ? 20 : 15) : (t.big ? 26 : 20)}px Galmuri11, sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(t.s, t.x, t.y); ctx.fillStyle = t.c; ctx.fillText(t.s, t.x, t.y); }
    ctx.globalAlpha = 1;
    ctx.restore();
    this.drawHUD(ctx);
  }
  drawShadow(ctx, f) {
    if (f.dead && !f.ground) return;
    // 아래 발판/바닥 위에 그림자
    let gy = GROUND; for (const p of PLATFORMS) if (f.x > p.x && f.x < p.x + p.w && f.y <= p.y + 8) gy = Math.min(gy, p.y);
    const k = clamp(1 - (gy - f.y) / 400, .3, 1);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(f.x, gy + 2, f.hw * .7 * k, 8 * k, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = f.color; ctx.lineWidth = 3; ctx.globalAlpha = f.dead ? .3 : .9; ctx.beginPath(); ctx.ellipse(f.x, gy + 2, f.hw * .8 * k, 9 * k, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
  }
  frameOf(f, anim, at, loop) {
    const n = f.frameCount(anim);
    let rate = anim === 'idle' ? .1 : anim === 'run' ? .07 : anim === 'death' ? .09 : anim === 'hit' ? .07 : .08;
    if (f.state === 'atk') { rate = f.cls.atk[f.atkIdx].rate; }
    if (f.state === 'skill' && f.sk) { rate = (f.sk.dur || .6) / n; }
    let i = Math.floor(at / rate);
    if (loop) i %= n; else i = Math.min(n - 1, i);
    return i;
  }
  drawFighter(ctx, f, ghost) {
    for (const a of f.after) this.blit(ctx, f, a.a, this.frameOf(f, a.a, a.at, true), a.x, a.y, a.face, (1 - a.t / .22) * .35, true);
    let anim = f.anim; if (!IMG[f.cid + '/' + anim]) anim = 'idle';
    const loop = f.loop !== false && !['atk1', 'atk2', 'atk3', 'death'].includes(anim);
    const i = this.frameOf(f, anim, f.at, loop);
    const al = f.dead && f.state === 'dead' && f.t > 1.5 ? clamp(1 - (f.t - 1.5) / 1) : 1;
    if (this.cfg.rule === 'kill' && f.dead) { this.blit(ctx, f, anim, i, f.x, f.y, f.face, al * .8); return; }
    const blink = f.inv > 0 && !f.dead && Math.floor(f.inv * 20) % 2 === 0 && f.inv < 1.5 && !(f.sk && f.sk.id === 'iai');
    this.blit(ctx, f, anim, i, f.x, f.y, f.face, blink ? .45 : al, false, f.flash > 0);
    if (f.state === 'guard') this.fx.follow('dshield', 'g' + this.fighters.indexOf(f), (f.x + f.face * 14) / 2, f.y / 2 + 4, false, { palette: ['#0b1a3a', '#1d3f8a', '#3a74d6', '#7fb6ff', '#cfe8ff'], radius: Math.round(f.hh * .3) });
    if (f.state === 'skill' && f.sk && f.sk.id === 'iai' && !f.sk.trig) {
      const pulse = .5 + .5 * Math.sin(this.time * 18), x0 = f.x, x1 = f.x + f.face * 230, yy = f.y;
      ctx.fillStyle = `rgba(150,235,255,${.12 + .08 * pulse})`; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.lineTo(x1, yy - f.hh * 1.3); ctx.lineTo(x0, yy - f.hh * 1.3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(190,248,255,${.7 + .3 * pulse})`; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.strokeRect(Math.min(x0, x1), yy - f.hh * 1.3, 230, f.hh * 1.3); ctx.setLineDash([]);
      ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(f.x + f.face * 10, f.y - f.hh * .95); ctx.lineTo(f.x + f.face * (f.hw * .5 + 56), f.y - f.hh * .5); ctx.stroke();
      ctx.fillStyle = '#e8fcff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.font = 'bold 14px Galmuri11, sans-serif'; ctx.textAlign = 'center'; const tx = f.x + f.face * 115, ty = yy - f.hh * 1.3 - 6; ctx.strokeText('반격 자세', tx, ty); ctx.fillText('반격 자세', tx, ty);
    }
    if (f.state === 'skill' && f.sk && f.sk.id === 'knight2' && f.t < .6) { const a0 = f.face > 0 ? -.9 : Math.PI - .9, a1 = f.face > 0 ? .9 : Math.PI + .9; ctx.lineCap = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(f.x, f.y - f.hh * .5, f.hh * .78, a0, a1); ctx.stroke(); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(f.x, f.y - f.hh * .5, f.hh * .78, a0, a1); ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#fff3b0'; ctx.font = 'bold 14px Galmuri11, sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; const lx = f.x + f.face * (f.hh * .78 + 34), ly = f.y - f.hh * .5; ctx.strokeText('방패 자세', lx, ly); ctx.fillText('방패 자세', lx, ly); }
    if (f.cnt > 0 && !f.dead) { ctx.strokeStyle = `rgba(255,226,110,${.45 + .35 * Math.sin(this.time * 24)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x, f.y - f.hh * .5, f.hw * .75, f.hh * .58, 0, 0, 7); ctx.stroke(); }
    if (f.expose > 0 && !f.dead) {
      const pu = 1 + .12 * Math.sin(this.time * 18), tx = f.x + f.hw * .5 + 18, ty = f.top + 4;
      ctx.fillStyle = f.expose < .3 && Math.floor(this.time * 14) % 2 ? '#fff' : '#ffb347'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(tx - 13 * pu, ty - 14 * pu); ctx.lineTo(tx + 13 * pu, ty - 14 * pu); ctx.lineTo(tx, ty + 6 * pu); ctx.closePath(); ctx.stroke(); ctx.fill();
      ctx.font = 'bold 17px Galmuri11, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText('빈틈', tx, ty + 26); ctx.fillStyle = '#ffd9a0'; ctx.fillText('빈틈', tx, ty + 26); ctx.textAlign = 'left';
    }
    if (f.tele > 0 && !f.dead) {
      const k = Math.max(0, Math.min(1, 1 - f.teleLeft / .45)), sz = 10 + k * 7, ex = f.x - f.face * (f.hw * .5 + 22), ey = f.y - f.hh * .95 - (f.tele === 2 ? 4 : 0);
      ctx.fillStyle = f.tele === 2 ? '#ff4040' : '#ffb030'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ex, ey, sz, 0, 7); ctx.stroke(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(sz * 1.5)}px Galmuri11, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('!', ex, ey + sz * .55);
      if (f.tele === 2) { ctx.strokeStyle = 'rgba(255,70,70,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x, f.y - f.hh * .5, f.hw * .85, f.hh * .62, 0, 0, 7); ctx.stroke(); }
    }
    if (f.armor) { ctx.strokeStyle = 'rgba(255,220,120,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(f.x, f.y - f.hh * .5, f.hw * .8, f.hh * .6, 0, 0, 7); ctx.stroke(); }
    // 머리 위 정보
    if (!f.dead) {
      const bw = f.isPlayer ? 84 : (this.fighters.length > 4 ? 40 : 56), bx = f.x - bw / 2, by = f.top - 22 - (!f.isPlayer && this.fighters.length > 4 ? (this.fighters.indexOf(f) % 3) * 7 : 0);
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 8);
      ctx.fillStyle = f.hp / f.maxhp > .35 ? '#58d66b' : '#ff5a5a'; ctx.fillRect(bx, by, bw * f.hp / f.maxhp, 6);
      if (f.sta < 99.5 || f.tired > 0) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx - 1, by + 7, bw + 2, 5); ctx.fillStyle = f.tired > 0 ? (Math.floor(this.time * 10) % 2 ? '#ff5a5a' : '#8a2a2a') : '#ffd34a'; ctx.fillRect(bx, by + 8, bw * clamp(f.sta, 0, 100) / 100, 3); }
      if (f.isPlayer || this.fighters.length <= 2) { ctx.textAlign = 'center'; ctx.font = 'bold 14px Galmuri11, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(f.name, f.x, by - 5); ctx.fillStyle = f.isPlayer ? '#fff36b' : f.color; ctx.fillText(f.name, f.x, by - 5); } else { ctx.fillStyle = f.color; ctx.fillRect(bx, by - 5, bw, 3); }
      if (f.isPlayer) { const bob = Math.sin(this.time * 7) * 3; ctx.fillStyle = '#fff36b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.x, by - 24 + bob); ctx.lineTo(f.x - 11, by - 42 + bob); ctx.lineTo(f.x + 11, by - 42 + bob); ctx.closePath(); ctx.stroke(); ctx.fill(); }
    }
    if (window.DEBUG) { const b = f.box(); ctx.strokeStyle = '#0f0'; ctx.strokeRect(b.l, b.t, b.r - b.l, b.b - b.t); }
  }
  blit(ctx, f, anim, i, x, y, face, alpha = 1, tint, flash) {
    const img = IMG[f.cid + '/' + anim]; if (!img || !img.width) return; const m = f.meta;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(Math.round(x + (this.hitstop > 0 && this.hsT === f ? rnd(-3, 3) : 0)), Math.round(y)); ctx.scale(face, 1); ctx.imageSmoothingEnabled = false;
    if (flash) ctx.filter = 'brightness(1.2) saturate(1.2)'; else if (tint) ctx.filter = `drop-shadow(0 0 0 ${f.color}) hue-rotate(40deg)`;
    const k = S * f.sc; ctx.drawImage(img, i * m.fw, 0, m.fw, m.fh, -m.cx * k, -m.fy * k, m.fw * k, m.fh * k);
    ctx.restore();
  }
  drawProj(ctx, p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.face, 1); ctx.imageSmoothingEnabled = false;
    const pk = p._k || (p._k = ++PK), fl = p.face < 0;
    if (p.kind === 'wave') { this.fx.follow('disc', pk, p.x / 2, p.y / 2, fl, { size: 12 });
    } else if (p.kind === 'spear') {
      const im = IMG.spear; if (im && im.width) ctx.drawImage(im, 0, 0, 60, 20, -50, -14, 120, 40);
      else { ctx.fillStyle = '#ddd'; ctx.fillRect(-40, -3, 80, 6); }
    } else if (p.kind === 'bolt') { this.fx.follow('orb', pk, p.x / 2, p.y / 2 + 18, fl, { light: .9, palette: ['#02101f', '#0a3a66', '#1f7fd0', '#6fd0ff', '#e8fbff'] });
    } else if (p.kind === 'dbolt') { this.fx.follow('disc', pk, p.x / 2, p.y / 2, fl, { size: 7, palette: ['#12020a', '#3a0620', '#7a0f3a', '#c01a5a', '#ff4a8a', '#ffb0d0', '#ffffff'] });
    } else if (p.kind === 'dark') { this.fx.follow('orb', pk, p.x / 2, p.y / 2 + 14, fl, { light: .9, palette: ['#07020f', '#2a0a4a', '#6a1fb0', '#b25cff', '#f0d0ff'], scale: 1.5 });
    } else if (p.kind === 'fire') { this.fx.follow('fireball', pk, p.x / 2, p.y / 2, fl, { radius: 6 });
    }
    ctx.restore();
  }
  drawHUD(ctx) {
    const c = this.cfg; const fs = this.fighters;
    ctx.textAlign = 'left';
    if (this.player) { const g = Math.min(100, this.player.gauge || 0), full = g >= 100, bx = W / 2 - 70, by = 84; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx - 2, by - 2, 144, 14); ctx.fillStyle = full ? (Math.floor(this.time * 6) % 2 ? '#ff5a4a' : '#ffd34a') : '#c06a3a'; ctx.fillRect(bx, by, 140 * g / 100, 10); ctx.font = 'bold 12px Galmuri11, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; const lb = full ? '필살 준비 [O]' : '필살 ' + Math.floor(g) + '%'; ctx.strokeText(lb, W / 2, by + 24); ctx.fillStyle = '#fff'; ctx.fillText(lb, W / 2, by + 24); ctx.textAlign = 'left'; }
    if (c.type === 'duel') {
      const a = fs[0], b = fs[1];
      this.bar(ctx, 30, 24, 480, 26, a, false); this.bar(ctx, W - 510, 24, 480, 26, b, true);
      ctx.textAlign = 'center'; ctx.font = 'bold 30px Galmuri11, sans-serif'; ctx.fillStyle = '#fff'; ctx.lineWidth = 5; ctx.strokeStyle = '#000';
      const lab = c.rule === 'kill' ? this.fmtTime() : 'VS'; ctx.strokeText(lab, W / 2, 50); ctx.fillText(lab, W / 2, 50);
      if (c.rule !== 'kill') { for (let i = 0; i < 2; i++) { ctx.fillStyle = (this.wins[0] || 0) > i ? '#ffd34a' : '#444'; ctx.beginPath(); ctx.arc(42 + i * 24, 92, 8, 0, 7); ctx.fill(); ctx.fillStyle = (this.wins[1] || 0) > i ? '#ffd34a' : '#444'; ctx.beginPath(); ctx.arc(W - 42 - i * 24, 92, 8, 0, 7); ctx.fill(); } }
      else { ctx.font = 'bold 22px Galmuri11, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(`처치 ${this.scores[0] || 0}`, 34, 100); ctx.textAlign = 'right'; ctx.fillText(`처치 ${this.scores[1] || 0}`, W - 34, 100); }
    } else {
      const n = fs.length, cols = Math.min(n, 4); const cw = 190, ch = 44;
      fs.forEach((f, i) => {
        let x, y;
        if (c.type === 'team') { const side = f.team; const idx = fs.filter((o) => o.team === side).indexOf(f); x = side === 0 ? 12 : W - 12 - cw; y = 10 + idx * ch; }
        else { const row = Math.floor(i / 4), col = i % 4; const rowN = Math.min(4, n - row * 4); x = W / 2 - rowN * cw / 2 + col * cw + 4; y = 10 + row * ch; }
        this.card(ctx, f, x, y, cw - 8, ch - 6);
      });
      ctx.textAlign = 'center'; ctx.font = 'bold 28px Galmuri11, sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fff';
      if (c.rule === 'kill') { const s = this.fmtTime(); ctx.strokeText(s, W / 2, c.type === 'ffa' && n > 4 ? 128 : 78); ctx.fillText(s, W / 2, c.type === 'ffa' && n > 4 ? 128 : 78); }
      if (c.type === 'team' && c.rule === 'kill') { ctx.font = 'bold 26px Galmuri11, sans-serif'; ctx.fillStyle = TEAM_COL[0]; ctx.textAlign = 'left'; ctx.fillText(`팀 처치 ${this.scores[0] || 0}`, 14, 40 + c.size * 44 + 14); ctx.fillStyle = TEAM_COL[1]; ctx.textAlign = 'right'; ctx.fillText(`팀 처치 ${this.scores[1] || 0}`, W - 14, 40 + c.size * 44 + 14); }
    }
    if (!isTouch() && keyHelp) {
      ctx.fillStyle = 'rgba(9,13,24,.8)'; ctx.fillRect(W - 298, H - 116, 282, 100);
      ctx.textAlign = 'left'; ctx.font = '14px Galmuri11, sans-serif'; ctx.fillStyle = '#eee';
      ['A D / ← → 이동  W / ↑ / Space 점프', 'S 발판 내려가기  J 공격 (지구력)', 'K 스킬  I 보조 기술  O 필살 (100%)', 'L 막기 / 직전 입력: 패링', 'E 가드캔슬  T AI 위임  H 숨김'].forEach((t,i) => ctx.fillText(t, W - 288, H - 96 + i * 18));
    }
    if (!isTouch() && !keyHelp) { ctx.fillStyle = 'rgba(9,13,24,.8)'; ctx.fillRect(W - 148, H - 40, 132, 24); ctx.fillStyle = '#eee'; ctx.textAlign = 'left'; ctx.font = '13px Galmuri11, sans-serif'; ctx.fillText('[H 가이드 보기]', W - 140, H - 23); }
    // 플레이어 하단
    const p = this.player;
    const ms = document.querySelector('#mobileStatus');
    if (ms) {
      ms.classList.toggle('hide', !p || !isTouch() || !!document.querySelector('.screen:not(.hide)'));
      if (p && isTouch()) {
        const k = p.skillCd > 0 ? p.skillCd.toFixed(1) + '초' : '사용 가능', a = p.auxMsgT > 0 ? '발동!' : p.skill2Cd > 0 ? p.skill2Cd.toFixed(1) + '초' : '사용 가능';
        ms.innerHTML = `<div class="gauges"><span class="g">지구력 <progress max="100" value="${p.sta}"></progress>${p.tired > 0 ? ' 지침!' : ''}</span><span class="g">가드 <progress class="guardbar" max="${p.stamMax}" value="${p.stam}"></progress></span></div><div>${p.cls.skill.name}: ${k}</div><div class="aux">${p.cls.skill2.name}: ${a}</div><div class="tip">${AUX_HELP[p.cid]}</div>`;
      }
    }
    if (p && !isTouch()) {
      const x = isTouch() ? 170 : 24, y = H - 48; ctx.textAlign = 'left';
      ctx.font = '16px Galmuri11, sans-serif'; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x, y - 38, 370, 72); ctx.fillStyle = '#bff3ff'; ctx.font = '13px Galmuri11, sans-serif'; ctx.fillText('[I] ' + AUX_HELP[p.cid], x + 6, y - 23); ctx.fillStyle = p.tired > 0 ? (Math.floor(this.time * 10) % 2 ? '#ff5a5a' : '#8a2a2a') : '#ffd34a'; ctx.fillRect(x + 6, y - 8, 120 * clamp(p.sta, 0, 100) / 100, 6); ctx.strokeStyle = '#653'; ctx.strokeRect(x + 6, y - 8, 120, 6); ctx.fillStyle = '#ccc'; ctx.font = '12px Galmuri11, sans-serif'; ctx.fillText(p.tired > 0 ? '지구력 (지침!)' : '지구력', x + 134, y - 3); ctx.font = '16px Galmuri11, sans-serif';
      ctx.fillStyle = '#9bd4ff'; ctx.fillRect(x + 6, y + 6, 120 * p.stam / p.stamMax, 6); ctx.strokeStyle = '#345'; ctx.strokeRect(x + 6, y + 6, 120, 6);
      const cd = p.skillCd > 0; ctx.fillStyle = cd ? '#888' : '#ffe27a'; ctx.fillText(`${p.cls.skill.name} ${cd ? p.skillCd.toFixed(1) + 's' : '준비'}`, x + 140, y + 12);
      ctx.fillStyle = '#ccc'; ctx.font = '13px Galmuri11, sans-serif'; ctx.fillText('가드 게이지', x + 6, y + 28);
      if (p.cls.skill2) { const c2 = p.skill2Cd > 0; ctx.font = '13px Galmuri11, sans-serif'; ctx.fillStyle = c2 ? '#888' : '#bff3ff'; ctx.fillText(`[I] ${p.cls.skill2.name} ${p.auxMsgT > 0 ? '발동!' : c2 ? p.skill2Cd.toFixed(1) + 's' : '사용 가능'}`, x + 140, y + 28); }
    }
    if (this.phase === 'intro' || this.msgT > 0 || this.phase === 'roundEnd' || this.over) {
      let m = this.msg; if (this.over && this.resultShown) { m = ''; } else if (this.over) m = this.tie ? '무승부' : (this.win ? '승리!' : '패배...');
      ctx.textAlign = 'center'; ctx.font = 'bold 72px Galmuri11, sans-serif'; ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.fillStyle = this.over ? (this.win ? '#ffe27a' : '#ff8888') : '#fff';
      ctx.strokeText(m, W / 2, H / 2 - 80); ctx.fillText(m, W / 2, H / 2 - 80);
    }
  }
  fmtTime() { const s = Math.max(0, Math.ceil(this.timeLeft)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  bar(ctx, x, y, w, h, f, right) {
    ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    const r = clamp(f.hp / f.maxhp, 0, 1); ctx.fillStyle = f.color;
    if (right) ctx.fillRect(x + w * (1 - r), y, w * r, h); else ctx.fillRect(x, y, w * r, h);
    ctx.font = 'bold 18px Galmuri11, sans-serif'; ctx.textAlign = right ? 'right' : 'left'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fff';
    const tx = right ? x + w : x; ctx.strokeText(`${f.name} · ${f.cls.name}`, tx, y + h + 22, w); ctx.fillText(`${f.name} · ${f.cls.name}`, tx, y + h + 22, w);
  }
  card(ctx, f, x, y, w, h) {
    ctx.globalAlpha = f.dead ? .45 : 1; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = f.color; ctx.fillRect(x, y, 4, h);
    const m = f.meta, img = IMG[f.cid + '/idle'];
    if (img && img.width) { ctx.save(); ctx.beginPath(); ctx.rect(x + 6, y + 2, 34, h - 4); ctx.clip(); ctx.imageSmoothingEnabled = false; const sc = 1.0; ctx.drawImage(img, 0, 0, m.fw, m.fh, x + 6 + 17 - m.cx * sc, y + h - 2 - m.fy * sc, m.fw * sc, m.fh * sc); ctx.restore(); }
    ctx.textAlign = 'left'; ctx.font = (f.isPlayer ? 'bold ' : '') + '13px Galmuri11, sans-serif'; ctx.fillStyle = f.isPlayer ? '#fff36b' : '#fff'; ctx.fillText(f.name, x + 44, y + 15);
    ctx.font = '11px Galmuri11, sans-serif'; ctx.fillStyle = '#bbb'; ctx.fillText(f.cls.name + (this.cfg.rule === 'kill' ? ` · ${f.kills}처치` : ''), x + 44 + 54, y + 15);
    ctx.fillStyle = '#222'; ctx.fillRect(x + 44, y + 22, w - 52, 8); ctx.fillStyle = f.hp / f.maxhp > .35 ? '#58d66b' : '#ff5a5a'; ctx.fillRect(x + 44, y + 22, (w - 52) * clamp(f.hp / f.maxhp, 0, 1), 8);
    ctx.globalAlpha = 1;
  }
}


// ---------- RPG 저장 / 장비 ----------
const SAVE_KEY = 'blazebound.save.v1';
const ITEMS = {
  weapon: [
    { id: 'w1', name: '낡은 검', price: 0, d: '기본 장비', fx: {} },
    { id: 'w2', name: '강철 검', price: 120, d: '공격 +8%', fx: { dmg: .08 } },
    { id: 'w3', name: '마력 강화검', price: 300, d: '공격 +16%', fx: { dmg: .16 } },
    { id: 'w4', name: '용살검', price: 700, d: '공격 +26%, 스킬 대기 -8%', fx: { dmg: .26, cdr: .08 } },
  ],
  armor: [
    { id: 'a1', name: '천 갑옷', price: 0, d: '기본 장비', fx: {} },
    { id: 'a2', name: '가죽 갑옷', price: 120, d: '체력 +10%', fx: { hp: .10 } },
    { id: 'a3', name: '사슬 갑옷', price: 300, d: '체력 +18%, 방어 +4%', fx: { hp: .18, def: .04 } },
    { id: 'a4', name: '판금 갑옷', price: 700, d: '체력 +28%, 방어 +8%', fx: { hp: .28, def: .08 } },
  ],
  charm: [
    { id: 'c1', name: '없음', price: 0, d: '장착 안 함', fx: {} },
    { id: 'c2', name: '바람의 부적', price: 100, d: '이동 속도 +6%', fx: { speed: .06 } },
    { id: 'c3', name: '수호 부적', price: 200, d: '가드 게이지 +25%', fx: { stam: .25 } },
    { id: 'c4', name: '시간의 부적', price: 400, d: '스킬 대기 -15%', fx: { cdr: .15 } },
    { id: 'c5', name: '흡혈 부적', price: 500, d: '준 피해의 6% 회복', fx: { ls: .06 } },
  ],
};
const SLOT_NAME = { weapon: '무기', armor: '방어구', charm: '부적' };
function defSave() { return { level: 1, xp: 0, gold: 0, wins: 0, plays: 0, owned: ['w1', 'a1', 'c1'], eq: { weapon: 'w1', armor: 'a1', charm: 'c1' } }; }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s) return Object.assign(defSave(), s); } catch (e) {} return defSave(); }
function storeSave(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }
const xpNeed = (l) => 60 + l * 40;
function levelMods(level) { const l = level - 1; return { hp: 1 + l * .06, dmg: 1 + l * .05, speed: 1 + l * .01, def: l * .008, cdr: 0, stam: 1, ls: 0 }; }
function rpgMods(s) {
  const m = levelMods(s.level);
  for (const slot of Object.keys(ITEMS)) { const it = ITEMS[slot].find((x) => x.id === s.eq[slot]); if (!it) continue; const f = it.fx; if (f.hp) m.hp += f.hp; if (f.dmg) m.dmg += f.dmg; if (f.speed) m.speed += f.speed; if (f.def) m.def += f.def; if (f.cdr) m.cdr += f.cdr; if (f.stam) m.stam += f.stam; if (f.ls) m.ls += f.ls; }
  return m;
}

// ---------- 앱 ----------
const state = { mode: 'arcade', type: 'duel', size: 2, ffa: 4, rule: 'elim', ai: 1, map: 'random', cls: 'swordsman', save: loadSave() };
let keyHelp = true; try { keyHelp = localStorage.getItem('bb-keyhelp') !== 'off'; } catch(e) {}
function setKeyHelp(v) { keyHelp = !!v; const el = document.querySelector('#keyHelpToggle'); if (el) el.checked = keyHelp; try { localStorage.setItem('bb-keyhelp', keyHelp ? 'on' : 'off'); } catch(e) {} }
let canvas, ctx, fxl, match = null, last = 0, running = false, quitAsk = false;
const $ = (s) => document.querySelector(s);

function resize() {
  const sc = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = W * sc + 'px'; canvas.style.height = H * sc + 'px';
}
function show(id) { if (id) $('#mobileStatus').classList.add('hide'); document.querySelectorAll('.screen').forEach((e) => e.classList.add('hide')); if (id) $(id).classList.remove('hide'); $('#touch').classList.toggle('hide', id !== null || !isTouch()); }
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !window.__touchSeen) { window.__touchSeen = true; if (match && !$('#touch').classList.contains('hide') === false && document.querySelector('.screen:not(.hide)') === null) $('#touch').classList.remove('hide'); } }, true);
function isTouch() { return matchMedia('(pointer:coarse)').matches || window.__touchSeen || new URLSearchParams(location.search).has('touch'); }

function chipGroup(el, opts, get, set) {
  el.innerHTML = '';
  opts.forEach(([v, label]) => { const b = document.createElement('button'); b.className = 'chip' + (get() === v ? ' sel' : ''); b.textContent = label; b.onclick = () => { set(v); chipGroup(el, opts, get, set); refreshSetup(); }; el.appendChild(b); });
}
function ruleText() {
  if (state.rule === 'kill') return '쓰러져도 3초 뒤 부활합니다. 120초 동안 처치 수가 가장 많은 쪽이 승리하고, 같으면 무승부입니다. 타격 정지 중에는 경기 시간도 멈춰 실제 시간은 더 걸립니다.';
  if (state.type === 'duel') return '체력이 먼저 0이 되면 그 라운드를 집니다. 먼저 2라운드를 이기면 승리합니다(최대 3라운드).';
  return state.type === 'team' ? '한 번 쓰러지면 탈락합니다. 한 팀만 남을 때까지 이어지며, 마지막 생존 팀이 승리합니다. 내가 먼저 탈락하면 관전한 뒤 결과가 나옵니다.' : '한 번 쓰러지면 탈락합니다. 마지막 생존자 한 명이 승리합니다. 내가 먼저 탈락하면 관전한 뒤 결과가 나옵니다.';
}
function refreshSetup() {
  if ($('#ruleDesc')) $('#ruleDesc').textContent = ruleText();
  $('#sizeRow').classList.toggle('hide', state.type === 'duel');
  const opts = state.type === 'team' ? [[2, '2 : 2'], [3, '3 : 3'], [4, '4 : 4']] : [[3, '3명'], [4, '4명'], [5, '5명'], [6, '6명'], [7, '7명'], [8, '8명']];
  $('#sizeLabel').textContent = state.type === 'team' ? '팀 인원' : '참가 인원';
  const get = () => (state.type === 'team' ? state.size : state.ffa), set = (v) => { if (state.type === 'team') state.size = v; else state.ffa = v; };
  chipGroup($('#sizeChips'), opts, get, set);
}
function buildSetup() {
  chipGroup($('#typeChips'), [['duel', '결투 1 : 1'], ['team', '팀 대난투'], ['ffa', '개인 대난투']], () => state.type, (v) => { state.type = v; refreshSetup(); if (v === 'team' && state.size < 2) state.size = 2; if (v === 'ffa' && state.ffa < 3) state.ffa = 4; });
  chipGroup($('#ruleChips'), [['elim', '탈락식'], ['kill', '부활 처치전']], () => state.rule, (v) => { state.rule = v; refreshSetup(); });
  chipGroup($('#aiChips'), [[0, '쉬움'], [1, '보통'], [2, '어려움']], () => state.ai, (v) => { state.ai = v; });
  chipGroup($('#mapChips'), [['random', '무작위'], ...MAPS.map((m) => [m.id, m.name])], () => state.map, (v) => { state.map = v; });
  refreshSetup();
}
function setAuto(v) { // 위임: 내 캐릭터 조작을 AI에 맡기는 토글(PC 키 T, 버튼)
  if (!match || !match.player) return; const p = match.player, on = v === undefined ? !p.ai : v;
  if (on) p.ai = { t: 0, lvl: Math.max(1, state.ai), dir: 0, think: 0 }; else { p.ai = null; for (const k of Object.keys(ctrlP1)) if (k !== 'pressed') ctrlP1[k] = 0; ctrlP1.pressed = {}; }
  const b = $('#auto'); b.classList.toggle('on', !!on); b.textContent = on ? '위임 중' : '위임';
}
const PBOX = {};
function drawPortrait(cv, cid, maxSc) {
  const m = SPRITE_META[cid], img = IMG[cid + '/idle']; if (!img || !img.width || !m) return;
  let b = PBOX[cid];
  if (!b) { // 첫 프레임의 불투명 영역을 구해 머리/무기가 잘리지 않게 맞춘다
    b = { x0: 0, y0: 0, x1: m.fw, y1: m.fh };
    try { const t = document.createElement('canvas'); t.width = m.fw; t.height = m.fh; const q = t.getContext('2d'); q.drawImage(img, 0, 0, m.fw, m.fh, 0, 0, m.fw, m.fh); const p = q.getImageData(0, 0, m.fw, m.fh).data; let x0 = m.fw, y0 = m.fh, x1 = 0, y1 = 0; for (let y = 0; y < m.fh; y++) for (let x = 0; x < m.fw; x++) if (p[(y * m.fw + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 >= x0) b = { x0, y0, x1: x1 + 1, y1: y1 + 1 }; } catch (e) { /* 읽기 불가 시 전체 프레임 */ }
    PBOX[cid] = b;
  }
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
  const sc = Math.min((cv.width - 10) / bw, (cv.height - 8) / bh, maxSc || 2.4);
  x.drawImage(img, b.x0, b.y0, bw, bh, Math.round((cv.width - bw * sc) / 2), Math.round(cv.height - 4 - bh * sc), Math.round(bw * sc), Math.round(bh * sc));
}
function buildSelect() {
  const g = $('#charGrid'); g.innerHTML = '';
  CLASS_IDS.forEach((cid) => {
    const c = CLASSES[cid], m = SPRITE_META[cid];
    const d = document.createElement('div'); d.className = 'card' + (state.cls === cid ? ' sel' : ''); d.onclick = () => { state.cls = cid; buildSelect(); };
    const cv = document.createElement('canvas'); cv.width = 120; cv.height = 120; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    drawPortrait(cv, cid, 2.4);
    d.appendChild(cv);
    const stars = Object.entries(c.stats).map(([k, v]) => `<div class="st"><span>${k}</span><i style="width:${v * 18}px"></i></div>`).join('');
    d.insertAdjacentHTML('beforeend', `<h3>${c.name}</h3><p>${c.desc}</p>${stars}<p class="sk">스킬: ${c.skill.name} / ${c.skill2.name}</p>`);
    g.appendChild(d);
  });
}

let gearSlot = 'weapon';
const GEAR_LBL = { hp: '체력', dmg: '공격', speed: '이동', def: '방어', cdr: '스킬 대기', stam: '가드', ls: '흡혈' };
function gearDelta(s, slot, it) {
  const m0 = rpgMods(s), m1 = rpgMods({ ...s, eq: { ...s.eq, [slot]: it.id } }); const out = [];
  const X = (v) => 'x' + v.toFixed(2), P = (v) => Math.round(v * 100) + '%', C = (v) => (v > 0 ? '-' : '') + Math.round(v * 100) + '%';
  const F = { hp: X, dmg: X, speed: X, stam: X, def: P, ls: P, cdr: C };
  for (const k of Object.keys(GEAR_LBL)) { if (Math.abs((m1[k] || 0) - (m0[k] || 0)) < 1e-6) continue; out.push(`${GEAR_LBL[k]} ${F[k](m0[k] || 0)}→${F[k](m1[k] || 0)}`); }
  return out.length ? out.join(' · ') : '변화 없음';
}
function buildGear() {
  const s = state.save; const el = $('#gearBody'); el.innerHTML = '';
  $('#gearInfo').textContent = `Lv.${s.level} · 골드 ${s.gold}G`;
  const left = document.createElement('div'); left.className = 'gv-left';
  const cv = document.createElement('canvas'); cv.width = 110; cv.height = 110; cv.className = 'gv-pic';
  drawPortrait(cv, state.cls, 2.2);
  left.appendChild(cv);
  const slots = document.createElement('div'); slots.className = 'gv-slots';
  for (const slot of Object.keys(ITEMS)) {
    const cur = ITEMS[slot].find((x) => x.id === s.eq[slot]);
    const b = document.createElement('button'); b.className = 'slot' + (slot === gearSlot ? ' on' : '');
    b.innerHTML = `<span>${SLOT_NAME[slot]}</span><b>${cur ? cur.name : '-'}</b>`;
    b.onclick = () => { gearSlot = slot; buildGear(); }; slots.appendChild(b);
  }
  left.appendChild(slots); el.appendChild(left);
  const col = document.createElement('div'); col.className = 'gv-list';
  ITEMS[gearSlot].forEach((it) => {
    const slot = gearSlot, own = it.price === 0 || s.owned.includes(it.id), eq = s.eq[slot] === it.id;
    const d = document.createElement('div'); d.className = 'item' + (eq ? ' eq' : '') + (own ? '' : ' lock');
    d.innerHTML = `<div class="it-t"><b>${it.name}</b><span>${it.d}</span><em>${eq ? '현재 장착' : '장착 시 ' + gearDelta(s, slot, it)}</em></div>`;
    const b = document.createElement('button'); b.className = 'chip';
    if (eq) { b.textContent = '장착 중'; b.disabled = true; }
    else if (own) { b.textContent = '장착'; b.onclick = () => { s.eq[slot] = it.id; storeSave(s); buildGear(); }; }
    else { b.textContent = `${it.price}G 구매`; b.disabled = s.gold < it.price; b.onclick = () => { s.gold -= it.price; s.owned.push(it.id); s.eq[slot] = it.id; storeSave(s); play('coin', .8); buildGear(); }; }
    d.appendChild(b); col.appendChild(d);
  });
  el.appendChild(col);
  const mm = rpgMods(s); $('#gearStat').textContent = `체력 x${mm.hp.toFixed(2)} · 공격 x${mm.dmg.toFixed(2)} · 이동 x${mm.speed.toFixed(2)} · 방어 ${(mm.def * 100).toFixed(0)}% · 스킬 대기 ${mm.cdr > 0 ? '-' : ''}${(mm.cdr * 100).toFixed(0)}%`;
}
function enemyIntro(m) {
  if (state.mode !== 'rpg') return; const dev = /[?&]vndev=1\b/.test(location.search);
  import('./vn.js?v=b45').then((v) => {
    if (!dev && !v.VN_ENEMY_LIVE) return;
    const ids = m.fighters.filter((f) => f !== m.player).map((f) => f.cid), names = {}; for (const id of CLASS_IDS) names[id] = CLASSES[id].name;
    const sc = v.enemyScene(ids, names, ids.length > 1); if (!sc) return;
    quitAsk = true; releaseAllTouch();
    v.playScene(sc, () => { quitAsk = false; last = performance.now(); });
  }).catch(() => {});
}
function startMatch() {
  const map = state.map === 'random' ? MAPS[Math.floor(Math.random() * MAPS.length)].id : state.map;
  const cfg = {
    type: state.type, size: state.type === 'team' ? state.size : state.ffa, rule: state.rule, ai: state.ai, enemyClass: state.enemyClass, map, playerClass: state.cls, killTime: 120,
    mods: state.mode === 'rpg' ? rpgMods(state.save) : { hp: 1, dmg: 1, speed: 1, def: 0 }, aiMods: state.mode === 'rpg' ? levelMods(Math.max(1, state.save.level + state.ai - 1)) : null, playerName: state.mode === 'rpg' ? `Lv.${state.save.level}` : '나',
  };
  fxl.clear(); match = new Match(cfg, fxl); { const b2 = document.querySelector('#touch [data-act=skill2]'); b2.classList.toggle('hide', !match.player.cls.skill2); b2.textContent = match.player.cls.skill2 ? match.player.cls.skill2.name : ''; } if (window.BOT) match.player.ai = { t: 0, lvl: 1, dir: 0, think: 0 }; match.onEnd = endMatch; enemyIntro(match); show(null); $('#pause').classList.remove('hide'); $('#auto').classList.remove('hide'); setAuto(false);
}
function endMatch(m) {
  m.resultShown = true;
  let html = '';
  if (state.mode === 'rpg') {
    const s = state.save; const gain = Math.round((m.win ? 60 : 25) + m.player.kills * 12 + (state.ai * 15)); const gold = Math.round(gain * .8);
    s.xp += gain; s.gold += gold; s.plays++; if (m.win) s.wins++; let up = 0;
    while (s.xp >= xpNeed(s.level)) { s.xp -= xpNeed(s.level); s.level++; up++; }
    storeSave(s); html = `<p>경험치 +${gain} · 골드 +${gold}</p>${up ? `<p class="up">레벨 업! Lv.${s.level}</p>` : `<p>Lv.${s.level} (${s.xp}/${xpNeed(s.level)})</p>`}`;
  }
  $('#resTitle').textContent = m.tie ? '무승부' : (m.win ? '승리!' : '패배...');
  $('#resBody').innerHTML = `<p>처치 ${m.player.kills} · 피해량 ${Math.round(m.player.dmgDealt)}</p>` + html;
  show('#result');
}
function loop(t) {
  const dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
  if (match) {
    if (!quitAsk) match.update(dt); if (!quitAsk && match.spectating) { match.update(dt); match.update(dt); } ctx.clearRect(0, 0, W, H); match.draw(ctx);
  }
  requestAnimationFrame(loop);
}

async function boot() {
  canvas = $('#c'); ctx = canvas.getContext('2d'); canvas.width = W; canvas.height = H; fxl = new FxLayer(W / 2, H / 2);
  addEventListener('resize', resize); resize(); bindTouch();
  await loadAssets((p) => { $('#loadbar').style.width = (p * 100) + '%'; });
  buildSetup(); buildSelect();
  const kh = $('#keyHelpToggle'); kh.checked = keyHelp; kh.onchange = () => setKeyHelp(kh.checked);
  $('#optionsOpen').onclick = () => $('#optionsPanel').classList.remove('hide');
  $('#optionsClose').onclick = () => $('#optionsPanel').classList.add('hide');
  $('#btnRpg').onclick = () => { state.mode = 'rpg'; $('#toGear').classList.remove('hide'); $('#modeName').textContent = 'RPG 모드'; $('#modeDesc').textContent = `성장한 능력치가 적용됩니다 · Lv.${state.save.level}`; show('#setup'); };
  $('#btnArcade').onclick = () => { state.mode = 'arcade'; $('#toGear').classList.add('hide'); $('#modeName').textContent = '아케이드 모드'; $('#modeDesc').textContent = '육성 보정 없이 캐릭터 기본 성능으로 겨룹니다'; show('#setup'); };
  $('#toSelect').onclick = () => { buildSelect(); show('#select'); };
  $('#backTitle').onclick = () => show('#title'); $('#backSetup').onclick = () => show('#setup');
  $('#go').onclick = () => { const dev = /[?&]vndev=1\b/.test(location.search); if (state.mode === 'rpg' && (dev || !state.save.vnIntro)) { import('./vn.js?v=b45').then((m) => { if (!dev && !m.VN_LIVE) return startMatch(); show(null); m.playScene(m.INTRO, () => { if (!dev) { state.save.vnIntro = 1; storeSave(state.save); } startMatch(); }); }).catch(() => startMatch()); } else if (dev) { show(null); import('./vn.js?v=b45').then((m) => m.playScene(m.INTRO, startMatch)).catch(() => startMatch()); } else startMatch(); }; $('#toGear').onclick = () => { buildGear(); show('#gear'); }; $('#gearBack').onclick = () => { $('#modeDesc').textContent = `성장한 능력치가 적용됩니다 · Lv.${state.save.level}`; show('#setup'); };
  $('#again').onclick = startMatch; $('#toMenu').onclick = () => { match = null; ctx.clearRect(0, 0, W, H); show('#title'); };
  $('#auto').onclick = () => setAuto(); $('#pause').onclick = () => { if (!match || quitAsk) return; quitAsk = true; releaseAllTouch(); $('#quitAsk').classList.remove('hide'); };
  $('#quitNo').onclick = () => { quitAsk = false; $('#quitAsk').classList.add('hide'); last = performance.now(); };
  $('#quitYes').onclick = () => { quitAsk = false; $('#quitAsk').classList.add('hide'); $('#pause').classList.add('hide'); $('#auto').classList.add('hide'); match = null; ctx.clearRect(0, 0, W, H); show('#title'); };
  $('#load').classList.add('hide'); show('#title'); requestAnimationFrame(loop);
  const q = new URLSearchParams(location.search);
  window.DEBUG = q.has('debug'); window.BOT = q.has('bot');
  window.__ctl = () => { const o = {}; for (const k of Object.keys(ctrlP1)) if (k !== 'pressed') o[k] = ctrlP1[k]; return o; };
  window.__bk = { plats: () => PLATFORMS, state, startMatch, get match() { return match; }, CLASSES, CLASS_IDS };
  if (q.has('auto')) { Object.assign(state, { type: q.get('type') || 'duel', size: +(q.get('size') || 2), ffa: +(q.get('ffa') || 4), cls: q.get('cls') || 'swordsman', ai: +(q.get('ai') || 1), map: q.get('map') || 'random', rule: q.get('rule') || 'elim', mode: q.get('mode') || 'arcade' }); startMatch(); }
}
boot();
