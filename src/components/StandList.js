import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Select, Input, Modal, Form, notification, Space, Tag, Descriptions, Dropdown, Checkbox } from 'antd';
import { PlusOutlined, FilterOutlined, SearchOutlined, EditOutlined, CloseCircleOutlined, SettingOutlined } from '@ant-design/icons';
import standListData from '../data/standList.json';

const { Option } = Select;

const StandList = () => {
  const [stands, setStands] = useState([]);
  const [filteredStands, setFilteredStands] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [selectedStand, setSelectedStand] = useState(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  
  // Filter states
  const [filters, setFilters] = useState({
    stdType: null,
    standNo: null,
    section: null,
    productName: null,
    rollPosition: null,
    searchText: ''
  });

  // Column visibility state
  const [visibleColumns, setVisibleColumns] = useState({
    actions: true,
    standNo: true,
    setNo: true,
    stdType: true,
    templateNo: true,
    noOfPass: true,
    manufacturer: true,
    section: true,
    productName: true,
    productSize: true,
    rollPosition: true,
    maxDia: true,
    minimumDia: true,
    currentDia: true,
    workingDia: true,
    neckWeight: true,
    topRollPrice: true,
    bottomRollPrice: true,
    totalPrice: true,
    budgetedDressingAmount: true,
    actualAvgDressingAmount: true,
    budgetAvgPassLife: true,
    avgPassLife: true,
    balanceRollLife: true,
    balanceRollValue: true,
    productionBalanceRollLife: true,
    rollCostPerMT: true
  });

  useEffect(() => {
    setStands(standListData);
    setFilteredStands(standListData);
  }, []);

  // Extract unique values for filters
  const getUniqueValues = (field) => {
    return [...new Set(stands.map(stand => stand[field]).filter(Boolean))];
  };

  // Apply filters
  useEffect(() => {
    let filtered = [...stands];

    if (filters.stdType) {
      filtered = filtered.filter(stand => stand.stdType === filters.stdType);
    }
    if (filters.standNo) {
      filtered = filtered.filter(stand => stand.standNo === filters.standNo);
    }
    if (filters.section) {
      filtered = filtered.filter(stand => stand.section === filters.section);
    }
    if (filters.productName) {
      filtered = filtered.filter(stand => stand.productName === filters.productName);
    }
    if (filters.rollPosition) {
      filtered = filtered.filter(stand => stand.rollPosition === filters.rollPosition);
    }
    if (filters.searchText) {
      const search = filters.searchText.toLowerCase();
      filtered = filtered.filter(stand => 
        stand.standNo?.toLowerCase().includes(search) ||
        stand.setNo?.toLowerCase().includes(search) ||
        stand.manufacturer?.toLowerCase().includes(search) ||
        stand.productName?.toLowerCase().includes(search)
      );
    }

    setFilteredStands(filtered);
  }, [filters, stands]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setFilters({
      stdType: null,
      standNo: null,
      section: null,
      productName: null,
      rollPosition: null,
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
      allHidden[key] = key === 'actions' || key === 'standNo';
    });
    setVisibleColumns(allHidden);
  };

  const showAddModal = () => {
    setIsModalVisible(true);
  };

  const showViewModal = (stand) => {
    setSelectedStand(stand);
    editForm.setFieldsValue(stand);
    setIsViewModalVisible(true);
  };

  const handleAddStand = () => {
    form.validateFields()
      .then(values => {
        const newStand = {
          ...values,
          slNo: (stands.length + 1).toString()
        };
        
        setStands([...stands, newStand]);
        notification.success({
          message: 'Success',
          description: 'Stand added successfully',
          placement: 'topRight'
        });
        
        form.resetFields();
        setIsModalVisible(false);
      })
      .catch(errorInfo => {
        console.log('Validation Failed:', errorInfo);
      });
  };

  const handleUpdateStand = () => {
    editForm.validateFields()
      .then(values => {
        const updatedStands = stands.map(stand => 
          stand.slNo === selectedStand.slNo ? { ...stand, ...values } : stand
        );
        
        setStands(updatedStands);
        notification.success({
          message: 'Success',
          description: 'Stand updated successfully',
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
      title: 'Stand No',
      dataIndex: 'standNo',
      key: 'standNo',
      width: 100,
      fixed: 'left',
      sorter: (a, b) => (a.standNo || '').localeCompare(b.standNo || ''),
      render: (text) => <strong>{text}</strong>
    },
    {
      title: 'Set No',
      dataIndex: 'setNo',
      key: 'setNo',
      width: 100,
      sorter: (a, b) => (a.setNo || '').localeCompare(b.setNo || '')
    },
    {
      title: 'Std Type',
      dataIndex: 'stdType',
      key: 'stdType',
      width: 100,
      sorter: (a, b) => (a.stdType || '').localeCompare(b.stdType || ''),
      render: (type) => (
        <Tag color={
          type === 'GCC6548' ? 'blue' : 
          type === 'GCC5543' ? 'cyan' : 
          type === 'GPC475' ? 'green' : 
          type === 'GPC380' ? 'orange' : 
          'purple'
        }>
          {type}
        </Tag>
      )
    },
    {
      title: 'Template No',
      dataIndex: 'templateNo',
      key: 'templateNo',
      width: 100,
      sorter: (a, b) => (a.templateNo || '').localeCompare(b.templateNo || '')
    },
    {
      title: 'No Of Pass',
      dataIndex: 'noOfPass',
      key: 'noOfPass',
      width: 100,
      sorter: (a, b) => (parseFloat(a.noOfPass) || 0) - (parseFloat(b.noOfPass) || 0)
    },
    {
      title: 'Manufacturer',
      dataIndex: 'manufacturer',
      key: 'manufacturer',
      width: 120,
      sorter: (a, b) => (a.manufacturer || '').localeCompare(b.manufacturer || '')
    },
    {
      title: 'Section',
      dataIndex: 'section',
      key: 'section',
      width: 100,
      sorter: (a, b) => (a.section || '').localeCompare(b.section || '')
    },
    {
      title: 'Product Name',
      dataIndex: 'productName',
      key: 'productName',
      width: 120,
      sorter: (a, b) => (a.productName || '').localeCompare(b.productName || '')
    },
    {
      title: 'Product Size',
      dataIndex: 'productSize',
      key: 'productSize',
      width: 120,
      sorter: (a, b) => (a.productSize || '').localeCompare(b.productSize || '')
    },
    {
      title: 'Roll Position',
      dataIndex: 'rollPosition',
      key: 'rollPosition',
      width: 120,
      sorter: (a, b) => (a.rollPosition || '').localeCompare(b.rollPosition || ''),
      render: (position) => (
        <Tag color={
          position === 'Running' ? 'green' : 
          position === 'Discarded' ? 'red' : 
          position === 'NEW' ? 'blue' : 
          'default'
        }>
          {position}
        </Tag>
      )
    },
    {
      title: 'Max Dia',
      dataIndex: 'maxDia',
      key: 'maxDia',
      width: 100,
      sorter: (a, b) => (parseFloat(a.maxDia) || 0) - (parseFloat(b.maxDia) || 0)
    },
    {
      title: 'Minimum Dia',
      dataIndex: 'minimumDia',
      key: 'minimumDia',
      width: 110,
      sorter: (a, b) => (parseFloat(a.minimumDia) || 0) - (parseFloat(b.minimumDia) || 0)
    },
    {
      title: 'Current Dia',
      dataIndex: 'currentDia',
      key: 'currentDia',
      width: 110,
      sorter: (a, b) => (parseFloat(a.currentDia) || 0) - (parseFloat(b.currentDia) || 0)
    },
    {
      title: 'Working Dia',
      dataIndex: 'workingDia',
      key: 'workingDia',
      width: 110,
      sorter: (a, b) => (parseFloat(a.workingDia) || 0) - (parseFloat(b.workingDia) || 0)
    },
    {
      title: 'Neck Weight',
      dataIndex: 'neckWeight',
      key: 'neckWeight',
      width: 110,
      sorter: (a, b) => (parseFloat(a.neckWeight) || 0) - (parseFloat(b.neckWeight) || 0)
    },
    {
      title: 'Top Roll Price (Tk)',
      dataIndex: 'topRollPrice',
      key: 'topRollPrice',
      width: 150,
      sorter: (a, b) => (parseFloat(a.topRollPrice) || 0) - (parseFloat(b.topRollPrice) || 0),
      render: (text) => text ? parseFloat(text).toLocaleString() : '-'
    },
    {
      title: 'Bottom Roll Price (Tk)',
      dataIndex: 'bottomRollPrice',
      key: 'bottomRollPrice',
      width: 170,
      sorter: (a, b) => (parseFloat(a.bottomRollPrice) || 0) - (parseFloat(b.bottomRollPrice) || 0),
      render: (text) => text ? parseFloat(text).toLocaleString() : '-'
    },
    {
      title: 'Total Price (Tk)',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      width: 140,
      sorter: (a, b) => (parseFloat(a.totalPrice) || 0) - (parseFloat(b.totalPrice) || 0),
      render: (text) => text ? parseFloat(text).toLocaleString() : '-'
    },
    {
      title: 'Budgeted Dressing (mm)',
      dataIndex: 'budgetedDressingAmount',
      key: 'budgetedDressingAmount',
      width: 170,
      sorter: (a, b) => (parseFloat(a.budgetedDressingAmount) || 0) - (parseFloat(b.budgetedDressingAmount) || 0)
    },
    {
      title: 'Actual Avg Dressing (mm)',
      dataIndex: 'actualAvgDressingAmount',
      key: 'actualAvgDressingAmount',
      width: 180,
      sorter: (a, b) => (parseFloat(a.actualAvgDressingAmount) || 0) - (parseFloat(b.actualAvgDressingAmount) || 0)
    },
    {
      title: 'Budget Pass Life (MT)',
      dataIndex: 'budgetAvgPassLife',
      key: 'budgetAvgPassLife',
      width: 160,
      sorter: (a, b) => (parseFloat(a.budgetAvgPassLife) || 0) - (parseFloat(b.budgetAvgPassLife) || 0),
      render: (text) => text ? parseFloat(text).toLocaleString() : '-'
    },
    {
      title: 'Avg Pass Life (MT)',
      dataIndex: 'avgPassLife',
      key: 'avgPassLife',
      width: 140,
      sorter: (a, b) => (parseFloat(a.avgPassLife) || 0) - (parseFloat(b.avgPassLife) || 0),
      render: (text) => text ? parseFloat(text).toLocaleString() : '-'
    },
    {
      title: 'Balance Roll Life (MM)',
      dataIndex: 'balanceRollLife',
      key: 'balanceRollLife',
      width: 170,
      sorter: (a, b) => (parseFloat(a.balanceRollLife) || 0) - (parseFloat(b.balanceRollLife) || 0)
    },
    {
      title: 'Balance Roll Value (BDT)',
      dataIndex: 'balanceRollValue',
      key: 'balanceRollValue',
      width: 180,
      sorter: (a, b) => (parseFloat(a.balanceRollValue) || 0) - (parseFloat(b.balanceRollValue) || 0),
      render: (text) => text ? parseFloat(text).toLocaleString() : '-'
    },
    {
      title: 'Production Balance (MT)',
      dataIndex: 'productionBalanceRollLife',
      key: 'productionBalanceRollLife',
      width: 180,
      sorter: (a, b) => (parseFloat(a.productionBalanceRollLife) || 0) - (parseFloat(b.productionBalanceRollLife) || 0)
    },
    {
      title: 'Roll Cost (Tk/MT)',
      dataIndex: 'rollCostPerMT',
      key: 'rollCostPerMT',
      width: 140,
      sorter: (a, b) => (parseFloat(a.rollCostPerMT) || 0) - (parseFloat(b.rollCostPerMT) || 0)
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
                <FilterOutlined /> Std Type
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Types"
                allowClear
                value={filters.stdType}
                onChange={(value) => handleFilterChange('stdType', value)}
                style={{ width: '100%' }}
              >
                {getUniqueValues('stdType').map(type => (
                  <Option key={type} value={type}>{type}</Option>
                ))}
              </Select>
            </div>

            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <FilterOutlined /> Stand No
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Stands"
                allowClear
                value={filters.standNo}
                onChange={(value) => handleFilterChange('standNo', value)}
                style={{ width: '100%' }}
              >
                {getUniqueValues('standNo').map(stand => (
                  <Option key={stand} value={stand}>{stand}</Option>
                ))}
              </Select>
            </div>

            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <FilterOutlined /> Section
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Sections"
                allowClear
                value={filters.section}
                onChange={(value) => handleFilterChange('section', value)}
                style={{ width: '100%' }}
              >
                {getUniqueValues('section').map(section => (
                  <Option key={section} value={section}>{section}</Option>
                ))}
              </Select>
            </div>

            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <FilterOutlined /> Product Name
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Products"
                allowClear
                value={filters.productName}
                onChange={(value) => handleFilterChange('productName', value)}
                style={{ width: '100%' }}
              >
                {getUniqueValues('productName').map(product => (
                  <Option key={product} value={product}>{product}</Option>
                ))}
              </Select>
            </div>

            <div style={{ minWidth: '180px', flex: '1 1 auto' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4b5563' }}>
                <FilterOutlined /> Roll Position
              </label>
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                placeholder="All Positions"
                allowClear
                value={filters.rollPosition}
                onChange={(value) => handleFilterChange('rollPosition', value)}
                style={{ width: '100%' }}
              >
                {getUniqueValues('rollPosition').map(position => (
                  <Option key={position} value={position}>{position}</Option>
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
                placeholder="Search by Stand No, Set No, Manufacturer, Product..."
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
              Add New Stand
            </Button>
          </div>
        </div>

        <div style={{ marginBottom: '8px', color: '#6b7280', fontSize: '13px' }}>
          Showing {filteredStands.length} of {stands.length} stands
        </div>

        <Table
          columns={columns}
          dataSource={filteredStands}
          rowKey={(record) => `${record.slNo}`}
          scroll={{ x: 4000, y: 500 }}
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

      {/* Add New Stand Modal */}
      <Modal
        title="Add New Stand"
        visible={isModalVisible}
        onOk={handleAddStand}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        width={900}
        okText="Add Stand"
        okButtonProps={{ className: 'action-button-green' }}
      >
        <Form
          form={form}
          layout="vertical"
          size="small"
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            <Form.Item
              name="standNo"
              label="Stand No"
              rules={[{ required: true, message: 'Please enter stand number' }]}
            >
              <Input />
            </Form.Item>

            <Form.Item name="setNo" label="Set No">
              <Input />
            </Form.Item>

            <Form.Item name="stdType" label="Std Type">
              <Select
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
              >
                <Option value="GCC6548">GCC6548</Option>
                <Option value="GCC5543">GCC5543</Option>
                <Option value="GPC475">GPC475</Option>
                <Option value="GPC380">GPC380</Option>
              </Select>
            </Form.Item>

            <Form.Item name="templateNo" label="Template No">
              <Input />
            </Form.Item>

            <Form.Item name="noOfPass" label="No Of Pass">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="neckWeight" label="Neck Weight">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="manufacturer" label="Manufacturer">
              <Select showSearch allowClear placeholder="Select manufacturer" mode="tags" maxTagCount={1}>
                <Option value="Sinosteel">Sinosteel</Option>
                <Option value="SINOSTEEL">SINOSTEEL</Option>
                <Option value="Kiada">Kiada</Option>
                <Option value="CAMET">CAMET</Option>
                <Option value="Camet">Camet</Option>
                <Option value="NANTONG">NANTONG</Option>
                <Option value="Nantong">Nantong</Option>
                <Option value="Synia">Synia</Option>
                <Option value="Silvan">Silvan</Option>
                <Option value="AR_Dokum">AR_Dokum</Option>
                <Option value="AR-Dokum">AR-Dokum</Option>
                <Option value="BRC">BRC</Option>
                <Option value="3T">3T</Option>
                <Option value="HUNAN 3T">HUNAN 3T</Option>
                <Option value="PCC">PCC</Option>
                <Option value="Pcc">Pcc</Option>
                <Option value="Leon">Leon</Option>
                <Option value="LMM">LMM</Option>
                <Option value="DMS">DMS</Option>
                <Option value="Hisar">Hisar</Option>
                <Option value="Sumitomo">Sumitomo</Option>
                <Option value="TaeguTec">TaeguTec</Option>
                <Option value="SanGregorio">SanGregorio</Option>
                <Option value="Fonderie">Fonderie</Option>
                <Option value="ANHUI HUANBOWAN">ANHUI HUANBOWAN</Option>
              </Select>
            </Form.Item>

            <Form.Item name="section" label="Section">
              <Select showSearch allowClear placeholder="Select section">
                <Option value="Common">Common</Option>
                <Option value="Identical">Identical</Option>
              </Select>
            </Form.Item>

            <Form.Item name="productName" label="Product Name">
              <Select showSearch allowClear placeholder="Select product name">
                <Option value="Rebar">Rebar</Option>
                <Option value="Round">Round</Option>
                <Option value="Sq. Bar">Sq. Bar</Option>
                <Option value="E. Angle">E. Angle</Option>
                <Option value="Channel">Channel</Option>
              </Select>
            </Form.Item>

            <Form.Item name="productSize" label="Product Size">
              <Select showSearch allowClear placeholder="Select product size" mode="tags" maxTagCount={1}>
                <Option value="All Section">All Section</Option>
                <Option value="RB_08">RB_08</Option>
                <Option value="RB_10">RB_10</Option>
                <Option value="RB_12">RB_12</Option>
                <Option value="RB_16">RB_16</Option>
                <Option value="RB_20">RB_20</Option>
                <Option value="RB_22">RB_22</Option>
                <Option value="RB_25">RB_25</Option>
                <Option value="RB_28">RB_28</Option>
                <Option value="RB_32">RB_32</Option>
                <Option value="RB_40">RB_40</Option>
                <Option value="RB_50">RB_50</Option>
                <Option value="RB_3x16">RB_3x16</Option>
                <Option value="R_40">R_40</Option>
                <Option value="R_50">R_50</Option>
                <Option value="R_50/32">R_50/32</Option>
                <Option value="Sq_10">Sq_10</Option>
                <Option value="Sq_12">Sq_12</Option>
                <Option value="SQ-8">SQ-8</Option>
                <Option value="SQ_12">SQ_12</Option>
                <Option value="EA_50x30">EA_50x30</Option>
                <Option value="E. Angle 50x30">E. Angle 50x30</Option>
                <Option value="C_75*40">C_75*40</Option>
                <Option value="C_100*50">C_100*50</Option>
                <Option value="C_125*65">C_125*65</Option>
                <Option value="A_25">A_25</Option>
                <Option value="A_35">A_35</Option>
                <Option value="A_40">A_40</Option>
                <Option value="A_50">A_50</Option>
                <Option value="A_65">A_65</Option>
                <Option value="A_75">A_75</Option>
                <Option value="A_90">A_90</Option>
                <Option value="A_100">A_100</Option>
              </Select>
            </Form.Item>

            <Form.Item name="rollPosition" label="Roll Position">
              <Select>
                <Option value="Running">Running</Option>
                <Option value="Discarded">Discarded</Option>
                <Option value="NEW">NEW</Option>
              </Select>
            </Form.Item>

            <Form.Item name="maxDia" label="Max Dia">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="minimumDia" label="Minimum Dia">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="currentDia" label="Current Dia">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="workingDia" label="Working Dia">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="topRollPrice" label="Top Roll Price (Tk)">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="bottomRollPrice" label="Bottom Roll Price (Tk)">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="totalPrice" label="Total Price (Tk)">
              <Input type="number" />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* Edit Stand Modal */}
      <Modal
        title="Edit Stand Details"
        visible={isViewModalVisible}
        onOk={handleUpdateStand}
        onCancel={() => setIsViewModalVisible(false)}
        width={900}
        okText="Update"
        okButtonProps={{ className: 'action-button-green' }}
      >
        {selectedStand && (
          <Form
            form={editForm}
            layout="vertical"
            size="small"
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              <Form.Item name="standNo" label="Stand No">
                <Input />
              </Form.Item>

              <Form.Item name="setNo" label="Set No">
                <Input />
              </Form.Item>

              <Form.Item name="stdType" label="Std Type">
                <Select
                  showSearch
                  filterOption={(input, option) =>
                    (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  <Option value="GCC6548">GCC6548</Option>
                  <Option value="GCC5543">GCC5543</Option>
                  <Option value="GPC475">GPC475</Option>
                  <Option value="GPC380">GPC380</Option>
                </Select>
              </Form.Item>

              <Form.Item name="templateNo" label="Template No">
                <Input />
              </Form.Item>

              <Form.Item name="noOfPass" label="No Of Pass">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="neckWeight" label="Neck Weight">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="manufacturer" label="Manufacturer">
                <Select showSearch allowClear placeholder="Select manufacturer" mode="tags" maxTagCount={1}>
                  <Option value="Sinosteel">Sinosteel</Option>
                  <Option value="SINOSTEEL">SINOSTEEL</Option>
                  <Option value="Kiada">Kiada</Option>
                  <Option value="CAMET">CAMET</Option>
                  <Option value="Camet">Camet</Option>
                  <Option value="NANTONG">NANTONG</Option>
                  <Option value="Nantong">Nantong</Option>
                  <Option value="Synia">Synia</Option>
                  <Option value="Silvan">Silvan</Option>
                  <Option value="AR_Dokum">AR_Dokum</Option>
                  <Option value="AR-Dokum">AR-Dokum</Option>
                  <Option value="BRC">BRC</Option>
                  <Option value="3T">3T</Option>
                  <Option value="HUNAN 3T">HUNAN 3T</Option>
                  <Option value="PCC">PCC</Option>
                  <Option value="Pcc">Pcc</Option>
                  <Option value="Leon">Leon</Option>
                  <Option value="LMM">LMM</Option>
                  <Option value="DMS">DMS</Option>
                  <Option value="Hisar">Hisar</Option>
                  <Option value="Sumitomo">Sumitomo</Option>
                  <Option value="TaeguTec">TaeguTec</Option>
                  <Option value="SanGregorio">SanGregorio</Option>
                  <Option value="Fonderie">Fonderie</Option>
                  <Option value="ANHUI HUANBOWAN">ANHUI HUANBOWAN</Option>
                </Select>
              </Form.Item>

              <Form.Item name="section" label="Section">
                <Select showSearch allowClear placeholder="Select section">
                  <Option value="Common">Common</Option>
                  <Option value="Identical">Identical</Option>
                </Select>
              </Form.Item>

              <Form.Item name="productName" label="Product Name">
                <Select showSearch allowClear placeholder="Select product name">
                  <Option value="Rebar">Rebar</Option>
                  <Option value="Round">Round</Option>
                  <Option value="Sq. Bar">Sq. Bar</Option>
                  <Option value="E. Angle">E. Angle</Option>
                  <Option value="Channel">Channel</Option>
                </Select>
              </Form.Item>

              <Form.Item name="productSize" label="Product Size">
                <Select showSearch allowClear placeholder="Select product size" mode="tags" maxTagCount={1}>
                  <Option value="All Section">All Section</Option>
                  <Option value="RB_08">RB_08</Option>
                  <Option value="RB_10">RB_10</Option>
                  <Option value="RB_12">RB_12</Option>
                  <Option value="RB_16">RB_16</Option>
                  <Option value="RB_20">RB_20</Option>
                  <Option value="RB_22">RB_22</Option>
                  <Option value="RB_25">RB_25</Option>
                  <Option value="RB_28">RB_28</Option>
                  <Option value="RB_32">RB_32</Option>
                  <Option value="RB_40">RB_40</Option>
                  <Option value="RB_50">RB_50</Option>
                  <Option value="RB_3x16">RB_3x16</Option>
                  <Option value="R_40">R_40</Option>
                  <Option value="R_50">R_50</Option>
                  <Option value="R_50/32">R_50/32</Option>
                  <Option value="Sq_10">Sq_10</Option>
                  <Option value="Sq_12">Sq_12</Option>
                  <Option value="SQ-8">SQ-8</Option>
                  <Option value="SQ_12">SQ_12</Option>
                  <Option value="EA_50x30">EA_50x30</Option>
                  <Option value="E. Angle 50x30">E. Angle 50x30</Option>
                  <Option value="C_75*40">C_75*40</Option>
                  <Option value="C_100*50">C_100*50</Option>
                  <Option value="C_125*65">C_125*65</Option>
                  <Option value="A_25">A_25</Option>
                  <Option value="A_35">A_35</Option>
                  <Option value="A_40">A_40</Option>
                  <Option value="A_50">A_50</Option>
                  <Option value="A_65">A_65</Option>
                  <Option value="A_75">A_75</Option>
                  <Option value="A_90">A_90</Option>
                  <Option value="A_100">A_100</Option>
                </Select>
              </Form.Item>

              <Form.Item name="rollPosition" label="Roll Position">
                <Select>
                  <Option value="Running">Running</Option>
                  <Option value="Discarded">Discarded</Option>
                  <Option value="NEW">NEW</Option>
                </Select>
              </Form.Item>

              <Form.Item name="maxDia" label="Max Dia">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="minimumDia" label="Minimum Dia">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="currentDia" label="Current Dia">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="workingDia" label="Working Dia">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="topRollPrice" label="Top Roll Price (Tk)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="bottomRollPrice" label="Bottom Roll Price (Tk)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="totalPrice" label="Total Price (Tk)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="budgetedDressingAmount" label="Budgeted Dressing (mm)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="actualAvgDressingAmount" label="Actual Avg Dressing (mm)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="budgetAvgPassLife" label="Budget Pass Life (MT)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="avgPassLife" label="Avg Pass Life (MT)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="balanceRollLife" label="Balance Roll Life (MM)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="balanceRollValue" label="Balance Roll Value (BDT)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="productionBalanceRollLife" label="Production Balance (MT)">
                <Input type="number" />
              </Form.Item>

              <Form.Item name="rollCostPerMT" label="Roll Cost (Tk/MT)">
                <Input type="number" />
              </Form.Item>
            </div>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default StandList;
