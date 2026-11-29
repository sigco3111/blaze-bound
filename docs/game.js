// 기사단 난투: 2D 대전 (1:1 / 팀 대난투 / 개인 대난투)
import { SPRITE_META } from './meta.js';
import { FxLayer } from './fxlayer.js';

const W = 1280, H = 720, GROUND = 585, S = 3.1, GRAV = 2300, RK = 1.3;
const PLATFORMS = [{ x: 170, w: 320, y: 440 }, { x: 790, w: 320, y: 440 }];
const WALL_L = 50, WALL_R = W - 50;
const TEAM_COL = ['#4aa3ff', '#ff5a5a', '#5fd36b', '#ffd34a', '#c07bff', '#ff9a3c', '#3fe0d0', '#ff7bc0'];
const MAPS = [
  { id: 'forest', name: '숲 공터' }, { id: 'canopy', name: '늪지 유적' }, { id: 'grotto', name: '수정 동굴' },
  { id: 'hollow', name: '보랏빛 황무지' }, { id: 'kiln', name: '용암 분지' }, { id: 'mesa', name: '사막 폐허' },
  { id: 'sodium', name: '성채 광장' }, { id: 'tundra', name: '설원' },
];
const NAMES = ['레온', '미라', '카이', '엘사', '볼트', '니나', '로건', '사샤', '진', '하루', '테오', '리아'];

// ---------- 클래스 정의 ----------
const CLASSES = {
  knight: {
    name: '기사', desc: '단단하고 묵직한 근접. 방패 돌진은 맞아도 밀리지 않는다.', hp: 1150, speed: 290, jump: 880,
    stats: { 체력: 5, 공격: 3, 속도: 2, 사거리: 2 }, kiter: false,
    atk: [
      { a: 'atk1', f: [2, 4], dmg: 34, reach: 110, kb: [320, -120], stun: .34, lunge: 150, rate: .062 },
      { a: 'atk2', f: [3, 5], dmg: 46, reach: 120, kb: [520, -240], stun: .45, lunge: 170, rate: .066 },
    ],
    skill: { name: '방패 돌진', cd: 6.5 },
  },
  swordsman: {
    name: '검사', desc: '3연타 콤보와 검기. 균형 잡힌 만능형.', hp: 950, speed: 330, jump: 900,
    stats: { 체력: 3, 공격: 4, 속도: 4, 사거리: 3 }, kiter: false,
    atk: [
      { a: 'atk1', f: [3, 4], dmg: 24, reach: 115, kb: [240, -80], stun: .3, lunge: 140, rate: .055 },
      { a: 'atk2', f: [3, 4], dmg: 26, reach: 120, kb: [260, -90], stun: .3, lunge: 150, rate: .055 },
      { a: 'atk3', f: [4, 6], dmg: 40, reach: 135, kb: [520, -260], stun: .42, lunge: 190, rate: .058 },
    ],
    skill: { name: '검기', cd: 5 },
  },
  spearman: {
    name: '창병', desc: '긴 사거리로 거리를 지키는 찌르기. 창 투척은 관통한다.', hp: 900, speed: 340, jump: 940,
    stats: { 체력: 3, 공격: 3, 속도: 4, 사거리: 5 }, kiter: true,
    atk: [
      { a: 'atk1', f: [2, 3], dmg: 20, reach: 175, kb: [220, -60], stun: .28, lunge: 80, rate: .055 },
      { a: 'atk2', f: [2, 3], dmg: 22, reach: 185, kb: [240, -70], stun: .28, lunge: 80, rate: .055 },
      { a: 'atk3', f: [3, 5], dmg: 36, reach: 200, kb: [480, -220], stun: .4, lunge: 120, rate: .058 },
    ],
    skill: { name: '창 투척', cd: 5.5 },
  },
  brawler: {
    name: '격투가', desc: '빠른 주먹 연타. 승천권으로 공중의 적을 끌어내린다.', hp: 1000, speed: 360, jump: 920,
    stats: { 체력: 4, 공격: 4, 속도: 5, 사거리: 1 }, kiter: false,
    atk: [
      { a: 'atk1', f: [2, 3], dmg: 22, reach: 90, kb: [200, -60], stun: .26, lunge: 160, rate: .048 },
      { a: 'atk2', f: [3, 4], dmg: 34, reach: 100, kb: [480, -220], stun: .38, lunge: 190, rate: .052 },
    ],
    skill: { name: '승천권', cd: 7 },
  },
  mage: {
    name: '마법사', desc: '마력탄 연사와 폭발하는 화염구. 몸은 약하다.', hp: 780, speed: 300, jump: 900,
    stats: { 체력: 1, 공격: 5, 속도: 3, 사거리: 5 }, kiter: true,
    atk: [{ a: 'atk1', f: [4, 4], dmg: 14, reach: 0, kb: [140, -40], stun: .22, lunge: 0, rate: .055, bolt: true }],
    skill: { name: '화염구', cd: 6 },
  },
  assassin: {
    name: '암살자', desc: '순식간에 적 뒤로 이동한다. 연타는 빠르지만 약하다.', hp: 820, speed: 400, jump: 980,
    stats: { 체력: 2, 공격: 4, 속도: 5, 사거리: 2 }, kiter: false,
    atk: [
      { a: 'atk1', f: [1, 2], dmg: 18, reach: 90, kb: [160, -50], stun: .22, lunge: 220, rate: .05 },
      { a: 'atk2', f: [1, 2], dmg: 20, reach: 95, kb: [180, -60], stun: .24, lunge: 220, rate: .05 },
      { a: 'atk1', f: [1, 2], dmg: 28, reach: 100, kb: [420, -200], stun: .36, lunge: 240, rate: .055 },
    ],
    skill: { name: '그림자 이동', cd: 5.5 },
  },
};
const CLASS_IDS = Object.keys(CLASSES);

