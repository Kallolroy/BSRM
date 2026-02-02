const fs = require('fs');
const path = require('path');

// Load the data
const data = require('./src/data/rollHistoryData.json');

console.log('═══════════════════════════════════════════════════════');
console.log('   COMPREHENSIVE DATA VERIFICATION');
console.log('═══════════════════════════════════════════════════════\n');

let issuesFound = [];
let warningsFound = [];

// Define expected fields
const requiredFields = [
  'setNo', 'stand', 'topRollNo', 'bottomRollNo', 'manufacturer',
  'rollBDMax', 'workingDia', 'collarDiaTop', 'collarDiaBottom', 'rollDiaMin',
  'topRollPrice', 'bottomRollPrice', 'totalPrice', 'noOfPass',
  'avgDressingAmount', 'avgPassLife', 'costPerKg', 'rollCostPerMmBarrelDia',
  'section', 'product', 'initialCollarDia', 'templateNo',
  'barrelLength', 'totalLength', 'rollWeightTop', 'rollWeightBottom',
  'totalWeight', 'rollQuality', 'machiningChargeFirst', 'machiningChargeRegular'
];

// Check 1: Missing or null fields
console.log('✓ Checking for missing or null fields...');
data.forEach((record, index) => {
  requiredFields.forEach(field => {
    if (record[field] === null || record[field] === undefined) {
      issuesFound.push(`Record ${record.setNo}: Missing or null field '${field}'`);
    }
    if (typeof record[field] === 'string' && record[field].trim() === '') {
      warningsFound.push(`Record ${record.setNo}: Empty string for field '${field}'`);
    }
  });
});

// Check 2: Verify calculations
console.log('✓ Verifying calculations...');
data.forEach(record => {
  // Verify total price = top + bottom
  const calculatedTotalPrice = (record.topRollPrice || 0) + (record.bottomRollPrice || 0);
  if (Math.abs(calculatedTotalPrice - record.totalPrice) > 0.01) {
    issuesFound.push(
      `${record.setNo}: Total price mismatch. ` +
      `Expected ${calculatedTotalPrice}, got ${record.totalPrice}`
    );
  }

  // Verify total weight = top + bottom
  const calculatedTotalWeight = (record.rollWeightTop || 0) + (record.rollWeightBottom || 0);
  if (Math.abs(calculatedTotalWeight - record.totalWeight) > 0.01) {
    issuesFound.push(
      `${record.setNo}: Total weight mismatch. ` +
      `Expected ${calculatedTotalWeight}, got ${record.totalWeight}`
    );
  }

  // Verify cost per kg = total price / total weight
  if (record.totalWeight > 0) {
    const calculatedCostPerKg = record.totalPrice / record.totalWeight;
    if (Math.abs(calculatedCostPerKg - record.costPerKg) > 0.5) {
      issuesFound.push(
        `${record.setNo}: Cost per kg mismatch. ` +
        `Expected ${calculatedCostPerKg.toFixed(2)}, got ${record.costPerKg}`
      );
    }
  }

  // Verify roll cost per mm barrel diameter
  const workingDia = record.workingDia || 0;
  if (workingDia > 0) {
    const calculatedRollCostPerMm = record.totalPrice / workingDia;
    if (Math.abs(calculatedRollCostPerMm - record.rollCostPerMmBarrelDia) > 1) {
      warningsFound.push(
        `${record.setNo}: Roll cost per mm may be off. ` +
        `Expected ${calculatedRollCostPerMm.toFixed(2)}, got ${record.rollCostPerMmBarrelDia}`
      );
    }
  }

  // Check for logical inconsistencies
  if (record.collarDiaTop < record.rollDiaMin) {
    issuesFound.push(`${record.setNo}: Collar dia top (${record.collarDiaTop}) < Roll dia min (${record.rollDiaMin})`);
  }
  if (record.collarDiaBottom < record.rollDiaMin) {
    issuesFound.push(`${record.setNo}: Collar dia bottom (${record.collarDiaBottom}) < Roll dia min (${record.rollDiaMin})`);
  }
  if (record.rollBDMax < record.workingDia) {
    warningsFound.push(`${record.setNo}: Roll B/D max (${record.rollBDMax}) < Working dia (${record.workingDia})`);
  }
});

