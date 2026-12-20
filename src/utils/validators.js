import { CROP_NAMES } from '../data/crops';
import { SOIL_NAMES, IRRIGATION_NAMES, GROWTH_STAGES } from '../data/soils';

export function validateFarm(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Farm name is required.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Farm name must be at least 2 characters.';
  } else if (values.name.trim().length > 60) {
    errors.name = 'Farm name must be under 60 characters.';
  }

  if (!values.location || !values.location.trim()) {
    errors.location = 'Location (city/town) is required for weather lookup.';
  } else if (values.location.trim().length < 2) {
    errors.location = 'Enter a valid city, district, or village name.';
  }

  const areaNum = Number(values.area);
  if (values.area === '' || values.area === null || values.area === undefined) {
    errors.area = 'Farm area is required.';
  } else if (Number.isNaN(areaNum) || areaNum <= 0) {
    errors.area = 'Area must be a positive number.';
  } else if (areaNum > 100000) {
    errors.area = 'Please enter a realistic plot size (≤ 100,000).';
  }

  if (!CROP_NAMES.includes(values.crop)) {
    errors.crop = 'Select a supported crop.';
  }

  if (!SOIL_NAMES.includes(values.soil)) {
    errors.soil = 'Select a soil type.';
  }

  if (!values.plantingDate) {
    errors.plantingDate = 'Planting date is required.';
  } else {
    const parsed = new Date(values.plantingDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.plantingDate = 'Enter a valid date.';
    }
  }

  if (!IRRIGATION_NAMES.includes(values.irrigationType)) {
    errors.irrigationType = 'Select an irrigation type.';
  }

  if (!GROWTH_STAGES.includes(values.growthStage)) {
    errors.growthStage = 'Select a growth stage.';
  }

  return errors;
}
