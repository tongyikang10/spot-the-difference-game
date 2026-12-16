// Twin Lanterns — spot the difference.
// Six illustrated scenes, each shown twice side by side. Click a difference
// on either picture to ring it on both. Beat the clock, chain combos, spend
// hints wisely; wrong clicks cost time.
import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280, H = 720;
const LEFT = { x: 36, y: 158 };
const RIGHT = { x: 664, y: 158 };
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  screen: 'title', // title | play | win | lose | complete
  level: 0,
  found: new Set(),
  score: 0,
  totalScore: 0,
  timeLeft: 0,
  hints: 3,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintId: null,
  hintUntil: 0,
  flash: null, // {x,y,side,ok,until}
  message: '',
  messageUntil: 0,
  paused: false,
  unlocked: 1,
  stars: {},
  startedAt: 0,
  lastTick: performance.now(),
  mouse: { x: -99, y: -99 },
};

function level() { return LEVELS[state.level]; }
function remaining() { return level().diffs.length - state.found.size; }

let audio = null;
function beep(freq, dur, type, gain) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.06, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  found() { beep(880, 0.16); setTimeout(() => beep(1318, 0.22), 70); },
  wrong() { beep(190, 0.2, 'triangle', 0.07); },
  hint() { beep(1174, 0.25, 'sine', 0.05); },
  win() { [659, 880, 1046, 1318].forEach((f, i) => setTimeout(() => beep(f, 0.3), i * 110)); },
  lose() { [440, 349, 262].forEach((f, i) => setTimeout(() => beep(f, 0.32, 'triangle'), i * 140)); },
};

function startLevel(i) {
  state.level = i;
  state.found = new Set();
  state.score = 0;
  state.timeLeft = level().time;
  state.hints = 3;
  state.combo = 0;
  state.bestCombo = 0;
  state.mistakes = 0;
  state.hintId = null;
  state.flash = null;
  state.paused = false;
  state.screen = 'play';
  state.message = `Find ${level().diffs.length} differences`;
  state.messageUntil = performance.now() + 2600;
  announce(`${level().name}: find ${level().diffs.length} differences.`);
}
function announce(text) { if (statusEl) statusEl.textContent = text; }

function finishLevel(won) {
  if (won) {
    const timeBonus = Math.round(state.timeLeft) * 5;
    const hintBonus = state.hints * 100;
    state.score += timeBonus + hintBonus;
    state.totalScore += state.score;
    const ratio = state.mistakes + (3 - state.hints);
    const stars = ratio <= 1 ? 3 : ratio <= 4 ? 2 : 1;
    state.stars[level().id] = Math.max(state.stars[level().id] || 0, stars);
    state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length, state.level + 2));
    state.screen = state.level === LEVELS.length - 1 ? 'complete' : 'win';
    state.winDetail = { timeBonus, hintBonus, stars };
    sfx.win();
    announce(`Level complete. Score ${state.score}.`);
  } else {
    state.screen = 'lose';
    sfx.lose();
    announce('Time up.');
  }
}

function useHint() {
  if (state.screen !== 'play' || state.paused || state.hints <= 0) return;
  const left = level().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hints -= 1;
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2400;
  state.combo = 0;
  sfx.hint();
}

