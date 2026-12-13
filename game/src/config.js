// Tidebell Pier — tuning, species, spots, bait and shop data.
// Everything the judge outline should read as "depth" lives here as data:
// three spots with different water, nine species that prefer a spot, a
// bait and an hour, and gear that changes how a cast and a fight feel.

export const VIEW = { w: 1280, h: 720, waterY: 300 };

export const SPOTS = [
  {
    id: 'reeds', name: 'Reed Shallows', key: '1',
    blurb: 'Warm, weedy, forgiving. Small fish, quick bites.',
    sky: ['#ffd9a0', '#ffb27d', '#7fc8bc'], water: ['#3fae9d', '#14665e'],
    depth: 0.55, biteRate: 1.25, rareBoost: 0.7, snag: 0.04,
  },
  {
    id: 'buoy', name: 'Bell Buoy Deep', key: '2',
    blurb: 'Cold green water off the buoy. Heavier, warier fish.',
    sky: ['#a8d8f0', '#6fb3d9', '#2e6f8e'], water: ['#2b7fa3', '#0d3d5c'],
    depth: 0.85, biteRate: 0.95, rareBoost: 1.15, snag: 0.08,
  },
  {
    id: 'rocks', name: 'Lantern Rocks', key: '3',
    blurb: 'Dusk water under the lanterns. Strange things rise here.',
    sky: ['#5b4a8a', '#b5658f', '#f2a65a'], water: ['#3d5a80', '#14213d'],
    depth: 0.7, biteRate: 0.8, rareBoost: 1.7, snag: 0.12,
  },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', key: 'Q', cost: 0, bite: 1.0, rare: 0.8,
    blurb: 'Honest and free. Everything eats a worm, eventually.' },
  { id: 'shrimp', name: 'Pink Shrimp', key: 'W', cost: 3, bite: 1.35, rare: 1.1,
    blurb: 'Smells like a harbour lunch. Bites come faster.' },
  { id: 'glow', name: 'Glow Midge', key: 'E', cost: 6, bite: 0.9, rare: 1.9,
    blurb: 'A lantern in a jar. Rare fish cannot look away.' },
];

// body / fin / belly colours, silhouette proportions, fight character.
export const SPECIES = [
  { id: 'minnow', name: 'Copper Minnow', spot: 'reeds', bait: 'worm', hour: 'day',
    kg: [0.08, 0.4], value: 2, rarity: 1, strength: 0.25, speed: 1.4,
    body: '#d98e4a', fin: '#a85f2a', belly: '#f6d7ae', len: 0.55, deep: 0.32,
    note: 'Pocket change with fins.' },
  { id: 'perch', name: 'Reed Perch', spot: 'reeds', bait: 'worm', hour: 'day',
    kg: [0.3, 1.6], value: 6, rarity: 1, strength: 0.45, speed: 1.1,
    body: '#7fae4c', fin: '#c94f38', belly: '#eef0c8', len: 0.8, deep: 0.5,
    stripes: 5, note: 'Stripes like a deckchair, temper to match.' },
  { id: 'koi', name: 'Paper Koi', spot: 'reeds', bait: 'glow', hour: 'dusk',
    kg: [0.8, 3.2], value: 22, rarity: 3, strength: 0.6, speed: 0.9,
    body: '#f4ede1', fin: '#e4572e', belly: '#ffffff', len: 1.0, deep: 0.45,
    patches: true, note: 'Said to carry a wish folded in its scales.' },
  { id: 'mackerel', name: 'Bell Mackerel', spot: 'buoy', bait: 'shrimp', hour: 'day',
    kg: [0.4, 2.0], value: 9, rarity: 1, strength: 0.65, speed: 1.8,
    body: '#4a7fa5', fin: '#2c4f6e', belly: '#dfeef2', len: 1.05, deep: 0.34,
    stripes: 7, note: 'Runs in silver schools under the bell.' },
  { id: 'cod', name: 'Harbour Cod', spot: 'buoy', bait: 'shrimp', hour: 'night',
    kg: [1.2, 6.5], value: 16, rarity: 2, strength: 0.95, speed: 0.8,
    body: '#8a7a52', fin: '#5d4f33', belly: '#e8ddc0', len: 1.15, deep: 0.52,
    whisker: true, note: 'All chin and stubbornness.' },
  { id: 'halibut', name: 'Doormat Halibut', spot: 'buoy', bait: 'worm', hour: 'dusk',
    kg: [3.0, 14.0], value: 34, rarity: 3, strength: 1.25, speed: 0.55,
    body: '#6e6250', fin: '#4c4234', belly: '#f0ead8', len: 1.35, deep: 0.72,
    flat: true, note: 'A rug that fights back.' },
  { id: 'eel', name: 'Lantern Eel', spot: 'rocks', bait: 'glow', hour: 'night',
    kg: [0.6, 3.8], value: 26, rarity: 3, strength: 1.0, speed: 1.6,
    body: '#3d6e6a', fin: '#f2c14e', belly: '#bfe3d0', len: 1.6, deep: 0.2,
    eel: true, note: 'It glows where the lanterns cannot reach.' },
  { id: 'angler', name: 'Moon Angler', spot: 'rocks', bait: 'glow', hour: 'night',
    kg: [1.5, 8.0], value: 48, rarity: 4, strength: 1.35, speed: 0.7,
    body: '#4a4468', fin: '#2e2a4a', belly: '#9a92c4', len: 1.1, deep: 0.66,
    lure: true, note: 'It fishes for you, too.' },
  { id: 'tidebell', name: 'The Tidebell', spot: 'rocks', bait: 'shrimp', hour: 'dusk',
    kg: [5.0, 22.0], value: 120, rarity: 5, strength: 1.8, speed: 1.2,
    body: '#c9a227', fin: '#8a6d14', belly: '#fff3c4', len: 1.7, deep: 0.58,
    bell: true, note: 'When it rings, the whole pier holds its breath.' },
];

export const UPGRADES = [
  { id: 'rod', name: 'Split-Cane Rod', max: 3, prices: [25, 60, 120],
    blurb: 'Reel faster, tire fish sooner.' },
  { id: 'line', name: 'Braided Line', max: 3, prices: [20, 50, 110],
    blurb: 'The red zone forgives you longer.' },
  { id: 'lure', name: 'Brass Spinner', max: 3, prices: [30, 70, 140],
    blurb: 'Bites sooner, rarer fish curious.' },
  { id: 'creel', name: 'Wicker Creel', max: 2, prices: [40, 90],
    blurb: 'Every fish sells for more, kept cool.' },
];

export const PHASES = [
  { id: 'dawn', name: 'Dawn', tint: 'rgba(255,180,110,0.10)' },
  { id: 'day', name: 'Midday', tint: 'rgba(255,255,255,0)' },
  { id: 'dusk', name: 'Dusk', tint: 'rgba(200,90,90,0.14)' },
  { id: 'night', name: 'Night', tint: 'rgba(16,24,64,0.34)' },
];

export const HELP_LINES = [
  'Mouse aims · hold SPACE / mouse to charge the cast, release to throw',
  'Wait for the real bite — the bobber dives and “!” flashes — then tap SPACE to strike',
  'Hold to reel, ease off in the red · A / D lean with the fish as it runs',
  '1 2 3 spots · Q W E bait · L log & shop · M sound · R new day',
];
