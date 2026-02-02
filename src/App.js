import React, { useState, useEffect } from 'react';
import { Layout, Card, Menu, Dropdown, Avatar, Button, notification } from 'antd';
import { 
  MenuFoldOutlined, 
  MenuUnfoldOutlined, 
  UserOutlined, 
  LogoutOutlined, 
  DashboardOutlined,
  FileTextOutlined,
  UnorderedListOutlined,
  DatabaseOutlined,
  FileSearchOutlined,
  BarChartOutlined,
  InboxOutlined,
  LineChartOutlined,
  DownOutlined
} from '@ant-design/icons';

// Import Login component
import Login from './components/auth/Login';
import Dashboard from './components/Dashboard';
import RollAndStandList from './components/RollAndStandList';
import PassCard from './components/PassCard';
import RollBalanceLifeReport from './components/reports/RollBalanceLifeReport';
import RollInventoryReport from './components/reports/RollInventoryReport';
import RollPerformanceReport from './components/reports/RollPerformanceReport';

import './App.css';

const { Header, Content, Sider } = Layout;
const { SubMenu } = Menu;

function App() {
  // Local UI state
  const [collapsed, setCollapsed] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [menuKey, setMenuKey] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('userData') || sessionStorage.getItem('userData');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('userData');
    sessionStorage.removeItem('userData');
    setUser(null);
    setIsAuthenticated(false);
    notification.success({
      message: 'Success',
      description: 'Logged out successfully',
      placement: 'topRight'
    });
  };

  // User dropdown menu
  const userMenu = (
    <Menu>
      <Menu.Item key="profile" icon={<UserOutlined />}>
        Profile
      </Menu.Item>
      <Menu.Item key="reset-password">
        Reset Password
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Logout
      </Menu.Item>
    </Menu>
  );

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  // Get current view title
  const getViewTitle = () => {
    switch (currentView) {
      case 'dashboard':
        return 'Dashboard';
      case 'pass-card':
        return 'Pass Card Management';
      case 'roll-stand-list':
        return 'Roll and Stand Management';
      case 'report-balance-life':
        return 'Roll Balance Life/Status Report';
      case 'report-inventory':
        return 'Roll Inventory Report';
      case 'report-performance':
        return 'Roll Performance Report';
      case 'reports':
        return 'Reports';
      default:
        return 'Dashboard';
    }
  };

  return (
    <Layout className="app-layout" style={{ minHeight: '100vh' }}>
      <Header className="app-header" style={{ display: 'flex', padding: 0 }}>
        <div 
          style={{ 
            width: collapsed ? '80px' : '240px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#ffffff',
            borderRight: '1px solid #e5e7eb',
            transition: 'width 0.2s',
            overflow: 'hidden'
          }}
        >
          <span style={{
            color: '#374151',
            fontSize: collapsed ? '12px' : '18px',
            fontWeight: '700',
            letterSpacing: '1px',
            transition: 'font-size 0.2s',
            whiteSpace: 'nowrap'
          }}>
            {collapsed ? 'RMS' : 'Roll Management System'}
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' }}>
          <div 
            style={{ 
              padding: '16px 0',
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}
          >
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: '18px',
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <DashboardOutlined style={{ fontSize: '18px', color: '#1890ff' }} />
              <span style={{ fontSize: '16px', fontWeight: '500', color: '#374151' }}>
                {getViewTitle()}
              </span>
            </div>
          </div>
          <Dropdown overlay={userMenu} trigger={['click']}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '8px 16px', borderRadius: '8px', transition: 'background 0.3s' }}>
              <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
              <span style={{ fontWeight: '500', color: '#374151' }}>{user?.username || 'User'}</span>
              <DownOutlined style={{ fontSize: '12px', color: '#8c8c8c' }} />
            </div>
          </Dropdown>
        </div>
      </Header>

      <Layout style={{ minHeight: 'calc(100vh - 64px)' }}>
        <Sider 
          width={collapsed ? 80 : 240} 
          collapsed={collapsed}
          style={{ 
            background: '#ffffff',
            borderRight: '1px solid #e5e7eb',
            overflow: 'auto',
            height: 'calc(100vh - 64px)',
            position: 'fixed',
            left: 0,
            top: 64,
            transition: 'width 0.2s',
            paddingTop: '4px'
          }}
        >
          <Menu
            mode="inline"
            selectedKeys={[menuKey]}
            style={{ borderRight: 0, background: 'transparent', height: '100%' }}
          >
            <Menu.Item
              key="dashboard"
              icon={<DashboardOutlined style={{ fontSize: collapsed ? '20px' : '18px' }} />}
              onClick={() => {
                setCurrentView('dashboard');
                setMenuKey('dashboard');
              }}
            >
              {!collapsed && 'Dashboard'}
            </Menu.Item>

            <Menu.Item
              key="pass-card"
              icon={<FileTextOutlined style={{ fontSize: collapsed ? '20px' : '18px' }} />}
              onClick={() => {
                setCurrentView('pass-card');
                setMenuKey('pass-card');
              }}
            >
              {!collapsed && 'Pass Card Management'}
            </Menu.Item>

            <Menu.Item
              key="roll-stand-list"
              icon={<DatabaseOutlined style={{ fontSize: collapsed ? '20px' : '18px' }} />}
              onClick={() => {
                setCurrentView('roll-stand-list');
                setMenuKey('roll-stand-list');
              }}
            >
              {!collapsed && 'Roll and Stand Management'}
            </Menu.Item>

            {!collapsed && (
              <SubMenu
                key="reports"
                icon={<FileSearchOutlined style={{ fontSize: '18px' }} />}
                title="Reports"
              >
                <Menu.Item
                  key="report-balance-life"
                  icon={<BarChartOutlined />}
                  onClick={() => {
                    setCurrentView('report-balance-life');
                    setMenuKey('report-balance-life');
                  }}
                >
                  Roll Balance Life/Status
                </Menu.Item>
                <Menu.Item
                  key="report-inventory"
                  icon={<InboxOutlined />}
                  onClick={() => {
                    setCurrentView('report-inventory');
                    setMenuKey('report-inventory');
                  }}
                >
                  Roll Inventory
                </Menu.Item>
                <Menu.Item
                  key="report-performance"
                  icon={<LineChartOutlined />}
                  onClick={() => {
                    setCurrentView('report-performance');
                    setMenuKey('report-performance');
                  }}
                >
                  Roll Performance (Vendor)
                </Menu.Item>
              </SubMenu>
            )}
          </Menu>
        </Sider>

        <Content 
          style={{
            marginLeft: collapsed ? 80 : 240,
            padding: '4px',
            background: '#f0f2f5',
            minHeight: 'calc(100vh - 64px)',
            transition: 'margin-left 0.2s'
          }}
        >
          {currentView === 'dashboard' && (
            <Dashboard />
          )}
          {currentView === 'pass-card' && (
            <PassCard />
          )}
          {currentView === 'roll-stand-list' && (
            <RollAndStandList />
          )}
          {currentView === 'report-balance-life' && (
            <RollBalanceLifeReport />
          )}
          {currentView === 'report-inventory' && (
            <RollInventoryReport />
          )}
          {currentView === 'report-performance' && (
            <RollPerformanceReport />
          )}
          {currentView === 'reports' && (
            <Card style={{ borderRadius: '0', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', minHeight: '500px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#374151', marginBottom: '16px' }}>
                Reports
              </h2>
              <p style={{ fontSize: '16px', color: '#6b7280' }}>
                Please select a report from the menu.
              </p>
            </Card>
          )}
        </Content>
      </Layout>
    </Layout>
  );
}

export default App;
