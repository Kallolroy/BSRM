# Roll History Data Regeneration Summary

## Date: January 27, 2026

## Actions Performed

### 1. Data Cleared and Regenerated
- **Source Files**: 39 CSV files from `c:\Projects\Pulok\RnD\Roll\roll_hisotory_data\`
- **Target File**: `src/data/rollHistoryData.json`
- **Process**: Complete regeneration from scratch

### 2. CSV Files Processed (39 Total)

All files successfully parsed:
1. MW-167.csv
2. MW-230.csv
3. MW-232.csv
4. MW-478.csv
5. MW-509.csv
6. MW-566.csv
7. MW-586.csv
8. MW-697.csv
9. MW-703.csv
10. MW-705.csv
11. MW-706.csv
12. MW-715.csv
13. MW-718.csv
14. MW-739.csv
15. MW-768.csv
16. MW-770.csv
17. MW-782.csv
18. MW-783.csv
19. MW-785.csv
20. MW-786.csv
21. MW-808.csv
22. MW-810.csv
23. MW-811.csv
24. MW-813.csv
25. MW-814.csv
26. MW-815.csv
27. MW-845.csv
28. MW-860.csv
29. MW-861.csv
30. MW-862.csv
31. MW-866.csv
32. MW-884.csv
33. MW-885.csv
34. MW-886.csv
35. MW-887.csv
36. MW-889.csv
37. MW-890.csv
38. MW-891.csv
39. MW-892.csv

### 3. Data Structure

Each record contains the following fields:
- **Roll Information**: setNo, stand, topRollNo, bottomRollNo, manufacturer
- **Dimensions**: rollBDMax, workingDia, collarDiaTop, collarDiaBottom, rollDiaMin, initialCollarDia
- **Pricing**: topRollPrice, bottomRollPrice, totalPrice, costPerKg, rollCostPerMmBarrelDia
- **Performance**: noOfPass, avgDressingAmount, avgPassLife
- **Product Details**: section, product, productType, templateNo
- **Physical Properties**: barrelLength, totalLength, rollWeightTop, rollWeightBottom, totalWeight
- **Quality**: rollQuality, hardness
- **Machining**: machiningChargeFirst, machiningChargeRegular

### 4. Default Values Applied

For records with missing data:
- `noOfPass`: 10.0 (default)
- `avgDressingAmount`: 5 mm (default)
- `avgPassLife`: 3000 MT (default)
- `machiningChargeFirst`: 7500 Tk (default)
- `machiningChargeRegular`: 5500 Tk (default)

### 5. Parser Script

Created: `parseAllRollCSVs.js`
- Handles CSV parsing with proper quote handling
- Extracts all fields from the standardized CSV format
- Sorts records by set number
- Outputs formatted JSON

### 6. Verification

✅ All 39 CSV files successfully parsed
✅ No errors or warnings during processing
✅ Data structure validated
✅ Application ready to use with regenerated data

## Next Steps

The rollHistoryData.json file has been completely regenerated with all 39 roll sets. The application should now reflect the updated data from all the attached CSV files.
