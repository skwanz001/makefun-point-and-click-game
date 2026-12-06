// world.js: the game's state and its puzzle logic. One room, one chain of three
// story puzzles, and an old tea master who remembers what the player has done:
// his lines change after the cat is fed, after the fire is lit, and after the lamp
// is won, so the scene is worth re-reading.
//
// The chain: the sill cat guards a flint (feed it the dried fish) → the flint
// lights the cold brazier (fire) → the brass key opens the lantern cabinet →
// the storm lantern, lit at the brazier, relights the lamp and ends the storm.

import { NARA_START_X, WALK_SPEED } from './config.js';

export const ITEM_FISH = { id: 'fish', name: 'Dried Fish', blurb: 'Salty, stiff, and exactly what a cat wants.' };
export const ITEM_KEY = { id: 'key', name: 'Brass Key', blurb: 'Warm from your pocket. It fits the cabinet.' };
export const ITEM_FLINT = { id: 'flint', name: 'Flint', blurb: 'Grey, sharp, and dry as old paper.' };
export const ITEM_LANTERN = { id: 'lantern', name: 'Storm Lantern', blurb: 'Heavy glass, a fresh wick, and no flame yet.' };

const NARA = 'Nara';
const BO = 'Old Bo';
const CAT = 'Sill Cat';

