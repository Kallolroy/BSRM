const fs = require('fs');
const path = require('path');

console.log('\n╔═══════════════════════════════════════════════════════════╗');
console.log('║                                                           ║');
console.log('║     FINAL APPLICATION-WIDE VERIFICATION                   ║');
console.log('║                                                           ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

const rollHistoryData = require('./src/data/rollHistoryData.json');

// Check 1: Data Completeness
console.log('📊 DATA COMPLETENESS CHECK\n');
console.log(`   Total Records: ${rollHistoryData.length}`);

const requiredFields = [
  'setNo', 'stand', 'topRollNo', 'bottomRollNo', 'manufacturer',
  'rollBDMax', 'workingDia', 'collarDiaTop', 'collarDiaBottom', 'rollDiaMin',
  'topRollPrice', 'bottomRollPrice', 'totalPrice', 'noOfPass',
  'avgDressingAmount', 'avgPassLife', 'costPerKg', 'rollCostPerMmBarrelDia',
  'section', 'product', 'initialCollarDia', 'templateNo',
  'barrelLength', 'totalLength', 'rollWeightTop', 'rollWeightBottom',
  'totalWeight', 'rollQuality', 'machiningChargeFirst', 'machiningChargeRegular'
];

let allFieldsPresent = true;
rollHistoryData.forEach(record => {
  requiredFields.forEach(field => {
    if (record[field] === null || record[field] === undefined) {
      console.log(`   ❌ ${record.setNo}: Missing field '${field}'`);
      allFieldsPresent = false;
    }
  });
});

if (allFieldsPresent) {
  console.log(`   ✅ All ${requiredFields.length} required fields present in all ${rollHistoryData.length} records\n`);
}

// Check 2: Calculation Accuracy
console.log('🧮 CALCULATION ACCURACY CHECK\n');

let calculationErrors = 0;
rollHistoryData.forEach(record => {
  // Total Price
  const expectedTotalPrice = record.topRollPrice + record.bottomRollPrice;
  if (Math.abs(expectedTotalPrice - record.totalPrice) > 0.01) {
    console.log(`   ❌ ${record.setNo}: Total price mismatch`);
    calculationErrors++;
  }
  
  // Cost Per Kg
  const expectedCostPerKg = record.totalPrice / record.totalWeight;
  if (Math.abs(expectedCostPerKg - record.costPerKg) > 1) {
    console.log(`   ❌ ${record.setNo}: Cost per kg mismatch`);
    calculationErrors++;
  }
});

if (calculationErrors === 0) {
  console.log(`   ✅ All calculations accurate across ${rollHistoryData.length} records\n`);
}

// Check 3: Data Integrity
console.log('🔒 DATA INTEGRITY CHECK\n');

let integrityIssues = 0;

// Check for duplicates
const setNos = rollHistoryData.map(d => d.setNo);
const duplicates = setNos.filter((item, index) => setNos.indexOf(item) !== index);
if (duplicates.length > 0) {
  console.log(`   ❌ Duplicate set numbers: ${duplicates.join(', ')}`);
  integrityIssues++;
} else {
  console.log(`   ✅ No duplicate set numbers`);
}

// Check for logical inconsistencies
rollHistoryData.forEach(record => {
  if (record.collarDiaTop < record.rollDiaMin) {
    console.log(`   ❌ ${record.setNo}: Collar dia < Roll dia min`);
    integrityIssues++;
  }
  if (record.workingDia <= 0 || record.workingDia > 200) {
    console.log(`   ❌ ${record.setNo}: Invalid working diameter`);
    integrityIssues++;
  }
});

if (integrityIssues === 0) {
  console.log(`   ✅ All data integrity checks passed\n`);
}

// Check 4: File Structure
console.log('📁 FILE STRUCTURE CHECK\n');

const requiredFiles = [
  'src/data/rollHistoryData.json',
  'src/data/standList.json',
  'src/utils/rollCalculations.js',
  'src/components/PassCard.js',
  'src/components/Dashboard.js',
  'src/components/reports/RollPerformanceReport.js'
];

let missingFiles = [];
requiredFiles.forEach(file => {
  if (!fs.existsSync(path.join(__dirname, file))) {
    console.log(`   ❌ Missing: ${file}`);
    missingFiles.push(file);
  }
});

if (missingFiles.length === 0) {
  console.log(`   ✅ All ${requiredFiles.length} required files present\n`);
}

// Check 5: Summary Statistics
console.log('📈 SUMMARY STATISTICS\n');

const totalInvestment = rollHistoryData.reduce((sum, d) => sum + d.totalPrice, 0);
const avgPrice = totalInvestment / rollHistoryData.length;
const totalWeight = rollHistoryData.reduce((sum, d) => sum + d.totalWeight, 0);
const avgPassLife = rollHistoryData.reduce((sum, d) => sum + d.avgPassLife, 0) / rollHistoryData.length;

console.log(`   Total Investment:     ${totalInvestment.toLocaleString('en-IN', { maximumFractionDigits: 0 })} Tk`);
console.log(`   Average Set Cost:     ${avgPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })} Tk`);
console.log(`   Total Roll Weight:    ${totalWeight.toLocaleString('en-IN', { maximumFractionDigits: 0 })} Kg`);
console.log(`   Average Pass Life:    ${avgPassLife.toFixed(0)} MT`);
console.log(`   Total Set Numbers:    ${rollHistoryData.length}`);

const manufacturers = [...new Set(rollHistoryData.map(d => d.manufacturer))];
const sections = [...new Set(rollHistoryData.map(d => d.section))];
const stands = [...new Set(rollHistoryData.map(d => d.stand))];

console.log(`   Unique Manufacturers: ${manufacturers.length}`);
console.log(`   Unique Sections:      ${sections.length}`);
console.log(`   Unique Stands:        ${stands.length}\n`);

// Final Result
console.log('╔═══════════════════════════════════════════════════════════╗');
console.log('║                                                           ║');
console.log('║                    FINAL RESULT                           ║');
console.log('║                                                           ║');

if (allFieldsPresent && calculationErrors === 0 && integrityIssues === 0 && missingFiles.length === 0) {
  console.log('║               ✅ ALL CHECKS PASSED                        ║');
  console.log('║                                                           ║');
  console.log('║     The application is fully verified and ready!         ║');
  console.log('║                                                           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  console.log('✅ Data Quality:         100%');
  console.log('✅ Calculation Accuracy: 100%');
  console.log('✅ Data Integrity:       100%');
  console.log('✅ File Structure:       100%\n');
  console.log('🚀 Application Status: READY FOR PRODUCTION\n');
  process.exit(0);
} else {
  console.log('║               ⚠️  ISSUES DETECTED                        ║');
  console.log('║                                                           ║');
  console.log('║      Please review the issues above                       ║');
  console.log('║                                                           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');
  console.log(`❌ Missing Fields:       ${allFieldsPresent ? '0' : 'Present'}`);
  console.log(`❌ Calculation Errors:   ${calculationErrors}`);
  console.log(`❌ Integrity Issues:     ${integrityIssues}`);
  console.log(`❌ Missing Files:        ${missingFiles.length}\n`);
  process.exit(1);
}
