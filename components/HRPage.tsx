import React, { useMemo, useState, useRef, FormEvent } from 'react';
import { mockData } from '../data/mockData';
import { User, UserRole, ChannelStatus, Team, KPITargets } from '../types';
import { PencilIcon, TrashIcon, UploadIcon, DownloadIcon, DocumentTextIcon } from './Icons';
import Modal from './Modal';

// Helper to format currency
const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);

const getRoleColor = (role: UserRole) => {
  switch (role) {
    case UserRole.CEO: return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
    case UserRole.Leader: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    case UserRole.Staff: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    default: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
  }
};

interface HRPageProps {
    data: typeof mockData;
    onAddUser: (user: Omit<User, 'id'>) => void;
    onUpdateUser: (user: User) => void;
    onDeleteUser: (userId: string) => void;
}

const HRPage: React.FC<HRPageProps> = ({ data, onAddUser, onUpdateUser, onDeleteUser }) => {
    const { users, teams, channels, revenue } = data;
    const [isExportOpen, setIsExportOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const userStats = useMemo(() => {
        return users.map(user => {
            const assignedChannels = channels.filter(c => c.assignee_id === user.id);
            const bktChannelCount = assignedChannels.filter(c => c.status === ChannelStatus.BKT).length;
            const channelIds = assignedChannels.map(c => c.id);
            const totalRevenue = revenue
                .filter(r => channelIds.includes(r.channel_id))
                .reduce((sum, record) => sum + record.revenue_usd, 0);

            return {
                ...user,
                channelCount: assignedChannels.length,
                bktChannelCount: bktChannelCount,
                totalRevenue: totalRevenue,
                teamName: teams.find(t => t.id === user.team_id)?.name || 'N/A',
            };
        });
    }, [users, teams, channels, revenue]);
    
    const closeModal = () => {
        setEditingUser(null);
        setIsAddModalOpen(false);
    }

    // --- Import/Export Handlers ---
    const handleDownloadTemplate = () => {
        const headers = ['name', 'email', 'role', 'team_id', 'join_date'];
        const exampleRow1 = ['John Doe', 'john.doe@example.com', 'Staff', 'team-1', '2024-01-15'];
        const exampleRow2 = ['Jane Smith', 'jane.smith@example.com', 'Staff', 'team-2', '2024-02-20'];
        
        const csvContent = [ headers.join(','), exampleRow1.join(','), exampleRow2.join(',') ].join('\n');
        const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', 'nhan_su_template.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            alert(`Đã nhận tệp "${file.name}". Chức năng import sẽ xử lý tệp này để thêm nhân sự mới.\n(Đây là tính năng giả lập, dữ liệu sẽ không thay đổi)`);
        }
        if (event.target) event.target.value = '';
    };

    const handleExport = (format: 'csv' | 'excel' | 'pdf') => {
        setIsExportOpen(false);
        if (format === 'csv') {
            const headers = ['Tên nhân sự', 'Email', 'Vai trò', 'Team', 'Ngày gia nhập', 'Số kênh', 'Số kênh BKT', 'Doanh thu tổng (USD)'];
            const rows = userStats.map(u => [ `"${u.name.replace(/"/g, '""')}"`, u.email, u.role, u.teamName, u.join_date.toLocaleDateString('en-CA'), u.channelCount, u.bktChannelCount, u.totalRevenue.toFixed(0) ].join(','));
            const csvContent = [headers.join(','), ...rows].join('\n');
            const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.setAttribute('download', 'danh_sach_nhan_su.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            alert(`Chức năng export ${format.toUpperCase()} đang được phát triển.`);
        }
    };
    
    // --- Form Component ---
    const UserForm: React.FC<{ user?: User | null, teams: Team[] }> = ({ user, teams }) => {
        const [formData, setFormData] = useState({
            name: user?.name || '',
            email: user?.email || '',
            role: user?.role || UserRole.Staff,
            team_id: user?.team_id || '',
            avatar: user?.avatar || `https://i.pravatar.cc/150?u=${Date.now()}`,
            join_date: user?.join_date ? user.join_date.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            kpiRevenue: user?.kpiTargets?.revenue || 0,
            kpiBktChannels: user?.kpiTargets?.bktChannels || 0,
        });

        const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
            const { name, value } = e.target;
            setFormData(prev => ({ ...prev, [name]: value }));
        };

        const handleSubmit = (e: FormEvent) => {
            e.preventDefault();
            const kpiTargets: KPITargets = {
                revenue: Number(formData.kpiRevenue),
                bktChannels: Number(formData.kpiBktChannels),
            }
            
            const userData = {
                name: formData.name,
                email: formData.email,
                role: formData.role,
                team_id: formData.team_id,
                avatar: formData.avatar,
                join_date: new Date(formData.join_date),
                kpiTargets: (formData.role === UserRole.Staff || formData.role === UserRole.Leader) ? kpiTargets : undefined,
            };

            if (user) {
                onUpdateUser({ ...user, ...userData });
            } else {
                onAddUser(userData);
            }
            closeModal();
        };

        return (
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Họ và tên</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-dark-bg dark:border-dark-border" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-dark-bg dark:border-dark-border" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Vai trò</label>
                        <select name="role" value={formData.role} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-dark-bg dark:border-dark-border">
                            {Object.values(UserRole).map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Team</label>
                        <select name="team_id" value={formData.team_id} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-dark-bg dark:border-dark-border">
                            <option value="">Không có team</option>
                            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </div>
                </div>
                {(formData.role === UserRole.Staff || formData.role === UserRole.Leader) && (
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">KPI Doanh thu ($)</label>
                           <input type="number" name="kpiRevenue" value={formData.kpiRevenue} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-dark-bg dark:border-dark-border" />
                        </div>
                         <div>
                           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">KPI Kênh BKT</label>
                           <input type="number" name="kpiBktChannels" value={formData.kpiBktChannels} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary dark:bg-dark-bg dark:border-dark-border" />
                        </div>
                    </div>
                )}
                <div className="flex justify-end space-x-2 pt-4">
                    <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors">Lưu</button>
                </div>
            </form>
        );
    }


    return (
        <div className="p-6 space-y-6">
            <div className="bg-light-card dark:bg-dark-card p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-light-text dark:text-dark-text">Danh sách nhân sự ({users.length})</h2>
                    <div className="flex items-center space-x-2">
                        {/* Filters and actions */}
                        <input type="file" ref={fileInputRef} onChange={handleFileImport} className="hidden" accept=".csv" />
                        <button onClick={handleDownloadTemplate} className="flex items-center gap-2 px-3 py-2 border rounded-lg bg-light-card dark:bg-dark-card dark:border-dark-border hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-sm">
                            <DocumentTextIcon /> <span>Tải mẫu</span>
                        </button>
                         <button onClick={handleImportClick} className="flex items-center gap-2 px-3 py-2 border rounded-lg bg-light-card dark:bg-dark-card dark:border-dark-border hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-sm">
                            <UploadIcon /> <span>Import</span>
                        </button>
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

                        <button onClick={() => setIsAddModalOpen(true)} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors">
                            Thêm nhân sự
                        </button>
                    </div>
                </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="py-3 px-6">Nhân sự</th>
                                <th scope="col" className="py-3 px-6">Vai trò</th>
                                <th scope="col" className="py-3 px-6">Team</th>
                                <th scope="col" className="py-3 px-6">Ngày gia nhập</th>
                                <th scope="col" className="py-3 px-6">Số kênh</th>
                                <th scope="col" className="py-3 px-6">Số kênh BKT</th>
                                <th scope="col" className="py-3 px-6">Doanh thu tổng</th>
                                <th scope="col" className="py-3 px-6">Trạng thái</th>
                                <th scope="col" className="py-3 px-6 text-center">Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {userStats.map(user => (
                                <tr key={user.id} className="bg-white border-b dark:bg-dark-card dark:border-dark-border hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center space-x-3">
                                            <img className="h-10 w-10 rounded-full object-cover" src={user.avatar} alt={`${user.name} avatar`} />
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
                                                <div className="text-gray-500">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">{user.teamName}</td>
                                    <td className="py-4 px-6">{user.join_date.toLocaleDateString()}</td>
                                    <td className="py-4 px-6 text-center">{user.channelCount}</td>
                                    <td className="py-4 px-6 text-center">{user.bktChannelCount}</td>
                                    <td className="py-4 px-6 font-medium">{formatCurrency(user.totalRevenue)}</td>
                                    <td className="py-4 px-6">
                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                                            Hoạt động
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center justify-center space-x-3">
                                            <button onClick={() => setEditingUser(user)} className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-400">
                                                <PencilIcon />
                                            </button>
                                            <button onClick={(e) => { e.stopPropagation(); onDeleteUser(user.id); }} className="text-red-500 hover:text-red-700 dark:hover:text-red-400">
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
            {(isAddModalOpen || editingUser) && (
                <Modal isOpen={true} onClose={closeModal} title={editingUser ? 'Chỉnh sửa nhân sự' : 'Thêm nhân sự mới'}>
                    <UserForm user={editingUser} teams={teams} />
                </Modal>
            )}
        </div>
    );
};

export default HRPage;