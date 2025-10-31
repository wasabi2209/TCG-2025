import React, { useMemo, useState } from 'react';
import { LineChart, Line, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { mockData as staticData } from '../data/mockData';
import KPICard from './KPICard';
import { CurrencyDollarIcon, VideoCameraIcon, UsersIcon } from './Icons';
import { User, UserRole } from '../types';

// Helper to format currency
const formatCurrency = (value: number) => {
    if (Math.abs(value) >= 1_000_000) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', compactDisplay: 'short' }).format(value);
    }
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
};

const PIE_COLORS = ['#22c55e', '#fde047']; // green, yellow

interface DashboardProps {
    data: typeof staticData;
    currentUser: User;
}

const Dashboard: React.FC<DashboardProps> = ({ data, currentUser }) => {
    const { channels, revenue, users, teams } = data;
    const [timeFilter, setTimeFilter] = useState<number>(90);

    const totalRevenueAllTime = useMemo(() => revenue.reduce((sum, record) => sum + record.revenue_usd, 0), [revenue]);
    const totalStaff = users.length;
    const totalChannels = channels.length;
    
    // Data for Line Chart (Revenue by Month)
    const monthlyRevenueData = useMemo(() => {
        const data: { name: string, "Tổng doanh thu": number }[] = [];
        const today = new Date();
        
        // Generate data for the last 6 months
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthShort = d.toLocaleString('en-US', { month: 'short' });
            
            let monthRevenue = 0;
            revenue.forEach(r => {
                if (new Date(r.date).getMonth() === d.getMonth() && new Date(r.date).getFullYear() === d.getFullYear()) {
                    monthRevenue += r.revenue_usd;
                }
            });
            // Use day 25 to match image style
            data.push({ name: `${monthShort} 25`, "Tổng doanh thu": monthRevenue });
        }
        return data;
    }, [revenue]);
    
    // Data for Pie Chart (Revenue by Network Type)
    const networkRevenueData = useMemo(() => {
        let adsenseRevenue = 0;
        let cmsRevenue = 0;

        revenue.forEach(r => {
            const channel = channels.find(c => c.id === r.channel_id);
            if (channel?.network === 'Adsense') {
                adsenseRevenue += r.revenue_usd;
            } else if (channel?.network === 'CMS') {
                cmsRevenue += r.revenue_usd;
            }
        });
        
        const total = adsenseRevenue + cmsRevenue;
        if (total === 0) return [{ name: 'Adsense', value: 0 }, { name: 'CMS', value: 0 }];

        return [
            { name: 'CMS', value: cmsRevenue },
            { name: 'Adsense', value: adsenseRevenue }
        ];
    }, [revenue, channels]);

    const filteredRevenue = useMemo(() => {
        if (timeFilter === -1) return revenue; // All time
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - timeFilter);
        return revenue.filter(r => new Date(r.date) >= startDate && new Date(r.date) <= endDate);
    }, [revenue, timeFilter]);

    // Top Performers Data
    const topTeams = useMemo(() => {
        const teamRevenue: { [key: string]: number } = {};
        teams.forEach(t => teamRevenue[t.id] = 0);
        
        const userTeamMap: { [key: string]: string } = {};
        users.forEach(u => userTeamMap[u.id] = u.team_id);
        
        const channelAssigneeMap: { [key: string]: string } = {};
        channels.forEach(c => channelAssigneeMap[c.id] = c.assignee_id);
        
        filteredRevenue.forEach(r => {
            const assigneeId = channelAssigneeMap[r.channel_id];
            if (assigneeId) {
                const teamId = userTeamMap[assigneeId];
                if (teamId && teamRevenue.hasOwnProperty(teamId)) {
                    teamRevenue[teamId] += r.revenue_usd;
                }
            }
        });

        return teams.map(team => ({
            id: team.id,
            name: team.name,
            revenue: teamRevenue[team.id] || 0,
        })).sort((a, b) => b.revenue - a.revenue).slice(0, 3);
    }, [filteredRevenue, channels, users, teams]);

    const topStaff = useMemo(() => {
        const staffRevenue: { [key: string]: number } = {};
        users.forEach(u => staffRevenue[u.id] = 0);

        const channelAssigneeMap: { [key: string]: string } = {};
        channels.forEach(c => channelAssigneeMap[c.id] = c.assignee_id);

        filteredRevenue.forEach(r => {
            const assigneeId = channelAssigneeMap[r.channel_id];
            if (assigneeId && staffRevenue.hasOwnProperty(assigneeId)) {
                staffRevenue[assigneeId] += r.revenue_usd;
            }
        });

        return users.map(user => ({
            ...user,
            revenue: staffRevenue[user.id] || 0,
        })).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    }, [filteredRevenue, channels, users]);

    const topChannels = useMemo(() => {
        const channelRevenue: { [key: string]: number } = {};
        channels.forEach(c => channelRevenue[c.id] = 0);
        
        filteredRevenue.forEach(r => {
            if (channelRevenue.hasOwnProperty(r.channel_id)) {
                channelRevenue[r.channel_id] += r.revenue_usd;
            }
        });

        return channels.map(channel => {
            const manager = users.find(u => u.id === channel.assignee_id);
            return {
                ...channel,
                revenue: channelRevenue[channel.id] || 0,
                managerName: manager?.name || 'N/A'
            };
        }).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    }, [filteredRevenue, channels, users]);
    
    return (
        <div className="space-y-6 p-6 text-dark-text">
            <div className="mb-4">
                <h1 className="text-3xl font-bold text-light-text dark:text-dark-text">Dashboard</h1>
                <p className="text-gray-500 dark:text-gray-400">Welcome back, here's a summary of your network.</p>
            </div>
            
            <div className={`grid grid-cols-1 md:grid-cols-2 ${currentUser.role === UserRole.Finance ? 'lg:grid-cols-2' : 'lg:grid-cols-3'} gap-6`}>
                <KPICard title="Total Revenue (All Time)" value={formatCurrency(totalRevenueAllTime)} icon={<CurrencyDollarIcon className="w-8 h-8"/>} />
                {currentUser.role !== UserRole.Finance && (
                    <KPICard title="Tổng nhân sự" value={totalStaff} icon={<UsersIcon className="w-8 h-8"/>} />
                )}
                <KPICard title="Total Channels" value={totalChannels} icon={<VideoCameraIcon className="w-8 h-8"/>} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                 <div className="lg:col-span-3 bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-semibold text-light-text dark:text-dark-text mb-4">Doanh thu tổng theo tháng</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={monthlyRevenueData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                            <XAxis dataKey="name" tick={{ fill: '#9ca3af' }} axisLine={{ stroke: '#374151' }} tickLine={{ stroke: '#374151' }} />
                            <YAxis tickFormatter={(value) => `$${Number(value)/1000}k`} tick={{ fill: '#9ca3af' }} axisLine={{ stroke: '#374151' }} tickLine={{ stroke: '#374151' }}/>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(31, 41, 55, 0.9)',
                                    borderColor: '#374151',
                                    color: '#d1d5db',
                                    borderRadius: '0.5rem'
                                }}
                                formatter={(value: number) => formatCurrency(value)}
                                labelStyle={{ fontWeight: 'bold' }}
                                itemStyle={{ color: '#22c55e' }}
                            />
                            <Legend verticalAlign="bottom" wrapperStyle={{paddingTop: '20px'}} iconType="plainline" formatter={(value, entry) => <span className="text-gray-400">{value}</span>}/>
                            <Line type="monotone" dataKey="Tổng doanh thu" stroke="#22c55e" strokeWidth={2} dot={{ r: 4, fill: '#22c55e' }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                 <div className="lg:col-span-2 bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-semibold text-light-text dark:text-dark-text mb-4">Doanh thu theo loại kênh</h2>
                    <ResponsiveContainer width="100%" height={300}>
                         <PieChart>
                            <Pie
                                data={networkRevenueData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {networkRevenueData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => formatCurrency(value)} />
                            <Legend iconType="square" verticalAlign="bottom" wrapperStyle={{paddingTop: '20px'}} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="space-y-6">
                 <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-light-text dark:text-dark-text">
                        {currentUser.role === UserRole.Finance ? 'Top Doanh Thu' : 'Top Performers'}
                    </h2>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Thống kê theo:</span>
                        <select
                            value={timeFilter}
                            onChange={e => setTimeFilter(Number(e.target.value))}
                            className="px-3 py-2 border rounded-lg bg-light-card dark:bg-dark-card dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                        >
                            <option value={30}>30 ngày qua</option>
                            <option value={90}>90 ngày qua</option>
                            <option value={180}>180 ngày qua</option>
                            <option value={-1}>Toàn thời gian</option>
                        </select>
                    </div>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Top Teams */}
                    <div className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
                        <h3 className="text-lg font-semibold text-light-text dark:text-dark-text mb-4">
                            {currentUser.role === UserRole.Finance ? 'Top Teams' : 'Top Teams theo doanh thu'}
                        </h3>
                        <ul className="space-y-4">
                            {topTeams.map((team, index) => (
                                <li key={team.id} className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <span className="text-lg font-bold text-gray-400 w-6">{index + 1}</span>
                                        <span className="font-medium text-light-text dark:text-dark-text">{team.name}</span>
                                    </div>
                                    <span className="font-semibold text-green-400">{formatCurrency(team.revenue)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                     {/* Top Staff */}
                    <div className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
                        <h3 className="text-lg font-semibold text-light-text dark:text-dark-text mb-4">
                             {currentUser.role === UserRole.Finance ? 'Top Nhân sự' : 'Top Nhân sự theo doanh thu'}
                        </h3>
                         <ul className="space-y-3">
                            {topStaff.map((staff) => (
                                <li key={staff.id} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <img src={staff.avatar} alt={staff.name} className="w-10 h-10 rounded-full"/>
                                        <div>
                                            <p className="font-medium text-light-text dark:text-dark-text">{staff.name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{staff.email}</p>
                                        </div>
                                    </div>
                                    <span className="font-semibold text-green-400">{formatCurrency(staff.revenue)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                     {/* Top Channels */}
                    <div className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
                        <h3 className="text-lg font-semibold text-light-text dark:text-dark-text mb-4">
                            {currentUser.role === UserRole.Finance ? 'Top Kênh' : 'Top Kênh theo doanh thu'}
                        </h3>
                        <ul className="space-y-3">
                            {topChannels.map((channel, index) => (
                                <li key={channel.id} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-gray-400 w-5">{index + 1}</span>
                                        <div>
                                            <p className="font-medium text-light-text dark:text-dark-text">{channel.name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Manager: {channel.managerName}</p>
                                        </div>
                                    </div>
                                    <span className="font-semibold text-green-400">{formatCurrency(channel.revenue)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                 </div>
            </div>
        </div>
    );
};

export default Dashboard;
