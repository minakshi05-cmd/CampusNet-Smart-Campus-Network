import React, { useEffect } from 'react';
import {
  LayoutDashboard, Map, Wifi, Users, BarChart3,
  Lightbulb, Settings, ChevronLeft, ChevronRight, Radio, X,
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

export default function Sidebar({
  activePage,
  setActivePage,
  isCollapsed,
  setIsCollapsed,
  isMobileOpen = false,
  setIsMobileOpen,
}) {
  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsMobileOpen?.(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, setIsMobileOpen]);

  const handleSelectPage = (id) => {
    setActivePage(id);
    setIsMobileOpen?.(false);
  };

  return (
    <>
      {/* Mobile / Tablet Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] z-40 lg:hidden transition-opacity"
          onClick={() => setIsMobileOpen?.(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="campusnet-sidebar"
        aria-label="Primary navigation"
        className={`
          fixed inset-y-0 left-0 z-50 lg:static lg:z-20
          flex flex-col h-full bg-slate-900 border-r border-slate-800
          transition-all duration-200 select-none flex-shrink-0 shadow-lg
          w-60 lg:w-[var(--sidebar-w)]
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{ '--sidebar-w': `${isCollapsed ? 64 : 230}px` }}
      >
        {/* Brand Header */}
        <div className="flex items-center h-14 px-3.5 border-b border-slate-800 gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-900/40">
            <Radio size={17} className="text-white" />
          </div>
          <div className={`min-w-0 flex-1 ${isCollapsed ? 'lg:hidden' : ''}`}>
            <div className="font-bold text-white text-sm tracking-tight leading-tight flex items-center gap-1.5">
              <span>AirScape</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.2 bg-blue-500/20 text-blue-300 rounded border border-blue-500/30">v1.0</span>
            </div>
            <div className="text-[11px] text-slate-400 leading-tight">Campus Network Twin</div>
          </div>
          <button
            type="button"
            onClick={() => setIsMobileOpen?.(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                onClick={() => handleSelectPage(id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 text-sm lg:text-xs font-medium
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
                <span className={`truncate ${isCollapsed ? 'lg:hidden' : ''}`}>{label}</span>
                {active && (
                  <div className={`ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-sm ${isCollapsed ? 'lg:hidden' : ''}`} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer / Collapse Toggle (Desktop only) */}
        <div className="hidden lg:block border-t border-slate-800 p-2.5">
          <button
            onClick={() => setIsCollapsed((c) => !c)}
            className="w-full flex items-center justify-center p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </aside>
    </>
  );
}
