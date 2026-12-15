// Rendering: dim aurora backdrop (game-juice craft), twin panels with gold
// frames, found rings on BOTH twins, HUD counter/dots, loupe, flicker
// compare, title / map / win overlays. Buttons are recorded each frame in
// TL.buttons so main.js hit-tests exactly what was drawn.
'use strict';
(function () {
  const C = TL.COLORS, P = TL.PANEL;
  TL.buttons = [];
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function text(c, s, x, y, size, col, align, bold) {
    c.fillStyle = col; c.font = (bold ? 'bold ' : '') + size + 'px Georgia, serif';
    c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y);
  }
  function backdrop(c, frame) {
    const g = c.createLinearGradient(0, 0, 0, TL.H);
    g.addColorStop(0, '#131a3a'); g.addColorStop(0.6, '#1d1a42'); g.addColorStop(1, '#0b0f26');
    c.fillStyle = g; c.fillRect(0, 0, TL.W, TL.H);
    const rnd = TL.makeRng(20261215);
    for (let b = 0; b < 3; b++) {
      c.fillStyle = ['rgba(46,196,182,0.07)', 'rgba(242,193,78,0.06)', 'rgba(239,71,111,0.05)'][b];
      c.beginPath(); c.moveTo(0, 90 + b * 210);
      for (let x = 0; x <= TL.W; x += 32) c.lineTo(x, 90 + b * 210 + Math.sin(x * 0.005 + frame * 0.008 + b * 2.1) * 42);
      c.lineTo(TL.W, TL.H); c.lineTo(0, TL.H); c.closePath(); c.fill();
    }
    for (let i = 0; i < 110; i++) {
      c.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(frame * 0.02 + i * 1.7));
      c.fillStyle = '#fff6e0'; c.fillRect(rnd() * TL.W, rnd() * 640, 2, 2);
    }
    c.globalAlpha = 1;
  }
  function button(c, id, x, y, w, h, label, active) {
    TL.buttons.push({ id, x, y, w, h });
    rr(c, x, y, w, h, 10);
    c.fillStyle = active ? '#f2c14e' : 'rgba(28,36,72,0.92)'; c.fill();
    c.strokeStyle = active ? '#ffe9a8' : 'rgba(242,193,78,0.65)'; c.lineWidth = 2; c.stroke();
    text(c, label, x + w / 2, y + h / 2 + 1, 17, active ? '#17203c' : '#f7ecd2', 'center', true);
  }
  function drawPanel(c, st, side, frame, now) {
    const lv = st.level(), scene = TL.SCENES[lv.scene];
    const ox = side === 0 ? P.leftX : P.rightX, oy = P.y;
    const shakeX = st.shake > 0.02 ? Math.sin(now * 70) * 5 * st.shake : 0;
    c.save(); c.translate(shakeX, 0);
    // frame + shadow
    c.fillStyle = 'rgba(0,0,0,0.45)'; rr(c, ox - 5, oy - 3, P.w + 10, P.h + 14, 14); c.fill();
    c.save(); rr(c, ox, oy, P.w, P.h, 10); c.clip();
    c.translate(ox, oy);
    const muts = new Set(st.diffs.map(d => d.id));
    scene.paint(c, id => side === 1 && muts.has(id), lv.variant || 0);
    // flicker compare: blink the right twin over the left
    if (side === 0 && st.flicker && Math.floor(now * 2.4) % 2 === 0) {
      scene.paint(c, id => muts.has(id), lv.variant || 0);
      c.fillStyle = 'rgba(242,193,78,0.16)'; c.fillRect(0, 0, P.w, P.h);
    }
    // hint quadrant
    if (st.hintStage === 2 && st.hintTarget && !st.hintTarget.found) {
      const d = st.hintTarget;
      const zx = d.x < P.w / 3 ? 0 : (d.x > P.w * 2 / 3 ? P.w * 2 / 3 : P.w / 3);
      const zy = d.y < P.h / 2 ? 0 : P.h / 2;
      c.fillStyle = 'rgba(242,193,78,0.20)'; c.fillRect(zx, zy, P.w / 3, P.h / 2);
      c.strokeStyle = '#f2c14e'; c.lineWidth = 3; c.setLineDash([10, 8]);
      c.strokeRect(zx + 4, zy + 4, P.w / 3 - 8, P.h / 2 - 8); c.setLineDash([]);
    }
    // found rings on both twins: white inner, teal outer, pop-in scale
    for (const d of st.diffs) {
      if (!d.found) continue;
      const age = Math.min(1, (now - d.foundAt) / 0.22);
      const r = 30 * (0.5 + 0.5 * age) + Math.sin(age * Math.PI) * 7;
      c.beginPath(); c.arc(d.x, d.y, r, 0, 6.2832);
      c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.stroke();
      c.beginPath(); c.arc(d.x, d.y, r, 0, 6.2832);
      c.strokeStyle = C.found; c.lineWidth = 4; c.stroke();
      c.beginPath(); c.arc(d.x + r * 0.72, d.y - r * 0.72, 11, 0, 6.2832);
      c.fillStyle = C.found; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
      text(c, '\u2713', d.x + r * 0.72, d.y - r * 0.72 + 1, 14, '#ffffff', 'center', true);
    }
    // exact hint pulse
    if (st.hintStage === 3 && st.hintTarget && !st.hintTarget.found) {
      const d = st.hintTarget, r = 34 + Math.sin(now * 6) * 8;
      c.beginPath(); c.arc(d.x, d.y, r, 0, 6.2832);
      c.strokeStyle = '#f2c14e'; c.lineWidth = 5; c.stroke();
      c.beginPath(); c.arc(d.x, d.y, r + 12, 0, 6.2832);
      c.strokeStyle = 'rgba(242,193,78,0.5)'; c.lineWidth = 3; c.stroke();
    }
    // wrong marks (only where clicked, mirrored so both twins agree)
    for (const m of st.wrongMarks) {
      const a = 1 - (now - m.t) / 0.9;
      c.globalAlpha = Math.max(0, a); c.strokeStyle = C.wrong; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(m.x - 13, m.y - 13); c.lineTo(m.x + 13, m.y + 13);
      c.moveTo(m.x + 13, m.y - 13); c.lineTo(m.x - 13, m.y + 13); c.stroke();
      c.globalAlpha = 1;
    }
    // particles live in panel space; draw on both twins
    for (const p of st.particles) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
      c.globalAlpha = Math.max(0, Math.min(1, p.life));
      c.fillStyle = 'hsl(' + p.hue + ',90%,62%)';
      c.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      c.restore();
    }
    c.globalAlpha = 1;
    // keyboard cursor crosshair
    if (st.cursor.panel === side && st.screen === 'play') {
      const k = st.cursor;
      c.strokeStyle = 'rgba(255,246,224,0.95)'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(k.x, k.y, 17, 0, 6.2832); c.stroke();
      [[0, -26, 0, -10], [0, 10, 0, 26], [-26, 0, -10, 0], [10, 0, 26, 0]].forEach(s => {
        c.beginPath(); c.moveTo(k.x + s[0], k.y + s[1]); c.lineTo(k.x + s[2], k.y + s[3]); c.stroke();
      });
      c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(k.x, k.y, 3, 0, 6.2832); c.fill();
    }
    c.restore();
    rr(c, ox, oy, P.w, P.h, 10); c.strokeStyle = C.panelEdge; c.lineWidth = 3; c.stroke();
    rr(c, ox + 10, oy + 8, side === 0 ? 104 : 92, 26, 8);
    c.fillStyle = 'rgba(18,24,52,0.78)'; c.fill();
    text(c, side === 0 ? 'ORIGINAL' : 'THE TWIN', ox + 20, oy + 22, 15, '#fff6e0', 'left', true);
    c.restore();
  }
  function loupe(c, st) {
    if (!st.loupe || st.screen !== 'play') return;
    const mx = st.mouse.x, my = st.mouse.y;
    const side = mx >= P.rightX ? 1 : 0;
    const ox = side === 0 ? P.leftX : P.rightX;
    if (mx < ox || mx > ox + P.w || my < P.y || my > P.y + P.h) return;
    const lx = mx - ox, ly = my - P.y, R = 96, zoom = 2.1;
    const lv = st.level(), scene = TL.SCENES[lv.scene];
    const muts = new Set(st.diffs.map(d => d.id));
    c.save();
    c.beginPath(); c.arc(mx, my, R, 0, 6.2832); c.clip();
    c.translate(mx, my); c.scale(zoom, zoom); c.translate(-lx, -ly);
    scene.paint(c, id => side === 1 && muts.has(id), lv.variant || 0);
    for (const d of st.diffs) if (d.found) {
      c.beginPath(); c.arc(d.x, d.y, 30, 0, 6.2832);
      c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke();
      c.beginPath(); c.arc(d.x, d.y, 30, 0, 6.2832);
      c.strokeStyle = C.found; c.lineWidth = 3.5; c.stroke();
    }
    c.restore();
    c.beginPath(); c.arc(mx, my, R, 0, 6.2832);
    c.strokeStyle = '#f2c14e'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(mx, my, R + 5, 0, 6.2832);
    c.strokeStyle = 'rgba(23,32,60,0.9)'; c.lineWidth = 3; c.stroke();
    line2(c, mx + R * 0.72, my + R * 0.72, mx + R * 0.72 + 44, my + R * 0.72 + 44);
    function line2(cc, x1, y1, x2, y2) { cc.beginPath(); cc.moveTo(x1, y1); cc.lineTo(x2, y2); cc.strokeStyle = '#8a5a2e'; cc.lineWidth = 13; cc.lineCap = 'round'; cc.stroke(); }
  }
  function hud(c, st, now) {
    const lv = st.level();
    text(c, 'TWIN LANTERNS', 36, 40, 34, C.cream, 'left', true);
    text(c, 'Level ' + (st.levelIdx + 1) + ' \u00b7 ' + lv.name + ' \u2014 ' + lv.sub, 38, 76, 18, C.dim, 'left');
    // remaining counter: the plan of the hunt, always visible
    const rem = st.remaining();
    rr(c, 512, 18, 256, 64, 14); c.fillStyle = 'rgba(28,36,72,0.94)'; c.fill();
    c.strokeStyle = '#f2c14e'; c.lineWidth = 2.5; c.stroke();
    text(c, String(rem), 576, 50, 42, rem === 0 ? C.teal : C.gold, 'center', true);
    text(c, rem === 1 ? 'difference\nleft' : 'differences\nleft', 640, 50, 16, C.cream, 'left', true);
    // progress dots
    st.diffs.forEach((d, i) => {
      const x = 640 - (st.diffs.length - 1) * 13 + i * 26;
      c.beginPath(); c.arc(x, 98, 8, 0, 6.2832);
      c.fillStyle = d.found ? C.teal : 'rgba(159,176,216,0.35)'; c.fill();
      c.strokeStyle = d.found ? '#fff' : 'rgba(159,176,216,0.7)'; c.lineWidth = 2; c.stroke();
      if (d.found) text(c, '\u2713', x, 99, 11, '#fff', 'center', true);
    });
    text(c, 'Score ' + st.score, 1244, 36, 24, C.cream, 'right', true);
    text(c, '\u23f1 ' + st.fmtTime() + '   par ' + Math.floor(lv.par / 60) + ':' + String(lv.par % 60).padStart(2, '0') +
      (st.combo >= 2 ? '   combo x' + st.combo : '') + (st.mistakes ? '   misses ' + st.mistakes : ''),
      1244, 68, 17, C.dim, 'right');
    // bottom bar: message / hint + controls
    const msg = st.hintText || (now - st.messageT < 2.4 ? st.message : '');
    rr(c, 36, 610, 700, 44, 12); c.fillStyle = 'rgba(28,36,72,0.9)'; c.fill();
    text(c, msg || 'Click a difference in either picture. Hold SPACE to flicker-compare, M for the loupe.',
      56, 633, 17, msg ? C.gold : C.dim, 'left', !!msg);
    button(c, 'hint', 752, 610, 112, 44, 'Hint (H)', false);
    button(c, 'loupe', 876, 610, 112, 44, 'Loupe (M)', st.loupe);
    button(c, 'map', 1000, 610, 112, 44, 'Map', false);
    button(c, 'sound', 1124, 610, 120, 44, TL.audio.muted ? 'Sound off' : 'Sound on', false);
    text(c, 'Arrows move the ring \u00b7 Enter clicks \u00b7 Tab switches twin \u00b7 R restarts',
      640, 688, 16, 'rgba(159,176,216,0.85)', 'center');
  }
  function overlayPanel(c, x, y, w, h) {
    c.fillStyle = 'rgba(9,12,30,0.62)'; c.fillRect(0, 0, TL.W, TL.H);
    rr(c, x, y, w, h, 20); c.fillStyle = 'rgba(24,31,64,0.97)'; c.fill();
    c.strokeStyle = '#f2c14e'; c.lineWidth = 3; c.stroke();
  }
  function titleScreen(c, st) {
    overlayPanel(c, 290, 128, 700, 452);
    text(c, '\u2726', 640, 190, 40, C.gold, 'center');
    text(c, 'TWIN LANTERNS', 640, 248, 58, C.cream, 'center', true);
    text(c, 'a spot-the-difference hunt in three illustrated places', 640, 296, 20, C.dim, 'center');
    text(c, 'Two near-identical pictures. Some things quietly changed.', 640, 344, 19, C.cream, 'center');
    text(c, 'Find them all \u2014 mind your combo, spend hints wisely,', 640, 374, 19, C.cream, 'center');
    text(c, 'and use the loupe and flicker-compare when your eyes lie.', 640, 404, 19, C.cream, 'center');
    button(c, 'play', 470, 446, 340, 58, 'Start Level ' + (Math.min(st.unlocked, TL.LEVELS.length)) + '  \u25b6', true);
    button(c, 'map', 470, 518, 340, 46, 'Level map \u00b7 ' + st.stars.reduce((a, b) => a + b, 0) + ' / ' + TL.LEVELS.length * 3 + ' stars', false);
  }
  function mapScreen(c, st) {
    overlayPanel(c, 190, 84, 900, 552);
    text(c, 'LEVEL MAP', 640, 136, 40, C.cream, 'center', true);
    text(c, 'Three places, four visits each. Later visits hide quieter changes.', 640, 176, 18, C.dim, 'center');
    TL.LEVELS.forEach((lv, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = 250 + col * 205, y = 214 + row * 118;
      const open = i < st.unlocked;
      TL.buttons.push({ id: 'level:' + i, x, y, w: 180, h: 96 });
      rr(c, x, y, 180, 96, 14);
      c.fillStyle = open ? ['#31457e', '#5e2c4e', '#2e6e4a'][row] : 'rgba(40,46,80,0.7)'; c.fill();
      c.strokeStyle = i === st.levelIdx ? '#f2c14e' : 'rgba(247,236,210,0.35)';
      c.lineWidth = i === st.levelIdx ? 3.5 : 2; c.stroke();
      text(c, String(i + 1), x + 26, y + 28, 26, open ? C.gold : C.dim, 'center', true);
      text(c, lv.name.replace('The ', ''), x + 96, y + 26, 16, open ? C.cream : C.dim, 'center', true);
      text(c, open ? lv.count + ' differences' : '\uD83D\uDD12 locked', x + 90, y + 56, 15, open ? C.dim : C.dim, 'center');
      const s = st.stars[i];
      text(c, '\u2605'.repeat(s) + '\u2606'.repeat(3 - s), x + 90, y + 80, 18, s ? C.gold : 'rgba(159,176,216,0.6)', 'center');
    });
    button(c, 'back', 520, 578, 240, 44, 'Back to the hunt', true);
  }
  function winScreen(c, st, now) {
    const t = Math.min(1, (now - st.winT) / 0.45);
    c.save(); c.globalAlpha = t;
    overlayPanel(c, 390, 168, 500, 384);
    text(c, 'PICTURE SOLVED!', 640, 232, 42, C.cream, 'center', true);
    for (let i = 0; i < 3; i++) {
      const pop = 1 + 0.25 * Math.max(0, Math.sin(Math.min(1, Math.max(0, t * 1.6 - i * 0.18)) * Math.PI));
      text(c, i < st.earnedStars ? '\u2605' : '\u2606', 640 + (i - 1) * 74, 302, 58 * pop, i < st.earnedStars ? C.gold : 'rgba(159,176,216,0.55)', 'center', true);
    }
    text(c, 'Score ' + st.score + (st.parBonus ? '  (incl. +' + st.parBonus + ' par bonus)' : ''), 640, 362, 22, C.cream, 'center', true);
    text(c, 'Time ' + st.fmtTime() + ' \u00b7 misses ' + st.mistakes + ' \u00b7 hints ' + st.hintsUsed + ' \u00b7 best combo x' + Math.max(1, st.bestCombo),
      640, 398, 18, C.dim, 'center');
    if (st.levelIdx + 1 < TL.LEVELS.length) button(c, 'next', 490, 432, 300, 52, 'Next level  \u25b6', true);
    else text(c, 'All twelve pictures solved \u2014 keeper of the twins!', 640, 458, 19, C.gold, 'center', true);
    button(c, 'replay', 490, 496, 144, 42, 'Replay', false);
    button(c, 'map', 646, 496, 144, 42, 'Map', false);
    c.restore();
  }
  TL.render = function (c, st, frame, now) {
    TL.buttons = [];
    backdrop(c, frame);
    drawPanel(c, st, 0, frame, now);
    drawPanel(c, st, 1, frame, now);
    hud(c, st, now);
    loupe(c, st);
    if (st.screen === 'title') titleScreen(c, st);
    else if (st.screen === 'map') mapScreen(c, st);
    else if (st.won && now - st.winT > 0.9) winScreen(c, st, now);
    if (st.flicker && st.screen === 'play') text(c, 'FLICKER COMPARE', 324, 104, 16, C.gold, 'center', true);
  };
})();
