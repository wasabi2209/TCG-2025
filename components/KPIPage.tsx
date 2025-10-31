import React, { useMemo, useState, FormEvent } from 'react';
import { mockData } from '../data/mockData';
import { UserRole, ChannelStatus, KPITargets, Team, User, TaskStatus, Channel, Topic, NetworkType } from '../types';
import { PencilIcon, TrashIcon } from './Icons';
import Modal from './Modal';

// Helper to format currency
const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
type TimePeriod = 'week' | 'month' | 'quarter' | 'year';

const getDateRangeForPeriod = (period: TimePeriod): { startDate: Date; endDate: Date } => {
    const now = new Date();
    let startDate = new Date(now);
    const endDate = new Date(now);

    switch (period) {
        case 'week':
            startDate.setDate(now.getDate() - 7);
            break;
        case 'month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        case 'quarter':
            const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
            startDate = new Date(now.getFullYear(), quarterStartMonth, 1);
            break;
        case 'year':
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
    }
    return { startDate, endDate };
};

const getScaledTargets = (monthlyTargets: KPITargets | undefined, period: TimePeriod): KPITargets => {
    if (!monthlyTargets) return { revenue: 0, bktChannels: 0 };
    switch (period) {
        case 'week':
            return { revenue: monthlyTargets.revenue / 4, bktChannels: Math.ceil(monthlyTargets.bktChannels / 4) };
        case 'month':
            return monthlyTargets;
        case 'quarter':
            return { revenue: monthlyTargets.revenue * 3, bktChannels: monthlyTargets.bktChannels * 3 };
        case 'year':
            return { revenue: monthlyTargets.revenue * 12, bktChannels: monthlyTargets.bktChannels * 12 };
        default:
            return monthlyTargets;
    }
};

const getTaskStatusColor = (status?: TaskStatus) => {
  switch (status) {
    case TaskStatus.Analyzing: return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
    case TaskStatus.InProduction: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    case TaskStatus.Uploaded: return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300';
    case TaskStatus.Testing: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }
};

const ProgressBar: React.FC<{ percentage: number }> = ({ percentage }) => {
    const safePercentage = Math.min(Math.max(percentage, 0), 100);
    const colorClass = safePercentage < 40 ? 'bg-red-500' : safePercentage < 80 ? 'bg-yellow-500' : 'bg-green-500';
    return (
        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
            <div className={`${colorClass} h-2.5 rounded-full`} style={{ width: `${safePercentage}%` }}></div>
        </div>
    );
};

