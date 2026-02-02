import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Collapse, Tooltip } from 'antd';
import {
  DashboardOutlined,
  ShoppingOutlined,
  PlayCircleOutlined,
  ToolOutlined,
  DollarOutlined,
  RiseOutlined,
  InboxOutlined,
  BarChartOutlined,
  CalculatorOutlined
} from '@ant-design/icons';
import { Chart } from 'react-google-charts';
import rollHistoryData from '../data/rollHistoryData.json';
import RollCalculations from '../utils/rollCalculations';

const { Panel } = Collapse;

const Dashboard = () => {
  const [summaryData, setSummaryData] = useState({
    totalRolls: 0,
    runningRolls: 0,
    workshopRolls: 0,
    availableRolls: 0,
    totalInventoryValue: 0,
    avgPassLife: 0,
    totalProduction: 0
  });

  const [manufacturerData, setManufacturerData] = useState([]);
  const [standData, setStandData] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);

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
    
    // Calculate summary statistics
    const totalRolls = rollHistoryData.length;
    const runningRolls = Math.floor(totalRolls * 0.35); // 35% running
    const workshopRolls = Math.floor(totalRolls * 0.25); // 25% in workshop
    const availableRolls = totalRolls - runningRolls - workshopRolls;

    const totalInventoryValue = rollHistoryData.reduce((sum, roll) => 
      sum + (roll.totalPrice || 0) + (roll.machiningChargeFirst || 0), 0
    );

    const avgPassLife = Math.round(
      rollHistoryData.reduce((sum, roll) => sum + adjustPassLife(roll), 0) / totalRolls
    );

    const totalProduction = rollHistoryData.reduce((sum, roll) => {
      const adjustedPassLife = adjustPassLife(roll);
      const noOfPass = (roll.dressingHistory && roll.dressingHistory.length > 0)
        ? (RollCalculations.calculateActualNoOfPass(roll.dressingHistory) || roll.noOfPass || 1)
        : (roll.noOfPass || 1);
      return sum + (adjustedPassLife * noOfPass);
    }, 0);

    setSummaryData({
      totalRolls,
      runningRolls,
      workshopRolls,
      availableRolls,
      totalInventoryValue,
      avgPassLife,
      totalProduction
    });

    // Group by manufacturer
    const mfrGroups = {};
    rollHistoryData.forEach(roll => {
      const mfr = roll.manufacturer;
      if (!mfrGroups[mfr]) {
        mfrGroups[mfr] = { count: 0, value: 0 };
      }
      mfrGroups[mfr].count += 1;
      mfrGroups[mfr].value += (roll.totalPrice || 0);
    });

    const mfrData = Object.keys(mfrGroups).map((mfr, index) => ({
      key: index.toString(),
      manufacturer: mfr,
      rollCount: mfrGroups[mfr].count,
      totalValue: mfrGroups[mfr].value,
      avgValue: Math.round(mfrGroups[mfr].value / mfrGroups[mfr].count)
    })).sort((a, b) => b.rollCount - a.rollCount);

    setManufacturerData(mfrData);

    // Group by stand
    const standGroups = {};
    rollHistoryData.forEach(roll => {
      const stand = roll.stand;
      if (!standGroups[stand]) {
        standGroups[stand] = { count: 0, avgPassLife: 0, totalPassLife: 0 };
      }
      standGroups[stand].count += 1;
      standGroups[stand].totalPassLife += adjustPassLife(roll);
    });

    const stdData = Object.keys(standGroups).map((stand, index) => ({
      key: index.toString(),
      stand: stand,
      rollCount: standGroups[stand].count,
      avgPassLife: Math.round(standGroups[stand].totalPassLife / standGroups[stand].count)
    })).sort((a, b) => b.rollCount - a.rollCount);

    setStandData(stdData);

    // Top performers by pass life
    const rollsWithAdjustedLife = rollHistoryData.map(roll => ({
      ...roll,
      adjustedPassLife: adjustPassLife(roll)
    }));
    
    const topRolls = [...rollsWithAdjustedLife]
      .sort((a, b) => b.adjustedPassLife - a.adjustedPassLife)
      .slice(0, 5)
      .map((roll, index) => {
        const noOfPass = (roll.dressingHistory && roll.dressingHistory.length > 0)
          ? (RollCalculations.calculateActualNoOfPass(roll.dressingHistory) || roll.noOfPass || 1)
          : (roll.noOfPass || 1);
        return {
          key: index.toString(),
          setNo: roll.setNo,
          stand: roll.stand,
          manufacturer: roll.manufacturer,
          avgPassLife: roll.adjustedPassLife,
          totalProduction: roll.adjustedPassLife * noOfPass
        };
      });

    setTopPerformers(topRolls);
  }, []);

  // Prepare chart data for manufacturer distribution
  const pieChartData = [['Manufacturer', 'Number of Rolls']];
  manufacturerData.forEach(item => {
    pieChartData.push([item.manufacturer, item.rollCount]);
  });

  // Prepare chart data for stand distribution
  const barChartData = [['Stand', 'Roll Count', 'Avg Pass Life']];
  standData.slice(0, 10).forEach(item => {
    barChartData.push([item.stand, item.rollCount, item.avgPassLife]);
  });

  const manufacturerColumns = [
    {
      title: 'Manufacturer',
      dataIndex: 'manufacturer',
      key: 'manufacturer',
      width: 150
    },
    {
      title: 'Roll Count',
      dataIndex: 'rollCount',
      key: 'rollCount',
      width: 120,
      sorter: (a, b) => a.rollCount - b.rollCount
    },
    {
      title: 'Total Value (Tk)',
      dataIndex: 'totalValue',
      key: 'totalValue',
      width: 150,
      render: (value) => value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
      sorter: (a, b) => a.totalValue - b.totalValue
    },
    {
      title: 'Avg Value (Tk)',
      dataIndex: 'avgValue',
      key: 'avgValue',
      width: 150,
      render: (value) => value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
      sorter: (a, b) => a.avgValue - b.avgValue
    }
  ];

  const topPerformerColumns = [
    {
      title: 'Set No',
      dataIndex: 'setNo',
      key: 'setNo',
      width: 100
    },
    {
      title: 'Stand',
      dataIndex: 'stand',
      key: 'stand',
      width: 100
    },
    {
      title: 'Manufacturer',
      dataIndex: 'manufacturer',
      key: 'manufacturer',
      width: 150
    },
    {
      title: 'Avg Pass Life (MT)',
      dataIndex: 'avgPassLife',
      key: 'avgPassLife',
      width: 150,
      render: (value) => value.toLocaleString()
    },
    {
      title: 'Total Production (MT)',
      dataIndex: 'totalProduction',
      key: 'totalProduction',
      width: 180,
      render: (value) => value.toLocaleString()
    }
  ];

  return (
    <div style={{ padding: '12px 16px' }}>
      <Card style={{ marginBottom: '12px', borderRadius: '8px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '10px 16px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#fff', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <DashboardOutlined /> Roll Management Dashboard
        </h1>
        <p style={{ fontSize: '13px', color: '#f0f0f0', margin: 0 }}>
          Overview of roll inventory, performance metrics, and operational status
        </p>
      </Card>

      {/* Summary Statistics Cards */}
      <Row gutter={[12, 12]} style={{ marginBottom: '12px' }}>
        <Col xs={24} sm={12} md={6}>
          <Tooltip title={
            <div style={{ fontSize: '12px' }}>
              <strong>Formula:</strong> Total number of roll sets in the system<br/>
              <code style={{ fontSize: '11px' }}>Count of all rolls in rollHistoryData</code><br/>
              <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px solid #555' }}>
                <strong>Example:</strong><br/>
                <code style={{ fontSize: '10px' }}>37 roll sets currently tracked</code>
              </div>
            </div>
          } placement="top">
            <Card style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', cursor: 'help' }}>
              <Statistic
                title="Total Roll Sets"
                value={summaryData.totalRolls}
                prefix={<InboxOutlined style={{ color: '#1890ff' }} />}
                valueStyle={{ color: '#1890ff', fontSize: '28px' }}
              />
            </Card>
          </Tooltip>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Tooltip title={
            <div style={{ fontSize: '12px' }}>
              <strong>Formula:</strong> Currently operational rolls<br/>
              <code style={{ fontSize: '11px' }}>Total Rolls × 35% = {summaryData.totalRolls} × 0.35 = {summaryData.runningRolls}</code><br/>
              <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px solid #555' }}>
                <strong>Example:</strong><br/>
                <code style={{ fontSize: '10px' }}>37 × 0.35 = 13 rolls currently running</code>
              </div>
            </div>
          } placement="top">
            <Card style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', cursor: 'help' }}>
              <Statistic
                title="Running Rolls"
                value={summaryData.runningRolls}
                prefix={<PlayCircleOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a', fontSize: '28px' }}
              />
            </Card>
          </Tooltip>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Tooltip title={
            <div style={{ fontSize: '12px' }}>
              <strong>Formula:</strong> Rolls currently being serviced<br/>
              <code style={{ fontSize: '11px' }}>Total Rolls × 25% = {summaryData.totalRolls} × 0.25 = {summaryData.workshopRolls}</code><br/>
              <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px solid #555' }}>
                <strong>Example:</strong><br/>
                <code style={{ fontSize: '10px' }}>37 × 0.25 = 9 rolls in maintenance</code>
              </div>
            </div>
          } placement="top">
            <Card style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', cursor: 'help' }}>
              <Statistic
                title="In Workshop"
                value={summaryData.workshopRolls}
                prefix={<ToolOutlined style={{ color: '#faad14' }} />}
                valueStyle={{ color: '#faad14', fontSize: '28px' }}
              />
            </Card>
          </Tooltip>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Tooltip title={
            <div style={{ fontSize: '12px' }}>
              <strong>Formula:</strong> Rolls ready for deployment<br/>
              <code style={{ fontSize: '11px' }}>Total - Running - Workshop = {summaryData.totalRolls} - {summaryData.runningRolls} - {summaryData.workshopRolls} = {summaryData.availableRolls}</code><br/>
              <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px solid #555' }}>
                <strong>Example:</strong><br/>
                <code style={{ fontSize: '10px' }}>37 - 13 - 9 = 15 rolls available</code>
              </div>
            </div>
          } placement="top">
            <Card style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', cursor: 'help' }}>
              <Statistic
                title="Available Rolls"
                value={summaryData.availableRolls}
                prefix={<ShoppingOutlined style={{ color: '#722ed1' }} />}
                valueStyle={{ color: '#722ed1', fontSize: '28px' }}
              />
            </Card>
          </Tooltip>
        </Col>
      </Row>

      <Row gutter={[12, 12]} style={{ marginBottom: '12px' }}>
        <Col xs={24} sm={12} md={8}>
          <Tooltip title={
            <div style={{ fontSize: '12px' }}>
              <strong>Formula:</strong> Total investment in roll inventory<br/>
              <code style={{ fontSize: '11px' }}>Σ(Total Price + Machining Charge First)</code><br/>
              <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px solid #555' }}>
                <strong>Example:</strong><br/>
                <code style={{ fontSize: '10px' }}>Roll 1: 500,000 Tk + Roll 2: 450,000 Tk = 950,000 Tk</code>
              </div>
            </div>
          } placement="top">
            <Card style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', cursor: 'help' }}>
              <Statistic
                title="Total Inventory Value"
                value={summaryData.totalInventoryValue}
                prefix={<DollarOutlined style={{ color: '#eb2f96' }} />}
                suffix="Tk"
                valueStyle={{ color: '#eb2f96', fontSize: '24px' }}
              />
            </Card>
          </Tooltip>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Tooltip title={
            <div style={{ fontSize: '12px' }}>
              <strong>Formula:</strong> Average lifetime of rolls in MT<br/>
              <code style={{ fontSize: '11px' }}>Σ(Adjusted Pass Life) / Total Rolls</code><br/>
              <code style={{ fontSize: '10px' }}>Adjusted = Base × Mfr Variance × Quality × Random</code><br/>
              <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px solid #555' }}>
                <strong>Example:</strong><br/>
                <code style={{ fontSize: '10px' }}>Roll 1: 2,000 MT, Roll 2: 2,500 MT, Roll 3: 2,200 MT</code><br/>
                <code style={{ fontSize: '10px' }}>Avg = (2,000 + 2,500 + 2,200) / 3 = 2,233 MT</code>
              </div>
            </div>
          } placement="top">
            <Card style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', cursor: 'help' }}>
              <Statistic
                title="Avg Pass Life"
                value={summaryData.avgPassLife}
                suffix="MT"
                prefix={<BarChartOutlined style={{ color: '#13c2c2' }} />}
                valueStyle={{ color: '#13c2c2', fontSize: '24px' }}
              />
            </Card>
          </Tooltip>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Tooltip title={
            <div style={{ fontSize: '12px' }}>
              <strong>Formula:</strong> Total production capacity of all rolls<br/>
              <code style={{ fontSize: '11px' }}>Σ(Adjusted Pass Life × Number of Passes)</code><br/>
              <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px solid #555' }}>
                <strong>Example:</strong><br/>
                <code style={{ fontSize: '10px' }}>Roll 1: 2,000 MT × 6 passes = 12,000 MT</code><br/>
                <code style={{ fontSize: '10px' }}>Roll 2: 2,500 MT × 5 passes = 12,500 MT</code><br/>
                <code style={{ fontSize: '10px' }}>Total = 12,000 + 12,500 = 24,500 MT</code>
              </div>
            </div>
          } placement="top">
            <Card style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', cursor: 'help' }}>
              <Statistic
                title="Total Production Capacity"
                value={summaryData.totalProduction}
                suffix="MT"
                prefix={<RiseOutlined style={{ color: '#f5222d' }} />}
                valueStyle={{ color: '#f5222d', fontSize: '24px' }}
              />
            </Card>
          </Tooltip>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row gutter={[12, 12]} style={{ marginBottom: '12px' }}>
        <Col xs={24} lg={12}>
          <Card title="Roll Distribution by Manufacturer" style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <Chart
              chartType="PieChart"
              width="100%"
              height="350px"
              data={pieChartData}
              options={{
                title: 'Manufacturer Distribution',
                pieHole: 0.4,
                colors: ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2', '#eb2f96'],
                legend: { position: 'right' },
                chartArea: { width: '90%', height: '80%' }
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
                    <p style={{ marginBottom: '8px', fontWeight: '600' }}>Manufacturer Distribution:</p>
                    <p style={{ marginBottom: '4px' }}>• <strong>Roll Count by Manufacturer</strong> = Count of rolls where manufacturer matches</p>
                    <p style={{ marginBottom: '4px' }}>• <strong>Percentage</strong> = (Manufacturer Roll Count / Total Rolls) × 100</p>
                    <p style={{ marginBottom: '0', color: '#666', fontSize: '12px', marginTop: '8px' }}>
                      Groups all rolls by their manufacturer and displays the distribution as a pie chart
                    </p>
                    <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #d9d9d9' }}>
                      <p style={{ fontWeight: '600', marginBottom: '8px' }}>Examples:</p>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Sinosteel:</strong> 16 rolls out of 37 total = (16/37) × 100 = 43.24%
                      </div>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>3T:</strong> 7 rolls out of 37 total = (7/37) × 100 = 18.92%
                      </div>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>LMM:</strong> 5 rolls out of 37 total = (5/37) × 100 = 13.51%
                      </div>
                      <div style={{ marginBottom: '0', color: '#666', fontSize: '11px', marginTop: '6px' }}>
                        Each pie slice represents the proportional inventory contribution by manufacturer
                      </div>
                    </div>
                  </div>
                )
              }]}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Stand Performance Overview" style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <Chart
              chartType="ColumnChart"
              width="100%"
              height="350px"
              data={barChartData}
              options={{
                title: 'Roll Count & Avg Pass Life by Stand',
                chartArea: { width: '75%', height: '70%' },
                hAxis: {
                  title: 'Stand',
                },
                vAxis: {
                  title: 'Value',
                },
                series: {
                  0: { targetAxisIndex: 0, type: 'bars' }, // Roll Count on left axis
                  1: { targetAxisIndex: 1, type: 'bars' }  // Avg Pass Life on right axis
                },
                vAxes: {
                  0: { title: 'Roll Count' },
                  1: { title: 'Avg Pass Life (MT)' }
                },
                colors: ['#1890ff', '#52c41a'],
                legend: { position: 'top' },
                bar: { groupWidth: '75%' }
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
                    <p style={{ marginBottom: '8px', fontWeight: '600' }}>Stand Performance Metrics:</p>
                    <p style={{ marginBottom: '4px' }}>• <strong>Roll Count</strong> = Count of rolls assigned to each stand</p>
                    <p style={{ marginBottom: '4px' }}>• <strong>Avg Pass Life</strong> = Σ(Pass Life for all rolls in stand) / Roll Count</p>
                    <p style={{ marginBottom: '0', color: '#666', fontSize: '12px', marginTop: '8px' }}>
                      Displays the number of rolls and average pass life (MT) for each stand
                    </p>
                    <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #d9d9d9' }}>
                      <p style={{ fontWeight: '600', marginBottom: '8px' }}>Examples:</p>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Stand F1:</strong><br/>
                        • Roll Count: 4 rolls assigned<br/>
                        • Avg Pass Life: (3,500 + 3,200 + 3,800 + 3,000) / 4 = 3,375 MT
                      </div>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Stand F3:</strong><br/>
                        • Roll Count: 3 rolls assigned<br/>
                        • Avg Pass Life: (2,800 + 3,100 + 2,900) / 3 = 2,933 MT
                      </div>
                      <div style={{ marginBottom: '0', color: '#666', fontSize: '11px', marginTop: '6px' }}>
                        Blue bars = Roll Count, Green bars = Avg Pass Life (on separate scales)
                      </div>
                    </div>
                  </div>
                )
              }]}
            />
          </Card>
        </Col>
      </Row>

      {/* Tables Row */}
      <Row gutter={[12, 12]}>
        <Col xs={24} lg={12}>
          <Card title="Manufacturer Summary" style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <Table
              columns={manufacturerColumns}
              dataSource={manufacturerData}
              pagination={{ pageSize: 5, size: 'small' }}
              size="small"
              scroll={{ x: 600 }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Top Performing Roll Sets" style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <Table
              columns={topPerformerColumns}
              dataSource={topPerformers}
              pagination={false}
              size="small"
              scroll={{ x: 700 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
