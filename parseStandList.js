const fs = require('fs');

const csvPath = 'C:\\Projects\\Pulok\\RnD\\Roll\\stand_list.csv';
const outputPath = './src/data/standList.json';

const content = fs.readFileSync(csvPath, 'utf-8');
const lines = content.split('\n').filter(line => line.trim());

console.log('Total lines:', lines.length);

// Function to parse CSV line handling quoted fields
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      // Toggle quote state
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      // End of field
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  // Push last field
  result.push(current.trim());
  
  return result;
}

const header = parseCSVLine(lines[0]);
console.log('Columns:', header.length);

const data = [];

for (let i = 1; i < lines.length; i++) {
  const line = lines[i].trim();
  if (!line) continue;
  
  const values = parseCSVLine(line);
  
  // Skip if the row doesn't have enough columns (CSV has 28 columns with first empty)
  if (values.length < 28) {
    console.log(`Skipping line ${i + 1}: insufficient columns (${values.length})`);
    continue;
  }
  
  // CSV has an empty first column, so shift indices by 1
  const record = {
    slNo: values[0]?.trim() || (i).toString(),
    stdType: values[1]?.trim() || '',
    standNo: values[2]?.trim() || '',
    setNo: values[3]?.trim() || '',
    templateNo: values[4]?.trim() || '',
    noOfPass: values[5]?.trim() || '',
    neckWeight: values[6]?.trim() || '',
    topRollPrice: values[7]?.trim() || '',
    bottomRollPrice: values[8]?.trim() || '',
    totalPrice: values[9]?.trim() || '',
    manufacturer: values[10]?.trim() || '',
    section: values[11]?.trim() || '',
    productName: values[12]?.trim() || '',
    productSize: values[13]?.trim() || '',
    rollPosition: values[14]?.trim() || '',
    maxDia: values[15]?.trim() || '',
    minimumDia: values[16]?.trim() || '',
    currentDia: values[17]?.trim() || '',
    workingDia: values[18]?.trim() || '',
    budgetedDressingAmount: values[19]?.trim() || '',
    actualAvgDressingAmount: values[20]?.trim() || '',
    budgetAvgPassLife: values[21]?.trim() || '',
    avgPassLife: values[22]?.trim() || '',
    balanceRollLife: values[23]?.trim() || '',
    balanceRollValue: values[24]?.trim() || '',
    productionBalanceRollLife: values[25]?.trim() || '',
    rollCostPerMT: values[26]?.trim() || ''
  };
  
  // Skip records with invalid stand type or stand number
  if (!record.stdType || !record.standNo || record.stdType.includes('"')) {
    console.log(`Skipping line ${i + 1}: invalid stand type (${record.stdType}) or stand number (${record.standNo})`);
    continue;
  }
  
  data.push(record);
}

console.log('Parsed records:', data.length);

// Remove duplicates based on stand, set, and position
const seen = new Set();
const unique = data.filter(item => {
  const key = `${item.standNo}|${item.setNo}|${item.rollPosition}`;
  if (seen.has(key)) {
    console.log('Removing duplicate:', item.standNo, item.setNo, item.rollPosition);
    return false;
  }
  seen.add(key);
  return true;
});

console.log('After deduplication:', unique.length);

fs.writeFileSync(outputPath, JSON.stringify(unique, null, 2));
console.log('File saved to:', outputPath);