const TeamKPITable: React.FC<{ timePeriod: TimePeriod, data: typeof mockData }> = ({ timePeriod, data }) => {
    const { users, teams, channels, revenue } = data;
    const { startDate, endDate } = useMemo(() => getDateRangeForPeriod(timePeriod), [timePeriod]);

    const teamKPIs = useMemo(() => {
        return teams.map(team => {
            const leader = users.find(u => u.id === team.leader_id);
            const members = users.filter(u => u.team_id === team.id && u.role === UserRole.Staff);
            const memberIds = members.map(m => m.id);
            
            const scaledTargets = getScaledTargets(team.kpiTargets, timePeriod);

            const teamChannels = channels.filter(c => memberIds.includes(c.assignee_id));
            const bktChannelsActual = teamChannels.filter(c => c.status === ChannelStatus.BKT && c.bkt_date && c.bkt_date >= startDate && c.bkt_date <= endDate).length;
            
            const channelIds = teamChannels.map(c => c.id);
            const totalRevenueActual = revenue.filter(r => channelIds.includes(r.channel_id) && r.date >= startDate && r.date <= endDate).reduce((sum, r) => sum + r.revenue_usd, 0);

            return {
                id: team.id,
                name: team.name,
                leaderName: leader?.name || 'N/A',
                targetRevenue: scaledTargets.revenue,
                actualRevenue: totalRevenueActual,
                revenueProgress: scaledTargets.revenue > 0 ? (totalRevenueActual / scaledTargets.revenue) * 100 : 0,
                targetBKT: scaledTargets.bktChannels,
                actualBKT: bktChannelsActual,
                bktProgress: scaledTargets.bktChannels > 0 ? (bktChannelsActual / scaledTargets.bktChannels) * 100 : 0,
            };
        });
    }, [teams, users, channels, revenue, startDate, endDate, timePeriod]);
    
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="py-3 px-6">Team</th>
                        <th scope="col" className="py-3 px-6">Leader</th>
                        <th scope="col" className="py-3 px-6">DT Mục tiêu</th>
                        <th scope="col" className="py-3 px-6">DT Thực tế</th>
                        <th scope="col" className="py-3 px-6 w-32">Tiến độ DT</th>
                        <th scope="col" className="py-3 px-6">BKT Mục tiêu</th>
                        <th scope="col" className="py-3 px-6">BKT Thực tế</th>
                        <th scope="col" className="py-3 px-6 w-32">Tiến độ BKT</th>
                    </tr>
                </thead>
                <tbody>
                    {teamKPIs.map(kpi => (
                        <tr key={kpi.id} className="bg-white border-b dark:bg-dark-card dark:border-dark-border hover:bg-gray-50 dark:hover:bg-gray-600">
                            <td className="py-4 px-6 font-medium text-gray-900 dark:text-white">{kpi.name}</td>
                            <td className="py-4 px-6">{kpi.leaderName}</td>
                            <td className="py-4 px-6">{formatCurrency(kpi.targetRevenue)}</td>
                            <td className="py-4 px-6 font-bold">{formatCurrency(kpi.actualRevenue)}</td>
                            <td className="py-4 px-6">
                                <div className="flex items-center gap-2">
                                    <ProgressBar percentage={kpi.revenueProgress} />
                                    <span className="text-xs font-semibold">{kpi.revenueProgress.toFixed(0)}%</span>
                                </div>
                            </td>
                            <td className="py-4 px-6 text-center">{kpi.targetBKT}</td>
                            <td className="py-4 px-6 text-center font-bold">{kpi.actualBKT}</td>
                            <td className="py-4 px-6">
                                <div className="flex items-center gap-2">
                                    <ProgressBar percentage={kpi.bktProgress} />
                                    <span className="text-xs font-semibold">{kpi.bktProgress.toFixed(0)}%</span>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

const StaffKPITable: React.FC<{ timePeriod: TimePeriod, data: typeof mockData }> = ({ timePeriod, data }) => {
    const { users, teams, channels, revenue } = data;
    const { startDate, endDate } = useMemo(() => getDateRangeForPeriod(timePeriod), [timePeriod]);

    const staffKPIs = useMemo(() => {
        return users.filter(u => u.role === UserRole.Staff).map(user => {
             const scaledTargets = getScaledTargets(user.kpiTargets, timePeriod);
            
            const assignedChannels = channels.filter(c => c.assignee_id === user.id);
            const bktChannelsActual = assignedChannels.filter(c => c.status === ChannelStatus.BKT && c.bkt_date && c.bkt_date >= startDate && c.bkt_date <= endDate).length;

            const channelIds = assignedChannels.map(c => c.id);
            const totalRevenueActual = revenue.filter(r => channelIds.includes(r.channel_id) && r.date >= startDate && r.date <= endDate).reduce((sum, r) => sum + r.revenue_usd, 0);

            return {
                id: user.id,
                name: user.name,
                avatar: user.avatar,
                teamName: teams.find(t => t.id === user.team_id)?.name || 'N/A',
                targetRevenue: scaledTargets.revenue,
                actualRevenue: totalRevenueActual,
                revenueProgress: scaledTargets.revenue > 0 ? (totalRevenueActual / scaledTargets.revenue) * 100 : 0,
                targetBKT: scaledTargets.bktChannels,
                actualBKT: bktChannelsActual,
                bktProgress: scaledTargets.bktChannels > 0 ? (bktChannelsActual / scaledTargets.bktChannels) * 100 : 0,
            };
        });
    }, [users, teams, channels, revenue, startDate, endDate, timePeriod]);
    
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                 <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="py-3 px-6">Nhân sự</th>
                        <th scope="col" className="py-3 px-6">Team</th>
                        <th scope="col" className="py-3 px-6">DT Mục tiêu</th>
                        <th scope="col" className="py-3 px-6">DT Thực tế</th>
                        <th scope="col" className="py-3 px-6 w-32">Tiến độ DT</th>
                        <th scope="col" className="py-3 px-6">BKT Mục tiêu</th>
                        <th scope="col" className="py-3 px-6">BKT Thực tế</th>
                        <th scope="col" className="py-3 px-6 w-32">Tiến độ BKT</th>
                    </tr>
                </thead>
                <tbody>
                    {staffKPIs.map(kpi => (
                        <tr key={kpi.id} className="bg-white border-b dark:bg-dark-card dark:border-dark-border hover:bg-gray-50 dark:hover:bg-gray-600">
                            <td className="py-4 px-6">
                                <div className="flex items-center space-x-3">
                                    <img className="h-10 w-10 rounded-full object-cover" src={kpi.avatar} alt={`${kpi.name} avatar`} />
                                    <div className="font-medium text-gray-900 dark:text-white">{kpi.name}</div>
                                </div>
                            </td>
                            <td className="py-4 px-6">{kpi.teamName}</td>
                            <td className="py-4 px-6">{formatCurrency(kpi.targetRevenue)}</td>
                            <td className="py-4 px-6 font-bold">{formatCurrency(kpi.actualRevenue)}</td>
                            <td className="py-4 px-6">
                                 <div className="flex items-center gap-2">
                                    <ProgressBar percentage={kpi.revenueProgress} />
                                    <span className="text-xs font-semibold">{kpi.revenueProgress.toFixed(0)}%</span>
                                </div>
                            </td>
                            <td className="py-4 px-6 text-center">{kpi.targetBKT}</td>
                            <td className="py-4 px-6 text-center font-bold">{kpi.actualBKT}</td>
                            <td className="py-4 px-6">
                               <div className="flex items-center gap-2">
                                    <ProgressBar percentage={kpi.bktProgress} />
                                    <span className="text-xs font-semibold">{kpi.bktProgress.toFixed(0)}%</span>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

const PendingTasksTable: React.FC<{ 
    data: typeof mockData; 
    onUpdateChannel: (channel: Channel) => void; 
    onDeleteChannel: (channelId: string) => void; 
    onEditChannel: (channel: Channel) => void;
}> = ({ data, onUpdateChannel, onDeleteChannel, onEditChannel }) => {
    const { channels, users } = data;
    const [assigningChannel, setAssigningChannel] = useState<Channel | null>(null);

    const unassignedChannels = useMemo(() => {
        return channels.filter(c => !c.assignee_id)
            .sort((a, b) => a.created_at.getTime() - b.created_at.getTime());
    }, [channels]);

    const handleAssign = (channel: Channel, assigneeId: string) => {
        onUpdateChannel({
            ...channel,
            assignee_id: assigneeId,
            status: ChannelStatus.InProgress,
            task_status: TaskStatus.InProduction,
        });
        setAssigningChannel(null);
    }
    
    const AssignTaskForm: React.FC<{ channel: Channel }> = ({ channel }) => {
        const [assigneeId, setAssigneeId] = useState('');
        const staff = users.filter(u => u.role === UserRole.Staff);
        
        return (
            <form onSubmit={(e) => { e.preventDefault(); handleAssign(channel, assigneeId); }} className="space-y-4">
                 <style>{`.input-style { background-color: white; border: 1px solid #D1D5DB; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; } .dark .input-style { background-color: #1f2937; border-color: #374151; color: #d1d5db; }`}</style>
                <div>
                    <label className="block text-sm font-medium">Giao cho nhân sự</label>
                    <select value={assigneeId} onChange={e => setAssigneeId(e.target.value)} required className="mt-1 block w-full input-style">
                        <option value="" disabled>Chọn nhân sự...</option>
                        {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                 <div className="flex justify-end space-x-2 pt-4">
                    <button type="button" onClick={() => setAssigningChannel(null)} className="px-4 py-2 border rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">Giao việc</button>
                </div>
            </form>
        )
    }

    return (
        <div className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-semibold text-light-text dark:text-dark-text mb-4">Công việc chờ giao hoặc chờ phân bổ ({unassignedChannels.length})</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="py-3 px-6">Key</th>
                            <th scope="col" className="py-3 px-6">Kênh nguồn</th>
                            <th scope="col" className="py-3 px-6">RPM dự kiến</th>
                            <th scope="col" className="py-3 px-6">Ngày tạo</th>
                            <th scope="col" className="py-3 px-6 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {unassignedChannels.map(channel => (
                            <tr key={channel.id} className="bg-white border-b dark:bg-dark-card dark:border-dark-border hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="py-4 px-6 font-medium text-gray-900 dark:text-white">{channel.key}</td>
                                <td className="py-4 px-6">
                                    {channel.source_channel_url ? (
                                        <a href={channel.source_channel_url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                                            Link
                                        </a>
                                    ) : 'N/A'}
                                </td>
                                <td className="py-4 px-6 font-medium">
                                    {channel.estimated_rpm ? formatCurrency(channel.estimated_rpm) : 'N/A'}
                                </td>
                                <td className="py-4 px-6">{channel.created_at.toLocaleDateString()}</td>
                                <td className="py-4 px-6">
                                    <div className="flex items-center justify-center space-x-3">
                                        <button onClick={() => setAssigningChannel(channel)} className="px-3 py-1 bg-green-500 text-white text-xs rounded-md hover:bg-green-600 transition-colors">
                                            Giao việc
                                        </button>
                                        <button onClick={() => onEditChannel(channel)} className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-400">
                                            <PencilIcon />
                                        </button>
                                        <button className="text-red-500 hover:text-red-700 dark:hover:text-red-400" onClick={(e) => { e.stopPropagation(); onDeleteChannel(channel.id); }}>
                                            <TrashIcon />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             {assigningChannel && (
                <Modal isOpen={true} onClose={() => setAssigningChannel(null)} title={`Giao việc cho Key: ${assigningChannel.key}`}>
                    <AssignTaskForm channel={assigningChannel} />
                </Modal>
            )}
        </div>
    );
};

const OngoingTasksTable: React.FC<{ 
    data: typeof mockData; 
    onUpdateChannel: (channel: Channel) => void; 
    onDeleteChannel: (channelId: string) => void; 
    onEditChannel: (channel: Channel) => void;
}> = ({ data, onUpdateChannel, onDeleteChannel, onEditChannel }) => {
    const { users, teams, channels } = data;
    const [statusFilter, setStatusFilter] = useState('all');
    const [teamFilter, setTeamFilter] = useState('all');
    const [keyFilter, setKeyFilter] = useState('all');

    const ongoingChannels = useMemo(() => {
        return channels
            .filter(c => c.assignee_id && c.status !== ChannelStatus.BKT)
            .map(channel => {
                const assignee = users.find(u => u.id === channel.assignee_id);
                const team = teams.find(t => t.id === assignee?.team_id);
                return {
                    ...channel,
                    assigneeName: assignee?.name || 'N/A',
                    assigneeAvatar: assignee?.avatar,
                    teamName: team?.name || 'N/A',
                    teamId: team?.id,
                }
            })
            .sort((a, b) => a.created_at.getTime() - b.created_at.getTime());
    }, [channels, users, teams]);
    
    const filteredChannels = useMemo(() => {
        return ongoingChannels.filter(c => {
            const statusMatch = statusFilter === 'all' || c.task_status === statusFilter;
            const teamMatch = teamFilter === 'all' || c.teamId === teamFilter;
            const keyMatch = keyFilter === 'all' || c.id === keyFilter;
            return statusMatch && teamMatch && keyMatch;
        });
    }, [ongoingChannels, statusFilter, teamFilter, keyFilter]);

    return (
        <div className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
            <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                <h2 className="text-xl font-semibold text-light-text dark:text-dark-text">Công việc đang thực hiện ({filteredChannels.length})</h2>
                <div className="flex items-center space-x-2">
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded-lg bg-light-bg dark:bg-dark-bg dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary">
                        <option value="all">Tất cả Trạng thái</option>
                        {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select value={teamFilter} onChange={e => setTeamFilter(e.target.value)} className="px-3 py-2 border rounded-lg bg-light-bg dark:bg-dark-bg dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary">
                        <option value="all">Tất cả Team</option>
                        {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                     <select value={keyFilter} onChange={e => setKeyFilter(e.target.value)} className="px-3 py-2 border rounded-lg bg-light-bg dark:bg-dark-bg dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary">
                        <option value="all">Tất cả Key</option>
                        {ongoingChannels.map(c => <option key={c.id} value={c.id}>{c.key}</option>)}
                    </select>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="py-3 px-6">Key</th>
                            <th scope="col" className="py-3 px-6">Trạng thái</th>
                            <th scope="col" className="py-3 px-6">Nhân sự</th>
                            <th scope="col" className="py-3 px-6">Team</th>
                            <th scope="col" className="py-3 px-6">Ngày giao</th>
                            <th scope="col" className="py-3 px-6 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredChannels.map(channel => (
                             <tr key={channel.id} className="bg-white border-b dark:bg-dark-card dark:border-dark-border hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="py-4 px-6 font-medium text-gray-900 dark:text-white">{channel.key}</td>
                                <td className="py-4 px-6">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTaskStatusColor(channel.task_status)}`}>
                                        {channel.task_status || 'N/A'}
                                    </span>
                                </td>
                                <td className="py-4 px-6">
                                    <div className="flex items-center space-x-2">
                                        <img className="h-8 w-8 rounded-full object-cover" src={channel.assigneeAvatar} alt={channel.assigneeName} />
                                        <span>{channel.assigneeName}</span>
                                    </div>
                                </td>
                                <td className="py-4 px-6">{channel.teamName}</td>
                                <td className="py-4 px-6">{channel.created_at.toLocaleDateString()}</td>
                                <td className="py-4 px-6">
                                    <div className="flex items-center justify-center space-x-3">
                                        <button onClick={() => onEditChannel(channel)} className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-400"><PencilIcon /></button>
                                        <button className="text-red-500 hover:text-red-700 dark:hover:text-red-400" onClick={(e) => { e.stopPropagation(); onDeleteChannel(channel.id); }}><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

const TimeFilterButton: React.FC<{label: string; period: TimePeriod; activePeriod: TimePeriod; setPeriod: (p: TimePeriod) => void;}> = 
    ({label, period, activePeriod, setPeriod}) => (
     <button 
        onClick={() => setPeriod(period)}
        className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${activePeriod === period ? 'bg-primary text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
    >
        {label}
    </button>
);

interface KPIPageProps {
    data: typeof mockData;
    onUpdateChannel: (channel: Channel) => void;
    onDeleteChannel: (channelId: string) => void;
}

const KPIPage: React.FC<KPIPageProps> = ({ data, onUpdateChannel, onDeleteChannel }) => {
    const [activeTab, setActiveTab] = useState<'team' | 'staff'>('team');
    const [timePeriod, setTimePeriod] = useState<TimePeriod>('month');
    const [editingChannel, setEditingChannel] = useState<Channel | null>(null);

    const closeModal = () => setEditingChannel(null);

    // Duplicating ChannelForm here to avoid creating new files.
    // In a real project, this would be a shared component.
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
            task_status: channel?.task_status,
            source_channel_url: channel?.source_channel_url,
            estimated_rpm: channel?.estimated_rpm,
        });
        
        const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
            setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        };

        const handleSubmit = (e: FormEvent) => {
            e.preventDefault();
            const channelData = {
                ...formData,
                subscribers: Number(formData.subscribers),
                estimated_rpm: formData.estimated_rpm ? Number(formData.estimated_rpm) : undefined,
                bkt_date: formData.bkt_date ? new Date(formData.bkt_date) : null,
                adsense_id: formData.adsense_id || null,
                created_at: channel?.created_at || new Date(),
            }
            if (channel) {
                onUpdateChannel({ ...channel, ...channelData });
            }
            closeModal();
        };

        return (
            <form onSubmit={handleSubmit} className="space-y-4">
                 <style>{`.input-style { background-color: white; border: 1px solid #D1D5DB; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; } .dark .input-style { background-color: #1f2937; border-color: #374151; color: #d1d5db; }`}</style>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Tên kênh/dự án</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full input-style" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Key</label>
                        <input type="text" name="key" value={formData.key} onChange={handleChange} required className="mt-1 block w-full input-style" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium">Kênh nguồn (URL)</label>
                    <input type="url" name="source_channel_url" value={formData.source_channel_url || ''} onChange={handleChange} className="mt-1 block w-full input-style" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Trạng thái công việc</label>
                        <select name="task_status" value={formData.task_status} onChange={handleChange} className="mt-1 block w-full input-style">
                            <option value="">Chưa xác định</option>
                            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">RPM dự kiến ($)</label>
                        <input type="number" step="0.1" name="estimated_rpm" value={formData.estimated_rpm || ''} onChange={handleChange} className="mt-1 block w-full input-style" />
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
            <div className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
                <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                     <h2 className="text-xl font-semibold text-light-text dark:text-dark-text">Thống kê KPI</h2>
                    
                    <div className="flex items-center space-x-2 bg-gray-200 dark:bg-gray-700 p-1 rounded-lg">
                       <TimeFilterButton label="Tuần" period="week" activePeriod={timePeriod} setPeriod={setTimePeriod} />
                       <TimeFilterButton label="Tháng" period="month" activePeriod={timePeriod} setPeriod={setTimePeriod} />
                       <TimeFilterButton label="Quý" period="quarter" activePeriod={timePeriod} setPeriod={setTimePeriod} />
                       <TimeFilterButton label="Năm" period="year" activePeriod={timePeriod} setPeriod={setTimePeriod} />
                    </div>

                    <div className="flex space-x-1 bg-gray-200 dark:bg-gray-700 p-1 rounded-lg">
                        <button 
                            onClick={() => setActiveTab('team')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'team' ? 'bg-white dark:bg-dark-card shadow text-primary' : 'text-gray-600 dark:text-gray-300'}`}
                        >
                            Team
                        </button>
                        <button 
                            onClick={() => setActiveTab('staff')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'staff' ? 'bg-white dark:bg-dark-card shadow text-primary' : 'text-gray-600 dark:text-gray-300'}`}
                        >
                            Nhân sự
                        </button>
                    </div>
                </div>

                {activeTab === 'team' ? <TeamKPITable timePeriod={timePeriod} data={data} /> : <StaffKPITable timePeriod={timePeriod} data={data} />}
            </div>

            <PendingTasksTable data={data} onUpdateChannel={onUpdateChannel} onDeleteChannel={onDeleteChannel} onEditChannel={setEditingChannel} />
            <OngoingTasksTable data={data} onUpdateChannel={onUpdateChannel} onDeleteChannel={onDeleteChannel} onEditChannel={setEditingChannel}/>

            {editingChannel && (
                <Modal isOpen={true} onClose={closeModal} title={`Chỉnh sửa công việc: ${editingChannel.key}`}>
                    <ChannelForm 
                        channel={editingChannel} 
                        staff={data.users.filter(u => u.role === UserRole.Staff)} 
                        topics={data.topics} 
                    />
                </Modal>
            )}
        </div>
    );
};

export default KPIPage;