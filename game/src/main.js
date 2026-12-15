// Twin Lanterns — game state, input, markers and the HUD.
// The pictures themselves are painted by paint.js; this file owns play.
import { LEVELS } from './data.js';
import { setSound, soundFound, soundWrong, soundHint, soundClear, soundClick } from './audio.js';

const W = 560, H = 420;
const panels = [document.getElementById('panel-a'), document.getElementById('panel-b')];
const ctxs = panels.map(c => c.getContext('2d'));
const els = {
  scene: document.getElementById('scene-name'),
  remaining: document.getElementById('remaining'),
  found: document.getElementById('found'),
  clock: document.getElementById('clock'),
  score: document.getElementById('score'),
  message: document.getElementById('message'),
  progress: document.getElementById('progress'),
  tabs: document.getElementById('scene-tabs'),
  banner: document.getElementById('banner'),
  bannerTitle: document.getElementById('banner-title'),
  bannerText: document.getElementById('banner-text'),
  bannerBtn: document.getElementById('banner-btn'),
  hint: document.getElementById('hint-btn'),
};

const state = {
  level: 0,
  found: new Set(),
  done: new Set(),
  score: 0,
  mistakes: 0,
  hints: 3,
  combo: 0,
  lastFind: 0,
  startedAt: performance.now(),
  elapsed: 0,
  playing: true,
  base: [null, null],
  wrong: [],      // {panel,x,y,until}
  particles: [],  // {panel,x,y,vx,vy,until,color}
  hintPulse: null, // {diff,until}
  cursor: null,   // {panel,x,y} keyboard ring
  sound: true,
};

function level() { return LEVELS[state.level]; }
function remaining() { return level().differences.length - state.found.size; }

function paintBase() {
  const all = new Set(level().differences.map(d => d.id));
  state.base = [new Set(), all].map(diff => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    level().paint(c.getContext('2d'), diff);
    return c;
  });
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function say(text, kind = '') {
  els.message.textContent = text;
  els.message.className = kind;
}

function syncHud() {
  els.scene.textContent = level().name;
  els.remaining.textContent = String(remaining());
  els.found.textContent = `${state.found.size} / ${level().differences.length}`;
  els.score.textContent = String(state.score);
  els.hint.textContent = `Hint (${state.hints})`;
  els.hint.disabled = state.hints <= 0 || !state.playing;
  els.progress.innerHTML = '';
  for (const d of level().differences) {
    const pip = document.createElement('span');
    pip.className = 'pip' + (state.found.has(d.id) ? ' found' : '');
    els.progress.appendChild(pip);
  }
  els.tabs.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = `${i + 1}. ${lv.name}`;
    if (i === state.level) b.className = 'current';
    if (state.done.has(i)) b.classList.add('done');
    b.addEventListener('click', () => { soundClick(); startLevel(i); });
    li.appendChild(b);
    els.tabs.appendChild(li);
  });
}

function startLevel(i) {
  state.level = i;
  state.found = new Set();
  state.mistakes = 0;
  state.hints = 3;
  state.combo = 0;
  state.elapsed = 0;
  state.penalty = 0;
  state.startedAt = performance.now();
  state.playing = true;
  state.wrong = [];
  state.particles = [];
  state.hintPulse = null;
  els.banner.hidden = true;
  paintBase();
  say(`${level().blurb} ${level().differences.length} differences to find.`);
  syncHud();
}

function burst(panel, x, y) {
  const colors = ['#ffd98a', '#7ee2a8', '#ff7a59', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 40 + Math.random() * 90;
    state.particles.push({
      panel, x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      born: performance.now(), until: performance.now() + 650,
      color: colors[i % colors.length],
    });
  }
}

