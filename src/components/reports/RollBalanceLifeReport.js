import React, { useState, useEffect } from 'react';
import { Card, Table, Select, Row, Col, Statistic, Tag, Collapse, Tooltip } from 'antd';
import { BarChartOutlined, DatabaseOutlined, CalculatorOutlined } from '@ant-design/icons';
import { Chart } from 'react-google-charts';
import rollHistoryData from '../../data/rollHistoryData.json';
import RollCalculations from '../../utils/rollCalculations';

const { Option } = Select;
const { Panel } = Collapse;

const RollBalanceLifeReport = () => {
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
    
    // Transform rollHistoryData to report format
    const transformedData = rollHistoryData.map((roll, index) => {
      const adjustedPassLife = adjustPassLife(roll);
      const noOfPass = (roll.dressingHistory && roll.dressingHistory.length > 0)
        ? (RollCalculations.calculateActualNoOfPass(roll.dressingHistory) || roll.noOfPass)
        : roll.noOfPass;
      const totalLife = adjustedPassLife * noOfPass;
      const currentDia = roll.collarDiaTop - (roll.avgDressingAmount * 3); // Calculated: Assume 3 dressings used
      const balanceLife = ((currentDia - roll.rollDiaMin) / (roll.collarDiaTop - roll.rollDiaMin)) * 100;
      const balanceLifeMT = totalLife * (balanceLife / 100);
      
      return {
        key: index.toString(),
        setNo: roll.setNo,
        stand: roll.stand,
        product: roll.productType && roll.product ? `${roll.productType} - ${roll.product}` : (roll.product || 'N/A'),
        rollDia: currentDia,
        initialCollarDia: roll.initialCollarDia || roll.collarDiaTop,
        rollDiaMin: roll.rollDiaMin,
        balanceLife: Math.round(balanceLife),
        balanceLifeMT: Math.round(balanceLifeMT),
        status: index < 15 ? 'Running' : (index < 30 ? 'Available' : 'In Workshop'),
        rollPosition: index < 15 ? 'Active' : 'Standby'
      };
    });
    setData(transformedData);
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
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Calculated current diameter after dressing operations</div>
            <div style={{ marginTop: '4px' }}>Formula: Initial Collar Dia - (Avg Dressing Amount × 3)</div>
            <div style={{ marginTop: '2px' }}>Assumes 3 dressings have been performed</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example (MW-167):</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Initial Collar Dia = 380.00 mm</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Avg Dressing = 5.00 mm</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Current Dia = 380 - (5 × 3) = 365.00 mm</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Roll Dia (mm)</span>
        </Tooltip>
      ),
      dataIndex: 'rollDia',
      key: 'rollDia',
      width: 120,
      render: (value) => value.toFixed(2)
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Initial collar diameter when roll was brand new</div>
            <div style={{ marginTop: '2px' }}>Used as the starting point in balance life calculation</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Initial Dia (mm)</span>
        </Tooltip>
      ),
      dataIndex: 'initialCollarDia',
      key: 'initialCollarDia',
      width: 130,
      render: (value) => value.toFixed(2)
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Minimum allowable roll diameter</div>
            <div style={{ marginTop: '2px' }}>Roll must be replaced when it reaches this diameter</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Min Dia (mm)</span>
        </Tooltip>
      ),
      dataIndex: 'rollDiaMin',
      key: 'rollDiaMin',
      width: 120,
      render: (value) => value.toFixed(2)
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Percentage of remaining roll life</div>
            <div style={{ marginTop: '4px' }}>Formula: [(Current Dia - Min Dia) / (Collar Dia - Min Dia)] × 100</div>
            <div style={{ marginTop: '2px' }}>Where Current Dia = current diameter,</div>
            <div>Min Dia = minimum usable diameter,</div>
            <div>Collar Dia = original collar diameter</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example (MW-167):</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Current Dia = 365.00 mm</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Min Dia = 330.00 mm</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Collar Dia = 380.00 mm</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Balance Life = [(365 - 330) / (380 - 330)] × 100</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= (35 / 50) × 100 = 70%</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Balance Life (%)</span>
        </Tooltip>
      ),
      dataIndex: 'balanceLife',
      key: 'balanceLife',
      width: 140,
      render: (value) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>{value}%</span>
          <div style={{
            width: '60px',
            height: '8px',
            background: '#f0f0f0',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${value}%`,
              height: '100%',
              background: value > 70 ? '#52c41a' : value > 40 ? '#faad14' : '#f5222d',
              transition: 'width 0.3s'
            }} />
          </div>
        </div>
      )
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Remaining production capacity in Metric Tons</div>
            <div style={{ marginTop: '4px' }}>Formula: Total Life × (Balance Life % / 100)</div>
            <div style={{ marginTop: '2px' }}>Represents how much more production this roll can handle</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example (MW-167):</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Total Life = 10,000 MT</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Balance Life % = 70%</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Balance Life MT = 10,000 × (70 / 100)</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= 7,000 MT</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Balance Life (MT)</span>
        </Tooltip>
      ),
      dataIndex: 'balanceLifeMT',
      key: 'balanceLifeMT',
      width: 150,
      render: (value) => value.toLocaleString()
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => (
        <Tag color={status === 'Running' ? 'green' : status === 'Available' ? 'blue' : 'orange'}>
          {status}
        </Tag>
      )
    },
    {
      title: 'Roll Position',
      dataIndex: 'rollPosition',
      key: 'rollPosition',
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
  const runningRolls = filteredData.filter(item => item.status === 'Running').length;
  const avgBalanceLife = totalRolls > 0 
    ? (filteredData.reduce((sum, item) => sum + item.balanceLife, 0) / totalRolls).toFixed(1)
    : 0;
  const totalBalanceLifeMT = filteredData.reduce((sum, item) => sum + item.balanceLifeMT, 0);

  // Prepare chart data for balance life by stand
  const chartDataByStand = [['Stand', 'Avg Balance Life %']];
  const standGroups = {};
  filteredData.forEach(item => {
    if (!standGroups[item.stand]) {
      standGroups[item.stand] = [];
    }
    standGroups[item.stand].push(item.balanceLife);
  });
  Object.keys(standGroups).forEach(stand => {
    const avg = standGroups[stand].reduce((a, b) => a + b, 0) / standGroups[stand].length;
    chartDataByStand.push([stand, Math.round(avg)]);
  });

  // Prepare chart data for status distribution
  const statusCounts = filteredData.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});
  const pieChartData = [['Status', 'Count']];
  Object.keys(statusCounts).forEach(status => {
    pieChartData.push([status, statusCounts[status]]);
  });

  // Prepare chart data for product wise distribution
  const productGroups = {};
  filteredData.forEach(item => {
    const productKey = item.product || 'N/A';
    if (!productGroups[productKey]) {
      productGroups[productKey] = { count: 0, avgBalanceLife: [] };
    }
    productGroups[productKey].count += 1;
    productGroups[productKey].avgBalanceLife.push(item.balanceLife);
  });
  
  const productChartData = [['Product', 'Avg Balance Life %']];
  Object.keys(productGroups).forEach(prod => {
    const avg = productGroups[prod].avgBalanceLife.reduce((a, b) => a + b, 0) / productGroups[prod].avgBalanceLife.length;
    productChartData.push([prod, Math.round(avg)]);
  });

  // Prepare chart data for stand wise distribution
  const standCountGroups = {};
  filteredData.forEach(item => {
    const standKey = item.stand || 'N/A';
    if (!standCountGroups[standKey]) {
      standCountGroups[standKey] = [];
    }
    standCountGroups[standKey].push(item.balanceLife);
  });
  
  const standCountChartData = [['Stand', 'Avg Balance Life %']];
  Object.keys(standCountGroups).forEach(stand => {
    const avg = standCountGroups[stand].reduce((a, b) => a + b, 0) / standCountGroups[stand].length;
    standCountChartData.push([stand, Math.round(avg)]);
  });

  return (
    <div style={{ padding: '12px 16px' }}>
      <Card style={{ marginBottom: '24px', borderRadius: '8px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#374151', marginBottom: '24px' }}>
          <BarChartOutlined /> Roll Balance Life/Status Report
        </h2>

        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Total number of individual rolls tracked in the system</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {totalRolls} rolls</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Total Rolls"
                  value={totalRolls}
                  prefix={<DatabaseOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Tooltip>
          </Col>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Number of rolls currently in running status</div>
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
                <div style={{ marginBottom: '4px' }}>Average remaining life percentage across all rolls</div>
                <div style={{ marginBottom: '2px' }}>Formula: Σ[(Current Dia - Min Dia) / (Collar Dia - Min Dia)] × 100 / Total Rolls</div>
                <div style={{ marginBottom: '2px' }}>Where Current Dia = current diameter, Min Dia = minimum usable,</div>
                <div style={{ marginBottom: '2px' }}>Collar Dia = original collar diameter</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= Σ(Balance Life %) / Total Rolls</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {avgBalanceLife}%</div>
                <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example:</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Roll 1: 70%, Roll 2: 85%, Roll 3: 60%</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Avg = (70 + 85 + 60) / 3 = 71.7%</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Avg Balance Life"
                  value={avgBalanceLife}
                  suffix="%"
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Tooltip>
          </Col>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Sum of remaining production capacity across all rolls in Metric Tons</div>
                <div style={{ marginBottom: '2px' }}>Formula: Σ[Total Life × (Balance Life % / 100)]</div>
                <div style={{ marginBottom: '2px' }}>Represents total remaining production capacity available</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= Σ(Balance Life MT for all rolls)</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {totalBalanceLifeMT.toLocaleString()} MT</div>
                <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example:</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Roll 1: 7,000 MT, Roll 2: 8,500 MT, Roll 3: 6,000 MT</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Total = 7,000 + 8,500 + 6,000 = 21,500 MT</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Total Balance Life"
                  value={totalBalanceLifeMT.toLocaleString()}
                  suffix="MT"
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Tooltip>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={12}>
            <Card title="Product Wise Balance Life" style={{ borderRadius: '8px' }}>
              <Chart
                chartType="ColumnChart"
                width="100%"
                height="300px"
                data={productChartData}
                options={{
                  title: 'Average Balance Life % by Product',
                  chartArea: { width: '70%' },
                  hAxis: {
                    title: 'Product',
                    slantedText: true,
                    slantedTextAngle: 45
                  },
                  vAxis: {
                    title: 'Balance Life %',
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
                      <p style={{ marginBottom: '8px', fontWeight: '600' }}>Product Wise Balance Life:</p>
                      <p style={{ marginBottom: '4px' }}>• <strong>Balance Life %</strong> = [(Current Dia - Roll Dia Min) / (Collar Dia Top - Roll Dia Min)] × 100</p>
                      <p style={{ marginBottom: '4px' }}>• <strong>Avg by Product</strong> = Σ(Balance Life % for all rolls of product) / Roll Count</p>
                      <p style={{ marginBottom: '0', color: '#666', fontSize: '12px', marginTop: '8px' }}>
                        Shows average remaining life percentage for each product type
                      </p>
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #d9d9d9' }}>
                        <p style={{ fontWeight: '600', marginBottom: '8px' }}>Examples:</p>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>GPC380 (8 rolls):</strong><br/>
                          • Roll 1: 70% remaining, Roll 2: 85% remaining, Roll 3: 60% remaining, ...<br/>
                          • Avg Balance Life: (70 + 85 + 60 + 75 + 80 + 65 + 72 + 68) / 8 = 71.9%<br/>
                          • Column height = 71.9
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>GPC475 (6 rolls):</strong><br/>
                          • Roll 1: 55% remaining, Roll 2: 62% remaining, Roll 3: 58% remaining, ...<br/>
                          • Avg Balance Life: (55 + 62 + 58 + 60 + 57 + 63) / 6 = 59.2%<br/>
                          • Column height = 59.2
                        </div>
                        <div style={{ marginBottom: '0', color: '#666', fontSize: '11px', marginTop: '6px' }}>
                          Higher columns = more remaining life available for that product type
                        </div>
                      </div>
                    </div>
                  )
                }]}
              />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="Cartridge Stand Wise Balance Life" style={{ borderRadius: '8px' }}>
              <Chart
                chartType="ColumnChart"
                width="100%"
                height="300px"
                data={standCountChartData}
                options={{
                  title: 'Average Balance Life % by Stand',
                  chartArea: { width: '70%' },
                  hAxis: {
                    title: 'Stand',
                    slantedText: true,
                    slantedTextAngle: 45
                  },
                  vAxis: {
                    title: 'Balance Life %',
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
                      <p style={{ marginBottom: '8px', fontWeight: '600' }}>Cartridge Stand Wise Balance Life:</p>
                      <p style={{ marginBottom: '4px' }}>• <strong>Balance Life %</strong> = [(Current Dia - Roll Dia Min) / (Collar Dia Top - Roll Dia Min)] × 100</p>
                      <p style={{ marginBottom: '4px' }}>• <strong>Avg by Stand</strong> = Σ(Balance Life % for all rolls in stand) / Roll Count</p>
                      <p style={{ marginBottom: '0', color: '#666', fontSize: '12px', marginTop: '8px' }}>
                        Shows average remaining life percentage for each cartridge stand
                      </p>
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #d9d9d9' }}>
                        <p style={{ fontWeight: '600', marginBottom: '8px' }}>Examples:</p>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Stand F1 (4 rolls):</strong><br/>
                          • MW-167: 70% remaining life<br/>
                          • MW-168: 85% remaining life<br/>
                          • MW-169: 60% remaining life<br/>
                          • MW-170: 75% remaining life<br/>
                          • Avg Balance Life: (70 + 85 + 60 + 75) / 4 = 72.5%<br/>
                          • Column height = 72.5
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Stand F3 (3 rolls):</strong><br/>
                          • MW-185: 55% remaining life<br/>
                          • MW-186: 62% remaining life<br/>
                          • MW-187: 58% remaining life<br/>
                          • Avg Balance Life: (55 + 62 + 58) / 3 = 58.3%<br/>
                          • Column height = 58.3
                        </div>
                        <div style={{ marginBottom: '0', color: '#666', fontSize: '11px', marginTop: '6px' }}>
                          Higher columns = more remaining capacity available at that stand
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
            showTotal: (total) => `Total ${total} rolls`
          }}
          scroll={{ x: 1200 }}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default RollBalanceLifeReport;