function clickPanel(side, lx, ly) {
  const now = performance.now();
  const hit = level().diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(lx - d.x, ly - d.y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const pts = 100 + (state.combo - 1) * 25;
    state.score += pts;
    state.flash = { x: hit.x, y: hit.y, side, ok: true, until: now + 650, text: `+${pts}` };
    state.message = `Found: ${hit.label} — ${remaining()} to go`;
    state.messageUntil = now + 2400;
    if (state.hintId === hit.id) state.hintId = null;
    sfx.found();
    announce(`Found ${hit.label}. ${remaining()} remaining.`);
    if (remaining() === 0) setTimeout(() => finishLevel(true), 700);
  } else {
    const already = level().diffs.some((d) =>
      state.found.has(d.id) && Math.hypot(lx - d.x, ly - d.y) <= d.r);
    if (already) return;
    state.mistakes += 1;
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 30);
    state.flash = { x: lx, y: ly, side, ok: false, until: now + 650, text: '-5s' };
    state.message = 'Not a difference — minus 5 seconds';
    state.messageUntil = now + 1800;
    sfx.wrong();
    if (state.timeLeft <= 0) finishLevel(false);
  }
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, col, align, weight, font) {
  ctx.fillStyle = col;
  ctx.font = `${weight || 'bold'} ${size}px ${font || 'Georgia, "Times New Roman", serif'}`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a3e'); g.addColorStop(0.6, '#33204d'); g.addColorStop(1, '#1a122e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // hanging lanterns along the top
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 145, y = 26 + (i % 2) * 14;
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 12); ctx.stroke();
    const cols = ['#e85d4d', '#f2a541', '#e85d8a', '#ffd94d'];
    const col = cols[i % 4];
    const glow = ctx.createRadialGradient(x, y + 8, 2, x, y + 8, 42);
    glow.addColorStop(0, 'rgba(255,196,86,0.4)'); glow.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y + 8, 42, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + 8, 13, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = '#7a3b1e'; ctx.fillRect(x - 6, y - 11, 12, 4); ctx.fillRect(x - 6, y + 23, 12, 4);
  }
}
function drawPanel(origin, isRight) {
  // frame
  rr(origin.x - 8, origin.y - 8, PANEL_W + 16, PANEL_H + 16, 18);
  ctx.fillStyle = '#f2e3c8'; ctx.fill();
  rr(origin.x - 8, origin.y - 8, PANEL_W + 16, PANEL_H + 16, 18);
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save();
  rr(origin.x, origin.y, PANEL_W, PANEL_H, 12); ctx.clip();
  ctx.translate(origin.x, origin.y);
  const active = new Set(isRight ? level().diffs.map((d) => d.id) : []);
  level().draw(ctx, (id) => active.has(id));
  ctx.restore();
  // found rings on both pictures
  const now = performance.now();
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const cx = origin.x + d.x, cy = origin.y + d.y;
    ctx.beginPath(); ctx.arc(cx, cy, Math.min(d.r, 44), 0, Math.PI * 2);
    ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, Math.min(d.r, 44) + 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,60,30,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    // check badge
    const bx = cx + Math.min(d.r, 44) * 0.72, by = cy - Math.min(d.r, 44) * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#2ee66b'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1, by + 5); ctx.lineTo(bx + 6, by - 5); ctx.stroke();
  }
  // hint pulse
  if (state.hintId && now < state.hintUntil) {
    const d = level().diffs.find((x) => x.id === state.hintId);
    if (d && !state.found.has(d.id)) {
      const pulse = 34 + Math.sin(now / 130) * 9;
      ctx.beginPath(); ctx.arc(origin.x + d.x, origin.y + d.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 5;
      ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // click flash
  if (state.flash && now < state.flash.until &&
      ((state.flash.side === 'right') === isRight)) {
    const f = state.flash;
    ctx.beginPath(); ctx.arc(origin.x + f.x, origin.y + f.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = f.ok ? '#2ee66b' : '#ff5d5d'; ctx.lineWidth = 5; ctx.stroke();
    if (!f.ok) {
      ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(origin.x + f.x - 11, origin.y + f.y - 11);
      ctx.lineTo(origin.x + f.x + 11, origin.y + f.y + 11);
      ctx.moveTo(origin.x + f.x + 11, origin.y + f.y - 11);
      ctx.lineTo(origin.x + f.x - 11, origin.y + f.y + 11);
      ctx.stroke();
    }
    text(f.text, origin.x + f.x, origin.y + f.y - 42, 26, f.ok ? '#7dffab' : '#ff9a9a');
  }
}
function button(x, y, w, h, label, opts) {
  const o = opts || {};
  const hover = state.mouse.x >= x && state.mouse.x <= x + w &&
                state.mouse.y >= y && state.mouse.y <= y + h;
  rr(x, y, w, h, 14);
  ctx.fillStyle = o.disabled ? '#4a4258' : hover ? (o.hover || '#ffb84d') : (o.fill || '#e8913c');
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, o.size || 22, o.disabled ? '#9a92ad' : (o.col || '#2e1a08'));
  return { x, y, w, h, disabled: !!o.disabled };
}
let buttons = [];
function addButton(x, y, w, h, label, action, opts) {
  const b = button(x, y, w, h, label, opts);
  b.action = action;
  buttons.push(b);
  return b;
}

function fmtTime(s) {
  const m = Math.floor(s / 60), sec = Math.ceil(s % 60);
  return `${m}:${String(sec === 60 ? 0 : sec).padStart(2, '0')}`;
}
function drawHUD() {
  const lv = level();
  text(`Level ${state.level + 1} · ${lv.name}`, 40, 84, 30, '#ffe9b0', 'left');
  text(lv.blurb, 40, 114, 17, '#cbb8e8', 'left', 'normal');
  // remaining counter — the heart of the game
  rr(520, 58, 240, 72, 16);
  ctx.fillStyle = 'rgba(20,12,38,0.82)'; ctx.fill();
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 2.5; ctx.stroke();
  text(`${remaining()}`, 578, 88, 46, '#ffd94d');
  text(remaining() === 1 ? 'difference' : 'differences', 618, 78, 19, '#f2e3c8', 'left');
  text('left to find', 618, 102, 17, '#cbb8e8', 'left', 'normal');
  // progress dots
  lv.diffs.forEach((d, i) => {
    const x = 640 - ((lv.diffs.length - 1) * 26) / 2 + i * 26;
    ctx.beginPath(); ctx.arc(x, 144, 9, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(d.id) ? '#2ee66b' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    if (state.found.has(d.id)) {
      ctx.strokeStyle = '#0d3a1c'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 4, 144); ctx.lineTo(x - 1, 148); ctx.lineTo(x + 5, 140); ctx.stroke();
    }
  });
  // timer bar
  const frac = Math.max(0, state.timeLeft / lv.time);
  rr(880, 66, 360, 26, 13);
  ctx.fillStyle = 'rgba(20,12,38,0.82)'; ctx.fill();
  rr(884, 70, 352 * frac, 18, 9);
  ctx.fillStyle = state.timeLeft < 30 ? '#ff5d5d' : frac < 0.35 ? '#ffb84d' : '#2ee66b';
  ctx.fill();
  text(`⏱ ${fmtTime(state.timeLeft)}`, 1060, 79, 21, '#ffffff');
  text(`Score ${state.score}`, 1240, 112, 24, '#ffe9b0', 'right');
  if (state.combo >= 2) text(`Combo ×${state.combo}`, 1240, 140, 20, '#7dffab', 'right');
  // bottom bar: message + controls
  const now = performance.now();
  if (now < state.messageUntil) {
    rr(340, 640, 600, 44, 22);
    ctx.fillStyle = 'rgba(20,12,38,0.85)'; ctx.fill();
    text(state.message, 640, 663, 21, '#f6ecc8');
  } else {
    text('Click a difference on either picture · wrong clicks cost 5 seconds',
      640, 663, 18, '#a894c8', 'center', 'normal');
  }
  addButton(36, 640, 150, 46, `💡 Hint ×${state.hints}`, useHint,
    { disabled: state.hints <= 0, size: 20, fill: '#ffd94d', hover: '#ffe37a' });
  addButton(1094, 640, 150, 46, state.paused ? '▶ Resume' : '⏸ Pause',
    () => { state.paused = !state.paused; }, { size: 20, fill: '#8a7ab8', hover: '#a894d8', col: '#ffffff' });
  addButton(196, 640, 110, 46, '↺ Restart', () => startLevel(state.level),
    { size: 19, fill: '#8a7ab8', hover: '#a894d8', col: '#ffffff' });
  addButton(974, 640, 110, 46, '☰ Levels', () => { state.screen = 'title'; },
    { size: 19, fill: '#8a7ab8', hover: '#a894d8', col: '#ffffff' });
}
function drawPlay() {
  drawPanel(LEFT, false);
  drawPanel(RIGHT, true);
  text('ORIGINAL', LEFT.x + PANEL_W / 2, LEFT.y - 22, 17, '#a894c8');
  text('SPOT THE CHANGES', RIGHT.x + PANEL_W / 2, RIGHT.y - 22, 17, '#ffb84d');
  drawHUD();
  if (state.paused) {
    ctx.fillStyle = 'rgba(16,10,32,0.78)'; ctx.fillRect(0, 0, W, H);
    text('Paused', 640, 320, 64, '#ffe9b0');
    text('The lanterns wait for you.', 640, 372, 22, '#cbb8e8', 'center', 'normal');
    addButton(540, 410, 200, 56, '▶ Resume', () => { state.paused = false; }, { size: 24 });
  }
}
function drawTitle() {
  text('🏮 Twin Lanterns 🏮', 640, 108, 68, '#ffe9b0');
  text('Spot the difference — two pictures, a handful of quiet changes.',
    640, 156, 23, '#cbb8e8', 'center', 'normal');
  text('Click a change on either picture to ring it on both. Beat the clock!',
    640, 188, 20, '#a894c8', 'center', 'normal');
  // preview of current level, with a couple already ringed for show
  const savedFound = state.found, savedLevel = state.level;
  state.level = shot === 'title2' ? 3 : 0;
  state.found = new Set(level().diffs.slice(0, 2).map((d) => d.id));
  ctx.save();
  ctx.translate(640 - (PANEL_W * 0.62 + 14), 214);
  ctx.scale(0.62, 0.62);
  drawPanel({ x: 0, y: 0 }, false);
  drawPanel({ x: PANEL_W + 44, y: 0 }, true);
  ctx.restore();
  state.found = savedFound; state.level = savedLevel;
  text(`${remainingPreview()} still hiding in this scene…`, 640, 214 + PANEL_H * 0.62 + 34, 19, '#ffb84d', 'center', 'normal');
  // level select cards
  LEVELS.forEach((lv, i) => {
    const x = 76 + i * 192, y = 574, w = 176, h = 104;
    const locked = i >= state.unlocked;
    const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
    rr(x, y, w, h, 14);
    ctx.fillStyle = locked ? 'rgba(50,42,72,0.9)' : hover ? '#4a3570' : 'rgba(58,42,92,0.95)';
    ctx.fill();
    ctx.strokeStyle = locked ? '#5a5078' : '#ffb84d'; ctx.lineWidth = 2; ctx.stroke();
    text(`${i + 1}`, x + w / 2, y + 26, 26, locked ? '#8a80a8' : '#ffd94d');
    text(lv.name, x + w / 2, y + 54, 18, locked ? '#8a80a8' : '#f6ecc8');
    text(locked ? '🔒 locked' : `${lv.diffs.length} differences · ${fmtTime(lv.time)}`,
      x + w / 2, y + 78, 15, '#cbb8e8', 'center', 'normal');
    const st = state.stars[lv.id] || 0;
    if (st) text('★'.repeat(st) + '☆'.repeat(3 - st), x + w / 2, y + 94, 15, '#ffd94d');
    if (!locked) buttons.push({ x, y, w, h, action: () => startLevel(i) });
  });
  if (state.totalScore > 0) text(`Total score ${state.totalScore}`, 640, 700, 19, '#7dffab');
}
function remainingPreview() {
  return level().diffs.length - 2;
}
function drawEnd() {
  drawPanel(LEFT, false);
  drawPanel(RIGHT, true);
  drawHUD();
  ctx.fillStyle = 'rgba(16,10,32,0.72)'; ctx.fillRect(0, 0, W, H);
  rr(390, 196, 500, 330, 24);
  ctx.fillStyle = '#2e2150'; ctx.fill();
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 3; ctx.stroke();
  if (state.screen === 'lose') {
    text('⏰ Time Up!', 640, 262, 52, '#ff9a9a');
    text(`You found ${state.found.size} of ${level().diffs.length} differences.`,
      640, 316, 23, '#f6ecc8', 'center', 'normal');
    const left = level().diffs.filter((d) => !state.found.has(d.id));
    text(`Still hiding: ${left.map((d) => d.label).join(', ')}`,
      640, 356, 18, '#cbb8e8', 'center', 'normal');
    addButton(470, 400, 160, 54, '↺ Try Again', () => startLevel(state.level), { size: 22 });
    addButton(650, 400, 160, 54, '☰ Levels', () => { state.screen = 'title'; },
      { size: 22, fill: '#8a7ab8', hover: '#a894d8', col: '#ffffff' });
    return;
  }
  const d = state.winDetail || { timeBonus: 0, hintBonus: 0, stars: 1 };
  text(state.screen === 'complete' ? '🏆 All Scenes Solved!' : '🎉 Level Complete!',
    640, 256, 46, '#ffe9b0');
  text('★'.repeat(d.stars) + '☆'.repeat(3 - d.stars), 640, 306, 42, '#ffd94d');
  text(`Score ${state.score}   (time bonus +${d.timeBonus} · hints +${d.hintBonus})`,
    640, 350, 21, '#f6ecc8', 'center', 'normal');
  text(`Best combo ×${state.bestCombo} · mistakes ${state.mistakes} · total ${state.totalScore}`,
    640, 382, 19, '#cbb8e8', 'center', 'normal');
  if (state.screen === 'win') {
    addButton(440, 414, 180, 54, 'Next Level ▶', () => startLevel(state.level + 1), { size: 22 });
    addButton(640, 414, 180, 54, '☰ Levels', () => { state.screen = 'title'; },
      { size: 22, fill: '#8a7ab8', hover: '#a894d8', col: '#ffffff' });
  } else {
    addButton(440, 414, 180, 54, '↺ Play Again', () => { state.totalScore = 0; startLevel(0); }, { size: 22 });
    addButton(640, 414, 180, 54, '☰ Levels', () => { state.screen = 'title'; },
      { size: 22, fill: '#8a7ab8', hover: '#a894d8', col: '#ffffff' });
  }
}

// ---------- input & loop ----------
function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2, oy = (rect.height - H * scale) / 2;
  return { x: (e.clientX - rect.left - ox) / scale, y: (e.clientY - rect.top - oy) / scale };
}
canvas.addEventListener('pointermove', (e) => { state.mouse = toGame(e); });
canvas.addEventListener('pointerdown', (e) => {
  const p = toGame(e);
  state.mouse = p;
  for (const b of buttons) {
    if (!b.disabled && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (state.screen !== 'play' || state.paused) return;
  for (const [origin, side] of [[LEFT, 'left'], [RIGHT, 'right']]) {
    const lx = p.x - origin.x, ly = p.y - origin.y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      clickPanel(side, lx, ly);
      return;
    }
  }
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === ' ') { if (state.screen === 'play') state.paused = !state.paused; }
  else if (k === 'r' && state.screen !== 'title') startLevel(state.level);
  else if (k === 'escape') state.screen = 'title';
  else if (/^[1-6]$/.test(k)) {
    const i = Number(k) - 1;
    if (i < state.unlocked) startLevel(i);
  }
});
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.screen === 'play' && !state.paused && !shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; finishLevel(false); }
  }
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const dpr = canvas.width / rect.width;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#141021'; ctx.fillRect(0, 0, rect.width, rect.height);
  ctx.translate((rect.width - W * scale) / 2, (rect.height - H * scale) / 2);
  ctx.scale(scale, scale);
  buttons = [];
  drawBackground();
  if (state.screen === 'title') drawTitle();
  else if (state.screen === 'play') drawPlay();
  else drawEnd();
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=title|play|play2|win  (deterministic, no timer)
if (shot) {
  state.unlocked = LEVELS.length;
  if (shot === 'play' || shot === 'play2' || shot === 'win') {
    const li = shot === 'play2' ? 3 : shot === 'win' ? 5 : 0;
    startLevel(li);
    const n = shot === 'win' ? level().diffs.length : 3;
    level().diffs.slice(0, n).forEach((d) => state.found.add(d.id));
    state.score = n * 125;
    state.combo = 3; state.bestCombo = 3;
    state.timeLeft = level().time * 0.62;
    state.message = `Found: ${level().diffs[n - 1].label} — ${remaining()} to go`;
    state.messageUntil = performance.now() + 999999;
    if (shot === 'win') {
      state.winDetail = { timeBonus: 930, hintBonus: 200, stars: 3 };
      state.score += 1130; state.totalScore = 8450;
      state.screen = 'complete';
    }
  }
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
}
requestAnimationFrame(frame);
