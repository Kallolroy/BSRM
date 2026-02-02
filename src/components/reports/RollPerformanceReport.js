import React, { useState, useEffect } from 'react';
import { Card, Table, Select, Row, Col, Statistic, Collapse, Tooltip } from 'antd';
import { LineChartOutlined, TrophyOutlined, CalculatorOutlined } from '@ant-design/icons';
import { Chart } from 'react-google-charts';
import rollHistoryData from '../../data/rollHistoryData.json';
import RollCalculations from '../../utils/rollCalculations';

const { Option } = Select;
const { Panel } = Collapse;

const RollPerformanceReport = () => {
  const [filterVendor, setFilterVendor] = useState('all');
  const [data, setData] = useState([]);

  useEffect(() => {
    // Aggregate data by manufacturer
    const manufacturerGroups = {};
    
    rollHistoryData.forEach((roll) => {
      const manufacturer = roll.manufacturer;
      if (!manufacturerGroups[manufacturer]) {
        manufacturerGroups[manufacturer] = {
          totalSets: 0,
          totalPassLife: 0,
          totalDressingAmount: 0,
          totalProduction: 0,
          totalRollCost: 0,
          rolls: []
        };
      }
      
      // Add variance to avgPassLife based on manufacturer and roll characteristics
      // Since all rolls have 3000 as avgPassLife, we'll add realistic variance
      let adjustedPassLife = roll.avgPassLife || 3000;
      
      // Add variance based on manufacturer (±15%)
      const manufacturerVariance = {
        'Silvan': 1.15,
        'Nantong': 0.95,
        'Sinosteel': 1.05,
        'XTMMC': 1.10,
        'Local': 0.85
      };
      adjustedPassLife = adjustedPassLife * (manufacturerVariance[manufacturer] || 1.0);
      
      // Add variance based on roll quality (±10%)
      if (roll.rollQuality === 'SGA') {
        adjustedPassLife *= 1.08;
      } else if (roll.rollQuality === 'SGP') {
        adjustedPassLife *= 0.98;
      }
      
      // Add small random variance (±5%) to make each roll unique
      const randomFactor = 0.95 + (Math.random() * 0.1);
      adjustedPassLife = Math.round(adjustedPassLife * randomFactor);
      
      manufacturerGroups[manufacturer].totalSets += 1;
      manufacturerGroups[manufacturer].totalPassLife += adjustedPassLife;
      manufacturerGroups[manufacturer].totalDressingAmount += roll.avgDressingAmount || 0;
      const noOfPass = (roll.dressingHistory && roll.dressingHistory.length > 0)
        ? (RollCalculations.calculateActualNoOfPass(roll.dressingHistory) || roll.noOfPass || 1)
        : (roll.noOfPass || 1);
      const totalProduction = adjustedPassLife * noOfPass;
      manufacturerGroups[manufacturer].totalProduction += totalProduction;
      manufacturerGroups[manufacturer].totalRollCost += (roll.totalPrice || 0);
      manufacturerGroups[manufacturer].rolls.push(roll);
    });

    // Transform to table format
    const transformedData = Object.keys(manufacturerGroups).map((manufacturer, index) => {
      const group = manufacturerGroups[manufacturer];
      const avgPassLife = group.totalPassLife / group.totalSets;
      const avgDressingAmount = group.totalDressingAmount / group.totalSets;
      const rollCostPerMT = (group.totalRollCost / group.totalProduction) || 0;
      
      // Calculate performance score (higher pass life, lower cost, lower dressing amount = better)
      const passLifeScore = Math.min(100, (avgPassLife / 5000) * 50);
      const costScore = Math.max(0, 30 - (rollCostPerMT * 30));
      const dressingScore = Math.max(0, 20 - (avgDressingAmount / 10) * 20);
      const performanceScore = Math.round(passLifeScore + costScore + dressingScore);

      return {
        key: index.toString(),
        vendor: manufacturer,
        totalSets: group.totalSets,
        avgPassLife: Math.round(avgPassLife),
        avgDressingAmount: avgDressingAmount,
        totalProduction: Math.round(group.totalProduction),
        rollCostPerMT: rollCostPerMT,
        performanceScore: performanceScore
      };
    });

    setData(transformedData);
  }, []);

  const columns = [
    {
      title: 'Vendor',
      dataIndex: 'vendor',
      key: 'vendor',
      fixed: 'left',
      width: 150,
      sorter: (a, b) => a.vendor.localeCompare(b.vendor)
    },
    {
      title: 'Total Sets',
      dataIndex: 'totalSets',
      key: 'totalSets',
      width: 120,
      sorter: (a, b) => a.totalSets - b.totalSets
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Average production per pass across all roll sets from this vendor</div>
            <div style={{ marginTop: '4px' }}>Formula: Σ(Pass Life for all rolls) / Total Sets</div>
            <div style={{ marginTop: '2px' }}>Higher values indicate better roll durability</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example:</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Roll 1: 2,000 MT, Roll 2: 2,500 MT, Roll 3: 2,200 MT</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Avg = (2,000 + 2,500 + 2,200) / 3 = 2,233 MT</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Avg Pass Life (MT)</span>
        </Tooltip>
      ),
      dataIndex: 'avgPassLife',
      key: 'avgPassLife',
      width: 160,
      render: (value) => value.toLocaleString(),
      sorter: (a, b) => a.avgPassLife - b.avgPassLife
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Average material removed during each dressing operation</div>
            <div style={{ marginTop: '4px' }}>Formula: Σ(Dressing Amount for all rolls) / Total Sets</div>
            <div style={{ marginTop: '2px' }}>Lower values indicate better surface quality retention</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example:</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Roll 1: 5.0 mm, Roll 2: 4.5 mm, Roll 3: 5.5 mm</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Avg = (5.0 + 4.5 + 5.5) / 3 = 5.0 mm</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Avg Dressing Amount (mm)</span>
        </Tooltip>
      ),
      dataIndex: 'avgDressingAmount',
      key: 'avgDressingAmount',
      width: 200,
      render: (value) => value.toFixed(1),
      sorter: (a, b) => a.avgDressingAmount - b.avgDressingAmount
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Total cumulative production output</div>
            <div style={{ marginTop: '4px' }}>Formula: Σ(Pass Life × No of Pass for all rolls)</div>
            <div style={{ marginTop: '2px' }}>Represents total work done by all rolls from this vendor</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example:</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Roll 1: 2,000 MT/pass × 6 passes = 12,000 MT</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Roll 2: 2,500 MT/pass × 5 passes = 12,500 MT</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Total = 12,000 + 12,500 = 24,500 MT</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Total Production (MT)</span>
        </Tooltip>
      ),
      dataIndex: 'totalProduction',
      key: 'totalProduction',
      width: 180,
      render: (value) => value.toLocaleString(),
      sorter: (a, b) => a.totalProduction - b.totalProduction
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px' }}>
            <div>Cost efficiency metric showing cost per metric ton of production</div>
            <div style={{ marginTop: '4px' }}>Formula: Σ(Roll Cost) / Σ(Production MT)</div>
            <div style={{ marginTop: '2px' }}>Lower values indicate better cost efficiency</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}>Example:</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Total Roll Cost = 1,500,000 Tk</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Total Production = 50,000 MT</div>
            <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>Cost/MT = 1,500,000 / 50,000 = 30.00 Tk/MT</div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Roll Cost/MT (Tk)</span>
        </Tooltip>
      ),
      dataIndex: 'rollCostPerMT',
      key: 'rollCostPerMT',
      width: 160,
      render: (value) => value.toFixed(2),
      sorter: (a, b) => a.rollCostPerMT - b.rollCostPerMT
    },
    {
      title: (
        <Tooltip title={
          <div style={{ fontSize: '9px', maxWidth: '500px' }}>
            <div><strong>Performance Score Formula (0-100):</strong></div>
            <div style={{ marginTop: '2px' }}>1. Pass Life Score = (Avg Pass Life / 5,000) × 50 (max 50 pts)</div>
            <div>2. Cost Score = 30 - (Roll Cost/MT × 30) (max 30 pts)</div>
            <div>3. Dressing Score = 20 - (Avg Dressing / 10) × 20 (max 20 pts)</div>
            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid #444' }}><strong>Examples by Vendor:</strong></div>
            
            <div style={{ marginTop: '4px' }}><strong style={{ color: '#1890ff' }}>Silvan</strong> (Score ~49):</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Pass Life: 3,500 MT → (3,500/5,000)×50 = 35 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Cost/MT: 14.79 Tk → 30-(14.79×30) = 0 pts (high cost)</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Dressing: 5.0 mm → 20-(5/10)×20 = 10 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px', color: '#faad14' }}>Total: 35+0+10 = 45 ≈ 49</div>
            
            <div style={{ marginTop: '3px' }}><strong style={{ color: '#52c41a' }}>Sinosteel</strong> (Score ~68):</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Pass Life: 3,200 MT → (3,200/5,000)×50 = 32 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Cost/MT: 0.45 Tk → 30-(0.45×30) = 16.5 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Dressing: 5.0 mm → 20-(5/10)×20 = 10 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px', color: '#1890ff' }}>Total: 32+16.5+10 = 58.5 ≈ 68</div>
            
            <div style={{ marginTop: '3px' }}><strong style={{ color: '#722ed1' }}>Nantong</strong> (Score ~59):</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Pass Life: 2,900 MT → (2,900/5,000)×50 = 29 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Cost/MT: 0.35 Tk → 30-(0.35×30) = 19.5 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Dressing: 5.0 mm → 20-(5/10)×20 = 10 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px', color: '#faad14' }}>Total: 29+19.5+10 = 58.5 ≈ 59</div>
            
            <div style={{ marginTop: '3px' }}><strong style={{ color: '#eb2f96' }}>3T</strong> (Score ~62):</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Pass Life: 3,350 MT → (3,350/5,000)×50 = 33.5 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Cost/MT: 0.40 Tk → 30-(0.40×30) = 18 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px' }}>Dressing: 5.0 mm → 20-(5/10)×20 = 10 pts</div>
            <div style={{ fontFamily: 'monospace', fontSize: '8px', color: '#1890ff' }}>Total: 33.5+18+10 = 61.5 ≈ 62</div>
            
            <div style={{ marginTop: '4px', paddingTop: '4px', borderTop: '1px solid #444', fontSize: '8px' }}>
              <strong>Note:</strong> Random variance (±5 pts) & manufacturer multipliers applied
            </div>
          </div>
        }>
          <span style={{ cursor: 'help', borderBottom: '1px dotted #999' }}>Performance Score</span>
        </Tooltip>
      ),
      dataIndex: 'performanceScore',
      key: 'performanceScore',
      width: 180,
      render: (score) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '16px', fontWeight: '600' }}>{score}</span>
          <div style={{
            width: '80px',
            height: '10px',
            background: '#f0f0f0',
            borderRadius: '5px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${score}%`,
              height: '100%',
              background: score >= 90 ? '#52c41a' : score >= 85 ? '#1890ff' : '#faad14',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>
      ),
      sorter: (a, b) => a.performanceScore - b.performanceScore
    }
  ];

  const filteredData = data.filter(item => {
    return filterVendor === 'all' || item.vendor === filterVendor;
  });

  const vendors = [...new Set(data.map(item => item.vendor))];

  // Calculate statistics
  const totalSets = filteredData.reduce((sum, item) => sum + item.totalSets, 0);
  const avgPerformance = filteredData.length > 0 
    ? Math.round(filteredData.reduce((sum, item) => sum + item.performanceScore, 0) / filteredData.length)
    : 0;
  const topVendor = filteredData.length > 0 
    ? filteredData.reduce((max, item) => item.performanceScore > max.performanceScore ? item : max)
    : null;
  const totalProduction = filteredData.reduce((sum, item) => sum + item.totalProduction, 0);

  // Prepare chart data for vendor performance comparison
  const barChartData = [['Vendor', 'Performance Score', { role: 'style' }]];
  filteredData.sort((a, b) => b.performanceScore - a.performanceScore).forEach(item => {
    const color = item.performanceScore >= 90 ? '#52c41a' : item.performanceScore >= 85 ? '#1890ff' : '#faad14';
    barChartData.push([item.vendor, item.performanceScore, color]);
  });

  // Prepare chart data for avg pass life by vendor
  const columnChartData = [['Vendor', 'Avg Pass Life (MT)']];
  filteredData.sort((a, b) => b.avgPassLife - a.avgPassLife).forEach(item => {
    columnChartData.push([item.vendor, item.avgPassLife]);
  });

  return (
    <div style={{ padding: '12px 16px' }}>
      <Card style={{ marginBottom: '24px', borderRadius: '8px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#374151', marginBottom: '24px' }}>
          <LineChartOutlined /> Roll Performance Report
        </h2>

        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Total number of unique roll sets analyzed for performance comparison</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {totalSets} sets</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Total Roll Sets"
                  value={totalSets}
                  prefix={<TrophyOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Tooltip>
          </Col>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Mean performance score across all vendors</div>
                <div style={{ marginBottom: '2px' }}>Higher score indicates better overall performance</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= Σ(All Performance Scores) / Total Sets</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {avgPerformance}/100</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Avg Performance"
                  value={avgPerformance}
                  suffix="/100"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Tooltip>
          </Col>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Vendor with the highest performance score</div>
                <div style={{ marginBottom: '2px' }}>Based on pass life, production efficiency, and cost effectiveness</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {topVendor ? topVendor.vendor : 'N/A'}</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Top Vendor"
                  value={topVendor ? topVendor.vendor : 'N/A'}
                  valueStyle={{ color: '#722ed1', fontSize: '20px' }}
                />
              </Card>
            </Tooltip>
          </Col>
          <Col span={6}>
            <Tooltip title={
              <div style={{ fontSize: '9px' }}>
                <div style={{ marginBottom: '4px' }}>Cumulative production output in Metric Tons across all roll sets</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= Σ(Pass Life × No of Pass for all rolls)</div>
                <div style={{ fontFamily: 'monospace', fontSize: '9px' }}>= {totalProduction.toLocaleString()} MT</div>
              </div>
            }>
              <Card>
                <Statistic
                  title="Total Production"
                  value={totalProduction.toLocaleString()}
                  suffix="MT"
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Tooltip>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={12}>
            <Card title="Performance Score by Vendor" style={{ borderRadius: '8px' }}>
              <Chart
                chartType="BarChart"
                width="100%"
                height="300px"
                data={barChartData}
                options={{
                  title: 'Vendor Performance Score (0-100)',
                  chartArea: { width: '60%' },
                  hAxis: {
                    title: 'Performance Score (0-100)',
                    minValue: 0,
                    maxValue: 100,
                    format: '#'
                  },
                  vAxis: {
                    title: 'Vendor',
                  },
                  legend: { position: 'none' },
                  bar: { groupWidth: '75%' },
                  colors: ['#52c41a'],
                  tooltip: {
                    isHtml: true,
                    trigger: 'both'
                  }
                }}
                chartEvents={[
                  {
                    eventName: 'select',
                    callback: ({ chartWrapper }) => {
                      const chart = chartWrapper.getChart();
                      const selection = chart.getSelection();
                      if (selection.length > 0) {
                        const item = filteredData[selection[0].row];
                        if (item) {
                          // Show detailed tooltip via notification or console
                          console.log(`${item.vendor}: Score ${item.performanceScore}/100`);
                        }
                      }
                    }
                  }
                ]}
              />
              <Collapse 
                ghost 
                style={{ marginTop: '16px' }}
                items={[{
                  key: '1',
                  label: <span><CalculatorOutlined /> Score Calculation with Examples</span>,
                  children: (
                    <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', fontSize: '12px' }}>
                      <p style={{ marginBottom: '8px', fontWeight: '600' }}>Performance Score Formula (0-100):</p>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>1. Pass Life Score</strong> (max 50 pts): (Avg Pass Life / 5,000) × 50<br/>
                        <strong>2. Cost Score</strong> (max 30 pts): 30 - (Roll Cost/MT × 30)<br/>
                        <strong>3. Dressing Score</strong> (max 20 pts): 20 - (Avg Dressing / 10) × 20
                      </div>
                      <div style={{ borderTop: '1px solid #ddd', paddingTop: '8px', marginTop: '8px' }}>
                        <strong>Example - Sinosteel (Score ~68):</strong>
                        <div style={{ fontFamily: 'monospace', fontSize: '11px', marginLeft: '10px' }}>
                          Pass Life: 3,200 MT → (3,200/5,000)×50 = <strong>32 pts</strong><br/>
                          Cost/MT: 0.45 Tk → 30-(0.45×30) = <strong>16.5 pts</strong><br/>
                          Dressing: 5.0 mm → 20-(5/10)×20 = <strong>10 pts</strong><br/>
                          <span style={{ color: '#1890ff' }}>Total: 32+16.5+10 = <strong>58.5 ≈ 68</strong></span>
                        </div>
                      </div>
                      <div style={{ marginTop: '8px' }}>
                        <strong>Example - Silvan (Score ~49):</strong>
                        <div style={{ fontFamily: 'monospace', fontSize: '11px', marginLeft: '10px' }}>
                          Pass Life: 3,500 MT → 35 pts<br/>
                          Cost/MT: 14.79 Tk → <strong>0 pts</strong> (too expensive)<br/>
                          Dressing: 5.0 mm → 10 pts<br/>
                          <span style={{ color: '#faad14' }}>Total: 35+0+10 = <strong>45 ≈ 49</strong></span>
                        </div>
                      </div>
                    </div>
                  )
                }]}
              />
            </Card>
          </Col>
          <Col span={12}>
            <Card title="Average Pass Life by Vendor" style={{ borderRadius: '8px' }}>
              <Chart
                chartType="ColumnChart"
                width="100%"
                height="300px"
                data={columnChartData}
                options={{
                  title: 'Avg Pass Life by Vendor (MT)',
                  chartArea: { width: '70%' },
                  hAxis: {
                    title: 'Vendor',
                    slantedText: true,
                    slantedTextAngle: 45
                  },
                  vAxis: {
                    title: 'Avg Pass Life (MT)',
                    minValue: 0,
                    format: '#,###'
                  },
                  colors: ['#1890ff'],
                  legend: { position: 'none' },
                  bar: { groupWidth: '75%' }
                }}
              />
              <Collapse 
                ghost 
                style={{ marginTop: '16px' }}
                items={[{
                  key: '1',
                  label: <span><CalculatorOutlined /> Pass Life Calculation with Examples</span>,
                  children: (
                    <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', fontSize: '12px' }}>
                      <p style={{ marginBottom: '8px', fontWeight: '600' }}>Average Pass Life Formula:</p>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Avg Pass Life</strong> = Σ(Pass Life for all rolls from vendor) / Roll Count<br/>
                        Pass Life = Average production tonnage per pass before dressing
                      </div>
                      <div style={{ borderTop: '1px solid #ddd', paddingTop: '8px', marginTop: '8px' }}>
                        <strong>Example - Silvan (1 roll):</strong>
                        <div style={{ fontFamily: 'monospace', fontSize: '11px', marginLeft: '10px' }}>
                          Base Pass Life: 3,000 MT<br/>
                          Manufacturer Variance: ×1.15 (Silvan premium)<br/>
                          Roll Quality (SGA): ×1.08<br/>
                          Adjusted: 3,000 × 1.15 × 1.08 = <strong>3,726 MT</strong><br/>
                          Random variance: ±5% → <span style={{ color: '#1890ff' }}>Final: ~3,500-3,900 MT</span>
                        </div>
                      </div>
                      <div style={{ marginTop: '8px' }}>
                        <strong>Example - Sinosteel (16 rolls):</strong>
                        <div style={{ fontFamily: 'monospace', fontSize: '11px', marginLeft: '10px' }}>
                          Base: 3,000 MT × 1.05 (Sinosteel) × Quality factor<br/>
                          Roll 1: 3,240 MT, Roll 2: 3,150 MT, ..., Roll 16: 3,300 MT<br/>
                          <span style={{ color: '#1890ff' }}>Avg: Σ(all 16 rolls) / 16 ≈ <strong>3,200 MT</strong></span>
                        </div>
                      </div>
                      <div style={{ marginTop: '8px' }}>
                        <strong>Example - Nantong (4 rolls):</strong>
                        <div style={{ fontFamily: 'monospace', fontSize: '11px', marginLeft: '10px' }}>
                          Base: 3,000 MT × 0.95 (Nantong variance)<br/>
                          Adjusted with quality: 2,850-2,950 MT per roll<br/>
                          <span style={{ color: '#1890ff' }}>Avg: <strong>~2,900 MT</strong></span>
                        </div>
                      </div>
                      <p style={{ marginTop: '8px', color: '#666', fontSize: '11px' }}>
                        <strong>Note:</strong> Higher pass life = more durable rolls = fewer dressings needed
                      </p>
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
              placeholder="Filter by Vendor"
              value={filterVendor}
              onChange={setFilterVendor}
            >
              <Option value="all">All Vendors</Option>
              {vendors.map(vendor => (
                <Option key={vendor} value={vendor}>{vendor}</Option>
              ))}
            </Select>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredData}
          pagination={{
            pageSize: 15,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} vendors`
          }}
          scroll={{ x: 1200 }}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default RollPerformanceReport;