// ---------- 에셋 ----------
const IMG = {};
function loadImg(src) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(i); i.src = src; }); }
async function loadAssets(onProg) {
  const jobs = [];
  for (const cid of CLASS_IDS) for (const a of Object.keys(SPRITE_META[cid].anims)) jobs.push(loadImg(`assets/spr/${cid}/${a}.png`).then((i) => { IMG[cid + '/' + a] = i; }));
  for (const m of MAPS) jobs.push(loadImg(`assets/bg/${m.id}.jpg`).then((i) => { IMG['bg/' + m.id] = i; }));
  jobs.push(loadImg('assets/spr/fx/spear.png').then((i) => { IMG.spear = i; }));
  let n = 0; jobs.forEach((j) => j.then(() => onProg && onProg(++n / jobs.length)));
  await Promise.all(jobs);
}

// ---------- 입력 ----------
const KEYS = {};
const touchHeld = {};
const ctrlP1 = { left: 0, right: 0, jump: 0, down: 0, atk: 0, skill: 0, guard: 0, dash: 0, pressed: {} };
const KEYMAP = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'jump', ArrowUp: 'jump', Space: 'jump',
  KeyS: 'down', ArrowDown: 'down', KeyJ: 'atk', KeyZ: 'atk', KeyK: 'skill', KeyX: 'skill', KeyL: 'guard', KeyC: 'guard',
  ShiftLeft: 'dash', ShiftRight: 'dash', KeyU: 'dash', KeyV: 'dash',
};
function setAct(act, v) {
  if (v && !ctrlP1[act]) ctrlP1.pressed[act] = true;
  ctrlP1[act] = v ? 1 : 0;
}
addEventListener('keydown', (e) => {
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
function bindTouch() {
  document.querySelectorAll('#touch [data-act]').forEach((b) => {
    const act = b.dataset.act;
    const on = (e) => { e.preventDefault(); touchHeld[act] = 1; setAct(act, true); b.classList.add('on'); };
    const off = (e) => { e.preventDefault(); touchHeld[act] = 0; const still = Object.keys(KEYMAP).some((k) => KEYMAP[k] === act && KEYS[k]); if (!still) setAct(act, false); b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}

// ---------- 유틸 ----------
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
    this.ground = true; this.guardT = 0; this.stam = 100; this.dashCd = 0; this.dashT = 0; this.skillCd = 0;
    this.inv = 0; this.stun = 0; this.armor = false; this.dropT = 0; this.queued = false; this.atkIdx = 0; this.hitSet = new Set();
    this.dead = false; this.kills = 0; this.deaths = 0; this.respawn = 0; this.sk = null; this.after = [];
    this.ai = opt.ai || null; this.flash = 0; this.lastHitBy = null; this.dmgDealt = 0;
    this.ctrl = opt.ctrl || { left: 0, right: 0, jump: 0, down: 0, atk: 0, skill: 0, guard: 0, dash: 0, pressed: {} };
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
    this.cfg = cfg; this.fx = fx; this.fighters = []; this.proj = []; this.parts = []; this.texts = []; this.rings = [];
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
      if (kind !== 'p') { const pool = CLASS_IDS.filter((x) => !used.has(x)); cid = (pool.length ? pool : CLASS_IDS)[Math.floor(Math.random() * (pool.length ? pool.length : CLASS_IDS.length))]; used.add(cid); if (used.size >= CLASS_IDS.length) used.clear(); }
      const teamSide = c.type === 'ffa' ? -1 : team;
      const color = c.type === 'ffa' ? TEAM_COL[i % 8] : TEAM_COL[team];
      const x = c.type === 'ffa' ? 200 + (i + .5) * (W - 400) / n : (team === 0 ? 260 + (i % 4) * 70 : W - 260 - (i % 4) * 70);
      const f = new Fighter(cid, c.type === 'ffa' ? i : team, {
        name: kind === 'p' ? (c.playerName || '나') : nm[ni++ % nm.length], player: kind === 'p', color,
        x, face: x < W / 2 ? 1 : -1, mods: kind === 'p' || c.type === 'team' && team === 0 ? c.mods : { hp: 1, dmg: 1, speed: 1, def: 0 },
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
    this.fx.add({ k: big ? 'boss' : 'hit', x: x / 2, y: y / 2, flip: face < 0 });
    for (let i = 0; i < (big ? 14 : 7); i++) this.parts.push({ x, y, vx: rnd(-1, 1) * 260 + face * 160, vy: rnd(-380, 60), life: rnd(.25, .5), t: 0, c: Math.random() < .5 ? '#fff' : '#ffd36b', s: rnd(2, 5) });
  }
  text(x, y, s, c = '#fff', big = false) { this.texts.push({ x, y, s, c, t: 0, big }); }
  puff(x, y, n = 6, c = '#ddd') { for (let i = 0; i < n; i++) this.parts.push({ x: x + rnd(-14, 14), y, vx: rnd(-90, 90), vy: rnd(-90, -10), life: rnd(.3, .6), t: 0, c, s: rnd(3, 7), soft: 1 }); }

  // --- 피해 ---
  hurt(t, a, dmg, kb, stun, o = {}) {
    if (t.dead || t.inv > 0) return false;
    dmg *= (a ? a.mods.dmg : 1) * (1 - Math.min(.5, t.mods.def));
    const dir = a ? sgn(t.x - a.x) : 1;
    const front = a && t.face === -dir;
    const px = t.x, py = t.y - t.hh * .55;
    if (t.state === 'guard' && front && !o.unblockable) {
      if (t.guardT < .16) {
        this.text(px, t.top - 10, '완벽 방어!', '#7fe9ff', true); this.hitstop = Math.max(this.hitstop, .09);
        if (a && !a.armor) { a.stun = .5; a.state = 'hit'; a.t = 0; a.vx = -dir * 220; this.cancelSkill(a); }
        this.rings.push({ x: px + t.face * 30, y: py, t: 0, c: '#7fe9ff' }); t.stam = Math.min(100, t.stam + 25);
        return false;
      }
      t.stam -= dmg * .9; dmg *= .12; t.vx += dir * 140;
      this.rings.push({ x: px + t.face * 30, y: py, t: 0, c: '#9bd4ff' }); this.spark(px + t.face * 36, py, -dir, false);
      if (t.stam <= 0) { t.stam = 0; t.state = 'hit'; t.t = 0; t.stun = 1.0; this.text(px, t.top - 10, '가드 브레이크!', '#ff9a3c', true); t.vx = dir * 260; }
      t.hp -= dmg; this.afterHit(t, a, dmg);
      return true;
    }
    t.hp -= dmg; t.flash = .12;
    this.text(px + rnd(-14, 14), t.top - 4, String(Math.round(dmg)), a && a.isPlayer ? '#fff7a8' : '#ffb0b0', dmg > 35);
    this.spark(px, py, dir, dmg > 35);
    if (!t.armor) {
      t.state = 'hit'; t.t = 0; t.stun = stun; this.cancelSkill(t); t.vx = dir * kb[0]; t.vy = kb[1]; if (kb[1] < -150) t.ground = false;
    }
    this.hitstop = Math.max(this.hitstop, dmg > 35 ? .07 : .04); this.shake = Math.max(this.shake, dmg > 35 ? 8 : 3);
    if (a) { a.dmgDealt += dmg; t.lastHitBy = a; }
    this.afterHit(t, a, dmg);
    return true;
  }
  afterHit(t, a) {
    if (t.hp <= 0 && !t.dead) {
      t.hp = 0; t.dead = true; t.state = 'dead'; t.t = 0; t.deaths++; t.setAnim('death', false);
      t.vx = (a ? sgn(t.x - a.x) : 1) * 300; t.vy = -380; t.ground = false;
      const k = a || t.lastHitBy; if (k && k !== t) { k.kills++; this.addScore(k); }
      this.puff(t.x, t.y - 20, 12); this.shake = 12; this.hitstop = .12;
      if (this.cfg.rule === 'kill') t.respawn = 3;
      this.text(t.x, t.top - 30, 'KO', '#ff5a5a', true);
    }
  }
  addScore(k) { const key = this.cfg.type === 'ffa' ? k.team : k.team; this.scores[key] = (this.scores[key] || 0) + 1; }
  cancelSkill(f) { if (f.sk) { f.sk = null; f.armor = false; } }

  // --- 업데이트 ---
  update(dt) {
    this.phaseT += dt;
    if (this.hitstop > 0) { this.hitstop -= dt; this.fx.update(0); return; }
    this.time += dt;
    if (this.phase === 'intro') { if (this.phaseT > 1.4) { this.phase = 'fight'; this.phaseT = 0; this.msg = '시작!'; this.msgT = .7; } }
    const active = this.phase === 'fight';
    for (const f of this.fighters) this.updateFighter(f, dt, active);
    this.updateProj(dt);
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
  endMatchKill() {
    let best = -1, bt = null, tie = false;
    for (const k of Object.keys(this.scores)) { if (this.scores[k] > best) { best = this.scores[k]; bt = +k; tie = false; } else if (this.scores[k] === best) tie = true; }
    this.finish(!tie && bt === this.player.team, tie);
  }
  nextRound() {
    if (this.over) return;
    this.round++; this.fighters.forEach((f) => this.respawnFighter(f, true)); this.proj = []; this.startRoundBanner();
  }
  respawnFighter(f, full) {
    f.dead = false; f.hp = f.maxhp; f.state = 'idle'; f.stam = 100; f.stun = 0; f.inv = 1.4; f.vx = f.vy = 0; f.sk = null; f.armor = false;
    f.x = full ? f.spawnX : rnd(200, W - 200); f.y = full ? GROUND : 120; f.ground = false; f.skillCd = 0;
    this.puff(f.x, f.y, 8, '#fff');
  }
  finish(win, tie) {
    this.over = true; this.win = !!win; this.tie = !!tie; this.phase = 'over'; this.phaseT = 0;
    setTimeout(() => this.onEnd && this.onEnd(this), 1800);
  }

  // --- 전투원 ---
  updateFighter(f, dt, active) {
    f.t += dt; f.at += dt; if (f.flash > 0) f.flash -= dt; if (f.inv > 0) f.inv -= dt; if (f.skillCd > 0) f.skillCd -= dt; if (f.dashCd > 0) f.dashCd -= dt;
    if (f.dropT > 0) f.dropT -= dt;
    if (!f.dead && f.state !== 'guard' && f.stam < 100) f.stam = Math.min(100, f.stam + 14 * dt);
    const I = this.input(f, dt, active);
    const sp = f.cls.speed * f.mods.speed;
    if (f.dead) { /* 물리만 */ }
    else if (f.state === 'hit') {
      f.setAnim('hit'); if (f.t >= f.stun) { f.state = 'idle'; f.t = 0; }
    } else if (f.state === 'dash') {
      f.vx = f.face * 720; f.setAnim('run'); f.inv = Math.max(f.inv, .05);
      if (Math.random() < .5) f.after.push({ x: f.x, y: f.y, face: f.face, a: f.anim, at: f.at, t: 0 });
      if (f.t > .2) { f.state = 'idle'; f.t = 0; f.vx *= .3; }
    } else if (f.state === 'atk') {
      this.doAttack(f, dt, I);
    } else if (f.state === 'skill') {
      this.doSkill(f, dt, I);
    } else if (f.state === 'guard') {
      f.setAnim('idle'); f.guardT += dt; f.vx *= Math.exp(-10 * dt); f.stam -= 6 * dt;
      if (!I.guard || f.stam <= 0) { f.state = 'idle'; f.t = 0; f.guardT = 0; }
    } else {
      // idle / run / air
      if (I.guard && f.ground && f.stam > 8) { f.state = 'guard'; f.t = 0; f.guardT = 0; }
      else if (I.dash && f.dashCd <= 0) { f.state = 'dash'; f.t = 0; f.dashCd = .75; f.face = I.dir || f.face; this.puff(f.x, f.y, 4); }
      else if (I.skill && f.skillCd <= 0) this.startSkill(f, I);
      else if (I.atk) this.startAttack(f, 0);
      else {
        const dir = I.dir;
        if (dir) f.face = dir;
        const tv = dir * sp; const ac = f.ground ? 3200 : 1500;
        if (f.vx < tv) f.vx = Math.min(tv, f.vx + ac * dt); else if (f.vx > tv) f.vx = Math.max(tv, f.vx - ac * dt);
        if (I.jump && f.ground) {
          if (I.down) { f.dropT = .25; f.ground = false; f.y += 4; } else { f.vy = -f.cls.jump; f.ground = false; this.puff(f.x, f.y, 4); }
        }
        if (!f.ground) f.setAnim(f.vy < 0 ? 'jump' : 'fall'); else f.setAnim(Math.abs(f.vx) > 30 ? 'run' : 'idle');
      }
    }
    // 물리
    if (!['dash', 'guard'].includes(f.state) || f.dead) {
      if (f.state !== 'idle' || f.dead) { f.vx *= Math.exp(-(f.ground ? 7 : 1.2) * dt); }
    }
    if (f.state === 'dash') f.vy = 0; else f.vy += GRAV * dt;
    if (f.state === 'skill' && f.sk && f.sk.noGrav) f.vy = 0;
    const py = f.y; f.x += f.vx * dt; f.y += f.vy * dt;
    f.x = clamp(f.x, WALL_L, WALL_R);
    let landed = false;
    if (f.y >= GROUND) { f.y = GROUND; landed = true; }
    else if (f.vy >= 0 && f.dropT <= 0) for (const p of PLATFORMS) if (f.x > p.x && f.x < p.x + p.w && py <= p.y + 6 && f.y >= p.y) { f.y = p.y; landed = true; }
    if (landed) { if (!f.ground && f.vy > 500) this.puff(f.x, f.y, 4); f.ground = true; f.vy = 0; } else f.ground = false;
    if (f.dead && f.ground) f.vx *= .9;
    // 애니메이션
    f.after = f.after.filter((a) => (a.t += dt) < .22);
  }
  input(f, dt, active) {
    const I = { dir: 0, jump: 0, down: 0, atk: 0, skill: 0, guard: 0, dash: 0 };
    if (!active || f.dead) return I;
    if (f.ai) { this.runAI(f, dt, I); return I; }
    const c = f.ctrl;
    I.dir = (c.right ? 1 : 0) - (c.left ? 1 : 0); I.down = c.down; I.guard = c.guard;
    I.jump = c.pressed.jump; I.atk = c.pressed.atk; I.skill = c.pressed.skill; I.dash = c.pressed.dash;
    if (c.pressed.atk) f.bufAtk = .18; if (f.bufAtk > 0) { f.bufAtk -= dt; if (f.state === 'atk') { I.atk = true; } }
    return I;
  }
  startAttack(f, idx) {
    const cls = f.cls, a = cls.atk[idx % cls.atk.length];
    f.state = 'atk'; f.atkIdx = idx; f.t = 0; f.queued = false; f.hitSet = new Set(); f.setAnim(a.a, false); f.at = 0; f.fired = false;
    if (a.lunge && f.ground) f.vx = f.face * a.lunge * 1.6;
    f.bufAtk = 0;
  }
  doAttack(f, dt, I) {
    const a = f.cls.atk[f.atkIdx], n = f.frameCount(a.a), dur = n * a.rate;
    f.setAnim(a.a, false); f.at = f.t;
    const fi = Math.floor(f.t / a.rate);
    if (I.atk && f.t > dur * .3) f.queued = true;
    if (a.bolt) {
      if (fi >= a.f[0] && !f.fired) { f.fired = true; this.fireProj(f, { kind: 'bolt', speed: 640, dmg: a.dmg, kb: a.kb, stun: a.stun, life: .8, r: 14, x: f.x + f.face * 80, y: f.y - f.hh * .55 }); }
    } else if (fi >= a.f[0] && fi <= a.f[1]) {
      const bx = f.face > 0 ? { l: f.x + f.hw * .1, r: f.x + f.hw / 2 + a.reach * RK } : { l: f.x - f.hw / 2 - a.reach * RK, r: f.x - f.hw * .1 };
      for (const o of this.enemiesOf(f)) {
        if (f.hitSet.has(o.id)) continue; const b = o.box();
        if (bx.r > b.l && bx.l < b.r && f.y > b.t - 10 && f.y - f.hh * 1.15 < b.b) { f.hitSet.add(o.id); this.hurt(o, f, a.dmg, a.kb, a.stun); }
      }
    }
    if (I.dash && f.dashCd <= 0 && f.t > dur * .35) { f.state = 'dash'; f.t = 0; f.dashCd = .75; f.face = I.dir || f.face; return; }
    if (f.t >= dur) {
      if (f.queued && f.atkIdx + 1 < f.cls.atk.length) this.startAttack(f, f.atkIdx + 1);
      else { f.state = 'idle'; f.t = 0; f.atkRest = .08; }
    }
  }
  // --- 스킬 ---
  startSkill(f, I) {
    const id = f.cid; f.state = 'skill'; f.t = 0; f.hitSet = new Set(); f.skillCd = f.cls.skill.cd; f.sk = { id, fired: false };
    if (id === 'knight') { f.sk.dur = .75; f.setAnim('atk2', false); f.armor = true; }
    if (id === 'swordsman') { f.sk.dur = .5; f.setAnim('atk3', false); }
    if (id === 'spearman') { f.sk.dur = .5; f.setAnim('atk3', false); }
    if (id === 'brawler') { f.sk.dur = .65; f.setAnim('atk2', false); f.vy = -820; f.ground = false; f.vx = f.face * 120; f.sk.noGrav = false; }
    if (id === 'mage') { f.sk.dur = .65; f.setAnim('atk2', false); }
    if (id === 'assassin') {
      const t = this.nearestEnemy(f);
      f.sk.dur = .55; f.setAnim('atk2', false);
      if (t && Math.abs(t.x - f.x) < 650) { const side = t.face * -1; this.puff(f.x, f.y - 30, 8, '#7a5cff'); f.x = clamp(t.x + side * 80, WALL_L, WALL_R); f.y = t.y; f.ground = t.ground; f.vy = 0; f.face = -side; f.inv = .3; this.puff(f.x, f.y - 30, 8, '#7a5cff'); f.sk.tp = true; }
      else f.sk.tp = false;
    }
    f.at = 0;
  }
  doSkill(f, dt) {
    const sk = f.sk; if (!sk) { f.state = 'idle'; return; }
    const id = sk.id, t = f.t; f.at = t;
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
    }
    if (t >= sk.dur) { f.state = 'idle'; f.t = 0; f.sk = null; f.armor = false; }
  }
  fireProj(f, p) { this.proj.push({ ...p, owner: f, team: f.team, vx: f.face * p.speed, vy: 0, t: 0, face: f.face, hit: new Set(), mods: f.mods }); }
  updateProj(dt) {
    for (const p of this.proj) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'fire') p.y += Math.sin(p.t * 14) * 0.5;
      let boom = false;
      for (const o of this.fighters) {
        if (o.team === p.team || o.dead || p.hit.has(o.id)) continue; const b = o.box();
        if (p.x + p.r > b.l && p.x - p.r < b.r && p.y + p.r > b.t && p.y - p.r < b.b) {
          p.hit.add(o.id); this.hurt(o, p.owner, p.dmg, [p.kb[0] * sgn(p.vx) * sgn(o.x - p.owner.x) * sgn(p.vx) * 1, p.kb[1]].map((v, i) => (i === 0 ? Math.abs(v) : v)), p.stun, {});
          if (!p.pierce) { p.dead = true; if (p.boom) boom = true; }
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
    this.rings.push({ x: p.x, y: p.y, t: 0, c: '#ffb04a', big: 1 });
    for (const o of this.fighters) {
      if (o.team === p.team || o.dead || p.hit.has(o.id)) continue;
      const dx = o.x - p.x, dy = (o.y - o.hh / 2) - p.y; if (Math.hypot(dx, dy) < p.boom + o.hw) this.hurt(o, p.owner, p.dmg * .6, [380 * sgn(dx), -300], .4);
    }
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
      if (f.skillCd <= 0 && ad < 560 && Math.random() < [.2, .35, .5][L]) ai.wantSkill = 1;
      if (t.state === 'atk' || t.state === 'skill') { if (ad < 170 && Math.random() < [.1, .3, .5][L]) { if (Math.random() < .6) ai.wantGuard = 1; else ai.wantDash = 1; } }
      if (dy < -90 && f.ground && Math.random() < .6) ai.wantJump = 1;
      if (Math.random() < .03) ai.wantJump = 1;
      if (L > 0 && ad > 350 && Math.random() < .1) ai.wantDash = 1;
      if (f.ground && f.y < GROUND - 50 && dy > 90 && Math.random() < .4) { ai.dropNow = 1; }
      f.facePending = sgn(dx);
    }
    I.dir = ai.dir; if (ai.dir === 0 && f.state === 'idle' || f.state === 'run') { if (ai.wantAtk || ai.wantSkill) f.face = sgn(dx); }
    if (ai.wantAtk) { I.atk = 1; if (f.state === 'idle') f.face = sgn(dx); ai.wantAtk = 0; }
    if (ai.wantSkill) { I.skill = 1; f.face = sgn(dx); ai.wantSkill = 0; }
    if (ai.wantJump) { I.jump = 1; ai.wantJump = 0; }
    if (ai.dropNow) { I.down = 1; I.jump = 1; ai.dropNow = 0; }
    if (ai.wantDash) { I.dash = 1; I.dir = -sgn(dx) || 1; ai.wantDash = 0; }
    if (ai.wantGuard) { I.guard = 1; f.face = sgn(dx); if (f.state === 'guard') { ai.guardHold = (ai.guardHold || 0) + dt; } }
    if (f.state === 'guard') { I.guard = (ai.guardHold = (ai.guardHold || 0) + dt) < .6 ? 1 : 0; if (!I.guard) ai.guardHold = 0; }
    if (f.state === 'atk' && f.atkIdx + 1 < f.cls.atk.length && f.t > .1 && ad <= reach + 30 && Math.random() < [.4, .6, .85][L] * dt * 10) I.atk = 1;
    if (f.state === 'atk' && ad > reach + 40) f.queued = false;
  }

  // --- 렌더 ---
  draw(ctx) {
    ctx.save();
    const sh = this.shake; if (sh > 0) ctx.translate(rnd(-sh, sh), rnd(-sh, sh));
    const bg = IMG['bg/' + this.map];
    if (bg && bg.width) { const sc = W / bg.width; const bh = bg.height * sc; ctx.drawImage(bg, 0, -(bh - H) * .5 - 30, W, bh); } else { ctx.fillStyle = '#223'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, 0, W, H);
    // 바닥선
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(0, GROUND, W, H - GROUND);
    for (const p of PLATFORMS) {
      ctx.fillStyle = '#5b5f6b'; ctx.fillRect(p.x, p.y, p.w, 14); ctx.fillStyle = '#8a8f9e'; ctx.fillRect(p.x, p.y, p.w, 4);
      ctx.fillStyle = '#3a3d47'; ctx.fillRect(p.x + 6, p.y + 14, p.w - 12, 8);
    }
    const list = [...this.fighters].sort((a, b) => a.y - b.y);
    for (const f of list) this.drawShadow(ctx, f);
    for (const f of list) this.drawFighter(ctx, f);
    for (const p of this.proj) this.drawProj(ctx, p);
    ctx.save(); ctx.scale(2, 2); this.fx.draw(ctx); ctx.restore();
    for (const p of this.parts) { ctx.globalAlpha = clamp(1 - p.t / p.life, 0, 1); ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
    ctx.globalAlpha = 1;
    for (const r of this.rings) { const k = r.t / .3; ctx.strokeStyle = r.c; ctx.globalAlpha = 1 - k; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(r.x, r.y, (r.big ? 40 : 18) + k * (r.big ? 110 : 34), 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const t of this.texts) { ctx.globalAlpha = clamp(1 - t.t / .9, 0, 1); ctx.font = `bold ${t.big ? 26 : 20}px Galmuri11, sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(t.s, t.x, t.y); ctx.fillStyle = t.c; ctx.fillText(t.s, t.x, t.y); }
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
    const blink = f.inv > 0 && !f.dead && Math.floor(f.inv * 20) % 2 === 0 && f.inv < 1.5 && f.state !== 'dash';
    this.blit(ctx, f, anim, i, f.x, f.y, f.face, blink ? .45 : al, false, f.flash > 0);
    if (f.state === 'guard') { ctx.strokeStyle = 'rgba(140,210,255,.85)'; ctx.fillStyle = 'rgba(120,190,255,.18)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(f.x + f.face * 14, f.y - f.hh * .5, f.hw * .9, f.hh * .62, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    if (f.armor) { ctx.strokeStyle = 'rgba(255,220,120,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(f.x, f.y - f.hh * .5, f.hw * .8, f.hh * .6, 0, 0, 7); ctx.stroke(); }
    // 머리 위 정보
    if (!f.dead) {
      const bw = 70, bx = f.x - bw / 2, by = f.top - 22;
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 8);
      ctx.fillStyle = f.hp / f.maxhp > .35 ? '#58d66b' : '#ff5a5a'; ctx.fillRect(bx, by, bw * f.hp / f.maxhp, 6);
      ctx.textAlign = 'center'; ctx.font = 'bold 14px Galmuri11, sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(f.name, f.x, by - 5); ctx.fillStyle = f.isPlayer ? '#fff36b' : f.color; ctx.fillText(f.name, f.x, by - 5);
      if (f.isPlayer) { ctx.fillStyle = '#fff36b'; ctx.beginPath(); ctx.moveTo(f.x, by - 28); ctx.lineTo(f.x - 7, by - 38); ctx.lineTo(f.x + 7, by - 38); ctx.fill(); }
    }
    if (window.DEBUG) { const b = f.box(); ctx.strokeStyle = '#0f0'; ctx.strokeRect(b.l, b.t, b.r - b.l, b.b - b.t); }
  }
  blit(ctx, f, anim, i, x, y, face, alpha = 1, tint, flash) {
    const img = IMG[f.cid + '/' + anim]; if (!img || !img.width) return; const m = f.meta;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(Math.round(x), Math.round(y)); ctx.scale(face, 1); ctx.imageSmoothingEnabled = false;
    if (flash) ctx.filter = 'brightness(2.2)'; else if (tint) ctx.filter = `drop-shadow(0 0 0 ${f.color}) hue-rotate(40deg)`;
    const k = S * f.sc; ctx.drawImage(img, i * m.fw, 0, m.fw, m.fh, -m.cx * k, -m.fy * k, m.fw * k, m.fh * k);
    ctx.restore();
  }
  drawProj(ctx, p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.face, 1); ctx.imageSmoothingEnabled = false;
    if (p.kind === 'wave') {
      ctx.fillStyle = 'rgba(160,230,255,.9)'; ctx.beginPath(); ctx.moveTo(-10, -48); ctx.quadraticCurveTo(46, -20, 40, 0); ctx.quadraticCurveTo(46, 20, -10, 48); ctx.quadraticCurveTo(14, 0, -10, -48); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-4, -34); ctx.quadraticCurveTo(30, -12, 28, 0); ctx.quadraticCurveTo(30, 12, -4, 34); ctx.quadraticCurveTo(10, 0, -4, -34); ctx.fill();
    } else if (p.kind === 'spear') {
      const im = IMG.spear; if (im && im.width) ctx.drawImage(im, 0, 0, 60, 20, -50, -14, 120, 40);
      else { ctx.fillStyle = '#ddd'; ctx.fillRect(-40, -3, 80, 6); }
    } else if (p.kind === 'bolt') {
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 20); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#c99bff'); g.addColorStop(1, 'rgba(160,80,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
    } else if (p.kind === 'fire') {
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 40); g.addColorStop(0, '#fff6c0'); g.addColorStop(.35, '#ffb030'); g.addColorStop(.75, 'rgba(255,80,20,.7)'); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill();
      for (let k = 1; k < 5; k++) { ctx.globalAlpha = .5 - k * .1; ctx.fillStyle = '#ff7a20'; ctx.beginPath(); ctx.arc(-k * 22, Math.sin(p.t * 20 + k) * 5, 26 - k * 4, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  drawHUD(ctx) {
    const c = this.cfg; const fs = this.fighters;
    ctx.textAlign = 'left';
    if (c.type === 'duel') {
      const a = fs[0], b = fs[1];
      this.bar(ctx, 30, 24, 480, 26, a, false); this.bar(ctx, W - 510, 24, 480, 26, b, true);
      ctx.textAlign = 'center'; ctx.font = 'bold 30px Galmuri11, sans-serif'; ctx.fillStyle = '#fff'; ctx.lineWidth = 5; ctx.strokeStyle = '#000';
      const lab = c.rule === 'kill' ? this.fmtTime() : 'VS'; ctx.strokeText(lab, W / 2, 50); ctx.fillText(lab, W / 2, 50);
      if (c.rule !== 'kill') { for (let i = 0; i < 2; i++) { ctx.fillStyle = (this.wins[0] || 0) > i ? '#ffd34a' : '#444'; ctx.beginPath(); ctx.arc(60 + i * 24, 70, 8, 0, 7); ctx.fill(); ctx.fillStyle = (this.wins[1] || 0) > i ? '#ffd34a' : '#444'; ctx.beginPath(); ctx.arc(W - 60 - i * 24, 70, 8, 0, 7); ctx.fill(); } }
      else { ctx.font = 'bold 22px Galmuri11, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(`처치 ${this.scores[0] || 0}`, 34, 78); ctx.textAlign = 'right'; ctx.fillText(`처치 ${this.scores[1] || 0}`, W - 34, 78); }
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
    // 플레이어 하단
    const p = this.player;
    if (p) {
      const x = 24, y = H - 48; ctx.textAlign = 'left';
      ctx.font = '16px Galmuri11, sans-serif'; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x, y, 330, 34);
      ctx.fillStyle = '#9bd4ff'; ctx.fillRect(x + 6, y + 6, 120 * p.stam / 100, 6); ctx.strokeStyle = '#345'; ctx.strokeRect(x + 6, y + 6, 120, 6);
      const cd = p.skillCd > 0; ctx.fillStyle = cd ? '#888' : '#ffe27a'; ctx.fillText(`${p.cls.skill.name} ${cd ? p.skillCd.toFixed(1) + 's' : '준비'}`, x + 140, y + 12);
      ctx.fillStyle = '#ccc'; ctx.font = '13px Galmuri11, sans-serif'; ctx.fillText('가드 게이지', x + 6, y + 28);
    }
    if (this.phase === 'intro' || this.msgT > 0 || this.phase === 'roundEnd' || this.over) {
      let m = this.msg; if (this.over) m = this.tie ? '무승부' : (this.win ? '승리!' : '패배...');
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
    const tx = right ? x + w : x; ctx.strokeText(`${f.name} · ${f.cls.name}`, tx, y + h + 22); ctx.fillText(`${f.name} · ${f.cls.name}`, tx, y + h + 22);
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

// ---------- RPG 저장 ----------
const SAVE_KEY = 'brawlknights.save.v1';
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s) return s; } catch (e) {} return { level: 1, xp: 0, gold: 0, wins: 0, plays: 0 }; }
function storeSave(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }
const xpNeed = (l) => 60 + l * 40;
function rpgMods(s) { const l = s.level - 1; return { hp: 1 + l * .06, dmg: 1 + l * .05, speed: 1 + l * .01, def: l * .008 }; }

// ---------- 앱 ----------
const state = { mode: 'arcade', type: 'duel', size: 2, ffa: 4, rule: 'elim', ai: 1, map: 'random', cls: 'swordsman', save: loadSave() };
let canvas, ctx, fxl, match = null, last = 0, running = false;
const $ = (s) => document.querySelector(s);

function resize() {
  const sc = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = W * sc + 'px'; canvas.style.height = H * sc + 'px';
}
function show(id) { document.querySelectorAll('.screen').forEach((e) => e.classList.add('hide')); if (id) $(id).classList.remove('hide'); $('#touch').classList.toggle('hide', id !== null || !isTouch()); }
function isTouch() { return matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('touch'); }

function chipGroup(el, opts, get, set) {
  el.innerHTML = '';
  opts.forEach(([v, label]) => { const b = document.createElement('button'); b.className = 'chip' + (get() === v ? ' sel' : ''); b.textContent = label; b.onclick = () => { set(v); chipGroup(el, opts, get, set); refreshSetup(); }; el.appendChild(b); });
}
function refreshSetup() {
  $('#sizeRow').classList.toggle('hide', state.type === 'duel');
  const opts = state.type === 'team' ? [[2, '2 : 2'], [3, '3 : 3'], [4, '4 : 4']] : [[3, '3명'], [4, '4명'], [5, '5명'], [6, '6명'], [7, '7명'], [8, '8명']];
  $('#sizeLabel').textContent = state.type === 'team' ? '팀 인원' : '참가 인원';
  const get = () => (state.type === 'team' ? state.size : state.ffa), set = (v) => { if (state.type === 'team') state.size = v; else state.ffa = v; };
  chipGroup($('#sizeChips'), opts, get, set);
}
function buildSetup() {
  chipGroup($('#typeChips'), [['duel', '결투 1 : 1'], ['team', '팀 대난투'], ['ffa', '개인 대난투']], () => state.type, (v) => { state.type = v; if (v === 'team' && state.size < 2) state.size = 2; if (v === 'ffa' && state.ffa < 3) state.ffa = 4; });
  chipGroup($('#ruleChips'), [['elim', '탈락식'], ['kill', '부활 처치전']], () => state.rule, (v) => { state.rule = v; });
  chipGroup($('#aiChips'), [[0, '쉬움'], [1, '보통'], [2, '어려움']], () => state.ai, (v) => { state.ai = v; });
  chipGroup($('#mapChips'), [['random', '무작위'], ...MAPS.map((m) => [m.id, m.name])], () => state.map, (v) => { state.map = v; });
  refreshSetup();
}
function buildSelect() {
  const g = $('#charGrid'); g.innerHTML = '';
  CLASS_IDS.forEach((cid) => {
    const c = CLASSES[cid], m = SPRITE_META[cid];
    const d = document.createElement('div'); d.className = 'card' + (state.cls === cid ? ' sel' : ''); d.onclick = () => { state.cls = cid; buildSelect(); };
    const cv = document.createElement('canvas'); cv.width = 120; cv.height = 120; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const img = IMG[cid + '/idle']; if (img && img.width) { const sc = 1.9; x.drawImage(img, 0, 0, m.fw, m.fh, 60 - m.cx * sc, 112 - m.fy * sc, m.fw * sc, m.fh * sc); }
    d.appendChild(cv);
    const stars = Object.entries(c.stats).map(([k, v]) => `<div class="st"><span>${k}</span><i style="width:${v * 18}px"></i></div>`).join('');
    d.insertAdjacentHTML('beforeend', `<h3>${c.name}</h3><p>${c.desc}</p>${stars}<p class="sk">스킬: ${c.skill.name}</p>`);
    g.appendChild(d);
  });
}
function startMatch() {
  const map = state.map === 'random' ? MAPS[Math.floor(Math.random() * MAPS.length)].id : state.map;
  const cfg = {
    type: state.type, size: state.type === 'team' ? state.size : state.ffa, rule: state.rule, ai: state.ai, map, playerClass: state.cls, killTime: 120,
    mods: state.mode === 'rpg' ? rpgMods(state.save) : { hp: 1, dmg: 1, speed: 1, def: 0 }, playerName: state.mode === 'rpg' ? `Lv.${state.save.level}` : '나',
  };
  fxl.clear(); match = new Match(cfg, fxl); if (window.BOT) match.player.ai = { t: 0, lvl: 1, dir: 0, think: 0 }; match.onEnd = endMatch; show(null); $('#pause').classList.remove('hide');
}
function endMatch(m) {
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
    match.update(dt); ctx.clearRect(0, 0, W, H); match.draw(ctx);
  }
  requestAnimationFrame(loop);
}

async function boot() {
  canvas = $('#c'); ctx = canvas.getContext('2d'); canvas.width = W; canvas.height = H; fxl = new FxLayer(W / 2, H / 2);
  addEventListener('resize', resize); resize(); bindTouch();
  await loadAssets((p) => { $('#loadbar').style.width = (p * 100) + '%'; });
  buildSetup(); buildSelect();
  $('#btnRpg').onclick = () => { state.mode = 'rpg'; $('#modeName').textContent = 'RPG 모드'; $('#modeDesc').textContent = `성장한 능력치가 적용됩니다 · Lv.${state.save.level}`; show('#setup'); };
  $('#btnArcade').onclick = () => { state.mode = 'arcade'; $('#modeName').textContent = '아케이드 모드'; $('#modeDesc').textContent = '육성 보정 없이 기본 성능으로 겨룹니다'; show('#setup'); };
  $('#toSelect').onclick = () => { buildSelect(); show('#select'); };
  $('#backTitle').onclick = () => show('#title'); $('#backSetup').onclick = () => show('#setup');
  $('#go').onclick = startMatch;
  $('#again').onclick = startMatch; $('#toMenu').onclick = () => { match = null; ctx.clearRect(0, 0, W, H); show('#title'); };
  $('#pause').onclick = () => { $('#pause').classList.add('hide'); match = null; ctx.clearRect(0, 0, W, H); show('#title'); };
  $('#load').classList.add('hide'); show('#title'); requestAnimationFrame(loop);
  const q = new URLSearchParams(location.search);
  window.DEBUG = q.has('debug'); window.BOT = q.has('bot');
  window.__bk = { state, startMatch, get match() { return match; }, CLASSES, CLASS_IDS };
  if (q.has('auto')) { Object.assign(state, { type: q.get('type') || 'duel', size: +(q.get('size') || 2), ffa: +(q.get('ffa') || 4), cls: q.get('cls') || 'swordsman', ai: +(q.get('ai') || 1), map: q.get('map') || 'random', rule: q.get('rule') || 'elim', mode: q.get('mode') || 'arcade' }); startMatch(); }
}
boot();
