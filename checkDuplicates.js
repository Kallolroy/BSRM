const data = require('./src/data/standList.json');

const byStandSet = {};
data.forEach(item => {
  const key = item.standNo + '|' + item.setNo;
  if (!byStandSet[key]) byStandSet[key] = [];
  byStandSet[key].push(item);
});

const dups = Object.entries(byStandSet).filter(([k, v]) => v.length > 1);
console.log('Total duplicate combinations:', dups.length);

dups.slice(0, 5).forEach(([key, items]) => {
  const [stand, set] = key.split('|');
  console.log('\nStand:', stand, '| Set:', set, '(' + items.length + ' records)');
  items.forEach((item, i) => {
    console.log('  ' + (i+1) + '. Template:', item.templateNo, '| Product:', item.productName, '| Position:', item.rollPosition);
  });
});
