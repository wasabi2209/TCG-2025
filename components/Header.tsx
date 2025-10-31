
import React from 'react';
import { User } from '../types';
import { SunIcon, MoonIcon, ChevronDownIcon } from './Icons';

interface HeaderProps {
  pageTitle: string;
  currentUser: User;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const Header: React.FC<HeaderProps> = ({ pageTitle, currentUser, isDarkMode, toggleDarkMode }) => {
  return (
    <header className="flex justify-between items-center py-4 px-6">
      <h1 className="text-2xl font-semibold text-light-text dark:text-dark-text">{pageTitle}</h1>
      <div className="flex items-center space-x-4">
        <div className="flex space-x-2">
           {/* Filters can be added here */}
           <input type="text" placeholder="Tìm kiếm kênh, email..." className="px-4 py-2 border rounded-lg bg-light-card dark:bg-dark-card dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary"/>
           <select className="px-4 py-2 border rounded-lg bg-light-card dark:bg-dark-card dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary">
            <option>Tất cả Team</option>
            <option>Team Alpha</option>
            <option>Team Bravo</option>
           </select>
        </div>
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          {isDarkMode ? <SunIcon className="text-yellow-400" /> : <MoonIcon className="text-gray-700" />}
        </button>
        <div className="flex items-center space-x-3">
          <img className="h-10 w-10 rounded-full object-cover" src={currentUser.avatar} alt="User avatar" />
          <div>
            <p className="font-semibold text-light-text dark:text-dark-text">{currentUser.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{currentUser.role}</p>
          </div>
          <ChevronDownIcon className="text-gray-500 dark:text-gray-400"/>
        </div>
      </div>
    </header>
  );
};

export default Header;
