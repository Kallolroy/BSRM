import React, { useState } from 'react';
import { Tabs } from 'antd';
import { UnorderedListOutlined, TableOutlined } from '@ant-design/icons';
import RollList from './RollList';
import StandList from './StandList';

const RollAndStandList = () => {
  const [activeTab, setActiveTab] = useState('roll-list');

  const items = [
    {
      key: 'roll-list',
      label: (
        <span>
          <UnorderedListOutlined />
          Roll List
        </span>
      ),
      children: <RollList />,
    },
    {
      key: 'stand-list',
      label: (
        <span>
          <TableOutlined />
          Stand List
        </span>
      ),
      children: <StandList />,
    },
  ];

  return (
    <div style={{ background: '#fff', padding: '16px', borderRadius: '0' }}>
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={items}
        size="large"
        style={{ marginTop: '-16px' }}
      />
    </div>
  );
};

export default RollAndStandList;
