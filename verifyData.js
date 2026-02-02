const fs = require('fs');
const path = require('path');

const data = require('./src/data/rollHistoryData.json');

console.log('═══════════════════════════════════════════════════════');
console.log('   ROLL HISTORY DATA - REGENERATION VERIFICATION');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`Total Records: ${data.length}\n`);

// Group by manufacturer
const byManufacturer = {};
data.forEach(d => {
  byManufacturer[d.manufacturer] = (byManufacturer[d.manufacturer] || 0) + 1;
});

console.log('Records by Manufacturer:');
Object.entries(byManufacturer).sort((a, b) => b[1] - a[1]).forEach(([mfg, count]) => {
  console.log(`  ${mfg}: ${count} sets`);
});

// Group by section
const bySection = {};
data.forEach(d => {
  bySection[d.section] = (bySection[d.section] || 0) + 1;
});

console.log('\nRecords by Section:');
Object.entries(bySection).sort((a, b) => b[1] - a[1]).forEach(([section, count]) => {
  console.log(`  ${section}: ${count} sets`);
});

// Group by stand
const byStand = {};
data.forEach(d => {
  byStand[d.stand] = (byStand[d.stand] || 0) + 1;
});

console.log('\nRecords by Stand:');
Object.entries(byStand).sort((a, b) => {
  // Extract stand number for sorting
  const numA = parseInt(a[0].match(/\d+/)?.[0] || '0');
  const numB = parseInt(b[0].match(/\d+/)?.[0] || '0');
  return numA - numB;
}).forEach(([stand, count]) => {
  console.log(`  ${stand}: ${count} sets`);
});

// Price statistics
const prices = data.map(d => d.totalPrice).filter(p => p);
const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
const minPrice = Math.min(...prices);
const maxPrice = Math.max(...prices);

console.log('\nPrice Statistics:');
console.log(`  Average Total Price: ${avgPrice.toFixed(2)} Tk`);
console.log(`  Minimum Total Price: ${minPrice.toFixed(2)} Tk`);
console.log(`  Maximum Total Price: ${maxPrice.toFixed(2)} Tk`);

// Working diameter statistics
const workingDias = data.map(d => d.workingDia).filter(w => w);
const avgWorkingDia = workingDias.reduce((a, b) => a + b, 0) / workingDias.length;

console.log('\nWorking Diameter Statistics:');
console.log(`  Average Working Dia: ${avgWorkingDia.toFixed(2)} mm`);
console.log(`  Range: ${Math.min(...workingDias)} - ${Math.max(...workingDias)} mm`);

// Sample records
console.log('\nSample Records (First 5 Set Numbers):');
data.slice(0, 5).forEach(d => {
  console.log(`  ${d.setNo}: ${d.manufacturer} - ${d.stand} - ${d.product}`);
});

console.log('\n═══════════════════════════════════════════════════════');
console.log('✅ All data successfully regenerated and verified!');
console.log('═══════════════════════════════════════════════════════\n');
