// The three illustrated scenes. Each painter draws ONE picture from data;
// the right twin is the same painter with a set of declared mutations on.
// That is the whole fairness trick: differences are exactly the declared
// list — no accidental rendering differences, ever. Mutation kinds follow
// the craft taxonomy: missing, extra, color, size, pattern, mirror, detail.
'use strict';
(function () {
  const W = TL.PANEL.w, H = TL.PANEL.h;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = fill; c.fill(); }
  function ell(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.fillStyle = fill; c.fill(); }
  function poly(c, pts, fill) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fillStyle = fill; c.fill(); }
  function line(c, x1, y1, x2, y2, col, w) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w || 2; c.lineCap = 'round'; c.stroke(); }
  function grad(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function stars(c, seed, n, ymax, col) {
    const rnd = TL.makeRng(seed);
    for (let i = 0; i < n; i++) { const x = rnd() * W, y = rnd() * ymax, r = 0.8 + rnd() * 1.7; c.globalAlpha = 0.35 + rnd() * 0.65; circ(c, x, y, r, col || '#fff6e0'); }
    c.globalAlpha = 1;
  }
  function lantern(c, x, y, r, col, glow) {
    if (glow) { const g = c.createRadialGradient(x, y, 2, x, y, r * 3.4); g.addColorStop(0, 'rgba(255,190,90,0.5)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3.4, 0, 6.2832); c.fill(); }
    ell(c, x, y, r * 0.82, r, col);
    c.strokeStyle = 'rgba(90,40,10,0.55)'; c.lineWidth = 1.4;
    [-0.45, 0, 0.45].forEach(k => { c.beginPath(); c.ellipse(x, y, Math.max(2, r * 0.82 * Math.cos(k * 1.9)), r, 0, 0, 6.2832); c.stroke(); });
    c.fillStyle = '#5a2c0e'; c.fillRect(x - r * 0.4, y - r - 3, r * 0.8, 5); c.fillRect(x - r * 0.4, y + r - 2, r * 0.8, 5);
    line(c, x, y + r + 3, x, y + r + 13, '#f2c14e', 2);
  }
  function cat(c, x, y, s, col) {
    ell(c, x, y, 20 * s, 13 * s, col); circ(c, x + 17 * s, y - 11 * s, 10 * s, col);
    poly(c, [[x + 10 * s, y - 18 * s], [x + 13 * s, y - 28 * s], [x + 17 * s, y - 19 * s]], col);
    poly(c, [[x + 19 * s, y - 19 * s], [x + 24 * s, y - 28 * s], [x + 26 * s, y - 17 * s]], col);
    c.beginPath(); c.arc(x - 22 * s, y - 4 * s, 13 * s, 2.6, 5.6); c.strokeStyle = col; c.lineWidth = 5 * s; c.lineCap = 'round'; c.stroke();
    circ(c, x + 20 * s, y - 12 * s, 1.8 * s, '#17203c'); circ(c, x + 13 * s, y - 12 * s, 1.8 * s, '#17203c');
  }
  function bird(c, x, y, s, col) {
    c.strokeStyle = col; c.lineWidth = 2.6 * s; c.lineCap = 'round';
    c.beginPath(); c.arc(x - 8 * s, y, 9 * s, 3.5, 5.9); c.stroke();
    c.beginPath(); c.arc(x + 8 * s, y, 9 * s, 3.4, 5.8); c.stroke();
  }
  function house(c, x, y, w, h, wall, roof, litWindows, darkOne) {
    c.fillStyle = wall; c.fillRect(x, y, w, h);
    poly(c, [[x - 8, y], [x + w / 2, y - h * 0.52], [x + w + 8, y]], roof);
    c.fillStyle = '#4a2c1a'; c.fillRect(x + w * 0.42, y + h * 0.45, w * 0.18, h * 0.55);
    circ(c, x + w * 0.55, y + h * 0.74, 2.4, '#f2c14e');
    const wins = [[0.14, 0.2], [0.68, 0.2], [0.14, 0.58], [0.68, 0.58]];
    wins.forEach((p, i) => {
      const wx = x + w * p[0], wy = y + h * p[1], ww = w * 0.18, wh = h * 0.24;
      const lit = litWindows && !(darkOne === i);
      c.fillStyle = lit ? '#ffd97a' : '#26355e'; c.fillRect(wx, wy, ww, wh);
      c.strokeStyle = 'rgba(23,32,60,0.8)'; c.lineWidth = 2; c.strokeRect(wx, wy, ww, wh);
      line(c, wx + ww / 2, wy, wx + ww / 2, wy + wh, 'rgba(23,32,60,0.7)', 1.6);
    });
  }

  // ------------------------------------------------------------- HARBOUR
  function paintHarbour(c, M, variant) {
    const skies = [['#1b2a5e', '#7a4a7e', '#ff9e64'], ['#14224e', '#5e3a72', '#f2784b'], ['#232c4a', '#4a5578', '#c9a86a'], ['#0d1738', '#3a2c5e', '#e86a92']];
    const sk = skies[variant % 4];
    c.fillStyle = grad(c, 0, 300, [[0, sk[0]], [0.55, sk[1]], [1, sk[2]]]); c.fillRect(0, 0, W, 308);
    stars(c, 4101 + variant, 70, 190);
    // moon (detail: crescent shadow grows)
    circ(c, 486, 64, 27, '#ffeec2'); circ(c, 476, 56, 6, '#f2d894'); circ(c, 497, 76, 4.5, '#f2d894');
    if (M('moon')) circ(c, 500, 54, 23, sk[0]);
    // birds (extra bird)
    bird(c, 210, 66, 1, '#1c2447'); bird(c, 258, 88, 0.8, '#1c2447'); bird(c, 168, 96, 0.7, '#1c2447');
    if (M('bird')) bird(c, 316, 58, 1.05, '#1c2447');
    // far hills + lighthouse hill
    poly(c, [[0, 308], [0, 238], [90, 196], [190, 238], [280, 214], [390, 252], [480, 226], [576, 262], [576, 308]], '#2c3560');
    poly(c, [[0, 308], [0, 268], [70, 240], [150, 272], [260, 256], [576, 292], [576, 308]], '#232b52');
    // lighthouse (color stripes + mirror flag)
    const lx = 88;
    poly(c, [[lx - 20, 272], [lx - 13, 140], [lx + 13, 140], [lx + 20, 272]], '#f4ead2');
    c.save(); c.beginPath(); c.moveTo(lx - 20, 272); c.lineTo(lx - 13, 140); c.lineTo(lx + 13, 140); c.lineTo(lx + 20, 272); c.closePath(); c.clip();
    c.fillStyle = M('stripes') ? '#1f9e93' : '#e4572e';
    c.fillRect(lx - 22, 168, 44, 26); c.fillRect(lx - 22, 222, 44, 26);
    c.restore();
    c.fillStyle = '#26355e'; c.fillRect(lx - 15, 118, 30, 24);
    circ(c, lx, 130, 8, '#ffe28a');
    const beam = c.createLinearGradient(lx, 130, lx + 240, 96);
    beam.addColorStop(0, 'rgba(255,226,138,0.34)'); beam.addColorStop(1, 'rgba(255,226,138,0)');
    poly(c, [[lx + 8, 122], [lx + 248, 82], [lx + 248, 150], [lx + 8, 140]], beam);
    poly(c, [[lx - 18, 118], [lx, 96], [lx + 18, 118]], '#c73e2e');
    line(c, lx, 96, lx, 74, '#f4ead2', 2.5);
    if (M('flag')) poly(c, [[lx, 74], [lx - 26, 80], [lx, 88]], '#f2c14e');
    else poly(c, [[lx, 74], [lx + 26, 80], [lx, 88]], '#f2c14e');
    c.fillStyle = '#26355e'; rr(c, lx - 7, 238, 14, 34, 6); c.fill();
    // harbour houses (detail: one window dark; chimney smoke missing)
    house(c, 392, 216, 78, 84, '#8a5a72', '#4a2c4e', true, M('window') ? 1 : -1);
    house(c, 478, 232, 70, 70, '#5e6e9e', '#33355e', true, -1);
    house(c, 322, 240, 62, 62, '#a9714b', '#5e3320', true, -1);
    c.fillStyle = '#6e4630'; c.fillRect(446, 186, 13, 30);
    if (!M('smoke')) {
      c.globalAlpha = 0.75; ell(c, 456, 172, 10, 8, '#e8ddf2'); ell(c, 468, 154, 14, 10, '#e8ddf2'); ell(c, 484, 134, 18, 12, '#e8ddf2'); c.globalAlpha = 1;
    }
    // string of lanterns across the quay (missing lantern)
    c.strokeStyle = 'rgba(20,16,40,0.85)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(120, 176); c.quadraticCurveTo(280, 226, 420, 192); c.stroke();
    const cols = ['#ff8a3d', '#ef476f', '#f2c14e', '#2ec4b6', '#ff8a3d', '#ef476f', '#f2c14e'];
    for (let i = 0; i < 7; i++) {
      if (M('lantern') && i === 3) continue;
      const t = 0.08 + i * 0.14, x = 120 + 300 * t, y = 176 + 62 * Math.sin(t * Math.PI) + 16 * t;
      line(c, x, y - 14, x, y - 4, 'rgba(20,16,40,0.8)', 1.6);
      lantern(c, x, y + 8, 12, cols[i], true);
    }
    // water
    c.fillStyle = grad(c, 300, H, [[0, '#31457e'], [0.4, '#22335f'], [1, '#141f42']]); c.fillRect(0, 300, W, H - 300);
    const rnd = TL.makeRng(777 + variant);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * W, y = 308 + rnd() * 140, len = 8 + rnd() * 30;
      c.globalAlpha = 0.12 + rnd() * 0.3; line(c, x, y, x + len, y, rnd() > 0.6 ? '#ffb37a' : '#9fc4e8', 2);
    }
    c.globalAlpha = 1;
    // moon path on water
    for (let i = 0; i < 12; i++) { c.globalAlpha = 0.35 - i * 0.02; line(c, 452 + (i % 3) * 14, 316 + i * 12, 500 + (i % 2) * 18, 316 + i * 12, '#ffeec2', 3); }
    c.globalAlpha = 1;
    // sailboat (color sail + reflection detail)
    const bx = 238, by = 356;
    if (!M('reflection')) { c.globalAlpha = 0.4; poly(c, [[bx, by + 52], [bx, by + 96], [bx + 44, by + 52]], '#e8ddf2'); c.globalAlpha = 1; }
    line(c, bx, by - 92, bx, by + 14, '#3a2418', 4);
    poly(c, [[bx + 4, by - 90], [bx + 4, by + 8], [bx + 58, by + 8]], M('sail') ? '#2ec4b6' : '#f7ecd2');
    poly(c, [[bx - 4, by - 78], [bx - 4, by + 8], [bx - 42, by + 8]], '#ffb37a');
    poly(c, [[bx - 52, by + 12], [bx + 66, by + 12], [bx + 48, by + 40], [bx - 34, by + 40]], '#8a3b2e');
    c.fillStyle = '#f2c14e'; c.fillRect(bx - 52, by + 12, 118, 6);
    lantern(c, bx + 60, by - 6, 9, '#ff8a3d', true);
    // rowboat right
    poly(c, [[452, 392], [536, 392], [520, 416], [468, 416]], '#2e6e6a');
    c.fillStyle = '#f2c14e'; c.fillRect(452, 392, 84, 5);
    line(c, 486, 392, 462, 366, '#8a5a2e', 4); line(c, 506, 392, 532, 368, '#8a5a2e', 4);
    // quay foreground
    poly(c, [[0, H], [0, 414], [190, 398], [330, 420], [576, 406], [576, H]], '#3a2c3e');
    poly(c, [[0, H], [0, 430], [576, 422], [576, H]], '#2c2133');
    for (let i = 0; i < 9; i++) line(c, 20 + i * 64, 452, 58 + i * 64, 452, 'rgba(247,236,210,0.14)', 3);
    // crates (pattern)
    function crate(x, y, s) {
      c.fillStyle = '#a9714b'; c.fillRect(x, y, s, s);
      c.strokeStyle = '#6e4630'; c.lineWidth = 3; c.strokeRect(x, y, s, s);
      line(c, x, y, x + s, y + s, '#6e4630', 3); line(c, x + s, y, x, y + s, '#6e4630', 3);
    }
    crate(492, 402, 46); crate(500, 362, 38); crate(34, 406, 42);
    if (M('crate')) { circ(c, 515, 425, 7, '#ef476f'); circ(c, 500, 414, 5, '#f2c14e'); circ(c, 530, 438, 5, '#2ec4b6'); }
    // barrels + rope + cat (missing cat)
    ell(c, 128, 438, 17, 22, '#7a4a2e'); ell(c, 128, 420, 17, 6, '#96603a');
    c.strokeStyle = '#d9b878'; c.lineWidth = 3; c.beginPath(); c.arc(410, 440, 17, 0, 6.2832); c.stroke();
    c.beginPath(); c.arc(410, 440, 10, 0, 6.2832); c.stroke();
    if (!M('cat')) cat(c, 196, 432, 1, '#e8a13a');
    lantern(c, 316, 428, 13, '#ef476f', true);
    line(c, 316, 414, 316, 398, '#1c2447', 3);
  }

  // -------------------------------------------------------------- MARKET
  function stall(c, x, y, w, awnA, awnB, goods) {
    c.fillStyle = '#5e3a26'; c.fillRect(x, y, 8, 150); c.fillRect(x + w - 8, y, 8, 150);
    c.fillStyle = '#7a4a2e'; c.fillRect(x - 6, y + 96, w + 12, 14);
    c.fillStyle = '#4a2c1a'; c.fillRect(x - 6, y + 110, w + 12, 44);
    // awning stripes
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? awnA : awnB;
      const sx = x - 14 + i * ((w + 28) / 8);
      poly(c, [[sx, y], [sx + (w + 28) / 8, y], [sx + (w + 28) / 8 - 6, y - 40], [sx + 6, y - 40]], c.fillStyle);
      ell(c, sx + (w + 28) / 16, y + 2, (w + 28) / 16, 7, c.fillStyle);
    }
    goods(x, y);
  }
  function fruitPile(c, x, y, col, n) {
    const rnd = TL.makeRng(x * 7 + y);
    for (let i = 0; i < n; i++) circ(c, x + (i % 5) * 17 + rnd() * 4, y - Math.floor(i / 5) * 14, 9, col);
    circ(c, x + 30, y - 34, 4, '#3f7d3a');
  }
  function paintMarket(c, M, variant) {
    const skies = [['#191f4a', '#4a2c5e'], ['#121a42', '#5e2c4e'], ['#1e2440', '#6e3a3a'], ['#0e1436', '#3a2c66']];
    const sk = skies[variant % 4];
    c.fillStyle = grad(c, 0, H, [[0, sk[0]], [0.55, sk[1]], [1, '#2c1c34']]); c.fillRect(0, 0, W, H);
    stars(c, 9202 + variant, 55, 130);
    circ(c, 70, 58, 22, '#ffeec2'); if (M('moonlet')) circ(c, 82, 50, 18, sk[0]);
    // rooftops silhouette
    poly(c, [[0, 170], [0, 110], [70, 84], [150, 118], [230, 92], [330, 124], [420, 88], [500, 116], [576, 96], [576, 170]], '#241a3e');
    for (let i = 0; i < 16; i++) { const rnd = TL.makeRng(i * 31 + 5); c.fillStyle = rnd() > 0.4 ? '#ffd97a' : '#33355e'; c.fillRect(18 + i * 34 + rnd() * 8, 122 + rnd() * 30, 9, 12); }
    // big sign (detail: star on sign)
    c.fillStyle = '#3a2418'; rr(c, 196, 34, 184, 52, 10); c.fill();
    c.strokeStyle = '#f2c14e'; c.lineWidth = 3; rr(c, 196, 34, 184, 52, 10); c.stroke();
    c.fillStyle = '#ffd97a'; c.font = 'bold 27px Georgia, serif'; c.textAlign = 'center';
    c.fillText('NIGHT MARKET', 288, 69);
    if (!M('signstar')) { c.fillStyle = '#ef476f'; c.font = '22px Georgia'; c.fillText('\u2605', 216, 68); c.fillText('\u2605', 360, 68); }
    // string lights (missing bulb)
    for (let row = 0; row < 2; row++) {
      const y0 = 108 + row * 34;
      c.strokeStyle = 'rgba(10,8,26,0.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-6, y0); c.quadraticCurveTo(W / 2, y0 + 52, W + 6, y0 - 8); c.stroke();
      const cols = ['#ff8a3d', '#f2c14e', '#ef476f', '#2ec4b6'];
      for (let i = 0; i < 13; i++) {
        if (row === 0 && M('bulb') && i === 8) continue;
        const t = i / 12, x = t * W, y = y0 + 44 * Math.sin(t * Math.PI) - 8 * t;
        line(c, x, y, x, y + 8, 'rgba(10,8,26,0.9)', 1.6);
        const g = c.createRadialGradient(x, y + 15, 1, x, y + 15, 17);
        g.addColorStop(0, 'rgba(255,205,110,0.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y + 15, 17, 0, 6.2832); c.fill();
        circ(c, x, y + 15, 6, cols[(i + row) % 4]);
      }
    }
    // left stall — fruit (missing oranges)
    stall(c, 26, 252, 210, '#e4572e', '#f7ecd2', (x, y) => {
      fruitPile(c, x + 18, y + 88, '#e4572e', 10);
      if (!M('oranges')) fruitPile(c, x + 112, y + 88, '#ff9e2e', 10);
      else { c.fillStyle = '#6e4630'; c.fillRect(x + 104, y + 66, 86, 24); }
      fruitPile(c, x + 62, y + 60, '#a8c256', 8);
    });
    // right stall — jars & lanterns (jar color)
    stall(c, 340, 252, 210, M('awning') ? '#1f9e93' : '#7a3a72', '#f7ecd2', (x, y) => {
      const jarCols = ['#2ec4b6', '#f2c14e', '#ef476f', '#ff8a3d', '#8a7ae8'];
      for (let i = 0; i < 5; i++) {
        const jx = x + 22 + i * 38;
        c.fillStyle = (M('jar') && i === 2) ? '#3a6ea8' : jarCols[i];
        rr(c, jx, y + 52, 26, 42, 8); c.fill();
        c.fillStyle = 'rgba(255,246,224,0.75)'; c.fillRect(jx + 4, y + 58, 6, 28);
        c.fillStyle = '#5a2c0e'; c.fillRect(jx + 3, y + 46, 20, 8);
      }
      lantern(c, x + 34, y + 24, 13, '#ef476f', true);
      lantern(c, x + 176, y + 24, 13, '#ff8a3d', true);
    });
    // centre pole lantern (size)
    line(c, 288, 196, 288, 300, '#3a2418', 6);
    lantern(c, 288, 232, M('biglantern') ? 30 : 20, '#f2c14e', true);
    // ground
    poly(c, [[0, H], [0, 412], [576, 412], [576, H]], '#33203a');
    for (let i = 0; i < 8; i++) ell(c, 40 + i * 72, 442 + (i % 2) * 14, 30, 7, 'rgba(247,236,210,0.08)');
    // scooter (mirror: faces other way) — drawn facing right, flipped if mutated
    (function scooter() {
      c.save(); c.translate(150, 428); if (M('scooter')) c.scale(-1, 1);
      circ(c, -34, 14, 15, '#1c2447'); circ(c, -34, 14, 6, '#9fb0d8');
      circ(c, 38, 14, 15, '#1c2447'); circ(c, 38, 14, 6, '#9fb0d8');
      poly(c, [[-40, 12], [-26, -14], [6, -16], [30, 8], [42, 12], [20, 16], [-18, 16]], '#2ec4b6');
      rr(c, -30, -26, 42, 11, 5); c.fillStyle = '#3a2418'; c.fill();
      line(c, 30, -12, 44, -34, '#9fb0d8', 5);
      circ(c, 48, -36, 7, '#ffe28a');
      c.fillStyle = '#e4572e'; rr(c, -58, -30, 26, 24, 4); c.fill();
      c.restore();
    })();
    // crates + cat + poster (pattern poster, missing cat)
    c.fillStyle = '#a9714b'; c.fillRect(452, 404, 48, 42); c.strokeStyle = '#6e4630'; c.lineWidth = 3; c.strokeRect(452, 404, 48, 42);
    line(c, 452, 404, 500, 446, '#6e4630', 3); line(c, 500, 404, 452, 446, '#6e4630', 3);
    fruitPile(c, 458, 400, '#ef476f', 6);
    if (!M('cat2')) cat(c, 368, 438, 0.95, '#f4ead2');
    c.save(); c.translate(288, 392); c.rotate(-0.04);
    c.fillStyle = '#f7ecd2'; c.fillRect(-30, -42, 60, 84);
    c.fillStyle = '#e4572e'; c.font = 'bold 17px Georgia'; c.textAlign = 'center'; c.fillText('SOUP', 0, -16);
    circ(c, 0, 8, 15, '#f2c14e'); ell(c, 0, 8, 15, 6, '#ff8a3d');
    if (M('poster')) { c.fillStyle = '#26355e'; c.font = 'bold 13px Georgia'; c.fillText('2 FOR 1', 0, 34); }
    else { c.fillStyle = '#26355e'; c.font = 'bold 13px Georgia'; c.fillText('HOT!', 0, 34); }
    c.restore();
    line(c, 258, 350, 258, 446, '#3a2418', 5); line(c, 318, 350, 318, 446, '#3a2418', 5);
  }

  // ----------------------------------------------------------- GREENHOUSE
  function plant(c, x, y, s, colA, colB, flowers) {
    c.strokeStyle = '#2e6e3a'; c.lineWidth = 3.4 * s; c.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(x, y);
      c.quadraticCurveTo(x + i * 13 * s, y - 30 * s, x + i * 21 * s, y - (46 - Math.abs(i) * 7) * s); c.stroke();
      ell(c, x + i * 21 * s, y - (50 - Math.abs(i) * 7) * s, 11 * s, 6 * s, i % 2 ? colA : colB);
    }
    if (flowers) for (let i = 0; i < flowers.length; i++) {
      const fx = x + flowers[i][0] * s, fy = y + flowers[i][1] * s;
      for (let p = 0; p < 5; p++) circ(c, fx + Math.cos(p * 1.257) * 6 * s, fy + Math.sin(p * 1.257) * 6 * s, 5 * s, flowers[i][2]);
      circ(c, fx, fy, 3.4 * s, '#f2c14e');
    }
  }
  function pot(c, x, y, s, col, dots) {
    poly(c, [[x - 24 * s, y], [x + 24 * s, y], [x + 17 * s, y + 38 * s], [x - 17 * s, y + 38 * s]], col);
    c.fillStyle = col; c.fillRect(x - 27 * s, y - 8 * s, 54 * s, 10 * s);
    if (dots) { circ(c, x - 11 * s, y + 17 * s, 4 * s, '#f7ecd2'); circ(c, x + 3 * s, y + 26 * s, 4 * s, '#f7ecd2'); circ(c, x + 13 * s, y + 13 * s, 4 * s, '#f7ecd2'); }
  }
  function paintGreenhouse(c, M, variant) {
    const skies = [['#bfe3d8', '#eaf3d8'], ['#a8d4e6', '#f2ecd2'], ['#f2d8b8', '#f7ecd2'], ['#c9d8f2', '#eaf0fa']];
    const sk = skies[variant % 4];
    c.fillStyle = grad(c, 0, H, [[0, sk[0]], [1, sk[1]]]); c.fillRect(0, 0, W, H);
    // sun through glass (detail rays)
    circ(c, 486, 76, 34, '#ffd97a'); circ(c, 486, 76, 26, '#ffe9a8');
    if (!M('sunrays')) for (let i = 0; i < 8; i++) {
      const a = i * 0.785;
      line(c, 486 + Math.cos(a) * 42, 76 + Math.sin(a) * 42, 486 + Math.cos(a) * 56, 76 + Math.sin(a) * 56, '#f2c14e', 4);
    }
    // distant hills outside glass (extra tree on the hill)
    poly(c, [[0, 300], [0, 238], [120, 196], [250, 240], [380, 204], [576, 250], [576, 300]], 'rgba(94,140,94,0.55)');
    if (M('tree')) {
      c.fillStyle = '#4a6e46'; c.fillRect(516, 238, 7, 34);
      circ(c, 520, 222, 24, '#4a6e46'); circ(c, 502, 236, 16, '#57824f'); circ(c, 538, 236, 16, '#57824f');
    }
    // glass arches
    c.strokeStyle = 'rgba(58,90,80,0.85)'; c.lineWidth = 7;
    [70, 200, 330, 460].forEach(x => { c.beginPath(); c.moveTo(x - 60, H); c.quadraticCurveTo(x - 58, 60, x + 70, 34); c.stroke(); });
    c.lineWidth = 4; c.strokeStyle = 'rgba(58,90,80,0.5)';
    [120, 210, 300].forEach(y => line(c, 0, y, W, y - 26, 'rgba(58,90,80,0.45)', 4));
    // hanging plants (size)
    [110, 288, 452].forEach((x, i) => {
      line(c, x, 30, x, 84, '#5e4630', 2.5);
      const s = (M('hanging') && i === 1) ? 0.62 : 1;
      pot(c, x, 84, 0.72 * s, ['#b85c38', '#2e7d74', '#8a5a9e'][i], false);
      plant(c, x, 80, 0.62 * s, '#3f9e4d', '#2e7d3a', null);
      c.strokeStyle = '#2e7d3a'; c.lineWidth = 2.4;
      [-16, 0, 16].forEach(dx => { c.beginPath(); c.moveTo(x + dx * s, 92); c.quadraticCurveTo(x + dx * 1.5 * s, 130, x + dx * s, 158 * s + 20); c.stroke(); ell(c, x + dx * s, 150 * s + 22, 7, 4.5, '#3f9e4d'); });
    });
    // shelf with small pots (pattern pot, flower color)
    c.fillStyle = '#7a5230'; c.fillRect(28, 300, 250, 12); c.fillRect(40, 312, 10, 58); c.fillRect(256, 312, 10, 58);
    plant(c, 76, 292, 0.8, '#3f9e4d', '#57b368', [[-18, -52, M('flower') ? '#3a6ea8' : '#ef476f'], [16, -58, M('flower') ? '#3a6ea8' : '#ef476f']]);
    pot(c, 76, 292, 0.85, '#b85c38', M('potdots'));
    plant(c, 156, 292, 0.72, '#2e7d74', '#3fae9e', [[0, -56, '#f2c14e']]);
    pot(c, 156, 292, 0.8, '#2e7d74', false);
    plant(c, 232, 292, 0.85, '#57b368', '#2e7d3a', [[-14, -50, '#ff8a3d'], [18, -44, '#ff8a3d']]);
    pot(c, 232, 292, 0.85, '#8a5a9e', false);
    // big monstera right (missing leaf)
    plant(c, 470, 386, 1.7, '#2e8b57', '#3fae6e', null);
    if (!M('leaf')) { ell(c, 408, 292, 30, 17, '#2e8b57'); line(c, 436, 316, 414, 298, '#256e46', 5); }
    pot(c, 470, 392, 1.35, '#a84a30', false);
    // bunting + sunbeams + flower bed + bench (unconditional dressing)
    c.strokeStyle = 'rgba(94,70,48,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(16, 66); c.quadraticCurveTo(180, 118, 340, 78); c.stroke();
    const bunt = ['#ef476f', '#f2c14e', '#2ec4b6', '#ff8a3d', '#8a7ae8'];
    for (let i = 0; i < 9; i++) {
      const t = 0.06 + i * 0.11, x = 16 + 324 * t, y = 66 + 74 * Math.sin(t * Math.PI) + 12 * t;
      poly(c, [[x - 11, y], [x + 11, y], [x, y + 24]], bunt[i % 5]);
    }
    c.fillStyle = 'rgba(255,217,122,0.16)';
    poly(c, [[430, 40], [540, 40], [380, 402], [250, 402]], 'rgba(255,217,122,0.14)');
    poly(c, [[330, 30], [400, 30], [210, 402], [130, 402]], 'rgba(255,217,122,0.10)');
    // flower bed along the back wall
    c.fillStyle = '#8a5a3a'; c.fillRect(300, 374, 150, 30);
    c.fillStyle = '#6e4630'; c.fillRect(300, 374, 150, 7);
    const bedRnd = TL.makeRng(5150);
    for (let i = 0; i < 26; i++) {
      const fx = 308 + bedRnd() * 134, fy = 356 + bedRnd() * 20;
      line(c, fx, 378, fx, fy + 6, '#2e7d3a', 2.2);
      circ(c, fx, fy, 5.5, bunt[i % 5]); circ(c, fx, fy, 2.2, '#fff6e0');
    }
    plant(c, 44, 386, 1.05, '#3f9e4d', '#57b368', [[-16, -58, '#ef476f'], [18, -50, '#f2c14e']]);
    pot(c, 44, 392, 1.05, '#2e7d74', false);
    // floor + rug
    poly(c, [[0, H], [0, 402], [576, 402], [576, H]], '#c9a878');
    for (let i = 0; i < 7; i++) line(c, 0, 416 + i * 9, W, 416 + i * 9, 'rgba(122,82,48,0.35)', 2);
    ell(c, 250, 446, 150, 20, '#b85c5c'); ell(c, 250, 446, 118, 14, '#d98a6a'); ell(c, 250, 446, 80, 9, '#f2d8a8');
    // watering can (mirror)
    (function can() {
      c.save(); c.translate(128, 424); if (M('can')) c.scale(-1, 1);
      rr(c, -26, -20, 52, 38, 8); c.fillStyle = '#2e7d74'; c.fill();
      poly(c, [[24, -8], [58, -30], [64, -22], [28, 4]], '#2e7d74');
      circ(c, 64, -28, 8, '#25665e');
      c.beginPath(); c.arc(-30, -4, 16, 1.2, 5.2); c.strokeStyle = '#25665e'; c.lineWidth = 6; c.stroke();
      circ(c, 0, -2, 7, '#f2c14e');
      c.restore();
    })();
    // mushrooms (extra), snail (detail), butterfly (missing), cat asleep
    function mushroom(x, y, s) {
      c.fillStyle = '#f4ead2'; c.fillRect(x - 5 * s, y - 16 * s, 10 * s, 16 * s);
      c.beginPath(); c.arc(x, y - 14 * s, 17 * s, Math.PI, 0); c.fillStyle = '#d94f4f'; c.fill();
      circ(c, x - 7 * s, y - 22 * s, 3 * s, '#f7ecd2'); circ(c, x + 6 * s, y - 27 * s, 2.6 * s, '#f7ecd2');
    }
    mushroom(330, 446, 1); mushroom(356, 450, 0.7);
    if (M('mushroom')) mushroom(304, 452, 0.85);
    if (!M('snail')) {
      ell(c, 512, 448, 20, 8, '#a8c256'); circ(c, 500, 438, 13, '#e8a13a');
      c.beginPath(); c.arc(500, 438, 8, 0, 5.2); c.strokeStyle = '#b85c38'; c.lineWidth = 3; c.stroke();
      line(c, 528, 442, 536, 428, '#a8c256', 3); circ(c, 537, 426, 3.4, '#17203c');
    }
    if (!M('butterfly')) {
      const bx = 356, by = 150;
      ell(c, bx - 13, by - 6, 14, 9, '#8a7ae8'); ell(c, bx + 13, by - 6, 14, 9, '#8a7ae8');
      ell(c, bx - 10, by + 8, 10, 7, '#ef476f'); ell(c, bx + 10, by + 8, 10, 7, '#ef476f');
      ell(c, bx, by, 4, 13, '#33355e');
      line(c, bx, by - 12, bx - 9, by - 24, '#33355e', 2); line(c, bx, by - 12, bx + 9, by - 24, '#33355e', 2);
    }
    cat(c, 238, 440, 1.05, '#e8a13a');
    // seed packets + trowel on floor
    c.save(); c.translate(420, 440); c.rotate(0.18); c.fillStyle = '#f7ecd2'; c.fillRect(-16, -22, 32, 44);
    circ(c, 0, -6, 9, '#ef476f'); c.fillStyle = '#2e6e3a'; c.font = 'bold 10px Georgia'; c.textAlign = 'center'; c.fillText('SEEDS', 0, 14); c.restore();
  }

  TL.SCENES = {
    harbour: {
      paint: paintHarbour,
      diffs: [
        { id: 'stripes', x: 88, y: 196, type: 'color', hint: 'The lighthouse changed its colours.' },
        { id: 'cat', x: 196, y: 424, type: 'missing', hint: 'Someone who was sitting on the quay is gone.' },
        { id: 'bird', x: 316, y: 58, type: 'extra', hint: 'One more traveller crossed the sky.' },
        { id: 'flag', x: 100, y: 80, type: 'mirror', hint: 'The wind blows the other way up top.' },
        { id: 'sail', x: 268, y: 316, type: 'color', hint: 'A sail was dyed overnight.' },
        { id: 'lantern', x: 270, y: 238, type: 'missing', hint: 'One light on the string went out for good.' },
        { id: 'window', x: 448, y: 240, type: 'detail', hint: 'One lit window went dark.' },
        { id: 'smoke', x: 468, y: 152, type: 'missing', hint: 'A chimney stopped breathing.' },
        { id: 'crate', x: 515, y: 425, type: 'pattern', hint: 'Someone painted the cargo.' },
        { id: 'moon', x: 486, y: 64, type: 'detail', hint: 'The moon is not quite itself.' }
      ]
    },
    market: {
      paint: paintMarket,
      diffs: [
        { id: 'biglantern', x: 288, y: 232, type: 'size', hint: 'The centre lantern grew in the night.' },
        { id: 'oranges', x: 190, y: 322, type: 'missing', hint: 'A whole pile of fruit vanished.' },
        { id: 'bulb', x: 384, y: 140, type: 'missing', hint: 'One bulb on the string is dark.' },
        { id: 'scooter', x: 150, y: 420, type: 'mirror', hint: 'The scooter turned around.' },
        { id: 'jar', x: 438, y: 326, type: 'color', hint: 'One jar was swapped for another.' },
        { id: 'poster', x: 288, y: 400, type: 'detail', hint: 'The soup poster says something new.' },
        { id: 'signstar', x: 288, y: 60, type: 'detail', hint: 'The big sign lost its sparkle.' },
        { id: 'awning', x: 445, y: 232, type: 'color', hint: 'A stall changed its canopy.' },
        { id: 'cat2', x: 368, y: 430, type: 'missing', hint: 'The market cat wandered off.' },
        { id: 'moonlet', x: 70, y: 58, type: 'detail', hint: 'Even the moon is in on it.' }
      ]
    },
    greenhouse: {
      paint: paintGreenhouse,
      diffs: [
        { id: 'butterfly', x: 356, y: 150, type: 'missing', hint: 'A visitor with wings left early.' },
        { id: 'flower', x: 76, y: 238, type: 'color', hint: 'Some blooms changed colour.' },
        { id: 'can', x: 128, y: 420, type: 'mirror', hint: 'The watering can points the other way.' },
        { id: 'hanging', x: 288, y: 104, type: 'size', hint: 'One hanging plant shrank.' },
        { id: 'leaf', x: 408, y: 292, type: 'missing', hint: 'The big plant lost a leaf.' },
        { id: 'mushroom', x: 318, y: 438, type: 'extra', hint: 'Something new sprouted by the rug.' },
        { id: 'potdots', x: 76, y: 312, type: 'pattern', hint: 'A plain pot got decorated.' },
        { id: 'sunrays', x: 486, y: 76, type: 'detail', hint: 'The sun lost its rays.' },
        { id: 'snail', x: 508, y: 440, type: 'missing', hint: 'The slowest resident moved out.' },
        { id: 'tree', x: 520, y: 228, type: 'extra', hint: 'A tree grew on the hill outside.' }
      ]
    }
  };
})();
