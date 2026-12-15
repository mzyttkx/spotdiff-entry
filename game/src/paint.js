// Scene painters. Each painter draws one picture into a 560x420 canvas.
// `diff` is a Set of difference ids that are ACTIVE in this copy: the
// original is painted with an empty set, the twin with every id of the
// level, so each `has(id)` branch is exactly one spot-the-difference.

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 560, 420);
}
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function cloud(ctx, x, y, s, color) {
  ellipse(ctx, x, y, 42 * s, 15 * s, color);
  ellipse(ctx, x - 26 * s, y + 5 * s, 28 * s, 11 * s, color);
  ellipse(ctx, x + 28 * s, y + 5 * s, 30 * s, 12 * s, color);
  ellipse(ctx, x + 2 * s, y - 10 * s, 26 * s, 13 * s, color);
}
function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}
function windowPane(ctx, x, y, w, h, lit) {
  rect(ctx, x - 2, y - 2, w + 4, h + 4, '#4a3428');
  rect(ctx, x, y, w, h, lit ? '#ffd98a' : '#33455e');
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#4a3428', 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, '#4a3428', 2);
  if (lit) { ctx.fillStyle = 'rgba(255,217,138,0.25)'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w, 0, Math.PI * 2); ctx.fill(); }
}

// ---------------------------------------------------------------- Harbor
export function paintHarbor(ctx, diff) {
  const has = id => diff.has(id);
  sky(ctx, [[0, '#7fb2dd'], [0.45, '#c9d9e8'], [0.72, '#f7cf9a'], [1, '#f2a56b']]);
  circle(ctx, 468, 84, 34, '#fff3c4');
  circle(ctx, 468, 84, 46, 'rgba(255,220,150,0.35)');
  cloud(ctx, 120, 58, 1, 'rgba(255,255,255,0.9)');
  cloud(ctx, 330, 42, 0.75, 'rgba(255,255,255,0.75)');
  cloud(ctx, 500, 150, 0.6, 'rgba(255,244,224,0.8)');
  bird(ctx, 238, 84, 1, '#33506e');
  bird(ctx, 272, 66, 0.8, '#33506e');
  if (!has('bird')) bird(ctx, 306, 92, 0.9, '#33506e'); // diff: bird
  bird(ctx, 420, 52, 0.7, '#33506e');

  // distant headland + sea
  tri(ctx, 0, 268, 150, 208, 300, 268, '#6d87a3');
  tri(ctx, 330, 268, 470, 222, 560, 268, '#7d97b0');
  const sea = ctx.createLinearGradient(0, 262, 0, 420);
  sea.addColorStop(0, '#4d84ad'); sea.addColorStop(1, '#2c5a80');
  ctx.fillStyle = sea; ctx.fillRect(0, 262, 560, 158);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 278 + (i * 37) % 128, x = (i * 83) % 520;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22 + (i % 4) * 7, y); ctx.stroke();
  }
  ellipse(ctx, 468, 300, 30, 5, 'rgba(255,220,150,0.55)');
  ellipse(ctx, 462, 330, 40, 6, 'rgba(255,220,150,0.4)');
  ellipse(ctx, 474, 362, 26, 5, 'rgba(255,220,150,0.35)');

  // lighthouse on rocks (left)
  ellipse(ctx, 92, 300, 66, 20, '#5b6672');
  ellipse(ctx, 70, 292, 40, 15, '#6b7682');
  const stripe = has('stripe') ? '#7a4fa3' : '#d64541'; // diff: stripe
  for (let i = 0; i < 5; i++) {
    const y = 132 + i * 32, w = 30 + i * 3.4;
    ctx.fillStyle = i % 2 ? stripe : '#f6f1e7';
    ctx.beginPath();
    ctx.moveTo(92 - w / 2, y + 32); ctx.lineTo(92 - (w - 3) / 2, y);
    ctx.lineTo(92 + (w - 3) / 2, y); ctx.lineTo(92 + w / 2, y + 32);
    ctx.closePath(); ctx.fill();
  }
  rect(ctx, 72, 116, 40, 16, '#33455e');
  rect(ctx, 80, 96, 24, 22, '#ffd98a');
  line(ctx, 92, 96, 92, 118, '#33455e', 3);
  tri(ctx, 74, 96, 110, 96, 92, 74, '#33455e');
  circle(ctx, 92, 72, 4, '#33455e');
  ctx.fillStyle = 'rgba(255,217,138,0.20)';
  ctx.beginPath(); ctx.moveTo(104, 104); ctx.lineTo(240, 78); ctx.lineTo(240, 132); ctx.closePath(); ctx.fill();
  windowPane(ctx, 86, 196, 12, 16, true);

  // harbor houses (middle shore)
  rect(ctx, 168, 262, 210, 14, '#8a6a4a');
  const houses = [
    [182, '#e8b04b', '#a34a3a'], [232, '#d97b5f', '#7a4a5e'], [282, '#e5d3a8', '#5e7a8a'], [330, '#c96f4a', '#6b4a7a'],
  ];
  houses.forEach(([x, wall, roof], i) => {
    rect(ctx, x, 224, 42, 40, wall);
    tri(ctx, x - 4, 224, x + 46, 224, x + 21, 200, roof);
    const lit = !(i === 1 && has('window')); // diff: window
    windowPane(ctx, x + 7, 234, 11, 13, lit);
    windowPane(ctx, x + 24, 234, 11, 13, i !== 2);
    rect(ctx, x + 16, 248, 10, 16, '#4a3428');
  });

  // dock + lamp + crates
  rect(ctx, 140, 318, 300, 10, '#7a5a3e');
  for (let x = 150; x < 440; x += 36) rect(ctx, x, 328, 8, 30, '#5e4430');
  for (let x = 146; x < 436; x += 24) line(ctx, x, 318, x + 12, 318, 'rgba(0,0,0,0.25)', 2);
  line(ctx, 196, 318, 196, 262, '#33455e', 5);
  line(ctx, 196, 262, 214, 262, '#33455e', 4);
  const lampLit = !has('lamp'); // diff: lamp
  circle(ctx, 216, 270, 9, lampLit ? '#ffe9a8' : '#5b6672');
  if (lampLit) circle(ctx, 216, 270, 20, 'rgba(255,233,168,0.35)');
  rect(ctx, 208, 258, 16, 5, '#33455e');
  const crate = (x, y, s) => {
    rect(ctx, x, y, 30 * s, 26 * s, '#b07a45');
    ctx.strokeStyle = '#7a5228'; ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, 30 * s - 2, 26 * s - 2);
    line(ctx, x, y, x + 30 * s, y + 26 * s, '#7a5228', 2);
    line(ctx, x + 30 * s, y, x, y + 26 * s, '#7a5228', 2);
  };
  crate(452, 292, 1); crate(452, 266, 1); crate(486, 292, 1);
  if (has('crate')) crate(486, 266, 1); // diff: crate
  ellipse(ctx, 420, 312, 16, 7, '#c9a86a');
  ellipse(ctx, 420, 306, 13, 6, '#d9ba7e');

  // fishing boat (right)
  const bx = 356, by = 330;
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(bx - 58, by); ctx.lineTo(bx + 66, by); ctx.lineTo(bx + 44, by + 26);
  ctx.lineTo(bx - 34, by + 26); ctx.closePath(); ctx.fill();
  rect(ctx, bx - 58, by - 7, 124, 8, '#7a3428');
  line(ctx, bx + 2, by - 6, bx + 2, by - 118, '#5e4430', 5);
  tri(ctx, bx + 8, by - 112, bx + 8, by - 14, bx + 56, by - 14, '#f6f1e7');
  tri(ctx, bx - 4, by - 104, bx - 4, by - 14, bx - 44, by - 14, '#f2d8a8');
  if (has('patch')) { // diff: patch
    rect(ctx, bx + 20, by - 62, 17, 15, '#7fb2dd');
    ctx.strokeStyle = '#4d84ad'; ctx.lineWidth = 1.6;
    ctx.setLineDash([3, 3]); ctx.strokeRect(bx + 20, by - 62, 17, 15); ctx.setLineDash([]);
  }
  tri(ctx, bx + 2, by - 118, bx + 2, by - 102, bx + 30, by - 110,
    has('flag') ? '#1f9e8e' : '#e23b3b'); // diff: flag
  circle(ctx, bx - 22, by + 12, 7, '#f6f1e7');
  circle(ctx, bx - 22, by + 12, 7, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#d64541'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(bx - 22, by + 12, 7, 0, Math.PI * 2); ctx.stroke();
  ellipse(ctx, bx + 4, by + 34, 66, 6, 'rgba(255,255,255,0.35)');
  // buoy + gull on post
  tri(ctx, 512, 356, 528, 356, 520, 332, '#e23b3b');
  rect(ctx, 510, 356, 20, 7, '#f6f1e7');
  line(ctx, 128, 348, 128, 314, '#5e4430', 6);
  ellipse(ctx, 128, 306, 13, 8, '#ffffff');
  circle(ctx, 140, 300, 6, '#ffffff');
  tri(ctx, 145, 300, 156, 303, 145, 305, '#f2a541');
  circle(ctx, 141, 299, 1.8, '#222');
  line(ctx, 124, 312, 124, 318, '#f2a541', 2);
}

