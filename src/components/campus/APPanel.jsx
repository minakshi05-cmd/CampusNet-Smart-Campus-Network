import React, { useState, useEffect } from 'react';
import { X, Wifi, Trash2, Power, RotateCcw, MapPin } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import { Button, Input, Slider, Toggle, Divider, LoadBadge, ProgressBar } from '../common/UI';

const BAND_OPTIONS = [
  { value: '2.4 GHz',       label: '2.4 GHz' },
  { value: '5 GHz',         label: '5 GHz' },
  { value: '2.4/5 GHz',     label: '2.4 / 5 GHz (Dual)' },
  { value: '5 GHz (Wi-Fi 6)', label: '5 GHz (Wi-Fi 6)' },
  { value: '6 GHz (Wi-Fi 6E)', label: '6 GHz (Wi-Fi 6E)' },
];

export default function APPanel({ apId, onClose }) {
  const {
    accessPoints, updateAccessPoint, deleteAccessPoint, setSelectedApId,
  } = useSimulation();

  const ap = accessPoints.find((a) => a.id === apId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [localName, setLocalName] = useState('');

  useEffect(() => {
    if (ap) setLocalName(ap.name);
  }, [ap?.name]);

  if (!ap) return null;

  const metrics = ap.metrics ?? {};
  const util = metrics.utilizationPercent ?? 0;

  const handleNameBlur = () => {
    const trimmed = localName.trim();
    if (trimmed && trimmed !== ap.name) {
      updateAccessPoint(ap.id, { name: trimmed });
    } else {
      setLocalName(ap.name);
    }
  };

  const handleDelete = () => {
    if (confirmDelete) {
      deleteAccessPoint(ap.id);
      onClose?.();
    } else {
      setConfirmDelete(true);
    }
  };

  return (
    <div className="w-[85vw] max-w-[300px] sm:w-72 bg-white border-l border-slate-200 flex flex-col h-full shadow-xl lg:shadow-panel panel-slide-in flex-shrink-0 absolute inset-y-0 right-0 z-30 lg:static lg:z-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${ap.isOnline ? 'bg-green-500' : 'bg-slate-300'}`} />
          <span className="text-sm font-semibold text-slate-900">{ap.id}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${ap.isOnline ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
            {ap.isOnline ? 'Online' : 'Offline'}
          </span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
          <X size={15} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Basic Info */}
        <div className="p-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Name</label>
            <input
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={localName}
              onChange={(e) => setLocalName(e.target.value)}
              onBlur={handleNameBlur}
              onKeyDown={(e) => e.key === 'Enter' && handleNameBlur()}
            />
          </div>

          {/* Enable/Disable */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Power size={14} className={ap.isOnline ? 'text-green-500' : 'text-slate-400'} />
              <span className="text-sm font-medium text-slate-700">Enabled</span>
            </div>
            <Toggle
              checked={ap.isOnline}
              onChange={(v) => updateAccessPoint(ap.id, { isOnline: v })}
              size="sm"
            />
          </div>
        </div>

        <Divider />

        {/* RF Configuration */}
        <div className="p-4 space-y-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">RF Configuration</h3>

          {/* Band */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Frequency Band</label>
            <select
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={ap.band ?? '2.4/5 GHz'}
              onChange={(e) => updateAccessPoint(ap.id, { band: e.target.value })}
            >
              {BAND_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {/* Tx Power */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-500">Transmit Power</span>
              <span className="font-semibold text-slate-800">{ap.txPower} dBm</span>
            </div>
            <Slider
              value={ap.txPower}
              min={10} max={30} step={1}
              onChange={(v) => updateAccessPoint(ap.id, { txPower: v })}
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>10 dBm (low)</span><span>30 dBm (max)</span>
            </div>
          </div>

          {/* Channel */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Channel</label>
            <select
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={ap.channel ?? 6}
              onChange={(e) => updateAccessPoint(ap.id, { channel: parseInt(e.target.value) })}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 36, 40, 44, 48, 149, 153, 157, 161].map((ch) => (
                <option key={ch} value={ch}>Ch {ch}</option>
              ))}
            </select>
          </div>
        </div>

        <Divider />

        {/* Capacity */}
        <div className="p-4 space-y-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Capacity</h3>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-500">Max Users</span>
              <span className="font-semibold text-slate-800">{ap.maxUsers}</span>
            </div>
            <Slider
              value={ap.maxUsers}
              min={5} max={100} step={5}
              onChange={(v) => updateAccessPoint(ap.id, { maxUsers: v })}
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-500">Bandwidth Capacity</span>
              <span className="font-semibold text-slate-800">{ap.bandwidthMbps} Mbps</span>
            </div>
            <Slider
              value={ap.bandwidthMbps}
              min={50} max={1000} step={50}
              onChange={(v) => updateAccessPoint(ap.id, { bandwidthMbps: v })}
            />
          </div>
        </div>

        <Divider />

        {/* Live Metrics */}
        {ap.isOnline && (
          <div className="p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Live Metrics (Simulated)</h3>

            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Connected Users</span>
              <span className="font-semibold text-slate-900">{metrics.connectedCount ?? 0} / {ap.maxUsers}</span>
            </div>
            <ProgressBar value={metrics.connectedCount ?? 0} max={ap.maxUsers} />

            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Utilization</span>
              <LoadBadge status={metrics.status} />
            </div>
            <ProgressBar value={util} />
            <div className="text-right text-xs text-slate-400">{util}%</div>

            {metrics.averageRssi !== undefined && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Avg Client RSSI</span>
                <span className="font-medium text-slate-900">{metrics.averageRssi} dBm</span>
              </div>
            )}

            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Served BW</span>
              <span className="font-medium text-slate-900">{metrics.servedBwMbps ?? 0} Mbps</span>
            </div>
          </div>
        )}

        <Divider />

        {/* Position */}
        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold flex items-center gap-1.5 text-slate-700">
              <MapPin size={13} className="text-blue-600" /> AP Position & Move
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              X:{Math.round(ap.x)} Y:{Math.round(ap.y)}
            </span>
          </div>

          {/* Directional Nudge Pad */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex flex-col items-center gap-1">
            <button
              onClick={() => updateAccessPoint(ap.id, { y: Math.max(40, ap.y - 20) })}
              className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-700 hover:bg-slate-100 font-semibold"
              title="Move North"
            >
              ▲ North (-Y)
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateAccessPoint(ap.id, { x: Math.max(40, ap.x - 20) })}
                className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-700 hover:bg-slate-100 font-semibold"
                title="Move West"
              >
                ◀ West (-X)
              </button>
              <span className="text-[10px] text-slate-400 font-medium px-1">Nudge</span>
              <button
                onClick={() => updateAccessPoint(ap.id, { x: Math.min(960, ap.x + 20) })}
                className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-700 hover:bg-slate-100 font-semibold"
                title="Move East"
              >
                East (+X) ▶
              </button>
            </div>
            <button
              onClick={() => updateAccessPoint(ap.id, { y: Math.min(660, ap.y + 20) })}
              className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-700 hover:bg-slate-100 font-semibold"
              title="Move South"
            >
              ▼ South (+Y)
            </button>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-slate-100 space-y-2">
        {confirmDelete ? (
          <div className="space-y-2">
            <p className="text-xs text-red-600 font-medium text-center">Remove this access point?</p>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" className="flex-1" onClick={() => setConfirmDelete(false)}>Cancel</Button>
              <Button variant="danger" size="sm" className="flex-1" onClick={handleDelete}>
                <Trash2 size={13} /> Remove
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="danger" size="sm" className="w-full" onClick={handleDelete}>
            <Trash2 size={13} /> Remove Access Point
          </Button>
        )}
      </div>
    </div>
  );
}
