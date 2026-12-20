/**
 * Illustrative soil hydraulic configuration for the rule-based prototype.
 * waterHoldingFactor: multiplies effective available water retained in root zone.
 * drainageFactor: higher = faster drainage (lower excess-moisture accumulation).
 */
export const SOILS = {
  Clay: {
    name: 'Clay',
    color: '#8E6D5A',
    gridTint: '#7C5D4C',
    waterHoldingFactor: 1.18,
    drainageFactor: 0.55,
    texture: 'Fine-textured, dense',
    description: 'High water retention, slow drainage. Retains moisture longer during dry periods but increases excess-moisture risk during heavy rainfall.'
  },
  Loamy: {
    name: 'Loamy',
    color: '#7A5B43',
    gridTint: '#6B4F3A',
    waterHoldingFactor: 1.0,
    drainageFactor: 1.0,
    texture: 'Balanced sand, silt & clay',
    description: 'Balanced retention and aeration. Used as the neutral reference soil (factor 1.0) in the prototype formulas.'
  },
  Sandy: {
    name: 'Sandy',
    color: '#C7A977',
    gridTint: '#B99862',
    waterHoldingFactor: 0.72,
    drainageFactor: 1.38,
    texture: 'Coarse-grained, loose',
    description: 'Low water retention, fast drainage. Reduces waterlogging risk but raises water-stress indicators faster when supply drops.'
  },
  Silt: {
    name: 'Silt',
    color: '#9B8269',
    gridTint: '#8C745B',
    waterHoldingFactor: 1.06,
    drainageFactor: 0.88,
    texture: 'Smooth, medium-fine',
    description: 'Good moisture holding with moderate drainage. Holds water effectively while remaining prone to compaction under prolonged wetness.'
  }
};

export const SOIL_LIST = Object.values(SOILS);
export const SOIL_NAMES = Object.keys(SOILS);

export const IRRIGATION_TYPES = {
  Drip: {
    name: 'Drip',
    efficiency: 0.9,
    description: 'High delivery efficiency directly to the root zone.'
  },
  Sprinkler: {
    name: 'Sprinkler',
    efficiency: 0.75,
    description: 'Moderate-to-high overhead application with some evaporation loss.'
  },
  Flood: {
    name: 'Flood',
    efficiency: 0.58,
    description: 'Lower delivery efficiency with higher surface pooling potential.'
  },
  Rainfed: {
    name: 'Rainfed',
    efficiency: 0.0,
    description: 'Relies primarily on natural rainfall without active irrigation.'
  }
};

export const IRRIGATION_NAMES = Object.keys(IRRIGATION_TYPES);

export const GROWTH_STAGES = [
  'Seedling',
  'Vegetative',
  'Flowering',
  'Fruiting',
  'Harvest'
];

/**
 * Multipliers applied to crop water need & heat sensitivity across growth stages
 * (illustrative prototype assumptions).
 */
export const STAGE_MODIFIERS = {
  Seedling: { waterNeedMult: 0.75, heatSensMult: 1.05, label: 'Establishment phase' },
  Vegetative: { waterNeedMult: 1.0, heatSensMult: 1.0, label: 'Active canopy growth' },
  Flowering: { waterNeedMult: 1.2, heatSensMult: 1.2, label: 'Reproductive sensitivity peak' },
  Fruiting: { waterNeedMult: 1.12, heatSensMult: 1.1, label: 'Grain / fruit filling' },
  Harvest: { waterNeedMult: 0.65, heatSensMult: 0.85, label: 'Maturation & drying' }
};
