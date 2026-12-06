// shots.js: the staged scenes behind ?shot=cover|mid|cabinet|win. Each one sets the
// real world to a real state the rules can reach — fed cat, lit fire, open cabinet,
// won lamp — and opens the dialogue the player would actually see there, so the
// frame is what a short game really looks like, not a mockup. The same seed always
// gives the same frame.

import { ITEM_FLINT, ITEM_KEY, ITEM_LANTERN } from './world.js';

function finishTyping(dialogue) {
  for (let i = 0; i < 200; i += 1) dialogue.update(1);
}

export function stageShot(name, world, dialogue) {
  const state = world.state;
  const flags = state.flags;

  if (name === 'mid') {
    // The cat is fed and gone, the flint is taken, the brazier burns: Old Bo
    // remembers the fire, and the satchel holds flint and key.
    flags.catFed = true;
    state.cat.gone = true;
    flags.flintTaken = true;
    flags.fireLit = true;
    state.inventory = [ITEM_FLINT, ITEM_KEY];
    state.nara.x = 520;
    state.nara.target = 520;
    state.time = 6;
    dialogue.say(world.boLines());
    finishTyping(dialogue);
    return 'play';
  }

  if (name === 'cabinet') {
    // The cabinet stands open and the lantern is in hand.
    flags.catFed = true;
    state.cat.gone = true;
    flags.flintTaken = true;
    flags.fireLit = true;
    flags.cabinetOpen = true;
    flags.lanternTaken = true;
    state.inventory = [ITEM_FLINT, ITEM_KEY, ITEM_LANTERN];
    state.nara.x = 1190;
    state.nara.target = 1190;
    state.time = 9;
    dialogue.say([{ speaker: 'Nara', text: 'The storm lantern — heavy glass, a fresh wick, and no flame yet. It needs a fire to wake it.' }]);
    finishTyping(dialogue);
    return 'play';
  }

  if (name === 'win') {
    // The lamp is lit and dawn breaks over the tide.
    flags.catFed = true;
    state.cat.gone = true;
    flags.flintTaken = true;
    flags.fireLit = true;
    flags.cabinetOpen = true;
    flags.lanternTaken = true;
    flags.lanternLit = true;
    flags.won = true;
    state.winTime = 0;
    state.time = 2.5;
    state.inventory = [ITEM_FLINT, ITEM_KEY];
    state.nara.x = 520;
    state.nara.target = 520;
    dialogue.say([{ speaker: 'Old Bo', text: 'Up with it, child. Hang it high. Let the boats find their way home.' }]);
    finishTyping(dialogue);
    return 'play';
  }

  // Cover: the first meeting. Nara has just walked in, Old Bo is mid-welcome, and
  // the satchel holds the dried fish and the brass key — two objects, as the game opens.
  state.nara.x = 470;
  state.nara.target = 470;
  state.time = 2;
  dialogue.say(world.introLines());
  finishTyping(dialogue);
  return 'play';
}
