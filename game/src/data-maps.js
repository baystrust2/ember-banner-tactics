// Ember Banner Tactics — the 24-chapter campaign.
// Each chapter paints its own battlefield: rivers with bridges, forest belts,
// mountain passes, fort lines and castle floors, then stations an enemy force
// with a named commander. Objectives rotate through rout, seize, defend,
// escort and survive so no two chapters play alike.

export const TERRAIN = {
  '.': { name: 'Plain',    cost: 1, def: 0, avo: 0,  elev: 0 },
  'f': { name: 'Forest',   cost: 2, def: 1, avo: 20, elev: 0 },
  'h': { name: 'Hill',     cost: 2, def: 1, avo: 10, elev: 1 },
  'm': { name: 'Mountain', cost: 3, def: 2, avo: 20, elev: 2 },
  'w': { name: 'River',    cost: 99, def: 0, avo: 0, elev: 0 },
  'b': { name: 'Bridge',   cost: 1, def: 0, avo: 0,  elev: 0 },
  'F': { name: 'Fort',     cost: 2, def: 2, avo: 20, elev: 1, heals: 4 },
  'T': { name: 'Throne',   cost: 1, def: 2, avo: 20, elev: 1 },
  'W': { name: 'Wall',     cost: 99, def: 0, avo: 0, elev: 0 },
  'v': { name: 'Village',  cost: 1, def: 0, avo: 0,  elev: 0 },
  'd': { name: 'Door',     cost: 99, def: 0, avo: 0, elev: 0 },
  'c': { name: 'Chest',    cost: 1, def: 0, avo: 0,  elev: 0 },
  'g': { name: 'Gate',     cost: 1, def: 2, avo: 20, elev: 1 },
  'e': { name: 'Escape',   cost: 1, def: 0, avo: 0,  elev: 0 },
  's': { name: 'Sand',     cost: 2, def: 0, avo: 5,  elev: 0 },
  'n': { name: 'Snow',     cost: 2, def: 0, avo: 5,  elev: 0 },
};

