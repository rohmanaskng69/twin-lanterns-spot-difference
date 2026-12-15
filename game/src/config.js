// Twin Lanterns — layout, palette and tuning constants.
// One canvas, two twin panels. Every coordinate in scenes.js is panel-local
// (0..PANEL.w, 0..PANEL.h) so the same painter draws both pictures and the
// only differences are the declared mutations — never rendering accidents.
'use strict';
const TL = window.TL = {};
TL.W = 1280; TL.H = 720;
TL.PANEL = { w: 576, h: 468, y: 124, leftX: 36, rightX: 668 };
TL.HIT_R = 36;                 // click radius; min diff spacing is 74px, so no click is ambiguous
TL.COLORS = {
  ink: '#17203c', paper: '#f7ecd2', gold: '#f2c14e', ember: '#ff8a3d',
  teal: '#2ec4b6', rose: '#ef476f', cream: '#fff6e0', dim: '#9fb0d8',
  panelEdge: '#f2c14e', found: '#2ec4b6', wrong: '#ef476f'
};
// 12 levels: 3 scenes x 4 visits. Later visits ask for more differences and
// lean on the quiet kinds (detail / mirror / pattern) instead of pop-outs,
// per the salience table in the spot-the-difference craft skill.
TL.LEVELS = [
  { scene: 'harbour',    name: 'Lantern Harbour',   sub: 'First light on the water',   count: 5,  par: 150 },
  { scene: 'market',     name: 'Night Market',      sub: 'Lanterns, fruit and gossip', count: 5,  par: 150 },
  { scene: 'greenhouse', name: 'The Glass Garden',  sub: 'Everything grows twice',     count: 6,  par: 170 },
  { scene: 'harbour',    name: 'Lantern Harbour',   sub: 'The tide turns',             count: 7,  par: 190, variant: 1 },
  { scene: 'market',     name: 'Night Market',      sub: 'Last stall standing',        count: 7,  par: 190, variant: 1 },
  { scene: 'greenhouse', name: 'The Glass Garden',  sub: 'Rain on the roof',           count: 7,  par: 200, variant: 1 },
  { scene: 'harbour',    name: 'Lantern Harbour',   sub: 'Fog over the moorings',      count: 8,  par: 220, variant: 2 },
  { scene: 'market',     name: 'Night Market',      sub: 'Festival night',             count: 8,  par: 220, variant: 2 },
  { scene: 'greenhouse', name: 'The Glass Garden',  sub: 'Midsummer glass',            count: 9,  par: 240, variant: 2 },
  { scene: 'harbour',    name: 'Lantern Harbour',   sub: 'The keeper\u2019s round',    count: 10, par: 270, variant: 3 },
  { scene: 'market',     name: 'Night Market',      sub: 'Closing time',               count: 10, par: 270, variant: 3 },
  { scene: 'greenhouse', name: 'The Glass Garden',  sub: 'The last watering',          count: 10, par: 280, variant: 3 }
];
// Which declared differences a level uses, in a hand-spread order so early
// levels mix kinds and quadrants instead of clustering in one corner.
TL.PICK_ORDER = [0, 1, 4, 8, 2, 6, 3, 7, 5, 9];
TL.SCORE = { find: 100, comboStep: 25, wrong: -40, hintType: -30, hintZone: -60, hintExact: -120, parBonusPerSec: 2 };
TL.damp = (x, target, halfLife, dt) => target + (x - target) * Math.pow(2, -dt / halfLife);
