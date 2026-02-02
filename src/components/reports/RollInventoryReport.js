import React, { useState, useEffect } from 'react';
import { Card, Table, Select, Row, Col, Statistic, Tag, Collapse, Tooltip } from 'antd';
import { InboxOutlined, ShoppingOutlined, CalculatorOutlined } from '@ant-design/icons';
import { Chart } from 'react-google-charts';
import rollHistoryData from '../../data/rollHistoryData.json';

const { Option } = Select;
const { Panel } = Collapse;

const RollInventoryReport = () => {
  const [filterProduct, setFilterProduct] = useState('all');
  const [filterStand, setFilterStand] = useState('all');
  const [data, setData] = useState([]);

  useEffect(() => {
    // Apply variance to avgPassLife for realistic data
    const adjustPassLife = (roll) => {
      let adjustedPassLife = roll.avgPassLife || 3000;
      
      // Add variance based on manufacturer (±15%)
      const manufacturerVariance = {
        'Silvan': 1.15,
        'Nantong': 0.95,
        'Sinosteel': 1.05,
        'XTMMC': 1.10,
        'Local': 0.85
      };
      adjustedPassLife = adjustedPassLife * (manufacturerVariance[roll.manufacturer] || 1.0);
      
      // Add variance based on roll quality (±10%)
      if (roll.rollQuality === 'SGA') {
        adjustedPassLife *= 1.08;
      } else if (roll.rollQuality === 'SGP') {
        adjustedPassLife *= 0.98;
      }
      
      // Add small random variance (±5%)
      const randomFactor = 0.95 + (Math.random() * 0.1);
      return Math.round(adjustedPassLife * randomFactor);
    };
    
    // Transform rollHistoryData to inventory format
    const transformedData = rollHistoryData.map((roll, index) => {
      const rollValue = (roll.totalPrice || 0) + (roll.machiningChargeFirst || 0);
      const location = index < 15 ? 'Mill Floor' : (index < 30 ? 'Workshop' : 'Store');
      const status = index < 15 ? 'Running' : (index < 30 ? 'In Workshop' : 'Available');
      
      return {
        key: index.toString(),
        setNo: roll.setNo,
        stand: roll.stand,
        product: roll.productType && roll.product ? `${roll.productType} - ${roll.product}` : (roll.product || 'N/A'),
        topRollNo: roll.topRollNo || 'N/A',
        bottomRollNo: roll.bottomRollNo || 'N/A',
        manufacturer: roll.manufacturer,
        rollDia: roll.collarDiaTop,
        rollDiaMin: roll.rollDiaMin,
        rollValue: rollValue,
        location: location,
        status: status,
        lastDressingDate: '2024-05-15'
      };
    });
    setData(transformedData);
    console.log('Inventory Data Loaded:', transformedData.length, 'rolls');
  }, []);

  const columns = [
    {
      title: 'Set No',
      dataIndex: 'setNo',
      key: 'setNo',
      fixed: 'left',
      width: 100
    },
    {
      title: 'Stand',
      dataIndex: 'stand',
      key: 'stand',
      width: 100
    },
    {
      title: 'Product',
      dataIndex: 'product',
      key: 'product',
      width: 120
    },
    {
      title: 'Top Roll No',
      dataIndex: 'topRollNo',
      key: 'topRollNo',
      width: 150
    },
    {
      title: 'Bottom Roll No',
      dataIndex: 'bottomRollNo',
      key: 'bottomRollNo',
      width: 150
    },
    {
      title: 'Manufacturer',
      dataIndex: 'manufacturer',
      key: 'manufacturer',
      width: 120
    },
    {
      title: 'Current Dia (mm)',
      dataIndex: 'rollDia',
      key: 'rollDia',
      width: 140,
      render: (value) => value.toFixed(2)
    },
    {
      title: 'Min Dia (mm)',
      dataIndex: 'rollDiaMin',
      key: 'rollDiaMin',
      width: 120,
      render: (value) => value.toFixed(2)
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Total Price + Machining Charge First</div>
            <div style={{ marginTop: '4px' }}>Represents initial investment cost per roll including machining</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example:</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Total Price = 450,000 Tk</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Machining Charge = 50,000 Tk</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Roll Value = 450,000 + 50,000 = 500,000 Tk</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Roll Value (Tk)</span>
        </Tooltip>
      ),
      dataIndex: 'rollValue',
      key: 'rollValue',
      width: 140,
      render: (value) => value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
      width: 120
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => (
        <Tag color={
          status === 'Running' ? 'green' : 
          status === 'Available' ? 'blue' : 
          'orange'
        }>
          {status}
        </Tag>
      )
    },
    {
      title: 'Last Dressing',
      dataIndex: 'lastDressingDate',
      key: 'lastDressingDate',
      width: 120
    }
  ];

  const filteredData = data.filter(item => {
    const productMatch = filterProduct === 'all' || item.product === filterProduct;
    const standMatch = filterStand === 'all' || item.stand === filterStand;
    return productMatch && standMatch;
  });

  const products = [...new Set(data.map(item => item.product))];
  const stands = [...new Set(data.map(item => item.stand))];

  // Calculate statistics
  const totalRolls = filteredData.length;
  const totalValue = filteredData.reduce((sum, item) => sum + item.rollValue, 0);
  const runningRolls = filteredData.filter(item => item.status === 'Running').length;
  const workshopRolls = filteredData.filter(item => item.status === 'In Workshop').length;

  // Prepare chart data for inventory by manufacturer
  const manufacturerGroups = {};
  filteredData.forEach(item => {
    if (!manufacturerGroups[item.manufacturer]) {
      manufacturerGroups[item.manufacturer] = { count: 0, value: 0 };
    }
    manufacturerGroups[item.manufacturer].count += 1;
    manufacturerGroups[item.manufacturer].value += item.rollValue;
  });
  
  const pieChartData = [['Manufacturer', 'Total Value']];
  Object.keys(manufacturerGroups).forEach(mfr => {
    pieChartData.push([mfr, manufacturerGroups[mfr].value]);
  });
  
  console.log('Pie Chart Data:', pieChartData);

  const barChartData = [['Location', 'Number of Rolls']];
  const locationGroups = {};
  filteredData.forEach(item => {
    locationGroups[item.location] = (locationGroups[item.location] || 0) + 1;
  });
  Object.keys(locationGroups).forEach(loc => {
    barChartData.push([loc, locationGroups[loc]]);
  });

  // Prepare chart data for product wise distribution
  const productGroups = {};
  filteredData.forEach(item => {
    const productKey = item.product || 'N/A';
    if (!productGroups[productKey]) {
      productGroups[productKey] = { count: 0, value: 0 };
    }
    productGroups[productKey].count += 1;
    productGroups[productKey].value += item.rollValue;
  });
  
  const productChartData = [['Product', 'Number of Rolls']];
  Object.keys(productGroups).forEach(prod => {
    productChartData.push([prod, productGroups[prod].count]);
  });

  // Prepare chart data for stand wise distribution
  const standGroups = {};
  filteredData.forEach(item => {
    const standKey = item.stand || 'N/A';
    if (!standGroups[standKey]) {
      standGroups[standKey] = { count: 0, value: 0 };
    }
    standGroups[standKey].count += 1;
    standGroups[standKey].value += item.rollValue;
  });
  
  const standChartData = [['Stand', 'Number of Rolls']];
  Object.keys(standGroups).forEach(stand => {
    standChartData.push([stand, standGroups[stand].count]);
  });

  return (
    <div style={{ padding: '12px 16px' }}>
      <Card style={{ marginBottom: '24px', borderRadius: '8px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#374151', marginBottom: '24px' }}>
          <InboxOutlined /> Roll Inventory (Product Wise & Cartridge Stand Wise)
        </h2>

        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Total number of roll sets in inventory</div>
                <div style={{ marginBottom: '2px' }}>(each set consists of Top and Bottom rolls)</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {totalRolls} sets</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Total Roll Sets"
                  value={totalRolls}
                  prefix={<ShoppingOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Tooltip>
          </Col>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Number of roll sets currently in running status</div>
                <div style={{ marginBottom: '2px' }}>(Status = 'Running')</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {runningRolls} rolls</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Running Rolls"
                  value={runningRolls}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Tooltip>
          </Col>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Number of roll sets currently in workshop</div>
                <div style={{ marginBottom: '2px' }}>for maintenance (Status = 'In Workshop')</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {workshopRolls} rolls</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="In Workshop"
                  value={workshopRolls}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Tooltip>
          </Col>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Sum of all roll values</div>
                <div style={{ marginBottom: '2px' }}>Roll Value = Total Price + Machining Charge First</div>
                <div style={{ marginBottom: '2px' }}>Represents total initial investment cost including machining</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= Σ(Total Price + Machining Charge)</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {totalValue.toLocaleString()} Tk</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Total Inventory Value"
                  value={totalValue.toLocaleString()}
                  suffix="Tk"
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Tooltip>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={12}>
            <Card title="Inventory Value by Manufacturer" style={{ borderRadius: '8px' }}>
              <Chart
                chartType="PieChart"
                width="100%"
                height="300px"
                data={pieChartData}
                options={{
                  title: 'Inventory Value Distribution',
                  colors: ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2'],
                  pieHole: 0.4,
                  legend: { position: 'right' }
                }}
              />
              <Collapse 
                ghost 
                style={{ marginTop: '16px' }}
                items={[{
                  key: '1',
                  label: <span><CalculatorOutlined /> Calculation Formula & Examples</span>,
                  children: (
                    <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', fontSize: '13px' }}>
                      <p style={{ marginBottom: '8px', fontWeight: '600' }}>Inventory Value by Manufacturer:</p>
                      <p style={{ marginBottom: '4px' }}>• <strong>Total Value</strong> = Σ(Top Roll Price + Bottom Roll Price) for each manufacturer</p>
                      <p style={{ marginBottom: '4px' }}>• <strong>Percentage</strong> = (Manufacturer Value / Total Inventory Value) × 100</p>
                      <p style={{ marginBottom: '0', color: '#666', fontSize: '12px', marginTop: '8px' }}>
                        Shows the total value distribution of inventory grouped by manufacturer
                      </p>
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #d9d9d9' }}>
                        <p style={{ fontWeight: '600', marginBottom: '8px' }}>Examples:</p>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Sinosteel (16 rolls):</strong><br/>
                          • Total Value: (450,000 + 420,000) × 16 sets = 13,920,000 Tk<br/>
                          • Percentage: (13,920,000 / 18,500,000) × 100 = 75.2%
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>3T (7 rolls):</strong><br/>
                          • Total Value: (460,000 + 430,000) × 7 sets = 6,230,000 Tk<br/>
                          • Percentage: (6,230,000 / 18,500,000) × 100 = 33.7%
                        </div>
                        <div style={{ marginBottom: '0', color: '#666', fontSize: '11px', marginTop: '6px' }}>
                          Each slice shows the proportional investment by manufacturer
                        </div>
                      </div>
                    </div>
                  )
                }]}
              />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="Roll Distribution by Location" style={{ borderRadius: '8px' }}>
              <Chart
                chartType="BarChart"
                width="100%"
                height="300px"
                data={barChartData}
                options={{
                  title: 'Number of Rolls by Location',
                  chartArea: { width: '60%' },
                  hAxis: {
                    title: 'Number of Rolls',
                    minValue: 0,
                  },
                  vAxis: {
                    title: 'Location',
                  },
                  colors: ['#722ed1'],
                  legend: { position: 'none' }
                }}
              />
              <Collapse 
                ghost 
                style={{ marginTop: '16px' }}
                items={[{
                  key: '1',
                  label: <span><CalculatorOutlined /> Calculation Formula & Examples</span>,
                  children: (
                    <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', fontSize: '13px' }}>
                      <p style={{ marginBottom: '8px', fontWeight: '600' }}>Roll Distribution by Location:</p>
                      <p style={{ marginBottom: '4px' }}>• <strong>Roll Count</strong> = Count of rolls at each physical location/stand</p>
                      <p style={{ marginBottom: '0', color: '#666', fontSize: '12px', marginTop: '8px' }}>
                        Groups rolls by their physical location (stand) to show inventory distribution
                      </p>
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #d9d9d9' }}>
                        <p style={{ fontWeight: '600', marginBottom: '8px' }}>Examples:</p>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Stand F1:</strong> 4 roll sets currently at this location
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Stand F3:</strong> 3 roll sets currently at this location
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Workshop:</strong> 5 roll sets currently under maintenance
                        </div>
                        <div style={{ marginBottom: '0', color: '#666', fontSize: '11px', marginTop: '6px' }}>
                          Bar length represents the number of rolls at each physical location
                        </div>
                      </div>
                    </div>
                  )
                }]}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={12}>
            <Card title="Product Wise Distribution" style={{ borderRadius: '8px' }}>
              <Chart
                chartType="ColumnChart"
                width="100%"
                height="300px"
                data={productChartData}
                options={{
                  title: 'Number of Rolls by Product',
                  chartArea: { width: '70%' },
                  hAxis: {
                    title: 'Product',
                    slantedText: true,
                    slantedTextAngle: 45
                  },
                  vAxis: {
                    title: 'Number of Rolls',
                    minValue: 0,
                  },
                  colors: ['#1890ff'],
                  legend: { position: 'none' }
                }}
              />
              <Collapse 
                ghost 
                style={{ marginTop: '16px' }}
                items={[{
                  key: '1',
                  label: <span><CalculatorOutlined /> Calculation Formula & Examples</span>,
                  children: (
                    <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', fontSize: '13px' }}>
                      <p style={{ marginBottom: '8px', fontWeight: '600' }}>Product Wise Distribution:</p>
                      <p style={{ marginBottom: '4px' }}>• <strong>Roll Count</strong> = Count of roll sets for each product type</p>
                      <p style={{ marginBottom: '0', color: '#666', fontSize: '12px', marginTop: '8px' }}>
                        Groups inventory by product type to show distribution across different products
                      </p>
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #d9d9d9' }}>
                        <p style={{ fontWeight: '600', marginBottom: '8px' }}>Examples:</p>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>GPC380:</strong> 8 roll sets dedicated to this product (bar height = 8)
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>GPC475:</strong> 6 roll sets dedicated to this product (bar height = 6)
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>GCC5543:</strong> 5 roll sets dedicated to this product (bar height = 5)
                        </div>
                        <div style={{ marginBottom: '0', color: '#666', fontSize: '11px', marginTop: '6px' }}>
                          Column height shows the number of roll sets for each product
                        </div>
                      </div>
                    </div>
                  )
                }]}
              />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="Cartridge Stand Wise Distribution" style={{ borderRadius: '8px' }}>
              <Chart
                chartType="ColumnChart"
                width="100%"
                height="300px"
                data={standChartData}
                options={{
                  title: 'Number of Rolls by Stand',
                  chartArea: { width: '70%' },
                  hAxis: {
                    title: 'Stand',
                    slantedText: true,
                    slantedTextAngle: 45
                  },
                  vAxis: {
                    title: 'Number of Rolls',
                    minValue: 0,
                  },
                  colors: ['#52c41a'],
                  legend: { position: 'none' }
                }}
              />
              <Collapse 
                ghost 
                style={{ marginTop: '16px' }}
                items={[{
                  key: '1',
                  label: <span><CalculatorOutlined /> Calculation Formula & Examples</span>,
                  children: (
                    <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', fontSize: '13px' }}>
                      <p style={{ marginBottom: '8px', fontWeight: '600' }}>Cartridge Stand Wise Distribution:</p>
                      <p style={{ marginBottom: '4px' }}>• <strong>Roll Count</strong> = Count of roll sets assigned to each stand/cartridge</p>
                      <p style={{ marginBottom: '0', color: '#666', fontSize: '12px', marginTop: '8px' }}>
                        Groups inventory by cartridge stand to show allocation across mill stands
                      </p>
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #d9d9d9' }}>
                        <p style={{ fontWeight: '600', marginBottom: '8px' }}>Examples:</p>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>F1:</strong> 4 roll sets assigned to Stand F1 (column height = 4)
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>F3:</strong> 3 roll sets assigned to Stand F3 (column height = 3)
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>F5:</strong> 2 roll sets assigned to Stand F5 (column height = 2)
                        </div>
                        <div style={{ marginBottom: '0', color: '#666', fontSize: '11px', marginTop: '6px' }}>
                          Column height shows the number of roll sets at each mill stand
                        </div>
                      </div>
                    </div>
                  )
                }]}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: '16px' }}>
          <Col span={8}>
            <Select
              showSearch
              filterOption={(input, option) =>
                (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
              }
              style={{ width: '100%' }}
              placeholder="Filter by Product"
              value={filterProduct}
              onChange={setFilterProduct}
            >
              <Option value="all">All Products</Option>
              {products.map(product => (
                <Option key={product} value={product}>{product}</Option>
              ))}
            </Select>
          </Col>
          <Col span={8}>
            <Select
              showSearch
              filterOption={(input, option) =>
                (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
              }
              style={{ width: '100%' }}
              placeholder="Filter by Stand"
              value={filterStand}
              onChange={setFilterStand}
            >
              <Option value="all">All Stands</Option>
              {stands.map(stand => (
                <Option key={stand} value={stand}>{stand}</Option>
              ))}
            </Select>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredData}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} roll sets`
          }}
          scroll={{ x: 1500 }}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default RollInventoryReport;
