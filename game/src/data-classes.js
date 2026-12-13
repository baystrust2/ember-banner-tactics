// Ember Banner Tactics — unit classes, weapons, skills and promotions.
// Twelve base classes, each promoting into one of two advanced classes.
// Forty distinct skills are defined here; every class carries two or three.

export const WEAPON_TRIANGLE = { sword: 'axe', axe: 'lance', lance: 'sword' };

export const WEAPONS = {
  ironSword:  { name: 'Iron Sword',  kind: 'sword', might: 5,  hit: 90, crit: 0,  range: [1, 1], magic: false },
  steelSword: { name: 'Steel Sword', kind: 'sword', might: 8,  hit: 80, crit: 0,  range: [1, 1], magic: false },
  emberBlade: { name: 'Ember Blade', kind: 'sword', might: 9,  hit: 85, crit: 10, range: [1, 1], magic: true },
  ironLance:  { name: 'Iron Lance',  kind: 'lance', might: 7,  hit: 80, crit: 0,  range: [1, 1], magic: false },
  javelin:    { name: 'Javelin',     kind: 'lance', might: 6,  hit: 70, crit: 0,  range: [1, 2], magic: false },
  ironAxe:    { name: 'Iron Axe',    kind: 'axe',   might: 8,  hit: 70, crit: 0,  range: [1, 1], magic: false },
  handAxe:    { name: 'Hand Axe',    kind: 'axe',   might: 7,  hit: 65, crit: 0,  range: [1, 2], magic: false },
  ironBow:    { name: 'Iron Bow',    kind: 'bow',   might: 6,  hit: 85, crit: 0,  range: [2, 2], magic: false },
  longbow:    { name: 'Longbow',     kind: 'bow',   might: 7,  hit: 75, crit: 5,  range: [2, 3], magic: false },
  fireTome:   { name: 'Fire Tome',   kind: 'tome',  might: 5,  hit: 90, crit: 0,  range: [1, 2], magic: true },
  stormTome:  { name: 'Storm Tome',  kind: 'tome',  might: 8,  hit: 80, crit: 5,  range: [1, 2], magic: true },
  hexTome:    { name: 'Hex Tome',    kind: 'tome',  might: 7,  hit: 75, crit: 15, range: [1, 2], magic: true },
  healStaff:  { name: 'Heal Staff',  kind: 'staff', might: 0,  hit: 100, crit: 0, range: [1, 1], magic: true, heals: 12 },
  mendStaff:  { name: 'Mend Staff',  kind: 'staff', might: 0,  hit: 100, crit: 0, range: [1, 2], magic: true, heals: 22 },
  dagger:     { name: 'Dagger',      kind: 'dagger', might: 4, hit: 95, crit: 10, range: [1, 1], magic: false },
};

export const ITEMS = {
  vulnerary: { name: 'Vulnerary', heals: 10, uses: 3 },
  elixir:    { name: 'Elixir',    heals: 99, uses: 1 },
  tonic:     { name: 'War Tonic', heals: 6,  uses: 2, buff: { str: 2, turns: 3 } },
};

