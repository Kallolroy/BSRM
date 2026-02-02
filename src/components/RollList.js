import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Select, Input, Modal, Form, notification, Space, Tag, Descriptions, Dropdown, Checkbox } from 'antd';
import { PlusOutlined, FilterOutlined, SearchOutlined, EditOutlined, CloseCircleOutlined, SettingOutlined } from '@ant-design/icons';
import gcc6548Data from '../data/GCC6548.json';
import gcc5543Data from '../data/GCC5543.json';
import gpc475Data from '../data/GPC475.json';
import gpc380Data from '../data/GPC380.json';

const { Option } = Select;

const RollList = () => {
  const [rolls, setRolls] = useState([]);
  const [filteredRolls, setFilteredRolls] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [selectedRoll, setSelectedRoll] = useState(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  
  // Filter states
  const [filters, setFilters] = useState({
    source: null,
    product: null,
    material: null,
    origin: null,
    useOfStand: null,
    searchText: ''
  });

  // Column visibility state
  const [visibleColumns, setVisibleColumns] = useState({
    actions: true,
    rollNo: true,
    type: true,
    oracleCode: true,
    opmCode: true,
    drawingNo: true,
    source: true,
    barrelDia: true,
    barrelLength: true,
    totalLength: true,
    material: true,
    hardnessQuality: true,
    product: true,
    origin: true,
    mfgSupplier: true,
    receivedDate: true,
    useOfStand: true,
    setNo: true,
    weightKg: true,
    costUSD: true,
    costTK: true,
    lcNumber: true,
    eamCode: true,
    rollingSize: true,
    issuDate: true,
    position: true,
    rollLocation: true,
    remarks: true,
    rejectDate: true
  });

  useEffect(() => {
    // Combine all roll data and add source identifier
    const allRolls = [
      ...gcc6548Data.map(roll => ({ ...roll, source: 'GCC6548' })),
      ...gcc5543Data.map(roll => ({ ...roll, source: 'GCC5543' })),
      ...gpc475Data.map(roll => ({ ...roll, source: 'GPC475' })),
      ...gpc380Data.map(roll => ({ ...roll, source: 'GPC380' }))
    ];
    setRolls(allRolls);
    setFilteredRolls(allRolls);
  }, []);

  // Extract unique values for filters
  const getUniqueValues = (field) => {
    return [...new Set(rolls.map(roll => roll[field]).filter(Boolean))];
  };

  // Apply filters
  useEffect(() => {
    let filtered = [...rolls];

    if (filters.source) {
      filtered = filtered.filter(roll => roll.source === filters.source);
    }
    if (filters.product) {
      filtered = filtered.filter(roll => roll.product === filters.product);
    }
    if (filters.material) {
      filtered = filtered.filter(roll => roll.material === filters.material);
    }
    if (filters.origin) {
      filtered = filtered.filter(roll => roll.origin === filters.origin);
    }
    if (filters.useOfStand) {
      filtered = filtered.filter(roll => roll.useOfStand === filters.useOfStand);
    }
    if (filters.searchText) {
      const search = filters.searchText.toLowerCase();
      filtered = filtered.filter(roll => 
        roll.rollNo?.toLowerCase().includes(search) ||
        roll.type?.toLowerCase().includes(search) ||
        roll.mfgSupplier?.toLowerCase().includes(search)
      );
    }

    setFilteredRolls(filtered);
  }, [filters, rolls]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setFilters({
      source: null,
      product: null,
      material: null,
      origin: null,
      useOfStand: null,
      searchText: ''
    });
  };

  const toggleColumnVisibility = (columnKey) => {
    setVisibleColumns(prev => ({
      ...prev,
      [columnKey]: !prev[columnKey]
    }));
  };

  const showAllColumns = () => {
    const allVisible = {};
    Object.keys(visibleColumns).forEach(key => {
      allVisible[key] = true;
    });
    setVisibleColumns(allVisible);
  };

  const hideAllColumns = () => {
    const allHidden = {};
    Object.keys(visibleColumns).forEach(key => {
      allHidden[key] = key === 'actions' || key === 'rollNo'; // Keep actions and rollNo always visible
    });
    setVisibleColumns(allHidden);
  };

  const showAddModal = () => {
    setIsModalVisible(true);
  };

  const showViewModal = (roll) => {
    setSelectedRoll(roll);
    editForm.setFieldsValue(roll);
    setIsViewModalVisible(true);
  };

  const handleAddRoll = () => {
    form.validateFields()
      .then(values => {
        const newRoll = {
          ...values,
          slNo: (rolls.length + 1).toString(),
          source: values.source || 'Manual'
        };
        
        setRolls([...rolls, newRoll]);
        notification.success({
          message: 'Success',
          description: 'Roll added successfully',
          placement: 'topRight'
        });
        
        form.resetFields();
        setIsModalVisible(false);
      })
      .catch(errorInfo => {
        console.log('Validation Failed:', errorInfo);
      });
  };

  const handleUpdateRoll = () => {
    editForm.validateFields()
      .then(values => {
        const updatedRolls = rolls.map(roll => 
          roll.slNo === selectedRoll.slNo ? { ...roll, ...values } : roll
        );
        
        setRolls(updatedRolls);
        notification.success({
          message: 'Success',
          description: 'Roll updated successfully',
          placement: 'topRight'
        });
        
        setIsViewModalVisible(false);
      })
      .catch(errorInfo => {
        console.log('Validation Failed:', errorInfo);
      });
  };

  const allColumns = [
    {
      title: '',
      key: 'actions',
      width: 50,
      fixed: 'left',
      render: (_, record) => (
        <EditOutlined 
          onClick={() => showViewModal(record)}
          style={{ fontSize: '18px', color: '#52c41a', cursor: 'pointer' }}
        />
      )
    },
    {
      title: 'Roll No',
      dataIndex: 'rollNo',
      key: 'rollNo',
      width: 130,
      fixed: 'left',
      sorter: (a, b) => (a.rollNo || '').localeCompare(b.rollNo || ''),
      render: (text) => <strong>{text}</strong>
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      sorter: (a, b) => (a.type || '').localeCompare(b.type || '')
    },
    {
      title: 'Oracle Code',
      dataIndex: 'oracleCode',
      key: 'oracleCode',
      width: 200,
      sorter: (a, b) => (a.oracleCode || '').localeCompare(b.oracleCode || '')
    },
    {
      title: 'OPM Code',
      dataIndex: 'opmCode',
      key: 'opmCode',
      width: 180,
      sorter: (a, b) => (a.opmCode || '').localeCompare(b.opmCode || '')
    },
    {
      title: 'Drawing No',
      dataIndex: 'drawingNo',
      key: 'drawingNo',
      width: 150,
      sorter: (a, b) => (a.drawingNo || '').localeCompare(b.drawingNo || '')
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      width: 100,
      sorter: (a, b) => (a.source || '').localeCompare(b.source || ''),
      render: (source) => (
        <Tag color={
          source === 'GCC6548' ? 'blue' : 
          source === 'GCC5543' ? 'cyan' : 
          source === 'GPC475' ? 'green' : 
          source === 'GPC380' ? 'orange' : 
          'purple'
        }>
          {source}
        </Tag>
      )
    },
    {
      title: 'Barrel Dia',
      dataIndex: 'barrelDia',
      key: 'barrelDia',
      width: 100,
      sorter: (a, b) => (parseFloat(a.barrelDia) || 0) - (parseFloat(b.barrelDia) || 0)
    },
    {
      title: 'Barrel Length',
      dataIndex: 'barrelLength',
      key: 'barrelLength',
      width: 120,
      sorter: (a, b) => (parseFloat(a.barrelLength) || 0) - (parseFloat(b.barrelLength) || 0)
    },
    {
      title: 'Total Length',
      dataIndex: 'totalLength',
      key: 'totalLength',
      width: 120,
      sorter: (a, b) => (parseFloat(a.totalLength) || 0) - (parseFloat(b.totalLength) || 0)
    },
    {
      title: 'Material',
      dataIndex: 'material',
      key: 'material',
      width: 100,
      sorter: (a, b) => (a.material || '').localeCompare(b.material || '')
    },
    {
      title: 'Hardness',
      dataIndex: 'hardnessQuality',
      key: 'hardnessQuality',
      width: 100,
      sorter: (a, b) => (a.hardnessQuality || '').localeCompare(b.hardnessQuality || '')
    },
    {
      title: 'Product',
      dataIndex: 'product',
      key: 'product',
      width: 100,
      sorter: (a, b) => (a.product || '').localeCompare(b.product || '')
    },
    {
      title: 'Origin',
      dataIndex: 'origin',
      key: 'origin',
      width: 100,
      sorter: (a, b) => (a.origin || '').localeCompare(b.origin || '')
    },
    {
      title: 'Mfg/Supplier',
      dataIndex: 'mfgSupplier',
      key: 'mfgSupplier',
      width: 150,
      sorter: (a, b) => (a.mfgSupplier || '').localeCompare(b.mfgSupplier || '')
    },
    {
      title: 'Received Date',
      dataIndex: 'receivedDate',
      key: 'receivedDate',
      width: 120,
      sorter: (a, b) => (a.receivedDate || '').localeCompare(b.receivedDate || '')
    },
    {
      title: 'Use Of Stand',
      dataIndex: 'useOfStand',
      key: 'useOfStand',
      width: 120,
      sorter: (a, b) => (a.useOfStand || '').localeCompare(b.useOfStand || '')
    },
    {
      title: 'Set No',
      dataIndex: 'setNo',
      key: 'setNo',
      width: 100,
      sorter: (a, b) => (a.setNo || '').localeCompare(b.setNo || '')
    },
    {
      title: 'Weight (Kg)',
      dataIndex: 'weightKg',
      key: 'weightKg',
      width: 100,
      sorter: (a, b) => (parseFloat(a.weightKg) || 0) - (parseFloat(b.weightKg) || 0)
    },
    {
      title: 'Cost USD',
      dataIndex: 'costUSD',
      key: 'costUSD',
      width: 100,
      sorter: (a, b) => (parseFloat(a.costUSD) || 0) - (parseFloat(b.costUSD) || 0)
    },
    {
      title: 'Cost TK',
      dataIndex: 'costTK',
      key: 'costTK',
      width: 120,
      sorter: (a, b) => (parseFloat(a.costTK) || 0) - (parseFloat(b.costTK) || 0),
      render: (text) => text ? parseFloat(text).toLocaleString() : '-'
    },
    {
      title: 'LC Number',
      dataIndex: 'lcNumber',
      key: 'lcNumber',
      width: 150,
      sorter: (a, b) => (a.lcNumber || '').localeCompare(b.lcNumber || '')
    },
    {
      title: 'EAM Code',
      dataIndex: 'eamCode',
      key: 'eamCode',
      width: 150,
      sorter: (a, b) => (a.eamCode || '').localeCompare(b.eamCode || '')
    },
    {
      title: 'Rolling Size',
      dataIndex: 'rollingSize',
      key: 'rollingSize',
      width: 120,
      sorter: (a, b) => (a.rollingSize || '').localeCompare(b.rollingSize || '')
    },
    {
      title: 'Issue Date',
      dataIndex: 'issuDate',
      key: 'issuDate',
      width: 120,
      sorter: (a, b) => (a.issuDate || '').localeCompare(b.issuDate || '')
    },
    {
      title: 'Position',
      dataIndex: 'position',
      key: 'position',
      width: 100,
      sorter: (a, b) => (parseFloat(a.position) || 0) - (parseFloat(b.position) || 0)
    },
    {
      title: 'Location',
      dataIndex: 'rollLocation',
      key: 'rollLocation',
      width: 100,
      sorter: (a, b) => (a.rollLocation || '').localeCompare(b.rollLocation || '')
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',
      width: 150,
      sorter: (a, b) => (a.remarks || '').localeCompare(b.remarks || '')
    },
    {
      title: 'Status',
      dataIndex: 'rejectDate',
      key: 'rejectDate',
      width: 100,
      sorter: (a, b) => (a.rejectDate || '').localeCompare(b.rejectDate || ''),
      render: (status) => (
        <Tag color={status === 'NEW' ? 'green' : status === 'RUNNING' ? 'blue' : 'default'}>
          {status}
        </Tag>
      )
    }
  ];

  // Filter columns based on visibility
  const columns = allColumns.filter(col => visibleColumns[col.key]);

  // Column visibility menu
  const columnMenuItems = [
    {
      key: 'controls',
      label: (
        <div style={{ padding: '8px 0' }} onClick={(e) => e.stopPropagation()}>
          <Space>
            <Button size="small" onClick={(e) => { e.stopPropagation(); showAllColumns(); }}>Show All</Button>
            <Button size="small" onClick={(e) => { e.stopPropagation(); hideAllColumns(); }}>Hide All</Button>
          </Space>
        </div>
      ),
    },
    {
      type: 'divider',
    },
    ...allColumns.filter(col => col.key !== 'actions').map(col => ({
      key: col.key,
      label: (
        <Checkbox
          checked={visibleColumns[col.key]}
          onChange={(e) => {
            e.stopPropagation();
            toggleColumnVisibility(col.key);
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {col.title || 'Actions'}
        </Checkbox>
      ),
      onClick: (e) => {
        e.domEvent.stopPropagation();
        toggleColumnVisibility(col.key);
      }
    }))
  ];

  return (
    <div>
      <Card 
        style={{ 
          borderRadius: '0', 
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          marginBottom: '16px'
        }}
      >
        <div style={{ marginBottom: '12px', background: '#f9fafb', padding: '12px', borderRadius: '0' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'nowrap', overflowX: 'auto' }}>
            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <FilterOutlined /> Source
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Sources"
                allowClear
                value={filters.source}
                onChange={(value) => handleFilterChange('source', value)}
                style={{ width: '100%' }}
              >
                <Option value="GCC6548">GCC6548</Option>
                <Option value="GCC5543">GCC5543</Option>
                <Option value="GPC475">GPC475</Option>
                <Option value="GPC380">GPC380</Option>
                <Option value="Manual">Manual</Option>
              </Select>
            </div>

            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <FilterOutlined /> Product
              </label>
              <Select
                placeholder="All Products"
                allowClear
                value={filters.product}
                onChange={(value) => handleFilterChange('product', value)}
                style={{ width: '100%' }}
              >
                {getUniqueValues('product').map(product => (
                  <Option key={product} value={product}>{product}</Option>
                ))}
              </Select>
            </div>

            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <FilterOutlined /> Material
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Materials"
                allowClear
                value={filters.material}
                onChange={(value) => handleFilterChange('material', value)}
                style={{ width: '100%' }}
              >
                {getUniqueValues('material').map(material => (
                  <Option key={material} value={material}>{material}</Option>
                ))}
              </Select>
            </div>

            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <FilterOutlined /> Origin
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Origins"
                allowClear
                value={filters.origin}
                onChange={(value) => handleFilterChange('origin', value)}
                style={{ width: '100%' }}
              >
                {getUniqueValues('origin').map(origin => (
                  <Option key={origin} value={origin}>{origin}</Option>
                ))}
              </Select>
            </div>

            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <FilterOutlined /> Use Of Stand
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Stands"
                allowClear
                value={filters.useOfStand}
                onChange={(value) => handleFilterChange('useOfStand', value)}
                style={{ width: '100%' }}
              >
                {getUniqueValues('useOfStand').map(stand => (
                  <Option key={stand} value={stand}>{stand}</Option>
                ))}
              </Select>
            </div>
          </div>

          <div style={{ marginTop: '8px', display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <SearchOutlined /> Search
              </label>
              <Input
                placeholder="Search by Roll No, Type, or Supplier..."
                value={filters.searchText}
                onChange={(e) => handleFilterChange('searchText', e.target.value)}
                allowClear
              />
            </div>
            <Button 
              onClick={clearFilters} 
              icon={<CloseCircleOutlined />}
              title="Clear All Filters"
            />
            <Dropdown
              menu={{ 
                items: columnMenuItems,
                style: { maxHeight: '400px', overflowY: 'auto' }
              }}
              trigger={['click']}
              placement="bottomRight"
            >
              <Button 
                icon={<SettingOutlined />}
                title="Show/Hide Columns"
              >
                Columns
              </Button>
            </Dropdown>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={showAddModal}
              className="action-button-green"
            >
              Add New Roll
            </Button>
          </div>
        </div>

        <div style={{ marginBottom: '8px', color: '#6b7280', fontSize: '13px' }}>
          Showing {filteredRolls.length} of {rolls.length} rolls
        </div>

        <Table
          columns={columns}
          dataSource={filteredRolls}
          rowKey={(record) => `${record.source}-${record.slNo}`}
          scroll={{ x: 3000, y: 500 }}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} items`,
            pageSizeOptions: ['10', '20', '50', '100']
          }}
          size="small"
          className="roll-table"
          style={{ '--table-cell-padding': '4px 4px' }}
        />
      </Card>

      <Modal
        title="Add New Roll"
        visible={isModalVisible}
        onOk={handleAddRoll}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        width={700}
        okText="Add Roll"
        okButtonProps={{ className: 'action-button-green' }}
      >
        <Form
          form={form}
          layout="vertical"
          size="small"
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
            <Form.Item
              name="rollNo"
              label="Roll Number"
              rules={[{ required: true, message: 'Please enter roll number' }]}
            >
              <Input placeholder="Enter roll number" />
            </Form.Item>

            <Form.Item
              name="type"
              label="Type"
              rules={[{ required: true, message: 'Please enter type' }]}
            >
              <Select placeholder="Select or enter type" showSearch allowClear>
                {getUniqueValues('type').map(type => (
                  <Option key={type} value={type}>{type}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="source"
              label="Source"
            >
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="Select source"
              >
                <Option value="GCC6548">GCC6548</Option>
                <Option value="GCC5543">GCC5543</Option>
                <Option value="GPC475">GPC475</Option>
                <Option value="GPC380">GPC380</Option>
                <Option value="Manual">Manual</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="oracleCode"
              label="Oracle Code"
            >
              <Input placeholder="Enter oracle code" />
            </Form.Item>

            <Form.Item
              name="opmCode"
              label="OPM Code"
            >
              <Input placeholder="Enter OPM code" />
            </Form.Item>

            <Form.Item
              name="eamCode"
              label="eAM Code"
            >
              <Input placeholder="Enter eAM code" />
            </Form.Item>

            <Form.Item
              name="drawingNo"
              label="Drawing Number"
            >
              <Input placeholder="Enter drawing number" />
            </Form.Item>

            <Form.Item
              name="barrelDia"
              label="Barrel Diameter"
            >
              <Input placeholder="Enter barrel diameter" />
            </Form.Item>

            <Form.Item
              name="barrelLength"
              label="Barrel Length"
            >
              <Input placeholder="Enter barrel length" />
            </Form.Item>

            <Form.Item
              name="totalLength"
              label="Total Length"
            >
              <Input placeholder="Enter total length" />
            </Form.Item>

            <Form.Item
              name="material"
              label="Material"
            >
              <Select placeholder="Select material" showSearch allowClear>
                {getUniqueValues('material').map(material => (
                  <Option key={material} value={material}>{material}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="hardnessQuality"
              label="Hardness & Quality"
            >
              <Input placeholder="Enter hardness & quality" />
            </Form.Item>

            <Form.Item
              name="product"
              label="Product"
            >
              <Select placeholder="Select product" showSearch allowClear>
                {getUniqueValues('product').map(product => (
                  <Option key={product} value={product}>{product}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="origin"
              label="Origin"
            >
              <Select placeholder="Select origin" showSearch allowClear>
                {getUniqueValues('origin').map(origin => (
                  <Option key={origin} value={origin}>{origin}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="mfgSupplier"
              label="Manufacturer/Supplier"
            >
              <Select placeholder="Select or enter manufacturer" showSearch allowClear>
                {getUniqueValues('mfgSupplier').map(supplier => (
                  <Option key={supplier} value={supplier}>{supplier}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="receivedDate"
              label="Received Date"
            >
              <Input placeholder="Enter received date" />
            </Form.Item>

            <Form.Item
              name="useOfStand"
              label="Use Of Stand"
            >
              <Select placeholder="Select use of stand" showSearch allowClear>
                {getUniqueValues('useOfStand').map(stand => (
                  <Option key={stand} value={stand}>{stand}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="setNo"
              label="Set Number"
            >
              <Input placeholder="Enter set number" />
            </Form.Item>

            <Form.Item
              name="rollingSize"
              label="Rolling Size"
            >
              <Input placeholder="Enter rolling size" />
            </Form.Item>

            <Form.Item
              name="issuDate"
              label="Issue Date"
            >
              <Input placeholder="Enter issue date" />
            </Form.Item>

            <Form.Item
              name="rejectDate"
              label="Status"
            >
              <Select placeholder="Select status" allowClear>
                <Option value="NEW">NEW</Option>
                <Option value="RUNNING">RUNNING</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="position"
              label="Position"
            >
              <Input placeholder="Enter position" />
            </Form.Item>

            <Form.Item
              name="weightKg"
              label="Weight (Kg)"
            >
              <Input placeholder="Enter weight" />
            </Form.Item>

            <Form.Item
              name="costUSD"
              label="Cost (USD)"
            >
              <Input placeholder="Enter cost USD" />
            </Form.Item>

            <Form.Item
              name="costTK"
              label="Cost (TK)"
            >
              <Input placeholder="Enter cost TK" />
            </Form.Item>

            <Form.Item
              name="lcNumber"
              label="LC Number"
            >
              <Input placeholder="Enter LC number" />
            </Form.Item>

            <Form.Item
              name="rollLocation"
              label="Roll Location"
            >
              <Select placeholder="Select location" showSearch allowClear>
                {getUniqueValues('rollLocation').map(location => (
                  <Option key={location} value={location}>{location}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="remarks"
              label="Remarks"
              style={{ gridColumn: '1 / -1' }}
            >
              <Input.TextArea placeholder="Enter remarks" rows={2} />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      <Modal
        title="Edit Roll"
        visible={isViewModalVisible}
        onOk={handleUpdateRoll}
        onCancel={() => {
          setIsViewModalVisible(false);
          editForm.resetFields();
        }}
        width={700}
        okText="Update Roll"
        okButtonProps={{ className: 'action-button-green' }}
      >
        <Form
          form={editForm}
          layout="vertical"
          size="small"
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
            <Form.Item
              name="rollNo"
              label="Roll Number"
              rules={[{ required: true, message: 'Please enter roll number' }]}
            >
              <Input placeholder="Enter roll number" />
            </Form.Item>

            <Form.Item
              name="type"
              label="Type"
              rules={[{ required: true, message: 'Please enter type' }]}
            >
              <Select placeholder="Select or enter type" showSearch allowClear>
                {getUniqueValues('type').map(type => (
                  <Option key={type} value={type}>{type}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="source"
              label="Source"
            >
              <Select placeholder="Select source">
                <Option value="GCC6548">GCC6548</Option>
                <Option value="GCC5543">GCC5543</Option>
                <Option value="GPC475">GPC475</Option>
                <Option value="GPC380">GPC380</Option>
                <Option value="Manual">Manual</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="oracleCode"
              label="Oracle Code"
            >
              <Input placeholder="Enter oracle code" />
            </Form.Item>

            <Form.Item
              name="opmCode"
              label="OPM Code"
            >
              <Input placeholder="Enter OPM code" />
            </Form.Item>

            <Form.Item
              name="eamCode"
              label="eAM Code"
            >
              <Input placeholder="Enter eAM code" />
            </Form.Item>

            <Form.Item
              name="drawingNo"
              label="Drawing Number"
            >
              <Input placeholder="Enter drawing number" />
            </Form.Item>

            <Form.Item
              name="barrelDia"
              label="Barrel Diameter"
            >
              <Input placeholder="Enter barrel diameter" />
            </Form.Item>

            <Form.Item
              name="barrelLength"
              label="Barrel Length"
            >
              <Input placeholder="Enter barrel length" />
            </Form.Item>

            <Form.Item
              name="totalLength"
              label="Total Length"
            >
              <Input placeholder="Enter total length" />
            </Form.Item>

            <Form.Item
              name="material"
              label="Material"
            >
              <Select placeholder="Select material" showSearch allowClear>
                {getUniqueValues('material').map(material => (
                  <Option key={material} value={material}>{material}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="hardnessQuality"
              label="Hardness & Quality"
            >
              <Input placeholder="Enter hardness & quality" />
            </Form.Item>

            <Form.Item
              name="product"
              label="Product"
            >
              <Select placeholder="Select product" showSearch allowClear>
                {getUniqueValues('product').map(product => (
                  <Option key={product} value={product}>{product}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="origin"
              label="Origin"
            >
              <Select placeholder="Select origin" showSearch allowClear>
                {getUniqueValues('origin').map(origin => (
                  <Option key={origin} value={origin}>{origin}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="mfgSupplier"
              label="Manufacturer/Supplier"
            >
              <Select placeholder="Select or enter manufacturer" showSearch allowClear>
                {getUniqueValues('mfgSupplier').map(supplier => (
                  <Option key={supplier} value={supplier}>{supplier}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="receivedDate"
              label="Received Date"
            >
              <Input placeholder="Enter received date" />
            </Form.Item>

            <Form.Item
              name="useOfStand"
              label="Use Of Stand"
            >
              <Select placeholder="Select use of stand" showSearch allowClear>
                {getUniqueValues('useOfStand').map(stand => (
                  <Option key={stand} value={stand}>{stand}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="setNo"
              label="Set Number"
            >
              <Input placeholder="Enter set number" />
            </Form.Item>

            <Form.Item
              name="rollingSize"
              label="Rolling Size"
            >
              <Input placeholder="Enter rolling size" />
            </Form.Item>

            <Form.Item
              name="issuDate"
              label="Issue Date"
            >
              <Input placeholder="Enter issue date" />
            </Form.Item>

            <Form.Item
              name="rejectDate"
              label="Status"
            >
              <Select placeholder="Select status" allowClear>
                <Option value="NEW">NEW</Option>
                <Option value="RUNNING">RUNNING</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="position"
              label="Position"
            >
              <Input placeholder="Enter position" />
            </Form.Item>

            <Form.Item
              name="weightKg"
              label="Weight (Kg)"
            >
              <Input placeholder="Enter weight" />
            </Form.Item>

            <Form.Item
              name="costUSD"
              label="Cost (USD)"
            >
              <Input placeholder="Enter cost USD" />
            </Form.Item>

            <Form.Item
              name="costTK"
              label="Cost (TK)"
            >
              <Input placeholder="Enter cost TK" />
            </Form.Item>

            <Form.Item
              name="lcNumber"
              label="LC Number"
            >
              <Input placeholder="Enter LC number" />
            </Form.Item>

            <Form.Item
              name="rollLocation"
              label="Roll Location"
            >
              <Select placeholder="Select location" showSearch allowClear>
                {getUniqueValues('rollLocation').map(location => (
                  <Option key={location} value={location}>{location}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="remarks"
              label="Remarks"
              style={{ gridColumn: '1 / -1' }}
            >
              <Input.TextArea placeholder="Enter remarks" rows={2} />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default RollList;
