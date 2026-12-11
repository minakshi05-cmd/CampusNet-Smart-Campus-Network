// Virtual User Inspector Drawer
// Inspect client signal RSSI, associated AP, throughput demand, and role

import React from 'react';
import { X, User, Wifi, Activity, ArrowRightLeft, Trash2 } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export default function UserModal({ userId, onClose }) {
  const { users, accessPoints, deleteUser, setSelectedApId } = useSimulation();
  const user = users.find((u) => u.id === userId);

  if (!user) return null;

  const connectedAp = accessPoints.find((ap) => ap.id === user.connectedApId);

  return (
    <div className="fixed inset-y-0 right-0 w-[90vw] max-w-[360px] sm:w-96 bg-navy-900 border-l border-navy-750 shadow-2xl z-40 flex flex-col justify-between overflow-y-auto">
      <div>
        {/* Header */}
        <div className="p-5 bg-navy-850 border-b border-navy-750 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div
              className={`p-2 rounded-xl text-white shadow-md ${
                user.type === 'Faculty'
                  ? 'bg-purple-600'
                  : user.type === 'Staff'
                  ? 'bg-amber-600'
                  : 'bg-cyan-600'
              }`}
            >
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-xs font-bold text-cyan-400">{user.id}</span>
                <span className="px-1.5 py-0.2 text-[10px] rounded uppercase font-semibold bg-navy-750 text-slate-300">
                  {user.type}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white truncate max-w-[180px]">
                {user.name}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-750"
            title="Close User Inspector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Telemetry Details */}
        <div className="p-5 space-y-4">
          <div className="p-4 rounded-xl bg-navy-850 border border-navy-750 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Current Associated AP:</span>
              {connectedAp ? (
                <button
                  onClick={() => setSelectedApId(connectedAp.id)}
                  className="font-bold text-cyan-400 hover:underline flex items-center space-x-1"
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>{connectedAp.name} ({connectedAp.id})</span>
                </button>
              ) : (
                <span className="font-bold text-rose-400">Disconnected</span>
              )}
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Received Signal Strength:</span>
              <div className="flex items-center space-x-1.5">
                <span className="font-mono font-bold text-white">{user.rssi} dBm</span>
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: user.signalCategory.color }}
                />
              </div>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Signal Classification:</span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${user.signalCategory.badgeClass}`}
              >
                {user.signalCategory.label}
              </span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Bandwidth Demand:</span>
              <span className="font-mono font-bold text-white">{user.demandMbps} Mbps</span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Coordinates:</span>
              <span className="font-mono text-slate-300">
                X: {Math.round(user.x)}, Y: {Math.round(user.y)}
              </span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Mobility Status:</span>
              <span className="text-slate-300 font-medium">
                {user.isMoving ? 'Roaming (Active Walk)' : 'Stationary / In Building'}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-navy-800/60 border border-navy-750 text-[11px] text-slate-400 leading-relaxed">
            <span className="text-cyan-300 font-semibold block mb-1">Handover Behavior:</span>
            When this client roams into adjacent building coverage, the digital twin automatically assesses candidate APs and triggers handover once signal superiority exceeds the configured hysteresis margin.
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 bg-navy-850 border-t border-navy-750">
        <button
          onClick={() => {
            deleteUser(user.id);
            onClose();
          }}
          className="w-full py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-200 hover:bg-rose-500/10 border border-rose-500/30 transition-colors flex items-center justify-center space-x-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Remove Client from Simulation</span>
        </button>
      </div>
    </div>
  );
}
