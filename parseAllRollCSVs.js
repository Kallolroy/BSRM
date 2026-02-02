const fs = require('fs');
const path = require('path');

// List of all CSV files to process
const csvFiles = [
  'MW-715.csv', 'MW-706.csv', 'MW-705.csv', 'MW-815.csv', 'MW-814.csv',
  'MW-885.csv', 'MW-866.csv', 'MW-232.csv', 'MW-884.csv', 'MW-566.csv',
  'MW-509.csv', 'MW-887.csv', 'MW-786.csv', 'MW-230.csv', 'MW-886.csv',
  'MW-785.csv', 'MW-478.csv', 'MW-167.csv', 'MW-586.csv', 'MW-810.csv',
  'MW-889.csv', 'MW-739.csv', 'MW-861.csv', 'MW-808.csv', 'MW-890.csv',
  'MW-862.csv', 'MW-768.csv', 'MW-770.csv', 'MW-811.csv', 'MW-845.csv',
  'MW-892.csv', 'MW-697.csv', 'MW-860.csv', 'MW-891.csv', 'MW-813.csv',
  'MW-782.csv', 'MW-783.csv', 'MW-718.csv', 'MW-703.csv'
];

const csvDirectory = 'c:\\Projects\\Pulok\\RnD\\Roll\\roll_hisotory_data';

function parseCSVLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];
    
    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current.trim());
  return values;
}

function parseValue(str) {
  if (!str || str === '') return null;
  const num = parseFloat(str);
  return isNaN(num) ? str : num;
}