// Check 3: Data ranges and reasonableness
console.log('✓ Checking data ranges...');
data.forEach(record => {
  // Price checks
  if (record.topRollPrice <= 0 || record.bottomRollPrice <= 0) {
    issuesFound.push(`${record.setNo}: Invalid roll prices (must be > 0)`);
  }
  if (record.topRollPrice > 10000000 || record.bottomRollPrice > 10000000) {
    warningsFound.push(`${record.setNo}: Unusually high roll price (> 10M)`);
  }

  // Weight checks
  if (record.rollWeightTop <= 0 || record.rollWeightBottom <= 0) {
    issuesFound.push(`${record.setNo}: Invalid roll weights (must be > 0)`);
  }
  if (record.rollWeightTop > 5000 || record.rollWeightBottom > 5000) {
    warningsFound.push(`${record.setNo}: Unusually high roll weight (> 5000 kg)`);
  }

  // Diameter checks
  if (record.workingDia <= 0 || record.workingDia > 200) {
    warningsFound.push(`${record.setNo}: Working diameter out of expected range (0-200mm)`);
  }

  // Pass checks
  if (record.noOfPass <= 0) {
    issuesFound.push(`${record.setNo}: Number of passes must be > 0`);
  }
  if (record.avgPassLife <= 0) {
    issuesFound.push(`${record.setNo}: Average pass life must be > 0`);
  }
  if (record.avgDressingAmount <= 0) {
    issuesFound.push(`${record.setNo}: Average dressing amount must be > 0`);
  }
});

// Check 4: Duplicate set numbers
console.log('✓ Checking for duplicate set numbers...');
const setNos = data.map(d => d.setNo);
const duplicates = setNos.filter((item, index) => setNos.indexOf(item) !== index);
if (duplicates.length > 0) {
  issuesFound.push(`Duplicate set numbers found: ${[...new Set(duplicates)].join(', ')}`);
}

// Check 5: Verify manufacturer names consistency
console.log('✓ Checking manufacturer consistency...');
const manufacturers = [...new Set(data.map(d => d.manufacturer))];
const manufacturerVariants = {};
manufacturers.forEach(mfg => {
  const normalized = mfg.toLowerCase().trim();
  if (!manufacturerVariants[normalized]) {
    manufacturerVariants[normalized] = [];
  }
  manufacturerVariants[normalized].push(mfg);
});

Object.entries(manufacturerVariants).forEach(([normalized, variants]) => {
  if (variants.length > 1) {
    warningsFound.push(`Manufacturer name variants: ${variants.join(', ')} (should be standardized)`);
  }
});

// Check 6: CSV data verification - re-check against one CSV file
console.log('✓ Spot-checking against original CSV data...');
try {
  const mw715Path = 'c:\\Projects\\Pulok\\RnD\\Roll\\roll_hisotory_data\\MW-715.csv';
  if (fs.existsSync(mw715Path)) {
    const csvContent = fs.readFileSync(mw715Path, 'utf-8');
    const record715 = data.find(d => d.setNo === 'MW-715');
    
    if (record715) {
      // Check key values from CSV
      if (!csvContent.includes('ZK2-380481-13')) {
        issuesFound.push('MW-715: Top roll number mismatch with CSV');
      }
      if (!csvContent.includes('ZK2-380481-16')) {
        issuesFound.push('MW-715: Bottom roll number mismatch with CSV');
      }
      if (!csvContent.includes('135575')) {
        warningsFound.push('MW-715: Price values may not match CSV exactly');
      }
    }
  }
} catch (e) {
  warningsFound.push('Could not verify against CSV files: ' + e.message);
}

// Display results
console.log('\n═══════════════════════════════════════════════════════');
console.log('   VERIFICATION RESULTS');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`Total Records Checked: ${data.length}`);
console.log(`Total Fields per Record: ${requiredFields.length}\n`);

if (issuesFound.length === 0 && warningsFound.length === 0) {
  console.log('✅ NO ISSUES FOUND - All data is valid!\n');
} else {
  if (issuesFound.length > 0) {
    console.log(`❌ CRITICAL ISSUES FOUND: ${issuesFound.length}\n`);
    issuesFound.forEach((issue, i) => {
      console.log(`  ${i + 1}. ${issue}`);
    });
    console.log('');
  } else {
    console.log('✅ No critical issues found\n');
  }

  if (warningsFound.length > 0) {
    console.log(`⚠️  WARNINGS: ${warningsFound.length}\n`);
    warningsFound.slice(0, 10).forEach((warning, i) => {
      console.log(`  ${i + 1}. ${warning}`);
    });
    if (warningsFound.length > 10) {
      console.log(`  ... and ${warningsFound.length - 10} more warnings`);
    }
    console.log('');
  }
}

// Summary statistics
console.log('═══════════════════════════════════════════════════════');
console.log('   DATA SUMMARY');
console.log('═══════════════════════════════════════════════════════\n');

const totalInvestment = data.reduce((sum, d) => sum + (d.totalPrice || 0), 0);
const avgWorkingLife = data.reduce((sum, d) => sum + (d.avgPassLife || 0), 0) / data.length;
const totalWeight = data.reduce((sum, d) => sum + (d.totalWeight || 0), 0);

console.log(`Total Investment: ${totalInvestment.toLocaleString()} Tk`);
console.log(`Average Pass Life: ${avgWorkingLife.toFixed(0)} MT`);
console.log(`Total Roll Weight: ${totalWeight.toFixed(0)} Kg`);
console.log(`Total Set Numbers: ${[...new Set(data.map(d => d.setNo))].length}`);

console.log('\n═══════════════════════════════════════════════════════\n');

// Exit with error code if critical issues found
if (issuesFound.length > 0) {
  process.exit(1);
}
