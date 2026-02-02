import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Select, DatePicker, Table, Button, Tabs, Descriptions, notification, Card, Row, Col, Divider, Tooltip } from 'antd';
import { PlusOutlined, DeleteOutlined, SaveOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import moment from 'moment';
import RollCalculations from '../utils/rollCalculations';

const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;

const PassCardDetail = ({ visible, onClose, passCard, onSave, onNavigateToStandList, standList }) => {
  const [form] = Form.useForm();
  const [rollData, setRollData] = useState({});
  const [dressingHistory, setDressingHistory] = useState([]);
  const [calculated, setCalculated] = useState({});
  const [activeTab, setActiveTab] = useState('1');

  const handleNavigateToStandList = () => {
    if (passCard && passCard.stand && passCard.setNo) {
      setActiveTab('4'); // Switch to Stand List Details tab
    }
  };

  useEffect(() => {
    if (passCard && visible) {
      // Initialize form with pass card data
      form.setFieldsValue({
        ...passCard,
        initialCollarDiaTop: passCard.initialCollarDiaTop || 381,
        initialCollarDiaBottom: passCard.initialCollarDiaBottom || 381,
        rollDiaMin: passCard.rollDiaMin || 325,
        neckWeight: passCard.neckWeight || 155,
        machiningChargeFirst: passCard.machiningChargeFirst || 7500,
        machiningChargeRegular: passCard.machiningChargeRegular || 5500,
        avgPassLife: passCard.avgPassLife || 2000,
        avgDressingAmount: passCard.avgDressingAmount || 3
      });

      // Calculate all metrics first and get the rollData
      const calculatedRollData = calculateAllMetrics(passCard);
      
      // Recalculate dressing history metrics with the roll data
      const dressingHistoryData = passCard.dressingHistory || [];
      if (dressingHistoryData.length > 0 && calculatedRollData.rollCostPerMm) {
        const updatedDressings = [];
        // Build dressings progressively so each can use calculated values from previous ones
        for (let index = 0; index < dressingHistoryData.length; index++) {
          const dressing = dressingHistoryData[index];
          const metrics = RollCalculations.calculateDressingMetrics(
            dressing,
            calculatedRollData,
            updatedDressings,  // Use progressively built array instead of original data
            index
          );
          updatedDressings.push({ ...dressing, ...metrics });
        }
        setDressingHistory(updatedDressings);
      } else {
        setDressingHistory(dressingHistoryData);
      }
    }
  }, [passCard, visible]);

  const calculateAllMetrics = (data) => {
    const topRollPrice = parseFloat(data.topRollPrice) || 0;
    const bottomRollPrice = parseFloat(data.bottomRollPrice) || 0;
    const initialCollarDiaTop = parseFloat(data.initialCollarDiaTop) || 381;
    const initialCollarDiaBottom = parseFloat(data.initialCollarDiaBottom) || 381;
    const rollDiaMin = parseFloat(data.rollDiaMin) || 325;
    const barrelLength = parseFloat(data.barrelLength) || 650;
    const neckWeight = parseFloat(data.neckWeight) || 155;
    const designNoOfPass = parseFloat(data.noOfPass) || 6;
    const actualNoOfPass = (data.dressingHistory && data.dressingHistory.length > 0)
      ? (RollCalculations.calculateActualNoOfPass(data.dressingHistory) || designNoOfPass)
      : designNoOfPass;
    const noOfPass = actualNoOfPass;
    const machiningChargeFirst = parseFloat(data.machiningChargeFirst) || 7500;
    const machiningChargeRegular = parseFloat(data.machiningChargeRegular) || 5500;
    const avgDressingAmount = parseFloat(data.avgDressingAmount) || 3;

    // Calculate basic metrics
    const totalPrice = RollCalculations.calculateTotalPrice(topRollPrice, bottomRollPrice);
    const avgCollarDia = RollCalculations.calculateAvgCollarDia(initialCollarDiaTop, initialCollarDiaBottom);
    const resetWorkDia = RollCalculations.calculateResetWorkDia(avgCollarDia, rollDiaMin);
    
    const topWeight = RollCalculations.calculateRollWeight(initialCollarDiaTop, barrelLength, neckWeight);
    const bottomWeight = RollCalculations.calculateRollWeight(initialCollarDiaBottom, barrelLength, neckWeight);
    const totalWeight = topWeight + bottomWeight;
    
    const costPerKg = RollCalculations.calculateCostPerKg(totalPrice, totalWeight);
    const rollCostPerMm = RollCalculations.calculateRollCostPerMm(totalPrice, resetWorkDia);
    const consumptionPerMm = RollCalculations.calculateConsumptionPerMm(totalWeight, resetWorkDia);

    // Budget calculations
    const budgetNoOfDressing = RollCalculations.calculateBudgetNoOfDressing(
      avgCollarDia, 
      rollDiaMin, 
      avgDressingAmount
    );

    const calculatedData = {
      totalPrice,
      avgCollarDia,
      resetWorkDia,
      topWeight,
      bottomWeight,
      totalWeight,
      costPerKg,
      rollCostPerMm,
      consumptionPerMm,
      budgetNoOfDressing,
      rollDiaMax: RollCalculations.calculateRollDiaMax(initialCollarDiaTop, rollDiaMin),
      rollDiaDiff: RollCalculations.calculateRollDiaDiff(initialCollarDiaBottom, rollDiaMin),
      noOfPass,
      machiningChargeFirst,
      machiningChargeRegular,
      avgDressingAmount,
      initialCollarDiaTop,
      rollDiaMin,
      barrelLength
    };

    setCalculated(calculatedData);
    setRollData({ ...data, ...calculatedData });
    
    return calculatedData;
  };

  const recalculateAllDressings = (dressings) => {
    const updated = [];
    // Build dressings progressively so each can use calculated values from previous ones
    for (let index = 0; index < dressings.length; index++) {
      const dressing = dressings[index];
      const metrics = RollCalculations.calculateDressingMetrics(
        dressing,
        rollData,
        updated,  // Use progressively built array
        index
      );
      updated.push({ ...dressing, ...metrics });
    }
    setDressingHistory(updated);
  };

  const handleFormChange = (changedValues, allValues) => {
    const calculatedRollData = calculateAllMetrics(allValues);
    
    // Recalculate all dressings if roll data changed
    if (dressingHistory.length > 0 && calculatedRollData.rollCostPerMm) {
      const updatedDressings = [];
      // Build dressings progressively so each can use calculated values from previous ones
      for (let index = 0; index < dressingHistory.length; index++) {
        const dressing = dressingHistory[index];
        const metrics = RollCalculations.calculateDressingMetrics(
          dressing,
          calculatedRollData,
          updatedDressings,  // Use progressively built array
          index
        );
        updatedDressings.push({ ...dressing, ...metrics });
      }
      setDressingHistory(updatedDressings);
    }
  };

  const addDressing = () => {
    const newDressing = {
      dressingNo: dressingHistory.length + 1,
      date: null,
      collarDia: 0,
      description: '',
      passes: Array(rollData.noOfPass || 6).fill(null).map((_, i) => ({
        passNo: i + 1,
        dateFrom: null,
        dateTo: null,
        productionMT: 0,
        product: '',
        remarks: '',
        incharge: ''
      }))
    };
    setDressingHistory([...dressingHistory, newDressing]);
  };

  const updateDressing = (index, field, value) => {
    const updated = [...dressingHistory];
    updated[index] = { ...updated[index], [field]: value };
    
    // Recalculate metrics for this dressing and all subsequent dressings
    // (since reduceDia depends on previous collar dia)
    if (rollData.rollCostPerMm) {
      for (let i = index; i < updated.length; i++) {
        const metrics = RollCalculations.calculateDressingMetrics(
          updated[i], 
          rollData, 
          updated,
          i
        );
        updated[i] = { ...updated[i], ...metrics };
      }
    }
    
    setDressingHistory(updated);
  };

  const updatePass = (dressingIndex, passIndex, field, value) => {
    const updated = [...dressingHistory];
    updated[dressingIndex].passes[passIndex] = {
      ...updated[dressingIndex].passes[passIndex],
      [field]: value
    };
    
    // Recalculate dressing metrics
    if (rollData.rollCostPerMm) {
      const metrics = RollCalculations.calculateDressingMetrics(
        updated[dressingIndex], 
        rollData,
        updated,
        dressingIndex
      );
      updated[dressingIndex] = { ...updated[dressingIndex], ...metrics };
    }
    
    setDressingHistory(updated);
  };

  const deleteDressing = (index) => {
    const updated = dressingHistory.filter((_, i) => i !== index);
    // Renumber dressings
    updated.forEach((d, i) => {
      d.dressingNo = i + 1;
    });
    setDressingHistory(updated);
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      const savedData = {
        ...passCard,
        ...values,
        dressingHistory,
        calculated
      };
      onSave(savedData);
      notification.success({
        message: 'Success',
        description: 'Pass card updated successfully',
        placement: 'topRight'
      });
      onClose();
    });
  };

  const dressingColumns = [
    {
      title: <span style={{ whiteSpace: 'nowrap' }}>Dressing No</span>,
      dataIndex: 'dressingNo',
      width: 80,
      fixed: 'left'
    },
    {
      title: 'Date',
      dataIndex: 'date',
      width: 120,
      ellipsis: true,
      render: (date, record, index) => (
        <DatePicker
          value={date ? moment(date) : null}
          onChange={(d) => updateDressing(index, 'date', d ? d.format('YYYY-MM-DD') : null)}
          style={{ width: '100%' }}
          size="small"
        />
      )
    },
    {
      title: 'Collar Dia',
      dataIndex: 'collarDia',
      width: 100,
      ellipsis: true,
      render: (value, record, index) => (
        <InputNumber
          value={value}
          onChange={(v) => updateDressing(index, 'collarDia', v)}
          style={{ width: '100%' }}
          size="small"
          step={0.1}
        />
      )
    },
    {
      title: 'Working Dia',
      dataIndex: 'workingDia',
      width: 100,
      ellipsis: true,
      render: (value) => value?.toFixed(2) || '-'
    },
    {
      title: 'Reduce Dia',
      dataIndex: 'reduceDia',
      width: 100,
      ellipsis: true,
      render: (value) => value?.toFixed(2) || '-'
    },
    {
      title: 'Reset Work Dia',
      dataIndex: 'resetWorkDia',
      width: 110,
      ellipsis: true,
      render: (value) => value?.toFixed(2) || '-'
    },
    {
      title: 'Production (MT)',
      dataIndex: 'productionTotal',
      width: 110,
      ellipsis: true,
      render: (value) => value ? value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) : '0'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>Formula: Total Roll Price ÷ Total Number of Dressings</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Total Roll Price = 500,000 Tk</code><br/>
              <code style={{ fontSize: '9px' }}>Total Dressings = 18</code><br/>
              <code style={{ fontSize: '9px' }}>Roll Cost = 500,000 ÷ 18 = 27,777.78 Tk</code>
            </div>
          </div>
        }>
          <span>Roll Cost <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'rollCostPerDressing',
      width: 110,
      ellipsis: true,
      render: (value) => value ? value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>First Dressing: Machining Charge First | Subsequent: Machining Charge Regular</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Dressing 1: 18,000 Tk (First)</code><br/>
              <code style={{ fontSize: '9px' }}>Dressing 2-18: 8,000 Tk (Regular)</code>
            </div>
          </div>
        }>
          <span>Machining <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'machiningCharge',
      width: 100,
      ellipsis: true,
      render: (value) => value ? value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) : '-'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>Formula: Roll Cost + Machining Charge</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Roll Cost = 27,777.78 Tk</code><br/>
              <code style={{ fontSize: '9px' }}>Machining = 8,000 Tk</code><br/>
              <code style={{ fontSize: '9px' }}>Total Cost = 27,777.78 + 8,000 = 35,777.78 Tk</code>
            </div>
          </div>
        }>
          <span>Total Cost <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'totalCostPerDressing',
      width: 110,
      ellipsis: true,
      render: (value) => value ? value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>Formula: Roll Cost Per Dressing ÷ Total Production (MT)</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Roll Cost = 27,777.78 Tk</code><br/>
              <code style={{ fontSize: '9px' }}>Production = 2,000 MT</code><br/>
              <code style={{ fontSize: '9px' }}>Roll Cost/MT = 27,777.78 ÷ 2,000 = 13.89 Tk/MT</code>
            </div>
          </div>
        }>
          <span>Roll Cost/MT <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'rollCostPerMT',
      width: 100,
      ellipsis: true,
      render: (value) => (value && value > 0) ? value.toFixed(2) : '-'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>Formula: Machining Charge ÷ Total Production (MT)</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Machining Charge = 8,000 Tk</code><br/>
              <code style={{ fontSize: '9px' }}>Production = 2,000 MT</code><br/>
              <code style={{ fontSize: '9px' }}>M/C Charge/MT = 8,000 ÷ 2,000 = 4.00 Tk/MT</code>
            </div>
          </div>
        }>
          <span>M/C Charge/MT <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'machiningChargePerMT',
      width: 110,
      ellipsis: true,
      render: (value) => (value && value > 0) ? value.toFixed(2) : '-'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>Formula: Roll Cost/MT + M/C Charge/MT</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Roll Cost/MT = 13.89 Tk/MT</code><br/>
              <code style={{ fontSize: '9px' }}>M/C Charge/MT = 4.00 Tk/MT</code><br/>
              <code style={{ fontSize: '9px' }}>Total Cost/MT = 13.89 + 4.00 = 17.89 Tk/MT</code>
            </div>
          </div>
        }>
          <span>Total Cost/MT <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'totalCostPerMT',
      width: 100,
      ellipsis: true,
      render: (value) => (value && value > 0) ? value.toFixed(2) : '-'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>Formula: Dressing Amount (mm) × Barrel Length (mm) × 7.85 ÷ 1000 (kg)</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Dressing Amount = 5.0 mm</code><br/>
              <code style={{ fontSize: '9px' }}>Barrel Length = 800 mm</code><br/>
              <code style={{ fontSize: '9px' }}>Weight = 5.0 × 800 × 7.85 ÷ 1000 = 31.40 kg</code>
            </div>
          </div>
        }>
          <span>Weight/Dress <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'weightPerDressing',
      width: 100,
      ellipsis: true,
      render: (value) => (value && value > 0) ? value.toFixed(2) : '-'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>Formula: Weight Per Dressing (kg) × Cost Per Kg</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Weight Per Dressing = 31.40 kg</code><br/>
              <code style={{ fontSize: '9px' }}>Cost Per Kg = 150 Tk/kg</code><br/>
              <code style={{ fontSize: '9px' }}>Weight Cost = 31.40 × 150 = 4,710 Tk</code>
            </div>
          </div>
        }>
          <span>Weight Cost/Dress <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'weightCostPerDressing',
      width: 130,
      ellipsis: true,
      render: (value) => (value && value > 0) ? value.toFixed(2) : '-'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>Formula: Weight Cost Per Dressing ÷ Total Production (MT)</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Weight Cost = 4,710 Tk</code><br/>
              <code style={{ fontSize: '9px' }}>Production = 2,000 MT</code><br/>
              <code style={{ fontSize: '9px' }}>Weight Cost/MT = 4,710 ÷ 2,000 = 2.36 Tk/MT</code>
            </div>
          </div>
        }>
          <span>Weight Cost/MT <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'weightCostPerMT',
      width: 120,
      ellipsis: true,
      render: (value) => (value && value > 0) ? value.toFixed(2) : '-'
    },
    {
      title: (
        <Tooltip placement="top" title={
          <div style={{ fontSize: '10px' }}>
            <div>Formula: Weight Per Dressing (kg) ÷ Total Production (MT)</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #555' }}>
              <strong>Example:</strong><br/>
              <code style={{ fontSize: '9px' }}>Weight Per Dressing = 31.40 kg</code><br/>
              <code style={{ fontSize: '9px' }}>Production = 2,000 MT</code><br/>
              <code style={{ fontSize: '9px' }}>Weight Con./MT = 31.40 ÷ 2,000 = 0.0157 kg/MT</code>
            </div>
          </div>
        }>
          <span>Weight Con./MT <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
        </Tooltip>
      ),
      dataIndex: 'weightConsumptionPerMT',
      width: 120,
      ellipsis: true,
      render: (value) => (value && value > 0) ? value.toFixed(4) : '-'
    },
    {
      title: 'Used Pass',
      dataIndex: 'usedPasses',
      width: 80,
      ellipsis: true
    },
    {
      title: 'Rejected',
      dataIndex: 'rejectedPasses',
      width: 80,
      ellipsis: true
    },
    {
      title: 'Balance',
      dataIndex: 'unusedPasses',
      width: 80,
      ellipsis: true
    },
    {
      title: 'Description',
      dataIndex: 'description',
      width: 200,
      render: (value, record, index) => (
        <Input.TextArea
          value={value}
          onChange={(e) => updateDressing(index, 'description', e.target.value)}
          style={{ width: '100%' }}
          size="small"
          rows={1}
          placeholder="Add description..."
        />
      )
    },
    {
      title: 'Actions',
      width: 60,
      fixed: 'right',
      render: (_, record, index) => (
        <Button
          type="link"
          danger
          size="small"
          icon={<DeleteOutlined />}
          onClick={() => deleteDressing(index)}
        />
      )
    }
  ];

  return (
    <Modal
      title={`Pass Card Details - ${passCard?.topRollNo || ''}`}
      visible={visible}
      onCancel={onClose}
      width="95%"
      style={{ top: 20 }}
      footer={[
        <Button key="close" onClick={onClose} style={{ borderRadius: '0' }}>
          Cancel
        </Button>,
        <Button 
          key="save" 
          icon={<SaveOutlined />} 
          onClick={handleSave}
          className="action-button-green"
          style={{ borderRadius: '0' }}
        >
          Save Changes
        </Button>
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        onValuesChange={handleFormChange}
        size="small"
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Roll Details" key="1">
            <Card title="Basic Information" size="small" style={{ marginBottom: 8 }}>
              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item name="stand" label="Stand" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="section" label="Section">
                    <Input placeholder="e.g., WRM-3" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="rollPosition" label="Roll Position">
                    <Select
                      showSearch
                      filterOption={(input, option) =>
                        (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      placeholder="Select position"
                    >
                      <Select.Option value="Running">Running</Select.Option>
                      <Select.Option value="Standby">Standby</Select.Option>
                      <Select.Option value="Circulation">Circulation</Select.Option>
                      <Select.Option value="Discarded">Discarded</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="setNo" label="Set No">
                    <Input 
                      addonAfter={
                        passCard?.setNo ? (
                          <a 
                            onClick={handleNavigateToStandList}
                            style={{ color: '#52c41a', cursor: 'pointer' }}
                          >
                            View in Stand List
                          </a>
                        ) : null
                      }
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item name="topRollNo" label="Top Roll No" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="bottomRollNo" label="Bottom Roll No" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="manufacturer" label="Manufacturer">
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="rollQuality" label="Roll Quality">
                    <Input />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item name="product" label="Product">
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="productType" label="Product Type">
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="template" label="Template">
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="noOfPass" label="No. of Pass">
                    <InputNumber style={{ width: '100%' }} min={1} />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item name="passLifeMT" label="Pass Life (MT)">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="Dimensions & Pricing" size="small" style={{ marginBottom: 8 }}>
              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item 
                    name="rollDia" 
                    label="Current Collar Dia (mm)" 
                    tooltip={
                      <div style={{ fontSize: '11px' }}>
                        <div>Calculated current diameter after dressing</div>
                        <div style={{ marginTop: '4px' }}>Formula: Initial Collar Dia - (Avg Dressing Amount × 3)</div>
                        <div style={{ marginTop: '2px' }}>Assumes 3 dressings performed</div>
                      </div>
                    }
                  >
                    <InputNumber style={{ width: '100%' }} step={0.01} disabled />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="rollDiaMax" label="Roll B/D Max (mm)" tooltip="Maximum roll body diameter">
                    <InputNumber style={{ width: '100%' }} step={0.1} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="rollDiaMin" label="Roll Dia Min (mm)" tooltip="Minimum allowable diameter before replacement">
                    <InputNumber style={{ width: '100%' }} step={0.1} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item label="Working Dia (mm)">
                    <Input value={calculated.resetWorkDia?.toFixed(2) || '-'} disabled style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item name="initialCollarDiaTop" label="Initial Collar Dia Top (mm)">
                    <InputNumber style={{ width: '100%' }} step={0.1} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="initialCollarDiaBottom" label="Initial Collar Dia Bottom (mm)">
                    <InputNumber style={{ width: '100%' }} step={0.1} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="barrelLength" label="Barrel Length (mm)">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="totalLength" label="Total Length (mm)">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item name="neckWeight" label="Neck Weight (Kg)">
                    <InputNumber style={{ width: '100%' }} step={0.1} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="hardnessTop" label="Hardness Top (s-h&quot;c&quot;)">
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="hardnessBottom" label="Hardness Bottom (s-h&quot;c&quot;)">
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="dressing" label="Avg. Dressing Amount (mm)">
                    <InputNumber style={{ width: '100%' }} min={0} step={0.1} />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item name="topRollPrice" label="Top Roll Price (Tk)">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="bottomRollPrice" label="Bottom Roll Price (Tk)">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="dressing" label="Dressing">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item name="machiningChargeFirst" label="M/C ch 1st groove (Tk)">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="machiningChargeRegular" label="M/C ch/Dress (Tk)">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="budgetPerSet" label="Budget/Set (Tk)">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="Calculated Values" size="small" style={{ marginBottom: 8 }}>
              <Descriptions bordered column={4} size="small">
                <Descriptions.Item label={
                  <Tooltip title="Formula: Top Roll Price + Bottom Roll Price">
                    <span>Total Price (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.totalPrice?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: (Initial Collar Dia Top + Initial Collar Dia Bottom) ÷ 2">
                    <span>Avg Collar Dia <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.avgCollarDia?.toFixed(2)}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Avg Collar Dia - Roll Dia Min">
                    <span>Working Dia (mm) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.resetWorkDia?.toFixed(2)}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Avg Collar Dia - Roll Dia Min">
                    <span>Reset Work Dia <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.resetWorkDia?.toFixed(2)}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: (Avg Collar Dia - Roll Dia Min) ÷ Avg Dressing Amount">
                    <span>Budget No. Dressing <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.budgetNoOfDressing}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Initial Collar Dia Top - Roll Dia Min">
                    <span>Roll Dia Max <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.rollDiaMax}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Initial Collar Dia Bottom - Roll Dia Min">
                    <span>Roll Dia Diff <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.rollDiaDiff}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: [(Collar Dia² - Roll Dia Min²) × Barrel Length × 7.85 ÷ 4000000] + Neck Weight">
                    <span>Top Weight (Kg) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.topWeight?.toFixed(2)}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: [(Collar Dia² - Roll Dia Min²) × Barrel Length × 7.85 ÷ 4000000] + Neck Weight">
                    <span>Bottom Weight (Kg) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.bottomWeight?.toFixed(2)}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Top Weight + Bottom Weight">
                    <span>Total Weight (Kg) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.totalWeight?.toFixed(2)}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Total Price ÷ Total Weight">
                    <span>Cost/Kg (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.costPerKg?.toFixed(2)}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Total Price ÷ Reset Work Dia">
                    <span>Roll Cost/mm (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.rollCostPerMm?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Total Weight ÷ Reset Work Dia">
                    <span>Consumption/mm (Kg) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>{calculated.consumptionPerMm?.toFixed(2)}</Descriptions.Item>
              </Descriptions>
            </Card>

            <Card title="Pass & Dressing Configuration" size="small">
              <Row gutter={8}>
                <Col span={6}>
                  <Form.Item name="noOfPass" label="No. of Pass">
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="avgPassLife" label="Avg Pass Life (MT)">
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="avgDressingAmount" label="Avg Dressing Amount (mm)">
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item label="Budget No. of Dressing">
                    <Input value={calculated.budgetNoOfDressing} disabled />
                  </Form.Item>
                </Col>
              </Row>
              
              <Row gutter={8}>
                <Col span={8}>
                  <Form.Item name="machiningChargeFirst" label="Machining Charge (1st)">
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="machiningChargeRegular" label="Machining Charge (Regular)">
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="hardnessTop" label="Hardness Top">
                    <Input />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </TabPane>

          <TabPane tab="Dressing History" key="2">
            <div style={{ marginBottom: 8 }}>
              <Button
                icon={<PlusOutlined />}
                onClick={addDressing}
                className="action-button-green"
                style={{ borderRadius: '0', height: '32px' }}
              >
                Add Dressing
              </Button>
            </div>
            
            {dressingHistory.length > 0 && (
              <Table
                columns={dressingColumns}
                dataSource={dressingHistory}
                rowKey="dressingNo"
                scroll={{ x: 2600, y: 400 }}
                pagination={{
                  pageSize: 20,
                  showSizeChanger: true,
                  showTotal: (total) => `Total ${total} items`,
                  pageSizeOptions: ['10', '20', '50', '100']
                }}
                size="small"
                className="roll-table"
                expandable={{
                  expandedRowRender: (record, index) => (
                    <PassTable
                      passes={record.passes || []}
                      dressingIndex={index}
                      onUpdatePass={updatePass}
                    />
                  )
                }}
              />
            )}
          </TabPane>

          <TabPane tab="Summary & Budget" key="3">
            <Card title="Totals Summary" size="small" style={{ marginBottom: 8 }}>
              <Descriptions bordered column={4} size="small">
                <Descriptions.Item label={
                  <Tooltip title="Count of all dressing entries in history">
                    <span>Total Dressings <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {dressingHistory.length}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Sum of all production from dressing history">
                    <span>Total Production (MT) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Average reduce diameter across all dressings">
                    <span>Avg Reduce Dia (mm) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const validDressings = dressingHistory.filter(d => d.reduceDia > 0);
                    if (validDressings.length === 0) return '-';
                    const total = validDressings.reduce((sum, d) => sum + d.reduceDia, 0);
                    return (total / validDressings.length).toFixed(2);
                  })()}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Total Production ÷ Total Dressings">
                    <span>Avg Rolled MT/Dressing <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const validDressings = dressingHistory.filter(d => d.productionTotal > 0);
                    if (validDressings.length === 0) return '-';
                    const total = validDressings.reduce((sum, d) => sum + d.productionTotal, 0);
                    return (total / validDressings.length).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
                  })()}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Sum of all roll costs per dressing">
                    <span>Total Roll Cost (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {dressingHistory.reduce((sum, d) => sum + (d.rollCostPerDressing || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Sum of all machining charges">
                    <span>Total Machining (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {dressingHistory.reduce((sum, d) => sum + (d.machiningCharge || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Sum of all total costs per dressing">
                    <span>Total Cost (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {dressingHistory.reduce((sum, d) => sum + (d.totalCostPerDressing || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Total Cost ÷ Total Production (MT)">
                    <span>Avg Total Cost/MT (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const totalCost = dressingHistory.reduce((sum, d) => sum + (d.totalCostPerDressing || 0), 0);
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    return totalProd > 0 ? (totalCost / totalProd).toFixed(2) : '-';
                  })()}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Average roll cost per dressing across all dressings">
                    <span>Avg Roll Cost/Dressing <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const validDressings = dressingHistory.filter(d => d.rollCostPerDressing > 0);
                    if (validDressings.length === 0) return '-';
                    const total = validDressings.reduce((sum, d) => sum + d.rollCostPerDressing, 0);
                    return (total / validDressings.length).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                  })()}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Sum of all weight consumed per dressing">
                    <span>Total Weight (Kg) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {dressingHistory.reduce((sum, d) => sum + (d.weightPerDressing || 0), 0).toFixed(2)}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Sum of all weight costs per dressing">
                    <span>Total Weight Cost (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {dressingHistory.reduce((sum, d) => sum + (d.weightCostPerDressing || 0), 0).toFixed(2)}
                </Descriptions.Item>
                <Descriptions.Item label={
                  <Tooltip title="Formula: Total Weight Cost ÷ Total Production (MT)">
                    <span>Avg Weight Cost/MT (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const totalWeightCost = dressingHistory.reduce((sum, d) => sum + (d.weightCostPerDressing || 0), 0);
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    return totalProd > 0 ? (totalWeightCost / totalProd).toFixed(2) : '-';
                  })()}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Card title="Budget vs Actual" size="small">
              <Descriptions bordered column={3} size="small">
                <Descriptions.Item label="Description" span={1}><strong>Budget</strong></Descriptions.Item>
                <Descriptions.Item label=" " span={1}><strong>Actual</strong></Descriptions.Item>
                <Descriptions.Item label=" " span={1}><strong>Balance</strong></Descriptions.Item>
                
                <Descriptions.Item label={
                  <Tooltip title="Budget: Design No. of Pass from roll specification | Actual: Calculated from dressing history (max pass number) | Balance: Actual - Budget">
                    <span>No. of Pass <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {rollData.noOfPass || 6}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const designNoOfPass = rollData.noOfPass || 6;
                    const actualNoOfPass = (dressingHistory && dressingHistory.length > 0)
                      ? (RollCalculations.calculateActualNoOfPass(dressingHistory) || designNoOfPass)
                      : designNoOfPass;
                    return actualNoOfPass;
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const designNoOfPass = rollData.noOfPass || 6;
                    const actualNoOfPass = (dressingHistory && dressingHistory.length > 0)
                      ? (RollCalculations.calculateActualNoOfPass(dressingHistory) || designNoOfPass)
                      : designNoOfPass;
                    return actualNoOfPass - designNoOfPass;
                  })()}
                </Descriptions.Item>

                <Descriptions.Item label={
                  <Tooltip title="Budget: Avg Dressing Amount from config | Actual: Sum of all reduce diameters ÷ Total dressings | Balance: Actual - Budget">
                    <span>Avg. Reduce Dia (mm) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {rollData.avgDressingAmount || 3}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const validDressings = dressingHistory.filter(d => d.reduceDia > 0);
                    if (validDressings.length === 0) return '-';
                    const total = validDressings.reduce((sum, d) => sum + d.reduceDia, 0);
                    return (total / validDressings.length).toFixed(2);
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const budget = rollData.avgDressingAmount || 3;
                    const validDressings = dressingHistory.filter(d => d.reduceDia > 0);
                    if (validDressings.length === 0) return '-';
                    const total = validDressings.reduce((sum, d) => sum + d.reduceDia, 0);
                    const actual = total / validDressings.length;
                    return (actual - budget).toFixed(2);
                  })()}
                </Descriptions.Item>

                <Descriptions.Item label={
                  <Tooltip title="Budget: [(Avg Collar Dia - Roll Dia Min) ÷ Avg Dressing Amount] + 1 | Actual: Count of dressings with Collar Dia > 0 | Balance: Budget - Actual">
                    <span>No. of Dressing <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    return Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {dressingHistory.filter(d => d.collarDia > 0).length}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    const budget = Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                    const actual = dressingHistory.filter(d => d.collarDia > 0).length;
                    return budget - actual;
                  })()}
                </Descriptions.Item>

                <Descriptions.Item label={
                  <Tooltip title="Budget: Avg Pass Life from config | Actual: Total Production ÷ (Actual Dressings × No. of Pass) | Balance: Actual - Budget">
                    <span>Avg. Rolled MT/Pass <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {rollData.avgPassLife || 2000}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    const actualDressings = dressingHistory.filter(d => d.collarDia > 0).length;
                    const noOfPass = rollData.noOfPass || 6;
                    return actualDressings > 0 ? Math.round(totalProd / (actualDressings * noOfPass)) : '-';
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const budget = rollData.avgPassLife || 2000;
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    const actualDressings = dressingHistory.filter(d => d.collarDia > 0).length;
                    const noOfPass = rollData.noOfPass || 6;
                    const actual = actualDressings > 0 ? Math.round(totalProd / (actualDressings * noOfPass)) : 0;
                    return actual - budget;
                  })()}
                </Descriptions.Item>

                <Descriptions.Item label={
                  <Tooltip title="Budget: No. of Pass × No. of Dressing × Avg Pass Life | Actual: Sum of all production from dressing history | Balance: Actual - Budget">
                    <span>Total Roll Life (MT) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const noOfPass = rollData.noOfPass || 6;
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    const noOfDressing = Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                    const avgPassLife = rollData.avgPassLife || 2000;
                    return (noOfPass * noOfDressing * avgPassLife).toLocaleString('en-US');
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0).toLocaleString('en-US')}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const noOfPass = rollData.noOfPass || 6;
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    const noOfDressing = Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                    const avgPassLife = rollData.avgPassLife || 2000;
                    const budget = noOfPass * noOfDressing * avgPassLife;
                    const actual = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    return (actual - budget).toLocaleString('en-US');
                  })()}
                </Descriptions.Item>

                <Descriptions.Item label={
                  <Tooltip title="Budget: Total Price ÷ No. of Dressing | Actual: Sum of all roll costs ÷ Total Production | Balance: Actual - Budget">
                    <span>Roll Cost Tk./MT <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const totalPrice = calculated.totalPrice || 0;
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    const noOfDressing = Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                    return noOfDressing > 0 ? (totalPrice / noOfDressing).toFixed(2) : '-';
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const totalRollCost = dressingHistory.reduce((sum, d) => sum + (d.rollCostPerDressing || 0), 0);
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    return totalProd > 0 ? (totalRollCost / totalProd).toFixed(2) : '-';
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const totalPrice = calculated.totalPrice || 0;
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    const noOfDressing = Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                    const budget = noOfDressing > 0 ? totalPrice / noOfDressing : 0;
                    
                    const totalRollCost = dressingHistory.reduce((sum, d) => sum + (d.rollCostPerDressing || 0), 0);
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    const actual = totalProd > 0 ? totalRollCost / totalProd : 0;
                    
                    return (actual - budget).toFixed(2);
                  })()}
                </Descriptions.Item>

                <Descriptions.Item label={
                  <Tooltip title="Budget: [1st Charge + (Regular Charge × (No. of Dressing - 1))] ÷ Total Roll Life | Actual: Sum of machining charges ÷ Total Production | Balance: Actual - Budget">
                    <span>Machining Charge Tk./MT <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const noOfPass = rollData.noOfPass || 6;
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    const noOfDressing = Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                    const avgPassLife = rollData.avgPassLife || 2000;
                    const totalRollLife = noOfPass * noOfDressing * avgPassLife;
                    
                    const firstCharge = rollData.machiningChargeFirst || 7500;
                    const regularCharge = rollData.machiningChargeRegular || 5500;
                    const totalMachining = firstCharge + (regularCharge * (noOfDressing - 1));
                    
                    return totalRollLife > 0 ? (totalMachining / totalRollLife).toFixed(2) : '-';
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const totalMachining = dressingHistory.reduce((sum, d) => sum + (d.machiningCharge || 0), 0);
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    return totalProd > 0 ? (totalMachining / totalProd).toFixed(2) : '-';
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const noOfPass = rollData.noOfPass || 6;
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    const noOfDressing = Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                    const avgPassLife = rollData.avgPassLife || 2000;
                    const totalRollLife = noOfPass * noOfDressing * avgPassLife;
                    
                    const firstCharge = rollData.machiningChargeFirst || 7500;
                    const regularCharge = rollData.machiningChargeRegular || 5500;
                    const totalMachining = firstCharge + (regularCharge * (noOfDressing - 1));
                    const budget = totalRollLife > 0 ? totalMachining / totalRollLife : 0;
                    
                    const actualMachining = dressingHistory.reduce((sum, d) => sum + (d.machiningCharge || 0), 0);
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    const actual = totalProd > 0 ? actualMachining / totalProd : 0;
                    
                    return (actual - budget).toFixed(2);
                  })()}
                </Descriptions.Item>

                <Descriptions.Item label={
                  <Tooltip title="Budget: Roll Cost/MT + Machining Charge/MT | Actual: Sum of all total costs ÷ Total Production | Balance: Actual - Budget">
                    <span>Total Cost Tk./MT <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                  </Tooltip>
                }>
                  {(() => {
                    const totalPrice = calculated.totalPrice || 0;
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    const noOfDressing = Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                    const rollCostPerMT = noOfDressing > 0 ? totalPrice / noOfDressing : 0;
                    
                    const noOfPass = rollData.noOfPass || 6;
                    const avgPassLife = rollData.avgPassLife || 2000;
                    const totalRollLife = noOfPass * noOfDressing * avgPassLife;
                    const firstCharge = rollData.machiningChargeFirst || 7500;
                    const regularCharge = rollData.machiningChargeRegular || 5500;
                    const totalMachining = firstCharge + (regularCharge * (noOfDressing - 1));
                    const machiningCostPerMT = totalRollLife > 0 ? totalMachining / totalRollLife : 0;
                    
                    return (rollCostPerMT + machiningCostPerMT).toFixed(2);
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const totalCost = dressingHistory.reduce((sum, d) => sum + (d.totalCostPerDressing || 0), 0);
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    return totalProd > 0 ? (totalCost / totalProd).toFixed(2) : '-';
                  })()}
                </Descriptions.Item>
                <Descriptions.Item>
                  {(() => {
                    const totalPrice = calculated.totalPrice || 0;
                    const avgCollarDia = calculated.avgCollarDia || 381;
                    const rollDiaMin = rollData.rollDiaMin || 325;
                    const avgDressingAmount = rollData.avgDressingAmount || 3;
                    const noOfDressing = Math.floor((avgCollarDia - rollDiaMin) / avgDressingAmount) + 1;
                    const rollCostPerMT = noOfDressing > 0 ? totalPrice / noOfDressing : 0;
                    
                    const noOfPass = rollData.noOfPass || 6;
                    const avgPassLife = rollData.avgPassLife || 2000;
                    const totalRollLife = noOfPass * noOfDressing * avgPassLife;
                    const firstCharge = rollData.machiningChargeFirst || 7500;
                    const regularCharge = rollData.machiningChargeRegular || 5500;
                    const totalMachining = firstCharge + (regularCharge * (noOfDressing - 1));
                    const machiningCostPerMT = totalRollLife > 0 ? totalMachining / totalRollLife : 0;
                    const budget = rollCostPerMT + machiningCostPerMT;
                    
                    const totalCost = dressingHistory.reduce((sum, d) => sum + (d.totalCostPerDressing || 0), 0);
                    const totalProd = dressingHistory.reduce((sum, d) => sum + (d.productionTotal || 0), 0);
                    const actual = totalProd > 0 ? totalCost / totalProd : 0;
                    
                    return (actual - budget).toFixed(2);
                  })()}
                </Descriptions.Item>

                {rollData.budgetPerSet > 0 && (
                  <>
                    <Descriptions.Item label={
                      <Tooltip title="Budget: Pre-defined budget per set | Actual: Sum of all total costs per dressing | Balance: Actual - Budget">
                        <span>Budget/Set (Tk) <QuestionCircleOutlined style={{ fontSize: '12px', color: '#1890ff' }} /></span>
                      </Tooltip>
                    }>
                      {rollData.budgetPerSet?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Descriptions.Item>
                    <Descriptions.Item>
                      {dressingHistory.reduce((sum, d) => sum + (d.totalCostPerDressing || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Descriptions.Item>
                    <Descriptions.Item>
                      {(() => {
                        const budget = rollData.budgetPerSet || 0;
                        const actual = dressingHistory.reduce((sum, d) => sum + (d.totalCostPerDressing || 0), 0);
                        return (actual - budget).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                      })()}
                    </Descriptions.Item>
                  </>
                )}
              </Descriptions>
            </Card>
          </TabPane>

          <TabPane tab="Set Details" key="4">
            {passCard && standList && (() => {
              const standData = standList.filter(
                item => item.standNo === passCard.stand && item.setNo === passCard.setNo
              );
              
              if (standData.length === 0) {
                return (
                  <Card title="Stand & Set Information" size="small">
                    <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                      No data found in Stand List for Stand: {passCard.stand}, Set No: {passCard.setNo}
                    </div>
                  </Card>
                );
              }
              
              const data = standData[0]; // Get first matching record
              
              return (
                <>
                  <Card title="Basic Information" size="small" style={{ marginBottom: 8 }}>
                    <Row gutter={8}>
                      <Col span={6}>
                        <Form.Item label="Stand">
                          <Input value={data.standNo} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Set No">
                          <Input value={data.setNo} disabled style={{ background: '#f5f5f5', color: '#52c41a', fontWeight: '500' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Type">
                          <Input value={data.stdType} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Section">
                          <Input value={data.section} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={8}>
                      <Col span={6}>
                        <Form.Item label="Template No">
                          <Input value={data.templateNo} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="No. of Pass">
                          <Input value={data.noOfPass} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Roll Position">
                          <Input value={data.rollPosition} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Manufacturer">
                          <Input value={data.manufacturer} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={8}>
                      <Col span={6}>
                        <Form.Item label="Product Name">
                          <Input value={data.productName} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Product Size">
                          <Input value={data.productSize} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Neck Weight (Kg)">
                          <Input value={data.neckWeight} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>

                  <Card title="Roll Dimensions" size="small" style={{ marginBottom: 8 }}>
                    <Row gutter={8}>
                      <Col span={6}>
                        <Form.Item label="Max Dia (mm)">
                          <Input value={data.maxDia} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Minimum Dia (mm)">
                          <Input value={data.minimumDia} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Current Dia (mm)">
                          <Input value={data.currentDia} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Working Dia (mm)">
                          <Input value={data.workingDia} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>

                  <Card title="Pricing Information" size="small" style={{ marginBottom: 8 }}>
                    <Row gutter={8}>
                      <Col span={8}>
                        <Form.Item label="Top Roll Price (Tk)">
                          <Input 
                            value={parseFloat(data.topRollPrice || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} 
                            disabled 
                            style={{ background: '#f5f5f5' }} 
                          />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item label="Bottom Roll Price (Tk)">
                          <Input 
                            value={parseFloat(data.bottomRollPrice || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} 
                            disabled 
                            style={{ background: '#f5f5f5' }} 
                          />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item label="Total Price (Tk)">
                          <Input 
                            value={parseFloat(data.totalPrice || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} 
                            disabled 
                            style={{ background: '#f5f5f5', color: '#52c41a', fontWeight: '500' }} 
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={8}>
                      <Col span={12}>
                        <Form.Item label="Roll Cost/MT (Tk)">
                          <Input value={data.rollCostPerMT} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>

                  <Card title="Dressing & Pass Life" size="small" style={{ marginBottom: 8 }}>
                    <Row gutter={8}>
                      <Col span={6}>
                        <Form.Item label="Budget Dressing Amount">
                          <Input value={data.budgetedDressingAmount} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Actual Avg Dressing">
                          <Input value={data.actualAvgDressingAmount} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Budget Avg Pass Life">
                          <Input value={data.budgetAvgPassLife} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item label="Avg Pass Life">
                          <Input value={data.avgPassLife} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={8}>
                      <Col span={8}>
                        <Form.Item label="Balance Roll Life">
                          <Input value={data.balanceRollLife} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item label="Balance Roll Value (Tk)">
                          <Input value={data.balanceRollValue} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item label="Production Balance Life">
                          <Input value={data.productionBalanceRollLife} disabled style={{ background: '#f5f5f5' }} />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>
                </>
              );
            })()}
          </TabPane>
        </Tabs>
      </Form>
    </Modal>
  );
};

const PassTable = ({ passes, dressingIndex, onUpdatePass }) => {
  const passColumns = [
    {
      title: 'Pass',
      dataIndex: 'passNo',
      width: 60
    },
    {
      title: 'Date From',
      dataIndex: 'dateFrom',
      width: 130,
      render: (date, record, index) => (
        <DatePicker
          value={date ? moment(date) : null}
          onChange={(d) => onUpdatePass(dressingIndex, index, 'dateFrom', d ? d.format('YYYY-MM-DD') : null)}
          style={{ width: '100%' }}
          size="small"
        />
      )
    },
    {
      title: 'Date To',
      dataIndex: 'dateTo',
      width: 130,
      render: (date, record, index) => (
        <DatePicker
          value={date ? moment(date) : null}
          onChange={(d) => onUpdatePass(dressingIndex, index, 'dateTo', d ? d.format('YYYY-MM-DD') : null)}
          style={{ width: '100%' }}
          size="small"
        />
      )
    },
    {
      title: 'Production (MT)',
      dataIndex: 'productionMT',
      width: 120,
      render: (value, record, index) => (
        <InputNumber
          value={value}
          onChange={(v) => onUpdatePass(dressingIndex, index, 'productionMT', v)}
          style={{ width: '100%' }}
          size="small"
        />
      )
    },
    {
      title: 'Product',
      dataIndex: 'product',
      width: 120,
      render: (value, record, index) => (
        <Select
          value={value || undefined}
          onChange={(v) => onUpdatePass(dressingIndex, index, 'product', v)}
          style={{ width: '100%' }}
          size="small"
          showSearch
          allowClear
          placeholder="Select product"
          options={[
            { value: 'D-5X10', label: 'D-5X10' },
            { value: 'Rebar', label: 'Rebar' },
            { value: 'RB_8', label: 'RB_8' },
            { value: 'RB_10', label: 'RB_10' },
            { value: 'RB_12', label: 'RB_12' },
            { value: 'RB_16', label: 'RB_16' },
            { value: 'RB_20', label: 'RB_20' },
            { value: 'RB_25', label: 'RB_25' },
            { value: '[75x40', label: '[75x40' },
            { value: '[100x50', label: '[100x50' },
            { value: '[125X65', label: '[125X65' },
            { value: 'C_100*50', label: 'C_100*50' },
            { value: 'E. Angle', label: 'E. Angle' },
            { value: 'A_25', label: 'A_25' },
            { value: 'A_100', label: 'A_100' },
            { value: '<50', label: '<50' },
            { value: '<75', label: '<75' },
            { value: '<90', label: '<90' },
            { value: '<100', label: '<100' }
          ]}
        />
      )
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      width: 200,
      render: (value, record, index) => (
        <Input
          value={value}
          onChange={(e) => onUpdatePass(dressingIndex, index, 'remarks', e.target.value)}
          size="small"
        />
      )
    },
    {
      title: 'Incharge',
      dataIndex: 'incharge',
      width: 120,
      render: (value, record, index) => (
        <Input
          value={value}
          onChange={(e) => onUpdatePass(dressingIndex, index, 'incharge', e.target.value)}
          size="small"
        />
      )
    }
  ];

  return (
    <Table
      columns={passColumns}
      dataSource={passes}
      rowKey="passNo"
      pagination={false}
      size="small"
      bordered
    />
  );
};

export default PassCardDetail;
