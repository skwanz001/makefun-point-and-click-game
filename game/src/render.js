// render.js: paints the whole room on one canvas, with code-drawn art only — no
// image files are shipped. The tea house is one warm amber room against a cold teal
// storm: wooden beams, a rain window with a boat on black water, a brazier, a
// lacquered cabinet, and two characters who read by silhouette (Nara's red scarf,
// Old Bo's white beard and round hat). Fire, steam, embers and rain all move.

import { DIALOGUE, FLOOR_Y, HOTSPOTS, INVENTORY, PALETTE, VIEW } from './config.js';
import { wrapText } from './dialogue.js';

// A small deterministic hash, so rain and embers animate without a random seed.
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function ellipse(context, x, y, rx, ry) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fill();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  function paintWall(time, won) {
    const wall = context.createLinearGradient(0, 0, 0, FLOOR_Y);
    wall.addColorStop(0, PALETTE.wallDark);
    wall.addColorStop(0.6, PALETTE.wall);
    wall.addColorStop(1, PALETTE.wallLight);
    context.fillStyle = wall;
    context.fillRect(0, 0, VIEW.width, FLOOR_Y);
    // Wooden beams and a dado rail.
    context.fillStyle = PALETTE.wallDark;
    context.fillRect(0, 96, VIEW.width, 14);
    context.fillRect(0, 500, VIEW.width, 12);
    for (const x of [60, 420, 760, 1220]) context.fillRect(x, 0, 18, FLOOR_Y);
    // Hanging paper lanterns, swaying almost imperceptibly.
    for (let i = 0; i < 3; i += 1) {
      const x = 200 + i * 440;
      const sway = Math.sin(time * 0.6 + i * 2) * 4;
      context.strokeStyle = '#1c110a';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x + sway, 0);
      context.lineTo(x + sway, 42);
      context.stroke();
      const glow = context.createRadialGradient(x + sway, 66, 4, x + sway, 66, 70);
      glow.addColorStop(0, 'rgba(255, 179, 71, 0.5)');
      glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
      context.fillStyle = glow;
      context.fillRect(x + sway - 70, 0, 140, 140);
      context.fillStyle = PALETTE.amberBright;
      ellipse(context, x + sway, 66, 26, 30);
      context.fillStyle = PALETTE.ember;
      ellipse(context, x + sway, 66, 26, 30);
      context.fillStyle = PALETTE.amber;
      ellipse(context, x + sway, 66, 20, 24);
      context.fillStyle = PALETTE.ink;
      context.fillRect(x + sway - 26, 60, 52, 3);
      context.fillRect(x + sway - 26, 70, 52, 3);
    }
    // A framed seascape over the empty stretch of wall: a painted boat under a
    // storm sky, the same boat the window shows waiting for the light.
    context.fillStyle = '#1c110a';
    context.fillRect(424, 168, 118, 128);
    context.fillStyle = '#274b63';
    context.fillRect(432, 176, 102, 112);
    context.fillStyle = '#e8b64c';
    ellipse(context, 506, 200, 12, 12);
    context.fillStyle = '#0a2027';
    context.fillRect(432, 244, 102, 44);
    context.fillStyle = '#3a241a';
    context.beginPath();
    context.moveTo(458, 252);
    context.lineTo(500, 252);
    context.lineTo(494, 264);
    context.lineTo(464, 264);
    context.closePath();
    context.fill();
    context.fillStyle = '#f6ead2';
    context.beginPath();
    context.moveTo(482, 220);
    context.lineTo(498, 248);
    context.lineTo(482, 248);
    context.closePath();
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 3;
    context.strokeRect(424, 168, 118, 128);
    // Floor boards.
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, FLOOR_Y, VIEW.width, 76);
    context.strokeStyle = PALETTE.floorBoard;
    context.lineWidth = 2;
    for (let y = FLOOR_Y + 18; y < 636; y += 18) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(VIEW.width, y);
      context.stroke();
    }
    // A worn rug under the brazier.
    context.fillStyle = '#5d2a24';
    roundRect(context, 480, FLOOR_Y + 6, 340, 60, 8);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 2;
    roundRect(context, 492, FLOOR_Y + 12, 316, 48, 6);
    context.stroke();
    void won;
  }

  function paintWindow(time, won) {
    const x = 78, y = 128, w = 260, h = 300;
    // Storm sky, or dawn once the lamp is lit.
    const sky = context.createLinearGradient(0, y, 0, y + h);
    if (won) {
      sky.addColorStop(0, '#f7b733');
      sky.addColorStop(0.55, '#e8804f');
      sky.addColorStop(1, '#7a4a6b');
    } else {
      sky.addColorStop(0, PALETTE.tealDark);
      sky.addColorStop(0.6, PALETTE.teal);
      sky.addColorStop(1, '#0a2027');
    }
    context.fillStyle = sky;
    context.fillRect(x, y, w, h);
    // Moon, or the rising sun.
    context.fillStyle = won ? '#fff3c4' : '#e8f4f6';
    ellipse(context, won ? x + 190 : x + 60, won ? y + 210 : y + 60, won ? 34 : 24, won ? 34 : 24);
    // Black sea with a little boat looking for the light.
    context.fillStyle = won ? '#c96f4a' : '#08161b';
    context.fillRect(x, y + 220, w, 80);
    context.strokeStyle = won ? '#ffd98a' : '#274b55';
    context.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const waveY = y + 240 + i * 16;
      context.beginPath();
      context.moveTo(x + 12, waveY);
      context.quadraticCurveTo(x + 70 + i * 30, waveY - 6, x + 130 + i * 20, waveY);
      context.stroke();
    }
    context.fillStyle = won ? '#3a241a' : '#0d2b33';
    context.beginPath();
    context.moveTo(x + 150, y + 236);
    context.lineTo(x + 210, y + 236);
    context.lineTo(x + 200, y + 252);
    context.lineTo(x + 160, y + 252);
    context.closePath();
    context.fill();
    context.fillRect(x + 178, y + 196, 4, 42);
    context.fillStyle = won ? '#ffd98a' : '#9fd8e8';
    context.beginPath();
    context.moveTo(x + 182, y + 196);
    context.lineTo(x + 206, y + 214);
    context.lineTo(x + 182, y + 214);
    context.closePath();
    context.fill();
    // Rain streaks, falling.
    if (!won) {
      context.strokeStyle = 'rgba(159, 216, 232, 0.55)';
      context.lineWidth = 1.5;
      for (let i = 0; i < 42; i += 1) {
        const rx = x + hash(i) * w;
        const speed = 260 + hash(i + 50) * 160;
        const ry = y + ((hash(i + 100) * h + time * speed) % h);
        context.beginPath();
        context.moveTo(rx, ry);
        context.lineTo(rx - 4, ry + 16);
        context.stroke();
      }
    }
    // Window frame and sill.
    context.strokeStyle = '#1c110a';
    context.lineWidth = 10;
    context.strokeRect(x, y, w, h);
    context.beginPath();
    context.moveTo(x + w / 2, y);
    context.lineTo(x + w / 2, y + h);
    context.moveTo(x, y + h / 2);
    context.lineTo(x + w, y + h / 2);
    context.stroke();
    context.fillStyle = PALETTE.floorBoard;
    context.fillRect(x - 14, y + h, w + 28, 16);
  }

  function paintCat(state) {
    if (state.cat.gone) {
      // A warm dent in the cushion, and the flint she left behind.
      context.fillStyle = '#7a5a44';
      ellipse(context, 352, 436, 42, 10);
      if (!state.flags.flintTaken) {
        context.fillStyle = '#9aa3a8';
        context.beginPath();
        context.moveTo(352, 424);
        context.lineTo(366, 434);
        context.lineTo(352, 440);
        context.lineTo(340, 432);
        context.closePath();
        context.fill();
      }
      return;
    }
    // A grey cat, curled tight, tail wrapped round, ears up.
    const x = 352, y = 428;
    context.fillStyle = '#6f6a66';
    ellipse(context, x, y, 46, 26);
    ellipse(context, x - 38, y - 6, 20, 18);
    context.beginPath();
    context.moveTo(x - 52, y - 18);
    context.lineTo(x - 58, y - 40);
    context.lineTo(x - 44, y - 28);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(x - 30, y - 20);
    context.lineTo(x - 30, y - 42);
    context.lineTo(x - 16, y - 28);
    context.closePath();
    context.fill();
    // Tail curled round the body.
    context.strokeStyle = '#5b5652';
    context.lineWidth = 9;
    context.beginPath();
    context.arc(x + 18, y + 4, 26, -0.4, 1.6);
    context.stroke();
    // One green eye, watching.
    context.fillStyle = '#a8d46a';
    ellipse(context, x - 34, y - 12, 4, 5);
    context.fillStyle = '#241610';
    ellipse(context, x - 34, y - 12, 1.5, 4);
  }

  function paintBrazier(state, time) {
    const cx = 645, top = 470;
    // Tripod legs.
    context.strokeStyle = '#1c110a';
    context.lineWidth = 7;
    for (const dx of [-58, 0, 58]) {
      context.beginPath();
      context.moveTo(cx + dx * 0.4, top + 26);
      context.lineTo(cx + dx, FLOOR_Y + 2);
      context.stroke();
    }
    // Iron bowl.
    context.fillStyle = '#241610';
    context.beginPath();
    context.ellipse(cx, top + 18, 86, 30, 0, 0, Math.PI);
    context.fill();
    context.fillStyle = '#33241c';
    context.fillRect(cx - 86, top - 6, 172, 26);
    context.fillStyle = '#241610';
    ellipse(context, cx, top + 16, 86, 12);
    if (state.flags.fireLit) {
      // Coals glowing.
      context.fillStyle = PALETTE.ember;
      for (let i = 0; i < 7; i += 1) {
        ellipse(context, cx - 60 + i * 20 + Math.sin(time * 2 + i) * 2, top + 8, 9, 6);
      }
      // Flames: three teardrops that flicker.
      for (let i = 0; i < 3; i += 1) {
        const flicker = Math.sin(time * 9 + i * 2.1) * 6;
        const fx = cx - 34 + i * 34;
        const height = 52 + flicker + (i === 1 ? 18 : 0);
        const flame = context.createLinearGradient(0, top - height, 0, top + 8);
        flame.addColorStop(0, 'rgba(255, 217, 138, 0.95)');
        flame.addColorStop(0.5, PALETTE.amber);
        flame.addColorStop(1, PALETTE.ember);
        context.fillStyle = flame;
        context.beginPath();
        context.moveTo(fx, top - height);
        context.quadraticCurveTo(fx + 16, top - height * 0.4, fx + 10, top + 6);
        context.quadraticCurveTo(fx, top + 14, fx - 10, top + 6);
        context.quadraticCurveTo(fx - 16, top - height * 0.4, fx, top - height);
        context.fill();
      }
      // Warm light spilling across the room.
      const glow = context.createRadialGradient(cx, top, 10, cx, top, 320);
      glow.addColorStop(0, 'rgba(255, 179, 71, 0.28)');
      glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
      context.fillStyle = glow;
      context.fillRect(cx - 320, top - 320, 640, 640);
      // Embers rising.
      for (let i = 0; i < 14; i += 1) {
        const rise = (time * 34 + hash(i + 200) * 120) % 150;
        const ex = cx - 60 + hash(i) * 120 + Math.sin(time * 2 + i) * 8;
        context.fillStyle = `rgba(255, ${140 + Math.floor(hash(i + 7) * 60)}, 46, ${0.9 - rise / 170})`;
        ellipse(context, ex, top - 20 - rise, 2.5, 2.5);
      }
      // Steam from the kettle.
      context.strokeStyle = 'rgba(246, 234, 210, 0.5)';
      context.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        const phase = (time * 0.5 + i * 0.33) % 1;
        const sx = cx - 20 + i * 20 + Math.sin(phase * 6 + i) * 8;
        context.beginPath();
        context.moveTo(sx, top - 30 - phase * 60);
        context.quadraticCurveTo(sx + 10, top - 50 - phase * 60, sx - 4, top - 70 - phase * 60);
        context.stroke();
      }
    } else {
      context.fillStyle = '#4a4a48';
      for (let i = 0; i < 6; i += 1) ellipse(context, cx - 55 + i * 22, top + 8, 10, 6);
    }
    // Kettle on the brazier's edge.
    context.fillStyle = '#2e2a26';
    ellipse(context, cx + 52, top - 6, 22, 18);
    context.strokeStyle = '#2e2a26';
    context.lineWidth = 4;
    context.beginPath();
    context.arc(cx + 52, top - 18, 14, Math.PI, 0);
    context.stroke();
  }

  function paintCabinet(state) {
    const x = 980, y = 170, w = 190, h = 330;
    context.fillStyle = '#2a1a12';
    roundRect(context, x, y, w, h, 6);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 3;
    roundRect(context, x + 10, y + 10, w - 20, h - 20, 4);
    context.stroke();
    // Doors.
    context.strokeStyle = '#1c110a';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(x + w / 2, y + 10);
    context.lineTo(x + w / 2, y + h - 10);
    context.stroke();
    if (state.flags.cabinetOpen) {
      // Doors swung open, blue velvet inside, the lantern gone or waiting.
      context.fillStyle = '#274b63';
      context.fillRect(x + 16, y + 16, w - 32, h - 32);
      context.fillStyle = '#1d3a4d';
      context.fillRect(x + 16, y + 300, w - 32, 40);
      // Shelves and the velvet cushion the lantern rested on.
      context.fillStyle = '#3a2a1c';
      context.fillRect(x + 16, y + 120, w - 32, 8);
      context.fillRect(x + 16, y + 220, w - 32, 8);
      context.fillStyle = '#2a1a3a';
      roundRect(context, x + 52, y + 260, w - 104, 34, 6);
      context.fill();
      if (!state.flags.lanternTaken) {
        const glow = context.createRadialGradient(x + w / 2, y + 170, 4, x + w / 2, y + 170, 90);
        glow.addColorStop(0, 'rgba(255, 217, 138, 0.55)');
        glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
        context.fillStyle = glow;
        context.fillRect(x, y + 60, w, 220);
        paintLanternIcon(x + w / 2 - 26, y + 130, 52, true);
      }
      context.fillStyle = '#8a6a3a';
      context.fillRect(x + 8, y + 150, 14, 60);
      context.fillRect(x + w - 22, y + 150, 14, 60);
    } else {
      // Brass lock, the size of a plum.
      context.fillStyle = PALETTE.gold;
      roundRect(context, x + w / 2 - 16, y + 210, 32, 40, 6);
      context.fill();
      context.fillStyle = '#8a6a3a';
      ellipse(context, x + w / 2, y + 228, 6, 6);
      context.fillRect(x + w / 2 - 2, y + 228, 4, 14);
      context.strokeStyle = PALETTE.gold;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(x + w / 2, y + 208, 12, Math.PI, 0);
      context.stroke();
    }
    // Little brass feet.
    context.fillStyle = PALETTE.gold;
    context.fillRect(x + 8, y + h, 16, 10);
    context.fillRect(x + w - 24, y + h, 16, 10);
  }

  function paintOldBo(state, time) {
    const x = 890, feet = FLOOR_Y;
    const breathe = Math.sin(time * 1.2) * 2;
    // Robe: deep indigo, wide sleeves, a sash.
    context.fillStyle = '#2e3a5c';
    context.beginPath();
    context.moveTo(x - 34, feet);
    context.quadraticCurveTo(x - 44, feet - 130, x - 20, feet - 168);
    context.lineTo(x + 20, feet - 168);
    context.quadraticCurveTo(x + 44, feet - 130, x + 34, feet);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.gold;
    context.fillRect(x - 24, feet - 96, 48, 8);
    // Arms: one holds a teapot.
    context.strokeStyle = '#2e3a5c';
    context.lineWidth = 16;
    context.beginPath();
    context.moveTo(x - 18, feet - 150);
    context.lineTo(x - 52, feet - 118);
    context.stroke();
    context.fillStyle = '#3a3a36';
    ellipse(context, x - 58, feet - 116, 14, 11);
    context.strokeStyle = '#3a3a36';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x - 70, feet - 116);
    context.quadraticCurveTo(x - 82, feet - 122, x - 76, feet - 132);
    context.stroke();
    // Head: white beard, round hat, kind eyes.
    context.fillStyle = '#e8c9a0';
    ellipse(context, x, feet - 184 + breathe, 20, 22);
    context.fillStyle = '#f2f2ea';
    context.beginPath();
    context.moveTo(x - 16, feet - 172 + breathe);
    context.quadraticCurveTo(x, feet - 138 + breathe, x + 16, feet - 172 + breathe);
    context.quadraticCurveTo(x + 8, feet - 158 + breathe, x, feet - 160 + breathe);
    context.quadraticCurveTo(x - 8, feet - 158 + breathe, x - 16, feet - 172 + breathe);
    context.fill();
    context.fillStyle = '#8a6a3a';
    context.beginPath();
    context.ellipse(x, feet - 202 + breathe, 26, 8, 0, 0, Math.PI * 2);
    context.fill();
    context.fillRect(x - 18, feet - 222 + breathe, 36, 20);
    context.fillStyle = '#241610';
    ellipse(context, x - 7, feet - 186 + breathe, 2, 2.5);
    ellipse(context, x + 7, feet - 186 + breathe, 2, 2.5);
    void state;
  }

  function paintNara(state) {
    const nara = state.nara;
    const x = nara.x;
    const feet = FLOOR_Y + 4;
    const bob = nara.walking ? Math.abs(Math.sin(nara.bob)) * 4 : Math.sin(state.time * 1.4) * 1.5;
    const height = 148;
    // Legs: dark trousers, mid-stride when walking.
    context.strokeStyle = '#2b2118';
    context.lineWidth = 11;
    const stride = nara.walking ? Math.sin(nara.bob) * 14 : 0;
    context.beginPath();
    context.moveTo(x - 4, feet - 62);
    context.lineTo(x - 8 + stride, feet);
    context.moveTo(x + 6, feet - 62);
    context.lineTo(x + 10 - stride, feet);
    context.stroke();
    // Coat: deep teal, belted, with a satchel.
    context.fillStyle = '#1f5c5c';
    context.beginPath();
    context.moveTo(x - 22, feet - 62);
    context.quadraticCurveTo(x - 28, feet - 118, x - 12, feet - 126);
    context.lineTo(x + 12, feet - 126);
    context.quadraticCurveTo(x + 28, feet - 118, x + 22, feet - 62);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.gold;
    context.fillRect(x - 20, feet - 84, 40, 6);
    context.fillStyle = '#6b4630';
    roundRect(context, x + 14 * nara.facing, feet - 96, 20, 26, 4);
    context.fill();
    // Arms, one reaching when she stands at a hotspot.
    context.strokeStyle = '#1f5c5c';
    context.lineWidth = 10;
    context.beginPath();
    context.moveTo(x - 12, feet - 118);
    context.lineTo(x - 24, feet - 88);
    context.moveTo(x + 12, feet - 118);
    context.lineTo(x + 26, feet - 92);
    context.stroke();
    // Head and hair, tied back.
    context.fillStyle = '#e8c9a0';
    ellipse(context, x, feet - height + 18 - bob, 15, 17);
    context.fillStyle = '#241610';
    context.beginPath();
    context.ellipse(x, feet - height + 6 - bob, 16, 12, 0, Math.PI, 0);
    context.fill();
    context.fillRect(x - 16, feet - height + 4 - bob, 8, 26);
    // The red scarf — her silhouette, visible across the room.
    context.strokeStyle = PALETTE.red;
    context.lineWidth = 9;
    context.beginPath();
    context.moveTo(x - 12, feet - height + 34 - bob);
    context.quadraticCurveTo(x - 26 - nara.facing * 8, feet - height + 44 - bob, x - 30 - nara.facing * 10, feet - height + 62 - bob);
    context.stroke();
    context.fillStyle = PALETTE.red;
    ellipse(context, x, feet - height + 32 - bob, 14, 6);
    // Eyes.
    context.fillStyle = '#241610';
    ellipse(context, x + 5 * nara.facing, feet - height + 16 - bob, 1.8, 2.4);
  }

  // A small lantern icon, drawn wherever an inventory slot or the cabinet needs one.
  function paintLanternIcon(x, y, size, lit) {
    const s = size / 52;
    context.save();
    context.translate(x, y);
    context.scale(s, s);
    if (lit) {
      const glow = context.createRadialGradient(26, 26, 2, 26, 26, 40);
      glow.addColorStop(0, 'rgba(255, 217, 138, 0.8)');
      glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
      context.fillStyle = glow;
      context.fillRect(-14, -14, 80, 80);
    }
    context.fillStyle = '#3a3a36';
    context.fillRect(20, 2, 12, 8);
    context.strokeStyle = '#3a3a36';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(26, 12, 10, Math.PI, 0);
    context.stroke();
    context.fillStyle = lit ? PALETTE.amberBright : '#9fb3bd';
    context.fillRect(14, 12, 24, 26);
    context.strokeStyle = '#3a3a36';
    context.lineWidth = 3;
    context.strokeRect(14, 12, 24, 26);
    context.fillStyle = '#3a3a36';
    context.fillRect(10, 38, 32, 6);
    context.restore();
  }

  function paintItemIcon(item, x, y, size) {
    const s = size / 48;
    context.save();
    context.translate(x, y);
    context.scale(s, s);
    if (item.id === 'fish') {
      context.fillStyle = '#c9a86a';
      context.beginPath();
      context.moveTo(6, 24);
      context.quadraticCurveTo(24, 6, 38, 22);
      context.quadraticCurveTo(24, 42, 6, 24);
      context.fill();
      context.beginPath();
      context.moveTo(38, 22);
      context.lineTo(47, 12);
      context.lineTo(47, 32);
      context.closePath();
      context.fill();
      context.fillStyle = '#241610';
      ellipse(context, 14, 20, 2, 2);
    } else if (item.id === 'key') {
      context.strokeStyle = PALETTE.gold;
      context.lineWidth = 5;
      context.beginPath();
      context.arc(16, 16, 9, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(23, 23);
      context.lineTo(40, 40);
      context.stroke();
      context.beginPath();
      context.moveTo(34, 34);
      context.lineTo(40, 28);
      context.moveTo(38, 38);
      context.lineTo(44, 32);
      context.stroke();
    } else if (item.id === 'flint') {
      context.fillStyle = '#9aa3a8';
      context.beginPath();
      context.moveTo(10, 34);
      context.lineTo(20, 10);
      context.lineTo(38, 16);
      context.lineTo(34, 38);
      context.closePath();
      context.fill();
      context.strokeStyle = '#e8ecee';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(20, 10);
      context.lineTo(26, 30);
      context.stroke();
    } else if (item.id === 'lantern') {
      paintLanternIcon(0, 0, 48, false);
    }
    context.restore();
  }

  function paintHotspotHints(hover, focusIndex, time) {
    const pulse = 0.55 + Math.sin(time * 3) * 0.35;
    for (let i = 0; i < HOTSPOTS.length; i += 1) {
      const spot = HOTSPOTS[i];
      const cx = spot.x + spot.width / 2;
      const cy = spot.y + 8;
      const active = hover === spot.id || focusIndex === i;
      context.fillStyle = active ? `rgba(255, 217, 138, 1)` : `rgba(255, 217, 138, ${pulse})`;
      // A four-point sparkle that says "this answers back".
      context.save();
      context.translate(cx, cy);
      context.beginPath();
      context.moveTo(0, -9);
      context.quadraticCurveTo(2, -2, 9, 0);
      context.quadraticCurveTo(2, 2, 0, 9);
      context.quadraticCurveTo(-2, 2, -9, 0);
      context.quadraticCurveTo(-2, -2, 0, -9);
      context.fill();
      context.restore();
      if (active) {
        context.font = '600 15px Georgia, serif';
        const label = `${spot.verb} — ${spot.label}`;
        const width = context.measureText(label).width + 20;
        context.fillStyle = 'rgba(20, 12, 8, 0.92)';
        roundRect(context, cx - width / 2, cy + 12, width, 26, 6);
        context.fill();
        context.fillStyle = PALETTE.amberBright;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(label, cx, cy + 26);
      }
    }
  }

  function paintDialogueBox(dialogue) {
    const box = DIALOGUE;
    context.fillStyle = 'rgba(18, 11, 7, 0.94)';
    roundRect(context, box.x, box.y, box.width, box.height, 10);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 2;
    roundRect(context, box.x, box.y, box.width, box.height, 10);
    context.stroke();
    if (!dialogue.active) {
      context.fillStyle = '#cbb693';
      context.font = 'italic 17px Georgia, serif';
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      context.fillText('Click something in the room — or press H for a hint.', box.x + 22, box.y + box.height / 2);
      return;
    }
    context.fillStyle = PALETTE.amber;
    context.font = '700 16px Georgia, serif';
    context.textAlign = 'left';
    context.textBaseline = 'top';
    context.fillText(dialogue.speaker, box.x + 22, box.y + 12);
    context.fillStyle = PALETTE.cream;
    context.font = '18px Georgia, serif';
    const lines = wrapText(context, dialogue.text, box.width - 44);
    lines.slice(0, 2).forEach((line, i) => context.fillText(line, box.x + 22, box.y + 36 + i * 22));
    if (dialogue.done) {
      context.fillStyle = PALETTE.amberBright;
      context.font = '14px Georgia, serif';
      context.textAlign = 'right';
      context.fillText('click ▸', box.x + box.width - 18, box.y + box.height - 18);
    }
  }

  function paintInventoryStrip(state) {
    const strip = INVENTORY;
    context.fillStyle = 'rgba(18, 11, 7, 0.94)';
    roundRect(context, strip.x, strip.y, strip.width, strip.height, 10);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 2;
    roundRect(context, strip.x, strip.y, strip.width, strip.height, 10);
    context.stroke();
    context.fillStyle = '#cbb693';
    context.font = '700 13px Georgia, serif';
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    context.fillText('SATCHEL', strip.x + 16, strip.y + strip.height / 2);
    // Each item owns a fixed 250 px column: icon slot, then name over a blurb that
    // is cut to fit the column, so neighbouring items can never print over each other.
    const COLUMN = 250;
    state.inventory.forEach((item, i) => {
      const columnX = strip.x + 110 + i * COLUMN;
      const slotX = columnX;
      const selected = state.selected === i;
      context.fillStyle = selected ? 'rgba(255, 179, 71, 0.25)' : 'rgba(246, 234, 210, 0.07)';
      roundRect(context, slotX, strip.y + 6, strip.slot, strip.slot - 12, 8);
      context.fill();
      context.strokeStyle = selected ? PALETTE.amberBright : '#6b5a44';
      context.lineWidth = selected ? 3 : 1.5;
      roundRect(context, slotX, strip.y + 6, strip.slot, strip.slot - 12, 8);
      context.stroke();
      paintItemIcon(item, slotX + 4, strip.y + 8, 40);
      const textX = slotX + strip.slot + 8;
      const textWidth = COLUMN - strip.slot - 16;
      context.fillStyle = selected ? PALETTE.amberBright : PALETTE.cream;
      context.font = '600 13px Georgia, serif';
      context.textAlign = 'left';
      context.fillText(truncate(context, item.name, textWidth), textX, strip.y + strip.height / 2 - 8);
      context.fillStyle = '#cbb693';
      context.font = '12px Georgia, serif';
      context.fillText(truncate(context, item.blurb, textWidth), textX, strip.y + strip.height / 2 + 10);
    });
    // The key hints only fit while the satchel holds two items; with more, the
    // items own the strip and the hints would print over them.
    if (state.inventory.length <= 2) {
      context.fillStyle = '#8a7a5c';
      context.font = '12px Georgia, serif';
      context.textAlign = 'right';
      context.fillText('Tab: hop between things   •   1–4: pick an item   •   M: sound', strip.x + strip.width - 14, strip.y + strip.height / 2);
    }
  }

  // Cut `text` with an ellipsis until it fits `maxWidth` in the canvas font already set.
  function truncate(context, text, maxWidth) {
    if (context.measureText(text).width <= maxWidth) return text;
    let cut = text;
    while (cut.length > 1 && context.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
    return `${cut}…`;
  }

  function paintTitleScreen() {
    context.fillStyle = 'rgba(12, 7, 4, 0.72)';
    context.fillRect(0, 0, VIEW.width, VIEW.height);
    context.textAlign = 'center';
    context.fillStyle = PALETTE.amberBright;
    context.font = '700 58px Georgia, serif';
    context.fillText('The Last Lamp', VIEW.width / 2, 250);
    context.fillText('of Tide Tea House', VIEW.width / 2, 320);
    context.fillStyle = PALETTE.cream;
    context.font = 'italic 21px Georgia, serif';
    context.fillText('A storm is coming. The lamp is out. The boats are waiting.', VIEW.width / 2, 380);
    context.fillStyle = PALETTE.amber;
    context.font = '600 19px Georgia, serif';
    context.fillText('Click to begin — then click what you see, and talk to who you meet.', VIEW.width / 2, 470);
    context.fillStyle = '#cbb693';
    context.font = '15px Georgia, serif';
    context.fillText('Mouse to point, Tab to hop, 1–4 to hold an item, H for a hint, M for sound.', VIEW.width / 2, 512);
  }

  function paintWinBanner(state) {
    const age = state.time - state.winTime;
    const alpha = Math.min(1, age / 1.2);
    context.fillStyle = `rgba(12, 7, 4, ${0.45 * alpha})`;
    context.fillRect(0, 0, VIEW.width, VIEW.height);
    context.textAlign = 'center';
    context.fillStyle = `rgba(255, 217, 138, ${alpha})`;
    context.font = '700 52px Georgia, serif';
    context.fillText('The lamp is lit.', VIEW.width / 2, 300);
    context.fillStyle = `rgba(246, 234, 210, ${alpha})`;
    context.font = 'italic 22px Georgia, serif';
    context.fillText('Dawn breaks over the tide — and out on the black water,', VIEW.width / 2, 352);
    context.fillText('a boat turns toward the light.', VIEW.width / 2, 384);
    context.fillStyle = `rgba(255, 179, 71, ${alpha})`;
    context.font = '600 18px Georgia, serif';
    context.fillText('Click anywhere to play again.', VIEW.width / 2, 452);
  }

  // The one call the loop makes: paint the room, the people, the words and the satchel.
  function draw(state, dialogue, screen, hover, focusIndex) {
    const time = state.time;
    const won = state.flags.won;
    paintWall(time, won);
    paintWindow(time, won);
    paintCabinet(state);
    paintBrazier(state, time);
    paintCat(state);
    paintOldBo(state, time);
    paintNara(state);
    // The lit lantern hangs high once the lamp is won.
    if (won) {
      const glow = context.createRadialGradient(645, 130, 4, 645, 130, 260);
      glow.addColorStop(0, 'rgba(255, 217, 138, 0.5)');
      glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
      context.fillStyle = glow;
      context.fillRect(385, 0, 520, 400);
      paintLanternIcon(619, 96, 52, true);
      context.strokeStyle = '#1c110a';
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(645, 0);
      context.lineTo(645, 96);
      context.stroke();
    }
    paintHotspotHints(hover, focusIndex, time);
    paintDialogueBox(dialogue);
    paintInventoryStrip(state);
    if (screen === 'title') paintTitleScreen();
    if (won && screen === 'play') paintWinBanner(state);
  }

  return { draw, paintItemIcon };
}
