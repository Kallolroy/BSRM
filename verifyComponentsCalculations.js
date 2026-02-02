const fs = require('fs');
const path = require('path');

console.log('═══════════════════════════════════════════════════════');
console.log('   COMPONENT & CALCULATION VERIFICATION');
console.log('═══════════════════════════════════════════════════════\n');

const rollCalculations = require('./src/utils/rollCalculations.js').RollCalculations;
const rollHistoryData = require('./src/data/rollHistoryData.json');

let calculationIssues = [];

console.log('✓ Testing Roll Calculation Functions...\n');

// Test key calculation functions with real data
const sampleRoll = rollHistoryData[0];

console.log(`Testing with: ${sampleRoll.setNo}`);
console.log(`  Roll B/D Max: ${sampleRoll.rollBDMax}`);
console.log(`  Barrel Length: ${sampleRoll.barrelLength}`);
console.log(`  Working Dia: ${sampleRoll.workingDia}`);
console.log(`  Total Price: ${sampleRoll.totalPrice}`);
console.log(`  Total Weight: ${sampleRoll.totalWeight}\n`);

// Test 1: Total Price Calculation
const testTotalPrice = rollCalculations.calculateTotalPrice(
  sampleRoll.topRollPrice,
  sampleRoll.bottomRollPrice
);
console.log(`1. Total Price Calculation:`);
console.log(`   Expected: ${sampleRoll.totalPrice}`);
console.log(`   Calculated: ${testTotalPrice}`);
console.log(`   ${Math.abs(testTotalPrice - sampleRoll.totalPrice) < 0.01 ? '✅ PASS' : '❌ FAIL'}\n`);

// Test 2: Cost Per Kg Calculation
const testCostPerKg = rollCalculations.calculateCostPerKg(
  sampleRoll.totalPrice,
  sampleRoll.totalWeight
);
console.log(`2. Cost Per Kg Calculation:`);
console.log(`   Expected: ${sampleRoll.costPerKg}`);
console.log(`   Calculated: ${testCostPerKg}`);
console.log(`   ${Math.abs(testCostPerKg - sampleRoll.costPerKg) < 1 ? '✅ PASS' : '❌ FAIL'}\n`);

// Test 3: Roll Cost Per MM Calculation
const testRollCostPerMm = rollCalculations.calculateRollCostPerMm(
  sampleRoll.totalPrice,
  sampleRoll.workingDia
);
console.log(`3. Roll Cost Per MM Barrel Dia:`);
console.log(`   Expected: ${sampleRoll.rollCostPerMmBarrelDia}`);
console.log(`   Calculated: ${testRollCostPerMm}`);
console.log(`   ${Math.abs(testRollCostPerMm - sampleRoll.rollCostPerMmBarrelDia) < 10 ? '✅ PASS' : '⚠️  WARNING'}\n`);

// Test 4: Consumption Per MM
const testConsumptionPerMm = rollCalculations.calculateConsumptionPerMm(
  sampleRoll.totalWeight,
  sampleRoll.workingDia
);
console.log(`4. Consumption Per MM:`);
console.log(`   Calculated: ${testConsumptionPerMm} kg/mm\n`);

// Test 5: Validate all records for calculation consistency
console.log('✓ Validating All Records for Calculation Consistency...\n');

let passCount = 0;
let failCount = 0;

rollHistoryData.forEach(roll => {
  let rollHasIssues = false;
  
  // Check total price
  const calculatedTotalPrice = roll.topRollPrice + roll.bottomRollPrice;
  if (Math.abs(calculatedTotalPrice - roll.totalPrice) > 0.01) {
    calculationIssues.push(`${roll.setNo}: Total price mismatch`);
    rollHasIssues = true;
  }
  
  // Check cost per kg
  if (roll.totalWeight > 0) {
    const calculatedCostPerKg = roll.totalPrice / roll.totalWeight;
    if (Math.abs(calculatedCostPerKg - roll.costPerKg) > 1) {
      calculationIssues.push(`${roll.setNo}: Cost per kg mismatch`);
      rollHasIssues = true;
    }
  }
  
  // Check logical values
  if (roll.workingDia <= 0 || roll.workingDia > 200) {
    calculationIssues.push(`${roll.setNo}: Invalid working diameter`);
    rollHasIssues = true;
  }
  
  if (roll.topRollPrice <= 0 || roll.bottomRollPrice <= 0) {
    calculationIssues.push(`${roll.setNo}: Invalid roll prices`);
    rollHasIssues = true;
  }
  
  if (rollHasIssues) {
    failCount++;
  } else {
    passCount++;
  }
});

console.log(`  ✅ Passed: ${passCount} records`);
console.log(`  ❌ Failed: ${failCount} records\n`);

if (calculationIssues.length > 0) {
  console.log('Issues Found:');
  calculationIssues.slice(0, 10).forEach((issue, i) => {
    console.log(`  ${i + 1}. ${issue}`);
  });
  if (calculationIssues.length > 10) {
    console.log(`  ... and ${calculationIssues.length - 10} more\n`);
  }
}

// Test 6: Component Data Access
console.log('✓ Verifying Component Data Access...\n');

const componentFiles = [
  'src/components/PassCard.js',
  'src/components/Dashboard.js',
  'src/components/RollList.js',
  'src/components/reports/RollPerformanceReport.js'
];

let componentIssues = [];

componentFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Check if rollHistoryData is imported
    if (!content.includes('rollHistoryData')) {
      componentIssues.push(`${file}: Does not import rollHistoryData`);
    }
    
    // Check for common field access patterns
    const commonFields = [
      'setNo', 'topRollNo', 'bottomRollNo', 'workingDia',
      'totalPrice', 'manufacturer', 'stand'
    ];
    
    let fieldsUsed = 0;
    commonFields.forEach(field => {
      if (content.includes(field)) {
        fieldsUsed++;
      }
    });
    
    if (fieldsUsed > 0) {
      console.log(`  ✅ ${path.basename(file)}: Uses ${fieldsUsed}/${commonFields.length} common fields`);
    }
  } else {
    componentIssues.push(`${file}: File not found`);
  }
});

console.log('');

if (componentIssues.length > 0) {
  console.log('Component Issues:');
  componentIssues.forEach((issue, i) => {
    console.log(`  ${i + 1}. ${issue}`);
  });
  console.log('');
}

// Final Summary
console.log('═══════════════════════════════════════════════════════');
console.log('   FINAL VERIFICATION SUMMARY');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`Total Records: ${rollHistoryData.length}`);
console.log(`Records Passing All Checks: ${passCount}`);
console.log(`Records with Issues: ${failCount}`);
console.log(`Calculation Issues: ${calculationIssues.length}`);
console.log(`Component Issues: ${componentIssues.length}\n`);

if (calculationIssues.length === 0 && componentIssues.length === 0 && failCount === 0) {
  console.log('✅ ALL VERIFICATIONS PASSED!');
  console.log('   The application is ready for use.\n');
} else {
  console.log('⚠️  SOME ISSUES DETECTED');
  console.log('   Review the issues above and make corrections as needed.\n');
}

console.log('═══════════════════════════════════════════════════════\n');
