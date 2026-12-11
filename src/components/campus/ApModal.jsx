// Access Point Configuration and Inspector Drawer/Modal

import React, { useState, useEffect } from 'react';
import {
  X,
  Wifi,
  Power,
  Trash2,
  Copy,
  Sliders,
  Users,
  Activity,
  AlertTriangle,
  Info
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export default function ApModal({ apId, onClose }) {
  const { accessPoints, updateAccessPoint, deleteAccessPoint, addAccessPoint } = useSimulation();
  const ap = accessPoints.find((a) => a.id === apId);

  const [formData, setFormData] = useState({
    name: '',
    txPower: 20,
    channel: 6,
    maxUsers: 30,
    bandwidthMbps: 200,
    isOnline: true
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (ap) {
      setFormData({
        name: ap.name,
        txPower: ap.txPower,
        channel: ap.channel,
        maxUsers: ap.maxUsers,
        bandwidthMbps: ap.bandwidthMbps,
        isOnline: ap.isOnline
      });
    }
  }, [ap]);

  if (!ap) return null;

  const handleSave = (e) => {
    e.preventDefault();
    updateAccessPoint(ap.id, {
      name: formData.name.trim() || ap.name,
      txPower: Number(formData.txPower),
      channel: Number(formData.channel),
      maxUsers: Number(formData.maxUsers),
      bandwidthMbps: Number(formData.bandwidthMbps),
      isOnline: formData.isOnline
    });
    onClose();
  };

  const handleTogglePower = () => {
    const nextState = !formData.isOnline;
    setFormData((prev) => ({ ...prev, isOnline: nextState }));
    updateAccessPoint(ap.id, { isOnline: nextState });
  };

  const handleDuplicate = () => {
    addAccessPoint({
      name: `${ap.name} (Copy)`,
      x: ap.x + 40,
      y: ap.y + 30,
      txPower: ap.txPower,
      channel: ap.channel === 1 ? 6 : ap.channel === 6 ? 11 : 1,
      maxUsers: ap.maxUsers,
      bandwidthMbps: ap.bandwidthMbps,
      isOnline: true
    });
    onClose();
  };

  const handleDelete = () => {
    deleteAccessPoint(ap.id);
    onClose();
  };

  return (
    <div className="fixed inset-y-0 right-0 w-[90vw] max-w-[360px] sm:w-96 bg-navy-900 border-l border-navy-750 shadow-2xl z-40 flex flex-col justify-between overflow-y-auto">
      <div>
        {/* Drawer Header */}
        <div className="p-5 bg-navy-850 border-b border-navy-750 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div
              className={`p-2 rounded-xl text-white shadow-md ${
                ap.isOnline ? 'bg-cyan-600 shadow-cyan-900/50' : 'bg-slate-700'
              }`}
            >
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-xs font-bold text-cyan-400">{ap.id}</span>
                <span
                  className={`px-1.5 py-0.2 text-[10px] rounded uppercase font-semibold ${
                    ap.isOnline
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {ap.isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white truncate max-w-[180px]">
                {ap.name}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-750"
            title="Close AP Inspector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Operational Metrics Card */}
        <div className="p-5 border-b border-navy-800">
          <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
            Live Telemetry
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-navy-850 border border-navy-750">
              <span className="text-slate-400 block text-[10px]">Connected Clients</span>
              <div className="text-base font-bold text-white mt-0.5">
                {ap.metrics.connectedCount} / {ap.metrics.maxCapacity}
              </div>
              <div className="w-full bg-navy-750 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, ap.metrics.userUtilization)}%`,
                    backgroundColor: ap.metrics.statusColor
                  }}
                />
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-navy-850 border border-navy-750">
              <span className="text-slate-400 block text-[10px]">Utilization</span>
              <div
                className="text-base font-bold mt-0.5"
                style={{ color: ap.metrics.statusColor }}
              >
                {ap.metrics.utilizationPercent}%
              </div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase">
                {ap.metrics.status} Load
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-navy-850 border border-navy-750">
              <span className="text-slate-400 block text-[10px]">Offered Bandwidth</span>
              <div className="text-sm font-bold text-white mt-0.5">
                {ap.metrics.offeredBwMbps} <span className="text-[10px] font-normal text-slate-400">Mbps</span>
              </div>
              <span className="text-[10px] text-slate-400">Cap: {ap.bandwidthMbps} Mbps</span>
            </div>

            <div className="p-2.5 rounded-xl bg-navy-850 border border-navy-750">
              <span className="text-slate-400 block text-[10px]">Served Bandwidth</span>
              <div className="text-sm font-bold text-cyan-300 mt-0.5">
                {ap.metrics.servedBwMbps} <span className="text-[10px] font-normal text-slate-400">Mbps</span>
              </div>
              <span className="text-[10px] text-slate-400">Avg RSSI: {ap.metrics.averageRssi} dBm</span>
            </div>
          </div>
        </div>

        {/* Edit Configuration Form */}
        <form onSubmit={handleSave} className="p-5 space-y-4">
          <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Hardware & Radio Configuration
          </h4>

          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">AP Display Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-navy-800 border border-navy-700 text-xs text-white focus:outline-none focus:border-cyan-500"
              required
            />
          </div>

          {/* Transmit Power Slider */}
          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>Transmit Power (P_tx)</span>
              <span className="font-mono text-cyan-400 font-semibold">{formData.txPower} dBm</span>
            </div>
            <input
              type="range"
              min="10"
              max="26"
              step="1"
              value={formData.txPower}
              onChange={(e) => setFormData({ ...formData, txPower: e.target.value })}
              className="w-full accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>10 dBm (10mW)</span>
              <span>20 dBm (100mW)</span>
              <span>26 dBm (400mW)</span>
            </div>
          </div>

          {/* Wi-Fi Channel Selection */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Wi-Fi Channel</label>
            <div className="grid grid-cols-3 gap-2">
              {[1, 6, 11].map((ch) => (
                <button
                  type="button"
                  key={ch}
                  onClick={() => setFormData({ ...formData, channel: ch })}
                  className={`py-1.5 px-3 rounded-lg text-xs font-mono font-semibold border transition-all ${
                    formData.channel === ch
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                      : 'bg-navy-800 text-slate-400 border-navy-700 hover:text-white'
                  }`}
                >
                  Ch {ch}
                </button>
              ))}
            </div>
          </div>

          {/* Capacity Limits */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Max Users</label>
              <input
                type="number"
                min="5"
                max="100"
                value={formData.maxUsers}
                onChange={(e) => setFormData({ ...formData, maxUsers: e.target.value })}
                className="w-full px-3 py-1.5 rounded-xl bg-navy-800 border border-navy-700 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Bandwidth (Mbps)</label>
              <input
                type="number"
                min="50"
                max="1000"
                step="50"
                value={formData.bandwidthMbps}
                onChange={(e) => setFormData({ ...formData, bandwidthMbps: e.target.value })}
                className="w-full px-3 py-1.5 rounded-xl bg-navy-800 border border-navy-700 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
          </div>

          {/* Online/Offline Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-navy-750">
            <div className="flex items-center space-x-2">
              <Power className={`w-4 h-4 ${formData.isOnline ? 'text-emerald-400' : 'text-slate-500'}`} />
              <div>
                <span className="text-xs font-semibold text-white block">Operational Status</span>
                <span className="text-[10px] text-slate-400">
                  {formData.isOnline ? 'Broadcasting beacons' : 'Offline / Radio Disabled'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTogglePower}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                formData.isOnline
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
              }`}
            >
              {formData.isOnline ? 'Deactivate' : 'Activate'}
            </button>
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs transition-colors shadow-lg shadow-cyan-950/50"
            >
              Apply Changes
            </button>
            <button
              type="button"
              onClick={handleDuplicate}
              className="p-2 rounded-xl bg-navy-800 hover:bg-navy-750 text-slate-300 border border-navy-700 transition-colors"
              title="Duplicate AP"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Drawer Footer Actions */}
      <div className="p-4 bg-navy-850 border-t border-navy-750">
        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-200 hover:bg-rose-500/10 border border-rose-500/30 transition-colors flex items-center justify-center space-x-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Decommission Access Point</span>
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-[11px] text-rose-300 text-center font-medium">
              Confirm deletion? Connected clients will drop or handover.
            </p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-1.5 rounded-lg bg-navy-800 text-slate-300 text-xs font-medium hover:bg-navy-750"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-500 shadow"
              >
                Delete AP
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