// ---------------------------------------------------------------- Market
export function paintMarket(ctx, diff) {
  const has = id => diff.has(id);
  sky(ctx, [[0, '#8fd0f2'], [0.55, '#cdeef7'], [1, '#fdf3d8']]);
  circle(ctx, 66, 58, 28, '#fff3c4');
  cloud(ctx, 210, 52, 0.85, 'rgba(255,255,255,0.95)');
  cloud(ctx, 450, 40, 0.7, 'rgba(255,255,255,0.9)');
  bird(ctx, 330, 78, 0.8, '#3a5a74');
  bird(ctx, 368, 62, 0.65, '#3a5a74');

  // clock tower behind stalls
  rect(ctx, 470, 92, 52, 190, '#e5d3a8');
  tri(ctx, 462, 92, 530, 92, 496, 52, '#a34a3a');
  circle(ctx, 496, 128, 21, '#fffaf0');
  ctx.strokeStyle = '#4a3428'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(496, 128, 21, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(ctx, 496 + Math.sin(a) * 16, 128 - Math.cos(a) * 16,
      496 + Math.sin(a) * 19, 128 - Math.cos(a) * 19, '#4a3428', 2);
  }
  const hourA = (has('clock') ? 4 : 12) * Math.PI / 6; // diff: clock
  line(ctx, 496, 128, 496 + Math.sin(hourA) * 11, 128 - Math.cos(hourA) * 11, '#222', 4);
  line(ctx, 496, 128, 496, 128 - 16, '#222', 3);
  windowPane(ctx, 488, 176, 16, 22, false);
  rect(ctx, 484, 238, 24, 44, '#6b4a2e');

  // bunting across the square
  ctx.strokeStyle = 'rgba(74,52,40,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(8, 96); ctx.quadraticCurveTo(240, 140, 468, 100); ctx.stroke();
  const buntColors = ['#e23b3b', '#f2a541', '#1f9e8e', '#4d84ad', '#e86aa8'];
  for (let i = 0; i < 13; i++) {
    if (i === 6 && has('bunting')) continue; // diff: bunting
    const t = i / 12, x = 14 + t * 444;
    const y = 98 + Math.sin(t * Math.PI) * 26 - t * 2;
    tri(ctx, x - 9, y, x + 9, y, x, y + 20, buntColors[i % 5]);
  }

  // ground
  rect(ctx, 0, 330, 560, 90, '#d9b98a');
  for (let i = 0; i < 40; i++) {
    ellipse(ctx, (i * 67) % 560, 342 + (i * 29) % 68, 16, 4, 'rgba(160,120,70,0.35)');
  }

  // left stall: fruit
  const stall = (x, awningA, awningB) => {
    rect(ctx, x, 238, 8, 104, '#7a5228');
    rect(ctx, x + 152, 238, 8, 104, '#7a5228');
    rect(ctx, x - 6, 300, 172, 14, '#8a6a4a');
    rect(ctx, x - 6, 314, 172, 30, '#a87c50');
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? awningA : awningB;
      ctx.beginPath();
      ctx.moveTo(x - 14 + i * 24, 238); ctx.lineTo(x - 2 + i * 24, 196);
      ctx.lineTo(x + 22 + i * 24, 196); ctx.lineTo(x + 10 + i * 24, 238);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(x - 2 + i * 24, 238, 12, 0, Math.PI); ctx.fill();
    }
  };
  stall(36, has('awning') ? '#1f9e8e' : '#e23b3b', '#fff6e8'); // diff: awning
  // fruit crates on the counter
  const fruitCrate = (x, y, fruit, count) => {
    rect(ctx, x, y, 52, 22, '#b07a45');
    ctx.strokeStyle = '#7a5228'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, 50, 20);
    for (let i = 0; i < count; i++) {
      circle(ctx, x + 9 + (i % 5) * 9, y - 3 - Math.floor(i / 5) * 8, 5.5, fruit);
    }
  };
  fruitCrate(44, 278, '#e23b3b', has('apples') ? 7 : 10); // diff: apples
  fruitCrate(104, 278, '#f2a541', 9);
  fruitCrate(164, 278, '#8fce5a', 8);
  // price tag
  rect(ctx, 58, 252, 30, 18, '#fffaf0');
  ctx.fillStyle = '#333'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(has('price') ? '5' : '3', 73, 266); // diff: price
  // sign
  rect(ctx, 118, 158, 104, 30, '#6b4a2e');
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(has('sign') ? 'FRUIT!' : 'FRUITS', 170, 180); // diff: sign

  // right stall: flowers + balloons
  stall(300, '#4d84ad', '#fff6e8');
  const pot = (x, flower) => {
    tri(ctx, x, 300, x + 26, 300, x + 21, 276, '#b45a32');
    rect(ctx, x - 2, 270, 30, 8, '#c96f4a');
    for (let i = 0; i < 5; i++) {
      const fx = x + 3 + i * 5, fy = 258 - (i % 2) * 7;
      line(ctx, x + 13, 272, fx, fy + 4, '#3e7a3a', 2);
      circle(ctx, fx, fy, 5, flower);
      circle(ctx, fx, fy, 2, '#fff3c4');
    }
  };
  pot(312, '#e86aa8'); pot(356, '#f2a541');
  if (!has('pot')) pot(400, '#a06ae8'); // diff: pot
  const balloon = (x, y, color) => {
    ellipse(ctx, x, y, 17, 21, color);
    ellipse(ctx, x - 6, y - 7, 5, 8, 'rgba(255,255,255,0.55)');
    tri(ctx, x - 4, y + 20, x + 4, y + 20, x, y + 27, color);
    ctx.strokeStyle = 'rgba(60,60,60,0.6)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y + 27);
    ctx.quadraticCurveTo(x + 6, y + 48, x - 2, y + 66); ctx.stroke();
  };
  balloon(452, 196, has('balloon') ? '#e86aa8' : '#e23b3b'); // diff: balloon
  balloon(486, 214, '#f2a541');
  balloon(424, 222, '#1f9e8e');

  // cat on the ground (diff: cat)
  if (!has('cat')) {
    ellipse(ctx, 252, 368, 24, 13, '#4a4a55');
    circle(ctx, 274, 356, 11, '#4a4a55');
    tri(ctx, 266, 348, 270, 338, 274, 348, '#4a4a55');
    tri(ctx, 276, 348, 281, 338, 284, 349, '#4a4a55');
    ctx.strokeStyle = '#4a4a55'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(230, 366); ctx.quadraticCurveTo(212, 350, 220, 334); ctx.stroke();
    circle(ctx, 271, 355, 1.8, '#ffd98a'); circle(ctx, 279, 355, 1.8, '#ffd98a');
  }
  // baskets + sacks in front
  ellipse(ctx, 90, 372, 30, 16, '#c9a86a');
  for (let i = 0; i < 6; i++) circle(ctx, 72 + i * 8, 360 - (i % 2) * 5, 6, '#f2d13c');
  ellipse(ctx, 340, 378, 26, 18, '#a87c50');
  ellipse(ctx, 392, 382, 22, 15, '#96703f');
  rect(ctx, 128, 356, 34, 26, '#b07a45');
  ctx.strokeStyle = '#7a5228'; ctx.strokeRect(129, 357, 32, 24);
}