// Skill triggers: passive (stat shaping), strike (when this unit attacks),
// guard (when this unit is attacked), kill (after this unit defeats a foe),
// aura (helps allies within two tiles), turn (at the start of a round).
export const SKILLS = {
  bannerHeart:  { name: 'Banner Heart',  trigger: 'aura',    text: 'Allies within 2 tiles gain +10 hit and +1 damage.' },
  oathbound:    { name: 'Oathbound',     trigger: 'passive', text: '+2 damage while an ally is adjacent.' },
  ironWall:     { name: 'Iron Wall',     trigger: 'guard',   text: 'Takes 3 less damage from physical attacks.' },
  shieldwall:   { name: 'Shieldwall',    trigger: 'passive', text: '+3 defence while on fort or mountain.' },
  charge:       { name: 'Charge',        trigger: 'strike',  text: '+1 damage for every 3 tiles moved this turn.' },
  lancebreaker: { name: 'Lancebreaker',  trigger: 'passive', text: '+20 hit and +20 avoid against lances.' },
  swordDance:   { name: 'Sword Dance',   trigger: 'strike',  text: '+15 crit when this unit starts the fight.' },
  vantage:      { name: 'Vantage',       trigger: 'guard',   text: 'Strikes first when attacked below half HP.' },
  deadeye:      { name: 'Deadeye',       trigger: 'passive', text: '+15 hit at range 3 or more.' },
  sureShot:     { name: 'Sure Shot',     trigger: 'strike',  text: 'Ignores terrain avoid bonuses.' },
  emberMind:    { name: 'Ember Mind',    trigger: 'strike',  text: 'Magic deals +2 damage to armoured foes.' },
  tomefaire:    { name: 'Tomefaire',     trigger: 'passive', text: '+3 magic damage with tomes.' },
  gentleHands:  { name: 'Gentle Hands',  trigger: 'strike',  text: 'Staves heal 5 more HP.' },
  miracle:      { name: 'Miracle',       trigger: 'guard',   text: 'Survives a lethal blow at 1 HP, once per map.' },
  skyDive:      { name: 'Sky Dive',      trigger: 'strike',  text: '+4 damage when attacking from higher elevation.' },
  galeWings:    { name: 'Gale Wings',    trigger: 'kill',    text: 'May move again after defeating a foe.' },
  stormLance:   { name: 'Storm Lance',   trigger: 'strike',  text: 'First strike each round deals +3 damage.' },
  windRider:    { name: 'Wind Rider',    trigger: 'passive', text: '+2 avoid for every tile moved, up to +12.' },
  locktouch:    { name: 'Locktouch',     trigger: 'passive', text: 'Opens doors and chests without a key.' },
  pickpocket:   { name: 'Pickpocket',    trigger: 'strike',  text: 'Steals a vulnerary on a killing blow.' },
  bruteForce:   { name: 'Brute Force',   trigger: 'strike',  text: '+3 damage, -10 hit.' },
  wrath:        { name: 'Wrath',         trigger: 'guard',   text: '+25 crit while below half HP.' },
  hexMark:      { name: 'Hex Mark',      trigger: 'strike',  text: 'Foes hit lose 2 defence until next round.' },
  soulDrain:    { name: 'Soul Drain',    trigger: 'strike',  text: 'Recovers HP equal to a quarter of damage dealt.' },
  spearWall:    { name: 'Spear Wall',    trigger: 'guard',   text: 'Attackers at range 1 take 2 damage back.' },
  holdLine:     { name: 'Hold the Line', trigger: 'aura',    text: 'Adjacent allies gain +2 defence.' },
  secondWind:   { name: 'Second Wind',   trigger: 'kill',    text: 'Recovers 4 HP after defeating a foe.' },
  finesse:      { name: 'Finesse',       trigger: 'passive', text: 'Uses speed instead of strength for dagger damage.' },
  highGround:   { name: 'High Ground',   trigger: 'passive', text: '+2 damage and +10 hit from elevation 2.' },
  forestStride: { name: 'Forest Stride', trigger: 'passive', text: 'Forests cost 1 movement instead of 2.' },
  mountainGoat: { name: 'Mountain Goat', trigger: 'passive', text: 'Mountains cost 2 movement instead of 3.' },
  rallySpeed:   { name: 'Rally Speed',   trigger: 'turn',    text: 'Allies within 2 tiles gain +2 speed this round.' },
  rallyGuard:   { name: 'Rally Guard',   trigger: 'turn',    text: 'Allies within 2 tiles gain +2 defence this round.' },
  lifetaker:    { name: 'Lifetaker',     trigger: 'kill',    text: 'Recovers 8 HP after defeating a foe.' },
  desperation:  { name: 'Desperation',   trigger: 'strike',  text: 'Follow-up attack lands before the counter below half HP.' },
  armouredBlow: { name: 'Armoured Blow', trigger: 'strike',  text: '+4 defence during combats this unit starts.' },
  dartingBlow:  { name: 'Darting Blow',  trigger: 'strike',  text: '+5 speed during combats this unit starts.' },
  counter:      { name: 'Counter',       trigger: 'guard',   text: 'Returns half the damage taken at range 1.' },
  pavise:       { name: 'Pavise',        trigger: 'guard',   text: 'Halves bow and tome damage taken.' },
  astraFall:    { name: 'Astra Fall',    trigger: 'strike',  text: 'May strike five times at half damage (skill chance).' },
};

