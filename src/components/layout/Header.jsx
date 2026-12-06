import React, { useState } from 'react';
import { Save, Download, Bell, User, ShieldCheck, ChevronDown, LogOut } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import AuthModal from '../common/AuthModal';

const PAGE_TITLES = {
  overview: { title: 'Overview',         sub: 'Project summary and campus at a glance' },
  campus:   { title: 'Explore Campus',   sub: 'Interactive 3D campus and access point management' },
  coverage: { title: 'Wi-Fi Coverage',   sub: 'Signal strength heatmap and coverage analysis' },
  users:    { title: 'User Activity',    sub: 'Simulated user movement and network demand' },
  load:     { title: 'Network Load',     sub: 'Access point utilization and congestion status' },
  improve:  { title: 'Improve Coverage', sub: 'Coverage recommendations and design comparison' },
  settings: { title: 'Settings',         sub: 'Application preferences and RF propagation parameters' },
};

export default function Header({ activePage, onNavigate, onSignOut }) {
  const { kpis, networkHealth, downloadReport, exportProjectJSON } = useSimulation();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const { title, sub } = PAGE_TITLES[activePage] ?? PAGE_TITLES.overview;

  const healthColor = networkHealth.color ?? '#16a34a';
  const userName = localStorage.getItem('airscape_user_name') || 'Campus IT Administrator';
  const authMode = localStorage.getItem('airscape_auth_mode') || 'demo';

  return (
    <>
      <header className="flex items-center h-14 px-5 bg-white border-b border-slate-200 gap-4 flex-shrink-0 z-10 shadow-sm">
        {/* Page title and subtitle */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-base font-bold text-slate-900 leading-tight truncate">{title}</h1>
            <span className="hidden md:inline text-xs text-slate-400 font-normal truncate">{sub}</span>
          </div>
        </div>

        {/* Network Status Badge */}
        <div
          className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border"
          style={{
            background: `${healthColor}12`,
            borderColor: `${healthColor}35`,
            color: healthColor,
          }}
        >
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ background: healthColor }}
          />
          <span>{networkHealth.label ?? 'Healthy'}</span>
          <span className="text-slate-400 font-normal">|</span>
          <span className="font-mono">{kpis.coveragePercent}% Coverage</span>
        </div>

        {/* Global Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={exportProjectJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors shadow-2xs"
            title="Export project configuration as JSON"
          >
            <Save size={13} className="text-blue-600" />
            <span className="hidden sm:inline">Save Project</span>
          </button>
          
          <button
            onClick={downloadReport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-2xs"
            title="Download wireless planning audit report (.txt)"
          >
            <Download size={13} />
            <span className="hidden sm:inline">Export Report</span>
          </button>

          <div className="h-5 w-px bg-slate-200 mx-1" />

          {/* User / Local Session button */}
          <button
            onClick={() => setIsAuthOpen(true)}
            className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
            title="Session Info & Security Architecture"
          >
            <div className="w-6 h-6 rounded-md bg-slate-900 text-white flex items-center justify-center font-bold text-[11px]">
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className="hidden md:inline text-xs font-semibold text-slate-800 truncate max-w-[100px]">
              {userName}
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-bold hidden lg:inline">
              {authMode === 'demo' ? 'Demo' : 'Auth'}
            </span>
          </button>

          {/* Explicit Sign Out Button */}
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors"
              title="Sign Out of AirScape"
            >
              <LogOut size={15} />
            </button>
          )}
        </div>
      </header>

      {/* Auth & Architecture Modal */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}
