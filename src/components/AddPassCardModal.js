import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, InputNumber, Select, Card, Row, Col, Tooltip } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

const { Option } = Select;

const AddPassCardModal = ({
  visible,
  onCancel,
  onAdd,
  availableRolls,
  standList,
  passCards,
  form,
  isCopyMode = false,
  sourcePassCard = null
}) => {
  const [calculated, setCalculated] = useState({
    workingDia: null,
    totalPrice: null,
    costPerKg: null,
    topRollWeight: null,
    bottomRollWeight: null,
    totalRollWeight: null,
    consumptionPerMm: null,
    rollCostPerMm: null
  });

  const [selectedStand, setSelectedStand] = useState(null);
  const [availableSets, setAvailableSets] = useState([]);
  const [topRollManufacturer, setTopRollManufacturer] = useState('');
  const [bottomRollManufacturer, setBottomRollManufacturer] = useState('');

  // Reset all state when modal is opened or when switching between copy/add modes
  useEffect(() => {
    if (visible) {
      // If not in copy mode, clear everything
      if (!isCopyMode) {
        setCalculated({
          workingDia: null,
          totalPrice: null,
          costPerKg: null,
          topRollWeight: null,
          bottomRollWeight: null,
          totalRollWeight: null,
          consumptionPerMm: null,
          rollCostPerMm: null
        });
        setSelectedStand(null);
        setAvailableSets([]);
        setTopRollManufacturer('');
        setBottomRollManufacturer('');
        form.resetFields();
      }
    }
  }, [visible, isCopyMode, form]);

  // Get unique stands
  const getUniqueStands = () => {
    return [...new Set(standList.map(s => s.standNo).filter(Boolean))].sort();
  };

  // Get set numbers for selected stand
  const getSetNumbersForStand = (standNo) => {
    if (!standNo) return [];
    return [...new Set(standList.filter(s => s.standNo === standNo).map(s => s.setNo).filter(Boolean))].sort();
  };

  // Validate Set No uniqueness
  const validateSetNo = (rule, value) => {
    if (!value) return Promise.resolve();
    
    const selectedStandVal = form.getFieldValue('stand');
    if (!selectedStandVal) {
      return Promise.reject(new Error('Please select a stand first'));
    }
    
    const duplicateInStandList = standList.find(
      item => item.standNo === selectedStandVal && 
              item.setNo && 
              item.setNo.trim().toLowerCase() === value.trim().toLowerCase()
    );
    
    if (duplicateInStandList) {
      return Promise.reject(new Error(`Set No "${value}" already exists for stand "${selectedStandVal}"`));
    }
    
    const duplicateInPassCards = passCards.find(
      card => card.stand === selectedStandVal && 
              card.setNo && 
              card.setNo.trim().toLowerCase() === value.trim().toLowerCase()
    );
    
    if (duplicateInPassCards) {
      return Promise.reject(new Error(`Set No "${value}" already exists for stand "${selectedStandVal}"`));
    }
    
    return Promise.resolve();
  };

  // Handle stand selection
  const handleStandSelect = (standNo) => {
    setSelectedStand(standNo);
    const sets = getSetNumbersForStand(standNo);
    setAvailableSets(sets);
    
    const standData = standList.find(s => s.standNo === standNo);
    if (standData) {
      form.setFieldsValue({
        neckWeight: standData.neckWeight || 155
      });
    }
  };

  // Handle top roll selection
  const handleTopRollSelect = (rollNo) => {
    const roll = availableRolls.find(r => r.rollNo === rollNo);
    if (roll) {
      setTopRollManufacturer(roll.mfgSupplier || '');
      form.setFieldsValue({
        rollBDMaxTop: roll.barrelDia,
        manufacturer: roll.mfgSupplier,
        rollQuality: roll.material,
        barrelLength: roll.barrelLength,
        totalLength: roll.totalLength,
        hardnessTop: roll.hardnessQuality,
        topRollPrice: parseFloat(roll.costTK) || 0,
        initialCollarDiaTop: roll.barrelDia || 381
      });
    }
  };

  // Handle bottom roll selection
  const handleBottomRollSelect = (rollNo) => {
    const roll = availableRolls.find(r => r.rollNo === rollNo);
    if (roll) {
      setBottomRollManufacturer(roll.mfgSupplier || '');
      form.setFieldsValue({
        rollBDMaxBottom: roll.barrelDia,
        hardnessBottom: roll.hardnessQuality,
        bottomRollPrice: parseFloat(roll.costTK) || 0,
        initialCollarDiaBottom: roll.barrelDia || 381
      });
    }
  };

  // Recalculate function to be called when form values change
  const recalculate = () => {
    const values = form.getFieldsValue();
    const newCalculated = {};

    // Extract values
    const rollBDMaxTop = parseFloat(values.rollBDMaxTop) || 0;
    const rollBDMaxBottom = parseFloat(values.rollBDMaxBottom) || 0;
    const barrelLength = parseFloat(values.barrelLength) || 0;
    const neckWeight = parseFloat(values.neckWeight) || 0;
    const topRollPrice = parseFloat(values.topRollPrice) || 0;
    const bottomRollPrice = parseFloat(values.bottomRollPrice) || 0;
    const initialCollarDiaTop = parseFloat(values.initialCollarDiaTop) || 0;
    const initialCollarDiaBottom = parseFloat(values.initialCollarDiaBottom) || 0;
    const rollDiaMin = parseFloat(values.rollDiaMin) || 0;

    // Calculate Working Diameter
    if (initialCollarDiaTop && initialCollarDiaBottom && rollDiaMin) {
      const avgCollarDia = (initialCollarDiaTop + initialCollarDiaBottom) / 2;
      newCalculated.workingDia = (avgCollarDia - rollDiaMin).toFixed(2);
    } else {
      newCalculated.workingDia = null;
    }

    // Calculate Top Roll Weight
    // Formula: ((PI * Roll B/D Max * Roll B/D Max) / 4) * (Barrel Length / 1000) * 0.007854 + Neck Weight
    if (rollBDMaxTop && barrelLength) {
      const volume = (Math.PI * rollBDMaxTop * rollBDMaxTop) / 4;
      const barrelLengthM = barrelLength / 1000;
      newCalculated.topRollWeight = (volume * barrelLengthM * 0.007854 + neckWeight).toFixed(2);
    } else {
      newCalculated.topRollWeight = null;
    }

    // Calculate Bottom Roll Weight (same formula)
    if (rollBDMaxBottom && barrelLength) {
      const volume = (Math.PI * rollBDMaxBottom * rollBDMaxBottom) / 4;
      const barrelLengthM = barrelLength / 1000;
      newCalculated.bottomRollWeight = (volume * barrelLengthM * 0.007854 + neckWeight).toFixed(2);
    } else {
      newCalculated.bottomRollWeight = null;
    }

    // Calculate Total Roll Weight
    if (newCalculated.topRollWeight && newCalculated.bottomRollWeight) {
      newCalculated.totalRollWeight = (
        parseFloat(newCalculated.topRollWeight) + parseFloat(newCalculated.bottomRollWeight)
      ).toFixed(2);
    } else {
      newCalculated.totalRollWeight = null;
    }

    // Calculate Total Price
    if (topRollPrice || bottomRollPrice) {
      newCalculated.totalPrice = (topRollPrice + bottomRollPrice).toFixed(2);
    } else {
      newCalculated.totalPrice = null;
    }

    // Calculate Cost per kg
    if (newCalculated.totalPrice && newCalculated.totalRollWeight) {
      newCalculated.costPerKg = (
        parseFloat(newCalculated.totalPrice) / parseFloat(newCalculated.totalRollWeight)
      ).toFixed(2);
    } else {
      newCalculated.costPerKg = null;
    }

    // Calculate Consumption per mm
    // Formula: Total Roll Weight / Working Diameter
    if (newCalculated.totalRollWeight && newCalculated.workingDia) {
      newCalculated.consumptionPerMm = (
        parseFloat(newCalculated.totalRollWeight) / parseFloat(newCalculated.workingDia)
      ).toFixed(2);
    } else {
      newCalculated.consumptionPerMm = null;
    }

    // Calculate Roll Cost per mm
    if (newCalculated.totalPrice && newCalculated.workingDia) {
      newCalculated.rollCostPerMm = (
        parseFloat(newCalculated.totalPrice) / parseFloat(newCalculated.workingDia)
      ).toFixed(2);
    } else {
      newCalculated.rollCostPerMm = null;
    }

    setCalculated(newCalculated);
  };

  // Format number with commas
  const formatNumber = (num) => {
    if (!num) return '';
    return parseFloat(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Handle OK button click
  const handleOk = () => {
    // Simply call onAdd with calculated values
    // Parent component (PassCard) will handle validation and closing
    onAdd(calculated);
  };

  // Reset state on modal close
  const handleCancel = () => {
    setCalculated({
      workingDia: null,
      totalPrice: null,
      costPerKg: null,
      topRollWeight: null,
      bottomRollWeight: null,
      totalRollWeight: null,
      consumptionPerMm: null,
      rollCostPerMm: null
    });
    setSelectedStand(null);
    setAvailableSets([]);
    setTopRollManufacturer('');
    setBottomRollManufacturer('');
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        <div style={{ fontSize: '20px', fontWeight: '600', color: isCopyMode ? '#1890ff' : '#1890ff' }}>
          {isCopyMode ? `Copy Pass Card from ${sourcePassCard?.setNo}` : 'Add New Pass Card'}
        </div>
      }
      open={visible}
      onOk={handleOk}
      onCancel={handleCancel}
      width={1200}
      centered
      style={{ top: 20 }}
      okText={isCopyMode ? "Create Copy" : "Create Pass Card"}
      okButtonProps={{ 
        className: 'action-button-green', 
        style: { borderRadius: '4px', height: '40px', fontSize: '14px' } 
      }}
      cancelButtonProps={{ 
        style: { borderRadius: '4px', height: '40px', fontSize: '14px' } 
      }}
      styles={{ body: { maxHeight: '75vh', overflowY: 'auto' } }}
    >
      <Form
        form={form}
        layout="vertical"
        size="small"
        onValuesChange={recalculate}
      >
        {/* Top Roll Details Section - FIRST */}
        <Card 
          title={<span style={{ fontSize: '14px', fontWeight: '600' }}>🔧 Top Roll Details</span>}
          size="small" 
          style={{ marginBottom: 12, borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="topRollNo"
                label={
                  <span style={{ fontWeight: '500' }}>
                    Top Roll No.
                    {topRollManufacturer && (
                      <span style={{ fontSize: '11px', color: '#52c41a', marginLeft: '8px' }}>
                        ({topRollManufacturer})
                      </span>
                    )}
                  </span>
                }
                rules={[{ required: true, message: 'Required' }]}
              >
                <Select
                  placeholder="Select top roll"
                  showSearch
                  onChange={handleTopRollSelect}
                  filterOption={(input, option) =>
                    String(option.children).toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {availableRolls.map((roll, index) => (
                    <Option key={`top-${index}-${roll.slNo || roll.rollNo}`} value={roll.rollNo}>
                      {roll.rollNo} - {roll.type}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="rollBDMaxTop"
                label={<span style={{ fontWeight: '500' }}>Roll B/D Max (mm)</span>}
                rules={[{ required: true, message: 'Required for weight calculation' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="e.g., 381" step={0.1} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="rollDiaMin"
                label={<span style={{ fontWeight: '500' }}>Minimum Roll Diameter (mm)</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="e.g., 325" step={0.1} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={
                  <span style={{ fontWeight: '500' }}>
                    Working Diameter (mm)
                    <Tooltip title="Calculated: Avg Collar Dia - Roll Dia Min, where Avg Collar Dia = (Initial Collar Dia Top + Initial Collar Dia Bottom) / 2">
                      <InfoCircleOutlined style={{ marginLeft: 4, color: '#1890ff' }} />
                    </Tooltip>
                  </span>
                }
              >
                <Input
                  disabled
                  value={calculated.workingDia || ''}
                  placeholder="Auto-calculated"
                  style={{ 
                    width: '100%',
                    background: '#f0f5ff', 
                    fontWeight: '600',
                    color: '#1890ff',
                    border: '1px solid #91d5ff'
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="initialCollarDiaTop"
                label={<span style={{ fontWeight: '500' }}>Initial Collar Diameter (Top) (mm)</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="e.g., 381" step={0.1} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="collarDiaTop"
                label={<span style={{ fontWeight: '500' }}>Collar Diameter – Top (mm)</span>}
              >
                <InputNumber style={{ width: '100%' }} placeholder="e.g., 381" step={0.1} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="topRollPrice"
                label={<span style={{ fontWeight: '500' }}>Top Roll Price (Tk.)</span>}
                rules={[{ required: true, message: 'Required for cost calculation' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 327675" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="hardnessTop"
                label={<span style={{ fontWeight: '500' }}>Hardness (Top)</span>}
              >
                <Input placeholder="e.g., 78~83" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={
                  <span style={{ fontWeight: '500' }}>
                    Top Roll Weight (kg)
                    <Tooltip title="Calculated: ((π × Roll B/D Max²) / 4) × (Barrel Length / 1000) × 0.007854 + Neck Weight (kg)">
                      <InfoCircleOutlined style={{ marginLeft: 4, color: '#1890ff' }} />
                    </Tooltip>
                  </span>
                }
              >
                <Input 
                  disabled 
                  value={calculated.topRollWeight ? formatNumber(calculated.topRollWeight) : ''} 
                  placeholder="Auto-calculated" 
                  style={{ 
                    width: '100%', 
                    background: '#f0f5ff', 
                    fontWeight: '600',
                    color: '#1890ff',
                    border: '1px solid #91d5ff'
                  }} 
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Bottom Roll Details Section - SECOND */}
        <Card 
          title={<span style={{ fontSize: '14px', fontWeight: '600' }}>🔧 Bottom Roll Details</span>}
          size="small" 
          style={{ marginBottom: 12, borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="bottomRollNo"
                label={
                  <span style={{ fontWeight: '500' }}>
                    Bottom Roll No.
                    {bottomRollManufacturer && (
                      <span style={{ fontSize: '11px', color: '#52c41a', marginLeft: '8px' }}>
                        ({bottomRollManufacturer})
                      </span>
                    )}
                  </span>
                }
                rules={[{ required: true, message: 'Required' }]}
              >
                <Select
                  placeholder="Select bottom roll"
                  showSearch
                  onChange={handleBottomRollSelect}
                  filterOption={(input, option) =>
                    String(option.children).toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {availableRolls.map((roll, index) => (
                    <Option key={`bottom-${index}-${roll.slNo || roll.rollNo}`} value={roll.rollNo}>
                      {roll.rollNo} - {roll.type}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="rollBDMaxBottom"
                label={<span style={{ fontWeight: '500' }}>Roll B/D Max (mm)</span>}
                rules={[{ required: true, message: 'Required for weight calculation' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="e.g., 381" step={0.1} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="initialCollarDiaBottom"
                label={<span style={{ fontWeight: '500' }}>Initial Collar Diameter (Bottom) (mm)</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="e.g., 381" step={0.1} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="collarDiaBottom"
                label={<span style={{ fontWeight: '500' }}>Collar Diameter – Bottom (mm)</span>}
              >
                <InputNumber style={{ width: '100%' }} placeholder="e.g., 381" step={0.1} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="bottomRollPrice"
                label={<span style={{ fontWeight: '500' }}>Bottom Roll Price (Tk.)</span>}
                rules={[{ required: true, message: 'Required for cost calculation' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 327675" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={
                  <span style={{ fontWeight: '500' }}>
                    Bottom Roll Weight (kg)
                    <Tooltip title="Calculated: ((π × Roll B/D Max²) / 4) × (Barrel Length / 1000) × 0.007854 + Neck Weight (kg)">
                      <InfoCircleOutlined style={{ marginLeft: 4, color: '#1890ff' }} />
                    </Tooltip>
                  </span>
                }
              >
                <Input 
                  disabled 
                  value={calculated.bottomRollWeight ? formatNumber(calculated.bottomRollWeight) : ''} 
                  placeholder="Auto-calculated" 
                  style={{ 
                    width: '100%', 
                    background: '#f0f5ff', 
                    fontWeight: '600',
                    color: '#1890ff',
                    border: '1px solid #91d5ff'
                  }} 
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="hardnessBottom"
                label={<span style={{ fontWeight: '500' }}>Hardness (Bottom)</span>}
              >
                <Input placeholder="e.g., 78~83" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Roll Details Section - THIRD */}
        <Card 
          title={<span style={{ fontSize: '14px', fontWeight: '600' }}>📋 Roll Details</span>}
          size="small" 
          style={{ marginBottom: 12, borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="manufacturer"
                label={<span style={{ fontWeight: '500' }}>Manufacturer (Mfg.)</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input placeholder="e.g., 3T" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="section"
                label={<span style={{ fontWeight: '500' }}>Product Section</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Select
                  showSearch
                  filterOption={(input, option) =>
                    (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Select section"
                >
                  <Option value="Common">Common</Option>
                  <Option value="Identical">Identical</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="productType"
                label={<span style={{ fontWeight: '500' }}>Product Type</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Select
                  showSearch
                  filterOption={(input, option) =>
                    (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Select type"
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
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="productSize"
                label={<span style={{ fontWeight: '500' }}>Product Size</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Select
                  showSearch
                  filterOption={(input, option) =>
                    (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Select size"
                >
                  <Option value="RB_08">RB_08</Option>
                  <Option value="RB_10">RB_10</Option>
                  <Option value="RB_12">RB_12</Option>
                  <Option value="RB_16">RB_16</Option>
                  <Option value="RB_20">RB_20</Option>
                  <Option value="RB_25">RB_25</Option>
                  <Option value="RB_32">RB_32</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="productName"
                label={<span style={{ fontWeight: '500' }}>Product Name</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input placeholder="Enter product name" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="template"
                label={<span style={{ fontWeight: '500' }}>Template No.</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input placeholder="Template number" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="stand"
                label={<span style={{ fontWeight: '500' }}>Stand No.</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Select
                  placeholder="Select stand"
                  showSearch
                  onChange={handleStandSelect}
                >
                  {getUniqueStands().map(stand => (
                    <Option key={stand} value={stand}>{stand}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="setNo"
                label={<span style={{ fontWeight: '500' }}>Set No.</span>}
                dependencies={['stand']}
                rules={[
                  { required: true, message: 'Required' },
                  { validator: validateSetNo }
                ]}
                validateTrigger={['onChange', 'onBlur']}
                hasFeedback
              >
                <Input placeholder="Enter unique set number" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="rollPosition"
                label={<span style={{ fontWeight: '500' }}>Roll Position</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Select
                  showSearch
                  filterOption={(input, option) =>
                    (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Select position"
                >
                  <Option value="Running">Running</Option>
                  <Option value="Standby">Standby</Option>
                  <Option value="Circulation">Circulation</Option>
                  <Option value="Discarded">Discarded</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="rollQuality"
                label={<span style={{ fontWeight: '500' }}>Roll Quality</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input placeholder="e.g., HBHSS" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="hardnessRange"
                label={<span style={{ fontWeight: '500' }}>Hardness (Shore "C")</span>}
              >
                <Input placeholder="e.g., 78 ~ 83" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="noOfPass"
                label={<span style={{ fontWeight: '500' }}>No. of Passes</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber style={{ width: '100%' }} min={1} placeholder="e.g., 6" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Cost & Life Information Section */}
        <Card 
          title={<span style={{ fontSize: '14px', fontWeight: '600' }}>💰 Cost & Life Information</span>}
          size="small" 
          style={{ marginBottom: 12, borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={
                  <span style={{ fontWeight: '500' }}>
                    Total Roll Price (Tk.)
                    <Tooltip title="Calculated: Top Roll Price + Bottom Roll Price">
                      <InfoCircleOutlined style={{ marginLeft: 4, color: '#1890ff' }} />
                    </Tooltip>
                  </span>
                }
              >
                <Input 
                  disabled 
                  value={calculated.totalPrice ? formatNumber(calculated.totalPrice) : ''} 
                  placeholder="Auto-calculated" 
                  style={{ 
                    width: '100%', 
                    background: '#f0f5ff', 
                    fontWeight: '600',
                    color: '#52c41a',
                    fontSize: '14px',
                    border: '1px solid #91d5ff'
                  }} 
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={
                  <span style={{ fontWeight: '500' }}>
                    Cost per kg (Tk.)
                    <Tooltip title="Calculated: Total Roll Price / Total Roll Weight">
                      <InfoCircleOutlined style={{ marginLeft: 4, color: '#1890ff' }} />
                    </Tooltip>
                  </span>
                }
              >
                <Input 
                  disabled 
                  value={calculated.costPerKg ? formatNumber(calculated.costPerKg) : ''} 
                  placeholder="Auto-calculated" 
                  style={{ 
                    width: '100%', 
                    background: '#f0f5ff', 
                    fontWeight: '600',
                    color: '#1890ff',
                    border: '1px solid #91d5ff'
                  }} 
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="avgDressingAmount"
                label={<span style={{ fontWeight: '500' }}>Avg. Dressing Amount (mm)</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 3" step={0.1} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="avgPassLife"
                label={<span style={{ fontWeight: '500' }}>Avg. Pass Life (MT)</span>}
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 2000" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="passLifeMT"
                label={
                  <span style={{ fontWeight: '500' }}>
                    Pass Life (MT)
                    <Tooltip title="Average production per pass in metric tons">
                      <InfoCircleOutlined style={{ marginLeft: 4, color: '#1890ff' }} />
                    </Tooltip>
                  </span>
                }
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 2000" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Dimensions & Groove Data Section */}
        <Card 
          title={<span style={{ fontSize: '14px', fontWeight: '600' }}>📏 Dimensions & Groove Data</span>}
          size="small" 
          style={{ marginBottom: 12, borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="barrelLength"
                label={<span style={{ fontWeight: '500' }}>Barrel Length (mm)</span>}
                rules={[{ required: true, message: 'Required for weight calculation' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 650" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="totalLength"
                label={<span style={{ fontWeight: '500' }}>Total Length (mm)</span>}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 1570" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="mcChangeFirstGroove"
                label={<span style={{ fontWeight: '500' }}>M/C Change – 1st Groove</span>}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 7500" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="mcChangeDress"
                label={<span style={{ fontWeight: '500' }}>M/C Change / Dress</span>}
                rules={[{ required: true, message: 'Required for weight calculation' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g., 5500" step={0.1} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={
                  <span style={{ fontWeight: '500' }}>
                    Consumption per mm (kg/mm)
                    <Tooltip title="Calculated: Total Roll Weight / Working Diameter">
                      <InfoCircleOutlined style={{ marginLeft: 4, color: '#1890ff' }} />
                    </Tooltip>
                  </span>
                }
              >
                <Input 
                  disabled 
                  value={calculated.consumptionPerMm ? formatNumber(calculated.consumptionPerMm) : ''} 
                  placeholder="Auto-calculated" 
                  style={{ 
                    width: '100%', 
                    background: '#f0f5ff', 
                    fontWeight: '600',
                    color: '#1890ff',
                    border: '1px solid #91d5ff'
                  }} 
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={
                  <span style={{ fontWeight: '500' }}>
                    Roll Cost per mm Barrel Diameter (Tk./mm)
                    <Tooltip title="Calculated: Total Roll Price / Working Diameter">
                      <InfoCircleOutlined style={{ marginLeft: 4, color: '#1890ff' }} />
                    </Tooltip>
                  </span>
                }
              >
                <Input 
                  disabled 
                  value={calculated.rollCostPerMm ? formatNumber(calculated.rollCostPerMm) : ''} 
                  placeholder="Auto-calculated" 
                  style={{ 
                    width: '100%', 
                    background: '#f0f5ff', 
                    fontWeight: '600',
                    color: '#1890ff',
                    border: '1px solid #91d5ff'
                  }} 
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Weight Summary Section */}
        <Card 
          title={<span style={{ fontSize: '14px', fontWeight: '600' }}>⚖️ Weight Summary</span>}
          size="small" 
          style={{ 
            marginBottom: 12, 
            borderRadius: '8px', 
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            background: '#fafafa'
          }}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={<span style={{ fontWeight: '600' }}>Top Roll Weight (kg)</span>}
              >
                <Input 
                  disabled 
                  value={calculated.topRollWeight ? formatNumber(calculated.topRollWeight) : ''} 
                  placeholder="Auto-calculated" 
                  style={{ 
                    width: '100%', 
                    background: '#e6f7ff', 
                    fontWeight: '700',
                    color: '#1890ff',
                    border: '2px solid #91d5ff',
                    fontSize: '14px'
                  }} 
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={<span style={{ fontWeight: '600' }}>Bottom Roll Weight (kg)</span>}
              >
                <Input 
                  disabled 
                  value={calculated.bottomRollWeight ? formatNumber(calculated.bottomRollWeight) : ''} 
                  placeholder="Auto-calculated" 
                  style={{ 
                    width: '100%', 
                    background: '#e6f7ff', 
                    fontWeight: '700',
                    color: '#1890ff',
                    border: '2px solid #91d5ff',
                    fontSize: '14px'
                  }} 
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                label={
                  <span style={{ fontWeight: '600' }}>
                    Total Roll Weight (kg)
                    <Tooltip title="Calculated: Top Roll Weight + Bottom Roll Weight">
                      <InfoCircleOutlined style={{ marginLeft: 4, color: '#52c41a' }} />
                    </Tooltip>
                  </span>
                }
              >
                <Input 
                  disabled 
                  value={calculated.totalRollWeight ? formatNumber(calculated.totalRollWeight) : ''} 
                  placeholder="Auto-calculated" 
                  style={{ 
                    width: '100%', 
                    background: '#f6ffed', 
                    fontWeight: '700',
                    color: '#52c41a',
                    border: '2px solid #b7eb8f',
                    fontSize: '14px'
                  }} 
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Form.Item
                name="neckWeight"
                label={<span style={{ fontWeight: '600' }}>Neck Weight (kg)</span>}
              >
                <InputNumber style={{ width: '100%', fontSize: '14px' }} placeholder="e.g., 155" />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      </Form>
    </Modal>
  );
};

export default AddPassCardModal;

