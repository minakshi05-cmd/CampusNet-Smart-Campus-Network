import React, { useState } from 'react';
import {
  Wifi, Users, BarChart3, Lightbulb, Map, Plus, RefreshCw,
  AlertTriangle, CheckCircle, TrendingUp, Zap,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import Campus3D from '../components/campus/Campus3D';
import { KpiCard, Card, Button, CoverageLegend, LoadBadge, ProgressBar, SignalBadge } from '../components/common/UI';

export default function Overview({ onNavigate }) {
  const {
    kpis, networkHealth, evaluatedAPs, isRunning,
    toggleSimulation, resetSimulation, scenarioId,
    setSelectedApId, setSelectedBuildingId, setSelectedUserId,
    buildings,
  } = useSimulation();
  const accessPoints = useSimulation().accessPoints;

  const [cameraReset, setCameraReset] = useState(false);

  const handleBuildingSelect = (b) => { setSelectedBuildingId(b.id); };
  const handleAPSelect       = (ap) => { setSelectedApId(ap.id); onNavigate('campus'); };
  const handleUserSelect     = (u)  => { setSelectedUserId(u.id); };

  const overloadedAPs = accessPoints.filter((ap) => ap.metrics?.isOverloaded);

  return (
    <div className="lg:h-full flex flex-col gap-4 page-transition">
      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 flex-shrink-0">
        <KpiCard
          label="Active APs"
          value={`${kpis.onlineAps}/${kpis.totalAps}`}
          sub="access points online"
          icon={Wifi}
          color={kpis.onlineAps === kpis.totalAps ? 'brand' : 'amber'}
        />
        <KpiCard
          label="Simulated Users"
          value={kpis.totalUsers}
          sub={`${kpis.connectedCount} connected`}
          icon={Users}
          color="brand"
        />
        <KpiCard
          label="Est. Coverage"
          value={`${kpis.coveragePercent}%`}
          sub="simulated estimate"
          icon={Zap}
          color={kpis.coveragePercent >= 80 ? 'green' : kpis.coveragePercent >= 60 ? 'amber' : 'red'}
        />
        <KpiCard
          label="Network Load"
          value={`${kpis.averageUtilization}%`}
          sub={`${kpis.overloadedApCount} APs overloaded`}
          icon={BarChart3}
          color={kpis.overloadedApCount > 0 ? 'red' : 'green'}
        />
        <div className="col-span-2 sm:col-span-1">
          <KpiCard
            label="Weak / Disconnected"
            value={kpis.disconnectedCount}
            sub={`${kpis.weakSignalCount} with weak signal`}
            icon={AlertTriangle}
            color={kpis.disconnectedCount > 0 ? 'amber' : 'green'}
          />
        </div>
      </div>

      {/* Main content: 3D view + side panel */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-4">
        {/* 3D Campus (main) */}
        <div className="flex-1 min-w-0 flex flex-col gap-3">
          <Card padding={false} className="h-[300px] sm:h-[380px] lg:h-auto lg:flex-1 lg:min-h-0 overflow-hidden relative">
            <Campus3D
              style={{ height: '100%' }}
              onBuildingSelect={handleBuildingSelect}
              onAPSelect={handleAPSelect}
              onUserSelect={handleUserSelect}
              cameraReset={cameraReset}
            />

            {/* Camera hint overlay */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[calc(100%-1.5rem)] truncate bg-white/90 backdrop-blur-sm text-[11px] sm:text-xs text-slate-500 px-3 py-1.5 rounded-full shadow-panel border border-slate-100 pointer-events-none select-none">
              <span className="hidden sm:inline">Drag to rotate · Scroll to zoom · Click an object to inspect</span>
              <span className="sm:hidden">Drag to rotate · Pinch to zoom · Tap object</span>
            </div>

            {/* Overlay controls */}
            <div className="absolute top-3 right-3 flex flex-col gap-2">
              <button
                onClick={() => { setCameraReset(true); setTimeout(() => setCameraReset(false), 100); }}
                className="bg-white/90 backdrop-blur-sm border border-slate-200 shadow-panel rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-slate-600 hover:bg-white transition-colors"
              >
                Reset Camera
              </button>
              <button
                onClick={() => onNavigate('campus')}
                className="bg-brand-600 text-white rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium hover:bg-brand-700 transition-colors"
              >
                Open Editor
              </button>
            </div>
          </Card>

          {/* Quick simulation controls */}
          <Card className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 py-3 flex-shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={toggleSimulation}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  isRunning
                    ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                    : 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`} />
                {isRunning ? 'Pause Simulation' : 'Start Simulation'}
              </button>
              <button
                onClick={resetSimulation}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <RefreshCw size={12} /> Reset
              </button>
            </div>
            <div className="text-xs text-slate-500">
              Simulation: <span className="font-medium text-slate-700">{isRunning ? 'Running' : 'Paused'}</span>
            </div>
            <div className="sm:ml-auto flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => onNavigate('coverage')}>
                <Wifi size={13} /> View Coverage
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onNavigate('improve')}>
                <Lightbulb size={13} /> Improve Coverage
              </Button>
            </div>
          </Card>
        </div>

        {/* Right side panel */}
        <div className="w-full lg:w-64 grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-col gap-3 flex-shrink-0">
          {/* Network health */}
          <Card className="flex-shrink-0">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Network Status</h3>
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-bold flex-shrink-0"
                style={{ background: networkHealth.color }}
              >
                {networkHealth.score}
              </div>
              <div>
                <div className="font-semibold text-slate-900 text-sm">{networkHealth.label}</div>
                <div className="text-xs text-slate-500">Health Score</div>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{networkHealth.reason}</p>
          </Card>

          {/* AP List */}
          <Card padding={false} className="md:row-span-2 lg:row-span-1 lg:flex-1 min-h-0 overflow-hidden flex flex-col max-h-72 md:max-h-none">
            <div className="px-4 py-3 border-b border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Access Points</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              {accessPoints.map((ap) => (
                <button
                  key={ap.id}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 text-left border-b border-slate-50 last:border-0 transition-colors"
                  onClick={() => { onNavigate('campus'); setTimeout(() => setSelectedApId(ap.id), 50); }}
                >
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ap.isOnline ? 'bg-green-500' : 'bg-slate-300'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-slate-800 truncate">{ap.name}</div>
                    <div className="text-[10px] text-slate-400">{ap.id} · {ap.metrics?.connectedCount ?? 0} users</div>
                  </div>
                  <LoadBadge status={ap.metrics?.status} />
                </button>
              ))}
            </div>
            <div className="p-3 border-t border-slate-100">
              <Button variant="secondary" size="sm" className="w-full" onClick={() => onNavigate('campus')}>
                <Plus size={13} /> Add Access Point
              </Button>
            </div>
          </Card>

          {/* Coverage Legend */}
          <Card className="flex-shrink-0">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Coverage Legend</h3>
            <CoverageLegend />
            <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
              Values are simulated estimates based on the Log-Distance Path Loss model.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
