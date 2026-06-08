import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Box, Leaf, GitCompare } from 'lucide-react';

const tabs = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/model', label: 'Model', icon: Box },
  { to: '/plants', label: 'Plants', icon: Leaf },
  { to: '/combo', label: 'Combo', icon: GitCompare },
];

function MobileTabBar() {
  const { pathname } = useLocation();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700/60 shadow-lg">
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const isActive = pathname === tab.to;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-150 ${
                isActive
                  ? 'text-pink-500 dark:text-pink-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon size={20} />
              <span className="text-[10px] mt-1 font-medium">{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export default MobileTabBar;
