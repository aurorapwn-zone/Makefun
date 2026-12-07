// The Missing Cat — game state and rules (original code, written for this entry).
//
// One garden at dusk, one missing cat, four clues, three neighbours.
// The player clicks hotspots to find clues, questions the neighbours, then
// accuses one of them. The right accusation, with enough proof, brings Miso
// the cat home. A wrong accusation costs a heart.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

// A small seeded generator so a scene staged from a seed always looks the
// same. Nothing in the game reads the wall clock for its logic.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const HOTSPOTS = [
  {
    id: 'paws',
    label: 'Paw prints',
    x: 70, y: 428, w: 150, h: 90,
    clue: 'Tiny paw prints lead from the gate to the pond.',
    find: 'Paw prints! Miso went this way, toward the pond.',
  },
  {
    id: 'ribbon',
    label: 'Torn ribbon',
    x: 500, y: 452, w: 150, h: 80,
    clue: 'A torn blue ribbon, smelling faintly of fish.',
    find: 'A torn ribbon — blue, like the fishmonger\u2019s apron.',
  },
  {
    id: 'bone',
    label: 'Fish bone',
    x: 930, y: 500, w: 160, h: 80,
    clue: 'A fish bone, picked clean, hidden under the pond reeds.',
    find: 'A fish bone! Someone lured Miso here with fish.',
  },
  {
    id: 'boot',
    label: 'Boot print',
    x: 1065, y: 372, w: 150, h: 90,
    clue: 'One muddy boot print, big, by the back fence.',
    find: 'A big muddy boot print. Not a child\u2019s, not a gardener\u2019s.',
  },
];

export const SUSPECTS = [
  {
    id: 'alba',
    name: 'Mrs. Alba',
    role: 'Gardener',
    colour: '#7fb069',
    line: '\u201cI was pruning roses all evening, dear. I saw only the moon.\u201d',
    hint: 'Alba\u2019s hands are clean. Her roses are not the story.',
  },
  {
    id: 'bram',
    name: 'Mr. Bram',
    role: 'Fishmonger',
    colour: '#4a7fa5',
    line: '\u201cFish? Me? I sell fish, I don\u2019t feed cats. Go away.\u201d',
    hint: 'Bram will not meet your eyes. His apron is blue. Like the ribbon.',
  },
  {
    id: 'pip',
    name: 'Pip',
    role: 'Neighbour kid',
    colour: '#e0a458',
    line: '\u201cI saw Miso chase a fish smell! Toward the pond! Honest!\u201d',
    hint: 'Pip points at the pond, bouncing. Kids notice everything.',
  },
];

export const CULPRIT_ID = 'bram';
export const CLUES_TO_ACCUSE = 3;

export function createGame(seed = 7) {
  const random = mulberry32(seed);
  // Fixed star positions, drawn from the seed so every run paints the same sky.
  const stars = [];
  for (let i = 0; i < 70; i += 1) {
    stars.push({ x: random() * VIEW_WIDTH, y: random() * 260, r: 0.6 + random() * 1.6 });
  }
  return {
    seed,
    stars,
    screen: 'title', // title | play | accuse | win | lose
    dialogue: 'Miso the cat vanished after supper. Three neighbours saw something.',
    cluesFound: [],
    interrogated: {},
    hearts: 3,
    wasted: 0,
    elapsedSeconds: 0,
    accused: null,
    focusIndex: 0,
  };
}

export function foundClueIds(game) {
  return game.cluesFound.slice();
}

export function scoreOf(game) {
  const raw = 1000 + 150 * game.cluesFound.length - 25 * game.wasted - 2 * Math.floor(game.elapsedSeconds);
  return Math.max(0, raw);
}

// Click a hotspot. Returns 'clue' when a new clue is found, 'again' when it
// was already found, or 'miss' for an empty click.
export function clickHotspot(game, id) {
  const spot = HOTSPOTS.find((h) => h.id === id);
  if (!spot) {
    game.wasted += 1;
    game.dialogue = 'Nothing here but evening air.';
    return 'miss';
  }
  if (game.cluesFound.includes(id)) {
    game.dialogue = `Already checked: ${spot.clue}`;
    return 'again';
  }
  game.cluesFound.push(id);
  game.dialogue = spot.find;
  return 'clue';
}

export function interrogate(game, id) {
  const person = SUSPECTS.find((s) => s.id === id);
  if (!person) return null;
  game.interrogated[id] = true;
  game.dialogue = `${person.name}: ${person.line}`;
  return person;
}

// Accuse a suspect. Needs at least CLUES_TO_ACCUSE clues first, or the
// detective admits she has no case yet.
export function accuse(game, id) {
  const person = SUSPECTS.find((s) => s.id === id);
  if (!person) return 'none';
  if (game.cluesFound.length < CLUES_TO_ACCUSE) {
    game.dialogue = `Not yet — I need at least ${CLUES_TO_ACCUSE} clues before I can accuse anyone.`;
    return 'need-proof';
  }
  game.accused = id;
  if (id === CULPRIT_ID) {
    game.screen = 'win';
    game.dialogue = 'Bram confesses: he lured Miso with fish. Miso comes home!';
    return 'win';
  }
  game.hearts -= 1;
  game.wasted += 1;
  game.dialogue = `${person.name} is innocent — and now everyone is watching me.`;
  if (game.hearts <= 0) {
    game.screen = 'lose';
    return 'lose';
  }
  game.screen = 'play';
  return 'wrong';
}
