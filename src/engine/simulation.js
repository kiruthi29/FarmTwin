/**
 * FarmTwin Rule-Based Simulation Engine
 * -------------------------------------
 * Transparent, editable, deterministic JavaScript prototype engine.
 * All outputs are ILLUSTRATIVE SCORES (0–100) for side-by-side what-if comparisons.
 * They are NOT scientifically validated crop predictions or yield forecasts.
 */

import { CROPS } from '../data/crops';
import { SOILS, IRRIGATION_TYPES, STAGE_MODIFIERS } from '../data/soils';
import { clamp } from '../utils/formatters';

/**
 * Editable scoring constants.
 * Adjust weights or thresholds here to explore how assumptions shift the indicators.
 */
export const SIMULATION_CONFIG = {
  // Risk band cutoffs (0–100)
  riskBands: {
    lowMax: 33, // 0–33 => Low
    moderateMax: 66 // 34–66 => Moderate, 67–100 => High
  },

  // Water stress formula constants
  water: {
    moistureContributionFactor: 0.48, // converts soil moisture % into mm-equivalent buffer
    deficitScale: 1.08, // scales % water deficit to 0–100 score
    lowMoistureBonusWeight: 0.85, // penalty per % point below crop's optimal moisture min
    lowHumidityEvapPenalty: 0.25, // minor extra water loss when humidity < 45%
    evapHumidityThreshold: 45
  },

  // Heat stress formula constants
  heat: {
    aboveOptimalSlope: 9.5, // points per °C above optimalTempMax
    aboveThresholdSlope: 7.0, // extra points per °C above crop heatThreshold
    lowHumidityThreshold: 48, // % below which dry air amplifies heat stress
    lowHumidityFactor: 0.42, // points per % below threshold when warm
    warmTempOffsetFromOptimal: 3 // amplification activates near or above optimalTempMax - 3
  },

  // Excess moisture formula constants
  excessMoisture: {
    moistureExcessSlope: 2.35, // points per % above crop's optimalMoistureMax
    heavyRainRatioStart: 1.15, // starts contributing when effective rain+irr exceeds 1.15x crop need
    heavyRainSlope: 28, // points per multiple above ratioStart
    floodPoolingPenalty: 8 // added when Flood irrigation + high moisture
  },

  // Composite weights for summary "Overall Stress Index" (illustrative)
  compositeWeights: {
    water: 0.4,
    heat: 0.35,
    excessMoisture: 0.25
  }
};

export function classifyRisk(score) {
  const { lowMax, moderateMax } = SIMULATION_CONFIG.riskBands;
  if (score <= lowMax) return 'Low';
  if (score <= moderateMax) return 'Moderate';
  return 'High';
}

/**
 * Compute illustrative stress indicators for a single scenario.
 * @param {Object} inputs - { temperature, rainfall, soilMoisture, irrigation, humidity }
 * @param {Object} farm - { crop, soil, irrigationType, growthStage }
 * @returns {Object} Detailed breakdown and 0–100 scores
 */
