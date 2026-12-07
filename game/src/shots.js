// Screenshot scenes for The Missing Cat (original code, written for this entry).
//
// ?shot=start|play|end stages one fixed scene from the real game rules, so a
// screenshot is a frame of a game actually played that far — never a mock-up.
// The play scene finds two clues and questions one neighbour; the end scene
// plays the whole case through to the win. Same seed, same frame, every time.

import { accuse, clickHotspot, interrogate } from './state.js';

export function stageShot(name, game) {
  if (name === 'play') {
    game.screen = 'play';
    clickHotspot(game, 'paws');
    clickHotspot(game, 'ribbon');
    interrogate(game, 'alba');
    game.elapsedSeconds = 42;
    game.wasted = 1;
    game.dialogue = 'Two clues already. The ribbon smells of fish — and Bram sells fish.';
    return 'play';
  }
  if (name === 'end') {
    game.screen = 'play';
    clickHotspot(game, 'paws');
    clickHotspot(game, 'ribbon');
    clickHotspot(game, 'bone');
    clickHotspot(game, 'boot');
    interrogate(game, 'pip');
    interrogate(game, 'bram');
    game.elapsedSeconds = 96;
    accuse(game, 'bram');
    return 'win';
  }
  game.screen = 'title';
  return 'title';
}
