import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import PlaceholderPage from './components/PlaceholderPage';
import HRPage from './components/HRPage';
import ChannelsPage from './components/ChannelsPage';
import NetworkPage from './components/NetworkPage';
import KPIPage from './components/KPIPage';
import { mockData } from './data/mockData';
import { User, UserRole, Channel, Network } from './types';
import { HomeIcon, UsersIcon, YoutubeIcon, NetworkIcon, ChartBarIcon, CogIcon } from './components/Icons';

const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [appData, setAppData] = useState(mockData);

  // Set current user based on a role. We'll pick the first user with that role.
  const [currentUser, setCurrentUser] = useState<User>(appData.users.find(u => u.role === UserRole.CEO)!);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };
  
  const pageAccess: Record<UserRole, string[]> = {
    [UserRole.CEO]: ['dashboard', 'hr', 'channels', 'network', 'kpi', 'settings'],
    [UserRole.Leader]: ['dashboard', 'channels', 'hr', 'kpi'],
    [UserRole.Staff]: ['dashboard', 'channels', 'kpi'],
    [UserRole.Finance]: ['dashboard', 'channels'],
    [UserRole.HR]: [], // Not requested, but good to have
    [UserRole.Auditor]: [], // Not requested
  };

  const allMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <HomeIcon /> },
    { id: 'hr', label: 'Nhân sự', icon: <UsersIcon /> },
    { id: 'channels', label: 'Kênh', icon: <YoutubeIcon /> },
    { id: 'network', label: 'Network', icon: <NetworkIcon /> },
    { id: 'kpi', label: 'Công việc - KPI', icon: <ChartBarIcon /> },
    { id: 'settings', label: 'Cài đặt', icon: <CogIcon /> },
  ];

  const visibleMenuItems = allMenuItems.filter(item => 
      pageAccess[currentUser.role]?.includes(item.id)
  );

  const handleRoleChange = (newRole: UserRole) => {
      // Find a representative user for the selected role
      const newUser = appData.users.find(u => u.role === newRole);
      if (newUser) {
          setCurrentUser(newUser);
          // Check if the current page is accessible for the new role, if not, default to dashboard
          if (!pageAccess[newRole]?.includes(activePage)) {
              setActivePage('dashboard');
          }
      }
  };


  // --- Data Management Handlers ---

  // User Handlers
  const handleAddUser = (user: Omit<User, 'id'>) => {
    const newUser: User = { ...user, id: `user-${Date.now()}` };
    setAppData(prev => ({ ...prev, users: [...prev.users, newUser] }));
  };

  const handleUpdateUser = (updatedUser: User) => {
    setAppData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u),
    }));
  };

  const handleDeleteUser = (userId: string) => {
    if (!userId) return;
    if (window.confirm('Bạn có chắc chắn muốn xóa nhân sự này? Hành động này không thể hoàn tác.')) {
      setAppData(prev => ({
        ...prev,
        users: prev.users.filter(u => u.id !== userId),
        // Optional: Unassign channels from the deleted user
        channels: prev.channels.map(c => c.assignee_id === userId ? { ...c, assignee_id: '' } : c),
      }));
    }
  };

  // Channel Handlers
  const handleAddChannel = (channel: Omit<Channel, 'id'>) => {
    const newChannel: Channel = { ...channel, id: `channel-${Date.now()}` };
    setAppData(prev => ({ ...prev, channels: [...prev.channels, newChannel] }));
  };

  const handleUpdateChannel = (updatedChannel: Channel) => {
    setAppData(prev => ({
      ...prev,
      channels: prev.channels.map(c => c.id === updatedChannel.id ? updatedChannel : c),
    }));
  };

  const handleDeleteChannel = (channelId: string) => {
     if (!channelId) return;
     if (window.confirm('Bạn có chắc chắn muốn xóa kênh này? Mọi dữ liệu doanh thu liên quan cũng sẽ bị mất.')) {
        setAppData(prev => ({
            ...prev,
            channels: prev.channels.filter(c => c.id !== channelId),
            revenue: prev.revenue.filter(r => r.channel_id !== channelId),
        }));
     }
  };

  // Network Handlers
  const handleAddNetwork = (network: Omit<Network, 'id'>) => {
    const newNetwork: Network = { ...network, id: `pub-${Math.floor(100000000 + Math.random() * 900000000)}` };
    setAppData(prev => ({ ...prev, networks: [...prev.networks, newNetwork] }));
  };

  const handleUpdateNetwork = (updatedNetwork: Network) => {
    setAppData(prev => ({
      ...prev,
      networks: prev.networks.map(n => n.id === updatedNetwork.id ? updatedNetwork : n),
    }));
  };

  const handleDeleteNetwork = (networkId: string) => {
    if (!networkId) return;
    if (window.confirm('Bạn có chắc chắn muốn xóa network này?')) {
        setAppData(prev => ({
            ...prev,
            networks: prev.networks.filter(n => n.id !== networkId),
            // Optional: Unlink channels from this network
            channels: prev.channels.map(c => c.adsense_id === networkId ? { ...c, adsense_id: null } : c),
        }));
    }
  };


  const pageTitles: { [key: string]: string } = {
    dashboard: 'Tổng quan Dashboard',
    hr: 'Quản lý Nhân sự',
    channels: 'Quản lý Kênh',
    network: 'Quản lý Network',
    kpi: 'Công việc - KPI',
    settings: 'Cài đặt',
  };

  const renderContent = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard data={appData} currentUser={currentUser} />;
      case 'hr':
        return <HRPage 
            data={appData}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
        />;
      case 'channels':
        return <ChannelsPage 
            data={appData}
            currentUser={currentUser}
            onAddChannel={handleAddChannel}
            onUpdateChannel={handleUpdateChannel}
            onDeleteChannel={handleDeleteChannel}
        />;
      case 'network':
        return <NetworkPage 
            data={appData}
            currentUser={currentUser}
            onAddNetwork={handleAddNetwork}
            onUpdateNetwork={handleUpdateNetwork}
            onDeleteNetwork={handleDeleteNetwork}
        />;
       case 'kpi':
        return <KPIPage 
            data={appData}
            onUpdateChannel={handleUpdateChannel}
            onDeleteChannel={handleDeleteChannel}
        />;
       case 'settings':
        return <PlaceholderPage title="Cài đặt" />;
      default:
        return <Dashboard data={appData} currentUser={currentUser} />;
    }
  };

  return (
    <div className="flex h-screen bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage}
        currentUser={currentUser}
        onRoleChange={handleRoleChange}
        menuItems={visibleMenuItems}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          pageTitle={pageTitles[activePage] || 'Dashboard'}
          currentUser={currentUser}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;