// ------------------------------------------------------------- Observatory
export function paintObservatory(ctx, diff) {
  const has = id => diff.has(id);
  sky(ctx, [[0, '#0d1233'], [0.6, '#1c2450'], [1, '#2c2a5e']]);
  // stars (deterministic scatter)
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 110; i++) {
    const x = rnd() * 560, y = rnd() * 250, r = rnd() * 1.7 + 0.5;
    circle(ctx, x, y, r, `rgba(255,255,240,${0.45 + rnd() * 0.55})`);
  }
  if (!has('star')) { // diff: star (the bright one)
    circle(ctx, 150, 70, 3.4, '#ffffff');
    line(ctx, 150, 56, 150, 84, 'rgba(255,255,255,0.8)', 2);
    line(ctx, 136, 70, 164, 70, 'rgba(255,255,255,0.8)', 2);
  }
  if (has('comet')) { // diff: comet
    const g = ctx.createLinearGradient(392, 52, 470, 20);
    g.addColorStop(0, 'rgba(160,230,255,0.95)'); g.addColorStop(1, 'rgba(160,230,255,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(392, 52); ctx.lineTo(470, 20); ctx.stroke();
    circle(ctx, 390, 53, 5, '#dff6ff');
  }
  // moon
  circle(ctx, 492, 66, 30, '#f4ead0');
  circle(ctx, 480, 56, 6, '#ddd0ae');
  circle(ctx, 504, 78, 8, '#ddd0ae');
  if (!has('crater')) circle(ctx, 496, 50, 4.5, '#ddd0ae'); // diff: crater
  circle(ctx, 492, 66, 44, 'rgba(244,234,208,0.14)');

  // hills + ground
  ellipse(ctx, 90, 420, 260, 110, '#1e3a34');
  ellipse(ctx, 480, 430, 280, 120, '#26503f');
  rect(ctx, 0, 368, 560, 52, '#1a332b');
  for (let i = 0; i < 26; i++) {
    const x = (i * 47) % 560, y = 376 + (i * 23) % 38;
    line(ctx, x, y, x - 3, y - 8, '#2e6b4f', 2);
    line(ctx, x + 4, y, x + 7, y - 7, '#2e6b4f', 2);
  }

  // observatory dome + tower
  rect(ctx, 196, 238, 128, 132, '#8a7a9e');
  rect(ctx, 196, 238, 128, 14, '#6e5f85');
  for (let i = 0; i < 5; i++) line(ctx, 196, 268 + i * 24, 324, 268 + i * 24, 'rgba(0,0,0,0.15)', 3);
  ctx.fillStyle = '#c9b8dd';
  ctx.beginPath(); ctx.arc(260, 238, 74, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80,60,110,0.5)'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.arc(260, 238, 74, Math.PI, 0); ctx.stroke();
    line(ctx, 260 + i * 30, 238, 260 + i * 18, 172, 'rgba(80,60,110,0.45)', 2);
  }
  rect(ctx, 252, 150, 58, 20, '#4a3a63'); // dome slit
  // telescope poking out (diff: telescope angle)
  ctx.save();
  ctx.translate(288, 158);
  ctx.rotate(has('telescope') ? -0.95 : -0.55);
  rect(ctx, 0, -9, 84, 18, has('telescope') ? '#c96f4a' : '#d9a441');
  rect(ctx, 76, -12, 12, 24, '#8a5a2b');
  rect(ctx, -14, -6, 14, 12, '#6b4a2e');
  circle(ctx, 88, 0, 6, '#bfe6ff');
  ctx.restore();
  windowPane(ctx, 222, 272, 20, 26, true);
  windowPane(ctx, 282, 272, 20, 26, !has('window')); // diff: window
  // door + wreath (diff: wreath)
  rect(ctx, 246, 316, 30, 54, '#4a3428');
  circle(ctx, 269, 344, 3, '#ffd98a');
  if (!has('wreath')) {
    ctx.strokeStyle = '#2e7a4f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(261, 330, 10, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, 254, 322, 3, '#e23b3b'); circle(ctx, 268, 322, 3, '#e23b3b');
    circle(ctx, 261, 340, 3, '#e23b3b');
  }

  // pine trees
  const pine = (x, y, s) => {
    rect(ctx, x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#4a3428');
    tri(ctx, x - 26 * s, y - 12 * s, x + 26 * s, y - 12 * s, x, y - 58 * s, '#1e5a3f');
    tri(ctx, x - 20 * s, y - 42 * s, x + 20 * s, y - 42 * s, x, y - 82 * s, '#26704d');
    tri(ctx, x - 14 * s, y - 68 * s, x + 14 * s, y - 68 * s, x, y - 100 * s, '#2e8560');
  };
  pine(70, 372, 1.15); pine(128, 384, 0.85); pine(452, 378, 1.05); pine(512, 388, 0.8);
  // owl on a branch (diff: owl eyes)
  line(ctx, 40, 300, 108, 288, '#4a3428', 6);
  ellipse(ctx, 76, 272, 15, 19, '#8a6a4a');
  ellipse(ctx, 76, 278, 10, 12, '#c9a86a');
  tri(ctx, 64, 258, 68, 246, 73, 257, '#8a6a4a');
  tri(ctx, 79, 257, 84, 246, 88, 258, '#8a6a4a');
  if (has('owl')) {
    line(ctx, 66, 268, 73, 268, '#2a1c10', 2.6);
    line(ctx, 79, 268, 86, 268, '#2a1c10', 2.6);
  } else {
    circle(ctx, 70, 268, 4.6, '#ffd98a'); circle(ctx, 82, 268, 4.6, '#ffd98a');
    circle(ctx, 70, 268, 2.2, '#1a1208'); circle(ctx, 82, 268, 2.2, '#1a1208');
  }
  tri(ctx, 73, 274, 79, 274, 76, 279, '#f2a541');

  // fence with a missing picket (diff: fence)
  for (let i = 0; i < 9; i++) {
    if (i === 5 && has('fence')) continue;
    const x = 356 + i * 22;
    rect(ctx, x, 340, 9, 34, '#7a5a3e');
    tri(ctx, x, 340, x + 9, 340, x + 4.5, 332, '#7a5a3e');
  }
  rect(ctx, 352, 350, 196, 6, '#8a6a4a');
  rect(ctx, 352, 364, 196, 6, '#8a6a4a');

  // mushrooms (diff: mushroom count) + lanterns (diff: lantern color)
  const mushroom = (x, y, s) => {
    rect(ctx, x - 3 * s, y - 10 * s, 6 * s, 10 * s, '#f0e6d2');
    ctx.fillStyle = '#c94a4a';
    ctx.beginPath(); ctx.arc(x, y - 9 * s, 11 * s, Math.PI, 0); ctx.closePath(); ctx.fill();
    circle(ctx, x - 5 * s, y - 14 * s, 2 * s, '#fff');
    circle(ctx, x + 4 * s, y - 17 * s, 1.7 * s, '#fff');
  };
  mushroom(160, 396, 1); mushroom(184, 402, 0.7);
  if (!has('mushroom')) mushroom(138, 404, 0.85);
  const lantern = (x, y, color) => {
    line(ctx, x, y - 34, x, y - 12, '#33455e', 4);
    rect(ctx, x - 9, y - 14, 18, 22, '#33455e');
    rect(ctx, x - 6, y - 11, 12, 16, color);
    circle(ctx, x, y - 3, 20, color.replace(')', ',0.22)').replace('rgb', 'rgba'));
  };
  lantern(226, 392, 'rgb(255,217,138)');
  lantern(338, 392, has('lantern') ? 'rgb(140,230,255)' : 'rgb(255,217,138)'); // diff: lantern
  // fireflies (diff: firefly)
  const flies = [[120, 330], [402, 300], [486, 330], [210, 300]];
  flies.forEach(([x, y], i) => {
    if (i === 1 && has('firefly')) return;
    circle(ctx, x, y, 3, '#eaff9a');
    circle(ctx, x, y, 8, 'rgba(234,255,154,0.3)');
  });
  // path stones
  ellipse(ctx, 261, 384, 20, 6, '#5b6672');
  ellipse(ctx, 255, 402, 26, 7, '#4d5763');
  ellipse(ctx, 268, 418, 32, 7, '#5b6672');
}