const C = (name, move, hp, str, mag, skl, spd, def, res, weapon, skills, promotes, glyph, blurb) =>
  ({ name, move, base: { hp, str, mag, skl, spd, def, res }, weapon, skills, promotes, glyph, blurb });

export const CLASSES = {
  bannerlord: C('Bannerlord', 6, 27, 8, 2, 8, 7, 8, 4, 'steelSword', ['bannerHeart', 'oathbound'], ['warlord', 'marshal'], 'banner', 'The company captain. If the Bannerlord falls, the map is lost.'),
  knight:     C('Knight', 4, 26, 8, 0, 5, 3, 10, 2, 'ironLance', ['ironWall', 'shieldwall'], ['general', 'greatKnight'], 'shield', 'A walking wall of plate. Slow, but almost nothing gets through.'),
  cavalier:   C('Cavalier', 7, 23, 7, 0, 6, 6, 6, 2, 'ironLance', ['charge', 'lancebreaker'], ['paladin', 'darkKnight'], 'horse', 'Fast rider who hits harder the further the charge runs.'),
  bladeDancer: C('Blade Dancer', 6, 20, 6, 1, 9, 10, 4, 3, 'ironSword', ['swordDance', 'vantage'], ['swordmaster', 'assassin'], 'twin', 'Blades in both hands, always a step ahead of the counter.'),
  archer:     C('Archer', 5, 19, 6, 0, 9, 6, 4, 2, 'ironBow', ['deadeye', 'sureShot'], ['sniper', 'bowKnight'], 'bow', 'Kills from two tiles away, where no sword can answer.'),
  mage:       C('Mage', 5, 18, 1, 8, 7, 6, 3, 6, 'fireTome', ['emberMind', 'tomefaire'], ['sage', 'warlock'], 'flame', 'Tomes ignore armour; mages melt knights and fear archers.'),
  cleric:     C('Cleric', 5, 18, 1, 7, 6, 6, 3, 8, 'healStaff', ['gentleHands', 'miracle'], ['bishop', 'warCleric'], 'cross', 'Keeps the company standing. Cannot attack with a staff.'),
  drakeRider: C('Drake Rider', 7, 23, 8, 0, 6, 5, 7, 1, 'ironAxe', ['skyDive', 'galeWings'], ['drakeLord', 'wyvernKnight'], 'drake', 'Flies over rivers and walls. Bows deal triple damage to fliers.'),
  skyLancer:  C('Sky Lancer', 7, 20, 6, 2, 7, 9, 5, 5, 'javelin', ['stormLance', 'windRider'], ['falconKnight', 'seraph'], 'wing', 'A lance from the clouds, gone before the reply lands.'),
  cutpurse:   C('Cutpurse', 6, 19, 5, 0, 8, 10, 4, 3, 'dagger', ['locktouch', 'pickpocket', 'finesse'], ['rogue', 'shadow'], 'hood', 'Opens any lock, slips through forests, strikes twice.'),
  brute:      C('Brute', 5, 27, 10, 0, 5, 4, 6, 1, 'ironAxe', ['bruteForce', 'wrath'], ['berserker', 'warrior'], 'axe', 'Enormous damage, indifferent aim, terrifying when wounded.'),
  hexer:      C('Hexer', 5, 19, 1, 8, 6, 5, 4, 7, 'hexTome', ['hexMark', 'soulDrain'], ['sorcerer', 'darkSage'], 'moon', 'Curses that strip armour and drink the strength they take.'),
  spearman:   C('Spearman', 5, 22, 7, 0, 7, 6, 7, 3, 'ironLance', ['spearWall', 'holdLine'], ['halberdier', 'sentinel'], 'spear', 'The line that does not break. Punishes anyone who closes in.'),
};

