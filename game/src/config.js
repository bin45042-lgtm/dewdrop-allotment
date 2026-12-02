// Dewdrop Allotment: crops, seasons, the garden layout and the palette, all in one place.

export const VIEW = { width: 1280, height: 720 };

/** The allotment: 6 columns x 4 rows of beds, with the well and the shipping crate beside them. */
export const GRID = { cols: 6, rows: 4, x: 136, y: 100, cell: 112, gap: 8 };
export const PANEL_X = 990;
export const WELL = { col: -1, row: 1 };
export const CRATE = { col: 6, row: 3 };

export const DAY_START = 6 * 60;   // 6:00, in minutes
export const DAY_END = 22 * 60;    // 22:00: the gardener heads to bed
export const ACTION_MINUTES = { till: 20, plant: 10, water: 5, harvest: 10, refill: 15, clear: 15 };
export const CAN_CAPACITY = 14;
export const DAYS_PER_SEASON = 10;

export const SEASONS = [
  { name: 'Spring', color: '#8fd16a', sky: '#dff3d2', weather: { sun: 0.5, rain: 0.4, heat: 0.1 } },
  { name: 'Summer', color: '#ffb547', sky: '#fff1cf', weather: { sun: 0.55, rain: 0.15, heat: 0.3 } },
  { name: 'Autumn', color: '#e0703a', sky: '#f6e2cf', weather: { sun: 0.45, rain: 0.45, heat: 0.1 } },
];

/**
 * The crops. days: growth days to ripe; regrow: days to fruit again after a harvest (0: harvested once);
 * thirst: moisture it needs to grow a day (1 damp, 2 wet); seasons it grows in.
 */
export const CROPS = {
  radish: { name: 'Pip Radish', seasons: [0, 2], days: 3, regrow: 0, cost: 10, price: 28, thirst: 1, color: '#ff5d7a', leaf: '#5fbf4a' },
  pea: { name: 'Cloud Pea', seasons: [0], days: 5, regrow: 2, cost: 25, price: 20, thirst: 1, color: '#a8e86a', leaf: '#4fae3f' },
  corn: { name: 'Sunflare Corn', seasons: [1], days: 7, regrow: 0, cost: 40, price: 125, thirst: 1, color: '#ffd23f', leaf: '#6cbf3b' },
  pepper: { name: 'Ember Pepper', seasons: [1], days: 5, regrow: 3, cost: 35, price: 46, thirst: 1, color: '#ff4a2e', leaf: '#3f9e3a' },
  melon: { name: 'Moon Melon', seasons: [1], days: 9, regrow: 0, cost: 70, price: 280, thirst: 2, color: '#c9f0ff', leaf: '#47a85a' },
  pumpkin: { name: 'Velvet Pumpkin', seasons: [2], days: 9, regrow: 0, cost: 60, price: 250, thirst: 1, color: '#ff8a2a', leaf: '#4f9a3c' },
  kale: { name: 'Frost Kale', seasons: [2], days: 4, regrow: 2, cost: 20, price: 32, thirst: 0, color: '#7fd6c2', leaf: '#3c8f7a' },
};
export const CROP_ORDER = ['radish', 'pea', 'corn', 'pepper', 'melon', 'pumpkin', 'kale'];

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1' },
  { id: 'can', name: 'Watering can', key: '2' },
  { id: 'seeds', name: 'Seed pouch', key: '3' },
  { id: 'basket', name: 'Basket', key: '4' },
];

export const START_COINS = 120;
export const START_SEEDS = { radish: 8, pea: 3 };
export const FAIR_RIBBONS = [
  { score: 12000, name: 'Gold Ribbon', color: '#ffcf3a' },
  { score: 7000, name: 'Silver Ribbon', color: '#d9e3ea' },
  { score: 3500, name: 'Bronze Ribbon', color: '#e09a5a' },
  { score: 0, name: 'Participation Rosette', color: '#9fd3ff' },
];

export const COLORS = {
  grass0: '#7cc46a',
  grass1: '#6ab55b',
  path: '#e8d3a3',
  pathEdge: '#cdb07a',
  soilDry: '#b98a5a',
  soilDamp: '#8a5d38',
  soilWet: '#5e3c22',
  untilled: '#8fbf63',
  bedEdge: '#6b4a2b',
  ink: '#2d2418',
  panel: '#fff8e7',
  panelEdge: '#5a4128',
  cream: '#fffdf4',
  water: '#3fa9f5',
  coin: '#f2b632',
  highlight: '#fff36b',
  danger: '#d94a3a',
  muted: '#8a7a62',
};

export const STORAGE_KEY = 'dewdrop-allotment.best';
