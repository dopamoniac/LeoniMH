
import { KPIEntry, ComputedKPI, Status } from '../types';

export const calculateEfficiency = (entry: KPIEntry) => {
  const plannedAvailableMinutes = entry.plannedHC * entry.plannedMinutes;
  const absenteeismLossMinutes = entry.absentHC * entry.plannedMinutes;
  const netAvailableMinutes = plannedAvailableMinutes - absenteeismLossMinutes;
  
  // Loss Decomposition
  const downtimeLoss = entry.unplannedDowntime * entry.actualHC; // simple assumption: downtime affects all present people on line
  const effectiveMinutes = netAvailableMinutes - downtimeLoss;
  
  const stdOutput = (effectiveMinutes * 60) / entry.stdCycleTime;
  const efficiency = (entry.actualOutput / stdOutput) * 100;
  
  return parseFloat(efficiency.toFixed(3));
};

export const calculateScrapRate = (entry: KPIEntry) => {
  const rate = (entry.scrapQty / (entry.actualOutput + entry.scrapQty)) * 100;
  return parseFloat(rate.toFixed(3));
};

export const calculateKPIs = (entry: KPIEntry): ComputedKPI => {
  const efficiency = calculateEfficiency(entry);
  const scrapRate = calculateScrapRate(entry);
  const scrapCost = parseFloat((entry.scrapQty * entry.unitCost).toFixed(3));
  const reworkRate = parseFloat(((entry.reworkQty / entry.actualOutput) * 100).toFixed(3));
  const absenteeismRate = parseFloat(((entry.absentHC / entry.plannedHC) * 100).toFixed(3));
  const downtimeRate = parseFloat(((entry.unplannedDowntime / entry.plannedMinutes) * 100).toFixed(3));

  let status: Status = 'G';
  if (efficiency < 85 || scrapRate > 2 || absenteeismRate > 5) status = 'R';
  else if (efficiency < 92 || scrapRate > 1 || absenteeismRate > 3) status = 'O';

  return {
    id: entry.id,
    date: entry.date,
    efficiency,
    scrapRate,
    scrapCost,
    reworkRate,
    absenteeismRate,
    downtimeRate,
    status
  };
};