export function runScenario(inputs, farm) {
  const crop = CROPS[farm?.crop] || CROPS.Rice;
  const soil = SOILS[farm?.soil] || SOILS.Loamy;
  const irrigationCfg = IRRIGATION_TYPES[farm?.irrigationType] || IRRIGATION_TYPES.Drip;
  const stageCfg = STAGE_MODIFIERS[farm?.growthStage] || STAGE_MODIFIERS.Vegetative;

  const temperature = clamp(Number(inputs.temperature) || 0, -5, 55);
  const rainfall = clamp(Number(inputs.rainfall) || 0, 0, 300);
  const soilMoisture = clamp(Number(inputs.soilMoisture) || 0, 0, 100);
  const irrigation = clamp(Number(inputs.irrigation) || 0, 0, 200);
  const humidity = clamp(Number(inputs.humidity) || 0, 5, 100);

  // If farm is Rainfed, irrigation slider contributes reduced/0 unless user intentionally overrides
  const effectiveIrrigationFactor =
    farm?.irrigationType === 'Rainfed' ? 0 : irrigationCfg.efficiency;

  // 1. WATER STRESS SCORE (0–100)
  // Crop water demand adjusted by growth stage multiplier
  const targetWaterNeed = crop.weeklyWaterNeedMm * stageCfg.waterNeedMult;

  // Effective water supply = rain + efficiency-weighted irrigation + moisture buffer, scaled by soil retention
  const moistureBufferMm = soilMoisture * SIMULATION_CONFIG.water.moistureContributionFactor;
  const effectiveIrrigationMm = irrigation * effectiveIrrigationFactor;
  const rawSupplyMm = rainfall + effectiveIrrigationMm + moistureBufferMm;
  const effectiveSupplyMm = rawSupplyMm * soil.waterHoldingFactor;

  const deficitMm = Math.max(0, targetWaterNeed - effectiveSupplyMm);
  const deficitRatio = targetWaterNeed > 0 ? deficitMm / targetWaterNeed : 0;
  let waterScore = deficitRatio * 100 * SIMULATION_CONFIG.water.deficitScale;

  // Extra penalty if entered soil moisture is below the crop's optimal floor
  if (soilMoisture < crop.optimalMoistureMin) {
    const gap = crop.optimalMoistureMin - soilMoisture;
    waterScore += gap * SIMULATION_CONFIG.water.lowMoistureBonusWeight * (1.15 - soil.waterHoldingFactor * 0.25);
  }

  // Minor dry-air evaporative penalty when humidity is very low
  if (humidity < SIMULATION_CONFIG.water.evapHumidityThreshold) {
    waterScore +=
      (SIMULATION_CONFIG.water.evapHumidityThreshold - humidity) *
      SIMULATION_CONFIG.water.lowHumidityEvapPenalty;
  }

  waterScore = Math.round(clamp(waterScore, 0, 100));

  // 2. HEAT STRESS SCORE (0–100)
  let heatScore = 0;
  if (temperature > crop.optimalTempMax) {
    heatScore += (temperature - crop.optimalTempMax) * SIMULATION_CONFIG.heat.aboveOptimalSlope;
  }
  if (temperature > crop.heatThreshold) {
    heatScore += (temperature - crop.heatThreshold) * SIMULATION_CONFIG.heat.aboveThresholdSlope;
  }

  // Low humidity amplifies heat stress when temperatures approach or exceed upper optimal band
  const heatActiveTemp = crop.optimalTempMax - SIMULATION_CONFIG.heat.warmTempOffsetFromOptimal;
  if (temperature >= heatActiveTemp && humidity < SIMULATION_CONFIG.heat.lowHumidityThreshold) {
    const dryAirGap = SIMULATION_CONFIG.heat.lowHumidityThreshold - humidity;
    heatScore += dryAirGap * SIMULATION_CONFIG.heat.lowHumidityFactor;
  }

  // Apply growth stage sensitivity (Flowering is highest)
  heatScore = Math.round(clamp(heatScore * stageCfg.heatSensMult, 0, 100));

  // 3. EXCESS MOISTURE SCORE (0–100)
  // Higher drainageFactor reduces excess water accumulation; Clay (0.55) amplifies it.
  const drainageInverse = 1 / soil.drainageFactor;
  const cropExcessSensitivity = 1.25 - crop.waterloggingTolerance * 0.65;

  let excessScore = 0;
  if (soilMoisture > crop.optimalMoistureMax) {
    const moistureOver = soilMoisture - crop.optimalMoistureMax;
    excessScore +=
      moistureOver * SIMULATION_CONFIG.excessMoisture.moistureExcessSlope * drainageInverse * cropExcessSensitivity;
  }

  const waterLoadRatio = targetWaterNeed > 0 ? (rainfall + effectiveIrrigationMm) / targetWaterNeed : 0;
  if (waterLoadRatio > SIMULATION_CONFIG.excessMoisture.heavyRainRatioStart) {
    excessScore +=
      (waterLoadRatio - SIMULATION_CONFIG.excessMoisture.heavyRainRatioStart) *
      SIMULATION_CONFIG.excessMoisture.heavyRainSlope *
      drainageInverse *
      cropExcessSensitivity;
  }

  if (farm?.irrigationType === 'Flood' && irrigation > 20 && soilMoisture > crop.optimalMoistureMax - 5) {
    excessScore += SIMULATION_CONFIG.excessMoisture.floodPoolingPenalty * drainageInverse;
  }

  excessScore = Math.round(clamp(excessScore, 0, 100));

  // 4. OVERALL COMPOSITE STRESS INDEX (illustrative weighted average)
  const w = SIMULATION_CONFIG.compositeWeights;
  const overallStress = Math.round(
    clamp(waterScore * w.water + heatScore * w.heat + excessScore * w.excessMoisture, 0, 100)
  );

  // Build concise, formula-grounded indicator explanations
  const explanations = {
    water:
      waterScore <= 33
        ? `Estimated effective supply (${Math.round(effectiveSupplyMm)} mm eq.) is close to or above the ${crop.name} reference target (${Math.round(targetWaterNeed)} mm/wk for ${farm?.growthStage || 'Vegetative'} stage) with ${soil.name} soil retention (×${soil.waterHoldingFactor}).`
        : `Estimated effective supply (${Math.round(effectiveSupplyMm)} mm eq.) falls below the ${crop.name} reference target (${Math.round(targetWaterNeed)} mm/wk), or soil moisture (${soilMoisture}%) is below the crop's ${crop.optimalMoistureMin}–${crop.optimalMoistureMax}% band.`,
    heat:
      heatScore <= 33
        ? `Entered temperature (${temperature}°C) is within or near the ${crop.name} reference optimal band (${crop.optimalTempMin}–${crop.optimalTempMax}°C).`
        : `Entered temperature (${temperature}°C) exceeds the ${crop.name} optimal upper limit (${crop.optimalTempMax}°C)${humidity < SIMULATION_CONFIG.heat.lowHumidityThreshold ? `, amplified by lower humidity (${humidity}%)` : ''}, during the ${farm?.growthStage || 'Vegetative'} stage (×${stageCfg.heatSensMult}).`,
    excessMoisture:
      excessScore <= 33
        ? `Soil moisture (${soilMoisture}%) and water load (${Math.round(rainfall + effectiveIrrigationMm)} mm eq.) remain manageable for ${crop.name} in ${soil.name} soil (drainage ×${soil.drainageFactor}).`
        : `Combined moisture (${soilMoisture}%) and water input (${Math.round(rainfall + effectiveIrrigationMm)} mm eq.) exceed the ${crop.name} comfort band (${crop.optimalMoistureMax}%), amplified by ${soil.name} soil drainage factor (×${soil.drainageFactor}).`
  };

  return {
    scores: {
      waterStress: waterScore,
      heatStress: heatScore,
      excessMoisture: excessScore,
      overallStress
    },
    levels: {
      waterStress: classifyRisk(waterScore),
      heatStress: classifyRisk(heatScore),
      excessMoisture: classifyRisk(excessScore),
      overallStress: classifyRisk(overallStress)
    },
    intermediate: {
      targetWaterNeedMm: Math.round(targetWaterNeed * 10) / 10,
      effectiveIrrigationMm: Math.round(effectiveIrrigationMm * 10) / 10,
      moistureBufferMm: Math.round(moistureBufferMm * 10) / 10,
      effectiveSupplyMm: Math.round(effectiveSupplyMm * 10) / 10,
      deficitMm: Math.round(deficitMm * 10) / 10,
      waterHoldingFactor: soil.waterHoldingFactor,
      drainageFactor: soil.drainageFactor,
      irrigationEfficiency: effectiveIrrigationFactor,
      stageWaterMult: stageCfg.waterNeedMult,
      stageHeatMult: stageCfg.heatSensMult
    },
    explanations,
    inputs: { temperature, rainfall, soilMoisture, irrigation, humidity },
    isPrototypeScore: true
  };
}