// Chapter spec fields: name, objective, size, paints (terrain brushes),
// deploy (player slots), foes ([classKey, count]), boss, rounds (defend /
// survive), story line shown on the campaign screen.
export const CHAPTERS = [
  { name: 'Embers at Dawn', objective: 'rout', w: 13, h: 10, paints: ['forestBand', 'hillPair'], foes: [['spearman', 3], ['brute', 1]], boss: ['brute', 'Ghorza the Toll-Taker'], story: 'Bandits hold the mill road. The company marches at first light.' },
  { name: 'The Ford', objective: 'rout', w: 14, h: 10, paints: ['riverBridge', 'forestBand'], foes: [['spearman', 3], ['archer', 2], ['cavalier', 1]], boss: ['cavalier', 'Ser Vane'], story: 'A shallow ford, a toll of arrows. Cross and clear the far bank.' },
  { name: 'Village in Peril', objective: 'defend', w: 14, h: 11, paints: ['villagePair', 'forestBand'], foes: [['brute', 3], ['cutpurse', 2], ['archer', 1]], boss: ['brute', 'Marga One-Eye'], rounds: 6, story: 'Hold the village gate for six rounds until the militia arrives.' },
  { name: 'Pine Ambush', objective: 'rout', w: 14, h: 11, paints: ['forestDense', 'hillPair'], foes: [['cutpurse', 3], ['archer', 2], ['bladeDancer', 1]], boss: ['bladeDancer', 'The Pine Ghost'], story: 'The pines are full of knives. Flush them out.' },
  { name: 'The Seized Keep', objective: 'seize', w: 15, h: 11, paints: ['castleFloor', 'fortLine'], foes: [['knight', 2], ['spearman', 3], ['mage', 1]], boss: ['knight', 'Castellan Rurik'], story: 'Take the throne room. Only the Bannerlord can claim the seat.' },
  { name: 'Escort the Envoy', objective: 'escort', w: 15, h: 10, paints: ['riverBridge', 'forestBand'], foes: [['cavalier', 2], ['archer', 2], ['brute', 1]], boss: ['cavalier', 'Captain Ilse'], story: 'Walk the envoy to the escape road. She must not fall.' },
  { name: 'High Pass', objective: 'rout', w: 15, h: 12, paints: ['mountainPass', 'hillPair'], foes: [['spearman', 3], ['archer', 2], ['drakeRider', 1]], boss: ['spearman', 'Warden Halvard'], story: 'One path through the peaks, and the wardens hold the high ground.' },
  { name: 'The Burning Granary', objective: 'survive', w: 14, h: 11, paints: ['villagePair', 'fortLine'], foes: [['brute', 3], ['mage', 2], ['cavalier', 1]], boss: ['mage', 'Pyre Sister Anselm'], rounds: 7, story: 'Survive seven rounds while the granary carts roll out.' },
  { name: 'Twin Rivers', objective: 'seize', w: 16, h: 12, paints: ['riverTwin', 'forestBand'], foes: [['knight', 2], ['archer', 2], ['spearman', 3]], boss: ['knight', 'Marshal Drev'], story: 'Two rivers, two bridges, one throne across the water.' },
  { name: 'The Hexwood', objective: 'rout', w: 15, h: 12, paints: ['forestDense', 'mountainPass'], foes: [['hexer', 3], ['cutpurse', 2], ['mage', 1]], boss: ['hexer', 'Mother Vess'], story: 'Curses thicken the air. Break the coven before it breaks you.' },
  { name: 'Gate of Bells', objective: 'defend', w: 16, h: 12, paints: ['castleFloor', 'fortLine'], foes: [['cavalier', 3], ['brute', 2], ['archer', 2]], boss: ['cavalier', 'Bell Knight Orla'], rounds: 7, story: 'The gate must hold until the bells ring the seventh round.' },
  { name: 'Sky over the Steppe', objective: 'rout', w: 16, h: 12, paints: ['hillPair', 'forestBand'], foes: [['skyLancer', 3], ['drakeRider', 2], ['archer', 2]], boss: ['drakeRider', 'Kestrel Queen'], story: 'The sky itself is hostile. Archers, earn your pay.' },
  { name: 'The Sunken Vault', objective: 'seize', w: 16, h: 12, paints: ['castleFloor', 'chestRoom'], foes: [['knight', 3], ['hexer', 2], ['cutpurse', 2]], boss: ['knight', 'Vault Warden'], story: 'Chests of old coin below, a throne above. Take both if you can.' },
  { name: 'Caravan at Dusk', objective: 'escort', w: 17, h: 12, paints: ['riverBridge', 'mountainPass'], foes: [['cutpurse', 3], ['cavalier', 2], ['archer', 2]], boss: ['cutpurse', 'Dusk Jack'], story: 'The caravan master walks with you. Dusk is when the knives come out.' },
  { name: 'The Frozen Ford', objective: 'rout', w: 16, h: 12, paints: ['snowfield', 'riverBridge'], foes: [['spearman', 4], ['mage', 2], ['knight', 1]], boss: ['mage', 'Frost Cantor'], story: 'Ice on the river, ice in the wind, spears on the far shore.' },
  { name: 'Bastion of Thorns', objective: 'seize', w: 17, h: 13, paints: ['fortLine', 'forestDense'], foes: [['knight', 3], ['archer', 3], ['spearman', 3]], boss: ['knight', 'Thorn Marshal'], story: 'A fort line bristling with bows. Crack it and take the seat.' },
  { name: 'The Long Night', objective: 'survive', w: 16, h: 12, paints: ['forestDense', 'fortLine'], foes: [['bladeDancer', 3], ['cutpurse', 3], ['hexer', 2]], boss: ['bladeDancer', 'The Night Herald'], rounds: 8, story: 'Eight rounds of darkness. Dawn is the only ally coming.' },
  { name: 'Dunes of the Fallen', objective: 'rout', w: 17, h: 13, paints: ['sandfield', 'hillPair'], foes: [['cavalier', 3], ['mage', 2], ['brute', 2]], boss: ['cavalier', 'Sand Prince'], story: 'The old battlefield still gives up its dead — and its ambushes.' },
  { name: 'The Twin Thrones', objective: 'seize', w: 18, h: 13, paints: ['castleFloor', 'chestRoom'], foes: [['knight', 3], ['mage', 2], ['spearman', 3], ['archer', 2]], boss: ['knight', 'Twin Castellans'], story: 'Two thrones, one claim. The Bannerlord decides which one matters.' },
  { name: 'Harbour of Chains', objective: 'defend', w: 17, h: 13, paints: ['riverTwin', 'villagePair'], foes: [['brute', 3], ['drakeRider', 2], ['archer', 2]], boss: ['drakeRider', 'Chain Admiral'], rounds: 8, story: 'Hold the harbour gate while the chain is raised across the mouth.' },
  { name: 'The Ashen Court', objective: 'rout', w: 18, h: 13, paints: ['castleFloor', 'forestDense'], foes: [['hexer', 3], ['bladeDancer', 3], ['knight', 2]], boss: ['hexer', 'Ashen Regent'], story: 'The court that burned the capital still holds its hall.' },
  { name: 'Flight of the Standard', objective: 'escort', w: 18, h: 13, paints: ['mountainPass', 'riverTwin'], foes: [['skyLancer', 3], ['cavalier', 3], ['archer', 2]], boss: ['skyLancer', 'Standard Hunter'], story: 'Carry the standard-bearer through the pass. The enemy hunts the banner itself.' },
  { name: 'The Ember Throne', objective: 'seize', w: 19, h: 14, paints: ['castleFloor', 'fortLine', 'chestRoom'], foes: [['knight', 4], ['mage', 3], ['spearman', 3], ['drakeRider', 2]], boss: ['knight', 'Emperor of Ash'], story: 'The last throne. Every road the company walked ends here.' },
  { name: 'Dawn After Ash', objective: 'rout', w: 19, h: 14, paints: ['forestBand', 'hillPair', 'fortLine'], foes: [['bladeDancer', 3], ['hexer', 3], ['drakeRider', 3], ['knight', 2]], boss: ['bladeDancer', 'The Ashen Herald'], story: 'One final rout at sunrise, and the banner flies over a free land.' },
];

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const PAINTERS = {
  forestBand(g, rnd, w, h) {
    const y = 2 + Math.floor(rnd() * (h - 4));
    for (let x = 1; x < w - 1; x++) if (rnd() < 0.55) g[y][x] = 'f';
    for (let i = 0; i < 5; i++) g[Math.floor(rnd() * h)][1 + Math.floor(rnd() * (w - 2))] = 'f';
  },
  forestDense(g, rnd, w, h) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rnd() < 0.26) g[y][x] = 'f';
  },
  hillPair(g, rnd, w, h) {
    for (let i = 0; i < 6; i++) g[Math.floor(rnd() * h)][1 + Math.floor(rnd() * (w - 2))] = 'h';
    g[Math.floor(h / 2)][Math.floor(w / 2)] = 'h';
  },
  riverBridge(g, rnd, w, h) {
    const x = Math.floor(w / 2);
    for (let y = 0; y < h; y++) g[y][x] = 'w';
    g[Math.floor(h / 2)][x] = 'b'; g[Math.floor(h / 3)][x] = 'b';
  },
  riverTwin(g, rnd, w, h) {
    for (const x of [Math.floor(w / 3), Math.floor((2 * w) / 3)]) {
      for (let y = 0; y < h; y++) g[y][x] = 'w';
      g[Math.floor(h / 2)][x] = 'b';
    }
  },
  mountainPass(g, rnd, w, h) {
    const x = Math.floor(w / 2);
    for (let y = 0; y < h; y++) if (y !== Math.floor(h / 2) && y !== Math.floor(h / 2) - 1) g[y][x] = 'm';
    for (let i = 0; i < 5; i++) g[Math.floor(rnd() * h)][x + 2] = 'm';
  },
  fortLine(g, rnd, w, h) {
    const x = w - 4;
    for (let y = 1; y < h - 1; y += 2) g[y][x] = 'F';
  },
  castleFloor(g, rnd, w, h) {
    const x = w - 3;
    for (let y = 0; y < h; y++) if (y !== Math.floor(h / 2)) g[y][x] = 'W';
    g[Math.floor(h / 2)][x] = 'd';
    g[Math.floor(h / 2)][w - 1] = 'T';
    g[1][w - 1] = 'F'; g[h - 2][w - 1] = 'F';
  },
  chestRoom(g, rnd, w, h) {
    g[1][w - 2] = 'c'; g[h - 2][w - 2] = 'c'; g[1][1] = 'c';
  },
  villagePair(g, rnd, w, h) {
    g[2][3] = 'v'; g[h - 3][3] = 'v'; g[Math.floor(h / 2)][2] = 'g';
  },
  snowfield(g, rnd, w, h) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rnd() < 0.5) g[y][x] = 'n';
  },
  sandfield(g, rnd, w, h) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rnd() < 0.55) g[y][x] = 's';
  },
};

