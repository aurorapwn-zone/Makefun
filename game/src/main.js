// The Missing Cat — bootstrap, input and game loop (original code, written
// for this entry). ?seed=N fixes the sky. ?shot=start|play|end stages that
// scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { HOTSPOTS, SUSPECTS, VIEW_HEIGHT, VIEW_WIDTH, accuse, clickHotspot, createGame, interrogate } from './state.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
const game = createGame(Number.isFinite(seed) ? seed : 7);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
// Debug handle used by the maker's own play-test: window.__game.
window.__game = game;

function say(text) {
  if (status) status.textContent = text;
}

function paint() {
  render(ctx, game);
  say(game.dialogue);
}

function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

function suspectAt(x, y) {
  // Suspect portraits live in the top-right panel.
  for (let i = 0; i < SUSPECTS.length; i += 1) {
    const cx = 856 + i * 140 + 20;
    const cy = 62;
    if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 24 * 24) return SUSPECTS[i];
  }
  return null;
}

function accuseAt(x, y) {
  if (game.screen !== 'accuse') return null;
  for (let i = 0; i < SUSPECTS.length; i += 1) {
    const cx = 300 + i * 340;
    const cy = 330;
    if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 78 * 78) return SUSPECTS[i];
  }
  return null;
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

function handleClick(event) {
  const { x, y } = toGameCoords(event);
  if (game.screen === 'title') {
    game.screen = 'play';
    paint();
    return;
  }
  if (game.screen === 'win' || game.screen === 'lose') return;
  if (game.screen === 'accuse') {
    const person = accuseAt(x, y);
    if (person) accuse(game, person.id);
    paint();
    return;
  }
  // Accuse button.
  if (x >= 1140 && x <= 1264 && y >= 596 && y <= 648) {
    game.screen = 'accuse';
    paint();
    return;
  }
  const person = suspectAt(x, y);
  if (person) {
    interrogate(game, person.id);
    paint();
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    clickHotspot(game, spot.id);
  } else {
    game.wasted += 1;
    game.dialogue = 'Nothing here but evening air.';
  }
  paint();
}

canvas.addEventListener('click', handleClick);

window.addEventListener('keydown', (event) => {
  if (game.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    game.screen = 'play';
    paint();
    return;
  }
  if ((game.screen === 'win' || game.screen === 'lose') && (event.key === 'r' || event.key === 'R')) {
    const fresh = createGame(game.seed);
    Object.assign(game, fresh);
    paint();
    return;
  }
  if (game.screen === 'accuse' && event.key === 'Escape') {
    game.screen = 'play';
    paint();
    return;
  }
  if (game.screen !== 'play') return;
  if (event.key === 'Tab') {
    event.preventDefault();
    game.focusIndex = (game.focusIndex + 1) % HOTSPOTS.length;
    paint();
    return;
  }
  if (event.key === 'Enter') {
    clickHotspot(game, HOTSPOTS[game.focusIndex].id);
    paint();
    return;
  }
  if (event.key === 'a' || event.key === 'A') {
    game.screen = 'accuse';
    paint();
    return;
  }
  const number = Number(event.key);
  if (number >= 1 && number <= SUSPECTS.length) {
    interrogate(game, SUSPECTS[number - 1].id);
    paint();
  }
});

function runShot(name) {
  stageShot(name, game);
  paint();
  paint();
  window.__shotReady = true;
}

if (shot) {
  runShot(shot);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (game.screen === 'play') game.elapsedSeconds += dt;
    paint();
    requestAnimationFrame(loop);
  };
  paint();
  requestAnimationFrame(loop);
}