/**
 * Compare Baseline vs Modified scenarios for a farm.
 */
export function runComparisonSimulation(baselineInputs, modifiedInputs, farm) {
  const baseline = runScenario(baselineInputs, farm);
  const modified = runScenario(modifiedInputs, farm);

  const deltas = {
    waterStress: modified.scores.waterStress - baseline.scores.waterStress,
    heatStress: modified.scores.heatStress - baseline.scores.heatStress,
    excessMoisture: modified.scores.excessMoisture - baseline.scores.excessMoisture,
    overallStress: modified.scores.overallStress - baseline.scores.overallStress
  };

  const inputDeltas = {
    temperature: Math.round((modified.inputs.temperature - baseline.inputs.temperature) * 10) / 10,
    rainfall: Math.round((modified.inputs.rainfall - baseline.inputs.rainfall) * 10) / 10,
    soilMoisture: Math.round((modified.inputs.soilMoisture - baseline.inputs.soilMoisture) * 10) / 10,
    irrigation: Math.round((modified.inputs.irrigation - baseline.inputs.irrigation) * 10) / 10,
    humidity: Math.round((modified.inputs.humidity - baseline.inputs.humidity) * 10) / 10
  };

  return {
    baseline,
    modified,
    deltas,
    inputDeltas,
    engineVersion: 'rule-based-v1.0',
    disclaimer:
      'Illustrative scores from a rule-based prototype, not scientifically validated predictions.'
  };
}