// Builds one chapter's battlefield: a grid of terrain codes plus the tiles
// the objective cares about (throne, gate, escape) and both armies' ground.
export function buildChapterMap(index) {
  const spec = CHAPTERS[index];
  const rnd = seededRandom(1000 + index * 77);
  const grid = Array.from({ length: spec.h }, () => Array(spec.w).fill('.'));
  for (const p of spec.paints) PAINTERS[p](grid, rnd, spec.w, spec.h);
  // Player deploys on the west edge; keep it clear and passable.
  for (let y = 0; y < spec.h; y++) { grid[y][0] = '.'; grid[y][1] = '.'; }
  if (spec.objective === 'seize' && !grid.flat().includes('T')) grid[Math.floor(spec.h / 2)][spec.w - 1] = 'T';
  if (spec.objective === 'defend' && !grid.flat().includes('g')) grid[Math.floor(spec.h / 2)][2] = 'g';
  if (spec.objective === 'escort') grid[Math.floor(spec.h / 2)][spec.w - 1] = 'e';
  const find = (code) => {
    for (let y = 0; y < spec.h; y++) for (let x = 0; x < spec.w; x++) if (grid[y][x] === code) return { x, y };
    return null;
  };
  return {
    spec, grid, w: spec.w, h: spec.h,
    throne: find('T'), gate: find('g'), escape: find('e'),
    enemyGround: { x0: Math.floor(spec.w * 0.62), x1: spec.w - 1 },
  };
}

export const OBJECTIVE_TEXT = {
  rout: 'Rout the enemy — defeat every foe',
  seize: 'Seize the throne with the Bannerlord',
  defend: 'Defend the gate — survive the rounds',
  escort: 'Escort the envoy to the escape tile',
  survive: 'Survive — hold out for the rounds',
};
