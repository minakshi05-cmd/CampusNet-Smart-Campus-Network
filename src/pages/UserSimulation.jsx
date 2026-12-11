import React, { useState, useMemo } from 'react';
import {
  Play, Pause, RotateCcw, Users, Zap, Search, Signal,
  Radio, MapPin, ArrowRight, Activity, Filter, CheckCircle2, AlertTriangle, XCircle
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import Campus3D from '../components/campus/Campus3D';
import { Card, Badge, Slider, Select, KpiCard, Toggle, SignalBadge, Button } from '../components/common/UI';

const SPEED_OPTIONS = [
  { value: '0.5', label: '0.5× Slow' },
  { value: '1',   label: '1× Normal' },
  { value: '2',   label: '2× Fast' },
  { value: '4',   label: '4× Very Fast' },
];

export default function UserSimulation() {
  const {
    users, isRunning, speed, scenarioId, scenarios,
    toggleSimulation, resetSimulation, setSpeed, setScenarioId,
    kpis, setUserCount, mapLayers, setMapLayers,
    selectedUserId, setSelectedUserId, accessPoints, buildings,
  } = useSimulation();

  const [cameraReset, setCameraReset] = useState(false);
  const [targetUserCount, setTargetUserCount] = useState(users.length);
  const [tableFilter, setTableFilter] = useState('all'); // all | connected | weak | disconnected
  const [searchQuery, setSearchQuery] = useState('');

  const scenarioList = Object.values(scenarios);
  const activeScenario = scenarios[scenarioId];

  const connectedPct = users.length > 0 ? Math.round((kpis.connectedCount / users.length) * 100) : 0;

  const applyUserCount = () => setUserCount(targetUserCount);

  // Helper to determine user's current building
  const getUserBuildingName = (user) => {
    const b = buildings.find(
      (bld) => user.x >= bld.x && user.x <= bld.x + bld.width && user.y >= bld.y && user.y <= bld.y + bld.height
    );
    return b ? b.name : 'Courtyard / Walkway';
  };

  // Filtered users for table
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const isDisconnected = !u.connectedApId || u.rssi < -82;
      const isWeak = u.connectedApId && u.rssi < -67 && u.rssi >= -82;

      if (tableFilter === 'connected' && isDisconnected) return false;
      if (tableFilter === 'weak' && !isWeak) return false;
      if (tableFilter === 'disconnected' && !isDisconnected) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = u.name.toLowerCase().includes(q);
        const matchesId = u.id.toLowerCase().includes(q);
        const matchesRole = u.type.toLowerCase().includes(q);
        return matchesName || matchesId || matchesRole;
      }
      return true;
    });
  }, [users, tableFilter, searchQuery]);

  const selectedUser = users.find((u) => u.id === selectedUserId);
  const selectedAp = accessPoints.find((a) => a.id === selectedUser?.connectedApId);

  return (
    <div className="h-full flex flex-col gap-3 page-transition overflow-y-auto p-3 sm:p-4 lg:p-0 lg:pr-1">
      {/* KPI Row (Step 4 & 5 Calculations) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 flex-shrink-0">
        <KpiCard
          label="Simulated Population"
          value={kpis.totalUsers}
          icon={Users}
          color="brand"
          sub={`${activeScenario?.name ?? 'Normal Day'} Scenario`}
        />
        <KpiCard
          label="Connected Users"
          value={`${kpis.connectedCount} (${connectedPct}%)`}
          icon={Zap}
          color={connectedPct >= 90 ? 'green' : connectedPct >= 70 ? 'amber' : 'red'}
          sub="meets usable RSSI threshold"
        />
        <KpiCard
          label="Weak Signal Users"
          value={kpis.weakSignalCount}
          icon={AlertTriangle}
          color={kpis.weakSignalCount > 0 ? 'amber' : 'green'}
          sub="-67 to -82 dBm (impaired video/speed)"
        />
        <KpiCard
          label="Disconnected Clients"
          value={kpis.disconnectedCount}
          icon={XCircle}
          color={kpis.disconnectedCount > 0 ? 'red' : 'green'}
          sub="no signal or < -82 dBm threshold"
        />
      </div>

      {/* Main Simulation Viewport & Controls */}
      <div className="flex flex-col lg:flex-row gap-3 lg:min-h-[440px] flex-shrink-0">
        {/* 3D Canvas */}
        <Card padding={false} className="h-[300px] sm:h-[380px] lg:h-auto lg:flex-1 lg:min-h-[380px] relative overflow-hidden border border-slate-200">
          <Campus3D
            style={{ height: '100%', width: '100%' }}
            onUserSelect={(u) => setSelectedUserId(u.id)}
            cameraReset={cameraReset}
          />

          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 max-w-[calc(100%-1.5rem)] bg-white/95 backdrop-blur-sm text-[11px] sm:text-xs text-slate-700 px-3 sm:px-4 py-1.5 rounded-full shadow-md border border-slate-200 pointer-events-none select-none flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse flex-shrink-0" />
            <span className="truncate sm:whitespace-normal">Click any student to inspect RSSI and AP association · Moving users dynamically update load</span>
          </div>

          <button
            onClick={() => { setCameraReset(true); setTimeout(() => setCameraReset(false), 100); }}
            className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm border border-slate-200 shadow-sm rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Reset Camera
          </button>
        </Card>

        {/* Right Configuration & Scenario Panel */}
        <div className="w-full lg:w-72 grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-col gap-3 flex-shrink-0">
          {/* Active Scenario Selector */}
          <Card>
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Activity size={15} className="text-blue-600" />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Campus Scenarios</h2>
            </div>
            <div className="space-y-1.5 pt-2">
              {scenarioList.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setScenarioId(s.id)}
                  className={`w-full flex items-start gap-2.5 p-2 rounded-xl text-left transition-all border ${
                    scenarioId === s.id
                      ? 'bg-blue-50/80 border-blue-200 text-blue-900 shadow-xs'
                      : 'bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-lg leading-none mt-0.5">{s.icon}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{s.name}</div>
                    <div className="text-[10px] text-slate-500 leading-tight mt-0.5 line-clamp-2">
                      {s.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* User Count Control */}
          <Card>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Simulated Population</h2>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="number"
                min={5}
                max={150}
                value={targetUserCount}
                onChange={(e) => setTargetUserCount(parseInt(e.target.value) || 5)}
                className="w-20 text-xs font-mono font-bold border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={applyUserCount}
                className="flex-1 py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors"
              >
                Apply Count
              </button>
            </div>
            <Slider value={targetUserCount} min={10} max={100} onChange={(v) => setTargetUserCount(v)} />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
              <span>10 Users</span>
              <span>100 Users</span>
            </div>
          </Card>

          {/* Selected Client Inspector Card */}
          {selectedUser && (
            <Card className="border-blue-200 bg-blue-50/30">
              <div className="flex items-center justify-between pb-2 border-b border-blue-100">
                <span className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
                  <Signal size={13} className="text-blue-600" /> Inspected Client
                </span>
                <button
                  onClick={() => setSelectedUserId(null)}
                  className="text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-1.5 pt-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Name & ID:</span>
                  <span className="font-bold text-slate-900">{selectedUser.name} ({selectedUser.id})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Role:</span>
                  <span className="font-medium text-slate-800">{selectedUser.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Current Zone:</span>
                  <span className="font-medium text-slate-800 truncate max-w-[130px]">
                    {getUserBuildingName(selectedUser)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Associated AP:</span>
                  <span className="font-semibold text-blue-700">{selectedAp ? selectedAp.name : 'None (Offline)'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Signal (RSSI):</span>
                  <span
                    className="px-2 py-0.5 rounded text-[11px] font-bold"
                    style={{
                      background: selectedUser.signalCategory?.bgLight ?? '#f1f5f9',
                      color: selectedUser.signalCategory?.textDark ?? '#334155',
                    }}
                  >
                    {selectedUser.rssi > -100 ? `${selectedUser.rssi} dBm` : 'No Signal'} · {selectedUser.signalCategory?.label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Offered Demand:</span>
                  <span className="font-mono font-semibold text-slate-900">{selectedUser.demandMbps} Mbps</span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Simulation Controls Strip */}
      <Card className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 py-2.5 flex-shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={toggleSimulation}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
              isRunning
                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {isRunning ? <><Pause size={14} /> Pause Simulation</> : <><Play size={14} /> Start Movement</>}
          </button>

          <button
            onClick={resetSimulation}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <RotateCcw size={13} /> Reset Positions
          </button>

          <div className="h-5 w-px bg-slate-200 mx-1 hidden sm:block" />

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Speed:</span>
            <Select
              value={String(speed)}
              onChange={(v) => setSpeed(parseFloat(v))}
              options={SPEED_OPTIONS}
              className="!w-28 sm:!w-32 !py-1 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
            <span className="text-slate-600 font-medium">{isRunning ? 'Real-time Tick Engine Active' : 'Simulation Engine Paused'}</span>
          </div>

          <Toggle
            checked={mapLayers.connectionLines}
            onChange={(v) => setMapLayers((p) => ({ ...p, connectionLines: v }))}
            size="sm"
            label="Association Vectors"
          />
        </div>
      </Card>

      {/* Client Inspection Table (Step 4 Requirement) */}
      <Card className="flex flex-col gap-3 min-w-0 flex-shrink-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Simulated Client Telemetry & Association Table</h2>
            <p className="text-[11px] text-slate-500">
              Individual received signal strength (RSSI), active AP links, and demand contributions calculated by the wireless model.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-auto">
              <Search size={13} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search user..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 w-full sm:w-48"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap sm:inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
              {[
                { id: 'all', label: `All (${users.length})` },
                { id: 'connected', label: `Connected (${kpis.connectedCount})` },
                { id: 'weak', label: `Weak (${kpis.weakSignalCount})` },
                { id: 'disconnected', label: `Disconnected (${kpis.disconnectedCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setTableFilter(tab.id)}
                  className={`flex-1 sm:flex-none px-2 sm:px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                    tableFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable Table */}
        <div tabIndex={0} role="region" aria-label="Simulated client telemetry and association table" className="overflow-x-auto max-h-72 w-full">
          <table className="w-full text-left text-xs text-slate-700 min-w-[640px]">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 font-semibold sticky top-0 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2 whitespace-nowrap">User ID & Name</th>
                <th className="px-3 py-2 whitespace-nowrap">Role</th>
                <th className="px-3 py-2 whitespace-nowrap">Location Zone</th>
                <th className="px-3 py-2 whitespace-nowrap">Connected AP</th>
                <th className="px-3 py-2 whitespace-nowrap">Est. RSSI</th>
                <th className="px-3 py-2 whitespace-nowrap">Signal Status</th>
                <th className="px-3 py-2 text-right whitespace-nowrap">Demand</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-400">
                    No clients matched the selected filter or query.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const ap = accessPoints.find((a) => a.id === u.connectedApId);
                  const isSelected = selectedUserId === u.id;
                  const sig = u.signalCategory;

                  return (
                    <tr
                      key={u.id}
                      onClick={() => setSelectedUserId(u.id)}
                      className={`hover:bg-blue-50/50 cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50 border-l-2 border-blue-600' : ''
                      }`}
                    >
                      <td className="px-3 py-2">
                        <div className="font-bold text-slate-900">{u.name}</div>
                        <div className="text-[10px] font-mono text-slate-400">{u.id}</div>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          u.type === 'Student' ? 'bg-blue-100 text-blue-800' :
                          u.type === 'Faculty' ? 'bg-purple-100 text-purple-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {u.type}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {getUserBuildingName(u)}
                      </td>
                      <td className="px-3 py-2">
                        {ap ? (
                          <span className="font-medium text-blue-700 flex items-center gap-1">
                            <Radio size={11} /> {ap.name}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">None (Out of range)</span>
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono">
                        {u.rssi > -100 ? `${u.rssi} dBm` : '-'}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1"
                          style={{
                            background: sig?.bgLight ?? '#f1f5f9',
                            color: sig?.textDark ?? '#334155',
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: sig?.color }} />
                          {sig?.label ?? 'Disconnected'}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-800">
                        {u.demandMbps} Mbps
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
