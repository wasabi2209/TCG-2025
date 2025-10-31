import React, { useMemo, useState, FormEvent } from 'react';
import { mockData } from '../data/mockData';
import { NetworkType, Channel, NetworkStatus, Network, User, UserRole } from '../types';
import KPICard from './KPICard';
import { PencilIcon, TrashIcon, NetworkIcon, CheckCircleIcon, ClockIcon, XCircleIcon } from './Icons';
import Modal from './Modal';

// Helper to format currency and numbers
const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(value);

interface EnrichedNetwork extends Network {
    totalChannels: number;
    totalSubscribers: number;
    totalRevenue: number;
}

const getNetworkStatusColor = (status: NetworkStatus) => {
  switch (status) {
    case NetworkStatus.Active: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    case NetworkStatus.Stopped: return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }
};

interface NetworkPageProps {
    data: typeof mockData;
    currentUser: User;
    onAddNetwork: (network: Omit<Network, 'id'>) => void;
    onUpdateNetwork: (network: Network) => void;
    onDeleteNetwork: (networkId: string) => void;
}

const NetworkPage: React.FC<NetworkPageProps> = ({ data, currentUser, onAddNetwork, onUpdateNetwork, onDeleteNetwork }) => {
    const { networks, channels, revenue } = data;

    const [networkTypeFilter, setNetworkTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [editingNetwork, setEditingNetwork] = useState<Network | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const enrichedNetworkData = useMemo((): EnrichedNetwork[] => {
        return networks.map(network => {
            const associatedChannels = channels.filter(c => c.adsense_id === network.id);
            const totalChannels = associatedChannels.length;
            const totalSubscribers = associatedChannels.reduce((sum, c) => sum + c.subscribers, 0);
            
            const channelIds = associatedChannels.map(c => c.id);
            const totalRevenue = revenue
                .filter(r => channelIds.includes(r.channel_id))
                .reduce((sum, r) => sum + r.revenue_usd, 0);

            return {
                ...network,
                totalChannels,
                totalSubscribers,
                totalRevenue,
            };
        });
    }, [networks, channels, revenue]);

    const filteredNetworkData = useMemo(() => {
        return enrichedNetworkData.filter(network => {
            const typeMatch = networkTypeFilter === 'all' || network.type === networkTypeFilter;
            const statusMatch = statusFilter === 'all' || network.status === statusFilter;
            return typeMatch && statusMatch;
        });
    }, [enrichedNetworkData, networkTypeFilter, statusFilter]);

    const kpiStats = useMemo(() => {
        return {
            networkCount: filteredNetworkData.length,
            activeCount: filteredNetworkData.filter(n => n.status === NetworkStatus.Active).length,
            stoppedCount: filteredNetworkData.filter(n => n.status === NetworkStatus.Stopped).length,
        }
    }, [filteredNetworkData]);

    const closeModal = () => {
        setEditingNetwork(null);
        setIsAddModalOpen(false);
    };

    const NetworkForm: React.FC<{ network?: Network | null }> = ({ network }) => {
        const [formData, setFormData] = useState({
            name: network?.name || '',
            email: network?.email || '',
            type: network?.type || NetworkType.CMS,
            status: network?.status || NetworkStatus.Active,
            note: network?.note || '',
            revenue_share_percentage: network?.revenue_share_percentage || 45,
        });

        const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
            setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        };

        const handleSubmit = (e: FormEvent) => {
            e.preventDefault();
            const isPartner = formData.type === NetworkType.CMS || formData.type === NetworkType.MCN;
            
            const networkData = {
                name: formData.name,
                email: formData.email,
                type: formData.type,
                status: formData.status,
                note: formData.note,
                created_at: network?.created_at || new Date(),
                revenue_share_percentage: (isPartner && currentUser.role === UserRole.CEO) ? Number(formData.revenue_share_percentage) : network?.revenue_share_percentage,
            };

            if (network) {
                onUpdateNetwork({ ...network, ...networkData });
            } else {
                onAddNetwork(networkData);
            }
            closeModal();
        };
        
        return (
             <form onSubmit={handleSubmit} className="space-y-4">
                 <style>{`.input-style { background-color: white; border: 1px solid #D1D5DB; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; } .dark .input-style { background-color: #1f2937; border-color: #374151; color: #d1d5db; }`}</style>
                <div>
                    <label className="block text-sm font-medium">Tên Network</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full input-style" />
                </div>
                <div>
                    <label className="block text-sm font-medium">Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full input-style" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium">Loại</label>
                        <select name="type" value={formData.type} onChange={handleChange} className="mt-1 block w-full input-style">
                            {Object.values(NetworkType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Trạng thái</label>
                        <select name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full input-style">
                            {Object.values(NetworkStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>
                {(formData.type === NetworkType.CMS || formData.type === NetworkType.MCN) && currentUser.role === UserRole.CEO && (
                    <div>
                        <label className="block text-sm font-medium">Tỷ lệ Net (%)</label>
                        <input type="number" name="revenue_share_percentage" value={formData.revenue_share_percentage} min="1" max="100" onChange={handleChange} required className="mt-1 block w-full input-style" />
                    </div>
                )}
                <div>
                    <label className="block text-sm font-medium">Ghi chú</label>
                    <textarea name="note" value={formData.note} onChange={handleChange} rows={3} className="mt-1 block w-full input-style"></textarea>
                </div>
                <div className="flex justify-end space-x-2 pt-4">
                    <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">Lưu</button>
                </div>
            </form>
        )
    }

    return (
        <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KPICard title="Tổng số Network" value={formatNumber(kpiStats.networkCount)} icon={<NetworkIcon />} />
                <KPICard title="Hoạt động" value={formatNumber(kpiStats.activeCount)} icon={<CheckCircleIcon className="text-green-500"/>} />
                <KPICard title="Ngừng hợp tác" value={formatNumber(kpiStats.stoppedCount)} icon={<XCircleIcon className="text-red-500" />} />
            </div>

            <div className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
                <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                    <h2 className="text-xl font-semibold text-light-text dark:text-dark-text">Danh sách Network ({filteredNetworkData.length})</h2>
                    <div className="flex items-center space-x-2">
                        <select 
                            value={networkTypeFilter}
                            onChange={(e) => setNetworkTypeFilter(e.target.value)}
                            className="px-4 py-2 border rounded-lg bg-light-card dark:bg-dark-card dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="all">Tất cả Loại</option>
                            {Object.values(NetworkType).map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                         <select 
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-4 py-2 border rounded-lg bg-light-card dark:bg-dark-card dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="all">Tất cả Trạng thái</option>
                            {Object.values(NetworkStatus).map(status => <option key={status} value={status}>{status}</option>)}
                        </select>
                        <button onClick={() => setIsAddModalOpen(true)} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors">
                            Thêm Network
                        </button>
                    </div>
                </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="py-3 px-6">Network</th>
                                <th scope="col" className="py-3 px-6">Loại</th>
                                <th scope="col" className="py-3 px-6 text-center">Tổng kênh</th>
                                <th scope="col" className="py-3 px-6">Doanh thu tổng</th>
                                {currentUser.role === UserRole.CEO && (
                                <th scope="col" className="py-3 px-6">Tỷ lệ Net (%)</th>
                                )}
                                <th scope="col" className="py-3 px-6">Trạng thái</th>
                                <th scope="col" className="py-3 px-6 text-center">Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredNetworkData.map(network => (
                                <tr key={network.id} className="bg-white border-b dark:bg-dark-card dark:border-dark-border hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="py-4 px-6">
                                        <div className="font-medium text-gray-900 dark:text-white">{network.name}</div>
                                        <div className="text-sm text-gray-500">{network.id}</div>
                                    </td>
                                    <td className="py-4 px-6">{network.type}</td>
                                    <td className="py-4 px-6 text-center">{network.totalChannels}</td>
                                    <td className="py-4 px-6 font-medium">{formatCurrency(network.totalRevenue)}</td>
                                    {currentUser.role === UserRole.CEO && (
                                    <td className="py-4 px-6 font-medium">
                                        {network.type === NetworkType.Adsense ? '55%' : (network.revenue_share_percentage ? `${network.revenue_share_percentage}%` : 'N/A')}
                                    </td>
                                    )}
                                    <td className="py-4 px-6">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getNetworkStatusColor(network.status)}`}>
                                            {network.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center justify-center space-x-3">
                                            <button onClick={() => setEditingNetwork(network)} className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-400">
                                                <PencilIcon />
                                            </button>
                                            <button onClick={(e) => { e.stopPropagation(); onDeleteNetwork(network.id); }} className="text-red-500 hover:text-red-700 dark:hover:text-red-400">
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
            </div>
             {(isAddModalOpen || editingNetwork) && (
                <Modal isOpen={true} onClose={closeModal} title={editingNetwork ? 'Chỉnh sửa Network' : 'Thêm Network mới'}>
                    <NetworkForm network={editingNetwork} />
                </Modal>
            )}
        </div>
    );
};

export default NetworkPage;