function mark(panel, x, y) {
  if (!state.playing) return;
  const hit = level().differences.find(d =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    const now = performance.now();
    state.combo = now - state.lastFind < 6000 ? state.combo + 1 : 0;
    state.lastFind = now;
    const gained = 100 + state.combo * 25;
    state.score += gained;
    burst(0, hit.x, hit.y);
    burst(1, hit.x, hit.y);
    soundFound(state.combo);
    if (remaining() === 0) return clearScene();
    say(`${hit.label}. +${gained} — ${remaining()} to go.`, 'good');
  } else {
    const already = level().differences.some(d =>
      state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) { say('Already found that one.', ''); return; }
    state.mistakes++;
    state.combo = 0;
    state.elapsed += 5; // wrong clicks cost 5 seconds
    state.wrong.push({ panel, x, y, until: performance.now() + 700 });
    soundWrong();
    say(`Not there. +5s on the clock (${state.mistakes} wrong).`, 'bad');
  }
  syncHud();
}

function clearScene() {
  state.playing = false;
  state.done.add(state.level);
  const bonus = Math.max(0, level().timeBonus - Math.floor(state.elapsed)) * 2;
  state.score += bonus;
  soundClear();
  const last = state.level === LEVELS.length - 1;
  els.bannerTitle.textContent = last ? 'All scenes clear!' : 'Scene clear!';
  els.bannerText.textContent =
    `${level().name} solved in ${fmtTime(state.elapsed)} with ${state.mistakes} wrong clicks. ` +
    `Time bonus +${bonus}. Score ${state.score}.`;
  els.bannerBtn.textContent = last ? 'Play again' : 'Next scene';
  els.banner.hidden = false;
  say('Every difference found.', 'good');
  syncHud();
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const left = level().differences.filter(d => !state.found.has(d.id));
  if (!left.length) return;
  state.hints--;
  state.score = Math.max(0, state.score - 50);
  const diff = left[Math.floor(Math.random() * left.length)];
  state.hintPulse = { diff, until: performance.now() + 2600 };
  soundHint();
  say('A lantern glows near one difference… (−50)', '');
  syncHud();
}

