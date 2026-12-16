// Twin Lanterns — six hand-drawn procedural scenes.
// Each scene is drawn twice: once plain (left) and once with its differences
// applied (right). A difference is an id in the `diff` set; the drawing code
// checks `has(id)` at exactly the spot the player must click.
// Local panel coordinates: 580 x 460.

export const PANEL_W = 580;
export const PANEL_H = 460;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w || 3; c.lineCap = 'round'; c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function heart(c, x, y, s, fill) {
  c.beginPath();
  c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s * 1.2, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
  c.fillStyle = fill; c.fill();
}
function bird(c, x, y, s, col) {
  c.beginPath();
  c.arc(x - s * 0.55, y, s * 0.55, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + s * 0.55, y, s * 0.55, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = col; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 34 * s, 15 * s, fill);
  ellipse(c, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ellipse(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ellipse(c, x + 2 * s, y - 9 * s, 24 * s, 14 * s, fill);
}
function lantern(c, x, y, s, body, glow) {
  if (glow) { const g = c.createRadialGradient(x, y, 2, x, y, 34 * s);
    g.addColorStop(0, 'rgba(255,196,86,0.55)'); g.addColorStop(1, 'rgba(255,196,86,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 34 * s, 0, Math.PI * 2); c.fill(); }
  ellipse(c, x, y, 13 * s, 16 * s, body);
  c.strokeStyle = 'rgba(90,30,20,0.55)'; c.lineWidth = 1.4;
  for (const dx of [-8, -4, 0, 4, 8]) {
    c.beginPath(); c.ellipse(x, y, Math.max(2, (13 - Math.abs(dx)) * s), 16 * s, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = '#7a3b1e';
  c.fillRect(x - 6 * s, y - 19 * s, 12 * s, 4 * s);
  c.fillRect(x - 6 * s, y + 15 * s, 12 * s, 4 * s);
  line(c, x, y + 19 * s, x, y + 27 * s, '#e8b64c', 2.4);
}
function tree(c, x, y, s, leaf, trunk) {
  c.fillStyle = trunk || '#6d4426';
  c.fillRect(x - 5 * s, y - 46 * s, 10 * s, 48 * s);
  circle(c, x, y - 78 * s, 34 * s, leaf);
  circle(c, x - 26 * s, y - 56 * s, 24 * s, leaf);
  circle(c, x + 26 * s, y - 56 * s, 24 * s, leaf);
  circle(c, x, y - 58 * s, 27 * s, leaf);
}
function flower(c, x, y, s, petal, center) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(c, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6 * s, petal);
  }
  circle(c, x, y, 4.6 * s, center || '#ffd94d');
}
function cat(c, x, y, s, fur) {
  ellipse(c, x, y, 20 * s, 13 * s, fur);
  circle(c, x + 17 * s, y - 10 * s, 11 * s, fur);
  poly(c, [[x + 9 * s, y - 17 * s], [x + 11 * s, y - 27 * s], [x + 16 * s, y - 19 * s]], fur);
  poly(c, [[x + 19 * s, y - 19 * s], [x + 24 * s, y - 27 * s], [x + 26 * s, y - 16 * s]], fur);
  c.beginPath(); c.arc(x - 22 * s, y - 6 * s, 12 * s, Math.PI * 0.4, Math.PI * 1.5);
  c.strokeStyle = fur; c.lineWidth = 5 * s; c.lineCap = 'round'; c.stroke();
  circle(c, x + 20 * s, y - 11 * s, 1.8 * s, '#22202b');
  circle(c, x + 27 * s, y - 7 * s, 1.8 * s, '#e88ca0');
}

// ---- Level 1: Harbor Dawn (5 differences) ----
function harbor(c, has) {
  c.fillStyle = grad(c, 0, 300, [[0, '#2b3a6e'], [0.55, '#c65d7b'], [1, '#ffb26b']]);
  c.fillRect(0, 0, PANEL_W, 300);
  // sun (diff: sun bigger / higher glow ring)
  const sunR = has('sun') ? 40 : 30;
  const g = c.createRadialGradient(430, 215, 4, 430, 215, 110);
  g.addColorStop(0, 'rgba(255,214,120,0.8)'); g.addColorStop(1, 'rgba(255,214,120,0)');
  c.fillStyle = g; c.fillRect(300, 90, 280, 220);
  circle(c, 430, 215, sunR, '#ffd98a');
  circle(c, 430, 215, sunR * 0.78, '#ffe9b0');
  cloud(c, 105, 70, 1, 'rgba(255,205,190,0.9)');
  cloud(c, 300, 48, 0.75, 'rgba(255,190,185,0.85)');
  cloud(c, 505, 95, 0.85, 'rgba(255,215,195,0.9)');
  // birds (diff: extra bird)
  bird(c, 150, 120, 13, '#2e2a4a'); bird(c, 195, 100, 10, '#2e2a4a'); bird(c, 110, 150, 9, '#2e2a4a');
  if (has('bird')) bird(c, 250, 135, 12, '#2e2a4a');
  // distant hills + lighthouse
  poly(c, [[0, 300], [0, 235], [120, 205], [240, 255], [330, 300]], '#4a3f6e');
  poly(c, [[330, 300], [450, 240], [580, 275], [580, 300]], '#55477a');
  // lighthouse stripes (diff: stripe colour)
  const stripe = has('lighthouse') ? '#3f7fbf' : '#d64545';
  c.save(); c.beginPath(); c.rect(66, 118, 34, 96); c.clip();
  c.fillStyle = '#f4ead8'; c.fillRect(66, 118, 34, 96);
  c.fillStyle = stripe;
  c.fillRect(66, 132, 34, 16); c.fillRect(66, 164, 34, 16); c.fillRect(66, 196, 34, 16);
  c.restore();
  poly(c, [[62, 118], [104, 118], [96, 100], [70, 100]], '#33304d');
  circle(c, 83, 108, 6, '#ffe9a0');
  const beam = c.createLinearGradient(83, 108, 260, 70);
  beam.addColorStop(0, 'rgba(255,233,160,0.5)'); beam.addColorStop(1, 'rgba(255,233,160,0)');
  c.fillStyle = beam; poly(c, [[83, 104], [265, 58], [265, 92], [83, 114]], beam);
  // sea
  c.fillStyle = grad(c, 300, 460, [[0, '#e8876b'], [0.25, '#7a5a8e'], [1, '#2e3a6e']]);
  c.fillRect(0, 300, PANEL_W, 160);
  c.strokeStyle = 'rgba(255,220,170,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const y = 316 + i * 16, w = 26 + i * 7, x = 430 - w / 2 + ((i * 37) % 23) - 11;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  c.strokeStyle = 'rgba(200,215,255,0.4)';
  for (const [x, y, w] of [[40, 330, 46], [120, 365, 60], [60, 410, 70], [500, 350, 52], [480, 405, 66], [210, 430, 58]]) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  // sailboat (diff: sail colour)
  const sail = has('sail') ? '#ffb84d' : '#f6f1e3';
  line(c, 215, 268, 215, 338, '#4a3220', 5);
  poly(c, [[220, 272], [220, 332], [268, 332]], sail);
  poly(c, [[210, 282], [210, 332], [172, 332]], has('sail') ? '#f6f1e3' : '#ffb84d');
  poly(c, [[162, 338], [278, 338], [258, 362], [184, 362]], '#8a4b2a');
  c.fillStyle = '#6d3a20'; c.fillRect(162, 338, 116, 7);
  // small boat right (diff: flag missing)
  poly(c, [[468, 372], [540, 372], [526, 392], [482, 392]], '#3f6e8e');
  line(c, 504, 372, 504, 330, '#4a3220', 4);
  poly(c, [[508, 334], [508, 368], [534, 368]], '#f2e3c8');
  if (!has('flag')) poly(c, [[504, 330], [504, 344], [522, 337]], '#d64545');
  // dock + crates + lantern post (diff: lantern count)
  c.fillStyle = '#5d4030'; c.fillRect(0, 408, 190, 14);
  for (const x of [18, 80, 150]) c.fillRect(x, 408, 10, 52);
  c.fillStyle = '#a06a3c'; c.fillRect(28, 376, 34, 32); c.fillRect(66, 384, 28, 24);
  c.strokeStyle = '#7a4e28'; c.lineWidth = 2.5;
  c.strokeRect(28, 376, 34, 32); c.strokeRect(66, 384, 28, 24);
  line(c, 28, 376, 62, 408, '#7a4e28', 2.5); line(c, 62, 376, 28, 408, '#7a4e28', 2.5);
  line(c, 140, 408, 140, 330, '#3a2c22', 6);
  lantern(c, 140, 318, 0.85, '#e85d4d', true);
  if (!has('lantern')) lantern(c, 112, 348, 0.65, '#f2a541', true);
  line(c, 140, 336, 112, 334, '#3a2c22', 3);
  cat(c, 105, 398, 0.8, '#33304d');
}

// ---- Level 2: Cozy Bakery (6 differences) ----
function bakery(c, has) {
  c.fillStyle = grad(c, 0, 460, [[0, '#f7e3c2'], [1, '#eecfa3']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // striped wallpaper
  c.fillStyle = 'rgba(214,140,90,0.16)';
  for (let x = 12; x < PANEL_W; x += 44) c.fillRect(x, 0, 18, 330);
  // window with awning (diff: awning stripe colour)
  const awn = has('awning') ? '#4d9e7a' : '#d65d5d';
  rr(c, 356, 52, 184, 196, 10); c.fillStyle = '#bfe0ea'; c.fill();
  c.save(); rr(c, 356, 52, 184, 196, 10); c.clip();
  c.fillStyle = grad(c, 52, 248, [[0, '#a8d4e8'], [1, '#e8f2d8']]); c.fillRect(356, 52, 184, 196);
  circle(c, 492, 96, 20, '#ffd94d');
  cloud(c, 405, 92, 0.6, '#ffffff');
  tree(c, 400, 248, 0.85, '#6fae5a');
  tree(c, 508, 250, 0.7, '#5d9e4d');
  c.restore();
  c.strokeStyle = '#8a5a34'; c.lineWidth = 7; rr(c, 356, 52, 184, 196, 10); c.stroke();
  line(c, 448, 52, 448, 248, '#8a5a34', 6); line(c, 356, 150, 540, 150, '#8a5a34', 6);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? '#f8f0dc' : awn;
    c.beginPath();
    c.moveTo(348 + i * 33, 52); c.lineTo(381 + i * 33, 52);
    c.lineTo(376 + i * 33, 84); c.lineTo(353 + i * 33, 84);
    c.closePath(); c.fill();
    circle(c, 364 + i * 33, 84, 8, i % 2 ? '#f8f0dc' : awn);
  }
  // wall clock (diff: hands time)
  circle(c, 92, 92, 44, '#fffaf0');
  c.strokeStyle = '#8a5a34'; c.lineWidth = 6;
  c.beginPath(); c.arc(92, 92, 44, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 92 + Math.cos(a) * 34, 92 + Math.sin(a) * 34, 92 + Math.cos(a) * 39, 92 + Math.sin(a) * 39, '#8a5a34', 3);
  }
  const ha = has('clock') ? -0.6 : 2.2, ma = has('clock') ? 1.1 : -1.57;
  line(c, 92, 92, 92 + Math.cos(ha) * 22, 92 + Math.sin(ha) * 22, '#33304d', 6);
  line(c, 92, 92, 92 + Math.cos(ma) * 32, 92 + Math.sin(ma) * 32, '#33304d', 4);
  circle(c, 92, 92, 5, '#d65d5d');
  // bunting (diff: one flag colour)
  c.beginPath(); c.moveTo(150, 36); c.quadraticCurveTo(260, 78, 350, 40);
  c.strokeStyle = '#8a5a34'; c.lineWidth = 2.5; c.stroke();
  const flagCols = ['#d65d5d', '#f2a541', '#4d9e7a', '#5d8ed6', '#b07cc6', '#d65d5d'];
  for (let i = 0; i < 6; i++) {
    const t = 0.08 + i * 0.16;
    const x = 150 + 200 * t, y = 36 + 42 * Math.sin(t * Math.PI) * 0.9 - 4 * t;
    const col = has('bunting') && i === 3 ? '#ffd94d' : flagCols[i];
    poly(c, [[x - 13, y], [x + 13, y + 2], [x, y + 26]], col);
  }
  // shelves with jars (diff: jar count / jam colour)
  for (const sy of [168, 238]) {
    c.fillStyle = '#a06a3c'; c.fillRect(36, sy + 44, 272, 10);
    c.fillStyle = '#8a5a34'; c.fillRect(48, sy + 54, 8, 16); c.fillRect(284, sy + 54, 8, 16);
  }
  const jars = [
    [58, 168, '#d64545'], [102, 168, '#f2a541'], [146, 168, '#7a4e9e'], [190, 168, '#4d9e7a'], [234, 168, '#d64545'],
    [58, 238, '#f2d06b'], [102, 238, '#b07cc6'], [146, 238, '#d67a3c'], [190, 238, '#5d8ed6'], [234, 238, '#8fce6b'],
  ];
  jars.forEach(([x, sy, col], i) => {
    if (has('jar') && i === 7) return;
    const fill = has('jam') && i === 2 ? '#4d9e7a' : col;
    rr(c, x, sy, 32, 44, 6); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill();
    rr(c, x + 3, sy + 12, 26, 29, 5); c.fillStyle = fill; c.fill();
    c.fillStyle = '#8a5a34'; c.fillRect(x + 2, sy - 6, 28, 8);
    circle(c, x + 16, sy + 26, 6, 'rgba(255,255,255,0.85)');
  });
  // counter + cake stand (diff: cherries)
  c.fillStyle = '#8a5a34'; c.fillRect(0, 356, PANEL_W, 104);
  c.fillStyle = '#a06a3c'; c.fillRect(0, 348, PANEL_W, 14);
  for (let x = 24; x < PANEL_W; x += 72) { rr(c, x, 378, 52, 62, 6); c.strokeStyle = 'rgba(60,35,18,0.5)'; c.lineWidth = 3; c.stroke(); }
  // cake
  ellipse(c, 150, 348, 74, 10, '#e8e2d4');
  c.fillStyle = '#c9c2b2'; c.fillRect(143, 330, 14, 18);
  rr(c, 92, 292, 116, 40, 8); c.fillStyle = '#f6c6d8'; c.fill();
  rr(c, 92, 292, 116, 14, 7); c.fillStyle = '#fff3f7'; c.fill();
  rr(c, 108, 262, 84, 32, 8); c.fillStyle = '#f9d9a8'; c.fill();
  rr(c, 108, 262, 84, 12, 6); c.fillStyle = '#fff8ec'; c.fill();
  const cherries = has('cherries') ? [126, 150, 174] : [118, 140, 162, 184];
  for (const x of cherries) { circle(c, x, 258, 7, '#c62f4d'); line(c, x, 252, x + 5, 244, '#4d7a3a', 2); }
  // bread loaves + croissants
  for (const [x, s] of [[300, 1], [356, 0.85], [404, 1]]) {
    ellipse(c, x, 336, 30 * s, 16 * s, '#d99a4e');
    c.strokeStyle = '#b57a34'; c.lineWidth = 3;
    for (const dx of [-14, 0, 14]) { c.beginPath(); c.arc(x + dx * s, 330, 7 * s, Math.PI * 1.1, Math.PI * 1.7); c.stroke(); }
  }
  // teapot (diff: heart on teapot)
  ellipse(c, 492, 330, 30, 22, '#5d8ed6');
  circle(c, 492, 306, 7, '#4a74b8');
  poly(c, [[466, 322], [448, 310], [462, 336]], '#5d8ed6');
  c.beginPath(); c.arc(524, 328, 13, -1.1, 1.1); c.strokeStyle = '#4a74b8'; c.lineWidth = 6; c.stroke();
  if (has('teapot')) heart(c, 492, 330, 9, '#ffffff');
  else star(c, 492, 330, 10, '#ffffff');
  cat(c, 262, 332, 0.75, '#e8913c');
}

// ---- Level 3: Spring Garden (7 differences) ----
function garden(c, has) {
  c.fillStyle = grad(c, 0, 300, [[0, '#8ec9e8'], [1, '#dff2e2']]);
  c.fillRect(0, 0, PANEL_W, 300);
  circle(c, 72, 66, 30, '#ffd94d');
  c.strokeStyle = '#f2b63c'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    line(c, 72 + Math.cos(a) * 38, 66 + Math.sin(a) * 38, 72 + Math.cos(a) * 50, 66 + Math.sin(a) * 50, '#f2b63c', 5);
  }
  cloud(c, 220, 62, 0.9, '#ffffff'); cloud(c, 430, 48, 0.75, '#ffffff'); cloud(c, 520, 110, 0.65, '#ffffff');
  // rainbow arcs (diff: missing band colour swap)
  const bands = has('rainbow')
    ? ['#e85d4d', '#f2a541', '#ffd94d', '#5da85d', '#4d9e7a', '#7a4e9e']
    : ['#e85d4d', '#f2a541', '#ffd94d', '#5da85d', '#4d8ed6', '#7a4e9e'];
  c.lineWidth = 11;
  bands.forEach((col, i) => {
    c.beginPath(); c.arc(468, 292, 128 - i * 12, Math.PI, Math.PI * 2);
    c.strokeStyle = col; c.stroke();
  });
  // hills + grass
  ellipse(c, 90, 330, 240, 74, '#7cc46b');
  ellipse(c, 500, 340, 260, 84, '#69b45a');
  c.fillStyle = grad(c, 320, 460, [[0, '#69b45a'], [1, '#4d9440']]);
  c.fillRect(0, 340, PANEL_W, 120);
  // fence
  c.fillStyle = '#f2ead8';
  for (let x = 8; x < PANEL_W; x += 42) {
    c.fillRect(x, 292, 16, 58);
    poly(c, [[x, 292], [x + 8, 280], [x + 16, 292]], '#f2ead8');
  }
  c.fillRect(0, 308, PANEL_W, 9); c.fillRect(0, 332, PANEL_W, 9);
  // big tree with apples (diff: apple count, birdhouse colour)
  tree(c, 118, 360, 1.55, '#4d9440', '#6d4426');
  tree(c, 118, 360, 1.2, '#5da85d', '#6d4426');
  const apples = [[82, 262], [120, 238], [156, 268], [98, 300], [142, 306], [118, 278]];
  apples.forEach(([x, y], i) => { if (!(has('apple') && i === 4)) { circle(c, x, y, 8, '#d64545'); circle(c, x - 2.5, y - 2.5, 2.6, '#ffb0a0'); } });
  // birdhouse
  const bh = has('birdhouse') ? '#b07cc6' : '#d67a3c';
  c.fillStyle = bh; c.fillRect(196, 238, 40, 44);
  poly(c, [[190, 240], [216, 216], [242, 240]], '#8a4b2a');
  circle(c, 216, 258, 9, '#4a3220');
  line(c, 206, 276, 226, 276, '#8a4b2a', 4);
  bird(c, 216, 252, 7, '#5d8ed6');
  // pond (diff: duckling count)
  ellipse(c, 430, 408, 118, 38, '#6db8d6');
  ellipse(c, 430, 402, 104, 30, '#8ecfe8');
  const duck = (x, y, s) => {
    ellipse(c, x, y, 17 * s, 11 * s, '#ffd94d');
    circle(c, x + 13 * s, y - 9 * s, 8 * s, '#ffd94d');
    poly(c, [[x + 19 * s, y - 9 * s], [x + 29 * s, y - 6 * s], [x + 19 * s, y - 4 * s]], '#f28c3c');
    circle(c, x + 15 * s, y - 11 * s, 1.7 * s, '#22202b');
  };
  duck(392, 404, 1.15);
  duck(352, 420, 0.7);
  if (!has('duckling')) duck(440, 424, 0.7);
  // flowers rows (diff: one flower colour, tulip missing)
  const cols = ['#e85d8a', '#f2a541', '#b07cc6', '#e85d4d', '#ffffff', '#ffd94d'];
  let fi = 0;
  for (const y of [386, 420, 446]) {
    for (let x = 30; x < 300; x += 38) {
      const col = has('flower') && fi === 9 ? '#4d8ed6' : cols[fi % cols.length];
      line(c, x, y + 14, x, y + 2, '#3d7a34', 3);
      flower(c, x, y, 0.95, col);
      fi++;
    }
  }
  // watering can (diff: colour)
  const can = has('can') ? '#d65d5d' : '#4d9e7a';
  rr(c, 258, 330, 46, 36, 7); c.fillStyle = can; c.fill();
  poly(c, [[258, 340], [232, 322], [226, 334], [258, 356]], can);
  circle(c, 228, 328, 8, can);
  c.beginPath(); c.arc(281, 330, 17, Math.PI, Math.PI * 2); c.strokeStyle = can; c.lineWidth = 6; c.stroke();
  // butterfly (diff: wing colour / extra butterfly)
  const bf = (x, y, col) => {
    ellipse(c, x - 11, y - 6, 12, 8, col); ellipse(c, x + 11, y - 6, 12, 8, col);
    ellipse(c, x - 9, y + 7, 9, 6, col); ellipse(c, x + 9, y + 7, 9, 6, col);
    ellipse(c, x, y, 3.4, 11, '#33304d');
  };
  bf(300, 150, has('butterfly') ? '#4d8ed6' : '#b07cc6');
  bf(180, 110, '#f2a541');
  if (has('butterfly2')) bf(380, 190, '#e85d8a');
  cat(c, 520, 352, 0.8, '#f2ead8');
}

// ---- Level 4: Night Market (8 differences) ----
function market(c, has) {
  c.fillStyle = grad(c, 0, 460, [[0, '#1d1b3e'], [0.6, '#3a2a5e'], [1, '#5e3350']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // moon (diff: crescent vs full)
  if (has('moon')) {
    circle(c, 516, 62, 26, '#f6ecc8');
    circle(c, 504, 54, 22, '#241f47');
  } else {
    circle(c, 516, 62, 26, '#f6ecc8');
    circle(c, 506, 54, 5, '#e2d4a8'); circle(c, 524, 72, 4, '#e2d4a8');
  }
  // stars (diff: extra bright star)
  const stars = [[40, 40], [110, 78], [180, 34], [250, 66], [320, 40], [390, 80], [450, 34], [70, 130], [300, 118], [420, 130]];
  for (const [x, y] of stars) star(c, x, y, 5, '#ffe9a0');
  if (has('star')) star(c, 210, 105, 10, '#ffffff');
  // rooftops silhouette
  poly(c, [[0, 210], [0, 150], [70, 118], [140, 150], [140, 210]], '#2a2450');
  poly(c, [[420, 210], [420, 142], [500, 112], [580, 142], [580, 210]], '#2a2450');
  for (const [x, y] of [[36, 168], [84, 182], [462, 164], [522, 178]]) {
    c.fillStyle = '#ffd98a'; c.fillRect(x, y, 16, 20);
  }
  // lantern strings (diff: one lantern colour, one missing)
  const stringCols = ['#e85d4d', '#f2a541', '#e85d8a', '#ffd94d', '#4dc9b0', '#e85d4d', '#f2a541', '#e85d8a'];
  c.beginPath(); c.moveTo(-6, 92); c.quadraticCurveTo(290, 168, 586, 88);
  c.strokeStyle = 'rgba(20,16,40,0.9)'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 8; i++) {
    const t = 0.06 + i * 0.126;
    const x = -6 + 592 * t;
    const y = 92 + 76 * Math.sin(t * Math.PI) - 4 * t + 20;
    if (has('lanternMissing') && i === 5) continue;
    const col = has('lanternColour') && i === 2 ? '#4d8ed6' : stringCols[i];
    line(c, x, y - 22, x, y - 14, '#14102a', 2.5);
    lantern(c, x, y, 0.78, col, true);
  }
  // stalls
  const stall = (x, awnA, awnB, sign) => {
    c.fillStyle = '#4a3226'; c.fillRect(x, 268, 168, 140);
    c.fillStyle = '#6d4a30'; c.fillRect(x - 6, 340, 180, 14);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? awnB : awnA;
      c.beginPath();
      c.moveTo(x - 10 + i * 31, 268); c.lineTo(x + 21 + i * 31, 268);
      c.lineTo(x + 14 + i * 31, 228); c.lineTo(x - 3 + i * 31, 228);
      c.closePath(); c.fill();
      circle(c, x + 5 + i * 31, 268, 8, i % 2 ? awnB : awnA);
    }
    rr(c, x + 44, 196, 80, 30, 7); c.fillStyle = '#f6e3b8'; c.fill();
    c.fillStyle = '#7a3b1e'; c.font = 'bold 19px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(sign, x + 84, 212);
  };
  stall(28, '#c64545', '#f6e3b8', 'NOODLES');
  stall(384, has('stallAwning') ? '#4d9e7a' : '#7a4e9e', '#f6e3b8', 'SWEETS');
  // noodle bowls (diff: steam / egg)
  for (const x of [70, 122, 174]) {
    c.beginPath(); c.arc(x, 330, 24, 0, Math.PI); c.fillStyle = '#e8e2d4'; c.fill();
    ellipse(c, x, 330, 24, 6, '#f2c14e');
    if (!(has('steam') && x === 122)) {
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
      for (const dx of [-9, 3]) {
        c.beginPath(); c.moveTo(x + dx, 318);
        c.quadraticCurveTo(x + dx - 6, 306, x + dx, 294); c.stroke();
      }
    }
  }
  if (!has('egg')) { circle(c, 70, 328, 7, '#ffffff'); circle(c, 70, 328, 3.4, '#f2a541'); }
  // sweet jars + lollipops (diff: lollipop colour)
  for (const [x, col] of [[424, '#e85d8a'], [466, '#4dc9b0'], [508, '#ffd94d']]) {
    rr(c, x, 300, 34, 42, 7); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
    rr(c, x + 3, 314, 28, 25, 6); c.fillStyle = col; c.fill();
    c.fillStyle = '#8a5a34'; c.fillRect(x + 2, 293, 30, 8);
  }
  const lolli = has('lollipop') ? '#4d8ed6' : '#e85d4d';
  circle(c, 548, 296, 15, lolli);
  c.strokeStyle = '#ffffff'; c.lineWidth = 3.4;
  c.beginPath(); c.arc(548, 296, 9, 0.4, 4.4); c.stroke();
  c.beginPath(); c.arc(548, 296, 4.5, 2.2, 6.4); c.stroke();
  line(c, 548, 311, 548, 342, '#f6e3b8', 4);
  // centre pole sign + crates (diff: arrow direction)
  line(c, 290, 408, 290, 236, '#3a2c22', 8);
  lantern(c, 290, 222, 0.95, '#e85d4d', true);
  const dir = has('sign') ? -1 : 1;
  c.save(); c.translate(290, 292); c.scale(dir, 1);
  poly(c, [[-6, -15], [58, -15], [74, 0], [58, 15], [-6, 15]], '#a06a3c');
  c.restore();
  c.fillStyle = '#3a2415'; c.font = 'bold 15px Georgia, serif';
  c.textAlign = 'center'; c.fillText('EAT', 290 + dir * 30, 293);
  c.fillStyle = '#7a5636'; c.fillRect(232, 368, 44, 40); c.fillRect(304, 376, 38, 32);
  c.strokeStyle = '#5d4030'; c.lineWidth = 3;
  c.strokeRect(232, 368, 44, 40); c.strokeRect(304, 376, 38, 32);
  // ground + string lights reflection
  c.fillStyle = '#33254d'; c.fillRect(0, 408, PANEL_W, 52);
  for (let x = 24; x < PANEL_W; x += 52) ellipse(c, x, 432, 15, 4, 'rgba(255,205,120,0.35)');
  cat(c, 210, 400, 0.85, '#241f3d');
}

// ---- Level 5: Snow Cabin (9 differences) ----
function cabin(c, has) {
  c.fillStyle = grad(c, 0, 460, [[0, '#27335e'], [0.55, '#5d6fa8'], [1, '#c9d6ee']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  circle(c, 84, 70, 28, '#f6ecc8');
  circle(c, 74, 62, 5, '#e2d4a8');
  for (const [x, y] of [[180, 44], [260, 76], [350, 38], [440, 70], [520, 42], [140, 110], [480, 118]]) {
    star(c, x, y, 5, '#ffffff');
  }
  // aurora (diff: aurora colour)
  const aur = has('aurora') ? 'rgba(180,120,255,0.4)' : 'rgba(90,230,170,0.4)';
  c.fillStyle = aur;
  c.beginPath();
  c.moveTo(150, 30);
  c.bezierCurveTo(280, 90, 380, 10, 580, 66);
  c.lineTo(580, 116);
  c.bezierCurveTo(400, 62, 300, 138, 150, 84);
  c.closePath(); c.fill();
  // mountains
  poly(c, [[0, 300], [110, 168], [230, 300]], '#8fa3c8');
  poly(c, [[82, 204], [110, 168], [140, 206], [122, 196], [108, 208], [94, 196]], '#ffffff');
  poly(c, [[360, 300], [478, 182], [580, 300]], '#7d93bc');
  poly(c, [[450, 216], [478, 182], [508, 218], [490, 206], [476, 220], [462, 208]], '#ffffff');
  // snow ground
  c.fillStyle = grad(c, 292, 460, [[0, '#eef3fc'], [1, '#cddcf2']]);
  c.fillRect(0, 292, PANEL_W, 168);
  ellipse(c, 90, 330, 170, 34, '#f6f9ff');
  ellipse(c, 510, 356, 180, 40, '#e6eefb');
  // pine trees (diff: one tree missing snow / extra tree)
  const pine = (x, y, s, snowy) => {
    c.fillStyle = '#5d4030'; c.fillRect(x - 4 * s, y - 18 * s, 8 * s, 20 * s);
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * s, ty = y - 16 * s - i * 30 * s;
      poly(c, [[x - w / 2, ty], [x + w / 2, ty], [x, ty - 42 * s]], '#2e6e4e');
      if (snowy) poly(c, [[x - w * 0.3, ty - 16 * s], [x + w * 0.3, ty - 16 * s], [x, ty - 42 * s]], 'rgba(255,255,255,0.85)');
    }
  };
  pine(52, 356, 1.15, true);
  pine(128, 376, 0.9, !has('pineSnow'));
  pine(516, 372, 1.05, true);
  pine(462, 344, 0.75, true);
  if (has('pineExtra')) pine(566, 402, 0.85, true);
  // cabin body
  c.fillStyle = '#8a5a34'; c.fillRect(196, 262, 196, 128);
  c.strokeStyle = 'rgba(70,42,20,0.55)'; c.lineWidth = 3;
  for (let y = 284; y < 390; y += 22) line(c, 196, y, 392, y, 'rgba(70,42,20,0.55)', 3);
  // roof + snow cap (diff: chimney smoke)
  poly(c, [[176, 268], [294, 188], [412, 268]], '#6d3a2a');
  poly(c, [[176, 268], [294, 188], [412, 268], [392, 268], [294, 206], [196, 268]], '#ffffff');
  c.fillStyle = '#7a7a86'; c.fillRect(342, 196, 26, 44);
  c.fillStyle = '#ffffff'; c.fillRect(338, 190, 34, 10);
  if (!has('smoke')) {
    circle(c, 362, 172, 11, 'rgba(255,255,255,0.9)');
    circle(c, 376, 150, 14, 'rgba(255,255,255,0.8)');
    circle(c, 396, 124, 17, 'rgba(255,255,255,0.65)');
  }
  // windows (diff: window light / curtains)
  const win = (x, lit, curtain) => {
    rr(c, x, 292, 46, 50, 6);
    c.fillStyle = lit ? '#ffd98a' : '#33406e'; c.fill();
    if (curtain) {
      c.fillStyle = '#c64545';
      c.fillRect(x + 3, 295, 13, 44); c.fillRect(x + 30, 295, 13, 44);
    }
    c.strokeStyle = '#5d3a20'; c.lineWidth = 5; rr(c, x, 292, 46, 50, 6); c.stroke();
    line(c, x + 23, 292, x + 23, 342, '#5d3a20', 4);
  };
  win(216, true, has('curtain'));
  win(326, !has('windowLight'), false);
  // door + wreath (diff: wreath bow colour)
  rr(c, 272, 308, 44, 82, 8); c.fillStyle = '#5d8a4d'; c.fill();
  c.strokeStyle = '#40603a'; c.lineWidth = 4; rr(c, 272, 308, 44, 82, 8); c.stroke();
  circle(c, 306, 352, 4, '#ffd94d');
  c.beginPath(); c.arc(294, 330, 13, 0, Math.PI * 2);
  c.strokeStyle = '#2e6e4e'; c.lineWidth = 8; c.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(c, 294 + Math.cos(a) * 13, 330 + Math.sin(a) * 13, 3, '#d64545');
  }
  const bow = has('wreath') ? '#4d8ed6' : '#ffd94d';
  poly(c, [[294, 344], [282, 336], [282, 352]], bow);
  poly(c, [[294, 344], [306, 336], [306, 352]], bow);
  // snowman (diff: scarf colour, carrot nose, buttons)
  circle(c, 118, 404, 34, '#ffffff');
  circle(c, 118, 356, 24, '#ffffff');
  circle(c, 118, 322, 17, '#ffffff');
  circle(c, 112, 318, 2.6, '#22202b'); circle(c, 124, 318, 2.6, '#22202b');
  if (!has('nose')) poly(c, [[118, 322], [118, 328], [140, 326]], '#f28c3c');
  const scarf = has('scarf') ? '#4d9e7a' : '#d64545';
  c.fillStyle = scarf; c.fillRect(100, 336, 36, 10);
  c.fillRect(124, 342, 10, 30);
  const buttons = has('buttons') ? [356, 380] : [356, 378, 400];
  for (const y of buttons) circle(c, 118, y, 4, '#33304d');
  line(c, 96, 362, 64, 338, '#6d4426', 5);
  line(c, 140, 362, 172, 342, '#6d4426', 5);
  // sled + lantern (diff: sled colour)
  const sled = has('sled') ? '#4d8ed6' : '#c64545';
  c.strokeStyle = sled; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(428, 424); c.lineTo(512, 424);
  c.quadraticCurveTo(530, 424, 528, 406); c.stroke();
  c.fillStyle = sled; c.fillRect(436, 404, 72, 8);
  for (const x of [444, 470, 496]) c.fillRect(x, 404, 6, 20);
  lantern(c, 468, 382, 0.8, '#f2a541', true);
  // footprints
  c.fillStyle = 'rgba(140,165,205,0.7)';
  for (const [x, y] of [[250, 420], [272, 434], [240, 446], [300, 420]]) ellipse(c, x, y, 8, 4, 'rgba(140,165,205,0.7)');
}

// ---- Level 6: Coral Aquarium (10 differences) ----
function aquarium(c, has) {
  c.fillStyle = grad(c, 0, 460, [[0, '#7fd4e8'], [0.5, '#2e8fb8'], [1, '#16608e']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // light rays
  c.fillStyle = 'rgba(255,255,220,0.16)';
  for (const x of [70, 210, 360, 490]) {
    poly(c, [[x, 0], [x + 46, 0], [x + 110, 460], [x + 10, 460]], 'rgba(255,255,220,0.13)');
  }
  // bubbles (diff: extra bubble column)
  const bubble = (x, y, r) => {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.stroke();
    circle(c, x - r * 0.35, y - r * 0.35, r * 0.22, 'rgba(255,255,255,0.9)');
  };
  for (const [x, y, r] of [[92, 120, 9], [104, 88, 6], [88, 58, 4.5], [500, 150, 8], [512, 116, 5.5], [300, 70, 6]]) bubble(x, y, r);
  if (has('bubbles')) for (const [x, y, r] of [[408, 210, 8], [420, 176, 5.5], [404, 148, 4]]) bubble(x, y, r);
  // sandy floor
  c.fillStyle = grad(c, 392, 460, [[0, '#f2dfae'], [1, '#dfc184']]);
  c.beginPath(); c.moveTo(0, 408);
  c.quadraticCurveTo(150, 384, 300, 402);
  c.quadraticCurveTo(450, 420, 580, 398);
  c.lineTo(580, 460); c.lineTo(0, 460); c.closePath(); c.fill();
  // corals (diff: coral colour)
  const coral = (x, y, s, col) => {
    c.strokeStyle = col; c.lineWidth = 9 * s; c.lineCap = 'round';
    line(c, x, y, x, y - 44 * s, col, 10 * s);
    line(c, x, y - 26 * s, x - 22 * s, y - 48 * s, col, 8 * s);
    line(c, x, y - 32 * s, x + 24 * s, y - 56 * s, col, 8 * s);
    line(c, x - 22 * s, y - 48 * s, x - 30 * s, y - 66 * s, col, 6 * s);
    line(c, x + 24 * s, y - 56 * s, x + 34 * s, y - 72 * s, col, 6 * s);
    for (const [px, py] of [[x, y - 46 * s], [x - 31 * s, y - 68 * s], [x + 35 * s, y - 74 * s]]) circle(c, px, py, 6 * s, col);
  };
  coral(64, 428, 1.1, has('coral') ? '#b07cc6' : '#ff7a6b');
  coral(520, 432, 0.95, '#ff9e5e');
  coral(150, 440, 0.7, '#e85d8a');
  // seaweed (diff: strand missing)
  const weed = (x, h, col) => {
    c.beginPath(); c.moveTo(x, 440);
    c.bezierCurveTo(x - 14, 440 - h * 0.35, x + 14, 440 - h * 0.65, x - 4, 440 - h);
    c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round'; c.stroke();
  };
  weed(196, 128, '#2e9e6b'); weed(220, 96, '#3db87e');
  if (!has('seaweed')) weed(244, 142, '#2e9e6b');
  weed(452, 110, '#2e9e6b'); weed(476, 84, '#3db87e');
  // treasure chest (diff: gems)
  rr(c, 300, 386, 92, 52, 8); c.fillStyle = '#8a5a34'; c.fill();
  c.beginPath(); c.arc(346, 388, 46, Math.PI, Math.PI * 2); c.fillStyle = '#a06a3c'; c.fill();
  c.fillStyle = '#6d4426'; c.fillRect(300, 382, 92, 9);
  rr(c, 336, 392, 20, 24, 4); c.fillStyle = '#ffd94d'; c.fill();
  circle(c, 346, 402, 4, '#8a6a1e');
  const gems = has('gems') ? [[316, 380, '#4dc9b0'], [346, 372, '#e85d8a']] : [[312, 380, '#4dc9b0'], [346, 370, '#e85d8a'], [380, 380, '#7ab8ff']];
  for (const [x, y, col] of gems) poly(c, [[x, y - 11], [x + 9, y], [x, y + 11], [x - 9, y]], col);
  // turtle (diff: shell pattern)
  ellipse(c, 150, 190, 52, 34, '#4d9e6b');
  ellipse(c, 150, 186, 42, 27, '#6db87e');
  circle(c, 206, 182, 14, '#7cc48e');
  circle(c, 211, 178, 2.6, '#16302a');
  ellipse(c, 116, 222, 17, 9, '#6db87e'); ellipse(c, 182, 222, 17, 9, '#6db87e');
  if (has('turtle')) star(c, 150, 186, 15, '#2e7a4d');
  else { circle(c, 132, 178, 9, '#2e7a4d'); circle(c, 166, 196, 8, '#2e7a4d'); circle(c, 152, 168, 6, '#2e7a4d'); }
  // fish school (diff: fish colour, fish count)
  const fish = (x, y, s, col, flip) => {
    c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
    ellipse(c, 0, 0, 20, 11, col);
    poly(c, [[-18, 0], [-32, -11], [-32, 11]], col);
    circle(c, 11, -2, 2.8, '#16302a');
    c.beginPath(); c.arc(4, 0, 9, -1.1, 1.1); c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 3; c.stroke();
    c.restore();
  };
  fish(330, 120, 1.15, has('fishColour') ? '#b07cc6' : '#ffb84d', false);
  fish(392, 92, 0.9, '#ff8a5e', false);
  fish(286, 84, 0.8, '#ffd94d', false);
  if (!has('fishCount')) fish(438, 128, 0.85, '#ff8a5e', false);
  fish(96, 300, 1, '#4dc9b0', false);
  fish(470, 262, 1.05, '#e85d8a', true);
  // jellyfish (diff: tentacle count / colour)
  const jelly = (x, y, col, tentacles) => {
    c.beginPath(); c.arc(x, y, 26, Math.PI, Math.PI * 2);
    c.quadraticCurveTo(x + 14, y + 12, x, y + 8);
    c.quadraticCurveTo(x - 14, y + 12, x - 26, y);
    c.fillStyle = col; c.fill();
    circle(c, x - 8, y - 12, 4, 'rgba(255,255,255,0.7)');
    c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < tentacles; i++) {
      const tx = x - 18 + i * (36 / Math.max(1, tentacles - 1));
      c.beginPath(); c.moveTo(tx, y + 8);
      c.quadraticCurveTo(tx - 7, y + 30, tx + 3, y + 52); c.stroke();
    }
  };
  jelly(508, 196, has('jellyColour') ? '#7ab8ff' : '#f2a8d8', 5);
  jelly(66, 210, '#b8a8f2', has('jellyTentacles') ? 3 : 5);
  // starfish + shells (diff: starfish colour)
  star(c, 248, 428, 17, has('starfish') ? '#4dc9b0' : '#ff9e5e');
  circle(c, 248, 428, 3.4, '#fff3e0');
  for (const [x, col] of [[96, '#f6c6d8'], [420, '#ffffff'], [548, '#f2dfae']]) {
    c.beginPath(); c.arc(x, 438, 13, Math.PI, Math.PI * 2); c.fillStyle = col; c.fill();
    c.strokeStyle = 'rgba(160,120,80,0.6)'; c.lineWidth = 2;
    for (const dx of [-8, 0, 8]) line(c, x, 438, x + dx, 427, 'rgba(160,120,80,0.6)', 2);
  }
  // anchor (diff: anchor present)
  if (!has('anchor')) {
    c.strokeStyle = '#5d6a7a'; c.lineWidth = 7; c.lineCap = 'round';
    line(c, 540, 330, 540, 392, '#5d6a7a', 7);
    line(c, 520, 348, 560, 348, '#5d6a7a', 6);
    c.beginPath(); c.arc(540, 384, 22, 0.25, Math.PI - 0.25); c.stroke();
    c.beginPath(); c.arc(540, 322, 9, 0, Math.PI * 2); c.stroke();
  }
}

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dawn', time: 150, draw: harbor,
    blurb: 'Sails, stripes and one sleepy dock cat.',
    diffs: [
      { id: 'sun', x: 430, y: 215, r: 52, label: 'the sun grew' },
      { id: 'bird', x: 250, y: 135, r: 32, label: 'an extra bird' },
      { id: 'lighthouse', x: 83, y: 165, r: 42, label: 'lighthouse stripes' },
      { id: 'sail', x: 222, y: 305, r: 52, label: 'sail colours swapped' },
      { id: 'flag', x: 512, y: 337, r: 30, label: 'the little flag is gone' },
      { id: 'lantern', x: 112, y: 348, r: 34, label: 'a lantern went out' },
    ],
  },
  {
    id: 'bakery', name: 'Cozy Bakery', time: 180, draw: bakery,
    blurb: 'Jam jars, cherries and a clock that lies.',
    diffs: [
      { id: 'awning', x: 448, y: 66, r: 52, label: 'awning colour' },
      { id: 'clock', x: 92, y: 92, r: 50, label: 'the clock hands moved' },
      { id: 'bunting', x: 262, y: 72, r: 34, label: 'one bunting flag' },
      { id: 'jam', x: 162, y: 190, r: 32, label: 'purple jam turned green' },
      { id: 'jar', x: 162, y: 260, r: 32, label: 'a jar vanished' },
      { id: 'cherries', x: 150, y: 258, r: 46, label: 'one cherry fewer' },
      { id: 'teapot', x: 492, y: 330, r: 40, label: 'star became a heart' },
    ],
  },
  {
    id: 'garden', name: 'Spring Garden', time: 210, draw: garden,
    blurb: 'Ducklings, apples and a rainbow out of order.',
    diffs: [
      { id: 'rainbow', x: 468, y: 212, r: 44, label: 'a rainbow band changed' },
      { id: 'apple', x: 142, y: 306, r: 30, label: 'an apple is missing' },
      { id: 'birdhouse', x: 216, y: 260, r: 40, label: 'birdhouse colour' },
      { id: 'duckling', x: 440, y: 424, r: 36, label: 'a duckling wandered off' },
      { id: 'flower', x: 68, y: 420, r: 30, label: 'one blue flower' },
      { id: 'can', x: 272, y: 348, r: 44, label: 'watering can colour' },
      { id: 'butterfly', x: 300, y: 150, r: 36, label: 'butterfly wings' },
      { id: 'butterfly2', x: 380, y: 190, r: 36, label: 'a third butterfly' },
    ],
  },
  {
    id: 'market', name: 'Night Market', time: 240, draw: market,
    blurb: 'Lanterns, noodles and sweets after dark.',
    diffs: [
      { id: 'moon', x: 516, y: 62, r: 40, label: 'the moon waned' },
      { id: 'star', x: 210, y: 105, r: 30, label: 'a bright new star' },
      { id: 'lanternColour', x: 179, y: 170, r: 36, label: 'one blue lantern' },
      { id: 'lanternMissing', x: 402, y: 172, r: 36, label: 'a lantern is missing' },
      { id: 'stallAwning', x: 468, y: 248, r: 52, label: 'sweet stall awning' },
      { id: 'steam', x: 122, y: 306, r: 34, label: 'the steam stopped' },
      { id: 'egg', x: 70, y: 328, r: 30, label: 'the egg is gone' },
      { id: 'lollipop', x: 548, y: 296, r: 32, label: 'lollipop colour' },
      { id: 'sign', x: 290, y: 292, r: 48, label: 'the sign flipped' },
    ],
  },
  {
    id: 'cabin', name: 'Snow Cabin', time: 270, draw: cabin,
    blurb: 'Aurora, a snowman and warm windows.',
    diffs: [
      { id: 'aurora', x: 400, y: 72, r: 58, label: 'aurora turned violet' },
      { id: 'smoke', x: 374, y: 150, r: 44, label: 'chimney smoke stopped' },
      { id: 'curtain', x: 239, y: 317, r: 40, label: 'red curtains appeared' },
      { id: 'windowLight', x: 349, y: 317, r: 40, label: 'a window went dark' },
      { id: 'wreath', x: 294, y: 344, r: 32, label: 'wreath bow colour' },
      { id: 'nose', x: 130, y: 325, r: 30, label: 'carrot nose missing' },
      { id: 'scarf', x: 118, y: 356, r: 40, label: 'scarf colour' },
      { id: 'pineSnow', x: 128, y: 322, r: 46, label: 'snow slid off a pine' },
      { id: 'sled', x: 472, y: 414, r: 50, label: 'sled colour' },
    ],
  },
  {
    id: 'aquarium', name: 'Coral Aquarium', time: 300, draw: aquarium,
    blurb: 'A turtle, a treasure chest and ten quiet changes.',
    diffs: [
      { id: 'bubbles', x: 410, y: 182, r: 42, label: 'extra bubbles' },
      { id: 'coral', x: 64, y: 382, r: 52, label: 'coral turned violet' },
      { id: 'seaweed', x: 244, y: 368, r: 44, label: 'a seaweed strand is gone' },
      { id: 'gems', x: 380, y: 380, r: 32, label: 'a gem is missing' },
      { id: 'turtle', x: 150, y: 186, r: 56, label: 'turtle shell pattern' },
      { id: 'fishColour', x: 330, y: 120, r: 42, label: 'the lead fish changed colour' },
      { id: 'fishCount', x: 438, y: 128, r: 38, label: 'a fish left the school' },
      { id: 'jellyColour', x: 508, y: 196, r: 42, label: 'jellyfish colour' },
      { id: 'jellyTentacles', x: 66, y: 232, r: 42, label: 'fewer tentacles' },
      { id: 'starfish', x: 248, y: 428, r: 34, label: 'starfish colour' },
    ],
  },
];
