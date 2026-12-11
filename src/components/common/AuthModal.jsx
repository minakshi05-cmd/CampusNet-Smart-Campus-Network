import React, { useState } from 'react';
import { ShieldCheck, HardDrive, User, CheckCircle2, X, Lock, Key } from 'lucide-react';
import { Button } from './UI';

export default function AuthModal({ isOpen, onClose }) {
  const [userName, setUserName] = useState(() => {
    return localStorage.getItem('airscape_user_name') || 'Campus IT Administrator';
  });
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('airscape_user_name', userName.trim() || 'Campus IT Administrator');
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-900">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <ShieldCheck size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Session & Local Architecture</h2>
              <p className="text-[11px] text-slate-500">AirScape Standalone Engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-4 text-xs overflow-y-auto">
          {/* Architecture Badge */}
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 space-y-1">
            <div className="flex items-center gap-2">
              <HardDrive size={14} className="text-emerald-700" />
              <span className="font-bold text-xs">Local Demo Mode Active</span>
            </div>
            <p className="text-[11px] text-emerald-800/80 leading-relaxed">
              No cloud backend or remote credentials are required. All RF calculations, 3D renderings, and saved design versions are stored privately in your browser's LocalStorage.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-3.5">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Administrator Profile</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g. Lead Network Engineer"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-1.5">
              <span className="font-semibold text-slate-700 block text-[11px] uppercase tracking-wider">
                Environment Capabilities
              </span>
              <ul className="space-y-1 text-slate-600 text-[11px]">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={12} className="text-emerald-600" /> Full 3D Campus Architectural Twin
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={12} className="text-emerald-600" /> Real-time Log-Distance RF Heatmap
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={12} className="text-emerald-600" /> Dynamic AP Placement & Configuration
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={12} className="text-emerald-600" /> Design Baseline Snapshots & Comparisons
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={12} className="text-emerald-600" /> JSON Project Export & Audit Report Generation
                </li>
              </ul>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button type="submit" variant="primary" size="sm" className="flex items-center gap-1.5">
                {saved ? <CheckCircle2 size={14} /> : null}
                <span>{saved ? 'Updated' : 'Save Session'}</span>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
