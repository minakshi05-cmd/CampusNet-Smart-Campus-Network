import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, RefreshCw, Zap, Wifi, Radio, Filter, Layers, Info } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import Campus3D from '../components/campus/Campus3D';
import { Card, Toggle, CoverageLegend, KpiCard, Slider } from '../components/common/UI';

export default function SignalHeatmap() {
  const {
    accessPoints, mapLayers, setMapLayers,
    heatmapOpacity, setHeatmapOpacity,
    coverageGrid, coveragePercent, radioConfig,
    setSelectedApId, selectedApId, kpis,
  } = useSimulation();

  const [cameraReset, setCameraReset] = useState(false);
  const [filterApId, setFilterApId] = useState('all');

  // Ensure heatmap is active on the Wi-Fi Coverage page
  useEffect(() => {
    setMapLayers((p) => ({ ...p, heatmap: true }));
  }, [setMapLayers]);

  const totalPoints   = coverageGrid.length;
  const strongPts     = coverageGrid.filter((p) => p.rssi >= -60).length;
  const moderatePts   = coverageGrid.filter((p) => p.rssi >= -67 && p.rssi < -60).length;
  const weakPts       = coverageGrid.filter((p) => p.rssi >= -75 && p.rssi < -67).length;
  const veryWeakPts   = coverageGrid.filter((p) => p.rssi >= -82 && p.rssi < -75).length;
  const uncoveredPts  = coverageGrid.filter((p) => p.rssi < -82).length;

  const pct = (n) => totalPoints > 0 ? Math.round((n / totalPoints) * 100) : 0;

  const handleAPSelect = (ap) => {
    setSelectedApId(ap.id);
    setFilterApId(ap.id);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4 page-transition overflow-y-auto lg:overflow-hidden p-3 sm:p-4 lg:p-0">
      {/* Main 3D Heatmap Canvas */}
      <div className="min-w-0 flex flex-col gap-3 flex-shrink-0 lg:flex-1 lg:h-full">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 flex-shrink-0">
          <KpiCard
            label="Estimated Coverage"
            value={`${coveragePercent}%`}
            sub="footprint ≥ -82 dBm"
            icon={Zap}
            color={coveragePercent >= 80 ? 'green' : coveragePercent >= 60 ? 'amber' : 'red'}
          />
          <KpiCard
            label="Strong (Green)"
            value={`${pct(strongPts)}%`}
            sub="≥ -60 dBm (high speed)"
            icon={Wifi}
            color="green"
          />
          <KpiCard
            label="Moderate (Yellow)"
            value={`${pct(moderatePts)}%`}
            sub="-60 to -67 dBm"
            icon={Wifi}
            color="amber"
          />
          <KpiCard
            label="Weak & Dead Zones"
            value={`${pct(weakPts + veryWeakPts + uncoveredPts)}%`}
            sub={`${pct(uncoveredPts)}% completely uncovered`}
            icon={Wifi}
            color={pct(weakPts + veryWeakPts + uncoveredPts) > 15 ? 'red' : 'green'}
          />
        </div>

        {/* 3D Canvas Card */}
        <Card padding={false} className="h-[300px] sm:h-[380px] lg:h-auto lg:flex-1 lg:min-h-[420px] relative overflow-hidden border border-slate-200">
          <Campus3D
            style={{ height: '100%', width: '100%' }}
            onAPSelect={handleAPSelect}
            cameraReset={cameraReset}
            activeFilterApId={filterApId}
          />

          {/* Interactive Hint Banner */}
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 max-w-[calc(100%-1.5rem)] bg-white/95 backdrop-blur-sm text-[11px] sm:text-xs text-slate-700 px-3 sm:px-4 py-1.5 rounded-full shadow-md border border-slate-200 pointer-events-none select-none flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse flex-shrink-0" />
            <span className="truncate sm:whitespace-normal">Continuous Log-Distance Path Loss Heatmap · Click any AP or rooftop to inspect</span>
          </div>

          {/* Reset Camera Button */}
          <button
            onClick={() => { setCameraReset(true); setTimeout(() => setCameraReset(false), 100); }}
            className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm border border-slate-200 shadow-sm rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5 z-10"
          >
            <RefreshCw size={13} className="text-slate-500" />
            <span>Reset Camera</span>
          </button>
        </Card>
      </div>

      {/* Right Controls & Analysis Panel */}
      <div className="w-full lg:w-80 grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-col gap-3 flex-shrink-0 lg:overflow-y-auto">
        {/* Coverage Filter & Controls */}
        <Card>
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <Filter size={15} className="text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Heatmap Coverage Filter</h2>
          </div>
          <div className="space-y-3 pt-3">
            <div>
              <label className="text-xs text-slate-600 font-medium block mb-1.5">View Coverage Area</label>
              <select
                value={filterApId}
                onChange={(e) => {
                  setFilterApId(e.target.value);
                  if (e.target.value !== 'all') setSelectedApId(e.target.value);
                }}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-blue-500"
              >
                <option value="all">Composite (All Active APs)</option>
                {accessPoints.map((ap) => (
                  <option key={ap.id} value={ap.id}>
                    {ap.name} ({ap.isOnline ? `${ap.band} · ${ap.txPower}dBm` : 'Offline'})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600 font-medium">Show Heatmap Overlay</span>
              <Toggle
                checked={mapLayers.heatmap}
                onChange={(v) => setMapLayers((p) => ({ ...p, heatmap: v }))}
                size="sm"
              />
            </div>

            {mapLayers.heatmap && (
              <div>
                <div className="flex justify-between text-xs text-slate-600 font-medium mb-1">
                  <span>Overlay Opacity</span>
                  <span className="font-mono">{Math.round(heatmapOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={heatmapOpacity}
                  onChange={(e) => setHeatmapOpacity(parseFloat(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            )}
          </div>
        </Card>

        {/* Signal Classification Legend */}
        <Card>
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <Layers size={15} className="text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Signal Strength Legend</h2>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-green-600 flex-shrink-0" />
                <span className="font-medium text-slate-700">Strong (Green)</span>
              </div>
              <span className="text-slate-500 font-mono">≥ -60 dBm ({pct(strongPts)}%)</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-yellow-500 flex-shrink-0" />
                <span className="font-medium text-slate-700">Moderate (Yellow)</span>
              </div>
              <span className="text-slate-500 font-mono">-60 to -67 dBm ({pct(moderatePts)}%)</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-orange-500 flex-shrink-0" />
                <span className="font-medium text-slate-700">Weak (Orange)</span>
              </div>
              <span className="text-slate-500 font-mono">-67 to -75 dBm ({pct(weakPts)}%)</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-red-500 flex-shrink-0" />
                <span className="font-medium text-slate-700">Very Weak (Red)</span>
              </div>
              <span className="text-slate-500 font-mono">-75 to -82 dBm ({pct(veryWeakPts)}%)</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-slate-400 flex-shrink-0" />
                <span className="font-medium text-slate-700">Uncovered (Grey)</span>
              </div>
              <span className="text-slate-500 font-mono">&lt; -82 dBm ({pct(uncoveredPts)}%)</span>
            </div>
          </div>
        </Card>

        {/* Signal Quality Guide (Step 9.C) */}
        <Card>
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <Info size={15} className="text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Signal Quality Guide</h2>
          </div>
          <div className="mt-2.5 space-y-2 text-[11px] leading-relaxed text-slate-600">
            <div>
              <span className="font-bold text-emerald-700">Strong (≥ -60 dBm):</span> Generally suitable for everyday browsing, online learning, and HD video calls, subject to AP capacity and channel interference.
            </div>
            <div>
              <span className="font-bold text-amber-700">Moderate (-60 to -67 dBm):</span> Generally suitable for ordinary campus connectivity, but performance may fluctuate with congestion and interference.
            </div>
            <div>
              <span className="font-bold text-orange-700">Weak (-67 to -75 dBm):</span> Connections may become slower or less reliable, especially for real-time video calls and streaming.
            </div>
            <div>
              <span className="font-bold text-red-700">Very Weak (-75 to -82 dBm):</span> Users may experience packet loss, high latency, or frequent connection drops.
            </div>
            <div>
              <span className="font-bold text-slate-700">Uncovered (&lt; -82 dBm):</span> No eligible access point meets the configured minimum usable threshold at this location.
            </div>
            <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 italic">
              <strong>Planning Disclaimer:</strong> Signal strength alone does not guarantee throughput. Actual user experience also depends on AP capacity, concurrent clients, wall materials, and backhaul bandwidth.
            </div>
          </div>
        </Card>

        {/* Physical Propagation Parameters */}
        <Card>
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Radio size={14} className="text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Model Calibration</h2>
          </div>
          <div className="space-y-1.5 text-xs pt-2">
            <div className="flex justify-between text-slate-600">
              <span>Path Loss Exponent (n)</span>
              <span className="font-mono font-bold text-slate-900">{radioConfig.pathLossExponent}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Wall Attenuation Loss</span>
              <span className="font-mono font-bold text-slate-900">{radioConfig.wallAttenuationDefault} dB</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Min. Usable Threshold</span>
              <span className="font-mono font-bold text-slate-900">{radioConfig.minRssiThreshold} dBm</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Sampled Points</span>
              <span className="font-mono font-bold text-slate-900">{totalPoints} cells</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