function parseRollCSV(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n').map(line => line.trim()).filter(line => line);
    
    if (lines.length < 8) {
      console.error(`File ${filePath} has insufficient data`);
      return null;
    }

    const data = {};
    
    // Parse each line
    lines.forEach((line, index) => {
      const values = parseCSVLine(line);
      
      if (index === 0) {
        // Line 1: Roll details - extract fields by finding the right values
        data.rollBDMax = parseValue(values[3]);
        data.workingDia = parseValue(values[5]);
        data.rollDiaMin = parseValue(values[6]);
        data.topRollPrice = parseValue(values[8]);
        data.noOfPass = parseValue(values[10]);
      } else if (index === 1) {
        // Line 2: Top Roll No
        data.topRollNo = values[1];
        data.manufacturer = values[2];
        if (values.length > 3) data.rollBDMax = parseValue(values[3]) || data.rollBDMax;
        data.collarDiaTop = parseValue(values[5]);
        data.rollDiaMin = parseValue(values[6]) || data.rollDiaMin;
        data.bottomRollPrice = parseValue(values[8]);
        data.avgDressingAmount = parseValue(values[10]);
      } else if (index === 2) {
        // Line 3: Bottom Roll No
        data.bottomRollNo = values[1];
        if (values.length > 2 && values[2]) data.manufacturer = values[2] || data.manufacturer;
        if (values.length > 3) data.rollBDMax = parseValue(values[3]) || data.rollBDMax;
        data.collarDiaBottom = parseValue(values[5]);
        data.rollDiaMin = parseValue(values[6]) || data.rollDiaMin;
        data.totalPrice = parseValue(values[8]);
        data.avgPassLife = parseValue(values[10]);
      } else if (index === 3) {
        // Line 4: Section
        data.section = values[1];
        data.product = values[3];
        data.initialCollarDia = parseValue(values[5]);
        data.workingDia = parseValue(values[6]) || data.workingDia;
        data.costPerKg = parseValue(values[8]);
      } else if (index === 4) {
        // Line 5: Additional info
        data.productType = values[1];
        data.templateNo = values[3];
        data.barrelLength = parseValue(values[4]);
        data.totalLength = parseValue(values[5]);
        data.rollCostPerMmBarrelDia = parseValue(values[8]);
      } else if (index === 5) {
        // Line 6: Stand No
        data.stand = values[1];
        data.templateNo = values[2] || data.templateNo;
        data.barrelLength = parseValue(values[3]) || data.barrelLength;
        data.totalLength = parseValue(values[4]) || data.totalLength;
        data.rollWeightTop = parseValue(values[7]);
      } else if (index === 6) {
        // Line 7: Set No
        data.setNo = values[1];
        data.machiningChargeFirst = parseValue(values[4]) || 7500;
        data.rollWeightBottom = parseValue(values[7]);
      } else if (index === 7) {
        // Line 8: Roll Quality
        data.rollQuality = values[1];
        data.hardness = values[2];
        data.machiningChargeRegular = parseValue(values[4]) || 5500;
        data.totalWeight = parseValue(values[7]);
      }
    });
    
    // Post-processing and validation
    
    // Ensure noOfPass, avgDressingAmount, avgPassLife are from CSV or use defaults
    if (!data.noOfPass || data.noOfPass === 0) {
      data.noOfPass = 10.0;
    }
    if (!data.avgDressingAmount || data.avgDressingAmount === 0) {
      data.avgDressingAmount = 5;
    }
    if (!data.avgPassLife || data.avgPassLife === 0) {
      data.avgPassLife = 3000;
    }
    
    // Recalculate and fix totalPrice if needed
    const calculatedTotalPrice = (data.topRollPrice || 0) + (data.bottomRollPrice || 0);
    if (data.totalPrice && Math.abs(calculatedTotalPrice - data.totalPrice) > 1) {
      console.log(`  ⚠️  ${data.setNo}: Correcting total price from ${data.totalPrice} to ${calculatedTotalPrice}`);
      data.totalPrice = calculatedTotalPrice;
    }
    
    // Keep totalWeight from CSV if it exists, otherwise calculate
    // Note: CSV values may have rounding differences (±1 kg is acceptable)
    if (!data.totalWeight || data.totalWeight === 0) {
      const calculatedTotalWeight = (data.rollWeightTop || 0) + (data.rollWeightBottom || 0);
      data.totalWeight = calculatedTotalWeight;
    }
    
    // Recalculate cost per kg
    if (data.totalWeight && data.totalWeight > 0) {
      data.costPerKg = parseFloat((data.totalPrice / data.totalWeight).toFixed(1));
    }
    
    // Ensure manufacturer is not empty
    if (!data.manufacturer || data.manufacturer.trim() === '') {
      data.manufacturer = 'Unknown';
      console.log(`  ⚠️  ${data.setNo}: Manufacturer missing, set to 'Unknown'`);
    }
    
    // Normalize manufacturer names
    const manufacturerMap = {
      'SINOSTEEL': 'Sinosteel',
      'CAMET': 'Camet',
      '3T': '3T'
    };
    if (manufacturerMap[data.manufacturer]) {
      data.manufacturer = manufacturerMap[data.manufacturer];
    }
    
    // Ensure rollQuality is not empty
    if (!data.rollQuality || data.rollQuality.trim() === '') {
      data.rollQuality = 'SGA';
    }

    // Extract set number from filename if not found
    if (!data.setNo) {
      const match = path.basename(filePath, '.csv').match(/MW-\d+/);
      data.setNo = match ? match[0] : path.basename(filePath, '.csv');
    }

    return data;
  } catch (error) {
    console.error(`Error parsing ${filePath}:`, error.message);
    return null;
  }
}

function main() {
  console.log('Starting to parse all CSV files...\n');
  
  const allData = [];
  
  csvFiles.forEach(filename => {
    const filePath = path.join(csvDirectory, filename);
    console.log(`Processing: ${filename}`);
    
    if (!fs.existsSync(filePath)) {
      console.error(`  ❌ File not found: ${filePath}`);
      return;
    }
    
    const data = parseRollCSV(filePath);
    if (data) {
      allData.push(data);
      console.log(`  ✅ Successfully parsed: ${data.setNo}`);
    } else {
      console.error(`  ❌ Failed to parse`);
    }
  });
  
  // Sort by set number
  allData.sort((a, b) => {
    const numA = parseInt(a.setNo.replace('MW-', ''));
    const numB = parseInt(b.setNo.replace('MW-', ''));
    return numA - numB;
  });
  
  // Write to rollHistoryData.json
  const outputPath = path.join(__dirname, 'src', 'data', 'rollHistoryData.json');
  fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2), 'utf-8');
  
  console.log(`\n✅ Successfully processed ${allData.length} files`);
  console.log(`📁 Output written to: ${outputPath}`);
  console.log(`\nSummary:`);
  console.log(`  Total records: ${allData.length}`);
  console.log(`  Set numbers: ${allData.map(d => d.setNo).join(', ')}`);
}

main();
