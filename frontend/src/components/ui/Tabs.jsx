import React, { useRef, useState, useEffect } from 'react';

const variants = {
  default: {
    container: 'bg-gray-900 border border-gray-800 rounded-xl p-1',
    tab: 'rounded-lg',
    active: 'bg-blue-600 text-white shadow-sm',
    inactive: 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50',
  },
  underline: {
    container: 'border-b border-gray-800',
    tab: 'rounded-t-lg border-b-2 -mb-px',
    active: 'border-blue-500 text-blue-400',
    inactive: 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600',
  },
  pills: {
    container: 'gap-2',
    tab: 'rounded-full',
    active: 'bg-blue-600/20 text-blue-300 border border-blue-500/30',
    inactive: 'text-gray-400 hover:bg-gray-800 border border-transparent',
  },
};

const Tabs = ({ 
  tabs, 
  active, 
  onChange, 
  className = '',
  variant = 'default',
  fullWidth = false,
}) => {
  const tabsRef = useRef([]);
  const [indicatorStyle, setIndicatorStyle] = useState({});
  const style = variants[variant] || variants.default;

  // Update indicator position for default variant
  useEffect(() => {
    if (variant !== 'default') return;
    const activeIndex = tabs.findIndex(t => t.value === active);
    const activeTab = tabsRef.current[activeIndex];
    if (activeTab) {
      setIndicatorStyle({
        left: activeTab.offsetLeft,
        width: activeTab.offsetWidth,
      });
    }
  }, [active, tabs, variant]);

  return (
    <div 
      className={`flex ${fullWidth ? '' : 'inline-flex'} overflow-x-auto scrollbar-hide ${style.container} ${className}`} 
      role="tablist"
      aria-label="Tabs"
    >
      {tabs.map((tab, idx) => {
        const isActive = active === tab.value;
        return (
          <button
            key={tab.value}
            ref={el => tabsRef.current[idx] = el}
            type="button"
            onClick={() => onChange(tab.value)}
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.value}`}
            tabIndex={isActive ? 0 : -1}
            className={`
              px-4 py-2.5 text-sm font-medium whitespace-nowrap 
              transition-all duration-150 ease-out
              focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50
              ${fullWidth ? 'flex-1' : ''}
              ${style.tab}
              ${isActive ? style.active : style.inactive}
            `}
          >
            <span className="flex items-center justify-center gap-2">
              {tab.icon && <span>{tab.icon}</span>}
              {tab.label}
              {tab.count !== undefined && (
                <span className={`ml-1.5 px-1.5 py-0.5 text-xs rounded-full ${isActive ? 'bg-white/20' : 'bg-gray-700'}`}>
                  {tab.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export const TabPanel = ({ id, active, children }) => (
  <div
    id={`tabpanel-${id}`}
    role="tabpanel"
    aria-labelledby={`tab-${id}`}
    hidden={!active}
    className={active ? 'animate-in fade-in duration-200' : ''}
  >
    {active && children}
  </div>
);

export default Tabs;
