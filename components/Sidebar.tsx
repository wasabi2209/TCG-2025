import React from 'react';
import { HomeIcon, UsersIcon, YoutubeIcon, NetworkIcon, ChartBarIcon, CogIcon } from './Icons';
import { User, UserRole } from '../types';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  currentUser: User;
  onRoleChange: (role: UserRole) => void;
  menuItems: { id: string; label: string; icon: React.ReactNode; }[];
}

const SidebarLink: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <li>
    <a
      href="#"
      onClick={(e) => { e.preventDefault(); onClick(); }}
      className={`flex items-center p-2 text-base font-normal rounded-lg transition-colors duration-150
        ${isActive
          ? 'bg-primary text-white'
          : 'text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700'
        }`}
    >
      {icon}
      <span className="ml-3">{label}</span>
    </a>
  </li>
);

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, currentUser, onRoleChange, menuItems }) => {
  // Define all possible roles for the dropdown
  const availableRoles = [UserRole.CEO, UserRole.Leader, UserRole.Staff, UserRole.Finance];

  return (
    <aside className="w-64" aria-label="Sidebar">
      <div className="overflow-y-auto py-4 px-3 h-full bg-light-card dark:bg-dark-card rounded-r-lg shadow-lg flex flex-col">
        <div>
          <a href="#" className="flex items-center pl-2.5 mb-5">
            <YoutubeIcon className="h-8 w-8 mr-3 text-red-500" />
            <span className="self-center text-xl font-semibold whitespace-nowrap text-light-text dark:text-dark-text">TCG Dashboard</span>
          </a>
        </div>
        
        <div className="px-3 mb-4">
            <label htmlFor="role-select" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Current Role</label>
            <select 
                id="role-select" 
                value={currentUser.role}
                onChange={(e) => onRoleChange(e.target.value as UserRole)}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-dark dark:focus:border-primary-dark"
            >
                {availableRoles.map(role => (
                    <option key={role} value={role}>{role === 'Staff' ? 'Nhân viên' : role === 'Finance' ? 'Kế toán' : role}</option>
                ))}
            </select>
        </div>

        <ul className="space-y-2 flex-grow">
          {menuItems.map(item => (
            <SidebarLink
              key={item.id}
              icon={item.icon}
              label={item.label}
              isActive={activePage === item.id}
              onClick={() => setActivePage(item.id)}
            />
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;
