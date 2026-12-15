// Screenshot staging: ?shot=cover|market|garden|hard loads a real mid-hunt
// state (found rings on both twins, several still unfound, counter > 0)
// and freezes it, so captures are honest renders of the shipped game.
'use strict';
TL.applyShot = function (st, name) {
  const now = 1000;
  function stage(levelIdx, foundIdx, extra) {
    st.screen = 'play';
    st.unlocked = TL.LEVELS.length;
    st.startLevel(levelIdx);
    st.screen = 'play';
    foundIdx.forEach((i, k) => {
      const d = st.diffs[i]; if (!d) return;
      d.found = true; d.foundAt = now - 2 - k;
    });
    st.combo = foundIdx.length; st.bestCombo = foundIdx.length;
    st.score = foundIdx.length * 125;
    st.elapsed = 74;
    st.cursor = { x: 300, y: 210, panel: 1 };
    if (extra) extra();
    st.frozenNow = now;
  }
  if (name === 'cover') {
    stage(3, [0, 1, 3], () => {           // harbour, 7 diffs, 3 found, 4 left
      st.loupe = true;
      st.mouse = { x: TL.PANEL.rightX + 268, y: TL.PANEL.y + 300 };
      st.message = '+150  combo x3!'; st.messageT = now - 0.4;
      st.burst(st.diffs[3].x, st.diffs[3].y);
      st.particles.forEach(p => { p.life = 0.75; p.x += p.vx * 0.16; p.y += p.vy * 0.16; });
    });
  } else if (name === 'market') {
    stage(7, [0, 2, 4, 5], () => {        // festival market, 8 diffs, 4 left
      st.hintStage = 2; st.hintTarget = st.diffs[1];
      st.hintText = 'Look in the lower left of the picture.';
      st.elapsed = 112; st.mistakes = 1;
    });
  } else if (name === 'garden') {
    stage(8, [0, 1, 4], () => {           // greenhouse, 9 diffs, 6 left
      st.elapsed = 58;
      st.message = '+100  found it!'; st.messageT = now - 0.4;
    });
  } else if (name === 'hard') {
    stage(9, [0, 1, 2, 3, 5, 7], () => {  // keeper's round, 10 diffs, 4 left
      st.elapsed = 186; st.mistakes = 2; st.hintsUsed = 1;
      st.flicker = false;
      st.message = '+225  combo x6!'; st.messageT = now - 0.4;
    });
  } else if (name === 'title') {
    st.screen = 'title'; st.startLevel(3); st.screen = 'title'; st.frozenNow = now;
  }
  return !!name;
};
