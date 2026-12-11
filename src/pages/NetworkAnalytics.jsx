// Network Analytics Page
// Comprehensive time-series charts for RSSI, AP load, handover events, bandwidth, and client quality distributions

import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Activity,
  Radio,
  ArrowRightLeft,
  Users,
  Clock,
  Filter
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { useSimulation } from '../context/SimulationContext';

export default function NetworkAnalytics() {
  const {
    timeSeriesData,
    accessPoints,
    users,
    kpis,
    simTime
  } = useSimulation();

  const [timeFilter, setTimeFilter] = useState('all'); // '1m' | '5m' | 'all'

  // Filter time-series by range
  const filteredHistory = timeSeriesData.filter((pt, idx, arr) => {
    if (timeFilter === '1m') return idx >= arr.length - 15; // ~15 samples = 30 seconds to 1 min
    if (timeFilter === '5m') return idx >= arr.length - 45;
    return true;
  });

  // Signal Quality Distribution for Pie Chart
  const signalDistribution = [
    { name: 'Excellent (>= -50 dBm)', count: users.filter((u) => u.rssi >= -50).length, color: '#10b981' },
    { name: 'Good (-60 to -50 dBm)', count: users.filter((u) => u.rssi >= -60 && u.rssi < -50).length, color: '#3b82f6' },
    { name: 'Fair (-70 to -60 dBm)', count: users.filter((u) => u.rssi >= -70 && u.rssi < -60).length, color: '#f59e0b' },
    { name: 'Weak (< -70 dBm)', count: users.filter((u) => u.connectedApId && u.rssi < -70).length, color: '#ef4444' },
    { name: 'Disconnected', count: users.filter((u) => !u.connectedApId).length, color: '#64748b' }
  ].filter((item) => item.count > 0);

  // AP Association Shares
  const apClientDistribution = accessPoints.map((ap) => ({
    name: ap.name.split(' ')[0] + ' (' + ap.id + ')',
    clients: ap.metrics.connectedCount,
    utilization: ap.metrics.utilizationPercent
  }));

  // Congestion Levels
  const congestionDistribution = [
    { name: 'Low (<50%)', value: accessPoints.filter((a) => a.isOnline && a.metrics.status === 'Low').length, color: '#10b981' },
    { name: 'Moderate (50-75%)', value: accessPoints.filter((a) => a.isOnline && a.metrics.status === 'Moderate').length, color: '#3b82f6' },
    { name: 'High (75-90%)', value: accessPoints.filter((a) => a.isOnline && a.metrics.status === 'High').length, color: '#f59e0b' },
    { name: 'Critical (>90%)', value: accessPoints.filter((a) => a.isOnline && a.metrics.status === 'Critical').length, color: '#ef4444' },
    { name: 'Offline', value: accessPoints.filter((a) => !a.isOnline).length, color: '#64748b' }
  ].filter((item) => item.value > 0);

  return (
    <div className="space-y-6 pb-8">
      {/* Top Banner with Filter */}
      <div className="p-4 sm:p-5 rounded-2xl bg-navy-900 border border-navy-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex-shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Wireless Telemetry & Performance Analytics
            </h2>
            <p className="text-xs text-slate-400">
              Real-time statistical evaluation of signal propagation, channel utilization, and throughput
            </p>
          </div>
        </div>

        {/* Time Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-navy-850 p-1.5 rounded-xl border border-navy-750 text-xs">
          <Clock className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
          <span className="text-slate-400 font-medium">History Window:</span>
          {['1m', '5m', 'all'].map((mode) => (
            <button
              key={mode}
              onClick={() => setTimeFilter(mode)}
              className={`px-3 py-1 rounded-lg font-semibold uppercase font-mono transition-all ${
                timeFilter === mode
                  ? 'bg-cyan-500 text-navy-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {mode === '1m' ? 'Last 1m' : mode === '5m' ? 'Last 5m' : 'Full Session'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid: Signal RSSI History & Bandwidth Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Avg RSSI over Time */}
        <div className="p-4 sm:p-5 rounded-2xl bg-navy-900 border border-navy-800 shadow-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Mean Campus Signal Strength (RSSI)</h3>
              <p className="text-xs text-slate-400">Time-series tracking of average client reception</p>
            </div>
            <span className="font-mono text-xs text-emerald-400 font-bold">{kpis.averageRssi} dBm</span>
          </div>

          <div className="h-64 w-full pt-2">
            {filteredHistory.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredHistory}>
                  <defs>
                    <linearGradient id="rssiGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis domain={[-90, -45]} stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgRssi"
                    name="Avg RSSI (dBm)"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fill="url(#rssiGrad)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Run the simulation to generate time-series telemetry data.
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Offered vs Served Bandwidth */}
        <div className="p-4 sm:p-5 rounded-2xl bg-navy-900 border border-navy-800 shadow-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Bandwidth Throughput: Offered vs Served</h3>
              <p className="text-xs text-slate-400">Visualizing saturation and network throttling</p>
            </div>
            <span className="font-mono text-xs text-cyan-400 font-bold">
              {kpis.totalServedBw} / {kpis.totalOfferedBw} Mbps
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            {filteredHistory.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredHistory}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line
                    type="monotone"
                    dataKey="offeredBw"
                    name="Offered Traffic (Mbps)"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="servedBw"
                    name="Served Throughput (Mbps)"
                    stroke="#06b6d4"
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Run the simulation to generate bandwidth telemetry data.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Signal Quality Breakdown & Client Connections by AP */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Signal Quality Pie Chart (1 col) */}
        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-800 shadow-xl space-y-3">
          <h3 className="text-sm font-bold text-white">Signal Quality Tier Share</h3>
          <p className="text-xs text-slate-400">Distribution of client reception categories</p>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={signalDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  innerRadius={45}
                  paddingAngle={3}
                >
                  {signalDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val, name) => [`${val} clients`, name]}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1 text-xs">
            {signalDistribution.map((item) => (
              <div key={item.name} className="flex justify-between items-center text-slate-300">
                <span className="flex items-center space-x-1.5 text-[11px]">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </span>
                <span className="font-mono font-bold text-white">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AP Client Distribution Bar Chart (2 cols) */}
        <div className="lg:col-span-2 p-4 sm:p-5 rounded-2xl bg-navy-900 border border-navy-800 shadow-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Client Distribution across AP Nodes</h3>
              <p className="text-xs text-slate-400">Detecting un-balanced AP associations</p>
            </div>
            <span className="text-xs font-mono text-cyan-400">{kpis.connectedCount} Connected</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={apClientDistribution} layout="vertical">
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={130} tickLine={false} />
                <Tooltip
                  formatter={(val) => [`${val} Clients`, 'Connected']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                />
                <Bar dataKey="clients" fill="#38bdf8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid: Handover Evolution & Congestion Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Handover Count over Time */}
        <div className="p-4 sm:p-5 rounded-2xl bg-navy-900 border border-navy-800 shadow-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Cumulative Roaming Handovers</h3>
              <p className="text-xs text-slate-400">Total client associations transferred between APs</p>
            </div>
            <span className="font-mono text-xs text-purple-400 font-bold">{kpis.handoversTotal} handovers</span>
          </div>

          <div className="h-56 w-full pt-2">
            {filteredHistory.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredHistory}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="handovers"
                    name="Handovers"
                    stroke="#c084fc"
                    fill="#c084fc20"
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Run the simulation to record handover events.
              </div>
            )}
          </div>
        </div>

        {/* Connected vs Disconnected Users over Time */}
        <div className="p-4 sm:p-5 rounded-2xl bg-navy-900 border border-navy-800 shadow-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Association Stability: Connected vs Disconnected</h3>
              <p className="text-xs text-slate-400">Verifying coverage continuity as pedestrians roam</p>
            </div>
            <span className="font-mono text-xs text-emerald-400 font-bold">{kpis.connectedCount} Connected</span>
          </div>

          <div className="h-56 w-full pt-2">
            {filteredHistory.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredHistory}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Area
                    type="monotone"
                    dataKey="connectedUsers"
                    name="Connected"
                    stackId="1"
                    stroke="#10b981"
                    fill="#10b98130"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="disconnectedUsers"
                    name="Disconnected"
                    stackId="1"
                    stroke="#ef4444"
                    fill="#ef444430"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Run the simulation to record association stability.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
