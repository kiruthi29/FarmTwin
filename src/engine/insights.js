/**
 * Template-Based Decision Assistant (Insights Engine)
 * Generates plain-language explanations strictly from the actual entered inputs
 * and rule-based simulation numbers. Makes NO yield claims and NO unsupported
 * agronomic prescriptions.
 */

import { CROPS } from '../data/crops';
import { SOILS } from '../data/soils';
import { formatDelta } from '../utils/formatters';

export function generateInsights(simulation) {
  if (!simulation || !simulation.baseline || !simulation.modified) {
    return {
      headline: 'Run a simulation to generate input-based observations.',
      summaryBullets: [],
      driverCards: [],
      watchouts: []
    };
  }

  const { baseline, modified, deltas, inputDeltas, farmSnapshot } = simulation;
  const crop = CROPS[farmSnapshot?.crop] || CROPS.Rice;
  const soil = SOILS[farmSnapshot?.soil] || SOILS.Loamy;

  const bullets = [];
  const driverCards = [];
  const watchouts = [];

  // Water Stress explanation
  if (deltas.waterStress > 0) {
    const reasons = [];
    if (inputDeltas.rainfall < 0) reasons.push(`rainfall is ${Math.abs(inputDeltas.rainfall)} mm lower`);
    if (inputDeltas.irrigation < 0) reasons.push(`irrigation is ${Math.abs(inputDeltas.irrigation)} mm lower`);
    if (inputDeltas.soilMoisture < 0)
      reasons.push(`soil moisture is ${Math.abs(inputDeltas.soilMoisture)}% lower`);
    if (inputDeltas.humidity < 0) reasons.push(`humidity is ${Math.abs(inputDeltas.humidity)}% lower`);
    const reasonText =
      reasons.length > 0
        ? `because ${reasons.join(', ')}`
        : 'based on the balance between entered moisture inputs and the crop water-need threshold';
    bullets.push(
      `Your modified scenario shows a higher water-stress indicator (${modified.scores.waterStress}/100, ${formatDelta(deltas.waterStress)} vs baseline) ${reasonText}.`
    );
    driverCards.push({
      metric: 'Water Stress',
      direction: 'increased',
      delta: deltas.waterStress,
      baseline: baseline.scores.waterStress,
      modified: modified.scores.waterStress,
      level: modified.levels.waterStress,
      explanation: `Modified effective water supply is ${Math.round(modified.intermediate.effectiveSupplyMm)} mm eq. compared to ${Math.round(baseline.intermediate.effectiveSupplyMm)} mm eq. in the baseline, against a ${crop.name} reference need of ${Math.round(modified.intermediate.targetWaterNeedMm)} mm/week.`
    });
  } else if (deltas.waterStress < 0) {
    const reasons = [];
    if (inputDeltas.rainfall > 0) reasons.push(`rainfall is ${inputDeltas.rainfall} mm higher`);
    if (inputDeltas.irrigation > 0) reasons.push(`irrigation is ${inputDeltas.irrigation} mm higher`);
    if (inputDeltas.soilMoisture > 0)
      reasons.push(`soil moisture is ${inputDeltas.soilMoisture}% higher`);
    bullets.push(
      `Your modified scenario shows a lower water-stress indicator (${modified.scores.waterStress}/100, ${formatDelta(deltas.waterStress)} vs baseline)${reasons.length ? ` because ${reasons.join(', ')}` : ''}.`
    );
    driverCards.push({
      metric: 'Water Stress',
      direction: 'decreased',
      delta: deltas.waterStress,
      baseline: baseline.scores.waterStress,
      modified: modified.scores.waterStress,
      level: modified.levels.waterStress,
      explanation: `Modified effective water supply rose to ${Math.round(modified.intermediate.effectiveSupplyMm)} mm eq. (from ${Math.round(baseline.intermediate.effectiveSupplyMm)} mm eq.) with ${soil.name} soil retention (×${soil.waterHoldingFactor}).`
    });
  } else {
    bullets.push(
      `Water-stress indicator remained unchanged at ${modified.scores.waterStress}/100 (${modified.levels.waterStress}) between Baseline and Modified.`
    );
    driverCards.push({
      metric: 'Water Stress',
      direction: 'unchanged',
      delta: 0,
      baseline: baseline.scores.waterStress,
      modified: modified.scores.waterStress,
      level: modified.levels.waterStress,
      explanation: `Both scenarios produced the same illustrative score (${modified.scores.waterStress}/100) for ${crop.name} under ${soil.name} soil.`
    });
  }

  // Heat Stress explanation
  if (deltas.heatStress > 0) {
    const parts = [];
    if (inputDeltas.temperature > 0)
      parts.push(`temperature increased by ${inputDeltas.temperature}°C`);
    if (inputDeltas.humidity < 0)
      parts.push(`humidity decreased by ${Math.abs(inputDeltas.humidity)}%`);
    bullets.push(
      `Heat-stress indicator rose by ${deltas.heatStress} points (to ${modified.scores.heatStress}/100)${parts.length ? ` as ${parts.join(' and ')}` : ''}, moving further above the ${crop.name} optimal upper reference of ${crop.optimalTempMax}°C.`
    );
    driverCards.push({
      metric: 'Heat Stress',
      direction: 'increased',
      delta: deltas.heatStress,
      baseline: baseline.scores.heatStress,
      modified: modified.scores.heatStress,
      level: modified.levels.heatStress,
      explanation: `Entered temperature is ${modified.inputs.temperature}°C (vs ${baseline.inputs.temperature}°C baseline). The prototype amplifies heat stress above ${crop.optimalTempMax}°C and below 48% relative humidity.`
    });
  } else if (deltas.heatStress < 0) {
    bullets.push(
      `Heat-stress indicator dropped by ${Math.abs(deltas.heatStress)} points (to ${modified.scores.heatStress}/100), reflecting cooler temperature (${modified.inputs.temperature}°C) and/or higher humidity (${modified.inputs.humidity}%).`
    );
    driverCards.push({
      metric: 'Heat Stress',
      direction: 'decreased',
      delta: deltas.heatStress,
      baseline: baseline.scores.heatStress,
      modified: modified.scores.heatStress,
      level: modified.levels.heatStress,
      explanation: `Modified temperature (${modified.inputs.temperature}°C) sits closer to or within the ${crop.name} optimal band (${crop.optimalTempMin}–${crop.optimalTempMax}°C) than the baseline (${baseline.inputs.temperature}°C).`
    });
  } else {
    driverCards.push({
      metric: 'Heat Stress',
      direction: 'unchanged',
      delta: 0,
      baseline: baseline.scores.heatStress,
      modified: modified.scores.heatStress,
      level: modified.levels.heatStress,
      explanation: `Both scenarios scored ${modified.scores.heatStress}/100 (${modified.levels.heatStress}) relative to the ${crop.name} ${crop.optimalTempMin}–${crop.optimalTempMax}°C reference band.`
    });
  }

  // Excess Moisture explanation
  if (deltas.excessMoisture > 0) {
    bullets.push(
      `Excess-moisture indicator increased by ${deltas.excessMoisture} points (to ${modified.scores.excessMoisture}/100) because the combined water input or soil moisture (${modified.inputs.soilMoisture}%) moved above the ${crop.name} reference upper limit (${crop.optimalMoistureMax}%) in ${soil.name} soil.`
    );
    driverCards.push({
      metric: 'Excess Moisture',
      direction: 'increased',
      delta: deltas.excessMoisture,
      baseline: baseline.scores.excessMoisture,
      modified: modified.scores.excessMoisture,
      level: modified.levels.excessMoisture,
      explanation: `With ${soil.name} soil drainage factor (×${soil.drainageFactor}), higher rainfall (${modified.inputs.rainfall} mm) or soil moisture (${modified.inputs.soilMoisture}%) increases the modeled saturation indicator.`
    });
  } else if (deltas.excessMoisture < 0) {
    bullets.push(
      `Excess-moisture indicator decreased by ${Math.abs(deltas.excessMoisture)} points (to ${modified.scores.excessMoisture}/100) under the lower moisture/water load in the modified scenario.`
    );
    driverCards.push({
      metric: 'Excess Moisture',
      direction: 'decreased',
      delta: deltas.excessMoisture,
      baseline: baseline.scores.excessMoisture,
      modified: modified.scores.excessMoisture,
      level: modified.levels.excessMoisture,
      explanation: `Combined water inputs moved closer to the ${crop.name} comfort band (${crop.optimalMoistureMin}–${crop.optimalMoistureMax}%).`
    });
  } else {
    driverCards.push({
      metric: 'Excess Moisture',
      direction: 'unchanged',
      delta: 0,
      baseline: baseline.scores.excessMoisture,
      modified: modified.scores.excessMoisture,
      level: modified.levels.excessMoisture,
      explanation: `Excess-moisture indicator stayed at ${modified.scores.excessMoisture}/100 (${modified.levels.excessMoisture}) for both scenarios.`
    });
  }

  // Honest trade-off / input-based watchouts
  if (modified.scores.waterStress >= 67) {
    watchouts.push(
      'Water-stress indicator is in the High band (67–100) under the modified inputs. You can test raising irrigation or soil moisture in the Simulation Lab to observe how the prototype responds.'
    );
  }
  if (modified.scores.heatStress >= 67) {
    watchouts.push(
      `Heat-stress indicator is in the High band because temperature (${modified.inputs.temperature}°C) substantially exceeds the ${crop.name} heat threshold (${crop.heatThreshold}°C).`
    );
  }
  if (modified.scores.excessMoisture >= 67) {
    watchouts.push(
      `Excess-moisture indicator is in the High band. In this rule-based model, ${soil.name} soil (drainage ×${soil.drainageFactor}) amplifies saturation scores when water input is elevated.`
    );
  }
  if (farmSnapshot?.irrigationType === 'Rainfed' && modified.inputs.irrigation > 0) {
    watchouts.push(
      'Your farm is configured as "Rainfed", so the prototype sets effective irrigation efficiency to 0%. Update the farm irrigation type if you want to model active irrigation.'
    );
  }

  let headline = 'Overall stress indicators are unchanged between Baseline and Modified scenarios.';
  if (deltas.overallStress < 0) {
    headline = `Modified scenario shows a lower overall stress index (${modified.scores.overallStress}/100, ${deltas.overallStress} points vs Baseline).`;
  } else if (deltas.overallStress > 0) {
    headline = `Modified scenario shows a higher overall stress index (${modified.scores.overallStress}/100, +${deltas.overallStress} points vs Baseline).`;
  }

  return {
    headline,
    summaryBullets: bullets,
    driverCards,
    watchouts
  };
}
