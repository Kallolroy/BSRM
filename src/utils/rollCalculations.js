// Roll Card Calculation Utilities
// Based on 889 formulas from Roll Card & cost.csv

export const RollCalculations = {
  // Calculate roll weight based on barrel diameter and length
  // Original formula for legacy compatibility
  calculateRollWeight: (barrelDia, barrelLength, neckWeight = 155) => {
    if (!barrelDia || barrelDia === 0) return 0;
    const volume = (Math.PI * barrelDia * barrelDia) / 4;
    const weight = volume * 0.007854 * (barrelLength / 1000) + neckWeight;
    return parseFloat(weight.toFixed(2));
  },

  // Calculate Top Roll Weight using new formula
  // Formula: ((PI * Roll B/D Max * Roll B/D Max) / 4) * 0.007854 * (Barrel Length / 1000 + M/C Change / Dress)
  calculateTopRollWeight: (rollBDMax, barrelLength, mcChangeDress = 0) => {
    if (!rollBDMax || rollBDMax === 0 || !barrelLength || barrelLength === 0) return 0;
    const volume = (Math.PI * rollBDMax * rollBDMax) / 4;
    const barrelLengthM = barrelLength / 1000;
    const totalLength = barrelLengthM + mcChangeDress;
    const weight = volume * 0.007854 * totalLength;
    return parseFloat(weight.toFixed(2));
  },

  // Calculate Bottom Roll Weight using new formula (same as top roll)
  // Formula: ((PI * Roll B/D Max * Roll B/D Max) / 4) * 0.007854 * (Barrel Length / 1000 + M/C Change / Dress)
  calculateBottomRollWeight: (rollBDMax, barrelLength, mcChangeDress = 0) => {
    if (!rollBDMax || rollBDMax === 0 || !barrelLength || barrelLength === 0) return 0;
    const volume = (Math.PI * rollBDMax * rollBDMax) / 4;
    const barrelLengthM = barrelLength / 1000;
    const totalLength = barrelLengthM + mcChangeDress;
    const weight = volume * 0.007854 * totalLength;
    return parseFloat(weight.toFixed(2));
  },

  // Calculate Total Roll Weight
  // Formula: Top Roll Weight + Bottom Roll Weight
  calculateTotalRollWeight: (topRollWeight, bottomRollWeight) => {
    const total = (parseFloat(topRollWeight) || 0) + (parseFloat(bottomRollWeight) || 0);
    return parseFloat(total.toFixed(2));
  },

  // Calculate roll diameter max (G2)
  calculateRollDiaMax: (collarDiaTop, rollDiaMin) => {
    if (!collarDiaTop || collarDiaTop === 0) return "-";
    return collarDiaTop - rollDiaMin;
  },

  // Calculate roll diameter difference (G3)
  calculateRollDiaDiff: (collarDiaBottom, rollDiaMin) => {
    if (!collarDiaBottom || collarDiaBottom === 0) return "-";
    return collarDiaBottom - rollDiaMin;
  },

  // Calculate total price (I3)
  calculateTotalPrice: (topRollPrice, bottomRollPrice) => {
    return (parseFloat(topRollPrice) || 0) + (parseFloat(bottomRollPrice) || 0);
  },

  // Calculate average collar diameter (F4)
  calculateAvgCollarDia: (collarDiaTop, collarDiaBottom) => {
    return ((parseFloat(collarDiaTop) || 0) + (parseFloat(collarDiaBottom) || 0)) / 2;
  },

  // Calculate reset work diameter (G4)
  calculateResetWorkDia: (avgCollarDia, rollDiaMin) => {
    if (!avgCollarDia || avgCollarDia === 0) return "-";
    return avgCollarDia - rollDiaMin;
  },

  // Calculate cost per kg (I4)
  calculateCostPerKg: (totalPrice, totalWeight) => {
    if (!totalWeight || totalWeight === 0) return 0;
    return parseFloat((totalPrice / totalWeight).toFixed(2));
  },

  // Calculate roll cost per mm barrel diameter (I5)
  calculateRollCostPerMm: (totalPrice, resetWorkDia) => {
    if (!resetWorkDia || resetWorkDia === 0) return "-";
    return parseFloat((totalPrice / resetWorkDia).toFixed(2));
  },

  // Calculate consumption per mm (H9)
  // New Formula: Total Roll Weight / Working Diameter
  calculateConsumptionPerMm: (totalRollWeight, workingDiameter) => {
    if (!workingDiameter || workingDiameter === 0) return 0;
    return parseFloat((totalRollWeight / workingDiameter).toFixed(2));
  },

  // Calculate consumption per mm using reset work dia (legacy method)
  calculateConsumptionPerMmLegacy: (totalWeight, resetWorkDia) => {
    if (!resetWorkDia || resetWorkDia === 0) return 0;
    return parseFloat((totalWeight / resetWorkDia).toFixed(2));
  },

  // Dressing calculations
  calculateDressingWorkingDia: (collarDia) => {
    return parseFloat(collarDia || 0);
  },

  // Reduce dia = previous collar dia - current collar dia (E column formula)
  calculateDressingReduceDia: (currentCollarDia, previousCollarDia) => {
    if (!previousCollarDia || previousCollarDia === 0) return 0;
    return parseFloat((previousCollarDia - currentCollarDia).toFixed(2));
  },

  // Reset work dia = G4 (resetWorkDia) - E (reduceDia) (F column formula)
  calculateDressingResetWorkDia: (resetWorkDia, reduceDia) => {
    if (!resetWorkDia || resetWorkDia === 0) return 0;
    return parseFloat((resetWorkDia - reduceDia).toFixed(2));
  },

  // Production calculations per dressing
  calculateProductionTotal: (passes) => {
    if (!passes || passes.length === 0) return 0;
    return passes.reduce((sum, pass) => sum + (parseFloat(pass.productionMT) || 0), 0);
  },

  // Roll cost per dressing (AC)
  calculateRollCostPerDressing: (rollCostPerMm, reduceDia, dressingNo) => {
    if (!dressingNo || dressingNo === 0) return 0;
    return parseFloat((rollCostPerMm * reduceDia).toFixed(2));
  },

  // Machining charge per dressing (AD) - first dressing uses different charge
  calculateMachiningCharge: (dressingNo, firstCharge = 7500, regularCharge = 5500) => {
    if (!dressingNo || dressingNo === 0) return 0;
    return dressingNo === 1 ? firstCharge : regularCharge;
  },

  // Total cost per dressing (AE)
  calculateTotalCostPerDressing: (rollCostPerDressing, machiningCharge) => {
    return parseFloat((rollCostPerDressing + machiningCharge).toFixed(2));
  },

  // Roll cost per MT (AF)
  calculateRollCostPerMT: (rollCostPerDressing, productionTotal) => {
    if (!productionTotal || productionTotal === 0) return 0;
    return parseFloat((rollCostPerDressing / productionTotal).toFixed(2));
  },

  // Machining charge per MT (AG)
  calculateMachiningChargePerMT: (machiningCharge, productionTotal) => {
    if (!productionTotal || productionTotal === 0) return 0;
    return parseFloat((machiningCharge / productionTotal).toFixed(2));
  },

  // Total cost per MT (AH)
  calculateTotalCostPerMT: (totalCostPerDressing, productionTotal) => {
    if (!productionTotal || productionTotal === 0) return 0;
    return parseFloat((totalCostPerDressing / productionTotal).toFixed(2));
  },

  // Weight per dressing (AI)
  calculateWeightPerDressing: (reduceDia, consumptionPerMm) => {
    return parseFloat((reduceDia * consumptionPerMm).toFixed(2));
  },

  // Weight cost per dressing (AJ)
  calculateWeightCostPerDressing: (costPerKg, consumptionPerMm, reduceDia) => {
    return parseFloat((costPerKg * consumptionPerMm * reduceDia).toFixed(2));
  },

  // Weight cost per MT (AK)
  calculateWeightCostPerMT: (weightCostPerDressing, productionTotal) => {
    if (!productionTotal || productionTotal === 0) return 0;
    return parseFloat((weightCostPerDressing / productionTotal).toFixed(2));
  },

  // Weight consumption per MT (AL)
  calculateWeightConsumptionPerMT: (weightPerDressing, productionTotal) => {
    if (!productionTotal || productionTotal === 0) return 0;
    return parseFloat((weightPerDressing / productionTotal).toFixed(4));
  },

  // Pass tracking calculations
  countUsedPasses: (passes) => {
    return passes.filter(p => p.productionMT > 0).length;
  },

  countRejectedPasses: (passes) => {
    // Count passes that have 0 production but have a date or "Reject" in remarks
    return passes.filter(p => {
      const hasNoProduction = !p.productionMT || p.productionMT === 0;
      const hasDateOrReject = p.dateFrom || (p.remarks && p.remarks.toLowerCase().includes('reject'));
      return hasNoProduction && hasDateOrReject;
    }).length;
  },

  countUnusedPasses: (totalPasses, usedPasses, rejectedPasses) => {
    return totalPasses - (usedPasses + rejectedPasses);
  },

  // Budget calculations
  calculateBudgetNoOfDressing: (initialCollarDia, rollDiaMin, avgDressingAmount) => {
    if (!avgDressingAmount || avgDressingAmount === 0) return 0;
    return Math.floor((initialCollarDia - rollDiaMin) / avgDressingAmount) + 1;
  },

  calculateActualNoOfDressing: (dressingHistory) => {
    return dressingHistory.filter(d => d.collarDia > 0).length;
  },

  calculateActualNoOfPass: (dressingHistory) => {
    if (!dressingHistory || dressingHistory.length === 0) return null;
    
    let maxPassNo = 0;
    dressingHistory.forEach(dressing => {
      if (dressing.passes && Array.isArray(dressing.passes)) {
        dressing.passes.forEach(pass => {
          if (pass.passNo > maxPassNo) {
            maxPassNo = pass.passNo;
          }
        });
      }
    });
    
    return maxPassNo > 0 ? maxPassNo : null;
  },

  calculateAvgReduceDia: (dressingHistory) => {
    const validDressings = dressingHistory.filter(d => d.reduceDia > 0);
    if (validDressings.length === 0) return 0;
    const total = validDressings.reduce((sum, d) => sum + d.reduceDia, 0);
    return parseFloat((total / validDressings.length).toFixed(2));
  },

  calculateAvgRolledMT: (dressingHistory) => {
    const validDressings = dressingHistory.filter(d => d.productionTotal > 0);
    if (validDressings.length === 0) return 0;
    const total = validDressings.reduce((sum, d) => sum + d.productionTotal, 0);
    return parseFloat((total / validDressings.length).toFixed(2));
  },

  calculateTotalRollLife: (dressingHistory) => {
    return dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
  },

  calculateAvgRollCostPerDressing: (dressingHistory) => {
    const validDressings = dressingHistory.filter(d => d.rollCostPerDressing > 0);
    if (validDressings.length === 0) return 0;
    const total = validDressings.reduce((sum, d) => sum + d.rollCostPerDressing, 0);
    return parseFloat((total / validDressings.length).toFixed(2));
  },

  // Budget vs Actual calculations
  calculateBudgetRollLife: (noOfPass, noOfDressing, avgPassLife) => {
    return noOfPass * noOfDressing * avgPassLife;
  },

  calculateBudgetAvgDressingAmount: (rollCostPerMm, rollCostPerMT, avgPassLife) => {
    if (!avgPassLife || avgPassLife === 0) return 0;
    return parseFloat((rollCostPerMm / (rollCostPerMT * avgPassLife)).toFixed(2));
  },

  calculateRollCostPerMTBudget: (totalPrice, budgetNoOfDressing) => {
    if (!budgetNoOfDressing || budgetNoOfDressing === 0) return 0;
    return parseFloat((totalPrice / budgetNoOfDressing).toFixed(2));
  },

  calculateMachiningChargePerMTBudget: (firstCharge, regularCharge, noOfDressing, totalRollLife) => {
    if (!totalRollLife || totalRollLife === 0) return 0;
    const totalMachining = firstCharge + (regularCharge * (noOfDressing - 1));
    return parseFloat((totalMachining / totalRollLife).toFixed(2));
  },

  // Summary calculations
  calculateTotals: (dressingHistory) => {
    return {
      totalReduceDia: dressingHistory.reduce((sum, d) => sum + (d.reduceDia || 0), 0),
      totalProduction: dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0),
      totalRollCost: dressingHistory.reduce((sum, d) => sum + (d.rollCostPerDressing || 0), 0),
      totalMachiningCharge: dressingHistory.reduce((sum, d) => sum + (d.machiningCharge || 0), 0),
      totalCost: dressingHistory.reduce((sum, d) => sum + (d.totalCostPerDressing || 0), 0),
      totalWeight: dressingHistory.reduce((sum, d) => sum + (d.weightPerDressing || 0), 0),
      totalWeightCost: dressingHistory.reduce((sum, d) => sum + (d.weightCostPerDressing || 0), 0)
    };
  },

  // Calculate all dressing metrics
  calculateDressingMetrics: (dressing, rollData, dressingHistory, dressingIndex) => {
    const {
      collarDia,
      dressingNo,
      passes = []
    } = dressing;

    const {
      rollCostPerMm,
      costPerKg,
      consumptionPerMm,
      resetWorkDia,
      machiningChargeFirst = 7500,
      machiningChargeRegular = 5500,
      noOfPass = 6,
      avgCollarDia
    } = rollData;

    // Calculate production total
    const productionTotal = RollCalculations.calculateProductionTotal(passes);

    // Get previous collar diameter for reduce dia calculation
    // Formula 13 (E13): For first dressing, use F4 (avgCollarDia) - C13 (current collar)
    // Formula 34 (E15): For subsequent dressings, use previous collar - current collar
    let previousCollarDia;
    let previousResetWorkDia;
    
    if (dressingIndex === 0) {
      // First dressing uses avgCollarDia (F4) as per formula E13
      previousCollarDia = avgCollarDia || 381;
      // First dressing uses initial resetWorkDia (G4)
      previousResetWorkDia = resetWorkDia;
    } else {
      // Subsequent dressings use previous dressing's collar dia (formula E15, E17, etc.)
      previousCollarDia = dressingHistory[dressingIndex - 1]?.collarDia || avgCollarDia;
      // Subsequent dressings use previous dressing's reset work dia
      previousResetWorkDia = dressingHistory[dressingIndex - 1]?.resetWorkDia || resetWorkDia;
    }

    // Calculate reduce diameter (E column)
    const reduceDia = RollCalculations.calculateDressingReduceDia(collarDia, previousCollarDia);

    // Calculate working diameter (D column - same as collar dia)
    const workingDia = collarDia;

    // Calculate reset work diameter (F column) - Formula 14 (F13): G4 - E13 for first, or previous reset work dia - reduceDia for subsequent
    const dressingResetWorkDia = RollCalculations.calculateDressingResetWorkDia(previousResetWorkDia, reduceDia);

    // Calculate costs
    const rollCostPerDressing = RollCalculations.calculateRollCostPerDressing(rollCostPerMm, reduceDia, dressingNo);
    const machiningCharge = RollCalculations.calculateMachiningCharge(dressingNo, machiningChargeFirst, machiningChargeRegular);
    const totalCostPerDressing = RollCalculations.calculateTotalCostPerDressing(rollCostPerDressing, machiningCharge);

    // Calculate per MT costs
    const rollCostPerMT = RollCalculations.calculateRollCostPerMT(rollCostPerDressing, productionTotal);
    const machiningChargePerMT = RollCalculations.calculateMachiningChargePerMT(machiningCharge, productionTotal);
    const totalCostPerMT = RollCalculations.calculateTotalCostPerMT(totalCostPerDressing, productionTotal);

    // Calculate weight metrics
    const weightPerDressing = RollCalculations.calculateWeightPerDressing(reduceDia, consumptionPerMm);
    const weightCostPerDressing = RollCalculations.calculateWeightCostPerDressing(costPerKg, consumptionPerMm, reduceDia);
    const weightCostPerMT = RollCalculations.calculateWeightCostPerMT(weightCostPerDressing, productionTotal);
    const weightConsumptionPerMT = RollCalculations.calculateWeightConsumptionPerMT(weightPerDressing, productionTotal);

    // Count passes
    const totalPasses = noOfPass;
    const usedPasses = RollCalculations.countUsedPasses(passes);
    const rejectedPasses = RollCalculations.countRejectedPasses(passes);
    const unusedPasses = RollCalculations.countUnusedPasses(totalPasses, usedPasses, rejectedPasses);

    return {
      workingDia,
      reduceDia,
      resetWorkDia: dressingResetWorkDia,
      productionTotal,
      rollCostPerDressing,
      machiningCharge,
      totalCostPerDressing,
      rollCostPerMT,
      machiningChargePerMT,
      totalCostPerMT,
      weightPerDressing,
      weightCostPerDressing,
      weightCostPerMT,
      weightConsumptionPerMT,
      usedPasses,
      rejectedPasses,
      unusedPasses
    };
  }
};

export default RollCalculations;
