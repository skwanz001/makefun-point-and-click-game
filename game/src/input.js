// input.js: mouse and keyboard, and the cursor that says what answers back.
// Clicking a hotspot walks Nara to it first, then the action fires — walking and
// using happen in one gesture. Tab hops between hotspots, Enter uses the focused
// one, 1–4 pick an inventory item, H asks for a hint, M mutes, Esc closes dialogue.

import { DIALOGUE, HOTSPOTS, INVENTORY } from './config.js';

export const ACTION_CLICK = 1;

export function createInput(canvas, world, dialogue, audio, onAction) {
  let mouse = { x: -1, y: -1 };
  let hover = null;
  let focusIndex = -1;
  let clicked = null; // { kind: 'hotspot'|'floor'|'inventory'|'dialogue', id, x, index }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function hotspotAt(x, y) {
    for (const spot of HOTSPOTS) {
      if (x >= spot.x && x <= spot.x + spot.width && y >= spot.y && y <= spot.y + spot.height) return spot;
    }
    return null;
  }

  function inventorySlotAt(x, y) {
    const strip = INVENTORY;
    if (y < strip.y || y > strip.y + strip.height) return -1;
    for (let i = 0; i < world.state.inventory.length; i += 1) {
      // Same 250 px columns the renderer paints: the slot is the column's icon box.
      const slotX = strip.x + 110 + i * 250;
      if (x >= slotX && x <= slotX + strip.slot) return i;
    }
    return -1;
  }

  function updateCursor() {
    const spot = hotspotAt(mouse.x, mouse.y);
    hover = spot ? spot.id : null;
    if (spot) {
      canvas.style.cursor = 'pointer';
      canvas.title = `${spot.verb} — ${spot.label}`;
    } else if (inventorySlotAt(mouse.x, mouse.y) >= 0) {
      canvas.style.cursor = 'pointer';
      canvas.title = 'Hold this item';
    } else if (mouse.y >= DIALOGUE.y && mouse.y <= DIALOGUE.y + DIALOGUE.height) {
      canvas.style.cursor = 'pointer';
      canvas.title = 'Continue';
    } else {
      canvas.style.cursor = 'crosshair';
      canvas.title = 'Walk here';
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    mouse = canvasPoint(event);
    updateCursor();
  });

  canvas.addEventListener('click', (event) => {
    audio.unlock();
    const point = canvasPoint(event);
    mouse = point;
    const slot = inventorySlotAt(point.x, point.y);
    if (slot >= 0) {
      clicked = { kind: 'inventory', index: slot };
      return;
    }
    if (point.y >= DIALOGUE.y && point.y <= DIALOGUE.y + DIALOGUE.height) {
      clicked = { kind: 'dialogue' };
      return;
    }
    const spot = hotspotAt(point.x, point.y);
    if (spot) {
      clicked = { kind: 'hotspot', id: spot.id };
      return;
    }
    if (point.y < DIALOGUE.y) clicked = { kind: 'floor', x: point.x };
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    audio.unlock();
    if (event.key === 'Tab') {
      event.preventDefault();
      focusIndex = (focusIndex + 1) % HOTSPOTS.length;
      hover = HOTSPOTS[focusIndex].id;
      updateCursor();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (dialogue.active) clicked = { kind: 'dialogue' };
      else if (focusIndex >= 0) clicked = { kind: 'hotspot', id: HOTSPOTS[focusIndex].id };
    } else if (event.key === 'Escape') {
      dialogue.close();
      world.state.selected = -1;
    } else if (event.key >= '1' && event.key <= '4') {
      const index = Number(event.key) - 1;
      if (index < world.state.inventory.length) clicked = { kind: 'inventory', index };
    } else if (event.key === 'h' || event.key === 'H') {
      clicked = { kind: 'hint' };
    } else if (event.key === 'm' || event.key === 'M') {
      const muted = audio.toggleMute();
      clicked = { kind: 'mute', muted };
    }
  });

  // The loop takes each click once and hands it to the game as an action.
  return {
    get hover() { return hover; },
    get focusIndex() { return focusIndex; },
    takeClick() {
      const taken = clicked;
      clicked = null;
      return taken;
    },
  };
}
