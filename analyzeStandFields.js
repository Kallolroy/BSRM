const data = require('./src/data/standList.json');

const fields = ['manufacturer', 'section', 'stdType', 'templateNo', 'noOfPass', 'neckWeight', 'rollPosition'];

fields.forEach(field => {
  const unique = [...new Set(data.map(d => d[field]).filter(Boolean))].sort();
  console.log(`\n${field.toUpperCase()} (${unique.length} unique values):`);
  
  if (unique.length <= 30) {
    unique.forEach(v => console.log('  - ' + v));
  } else {
    console.log('  Too many values (' + unique.length + '), showing first 20:');
    unique.slice(0, 20).forEach(v => console.log('  - ' + v));
  }
});

console.log('\n\n=== RECOMMENDATION ===');
console.log('Fields suitable for dropdown (< 30 unique values):');
fields.forEach(field => {
  const unique = [...new Set(data.map(d => d[field]).filter(Boolean))];
  if (unique.length <= 30) {
    console.log(`  - ${field}: ${unique.length} values`);
  }
});
