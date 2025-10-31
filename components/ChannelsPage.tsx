import React, { useMemo, useState, FormEvent } from 'react';
import { mockData } from '../data/mockData';
import { ChannelStatus, UserRole, User, Team, NetworkType, Channel, Topic } from '../types';
import { PencilIcon, TrashIcon, UsersIcon, VideoCameraIcon, CurrencyDollarIcon, ArrowUpIcon, ArrowDownIcon, DownloadIcon } from './Icons';
import KPICard from './KPICard';
import Modal from './Modal';

// Helper to format currency
const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(value);


const getStatusColor = (status: ChannelStatus) => {
  switch (status) {
    case ChannelStatus.BKT: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    case ChannelStatus.InProgress: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    case ChannelStatus.PendingBKT: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    case ChannelStatus.Issue: return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    case ChannelStatus.Paused: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    default: return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300';
  }
};

interface ChannelsPageProps {
    data: typeof mockData;
    currentUser: User;
    onAddChannel: (channel: Omit<Channel, 'id'>) => void;
    onUpdateChannel: (channel: Channel) => void;
    onDeleteChannel: (channelId: string) => void;
}

const ChannelsPage: React.FC<ChannelsPageProps> = ({ data, currentUser, onAddChannel, onUpdateChannel, onDeleteChannel }) => {
    const { users, teams, channels, revenue, topics, networks } = data;
    
    // State for filters and sorting
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [teamFilter, setTeamFilter] = useState<string>('all');
    const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
    const [topicFilter, setTopicFilter] = useState<string>('all');
    const [networkFilter, setNetworkFilter] = useState<string>('all');
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'ascending' | 'descending' }>({ key: 'totalRevenue', direction: 'descending' });
    const [timeFilter, setTimeFilter] = useState<number>(90); // For finance role
    const [isExportOpen, setIsExportOpen] = useState(false); // For finance role

    // State for modals
    const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const filteredRevenue = useMemo(() => {
        if (timeFilter === -1) return revenue; // All time
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - timeFilter);
        return revenue.filter(r => {
            const recordDate = new Date(r.date);
            return recordDate >= startDate && recordDate <= endDate;
        });
    }, [revenue, timeFilter]);

    const detailedChannels = useMemo(() => {
        const ADSENSE_NET_RATE = 0.55;
        const DEFAULT_PARTNER_NET_RATE = 0.45;
        const TAX_FEE_RATE = 0.07;

        return channels.map(channel => {
            const assignee = users.find(u => u.id === channel.assignee_id);
            const team = teams.find(t => t.id === assignee?.team_id);
            const topic = topics.find(t => t.id === channel.topic_id);
            const networkDetails = networks.find(n => n.id === channel.adsense_id);

            const totalRevenue = filteredRevenue
                .filter(r => r.channel_id === channel.id)
                .reduce((sum, record) => sum + record.revenue_usd, 0);
            
            let netRate = 0;
            const effectiveNetworkType = networkDetails ? networkDetails.type : channel.network;

            if (effectiveNetworkType === NetworkType.Adsense) {
                netRate = ADSENSE_NET_RATE;
            } else { // CMS or MCN
                if (networkDetails && typeof networkDetails.revenue_share_percentage === 'number') {
                    netRate = networkDetails.revenue_share_percentage / 100;
                } else {
                    netRate = DEFAULT_PARTNER_NET_RATE;
                }
            }

            const revenueAfterNet = totalRevenue * netRate;
            const actualRevenueReceived = revenueAfterNet * (1 - TAX_FEE_RATE);

            return {
                ...channel,
                assigneeName: assignee?.name || 'N/A',
                assigneeAvatar: assignee?.avatar,
                teamName: team?.name || 'N/A',
                teamId: team?.id,
                topicName: topic?.name || 'N/A',
                networkName: networkDetails?.name || channel.network,
                totalRevenue,
                revenueAfterNet,
                actualRevenueReceived,
            };
        });
    }, [channels, users, teams, topics, filteredRevenue, networks]);
    
    const filteredChannels = useMemo(() => {
       return detailedChannels.filter(c => {
           const statusMatch = statusFilter === 'all' || c.status === statusFilter;
           const teamMatch = teamFilter === 'all' || c.teamId === teamFilter;
           const assigneeMatch = assigneeFilter === 'all' || c.assignee_id === assigneeFilter;
           const topicMatch = topicFilter === 'all' || c.topic_id === topicFilter;
           const networkMatch = networkFilter === 'all' || c.network === networkFilter;
           return statusMatch && teamMatch && assigneeMatch && topicMatch && networkMatch;
       })
    }, [detailedChannels, statusFilter, teamFilter, assigneeFilter, topicFilter, networkFilter]);
    
     const sortedChannels = useMemo(() => {
        let sortableItems = [...filteredChannels];
        if (sortConfig.key) {
            sortableItems.sort((a, b) => {
                const key = sortConfig.key as keyof typeof a;
                if (a[key] < b[key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[key] > b[key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [filteredChannels, sortConfig]);

    const requestSort = (key: string) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const kpiStats = useMemo(() => {
        const totalSubs = filteredChannels.reduce((sum, c) => sum + c.subscribers, 0);
        const totalRevenue = filteredChannels.reduce((sum, c) => sum + c.totalRevenue, 0);
        
        return {
            channelCount: filteredChannels.length,
            totalSubscribers: totalSubs,
            totalRevenue: totalRevenue,
        }
    }, [filteredChannels]);
    
    const closeModal = () => {
        setEditingChannel(null);
        setIsAddModalOpen(false);
    }

    const handleExport = (format: 'csv' | 'excel' | 'pdf') => {
        setIsExportOpen(false);

        if (format === 'pdf') {
            window.print();
            return;
        }

        let headers: string[];
        let rows: string[];

        if (currentUser.role === UserRole.Finance) {
            headers = ['Tên kênh', 'Trạng thái', 'Nhân sự', 'Team', 'Network', 'Doanh thu tổng', 'Doanh thu Net', 'Doanh thu thực nhận', 'Ngày BKT'];
            rows = sortedChannels.map(c => [
                `"${c.name.replace(/"/g, '""')}"`,
                c.status,
                `"${c.assigneeName.replace(/"/g, '""')}"`,
                c.teamName || 'N/A',
                c.networkName,
                c.totalRevenue.toFixed(2),
                c.revenueAfterNet.toFixed(2),
                c.actualRevenueReceived.toFixed(2),
                c.bkt_date ? c.bkt_date.toLocaleDateString('en-CA') : 'N/A'
            ].join(','));
        } else {
             headers = ['Tên kênh', 'Trạng thái', 'Nhân sự', 'Team', 'Network', 'Subscribers', `Doanh thu (${timeFilter === -1 ? 'Toàn thời gian' : timeFilter + ' ngày qua'})`, 'Ngày BKT'];
             rows = sortedChannels.map(c => [
                `"${c.name.replace(/"/g, '""')}"`,
                c.status,
                `"${c.assigneeName.replace(/"/g, '""')}"`,
                c.teamName || 'N/A',
                c.networkName,
                c.subscribers,
                c.totalRevenue.toFixed(2),
                c.bkt_date ? c.bkt_date.toLocaleDateString('en-CA') : 'N/A'
            ].join(','));
        }

        const csvContent = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        const fileExtension = format === 'excel' ? 'xls' : 'csv';
        const fileName = currentUser.role === UserRole.Finance ? 'bao_cao_doanh_thu_kenh' : 'danh_sach_kenh';
        link.setAttribute('download', `${fileName}_${new Date().toISOString().split('T')[0]}.${fileExtension}`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };


    // --- Form Component ---
    const ChannelForm: React.FC<{ channel?: Channel | null, staff: User[], topics: Topic[] }> = ({ channel, staff, topics }) => {
        const [formData, setFormData] = useState({
            name: channel?.name || '',
            key: channel?.key || `Key #${Math.floor(Math.random() * 1000)}`,
            url: channel?.url || 'https://youtube.com/channel/UC-lHJZR3Gqxm24_Vd_AJ5Yw',
            status: channel?.status || ChannelStatus.Lead,
            assignee_id: channel?.assignee_id || '',
            topic_id: channel?.topic_id || '',
            subscribers: channel?.subscribers || 0,
            network: channel?.network || NetworkType.Adsense,
            country: channel?.country || 'USA',
            adsense_id: channel?.adsense_id || '',
            bkt_date: channel?.bkt_date ? channel.bkt_date.toISOString().split('T')[0] : '',
        });
        
        const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
            setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        };

        const handleSubmit = (e: FormEvent) => {
            e.preventDefault();
            const channelData = {
                ...formData,
                subscribers: Number(formData.subscribers),
                bkt_date: formData.bkt_date ? new Date(formData.bkt_date) : null,
                adsense_id: formData.adsense_id || null,
                created_at: channel?.created_at || new Date(),
            }
            if (channel) {
                onUpdateChannel({ ...channel, ...channelData });
            } else {
                onAddChannel(channelData);
            }
            closeModal();
        };

        return (
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Tên kênh</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full input-style" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Key</label>
                        <input type="text" name="key" value={formData.key} onChange={handleChange} required className="mt-1 block w-full input-style" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium">URL Kênh</label>
                    <input type="url" name="url" value={formData.url} onChange={handleChange} required className="mt-1 block w-full input-style" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Trạng thái</label>
                        <select name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full input-style">
                            {Object.values(ChannelStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Nhân sự</label>
                        <select name="assignee_id" value={formData.assignee_id} onChange={handleChange} className="mt-1 block w-full input-style">
                            <option value="">Chưa gán</option>
                            {staff.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium">Chủ đề</label>
                        <select name="topic_id" value={formData.topic_id} onChange={handleChange} required className="mt-1 block w-full input-style">
                             <option value="" disabled>Chọn chủ đề</option>
                            {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </div>
                </div>
                 <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Subscribers</label>
                        <input type="number" name="subscribers" value={formData.subscribers} onChange={handleChange} className="mt-1 block w-full input-style" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Network</label>
                        <select name="network" value={formData.network} onChange={handleChange} className="mt-1 block w-full input-style">
                            {Object.values(NetworkType).map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium">Adsense ID</label>
                        <input type="text" name="adsense_id" value={formData.adsense_id || ''} onChange={handleChange} className="mt-1 block w-full input-style" />
                    </div>
                </div>
                <div className="flex justify-end space-x-2 pt-4">
                    <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">Lưu</button>
                </div>
            </form>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <style>{`
                .input-style { background-color: white; border: 1px solid #D1D5DB; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; } 
                .dark .input-style { background-color: #1f2937; border-color: #374151; color: #d1d5db; }
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #print-area, #print-area * {
                        visibility: visible;
                    }
                    #print-area {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>
            <div className="no-print">
                {currentUser.role === UserRole.Finance ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <KPICard title="Tổng số kênh" value={formatNumber(kpiStats.channelCount)} icon={<VideoCameraIcon />} />
                        <KPICard title="Doanh thu tổng" value={formatCurrency(kpiStats.totalRevenue)} icon={<CurrencyDollarIcon />} />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <KPICard title="Tổng số kênh" value={formatNumber(kpiStats.channelCount)} icon={<VideoCameraIcon />} />
                        <KPICard title="Tổng Subscribers" value={formatNumber(kpiStats.totalSubscribers)} icon={<UsersIcon />} />
                        <KPICard title="Doanh thu tổng" value={formatCurrency(kpiStats.totalRevenue)} icon={<CurrencyDollarIcon />} />
                    </div>
                )}
            </div>
        
            <div id="print-area" className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
                <div className="flex flex-wrap justify-between items-center mb-4 gap-4 no-print">
                    <h2 className="text-xl font-semibold text-light-text dark:text-dark-text">Danh sách kênh ({sortedChannels.length})</h2>
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Filters */}
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded-lg bg-light-bg dark:bg-dark-bg dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="all">Tất cả Trạng thái</option>
                            {Object.values(ChannelStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                         <select value={networkFilter} onChange={e => setNetworkFilter(e.target.value)} className="px-3 py-2 border rounded-lg bg-light-bg dark:bg-dark-bg dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="all">Tất cả Network</option>
                            {Object.values(NetworkType).map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                        <select value={teamFilter} onChange={e => setTeamFilter(e.target.value)} className="px-3 py-2 border rounded-lg bg-light-bg dark:bg-dark-bg dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="all">Tất cả Team</option>
                            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                         <select value={assigneeFilter} onChange={e => setAssigneeFilter(e.target.value)} className="px-3 py-2 border rounded-lg bg-light-bg dark:bg-dark-bg dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="all">Tất cả Nhân sự</option>
                            {users.filter(u => u.role === UserRole.Staff).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                        {currentUser.role !== UserRole.Finance && (
                            <select value={topicFilter} onChange={e => setTopicFilter(e.target.value)} className="px-3 py-2 border rounded-lg bg-light-bg dark:bg-dark-bg dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary">
                                <option value="all">Tất cả Chủ đề</option>
                                {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        )}
                        {currentUser.role === UserRole.Finance && (
                            <>
                                <select 
                                    value={timeFilter} 
                                    onChange={e => setTimeFilter(Number(e.target.value))} 
                                    className="px-3 py-2 border rounded-lg bg-light-bg dark:bg-dark-bg dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    <option value={90}>90 ngày qua</option>
                                    <option value={30}>30 ngày qua</option>
                                    <option value={60}>60 ngày qua</option>
                                    <option value={180}>180 ngày qua</option>
                                    <option value={-1}>Toàn thời gian</option>
                                </select>
                                <div className="relative">
                                    <button onClick={() => setIsExportOpen(prev => !prev)} className="flex items-center gap-2 px-3 py-2 border rounded-lg bg-light-card dark:bg-dark-card dark:border-dark-border hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-sm">
                                        <DownloadIcon /> <span>Export</span>
                                    </button>
                                    {isExportOpen && (
                                        <div className="absolute right-0 mt-2 w-32 bg-light-card dark:bg-dark-card border dark:border-dark-border rounded-md shadow-lg z-10 py-1">
                                            <a href="#" onClick={(e) => { e.preventDefault(); handleExport('csv'); }} className="block px-4 py-2 text-sm text-light-text dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-600">CSV</a>
                                            <a href="#" onClick={(e) => { e.preventDefault(); handleExport('excel'); }} className="block px-4 py-2 text-sm text-light-text dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-600">Excel</a>
                                            <a href="#" onClick={(e) => { e.preventDefault(); handleExport('pdf'); }} className="block px-4 py-2 text-sm text-light-text dark:text-dark-text hover:bg-gray-100 dark:hover:bg-gray-600">PDF</a>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                        {currentUser.role !== UserRole.Finance && (
                            <button onClick={() => setIsAddModalOpen(true)} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors">
                                Thêm kênh
                            </button>
                        )}
                    </div>
                </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="py-3 px-6">Tên kênh</th>
                                <th scope="col" className="py-3 px-6">Trạng thái</th>
                                <th scope="col" className="py-3 px-6">Nhân sự</th>
                                <th scope="col" className="py-3 px-6">Team</th>
                                <th scope="col" className="py-3 px-6">Network</th>
                                {currentUser.role !== UserRole.Finance && (
                                  <th scope="col" className="py-3 px-6 cursor-pointer" onClick={() => requestSort('subscribers')}>Subscribers</th>
                                )}
                                <th scope="col" className="py-3 px-6 cursor-pointer" onClick={() => requestSort('totalRevenue')}>
                                    <div className="flex items-center">
                                        Doanh thu tổng
                                        {sortConfig.key === 'totalRevenue' && (
                                            <span className="ml-1">{sortConfig.direction === 'ascending' ? <ArrowUpIcon /> : <ArrowDownIcon />}</span>
                                        )}
                                    </div>
                                </th>
                                {currentUser.role === UserRole.Finance && (
                                    <>
                                        <th scope="col" className="py-3 px-6 cursor-pointer" onClick={() => requestSort('revenueAfterNet')}>
                                            <div className="flex items-center">
                                                Doanh thu Net
                                                {sortConfig.key === 'revenueAfterNet' && (
                                                    <span className="ml-1">{sortConfig.direction === 'ascending' ? <ArrowUpIcon /> : <ArrowDownIcon />}</span>
                                                )}
                                            </div>
                                        </th>
                                        <th scope="col" className="py-3 px-6 cursor-pointer" onClick={() => requestSort('actualRevenueReceived')}>
                                            <div className="flex items-center">
                                                Doanh thu thực nhận
                                                {sortConfig.key === 'actualRevenueReceived' && (
                                                    <span className="ml-1">{sortConfig.direction === 'ascending' ? <ArrowUpIcon /> : <ArrowDownIcon />}</span>
                                                )}
                                            </div>
                                        </th>
                                    </>
                                )}
                                <th scope="col" className="py-3 px-6">Ngày BKT</th>
                                {currentUser.role !== UserRole.Finance && (
                                  <th scope="col" className="py-3 px-6 text-center">Hành động</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {sortedChannels.map(channel => (
                                <tr key={channel.id} className="bg-white border-b dark:bg-dark-card dark:border-dark-border hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="py-4 px-6 font-medium text-gray-900 dark:text-white">
                                        <a href={channel.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                                            {channel.name}
                                        </a>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(channel.status)}`}>
                                            {channel.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center space-x-2">
                                            <img className="h-8 w-8 rounded-full object-cover" src={channel.assigneeAvatar} alt={channel.assigneeName} />
                                            <span>{channel.assigneeName}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">{channel.teamName}</td>
                                    <td className="py-4 px-6">{channel.networkName}</td>
                                    {currentUser.role !== UserRole.Finance && (
                                      <td className="py-4 px-6">{formatNumber(channel.subscribers)}</td>
                                    )}
                                    <td className="py-4 px-6 font-medium">{formatCurrency(channel.totalRevenue)}</td>
                                    {currentUser.role === UserRole.Finance && (
                                        <>
                                            <td className="py-4 px-6 font-medium text-green-500 dark:text-green-400">{formatCurrency(channel.revenueAfterNet)}</td>
                                            <td className="py-4 px-6 font-bold text-blue-600 dark:text-blue-400">{formatCurrency(channel.actualRevenueReceived)}</td>
                                        </>
                                    )}
                                    <td className="py-4 px-6">{channel.bkt_date ? channel.bkt_date.toLocaleDateString() : 'N/A'}</td>
                                    {currentUser.role !== UserRole.Finance && (
                                      <td className="py-4 px-6 no-print">
                                          <div className="flex items-center justify-center space-x-3">
                                              <button onClick={() => setEditingChannel(channels.find(c => c.id === channel.id) || null)} className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-400"><PencilIcon /></button>
                                              <button onClick={(e) => { e.stopPropagation(); onDeleteChannel(channel.id); }} className="text-red-500 hover:text-red-700 dark:hover:text-red-400"><TrashIcon /></button>
                                          </div>
                                      </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
            </div>

            {(isAddModalOpen || editingChannel) && (
                 <Modal isOpen={true} onClose={closeModal} title={editingChannel ? 'Chỉnh sửa kênh' : 'Thêm kênh mới'}>
                    <ChannelForm channel={editingChannel} staff={users.filter(u => u.role === UserRole.Staff)} topics={topics} />
                </Modal>
            )}
        </div>
    );
};

export default ChannelsPage;