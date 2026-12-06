import React from 'react';
import {
  LayoutDashboard, Map, Wifi, Users, BarChart3,
  Lightbulb, Settings, ChevronLeft, ChevronRight, Radio,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview',   label: 'Overview',         icon: LayoutDashboard },
  { id: 'campus',     label: 'Explore Campus',   icon: Map },
  { id: 'coverage',   label: 'Wi-Fi Coverage',   icon: Wifi },
  { id: 'users',      label: 'User Activity',    icon: Users },
  { id: 'load',       label: 'Network Load',     icon: BarChart3 },
  { id: 'improve',    label: 'Improve Coverage', icon: Lightbulb },
  { id: 'settings',   label: 'Settings',         icon: Settings },
];

export default function Sidebar({ activePage, setActivePage, isCollapsed, setIsCollapsed }) {
  return (
    <aside
      className="flex flex-col h-full bg-slate-900 border-r border-slate-800 transition-all duration-200 select-none flex-shrink-0 z-20 shadow-lg"
      style={{ width: isCollapsed ? 64 : 230 }}
    >
      {/* Brand Header */}
      <div className="flex items-center h-14 px-3.5 border-b border-slate-800 gap-3">
        <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-900/40">
          <Radio size={17} className="text-white" />
        </div>
        {!isCollapsed && (
          <div className="min-w-0 flex-1">
            <div className="font-bold text-white text-sm tracking-tight leading-tight flex items-center gap-1.5">
              <span>AirScape</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.2 bg-blue-500/20 text-blue-300 rounded border border-blue-500/30">v1.0</span>
            </div>
            <div className="text-[11px] text-slate-400 leading-tight">Campus Network Twin</div>
          </div>
        )}
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activePage === id;
          return (
            <button
              key={id}
              onClick={() => setActivePage(id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium
                rounded-lg transition-all duration-150 group
                ${active
                  ? 'bg-blue-600 text-white font-semibold shadow-sm shadow-blue-950/50'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }
              `}
              title={isCollapsed ? label : undefined}
            >
              <Icon
                size={17}
                className={`flex-shrink-0 transition-colors ${
                  active ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                }`}
              />
              {!isCollapsed && <span className="truncate">{label}</span>}
              {!isCollapsed && active && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Collapse Toggle */}
      <div className="border-t border-slate-800 p-2.5">
        <button
          onClick={() => setIsCollapsed((c) => !c)}
          className="w-full flex items-center justify-center p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </aside>
  );
}
