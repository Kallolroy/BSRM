import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Select, Input, Modal, Form, DatePicker, notification, Tag, Descriptions, Tabs, InputNumber, Row, Col } from 'antd';
import { PlusOutlined, EyeOutlined, CloseCircleOutlined, HistoryOutlined, EditOutlined, CopyOutlined } from '@ant-design/icons';
import PassCardDetail from './PassCardDetail';
import AddPassCardModal from './AddPassCardModal';
import RollCalculations from '../utils/rollCalculations';
import gcc6548Data from '../data/GCC6548.json';
import gcc5543Data from '../data/GCC5543.json';
import gpc475Data from '../data/GPC475.json';
import gpc380Data from '../data/GPC380.json';
import standListData from '../data/standList.json';
import rollHistoryData from '../data/rollHistoryData.json';
import mw813DetailedData from '../data/MW813DetailedData.json';

const { Option } = Select;
const { TabPane } = Tabs;
const { TextArea } = Input;

const PassCard = () => {
  const [passCards, setPassCards] = useState([]);
  const [filteredCards, setFilteredCards] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isHistoryModalVisible, setIsHistoryModalVisible] = useState(false);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [selectedRoll, setSelectedRoll] = useState(null);
  const [isCopyMode, setIsCopyMode] = useState(false);
  const [sourcePassCard, setSourcePassCard] = useState(null);
  const [availableRolls, setAvailableRolls] = useState([]);
  const [standList, setStandList] = useState([]);
  const [selectedStandData, setSelectedStandData] = useState(null);
  const [selectedStand, setSelectedStand] = useState(null);
  const [availableSets, setAvailableSets] = useState([]);
  const [availableSections, setAvailableSections] = useState([]);
  const [workingDia, setWorkingDia] = useState(null);
  const [totalPrice, setTotalPrice] = useState(null);
  const [topRollManufacturer, setTopRollManufacturer] = useState('');
  const [bottomRollManufacturer, setBottomRollManufacturer] = useState('');
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({
    stand: null,
    rollNo: null,
    product: null,
    searchText: ''
  });

  useEffect(() => {
    // Load available rolls from Roll List data
    const allRolls = [
      ...gcc6548Data.map(roll => ({ ...roll, source: 'GCC6548' })),
      ...gcc5543Data.map(roll => ({ ...roll, source: 'GCC5543' })),
      ...gpc475Data.map(roll => ({ ...roll, source: 'GPC475' })),
      ...gpc380Data.map(roll => ({ ...roll, source: 'GPC380' }))
    ];
    setAvailableRolls(allRolls);
    setStandList(standListData);

    // Sample data incorporating roll history data from CSV files
    const sampleData = rollHistoryData.map((rollData, index) => {
      // Check if this is MW-813 and use detailed data
      const isMW813 = rollData.setNo === 'MW-813';
      const detailedData = isMW813 ? mw813DetailedData : null;
      const dressingHistory = isMW813 && detailedData ? detailedData.dressingHistory : [];
      
      // Calculate actual noOfPass from dressing history if available
      const actualNoOfPass = (dressingHistory && dressingHistory.length > 0)
        ? (RollCalculations.calculateActualNoOfPass(dressingHistory) || rollData.noOfPass)
        : rollData.noOfPass;
      
      // Calculate actual number of dressings from dressing history
      const actualNoOfDressings = (dressingHistory && dressingHistory.length > 0)
        ? RollCalculations.calculateActualNoOfDressing(dressingHistory)
        : null;
      
      // Add variance to avgPassLife based on manufacturer and roll characteristics
      // Since all rolls have 3000 as avgPassLife, we'll add realistic variance
      let adjustedPassLife = rollData.avgPassLife || 3000;
      
      // Add variance based on manufacturer (±15%)
      const manufacturerVariance = {
        'Silvan': 1.15,
        'Nantong': 0.95,
        'Sinosteel': 1.05,
        'XTMMC': 1.10,
        'Local': 0.85
      };
      adjustedPassLife = adjustedPassLife * (manufacturerVariance[rollData.manufacturer] || 1.0);
      
      // Add variance based on roll quality (±10%)
      if (rollData.rollQuality === 'SGA') {
        adjustedPassLife *= 1.08;
      } else if (rollData.rollQuality === 'SGP') {
        adjustedPassLife *= 0.98;
      }
      
      // Add small random variance (±5%) to make each roll unique
      const randomFactor = 0.95 + (Math.random() * 0.1);
      adjustedPassLife = Math.round(adjustedPassLife * randomFactor);
      
      return {
        id: index + 1,
        stand: rollData.stand,
        section: rollData.section,
        rollPosition: index < 3 ? 'Running' : (index < 10 ? 'Available' : 'In Workshop'),
        topRollNo: rollData.topRollNo,
        bottomRollNo: rollData.bottomRollNo,
        setNo: rollData.setNo,
        rollDia: rollData.collarDiaTop - (rollData.avgDressingAmount * 3), // Calculated: Assume 3 dressings
        rollDiaMax: rollData.rollBDMax,
        rollDiaMin: rollData.rollDiaMin,
        noOfPass: actualNoOfPass,
        designNoOfPass: rollData.noOfPass,
        template: rollData.templateNo,
        product: rollData.product,
        productType: rollData.productType,
        passLifeMT: adjustedPassLife,
        dressing: rollData.avgDressingAmount,
        actualDressings: actualNoOfDressings,
        designDressings: Math.floor((rollData.collarDiaTop - rollData.rollDiaMin) / rollData.avgDressingAmount),
        hardnessTop: rollData.hardness,
        hardnessBottom: rollData.hardness,
        itemCodeOPM: [],
        manufacturer: rollData.manufacturer,
        rollQuality: rollData.rollQuality,
        barrelLength: rollData.barrelLength,
        totalLength: rollData.totalLength,
        topRollPrice: rollData.topRollPrice,
        bottomRollPrice: rollData.bottomRollPrice,
        initialCollarDiaTop: rollData.collarDiaTop,
        initialCollarDiaBottom: rollData.collarDiaBottom,
        neckWeight: 155,
        machiningChargeFirst: rollData.machiningChargeFirst || 7500,
        machiningChargeRegular: rollData.machiningChargeRegular || 5500,
        budgetPerSet: rollData.totalPrice,
        avgPassLife: adjustedPassLife,
        budgetPerSet: rollData.totalPrice,
        avgPassLife: adjustedPassLife,
        avgDressingAmount: rollData.avgDressingAmount,
        passes: isMW813 && detailedData ? detailedData.dressingHistory[0].passes : Array(Math.min(actualNoOfPass, 6)).fill(null).map((_, i) => {
          // Add sample dates and production for all passes
          const baseDate = new Date('2024-01-01');
          baseDate.setDate(baseDate.getDate() + (index * 30) + (i * 3)); // Spread dates across rolls
          const dateFrom = baseDate.toISOString().split('T')[0];
          const dateTo = new Date(baseDate.setDate(baseDate.getDate() + 1)).toISOString().split('T')[0];
          const productionMT = Math.floor(1500 + Math.random() * 1500);
          
          return {
            passNo: i + 1,
            dateFrom,
            dateTo,
            productionMT,
            product: rollData.product || '',
            remarks: '',
            incharge: ''
          };
        }),
        dressingHistory: isMW813 && detailedData ? detailedData.dressingHistory : (() => {
          // Calculate number of dressings based on collar diameter range and avg dressing amount
          const numDressings = Math.floor((rollData.collarDiaTop - rollData.rollDiaMin) / rollData.avgDressingAmount);
          const maxDressings = Math.min(numDressings, 15); // Limit to 15 dressings max
          
          return Array(maxDressings).fill(null).map((_, dressingIndex) => {
            const currentCollarDia = rollData.collarDiaTop - (dressingIndex * rollData.avgDressingAmount);
            const previousCollarDia = dressingIndex === 0 
              ? rollData.collarDiaTop 
              : rollData.collarDiaTop - ((dressingIndex - 1) * rollData.avgDressingAmount);
            const reduceDia = dressingIndex === 0 ? 0 : rollData.avgDressingAmount;
            const resetWorkDia = (rollData.collarDiaTop - rollData.rollDiaMin) - (dressingIndex * rollData.avgDressingAmount);
            
            // Calculate dressing date
            const dressingDate = new Date('2024-01-01');
            dressingDate.setDate(dressingDate.getDate() + (index * 30) + (dressingIndex * 100));
            
            // For first dressing (index 0), it's initial setup - no production yet
            // For subsequent dressings, calculate production
            const passesInThisDressing = dressingIndex === 0 ? 0 : Math.min(actualNoOfPass, 6);
            const totalProductionMT = dressingIndex === 0 ? 0 : (rollData.avgPassLife * passesInThisDressing);
            
            // Calculate cost fields
            const machiningCharge = dressingIndex === 0 ? (rollData.machiningChargeFirst || 0) : (rollData.machiningChargeRegular || 0);
            const rollCostPerDressing = dressingIndex === 0 ? 0 : (rollData.totalPrice / maxDressings);
            const totalCostPerDressing = dressingIndex === 0 ? machiningCharge : (rollCostPerDressing + machiningCharge);
            const rollCostPerMT = (dressingIndex > 0 && totalProductionMT > 0) ? rollCostPerDressing / totalProductionMT : 0;
            const machiningChargePerMT = (dressingIndex > 0 && totalProductionMT > 0) ? machiningCharge / totalProductionMT : 0;
            const totalCostPerMT = (dressingIndex > 0 && totalProductionMT > 0) ? (rollCostPerMT + machiningChargePerMT) : 0;
            
            // Calculate weight fields
            const dressingAmountForCalc = dressingIndex === 0 ? 0 : rollData.avgDressingAmount;
            const weightPerDressing = dressingIndex === 0 ? 0 : (dressingAmountForCalc * (rollData.barrelLength || 650) * 7.85 / 1000);
            const weightCostPerDressing = dressingIndex === 0 ? 0 : (weightPerDressing * (rollData.costPerKg || 0));
            const weightCostPerMT = (dressingIndex > 0 && totalProductionMT > 0) ? weightCostPerDressing / totalProductionMT : 0;
            const weightConsumptionPerMT = (dressingIndex > 0 && totalProductionMT > 0) ? weightPerDressing / totalProductionMT : 0;
            
            return {
              dressingNo: dressingIndex + 1,
              date: dressingDate.toISOString().split('T')[0],
              collarDia: parseFloat(currentCollarDia.toFixed(2)),
              workingDia: parseFloat(currentCollarDia.toFixed(2)),
              reduceDia: parseFloat(reduceDia.toFixed(2)),
              resetWorkDia: parseFloat(resetWorkDia.toFixed(2)),
              description: '',
              totalProduction: totalProductionMT,
              rollCostPerDressing: parseFloat(rollCostPerDressing.toFixed(2)),
              machiningCharge: machiningCharge,
              totalCostPerDressing: parseFloat(totalCostPerDressing.toFixed(2)),
              rollCostPerMT: parseFloat(rollCostPerMT.toFixed(2)),
              machiningChargePerMT: parseFloat(machiningChargePerMT.toFixed(2)),
              totalCostPerMT: parseFloat(totalCostPerMT.toFixed(2)),
              weightPerDressing: parseFloat(weightPerDressing.toFixed(2)),
              weightCostPerDressing: parseFloat(weightCostPerDressing.toFixed(2)),
              weightCostPerMT: parseFloat(weightCostPerMT.toFixed(2)),
              weightConsumptionPerMT: parseFloat(weightConsumptionPerMT.toFixed(4)),
              usedPasses: Math.min(actualNoOfPass, 6),
              rejectedPasses: 0,
              unusedPasses: 0,
              passes: Array(Math.min(actualNoOfPass, 6)).fill(null).map((_, i) => {
                // Add sample dates and production for all passes
                const baseDate = new Date('2024-01-01');
                baseDate.setDate(baseDate.getDate() + (index * 30) + (dressingIndex * 100) + (i * 3));
                const dateFrom = baseDate.toISOString().split('T')[0];
                const dateTo = new Date(baseDate.setDate(baseDate.getDate() + 1)).toISOString().split('T')[0];
                const productionMT = Math.floor(1500 + Math.random() * 1500);
                
                return {
                  passNo: i + 1,
                  dateFrom,
                  dateTo,
                  productionMT,
                  product: rollData.product || '',
                  remarks: '',
                  incharge: ''
                };
              })
            };
          });
        })(),
        status: index < 3 ? 'RUNNING' : (index < 10 ? 'AVAILABLE' : 'IN_WORKSHOP'),
        createdDate: '2024-01-01'
      };
    });
    
    setPassCards(sampleData);
    setFilteredCards(sampleData);
  }, []);

  const getUniqueValues = (field) => {
    return [...new Set(passCards.map(card => card[field]).filter(Boolean))];
  };

  // Get unique stand numbers from stand list
  const getUniqueStands = () => {
    return [...new Set(standList.map(s => s.standNo).filter(Boolean))].sort();
  };

  // Get set numbers for selected stand
  const getSetNumbersForStand = (standNo) => {
    if (!standNo) return [];
    return [...new Set(standList.filter(s => s.standNo === standNo).map(s => s.setNo).filter(Boolean))].sort();
  };

  // Get sections for selected stand
  const getSectionsForStand = (standNo) => {
    if (!standNo) return [];
    return [...new Set(standList.filter(s => s.standNo === standNo).map(s => s.section).filter(Boolean))].sort();
  };

  // Handle set number selection and auto-fill related data
  const handleSetSelect = (setNo) => {
    const currentStand = form.getFieldValue('stand');
    if (!currentStand) return;
    
    const standData = standList.find(s => s.standNo === currentStand && s.setNo === setNo);
    
    if (standData) {
      setSelectedStandData(standData);
      
      // Auto-fill set-specific data
      const currentValues = form.getFieldsValue();
      form.setFieldsValue({
        template: currentValues.template || standData.templateNo,
        noOfPass: currentValues.noOfPass || standData.noOfPass,
        product: currentValues.product || standData.productName,
        rollDia: currentValues.rollDia || standData.currentDia,
        topRollPrice: currentValues.topRollPrice || standData.topRollPrice,
        bottomRollPrice: currentValues.bottomRollPrice || standData.bottomRollPrice,
        manufacturer: currentValues.manufacturer || standData.manufacturer,
        passLifeMT: currentValues.passLifeMT || standData.avgPassLife,
        dressing: currentValues.dressing || standData.actualAvgDressingAmount
      });
    }
  };

  useEffect(() => {
    let filtered = [...passCards];

    if (filters.stand) {
      filtered = filtered.filter(card => card.stand === filters.stand);
    }
    if (filters.rollNo) {
      filtered = filtered.filter(card => 
        card.topRollNo === filters.rollNo || card.bottomRollNo === filters.rollNo
      );
    }
    if (filters.product) {
      filtered = filtered.filter(card => card.product === filters.product);
    }
    if (filters.searchText) {
      const search = filters.searchText.toLowerCase();
      filtered = filtered.filter(card => 
        card.topRollNo?.toLowerCase().includes(search) ||
        card.bottomRollNo?.toLowerCase().includes(search) ||
        card.setNo?.toLowerCase().includes(search)
      );
    }

    setFilteredCards(filtered);
  }, [filters, passCards]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setFilters({
      stand: null,
      rollNo: null,
      product: null,
      searchText: ''
    });
  };

  // Validate Set No uniqueness for selected stand
  const validateSetNo = (rule, value) => {
    if (!value) {
      return Promise.resolve();
    }
    
    const selectedStand = form.getFieldValue('stand');
    if (!selectedStand) {
      return Promise.reject(new Error('Please select a stand first'));
    }
    
    // Check for duplicate Set No in standList data
    const duplicateInStandList = standList.find(
      item => item.standNo === selectedStand && 
              item.setNo && 
              item.setNo.trim().toLowerCase() === value.trim().toLowerCase()
    );
    
    if (duplicateInStandList) {
      return Promise.reject(new Error(`Set No "${value}" already exists for stand "${selectedStand}" in stand list`));
    }
    
    // Also check in passCards
    const duplicateInPassCards = passCards.find(
      card => card.stand === selectedStand && 
              card.setNo && 
              card.setNo.trim().toLowerCase() === value.trim().toLowerCase()
    );
    
    if (duplicateInPassCards) {
      return Promise.reject(new Error(`Set No "${value}" already exists for stand "${selectedStand}"`));
    }
    
    return Promise.resolve();
  };

  const showAddModal = () => {
    setSelectedStand(null);
    setAvailableSets([]);
    setAvailableSections([]);
    setSelectedStandData(null);
    setIsCopyMode(false);
    setSourcePassCard(null);
    setIsModalVisible(true);
  };

  const handleCopyPassCard = (record) => {
    setSourcePassCard(record);
    setIsCopyMode(true);
    setSelectedStand(record.stand);
    
    // Get available sets and sections for the stand
    const sets = getSetNumbersForStand(record.stand);
    setAvailableSets(sets);
    const sections = getSectionsForStand(record.stand);
    setAvailableSections(sections);
    
    // Pre-fill form with copied data
    form.setFieldsValue({
      // Basic information - copy as-is
      stand: record.stand,
      section: record.section,
      rollPosition: record.rollPosition || 'Running',
      setNo: undefined, // Leave blank for user to enter new Set No
      
      // Roll numbers - clear to force new selection
      topRollNo: undefined,
      bottomRollNo: undefined,
      
      // Product information
      manufacturer: record.manufacturer,
      rollQuality: record.rollQuality,
      product: record.product,
      productType: record.productType || record.product,
      productSize: record.productSize,
      productName: record.productName,
      template: record.template,
      noOfPass: record.noOfPass,
      passLifeMT: record.passLifeMT || record.avgPassLife,
      
      // Dimensions
      rollDia: record.rollDia,
      rollDiaMax: record.rollDiaMax,
      rollDiaMin: record.rollDiaMin,
      rollBDMaxTop: record.rollBDMaxTop || record.initialCollarDiaTop,
      rollBDMaxBottom: record.rollBDMaxBottom || record.initialCollarDiaBottom,
      initialCollarDiaTop: record.initialCollarDiaTop,
      initialCollarDiaBottom: record.initialCollarDiaBottom,
      barrelLength: record.barrelLength,
      totalLength: record.totalLength,
      neckWeight: record.neckWeight || 155,
      
      // Hardness
      hardnessTop: record.hardnessTop,
      hardnessBottom: record.hardnessBottom,
      hardnessRange: record.hardnessRange,
      
      // Pricing
      topRollPrice: record.topRollPrice,
      bottomRollPrice: record.bottomRollPrice,
      budgetPerSet: record.budgetPerSet,
      
      // Machining costs
      mcChangeFirstGroove: record.machiningChargeFirst || record.mcChangeFirstGroove || 7500,
      mcChangeDress: record.machiningChargeRegular || record.mcChangeDress || 5500,
      
      // Performance targets
      avgPassLife: record.avgPassLife || 2000,
      avgDressingAmount: record.avgDressingAmount || record.dressing || 3,
      dressing: record.dressing || record.avgDressingAmount || 3
    });
    
    setIsModalVisible(true);
  };

  const handleStandSelect = (standNo, setNo = null) => {
    setSelectedStand(standNo);
    
    // Get available sets for this stand
    const sets = getSetNumbersForStand(standNo);
    setAvailableSets(sets);
    
    // Get available sections for this stand
    const sections = getSectionsForStand(standNo);
    setAvailableSections(sections);
    
    // Find matching stand data
    let standData = standList.find(s => s.standNo === standNo);
    
    // If setNo is provided, find the specific set
    if (setNo) {
      standData = standList.find(s => s.standNo === standNo && s.setNo === setNo);
    }
    
    if (standData) {
      setSelectedStandData(standData);
      
      // Auto-fill stand-related fields
      const currentValues = form.getFieldsValue();
      form.setFieldsValue({
        template: standData.templateNo || currentValues.template,
        noOfPass: standData.noOfPass || currentValues.noOfPass,
        neckWeight: standData.neckWeight || currentValues.neckWeight,
        product: standData.productName || currentValues.product,
        setNo: standData.setNo || currentValues.setNo,
        rollDia: standData.currentDia || currentValues.rollDia,
        topRollPrice: standData.topRollPrice || currentValues.topRollPrice,
        bottomRollPrice: standData.bottomRollPrice || currentValues.bottomRollPrice,
        manufacturer: standData.manufacturer || currentValues.manufacturer,
        passLifeMT: standData.avgPassLife || currentValues.passLifeMT,
        dressing: standData.actualAvgDressingAmount || currentValues.dressing
      });
    }
  };

  const handleTopRollSelect = (rollNo) => {
    const roll = availableRolls.find(r => r.rollNo === rollNo);
    if (roll) {
      setTopRollManufacturer(roll.mfgSupplier || '');
      form.setFieldsValue({
        rollDia: roll.barrelDia,
        manufacturer: roll.mfgSupplier,
        rollQuality: roll.material,
        barrelLength: roll.barrelLength,
        totalLength: roll.totalLength,
        product: roll.product,
        hardnessTop: roll.hardnessQuality,
        topRollPrice: parseFloat(roll.costTK) || 0,
        initialCollarDiaTop: roll.barrelDia || 381
      });
    }
  };

  const handleBottomRollSelect = (rollNo) => {
    const roll = availableRolls.find(r => r.rollNo === rollNo);
    if (roll) {
      setBottomRollManufacturer(roll.mfgSupplier || '');
      form.setFieldsValue({
        hardnessBottom: roll.hardnessQuality,
        bottomRollPrice: parseFloat(roll.costTK) || 0,
        initialCollarDiaBottom: roll.barrelDia || 381
      });
      // Also update common fields if not already set
      const currentValues = form.getFieldsValue();
      if (!currentValues.rollDia) {
        form.setFieldsValue({
          rollDia: roll.barrelDia,
          manufacturer: roll.mfgSupplier,
          rollQuality: roll.material,
          barrelLength: roll.barrelLength,
          totalLength: roll.totalLength,
          product: roll.product
        });
      }
    }
  };

  const showHistoryModal = (record) => {
    setSelectedRoll(record);
    setIsHistoryModalVisible(true);
  };

  const showDetailModal = (record) => {
    setSelectedRoll(record);
    setIsDetailModalVisible(true);
  };

  const handleSavePassCard = (updatedCard) => {
    const updated = passCards.map(card =>
      card.id === updatedCard.id ? updatedCard : card
    );
    setPassCards(updated);
    notification.success({
      message: 'Success',
      description: 'Pass card updated successfully',
      placement: 'topRight'
    });
  };

  const handleAddPassCard = (calculatedValues) => {
    form.validateFields()
      .then(values => {
        const newCard = {
          ...values,
          id: passCards.length + 1,
          createdDate: new Date().toISOString().split('T')[0],
          // Use form values or defaults
          rollDia: values.workingDiameter || values.rollBDMaxTop || 381,
          rollDiaMin: values.rollDiaMin || 325,
          rollDiaMax: values.rollBDMaxTop || 381,
          neckWeight: values.neckWeight || 155,
          machiningChargeFirst: values.mcChangeFirstGroove || 7500,
          machiningChargeRegular: values.mcChangeDress || 5500,
          budgetPerSet: values.budgetPerSet || 0,
          section: values.section || '',
          rollPosition: values.rollPosition || 'Running',
          avgPassLife: values.avgPassLife || 2000,
          avgDressingAmount: values.avgDressingAmount || 3,
          product: values.productType || '',
          // Store calculated values
          workingDia: calculatedValues.workingDia,
          totalPrice: calculatedValues.totalPrice,
          costPerKg: calculatedValues.costPerKg,
          topRollWeight: calculatedValues.topRollWeight,
          bottomRollWeight: calculatedValues.bottomRollWeight,
          totalRollWeight: calculatedValues.totalRollWeight,
          consumptionPerMm: calculatedValues.consumptionPerMm,
          rollCostPerMm: calculatedValues.rollCostPerMm,
          // Copy dressing history and passes if in copy mode, otherwise initialize empty
          passes: isCopyMode && sourcePassCard ? JSON.parse(JSON.stringify(sourcePassCard.passes || [])) : [],
          dressingHistory: (() => {
            if (isCopyMode && sourcePassCard && sourcePassCard.dressingHistory) {
              // Deep copy dressing history
              const copiedHistory = JSON.parse(JSON.stringify(sourcePassCard.dressingHistory));
              
              // Recalculate metrics for each dressing with the new roll data
              const rollDataForCalc = {
                rollCostPerMm: calculatedValues.rollCostPerMm,
                costPerKg: calculatedValues.costPerKg,
                consumptionPerMm: calculatedValues.consumptionPerMm,
                resetWorkDia: calculatedValues.workingDia,
                machiningChargeFirst: values.mcChangeFirstGroove || 7500,
                machiningChargeRegular: values.mcChangeDress || 5500,
                noOfPass: values.noOfPass || 10,
                avgCollarDia: (parseFloat(values.initialCollarDiaTop || 381) + parseFloat(values.initialCollarDiaBottom || 381)) / 2
              };
              
              // Recalculate metrics for each dressing
              const recalculatedHistory = [];
              for (let i = 0; i < copiedHistory.length; i++) {
                const dressing = copiedHistory[i];
                const metrics = RollCalculations.calculateDressingMetrics(
                  dressing,
                  rollDataForCalc,
                  recalculatedHistory,
                  i
                );
                recalculatedHistory.push({ ...dressing, ...metrics });
              }
              
              return recalculatedHistory;
            }
            return [];
          })(),
          status: 'NEW',
          // Additional fields
          barrelLength: values.barrelLength || 650,
          totalLength: values.totalLength || 1570,
          initialCollarDiaTop: values.initialCollarDiaTop || 381,
          initialCollarDiaBottom: values.initialCollarDiaBottom || 381,
          manufacturer: values.manufacturer || ''
        };
        
        // Add new entry to standList
        const newStandListEntry = {
          slNo: String(standList.length + 1),
          stdType: values.stand.includes('GCC') ? 'GCC6548' : 'GPC475',
          standNo: values.stand,
          setNo: values.setNo,
          templateNo: values.template || '',
          noOfPass: String(values.noOfPass || ''),
          neckWeight: String(values.neckWeight || '155'),
          topRollPrice: String(values.topRollPrice || '0'),
          bottomRollPrice: String(values.bottomRollPrice || '0'),
          totalPrice: calculatedValues.totalPrice || '0',
          manufacturer: values.manufacturer || '',
          section: values.section || '',
          productName: values.productType || '',
          productSize: values.productSize || '',
          rollPosition: values.rollPosition || 'Running',
          maxDia: String(values.rollBDMaxTop || values.initialCollarDiaTop || '381'),
          minimumDia: String(values.rollDiaMin || '325'),
          currentDia: String(values.workingDiameter || values.rollBDMaxTop || '381'),
          workingDia: calculatedValues.workingDia || '0',
          budgetedDressingAmount: String(values.avgDressingAmount || '3'),
          actualAvgDressingAmount: '0',
          budgetAvgPassLife: String(values.avgPassLife || '2000'),
          avgPassLife: '0',
          balanceRollLife: '100',
          balanceRollValue: '0',
          productionBalanceRollLife: '0',
          rollCostPerMT: '0'
        };
        
        setStandList([...standList, newStandListEntry]);
        setPassCards([...passCards, newCard]);
        
        notification.success({
          message: 'Success',
          description: (
            <div>
              {isCopyMode && sourcePassCard ? (
                <>
                  Pass Card copied successfully!
                  <br />
                  Original: <strong>{sourcePassCard.setNo}</strong> → Copy: <strong style={{ color: '#52c41a' }}>{values.setNo}</strong>
                  <br />
                  Entry added to Stand List. Click edit icon to add dressing history and passes.
                </>
              ) : (
                <>
                  Pass Card created successfully with Set No: <strong style={{ color: '#52c41a' }}>{values.setNo}</strong>
                  <br />
                  Entry added to Stand List. Click edit icon to add dressing history and passes.
                </>
              )}
            </div>
          ),
          placement: 'topRight',
          duration: 6
        });
        
        form.resetFields();
        setIsModalVisible(false);
        setSelectedStand(null);
        setAvailableSets([]);
        
        // If copy mode, immediately open detail modal for the new card
        if (isCopyMode && sourcePassCard) {
          setTimeout(() => {
            showDetailModal(newCard);
          }, 300);
        }
        
        setIsCopyMode(false);
        setSourcePassCard(null);
        setAvailableSections([]);
        setWorkingDia(null);
        setTotalPrice(null);
        setTopRollManufacturer('');
        setBottomRollManufacturer('');
      })
      .catch(errorInfo => {
        console.log('Validation Failed:', errorInfo);
      });
  };

  const columns = [
    {
      title: '',
      key: 'actions',
      width: 80,
      fixed: 'left',
      render: (_, record) => (
        <span>
          <EditOutlined 
            onClick={() => showDetailModal(record)}
            style={{ fontSize: '18px', color: '#52c41a', cursor: 'pointer', marginRight: '12px' }}
            title="Edit Pass Card"
          />
          <CopyOutlined 
            onClick={() => handleCopyPassCard(record)}
            style={{ fontSize: '18px', color: '#1890ff', cursor: 'pointer' }}
            title="Copy Pass Card"
          />
        </span>
      )
    },
    {
      title: 'Stand',
      dataIndex: 'stand',
      key: 'stand',
      width: 100,
      sorter: (a, b) => (a.stand || '').localeCompare(b.stand || ''),
      render: (text) => <strong>{text}</strong>
    },
    {
      title: 'Section',
      dataIndex: 'section',
      key: 'section',
      width: 100,
      sorter: (a, b) => (a.section || '').localeCompare(b.section || '')
    },
    {
      title: 'Top Roll No',
      dataIndex: 'topRollNo',
      key: 'topRollNo',
      width: 150,
      sorter: (a, b) => (a.topRollNo || '').localeCompare(b.topRollNo || '')
    },
    {
      title: 'Bottom Roll No',
      dataIndex: 'bottomRollNo',
      key: 'bottomRollNo',
      width: 150,
      sorter: (a, b) => (a.bottomRollNo || '').localeCompare(b.bottomRollNo || '')
    },
    {
      title: 'Set No',
      dataIndex: 'setNo',
      key: 'setNo',
      width: 100,
      sorter: (a, b) => (a.setNo || '').localeCompare(b.setNo || '')
    },
    {
      title: 'Roll Dia',
      dataIndex: 'rollDia',
      key: 'rollDia',
      width: 100,
      sorter: (a, b) => (parseFloat(a.rollDia) || 0) - (parseFloat(b.rollDia) || 0)
    },
    {
      title: 'No. of Pass',
      dataIndex: 'noOfPass',
      key: 'noOfPass',
      width: 100,
      render: (value, record) => {
        const designValue = record.designNoOfPass || value;
        if (record.dressingHistory && record.dressingHistory.length > 0 && value !== designValue) {
          return <span>{value} <span style={{ color: '#999', fontSize: '11px' }}>(Design: {designValue})</span></span>;
        }
        return value;
      },
      sorter: (a, b) => (a.noOfPass || 0) - (b.noOfPass || 0)
    },
    {
      title: 'Template',
      dataIndex: 'template',
      key: 'template',
      width: 100
    },
    {
      title: 'Product',
      dataIndex: 'product',
      key: 'product',
      width: 120,
      sorter: (a, b) => (a.product || '').localeCompare(b.product || '')
    },
    {
      title: 'Pass Life (MT)',
      dataIndex: 'passLifeMT',
      key: 'passLifeMT',
      width: 120,
      sorter: (a, b) => (a.passLifeMT || 0) - (b.passLifeMT || 0)
    },
    {
      title: 'Dressing',
      dataIndex: 'actualDressings',
      key: 'actualDressings',
      width: 100,
      render: (value, record) => {
        if (value !== null && value !== undefined) {
          const designValue = record.designDressings || 0;
          return <span>{value} <span style={{ color: '#999', fontSize: '11px' }}>/ {designValue}</span></span>;
        }
        return record.designDressings || '-';
      },
      sorter: (a, b) => (a.actualDressings || a.designDressings || 0) - (b.actualDressings || b.designDressings || 0)
    },
    {
      title: 'Quality',
      dataIndex: 'rollQuality',
      key: 'rollQuality',
      width: 100
    },
    {
      title: 'Manufacturer',
      dataIndex: 'manufacturer',
      key: 'manufacturer',
      width: 120,
      sorter: (a, b) => (a.manufacturer || '').localeCompare(b.manufacturer || '')
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      sorter: (a, b) => (a.status || '').localeCompare(b.status || ''),
      render: (status) => (
        <Tag color={status === 'NEW' ? 'green' : status === 'RUNNING' ? 'blue' : 'orange'}>
          {status}
        </Tag>
      )
    }
  ];

  return (
    <div>
      <Card 
        style={{ 
          borderRadius: '0', 
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          marginBottom: '0'
        }}
      >
        <div style={{ marginBottom: '12px', background: '#f9fafb', padding: '12px', borderRadius: '0' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'nowrap', overflowX: 'auto' }}>
            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                Stand
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Stands"
                allowClear
                value={filters.stand}
                onChange={(value) => handleFilterChange('stand', value)}
                style={{ width: '100%', borderRadius: '0' }}
              >
                {getUniqueValues('stand').map(stand => (
                  <Option key={stand} value={stand}>{stand}</Option>
                ))}
              </Select>
            </div>

            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                Product
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Products"
                allowClear
                value={filters.product}
                onChange={(value) => handleFilterChange('product', value)}
                style={{ width: '100%', borderRadius: '0' }}
              >
                {getUniqueValues('product').map(product => (
                  <Option key={product} value={product}>{product}</Option>
                ))}
              </Select>
            </div>

            <div style={{ minWidth: '200px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                Search
              </label>
              <Input
                placeholder="Search Roll No, Set No..."
                value={filters.searchText}
                onChange={(e) => handleFilterChange('searchText', e.target.value)}
                style={{ borderRadius: '0' }}
                prefix={<PlusOutlined />}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
              <Button
                icon={<CloseCircleOutlined />}
                onClick={clearFilters}
                style={{ borderRadius: '0', height: '32px' }}
                title="Clear All Filters"
              />
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={showAddModal}
                className="action-button-green"
                style={{ borderRadius: '0', height: '32px' }}
              >
                Add New Pass Card
              </Button>
            </div>
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={filteredCards}
          rowKey="id"
          scroll={{ x: 2000, y: 500 }}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} items`,
            pageSizeOptions: ['10', '20', '50', '100']
          }}
          size="small"
          className="roll-table"
        />
      </Card>

      {/* Add Pass Card Modal - OLD (DISABLED) */}
      <Modal
        title={<span style={{ fontSize: '18px', fontWeight: '600' }}>Add New Pass Card</span>}
        visible={false}
        onOk={handleAddPassCard}
        onCancel={() => {
          setIsModalVisible(false);
          setSelectedStand(null);
          setAvailableSets([]);
          setAvailableSections([]);
          setSelectedStandData(null);
          setWorkingDia(null);
          setTotalPrice(null);
          setTopRollManufacturer('');
          setBottomRollManufacturer('');
          form.resetFields();
        }}
        width={1000}
        okText="Create Pass Card"
        okButtonProps={{ className: 'action-button-green', style: { borderRadius: '0' } }}
        cancelButtonProps={{ style: { borderRadius: '0' } }}
      >
        <Form
          form={form}
          layout="vertical"
          size="small"
          onValuesChange={(changedValues, allValues) => {
            const { initialCollarDiaTop, initialCollarDiaBottom, rollDiaMin, topRollPrice, bottomRollPrice } = allValues;
            
            // Calculate Working Dia
            if (initialCollarDiaTop && initialCollarDiaBottom && rollDiaMin) {
              const avgCollarDia = (parseFloat(initialCollarDiaTop) + parseFloat(initialCollarDiaBottom)) / 2;
              const calculatedWorkingDia = avgCollarDia - parseFloat(rollDiaMin);
              setWorkingDia(calculatedWorkingDia.toFixed(2));
            } else {
              setWorkingDia(null);
            }
            
            // Calculate Total Price
            if (topRollPrice || bottomRollPrice) {
              const top = parseFloat(topRollPrice) || 0;
              const bottom = parseFloat(bottomRollPrice) || 0;
              const total = top + bottom;
              setTotalPrice(total > 0 ? total.toFixed(2) : null);
            } else {
              setTotalPrice(null);
            }
          }}
        >
          {/* Basic Information */}
          <Card title="Basic Information" size="small" style={{ marginBottom: 8 }}>
            <Row gutter={8}>
              <Col span={6}>
                <Form.Item
                  name="stand"
                  label="Stand"
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Select
                    placeholder="Select stand"
                    allowClear
                    showSearch
                    onChange={handleStandSelect}
                    filterOption={(input, option) =>
                      String(option.children).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {getUniqueStands().map(stand => (
                      <Option key={stand} value={stand}>{stand}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="section"
                  label="Section"
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Select
                    placeholder="Select section"
                    allowClear
                    showSearch
                    filterOption={(input, option) =>
                      String(option.children).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    <Option value="Common">Common</Option>
                    <Option value="Identical">Identical</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="rollPosition"
                  label="Roll Position"
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Select
                    showSearch
                    filterOption={(input, option) =>
                      (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    placeholder="Select position"
                    allowClear
                  >
                    <Option value="Running">Running</Option>
                    <Option value="Standby">Standby</Option>
                    <Option value="Circulation">Circulation</Option>
                    <Option value="Discarded">Discarded</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="setNo"
                  label="Set No"
                  dependencies={['stand']}
                  rules={[
                    { required: true, message: 'Set No is required' },
                    { validator: validateSetNo }
                  ]}
                  validateTrigger={['onChange', 'onBlur']}
                  hasFeedback
                >
                  <Input placeholder="Enter unique set number" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={8}>
              <Col span={6}>
                <Form.Item
                  name="topRollNo"
                  label={
                    <span>
                      Top Roll No
                      {topRollManufacturer && (
                        <span style={{ fontSize: '11px', color: '#52c41a', marginLeft: '8px', fontWeight: 'normal' }}>
                          ({topRollManufacturer})
                        </span>
                      )}
                    </span>
                  }
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Select
                    placeholder="Select top roll"
                    allowClear
                    showSearch
                    onChange={handleTopRollSelect}
                    filterOption={(input, option) =>
                      String(option.children).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {availableRolls.map(roll => (
                      <Option key={`top-${roll.rollNo}`} value={roll.rollNo}>
                        {roll.rollNo} - {roll.type}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="bottomRollNo"
                  label={
                    <span>
                      Bottom Roll No
                      {bottomRollManufacturer && (
                        <span style={{ fontSize: '11px', color: '#52c41a', marginLeft: '8px', fontWeight: 'normal' }}>
                          ({bottomRollManufacturer})
                        </span>
                      )}
                    </span>
                  }
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Select
                    placeholder="Select bottom roll"
                    allowClear
                    showSearch
                    onChange={handleBottomRollSelect}
                    filterOption={(input, option) =>
                      String(option.children).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {availableRolls.map(roll => (
                      <Option key={`bottom-${roll.rollNo}`} value={roll.rollNo}>
                        {roll.rollNo} - {roll.type}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="manufacturer"
                  label="Manufacturer"
                >
                  <Input placeholder="Auto-filled" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="rollQuality"
                  label="Roll Quality"
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Input placeholder="Auto-filled from roll list" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={8}>
              <Col span={6}>
                <Form.Item
                  name="productName"
                  label="Product"
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Input placeholder="Enter product name" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="template"
                  label="Template"
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Input placeholder="Template number" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="noOfPass"
                  label="No. of Pass"
                  rules={[{ required: true, message: 'Required for calculations' }]}
                >
                  <InputNumber style={{ width: '100%' }} min={1} placeholder="e.g., 6" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="passLifeMT"
                  label="Pass Life (MT)"
                  rules={[{ required: true, message: 'Required' }]}
                  tooltip="Average production per pass in metric tons"
                >
                  <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 2000" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={8}>
              <Col span={6}>
                <Form.Item
                  name="product"
                  label="Rolling Product"
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Select
                    placeholder="Select product"
                    allowClear
                    showSearch
                    filterOption={(input, option) =>
                      String(option.children).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    <Option value="Rebar">Rebar</Option>
                    <Option value="E. Angle">E. Angle</Option>
                    <Option value="Channel">Channel</Option>
                    <Option value="Round">Round</Option>
                    <Option value="Sq. Bar">Sq. Bar</Option>
                    <Option value="Flat">Flat</Option>
                    <Option value="Un-Angle">Un-Angle</Option>
                    <Option value="Tee">Tee</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="productSize"
                  label="Product Size"
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Select
                    placeholder="Select product size"
                    allowClear
                    showSearch
                    filterOption={(input, option) =>
                      String(option.children).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    <Option value="RB_08">RB_08</Option>
                    <Option value="RB_10">RB_10</Option>
                    <Option value="RB_12">RB_12</Option>
                    <Option value="RB_16">RB_16</Option>
                    <Option value="RB_20">RB_20</Option>
                    <Option value="RB_22">RB_22</Option>
                    <Option value="RB_25">RB_25</Option>
                    <Option value="RB_28">RB_28</Option>
                    <Option value="RB_32">RB_32</Option>
                    <Option value="RB_36">RB_36</Option>
                    <Option value="RB_38">RB_38</Option>
                    <Option value="RB_40">RB_40</Option>
                    <Option value="RB_50">RB_50</Option>
                    <Option value="Sq_10">Sq_10</Option>
                    <Option value="Sq_12">Sq_12</Option>
                    <Option value="R_32">R_32</Option>
                    <Option value="R_36">R_36</Option>
                    <Option value="R_38">R_38</Option>
                    <Option value="R_40">R_40</Option>
                    <Option value="R_50">R_50</Option>
                    <Option value="A_25">A_25</Option>
                    <Option value="A_30">A_30</Option>
                    <Option value="A_35">A_35</Option>
                    <Option value="A_40">A_40</Option>
                    <Option value="A_50">A_50</Option>
                    <Option value="A_65">A_65</Option>
                    <Option value="A_75">A_75</Option>
                    <Option value="A_90">A_90</Option>
                    <Option value="A_100">A_100</Option>
                    <Option value="C_75*40">C_75*40</Option>
                    <Option value="C_100*50">C_100*50</Option>
                    <Option value="C_125*65">C_125*65</Option>
                    <Option value="All Scetion">All Scetion</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Dimensions & Pricing */}
          <Card title="Dimensions & Pricing" size="small" style={{ marginBottom: 8 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px' }}>
              <Form.Item
                name="rollDia"
                label="Roll Diameter (mm)"
              >
                <InputNumber style={{ width: '100%' }} step={0.01} placeholder="Current diameter" />
              </Form.Item>

              <Form.Item
                name="rollDiaMax"
                label="Roll B/D Max (mm)"
              >
                <InputNumber style={{ width: '100%' }} step={0.1} placeholder="Max body diameter" />
              </Form.Item>

              <Form.Item
                name="rollDiaMin"
                label="Roll Dia Min (mm)"
                rules={[{ required: true, message: 'Required for Working Dia calculation' }]}
                tooltip="Minimum roll diameter threshold - critical for all calculations"
              >
                <InputNumber style={{ width: '100%' }} step={0.1} placeholder="e.g., 325" />
              </Form.Item>

              <Form.Item
                label="Working Dia (mm)"
                tooltip={
                  <div>
                    <strong>Formula:</strong> Working Dia = Avg Collar Dia - Roll Dia Min
                    <br /><br />
                    <strong>Where:</strong>
                    <br />• Avg Collar Dia = (Initial Collar Dia Top + Initial Collar Dia Bottom) / 2
                    <br />• Roll Dia Min = Minimum roll diameter threshold
                    <br /><br />
                    <strong>Example:</strong>
                    <br />• If Avg Collar Dia = 381 mm and Roll Dia Min = 325 mm
                    <br />• Working Dia = 381 - 325 = 56 mm
                    <br /><br />
                    <em>This represents the usable working range before reaching minimum diameter.</em>
                  </div>
                }
              >
                <Input 
                  disabled 
                  value={workingDia || ''} 
                  placeholder="Calculated" 
                  style={{ width: '100%', background: '#f5f5f5' }} 
                />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px', marginTop: '8px' }}>
              <Form.Item
                name="initialCollarDiaTop"
                label="Initial Collar Dia Top (mm)"
                rules={[{ required: true, message: 'Required for Avg Collar Dia' }]}
                tooltip="Starting collar diameter (top) - used to calculate working range"
              >
                <InputNumber style={{ width: '100%' }} step={0.1} placeholder="e.g., 381" />
              </Form.Item>

              <Form.Item
                name="initialCollarDiaBottom"
                label="Initial Collar Dia Bottom (mm)"
                rules={[{ required: true, message: 'Required for Avg Collar Dia' }]}
                tooltip="Starting collar diameter (bottom) - used to calculate working range"
              >
                <InputNumber style={{ width: '100%' }} step={0.1} placeholder="e.g., 381" />
              </Form.Item>

              <Form.Item
                name="barrelLength"
                label="Barrel Length (mm)"
                rules={[{ required: true, message: 'Required for roll weight' }]}
                tooltip="Required for roll weight calculation"
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 650" />
              </Form.Item>

              <Form.Item
                name="totalLength"
                label="Total Length (mm)"
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="Total roll length" />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px', marginTop: '8px' }}>
              <Form.Item
                name="neckWeight"
                label="Neck Weight (Kg)"
                tooltip="Weight of roll necks/ends. Default: 155 kg"
              >
                <InputNumber style={{ width: '100%' }} step={0.1} placeholder="Default: 155" />
              </Form.Item>

              <Form.Item
                name="hardnessTop"
                label="Hardness Top (s-h&quot;c&quot;)"
              >
                <Input placeholder="e.g., 60~65" />
              </Form.Item>

              <Form.Item
                name="hardnessBottom"
                label="Hardness Bottom (s-h&quot;c&quot;)"
              >
                <Input placeholder="e.g., 60~65" />
              </Form.Item>

              <Form.Item
                name="dressing"
                label="Avg. Dressing Amount (mm)"
                rules={[{ required: true, message: 'Required for budget calculations' }]}
                tooltip="Average material removed per dressing - critical for budget calculations"
              >
                <InputNumber style={{ width: '100%' }} min={0} step={0.1} placeholder="e.g., 3" />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '8px' }}>
              <Form.Item
                name="topRollPrice"
                label="Top Roll Price (Tk)"
                rules={[{ required: true, message: 'Required for cost calculations' }]}
                tooltip="Purchase price of top roll in Taka"
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 250000" />
              </Form.Item>

              <Form.Item
                name="bottomRollPrice"
                label="Bottom Roll Price (Tk)"
                rules={[{ required: true, message: 'Required for cost calculations' }]}
                tooltip="Purchase price of bottom roll in Taka"
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 250000" />
              </Form.Item>

              <Form.Item
                label="Total Price (Tk)"
                tooltip="Auto-calculated: Top + Bottom Roll Price"
              >
                <Input 
                  disabled 
                  value={totalPrice ? parseFloat(totalPrice).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ''}
                  placeholder="Calculated" 
                  style={{ width: '100%', background: '#f5f5f5', fontWeight: '500', color: '#52c41a' }} 
                />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '8px' }}>
              <Form.Item
                name="machiningChargeFirst"
                label="M/C ch 1st groove (Tk)"
                tooltip="Machining charge for first dressing (grooving)"
              >
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>

              <Form.Item
                name="machiningChargeRegular"
                label="M/C ch/Dress (Tk)"
                tooltip="Machining charge for regular dressings"
              >
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>

              <Form.Item
                name="budgetPerSet"
                label="Budget/Set (Tk)"
                tooltip="Budget allocation for this set"
              >
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </div>
          </Card>

          {/* OPM Codes */}
          <Card title="ITEM CODE OPM" size="small">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <Form.Item
                name="itemCodeOPM1"
                label="OPM Code 1"
              >
                <Input />
              </Form.Item>

              <Form.Item
                name="itemCodeOPM2"
                label="OPM Code 2"
              >
                <Input />
              </Form.Item>
            </div>
          </Card>
        </Form>
      </Modal>

      {/* Add Pass Card Modal - New Design */}
      <AddPassCardModal
        visible={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setSelectedStand(null);
          setAvailableSets([]);
          setIsCopyMode(false);
          setSourcePassCard(null);
          form.resetFields();
        }}
        onAdd={handleAddPassCard}
        availableRolls={availableRolls}
        standList={standList}
        passCards={passCards}
        form={form}
        isCopyMode={isCopyMode}
        sourcePassCard={sourcePassCard}
      />

      {/* History Modal */}
      <Modal
        title={`Pass Card History - ${selectedRoll?.topRollNo}`}
        visible={isHistoryModalVisible}
        onCancel={() => setIsHistoryModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsHistoryModalVisible(false)} className="action-button-green">
            Close
          </Button>
        ]}
        width={1000}
      >
        {selectedRoll && (
          <Tabs defaultActiveKey="1">
            <TabPane tab="Roll Details" key="1">
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="Stand">{selectedRoll.stand}</Descriptions.Item>
                <Descriptions.Item label="Set No">{selectedRoll.setNo}</Descriptions.Item>
                <Descriptions.Item label="Top Roll No">{selectedRoll.topRollNo}</Descriptions.Item>
                <Descriptions.Item label="Bottom Roll No">{selectedRoll.bottomRollNo}</Descriptions.Item>
                <Descriptions.Item label="Roll Diameter">{selectedRoll.rollDia}</Descriptions.Item>
                <Descriptions.Item label="No. of Pass">{selectedRoll.noOfPass}</Descriptions.Item>
                <Descriptions.Item label="Template">{selectedRoll.template}</Descriptions.Item>
                <Descriptions.Item label="Product">{selectedRoll.product}</Descriptions.Item>
                <Descriptions.Item label="Pass Life (MT)">{selectedRoll.passLifeMT}</Descriptions.Item>
                <Descriptions.Item label="Dressing">{selectedRoll.dressing}</Descriptions.Item>
                <Descriptions.Item label="Manufacturer">{selectedRoll.manufacturer}</Descriptions.Item>
                <Descriptions.Item label="Roll Quality">{selectedRoll.rollQuality}</Descriptions.Item>
                <Descriptions.Item label="Barrel Length">{selectedRoll.barrelLength}</Descriptions.Item>
                <Descriptions.Item label="Total Length">{selectedRoll.totalLength}</Descriptions.Item>
                <Descriptions.Item label="Top Roll Price">{selectedRoll.topRollPrice}</Descriptions.Item>
                <Descriptions.Item label="Bottom Roll Price">{selectedRoll.bottomRollPrice}</Descriptions.Item>
                <Descriptions.Item label="Status">
                  <Tag color={selectedRoll.status === 'NEW' ? 'green' : 'blue'}>
                    {selectedRoll.status}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Created Date">{selectedRoll.createdDate}</Descriptions.Item>
              </Descriptions>
            </TabPane>

            <TabPane tab="Pass History" key="2">
              <Table
                columns={[
                  { title: 'Pass No', dataIndex: 'passNo', key: 'passNo', width: 80 },
                  { title: 'Date From', dataIndex: 'dateFrom', key: 'dateFrom', width: 120 },
                  { title: 'Date To', dataIndex: 'dateTo', key: 'dateTo', width: 120 },
                  { title: 'Production (MT)', dataIndex: 'productionMT', key: 'productionMT', width: 130 },
                  { title: 'Product', dataIndex: 'product', key: 'product', width: 150, render: (text, record) => selectedRoll?.productType && text ? `${selectedRoll.productType} - ${text}` : (text || 'N/A') },
                  { title: 'Remarks', dataIndex: 'remarks', key: 'remarks', width: 200 },
                  { title: 'Incharge', dataIndex: 'incharge', key: 'incharge', width: 120 }
                ]}
                dataSource={selectedRoll.passes}
                rowKey="passNo"
                size="small"
                pagination={false}
              />
            </TabPane>

            <TabPane tab="Dressing History" key="3">
              <Table
                columns={[
                  { title: 'Dressing No', dataIndex: 'dressingNo', key: 'dressingNo', width: 100 },
                  { title: 'Date', dataIndex: 'date', key: 'date', width: 120 },
                  { title: 'Collar Dia (mm)', dataIndex: 'collarDia', key: 'collarDia', width: 130 },
                  { title: 'Working Dia (mm)', dataIndex: 'workingDia', key: 'workingDia', width: 140 },
                  { title: 'Reduce Dia (mm)', dataIndex: 'reduceDia', key: 'reduceDia', width: 130 },
                  { title: 'Reset Work Dia (mm)', dataIndex: 'resetWorkDia', key: 'resetWorkDia', width: 160 }
                ]}
                dataSource={selectedRoll.dressingHistory}
                rowKey="dressingNo"
                size="small"
                pagination={false}
              />
            </TabPane>
          </Tabs>
        )}
      </Modal>

      {/* Pass Card Detail Modal with Full Editing */}
      <PassCardDetail
        visible={isDetailModalVisible}
        onClose={() => {
          setIsDetailModalVisible(false);
        }}
        passCard={selectedRoll}
        onSave={handleSavePassCard}
        standList={standList}
        onNavigateToStandList={(stand, setNo) => {
          // This would navigate to StandList component
          // For now, show notification about the navigation
          notification.info({
            message: 'Navigation',
            description: `Navigate to Stand List filtered by Stand: ${stand}, Set No: ${setNo}`,
            placement: 'topRight',
            duration: 4
          });
        }}
      />
    </div>
  );
};

export default PassCard;