export function createWorld() {
  const state = {
    flags: { metBo: false, catFed: false, flintTaken: false, fireLit: false, cabinetOpen: false, lanternTaken: false, lanternLit: false, won: false },
    inventory: [ITEM_FISH, ITEM_KEY],
    selected: -1, // index into inventory, or -1 for empty hands
    nara: { x: NARA_START_X, target: NARA_START_X, walking: false, facing: 1, bob: 0 },
    cat: { x: 352, gone: false },
    time: 0,
    winTime: 0,
  };

  function hasItem(id) {
    return state.inventory.some((item) => item.id === id);
  }

  function addItem(item) {
    if (!hasItem(item.id)) state.inventory.push(item);
  }

  function removeItem(id) {
    state.inventory = state.inventory.filter((item) => item.id !== id);
    if (state.selected >= state.inventory.length) state.selected = -1;
  }

  // --- dialogue content: every line the game can say, grouped by who says it ---

  function introLines() {
    state.flags.metBo = true;
    return [
      { speaker: BO, text: 'So the storm finally blew a courier in. Nara, is it? Sit. The lamp is out and the whole house is holding its breath.' },
      { speaker: NARA, text: 'The storm lamp? The one the boats steer by?' },
      { speaker: BO, text: 'The very same. No fire, no wick, no key — I lost all three to this rain. You look like someone who finds things.' },
    ];
  }

  function boLines() {
    const f = state.flags;
    if (f.won) return [{ speaker: BO, text: 'Listen — the rain is letting go. You did what three winters of keepers could not. The boats will see us tonight.' }];
    if (f.fireLit && f.cabinetOpen) return [{ speaker: BO, text: 'The fire is up and the cabinet stands open. Take the lantern, child, and give it a flame. The tide is waiting.' }];
    if (f.fireLit) return [{ speaker: BO, text: 'Ah — the kettle sings again. I had forgotten the sound. The cabinet still holds the lantern, if your key is willing.' }];
    if (f.catFed) return [{ speaker: BO, text: 'You fed the old thief. She only guards what is worth guarding — look where she sat. The brazier still needs a spark.' }];
    if (f.metBo) return [{ speaker: BO, text: 'Three things, courier: a spark for the brazier, a key for the cabinet, and a lantern to carry the flame. The cat knows where the spark sleeps.' }];
    state.flags.metBo = true;
    return introLines();
  }

  function lookLines(id) {
    switch (id) {
      case 'window': return [{ speaker: NARA, text: 'Rain hammers the glass, and beyond it the sea is black as ink. Somewhere out there, boats are looking for our light.' }];
      case 'cat': return state.flags.catFed
        ? [{ speaker: CAT, text: 'The cat is gone — only a warm dent in the cushion and a grey flint where she sat.' }]
        : [{ speaker: CAT, text: 'A grey cat, curled tight on the sill, guarding something small and grey beneath her paw. She eyes my satchel.' }];
      case 'brazier': return state.flags.fireLit
        ? [{ speaker: NARA, text: 'The brazier burns low and gold. The kettle hums. This is what a warm room feels like.' }]
        : [{ speaker: NARA, text: 'A cold iron brazier, its coals grey as ash. It wants a spark — a flint, maybe, struck true.' }];
      case 'cabinet': return state.flags.cabinetOpen
        ? [{ speaker: NARA, text: 'The cabinet stands open. Inside, on blue velvet, the storm lantern waits — heavy glass, a fresh wick, no flame.' }]
        : [{ speaker: NARA, text: 'A tall cabinet, lacquered dark, with a brass lock the size of a plum. Something inside smells of lamp oil.' }];
      case 'bo': return [{ speaker: BO, text: 'Old Bo pours tea he will not drink and watches the storm the way other men watch the sea: like it owes him an answer.' }];
      default: return [{ speaker: NARA, text: 'Nothing to see here but rain and lamplight.' }];
    }
  }

  // --- the puzzle: what happens when Nara reaches a hotspot, with or without an item ---

  // Returns { lines, sound } — the dialogue to show and the sound to play.
  function useHotspot(id) {
    const f = state.flags;
    const selected = state.selected >= 0 ? state.inventory[state.selected] : null;

    if (id === 'bo') return { lines: boLines(), sound: 'click' };

    if (id === 'cat') {
      if (!f.catFed) {
        if (selected && selected.id === 'fish') {
          removeItem('fish');
          f.catFed = true;
          state.cat.gone = true;
          return { lines: [
            { speaker: NARA, text: 'Here — dried fish. Salty, stiff, and yours.' },
            { speaker: CAT, text: 'The cat takes it gently, purrs once like a small engine, and pads off into the dark — leaving a grey flint on the sill.' },
          ], sound: 'purr' };
        }
        return { lines: [
          { speaker: CAT, text: 'The cat does not move. She looks at my satchel, then at the window, then back at me. She wants something. Something fishy.' },
        ], sound: 'denied' };
      }
      if (!f.flintTaken) {
        f.flintTaken = true;
        addItem(ITEM_FLINT);
        return { lines: [{ speaker: NARA, text: 'A flint — dry, sharp, and warm from where the cat slept on it. One good strike and the brazier will wake.' }], sound: 'pickup' };
      }
      return { lines: [{ speaker: CAT, text: 'Only a warm dent in the cushion now. The cat is off somewhere dry, dreaming of fish.' }], sound: 'click' };
    }

    if (id === 'brazier') {
      if (!f.fireLit) {
        if (selected && selected.id === 'flint') {
          f.fireLit = true;
          return { lines: [
            { speaker: NARA, text: 'Flint to steel — a spark, a catch, a bloom of gold. The brazier wakes, and the kettle begins to sing.' },
            { speaker: BO, text: 'There it is. There is the sound of this house alive again.' },
          ], sound: 'fire' };
        }
        return { lines: [{ speaker: NARA, text: 'Cold coals, grey as ash. I need a spark — something flinty, struck true.' }], sound: 'denied' };
      }
      if (selected && selected.id === 'lantern') {
        f.lanternLit = true;
        f.won = true;
        state.winTime = state.time;
        removeItem('lantern');
        return { lines: [
          { speaker: NARA, text: 'I lift the storm lantern to the flame. The wick catches — and the whole room turns to gold.' },
          { speaker: BO, text: 'Up with it, child. Hang it high. Let the boats find their way home.' },
        ], sound: 'win' };
      }
      return { lines: [{ speaker: NARA, text: 'The fire burns low and gold. The kettle hums its one-note song.' }], sound: 'click' };
    }

    if (id === 'cabinet') {
      if (!f.cabinetOpen) {
        if (selected && selected.id === 'key') {
          f.cabinetOpen = true;
          return { lines: [
            { speaker: NARA, text: 'The brass key turns like it was oiled yesterday. The cabinet sighs open — and there it is, on blue velvet: the storm lantern.' },
          ], sound: 'unlockCabinet' };
        }
        return { lines: [{ speaker: NARA, text: 'Locked tight. The brass lock is the size of a plum, and my fingers are not keys.' }], sound: 'denied' };
      }
      if (!f.lanternTaken) {
        f.lanternTaken = true;
        addItem(ITEM_LANTERN);
        return { lines: [{ speaker: NARA, text: 'The storm lantern — heavy glass, a fresh wick, and no flame yet. It needs a fire to wake it.' }], sound: 'pickup' };
      }
      return { lines: [{ speaker: NARA, text: 'Empty velvet, and the smell of lamp oil. The lantern is in my hands now.' }], sound: 'click' };
    }

    if (id === 'window') {
      if (f.won) return { lines: [{ speaker: NARA, text: 'Dawn is breaking over the tide, and out on the black water a boat turns toward our light.' }], sound: 'click' };
      return { lines: lookLines('window'), sound: 'click' };
    }

    return { lines: lookLines(id), sound: 'click' };
  }

  function hintLines() {
    const f = state.flags;
    if (f.won) return [{ speaker: BO, text: 'The lamp is lit. Go on — watch the dawn come up over the tide.' }];
    if (!f.catFed) return [{ speaker: NARA, text: 'The cat guards the sill, and she keeps looking at my satchel. What do I carry that a cat would want?' }];
    if (!f.flintTaken) return [{ speaker: NARA, text: 'The cat left something grey on the sill. I should take it.' }];
    if (!f.fireLit) return [{ speaker: NARA, text: 'The brazier is cold, and I hold a flint. Strike it there.' }];
    if (!f.cabinetOpen) return [{ speaker: NARA, text: 'The cabinet is locked, and I hold a brass key. Brass to brass.' }];
    if (!f.lanternTaken) return [{ speaker: NARA, text: 'The cabinet stands open. The lantern is waiting on the velvet.' }];
    return [{ speaker: NARA, text: 'The lantern needs a flame. The brazier is burning — carry the lantern to the fire.' }];
  }

  // --- walking: Nara strolls to a target x, then the queued action fires ---

  let pendingAction = null;

  function walkTo(x, action) {
    state.nara.target = Math.max(90, Math.min(1190, x));
    pendingAction = action ?? null;
  }

  function update(dt) {
    state.time += dt;
    const nara = state.nara;
    const distance = nara.target - nara.x;
    if (Math.abs(distance) > 4) {
      const step = Math.sign(distance) * WALK_SPEED * dt;
      nara.x += Math.abs(step) > Math.abs(distance) ? distance : step;
      nara.facing = Math.sign(distance);
      nara.walking = true;
      nara.bob += dt * 10;
    } else {
      nara.x = nara.target;
      nara.walking = false;
      nara.bob = 0;
    }
    if (!nara.walking && pendingAction) {
      const action = pendingAction;
      pendingAction = null;
      return action;
    }
    return null;
  }

  return {
    state,
    hasItem,
    useHotspot,
    lookLines,
    hintLines,
    boLines,
    introLines,
    walkTo,
    update,
    get won() { return state.flags.won; },
  };
}
