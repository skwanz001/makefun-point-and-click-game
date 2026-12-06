// dialogue.js: the dialogue box at the bottom of the screen. Lines arrive as a queue
// of { speaker, text } and type out one character at a time; a click or Space finishes
// the line, the next click moves on. The box is also where the game narrates what a
// hotspot is when the player only looks at it.

export function createDialogue() {
  let queue = [];
  let current = null;
  let shown = 0;
  let timer = 0;
  const TYPE_SPEED = 0.028; // seconds per character

  function say(lines) {
    queue = lines.slice();
    next();
  }

  function next() {
    current = queue.shift() ?? null;
    shown = 0;
    timer = 0;
  }

  return {
    say,
    get active() { return current !== null; },
    get speaker() { return current ? current.speaker : ''; },
    get text() { return current ? current.text.slice(0, shown) : ''; },
    get done() { return current !== null && shown >= current.text.length; },
    /** Advance: finish the typing line, or move to the next line. Returns true when a line was showing. */
    advance() {
      if (!current) return false;
      if (shown < current.text.length) shown = current.text.length;
      else next();
      return true;
    },
    close() { queue = []; current = null; shown = 0; },
    update(dt) {
      if (!current || shown >= current.text.length) return;
      timer += dt;
      while (timer >= TYPE_SPEED && shown < current.text.length) {
        timer -= TYPE_SPEED;
        shown += 1;
      }
    },
  };
}

// Word-wrap `text` into lines that fit `maxWidth` in the canvas font already set.
export function wrapText(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (context.measureText(trial).width <= maxWidth || line === '') line = trial;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}
