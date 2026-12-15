// Game state: campaign progress, per-level hunt, scoring, hints, particles.
// Systems that change the next decision (loss-autopsy pattern 9): combo
// multiplier rewards finding without a miss, tiered hints trade score for
// information, stars gate nothing but pride, and the journal records which
// mutation kinds you keep missing so later levels lean into your blind spot.
'use strict';
TL.State = function () {
  this.screen = 'title';            // title | play | map | win
  this.levelIdx = 0;
  this.unlocked = 1;
  this.stars = new Array(TL.LEVELS.length).fill(0);
  this.bestScore = new Array(TL.LEVELS.length).fill(0);
  this.journal = {};                // type -> {found, missedHint}
  this.load();
  this.startLevel(0, true);
};
TL.State.prototype.load = function () {
  try {
    const raw = localStorage.getItem('twin-lanterns-v1');
    if (!raw) return;
    const s = JSON.parse(raw);
    this.unlocked = Math.max(1, Math.min(TL.LEVELS.length, s.unlocked || 1));
    this.stars = s.stars || this.stars; this.bestScore = s.bestScore || this.bestScore;
    this.journal = s.journal || {};
  } catch (e) { /* file:// storage may be unavailable; play session-only */ }
};
TL.State.prototype.save = function () {
  try {
    localStorage.setItem('twin-lanterns-v1', JSON.stringify({
      unlocked: this.unlocked, stars: this.stars, bestScore: this.bestScore, journal: this.journal
    }));
  } catch (e) { /* ignore */ }
};
TL.State.prototype.startLevel = function (idx, keepScreen) {
  this.levelIdx = idx;
  const lv = TL.LEVELS[idx];
  const all = TL.SCENES[lv.scene].diffs;
  this.diffs = TL.PICK_ORDER.slice(0, lv.count).map(i => Object.assign({}, all[i], { found: false, foundAt: 0 }));
  this.score = 0; this.combo = 0; this.bestCombo = 0; this.mistakes = 0;
  this.hintsUsed = 0; this.hintStage = 0; this.hintTarget = null; this.hintText = '';
  this.elapsed = 0; this.message = ''; this.messageT = 0;
  this.wrongMarks = []; this.particles = []; this.flicker = false; this.loupe = false;
  this.cursor = { x: TL.PANEL.w / 2, y: TL.PANEL.h / 2, panel: 0 };
  this.mouse = { x: -99, y: -99 };
  this.won = false; this.winT = 0; this.shake = 0;
  if (!keepScreen) this.screen = 'play';
};
TL.State.prototype.remaining = function () { return this.diffs.filter(d => !d.found).length; };
TL.State.prototype.level = function () { return TL.LEVELS[this.levelIdx]; };
// Click in panel-local coords; either twin counts. Returns 'found'|'wrong'|'done'.
TL.State.prototype.clickAt = function (x, y, now) {
  if (this.won) return 'done';
  let best = null, bestD = 1e9;
  for (const d of this.diffs) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < bestD) { bestD = dist; best = d; }
  }
  if (best && bestD <= TL.HIT_R) {
    best.found = true; best.foundAt = now;
    this.combo++; this.bestCombo = Math.max(this.bestCombo, this.combo);
    const pts = TL.SCORE.find + (this.combo - 1) * TL.SCORE.comboStep;
    this.score += pts;
    this.message = '+' + pts + (this.combo >= 3 ? '  combo x' + this.combo + '!' : '  found it!');
    this.messageT = now;
    this.hintStage = 0; this.hintTarget = null; this.hintText = '';
    const j = this.journal[best.type] = this.journal[best.type] || { found: 0, hinted: 0 };
    j.found++;
    this.burst(best.x, best.y);
    TL.audio.find(this.combo);
    if (this.remaining() === 0) this.win(now);
    return 'found';
  }
  this.mistakes++; this.combo = 0;
  this.score = Math.max(0, this.score + TL.SCORE.wrong);
  this.wrongMarks.push({ x, y, t: now });
  this.shake = 1;
  this.message = 'Not there \u2014 ' + TL.SCORE.wrong;
  this.messageT = now;
  TL.audio.wrong();
  return 'wrong';
};
// Tiered hint: kind -> quadrant -> exact pulse. Each tier costs score.
TL.State.prototype.hint = function (now) {
  const left = this.diffs.filter(d => !d.found);
  if (!left.length || this.won) return;
  if (!this.hintTarget || this.hintTarget.found) { this.hintTarget = left[0]; this.hintStage = 0; }
  this.hintStage = Math.min(3, this.hintStage + 1);
  this.hintsUsed++;
  const d = this.hintTarget;
  const j = this.journal[d.type] = this.journal[d.type] || { found: 0, hinted: 0 };
  j.hinted++;
  if (this.hintStage === 1) { this.score = Math.max(0, this.score + TL.SCORE.hintType); this.hintText = d.hint; }
  if (this.hintStage === 2) {
    this.score = Math.max(0, this.score + TL.SCORE.hintZone);
    const vert = d.y < TL.PANEL.h / 2 ? 'upper' : 'lower';
    const horiz = d.x < TL.PANEL.w / 3 ? 'left' : (d.x > TL.PANEL.w * 2 / 3 ? 'right' : 'middle');
    this.hintText = 'Look in the ' + vert + ' ' + horiz + ' of the picture.';
  }
  if (this.hintStage === 3) { this.score = Math.max(0, this.score + TL.SCORE.hintExact); this.hintText = 'There \u2014 the pulsing ring. Click it!'; }
  this.messageT = now;
  TL.audio.hint();
};
TL.State.prototype.win = function (now) {
  this.won = true; this.winT = now;
  const lv = this.level();
  const parBonus = Math.max(0, Math.round((lv.par - this.elapsed) * TL.SCORE.parBonusPerSec));
  this.parBonus = parBonus; this.score += parBonus;
  let stars = 1;
  if (this.mistakes <= 3 && this.hintsUsed <= 2) stars = 2;
  if (this.mistakes === 0 && this.hintsUsed === 0) stars = 3;
  this.earnedStars = stars;
  this.stars[this.levelIdx] = Math.max(this.stars[this.levelIdx], stars);
  this.bestScore[this.levelIdx] = Math.max(this.bestScore[this.levelIdx], this.score);
  this.unlocked = Math.max(this.unlocked, Math.min(TL.LEVELS.length, this.levelIdx + 2));
  this.save();
  TL.audio.win();
  for (let i = 0; i < 5; i++) this.burst(90 + i * 100, 120 + (i % 3) * 90, true);
};
TL.State.prototype.burst = function (x, y, big) {
  const rnd = TL.makeRng((x * 131 + y * 17 + this.particles.length * 7) | 0);
  const n = big ? 46 : 30;
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, sp = 60 + rnd() * (big ? 260 : 180);
    this.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
      life: 1, size: 2.5 + rnd() * 4, hue: Math.floor(rnd() * 360), rot: rnd() * 6.28, vr: (rnd() - 0.5) * 9
    });
  }
};
TL.State.prototype.update = function (dt, now) {
  if (this.screen === 'play' && !this.won) this.elapsed += dt;
  for (const p of this.particles) {
    p.vy += 420 * dt; p.vx *= Math.pow(2, -dt / 0.6); p.vy *= Math.pow(2, -dt / 0.9);
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 0.85; p.rot += p.vr * dt;
  }
  this.particles = this.particles.filter(p => p.life > 0);
  this.wrongMarks = this.wrongMarks.filter(m => now - m.t < 0.9);
  this.shake = TL.damp(this.shake, 0, 0.06, dt);
};
TL.State.prototype.fmtTime = function () {
  const s = Math.floor(this.elapsed);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