// ------------------------------------------------------------- rendering
function drawMarker(ctx, d, now) {
  const pulse = 1 + Math.sin(now / 260) * 0.05;
  ctx.save();
  ctx.strokeStyle = '#ffb454';
  ctx.lineWidth = 4;
  ctx.shadowColor = 'rgba(255,180,84,0.9)';
  ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.72 * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#7ee2a8';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(d.x - 9, d.y + 1); ctx.lineTo(d.x - 3, d.y + 8); ctx.lineTo(d.x + 11, d.y - 8);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(i, now) {
  const ctx = ctxs[i];
  ctx.drawImage(state.base[i], 0, 0);
  for (const d of level().differences) {
    if (state.found.has(d.id)) drawMarker(ctx, d, now);
  }
  if (state.hintPulse && now < state.hintPulse.until) {
    const d = state.hintPulse.diff;
    const t = Math.max(0, Math.min(1, (state.hintPulse.until - now) / 2600));
    ctx.save();
    ctx.strokeStyle = `rgba(255,217,138,${0.35 + t * 0.6})`;
    ctx.lineWidth = 3;
    const r = 26 + (1 - t) * 46;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r * 0.62, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  for (const w of state.wrong) {
    if (w.panel !== i || now > w.until) continue;
    ctx.save();
    ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w.x - 12, w.y - 12); ctx.lineTo(w.x + 12, w.y + 12);
    ctx.moveTo(w.x + 12, w.y - 12); ctx.lineTo(w.x - 12, w.y + 12);
    ctx.stroke();
    ctx.restore();
  }
  state.particles = state.particles.filter(p => now < p.until);
  for (const p of state.particles) {
    if (p.panel !== i) continue;
    const age = (now - p.born) / 1000;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 0.65);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (state.cursor && state.cursor.panel === i) {
    ctx.save();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.arc(state.cursor.x, state.cursor.y, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(state.cursor.x, state.cursor.y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function frame(now) {
  if (state.playing && !shotMode) {
    state.elapsed = (now - state.startedAt) / 1000 + state.penalty;
  }
  els.clock.textContent = fmtTime(state.elapsed);
  drawPanel(0, now);
  drawPanel(1, now);
  requestAnimationFrame(frame);
}
state.penalty = 0;

// Wrong-click penalty rides on top of the running clock.
const markBase = mark;
mark = function (panel, x, y) {
  const before = state.mistakes;
  markBase(panel, x, y);
  if (state.mistakes > before) state.penalty += 5;
};

// ----------------------------------------------------------------- input
panels.forEach((canvas, i) => {
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    state.cursor = { panel: i, x, y };
    mark(i, x, y);
  });
});
els.hint.addEventListener('click', useHint);
document.getElementById('restart-btn').addEventListener('click', () => { soundClick(); startLevel(state.level); });
const soundBtn = document.getElementById('sound-btn');
soundBtn.addEventListener('click', () => {
  state.sound = !state.sound;
  setSound(state.sound);
  soundBtn.textContent = state.sound ? 'Sound on' : 'Sound off';
  soundBtn.setAttribute('aria-pressed', String(state.sound));
});
els.bannerBtn.addEventListener('click', () => {
  soundClick();
  startLevel(state.level === LEVELS.length - 1 ? 0 : state.level + 1);
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'h') return useHint();
  if (k === 'r') return startLevel(state.level);
  if (!state.cursor) state.cursor = { panel: 0, x: W / 2, y: H / 2 };
  const step = e.shiftKey ? 6 : 22;
  if (e.key === 'ArrowLeft') state.cursor.x = Math.max(8, state.cursor.x - step);
  else if (e.key === 'ArrowRight') state.cursor.x = Math.min(W - 8, state.cursor.x + step);
  else if (e.key === 'ArrowUp') state.cursor.y = Math.max(8, state.cursor.y - step);
  else if (e.key === 'ArrowDown') state.cursor.y = Math.min(H - 8, state.cursor.y + step);
  else if (e.key === 'Tab') { state.cursor.panel = 1 - state.cursor.panel; e.preventDefault(); }
  else if (e.key === 'Enter' || e.key === ' ') { mark(state.cursor.panel, state.cursor.x, state.cursor.y); e.preventDefault(); }
  else return;
  e.preventDefault();
});

// ------------------------------------------------------ screenshot poses
const params = new URLSearchParams(location.search);
const shotMode = params.has('shot');
function pose(shot) {
  const presets = {
    harbor: { level: 0, found: ['flag', 'stripe', 'lamp'], score: 350, elapsed: 74 },
    market: { level: 1, found: ['awning', 'sign', 'balloon', 'cat'], score: 800, elapsed: 128 },
    observatory: { level: 2, found: ['star', 'owl', 'wreath', 'lantern', 'comet'], score: 1450, elapsed: 196 },
    clear: { level: 0, found: 'all', score: 1120, elapsed: 96 },
  };
  const p = presets[shot] ?? presets.harbor;
  startLevel(p.level);
  const ids = p.found === 'all' ? level().differences.map(d => d.id) : p.found;
  ids.forEach(id => state.found.add(id));
  state.score = p.score;
  state.elapsed = p.elapsed;
  if (p.found === 'all') {
    state.playing = false;
    state.done.add(p.level);
    els.bannerTitle.textContent = 'Scene clear!';
    els.bannerText.textContent =
      `Harbor Dawn solved in ${fmtTime(p.elapsed)} with 1 wrong click. Time bonus +168. Score ${p.score}.`;
    els.bannerBtn.textContent = 'Next scene';
    els.banner.hidden = false;
  } else {
    const next = level().differences.find(d => !state.found.has(d.id));
    if (next) state.hintPulse = { diff: next, until: performance.now() + 60000 };
    say(`${ids.length} found — ${remaining()} differences still hiding.`, 'good');
  }
  syncHud();
}

if (shotMode) pose(params.get('shot'));
else startLevel(0);
requestAnimationFrame(frame);
