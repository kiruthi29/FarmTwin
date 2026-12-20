export const PROTOTYPE_DISCLAIMER =
  'Illustrative scores from a rule-based prototype, not scientifically validated predictions.';

export const DEFAULT_SCENARIO_INPUTS = {
  temperature: 29, // °C
  rainfall: 28, // mm/week
  soilMoisture: 52, // %
  irrigation: 18, // mm/week
  humidity: 62 // %
};

export const SCENARIO_BOUNDS = {
  temperature: { min: 5, max: 48, step: 0.5, unit: '°C', label: 'Temperature' },
  rainfall: { min: 0, max: 140, step: 1, unit: 'mm', label: 'Rainfall (weekly)' },
  soilMoisture: { min: 5, max: 100, step: 1, unit: '%', label: 'Soil Moisture' },
  irrigation: { min: 0, max: 100, step: 1, unit: 'mm', label: 'Irrigation (weekly)' },
  humidity: { min: 10, max: 100, step: 1, unit: '%', label: 'Relative Humidity' }
};

export const SAMPLE_FARM = {
  name: 'Green Valley Demo Plot',
  location: 'Coimbatore, India',
  area: '4.5',
  areaUnit: 'acres',
  crop: 'Rice',
  soil: 'Loamy',
  plantingDate: new Date(Date.now() - 48 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  irrigationType: 'Drip',
  growthStage: 'Vegetative'
};
