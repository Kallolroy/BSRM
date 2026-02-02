# Roll Calculation Formulas - Quick Reference

## Weight Calculations

### Top Roll Weight
```
Formula: ((π × Roll B/D Max² (Top)) / 4) × 0.007854 × (Barrel Length / 1000 + M/C Change / Dress)

Variables:
- Roll B/D Max (Top): Maximum barrel diameter of top roll (mm)
- Barrel Length: Length of the barrel section (mm)
- M/C Change / Dress: Machine change per dressing value

Example:
- Roll B/D Max = 381 mm
- Barrel Length = 650 mm
- M/C Change / Dress = 5500
- Top Roll Weight = ((3.14159 × 381²) / 4) × 0.007854 × (650/1000 + 5500)
- Top Roll Weight ≈ 737 kg
```

### Bottom Roll Weight
```
Formula: ((π × Roll B/D Max² (Bottom)) / 4) × 0.007854 × (Barrel Length / 1000 + M/C Change / Dress)

Variables:
- Roll B/D Max (Bottom): Maximum barrel diameter of bottom roll (mm)
- Barrel Length: Length of the barrel section (mm)
- M/C Change / Dress: Machine change per dressing value

Example:
- Roll B/D Max = 381 mm
- Barrel Length = 650 mm
- M/C Change / Dress = 5500
- Bottom Roll Weight = ((3.14159 × 381²) / 4) × 0.007854 × (650/1000 + 5500)
- Bottom Roll Weight ≈ 737 kg
```

### Total Roll Weight
```
Formula: Top Roll Weight + Bottom Roll Weight

Example:
- Top Roll Weight = 737 kg
- Bottom Roll Weight = 737 kg
- Total Roll Weight = 737 + 737 = 1,474 kg
```

## Cost Calculations

### Total Roll Price
```
Formula: Top Roll Price + Bottom Roll Price

Variables:
- Top Roll Price: Purchase price of top roll (Tk.)
- Bottom Roll Price: Purchase price of bottom roll (Tk.)

Example:
- Top Roll Price = 327,675 Tk.
- Bottom Roll Price = 327,675 Tk.
- Total Roll Price = 327,675 + 327,675 = 655,350 Tk.
```

### Cost per kg
```
Formula: Total Roll Price / Total Roll Weight

Variables:
- Total Roll Price: Combined price of both rolls (Tk.)
- Total Roll Weight: Combined weight of both rolls (kg)

Example:
- Total Roll Price = 655,350 Tk.
- Total Roll Weight = 1,474 kg
- Cost per kg = 655,350 / 1,474 ≈ 444.6 Tk./kg
```

### Roll Cost per mm Barrel Diameter
```
Formula: Total Roll Price / Working Diameter

Variables:
- Total Roll Price: Combined price of both rolls (Tk.)
- Working Diameter: Usable diameter range (mm)

Example:
- Total Roll Price = 655,350 Tk.
- Working Diameter = 56 mm
- Roll Cost per mm = 655,350 / 56 ≈ 11,702.7 Tk./mm
```

## Dimension Calculations

### Working Diameter
```
Formula: Avg Collar Dia - Roll Dia Min

Where Avg Collar Dia = (Initial Collar Dia Top + Initial Collar Dia Bottom) / 2

Variables:
- Initial Collar Dia Top: Starting collar diameter of top roll (mm)
- Initial Collar Dia Bottom: Starting collar diameter of bottom roll (mm)
- Roll Dia Min: Minimum usable roll diameter (mm)

Example:
- Initial Collar Dia Top = 381 mm
- Initial Collar Dia Bottom = 381 mm
- Roll Dia Min = 325 mm
- Avg Collar Dia = (381 + 381) / 2 = 381 mm
- Working Diameter = 381 - 325 = 56 mm
```

### Consumption per mm
```
Formula: Total Roll Weight / Working Diameter

Variables:
- Total Roll Weight: Combined weight of both rolls (kg)
- Working Diameter: Usable diameter range (mm)

Example:
- Total Roll Weight = 1,474 kg
- Working Diameter = 56 mm
- Consumption per mm = 1,474 / 56 ≈ 26.32 kg/mm
```

## Constants Used

| Constant | Value | Description |
|----------|-------|-------------|
| π (Pi) | 3.14159 | Mathematical constant |
| Density Factor | 0.007854 | Steel density conversion factor |
| Default Neck Weight | 155 kg | Standard weight of roll necks/ends |
| Default M/C Change 1st Groove | 7,500 | First time machining charge |
| Default M/C Change/Dress | 5,500 | Regular dressing machining charge |
| Default Avg Dressing Amount | 3 mm | Standard material removal per dressing |
| Default Avg Pass Life | 2,000 MT | Expected production per pass |
| Default Min Roll Diameter | 325 mm | Standard minimum usable diameter |

## Usage Notes

### Important Considerations
1. **Units**: Ensure consistent units throughout calculations
   - Lengths: millimeters (mm)
   - Weights: kilograms (kg)
   - Prices: Taka (Tk.)
   - Production: Metric Tons (MT)

2. **Barrel Length Conversion**: Divide by 1000 to convert mm to meters in weight formulas

3. **M/C Change / Dress**: This value significantly affects roll weight calculations
   - Default: 5,500
   - First groove: 7,500
   - Adjust based on actual machining requirements

4. **Working Diameter**: Critical for all consumption calculations
   - Represents usable life of the roll
   - Smaller working diameter = shorter roll life

### Validation Rules
- All diameter values must be positive numbers
- Roll B/D Max ≥ Roll Dia Min
- Initial Collar Dia must be ≥ Roll Dia Min
- Prices must be non-negative
- Working Diameter must be > 0 for valid calculations

### Calculation Dependencies
```
Working Diameter depends on:
├── Initial Collar Dia Top
├── Initial Collar Dia Bottom
└── Roll Dia Min

Roll Weights depend on:
├── Roll B/D Max
├── Barrel Length
└── M/C Change / Dress

Cost per kg depends on:
├── Total Roll Price
│   ├── Top Roll Price
│   └── Bottom Roll Price
└── Total Roll Weight
    ├── Top Roll Weight
    └── Bottom Roll Weight

Consumption per mm depends on:
├── Total Roll Weight
└── Working Diameter
```

## Troubleshooting

### If calculations appear incorrect:

1. **Check input units**: Verify all measurements are in correct units
2. **Verify M/C Change / Dress**: Ensure reasonable value (typically 5000-6000)
3. **Validate Roll B/D Max**: Should match actual roll specifications
4. **Confirm Barrel Length**: Double-check against physical measurements
5. **Review Roll Dia Min**: Standard is 325mm, but may vary by application

### Common Issues:

| Issue | Likely Cause | Solution |
|-------|--------------|----------|
| Very high weight | M/C Change/Dress value too high | Check and correct M/C value |
| Very low weight | Barrel Length in meters instead of mm | Convert to mm |
| Negative Working Dia | Roll Dia Min > Initial Collar Dia | Verify diameter values |
| Zero Cost per kg | Total Roll Weight is zero | Ensure all weight inputs valid |
| NaN or Infinity | Division by zero | Check Working Diameter > 0 |
