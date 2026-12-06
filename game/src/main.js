// main.js: boot and the one loop. The game moves between two screens — title and
// play — and every frame reads the player's clicks, walks Nara, fires whatever she
// reached, and paints the room. A click on a hotspot never acts at once: Nara
// walks to it first, then the action fires, so walking and using answer together.
//
// ?shot=cover|mid|cabinet|win (with &seed=N) stages that scene instead of running
// the loop, paints it twice and sets window.__shotReady for a screenshot.

import { STAND_AT } from './config.js';
import { createAudio } from './audio.js';
import { createDialogue } from './dialogue.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createWorld } from './world.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const dialogue = createDialogue();
const audio = createAudio();
const renderer = createRenderer(canvas);

// A small read-only handle for play-testing (and for the ?shot= frames): the
// game's state and dialogue, so a test driver can watch the puzzle advance.
window.__game = { state: world.state, dialogue, world };

function announce(message) {
  status.textContent = message;
}

function playSound(name) {
  if (name === 'click') audio.click();
  else if (name === 'pickup') audio.pickup();
  else if (name === 'denied') audio.denied();
  else if (name === 'purr') audio.purr();
  else if (name === 'fire') audio.fire();
  else if (name === 'unlockCabinet') audio.unlockCabinet();
  else if (name === 'win') audio.win();
}

function runShot(name) {
  const screen = stageShot(name, world, dialogue);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, dialogue, screen, null, -1);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world, dialogue, audio);
  let screen = 'title';

  function startGame() {
    screen = 'play';
    dialogue.say(world.introLines());
    announce('Playing. Talk to Old Bo, and click what you see.');
  }

  function restart() {
    const fresh = createWorld();
    world.state.flags = fresh.state.flags;
    world.state.inventory = fresh.state.inventory;
    world.state.selected = -1;
    world.state.nara = fresh.state.nara;
    world.state.cat = fresh.state.cat;
    world.state.time = 0;
    world.state.winTime = 0;
    dialogue.close();
    screen = 'play';
    dialogue.say(world.introLines());
  }

  function handleClick(click) {
    if (!click) return;
    if (click.kind === 'mute') {
      announce(click.muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    if (screen === 'title') {
      startGame();
      return;
    }
    if (world.won) {
      restart();
      return;
    }
    if (click.kind === 'dialogue') {
      if (!dialogue.advance()) dialogue.close();
      return;
    }
    if (click.kind === 'hint') {
      dialogue.say(world.hintLines());
      return;
    }
    if (click.kind === 'inventory') {
      const index = click.index;
      world.state.selected = world.state.selected === index ? -1 : index;
      audio.click();
      const item = world.state.inventory[index];
      announce(world.state.selected >= 0 ? `Holding ${item.name}. Click something to use it on.` : 'Hands empty.');
      return;
    }
    if (click.kind === 'hotspot') {
      const id = click.id;
      // Walk there first; the use fires when she arrives (world.update returns it).
      world.walkTo(STAND_AT[id], () => {
        const result = world.useHotspot(id);
        dialogue.say(result.lines);
        playSound(result.sound);
        announce(result.lines[0].text);
      });
      return;
    }
    if (click.kind === 'floor') {
      world.walkTo(click.x, null);
      audio.step();
    }
  }

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    handleClick(input.takeClick());
    if (screen === 'play') {
      const arrived = world.update(dt);
      if (arrived) arrived();
      dialogue.update(dt);
    }
    renderer.draw(world.state, dialogue, screen, input.hover, input.focusIndex);
  }

  announce('The Last Lamp of Tide Tea House. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