export const PROMOTIONS = {
  warlord:      { name: 'Warlord',      bonus: { hp: 4, str: 2, skl: 2, spd: 1, def: 2 }, skill: 'secondWind' },
  marshal:      { name: 'Marshal',      bonus: { hp: 3, str: 1, def: 2, res: 2 }, skill: 'rallyGuard' },
  general:      { name: 'General',      bonus: { hp: 5, str: 2, def: 3 }, skill: 'pavise' },
  greatKnight:  { name: 'Great Knight', bonus: { hp: 4, str: 2, spd: 1, def: 2 }, move: 6, skill: 'armouredBlow' },
  paladin:      { name: 'Paladin',      bonus: { hp: 3, str: 2, skl: 2, spd: 2, res: 2 }, skill: 'rallySpeed' },
  darkKnight:   { name: 'Dark Knight',  bonus: { hp: 3, str: 1, mag: 3, def: 1, res: 2 }, skill: 'soulDrain' },
  swordmaster:  { name: 'Swordmaster',  bonus: { hp: 3, str: 2, skl: 3, spd: 3 }, skill: 'astraFall' },
  assassin:     { name: 'Assassin',     bonus: { hp: 2, str: 1, skl: 3, spd: 3 }, skill: 'desperation' },
  sniper:       { name: 'Sniper',       bonus: { hp: 3, str: 2, skl: 3, spd: 1 }, skill: 'highGround' },
  bowKnight:    { name: 'Bow Knight',   bonus: { hp: 3, str: 2, spd: 2, def: 1 }, move: 7, skill: 'dartingBlow' },
  sage:         { name: 'Sage',         bonus: { hp: 3, mag: 3, skl: 2, spd: 1, res: 2 }, skill: 'highGround' },
  warlock:      { name: 'Warlock',      bonus: { hp: 3, mag: 2, def: 2, res: 1 }, skill: 'counter' },
  bishop:       { name: 'Bishop',       bonus: { hp: 3, mag: 3, res: 3 }, skill: 'rallyGuard' },
  warCleric:    { name: 'War Cleric',   bonus: { hp: 4, str: 2, mag: 2, def: 2 }, skill: 'armouredBlow' },
  drakeLord:    { name: 'Drake Lord',   bonus: { hp: 4, str: 3, def: 2 }, skill: 'lifetaker' },
  wyvernKnight: { name: 'Wyvern Knight', bonus: { hp: 3, str: 2, spd: 2, def: 1 }, skill: 'desperation' },
  falconKnight: { name: 'Falcon Knight', bonus: { hp: 3, str: 2, skl: 2, spd: 2 }, skill: 'galeWings' },
  seraph:       { name: 'Seraph',       bonus: { hp: 3, mag: 3, spd: 2, res: 2 }, skill: 'miracle' },
  rogue:        { name: 'Rogue',        bonus: { hp: 3, str: 1, skl: 2, spd: 2 }, skill: 'forestStride' },
  shadow:       { name: 'Shadow',       bonus: { hp: 2, skl: 3, spd: 3 }, skill: 'vantage' },
  berserker:    { name: 'Berserker',    bonus: { hp: 5, str: 3, spd: 1 }, skill: 'wrath' },
  warrior:      { name: 'Warrior',      bonus: { hp: 4, str: 2, def: 2 }, skill: 'counter' },
  sorcerer:     { name: 'Sorcerer',     bonus: { hp: 3, mag: 3, def: 1, res: 2 }, skill: 'lifetaker' },
  darkSage:     { name: 'Dark Sage',    bonus: { hp: 3, mag: 2, spd: 2, res: 2 }, skill: 'mountainGoat' },
  halberdier:   { name: 'Halberdier',   bonus: { hp: 4, str: 3, def: 2 }, skill: 'spearWall' },
  sentinel:     { name: 'Sentinel',     bonus: { hp: 4, def: 3, res: 2 }, skill: 'holdLine' },
};

export const FLIERS = new Set(['drakeRider', 'skyLancer']);
export const ARMOURED = new Set(['knight']);
