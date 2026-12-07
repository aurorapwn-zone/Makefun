// The Missing Cat — canvas painting (original code, written for this entry).
//
// Everything on screen is drawn with canvas shapes: a dusk garden, the
// detective, the suspects, the hotspots, the inventory strip and the
// dialogue bar. No images are loaded, so the game works fully offline.

import { HOTSPOTS, SUSPECTS, VIEW_HEIGHT, VIEW_WIDTH, scoreOf } from './state.js';

const INK = '#241d33';
const CREAM = '#fdf6e3';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, game) {
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#2b2350');
  sky.addColorStop(0.55, '#7a4a72');
  sky.addColorStop(1, '#e08a5a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, 420);
  for (const star of game.stars) {
    ctx.fillStyle = 'rgba(255,255,240,0.85)';
    ctx.fillRect(star.x, star.y, star.r, star.r);
  }
  // Moon, kept clear of the suspect panel at the top right.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(720, 100, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d5ae';
  ctx.beginPath();
  ctx.arc(702, 88, 10, 0, Math.PI * 2);
  ctx.arc(736, 116, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawHouseAndGarden(ctx) {
  // House on the left.
  ctx.fillStyle = '#5b3a4e';
  ctx.fillRect(60, 180, 260, 190);
  ctx.fillStyle = '#3d2436';
  ctx.beginPath();
  ctx.moveTo(40, 185);
  ctx.lineTo(190, 110);
  ctx.lineTo(340, 185);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(110, 230, 54, 54);
  ctx.fillRect(216, 230, 54, 54);
  ctx.fillStyle = '#2b1c26';
  ctx.fillRect(164, 290, 52, 80);
  // Fence across the back.
  ctx.fillStyle = '#6b4a35';
  for (let x = 0; x < VIEW_WIDTH; x += 46) {
    ctx.fillRect(x, 330, 14, 62);
  }
  ctx.fillRect(0, 344, VIEW_WIDTH, 10);
  ctx.fillRect(0, 372, VIEW_WIDTH, 10);
  // Ground.
  const ground = ctx.createLinearGradient(0, 390, 0, VIEW_HEIGHT);
  ground.addColorStop(0, '#4c6b3c');
  ground.addColorStop(1, '#2c4426');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 390, VIEW_WIDTH, VIEW_HEIGHT - 390);
  // Tree on the right.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(1150, 250, 34, 150);
  ctx.fillStyle = '#2f5d33';
  ctx.beginPath();
  ctx.arc(1167, 220, 86, 0, Math.PI * 2);
  ctx.arc(1100, 260, 56, 0, Math.PI * 2);
  ctx.arc(1232, 262, 54, 0, Math.PI * 2);
  ctx.fill();
  // Pond, bottom right.
  ctx.fillStyle = '#2e5f7a';
  ctx.beginPath();
  ctx.ellipse(1000, 540, 150, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(980, 532, 60, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bench, centre.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(500, 470, 180, 16);
  ctx.fillRect(500, 440, 180, 12);
  ctx.fillRect(514, 486, 12, 40);
  ctx.fillRect(654, 486, 12, 40);
  // Lantern by the gate.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(84, 400, 8, 70);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(88, 392, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,122,0.18)';
  ctx.beginPath();
  ctx.arc(88, 392, 44, 0, Math.PI * 2);
  ctx.fill();
}

// Detective Mira, standing at the left of the scene.
function drawDetective(ctx, x, y) {
  ctx.fillStyle = '#3b2f4a';
  ctx.beginPath();
  ctx.arc(x, y - 118, 58, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 58, y - 118, 116, 10);
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 88, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b2f4a';
  ctx.beginPath();
  ctx.arc(x - 9, y - 92, 4, 0, Math.PI * 2);
  ctx.arc(x + 9, y - 92, 4, 0, Math.PI * 2);
  ctx.fill();
  // Trench coat.
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 62);
  ctx.lineTo(x + 34, y - 62);
  ctx.lineTo(x + 46, y + 40);
  ctx.lineTo(x - 46, y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b5228';
  ctx.fillRect(x - 6, y - 62, 12, 102);
  // Magnifying glass in hand.
  ctx.strokeStyle = '#d9c27a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 58, y - 30, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 70, y - 16);
  ctx.lineTo(x + 84, y + 2);
  ctx.stroke();
}

// A small orange cat, only on the win screen.
function drawCat(ctx, x, y) {
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.ellipse(x, y, 42, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 38, y - 16, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 30);
  ctx.lineTo(x + 28, y - 46);
  ctx.lineTo(x + 36, y - 32);
  ctx.closePath();
  ctx.moveTo(x + 42, y - 32);
  ctx.lineTo(x + 48, y - 46);
  ctx.lineTo(x + 52, y - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b1c26';
  ctx.beginPath();
  ctx.arc(x + 32, y - 18, 3, 0, Math.PI * 2);
  ctx.arc(x + 46, y - 18, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 40, y + 6);
  ctx.quadraticCurveTo(x - 62, y - 18, x - 48, y - 34);
  ctx.stroke();
}

function drawHotspots(ctx, game, focusIndex) {
  HOTSPOTS.forEach((spot, index) => {
    const found = game.cluesFound.includes(spot.id);
    const focused = index === focusIndex;
    ctx.save();
    ctx.strokeStyle = found ? '#8fd694' : '#ffd97a';
    ctx.lineWidth = focused ? 5 : 3;
    ctx.setLineDash(found ? [] : [10, 8]);
    ctx.beginPath();
    ctx.ellipse(spot.x + spot.w / 2, spot.y + spot.h / 2, spot.w / 2, spot.h / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = found ? '#8fd694' : '#ffd97a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(found ? '✓ ' + spot.label : '? ' + spot.label, spot.x + spot.w / 2, spot.y - 8);
  });
}

function drawSuspects(ctx, game) {
  ctx.fillStyle = 'rgba(20,14,32,0.92)';
  roundRect(ctx, 840, 8, 424, 92, 12);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('QUESTION A NEIGHBOUR  (keys 1-3)', 858, 30);
  SUSPECTS.forEach((person, i) => {
    const x = 856 + i * 140;
    const asked = Boolean(game.interrogated[person.id]);
    ctx.fillStyle = person.colour;
    ctx.beginPath();
    ctx.arc(x + 20, 62, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241d33';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(person.name[0], x + 20, 68);
    ctx.fillStyle = asked ? '#8fd694' : CREAM;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(person.name, x + 46, 58);
    ctx.fillStyle = '#cbb9a0';
    ctx.font = '12px sans-serif';
    ctx.fillText(person.role, x + 46, 76);
  });
}

function drawInventory(ctx, game) {
  ctx.fillStyle = 'rgba(20,14,32,0.78)';
  roundRect(ctx, 16, 596, 420, 108, 12);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 34, 620);
  // Object 1: magnifying glass.
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(62, 660, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(76, 674);
  ctx.lineTo(90, 690);
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = '13px sans-serif';
  ctx.fillText('Magnifier', 104, 656);
  ctx.fillStyle = '#cbb9a0';
  ctx.fillText('look closer', 104, 676);
  // Object 2: notebook.
  ctx.fillStyle = '#7fb069';
  roundRect(ctx, 250, 640, 34, 44, 4);
  ctx.fill();
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(258, 654);
  ctx.lineTo(276, 654);
  ctx.moveTo(258, 664);
  ctx.lineTo(276, 664);
  ctx.moveTo(258, 674);
  ctx.lineTo(270, 674);
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = '13px sans-serif';
  ctx.fillText('Notebook', 294, 656);
  ctx.fillStyle = '#cbb9a0';
  ctx.fillText(`${game.cluesFound.length} / 4 clues`, 294, 676);
}

function drawDialogue(ctx, game) {
  ctx.fillStyle = 'rgba(20,14,32,0.78)';
  roundRect(ctx, 452, 596, 812, 108, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MIRA SAYS', 472, 620);
  ctx.fillStyle = CREAM;
  ctx.font = '17px sans-serif';
  wrapText(ctx, game.dialogue, 472, 648, 772, 22);
  ctx.fillStyle = '#cbb9a0';
  ctx.font = '13px sans-serif';
  ctx.fillText(`Score ${scoreOf(game)}   •   Hearts ${'♥'.repeat(game.hearts)}${'♡'.repeat(3 - game.hearts)}   •   Tab to move, Enter to inspect, A to accuse`, 472, 690);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, lineY);
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20,14,32,0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE MISSING CAT', VIEW_WIDTH / 2, 220);
  ctx.fillStyle = CREAM;
  ctx.font = '26px sans-serif';
  ctx.fillText('A tiny detective case in one garden at dusk', VIEW_WIDTH / 2, 268);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#cbb9a0';
  ctx.fillText('Find 4 clues. Question 3 neighbours. Accuse the right one.', VIEW_WIDTH / 2, 320);
  ctx.fillText('Click a golden ring to inspect it. Keys: Tab + Enter, 1-3 to question, A to accuse.', VIEW_WIDTH / 2, 352);
  drawCat(ctx, VIEW_WIDTH / 2, 470);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('— Click anywhere or press Enter to start —', VIEW_WIDTH / 2, 580);
}

function drawEndScreen(ctx, game) {
  const won = game.screen === 'win';
  ctx.fillStyle = won ? 'rgba(24,54,32,0.88)' : 'rgba(54,24,32,0.88)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (won) drawCat(ctx, VIEW_WIDTH / 2, 300);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 56px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(won ? 'MISO IS HOME!' : 'THE TRAIL WENT COLD', VIEW_WIDTH / 2, 200);
  ctx.font = '20px sans-serif';
  ctx.fillText(
    won
      ? 'Bram lured Miso with fish — the ribbon, the bone and the boot print proved it.'
      : 'Out of hearts. The neighbours stop answering. Miso is still out there.',
    VIEW_WIDTH / 2,
    400,
  );
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Score: ${scoreOf(game)}   •   Clues found: ${game.cluesFound.length} / 4`, VIEW_WIDTH / 2, 460);
  ctx.fillStyle = CREAM;
  ctx.font = '18px sans-serif';
  ctx.fillText('Press R to play again', VIEW_WIDTH / 2, 520);
}

function drawAccuse(ctx, game) {
  ctx.fillStyle = 'rgba(20,14,32,0.85)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WHO TOOK MISO?', VIEW_WIDTH / 2, 150);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#cbb9a0';
  ctx.fillText('You have the proof. Click a neighbour to accuse them — or press Esc to go back.', VIEW_WIDTH / 2, 190);
  SUSPECTS.forEach((person, i) => {
    const x = 300 + i * 340;
    ctx.fillStyle = person.colour;
    ctx.beginPath();
    ctx.arc(x, 330, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241d33';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(person.name[0], x, 346);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(person.name, x, 440);
    ctx.fillStyle = '#cbb9a0';
    ctx.font = '16px sans-serif';
    ctx.fillText(person.role, x, 470);
  });
}

export function render(ctx, game) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (game.screen === 'title') {
    drawSky(ctx, game);
    drawHouseAndGarden(ctx);
    drawDetective(ctx, 300, 540);
    drawTitle(ctx);
    return;
  }
  if (game.screen === 'win' || game.screen === 'lose') {
    drawSky(ctx, game);
    drawHouseAndGarden(ctx);
    drawDetective(ctx, 300, 540);
    drawEndScreen(ctx, game);
    return;
  }
  drawSky(ctx, game);
  drawHouseAndGarden(ctx);
  drawDetective(ctx, 300, 540);
  drawHotspots(ctx, game, game.focusIndex);
  drawSuspects(ctx, game);
  drawInventory(ctx, game);
  drawDialogue(ctx, game);
  if (game.screen === 'accuse') drawAccuse(ctx, game);
  // Accuse button, bottom right of the play screen.
  if (game.screen === 'play') {
    ctx.fillStyle = '#b0483e';
    roundRect(ctx, 1140, 596, 124, 52, 10);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ACCUSE (A)', 1202, 628);
  }
}
