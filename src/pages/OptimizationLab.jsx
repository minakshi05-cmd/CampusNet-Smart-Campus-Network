import React, { useState } from 'react';
import {
  Sliders,
  Sparkles,
  BookmarkPlus,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Trash2,
  Layers,
  Wifi,
  Radio,
  FileCheck,
  Zap,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { Card, Button, Badge, KpiCard, EmptyState } from '../components/common/UI';

export default function OptimizationLab({ onNavigate }) {
  const {
    accessPoints,
    users,
    kpis,
    networkHealth,
    savedDesigns,
    saveDesign,
    loadDesign,
    deleteDesign,
    baselineSnapshot,
    captureBaseline,
    restoreBaseline,
    addAccessPoint,
    updateAccessPoint,
  } = useSimulation();

  const [newDesignName, setNewDesignName] = useState('');
  const [newDesignDesc, setNewDesignDesc] = useState('');
  const [appliedRecs, setAppliedRecs] = useState({});

  // ─── Rule-Based Recommendation Engine ────────────────────────────────────
  const recommendations = [];

  // Rule 1: Check for Overloaded APs
  const overloadedAps = accessPoints.filter((ap) => ap.metrics?.isOverloaded && ap.isOnline);
  overloadedAps.forEach((ap) => {
    recommendations.push({
      id: `rec-overload-${ap.id}`,
      severity: 'critical',
      targetApId: ap.id,
      title: `Relieve Congestion on ${ap.name} (${ap.id})`,
      problem: `Access Point ${ap.id} is operating at ${ap.metrics.utilizationPercent}% utilization with ${ap.metrics.connectedCount} connected clients.`,
      evidence: `Offered traffic is ${ap.metrics.offeredBwMbps} Mbps against capacity of ${ap.bandwidthMbps} Mbps. Clients risk latency buffering.`,
      proposedAction: `Deploy a secondary high-capacity AP node nearby on an orthogonal channel (Ch ${ap.channel === 1 ? 6 : ap.channel === 6 ? 11 : 1}) to distribute user load.`,
      expectedBenefit: `Cuts peak AP utilization by 40-50% and eliminates client throttling.`,
      limitations: `Requires an available ethernet drop and physical wall/ceiling mounting.`,
      actionLabel: 'Deploy Relief AP',
      actionType: 'deploy_relief',
      actionPayload: {
        x: Math.min(900, ap.x + 80),
        y: Math.min(650, ap.y + 60),
        name: `${ap.name} Aux`,
        txPower: 18,
        channel: ap.channel === 1 ? 6 : ap.channel === 6 ? 11 : 1,
        band: '5 GHz',
        bandwidthMbps: 450,
      },
    });
  });

  // Rule 2: Check for Disconnected or Weak Signal Clusters
  const weakAndVeryWeakCount = (kpis.weakSignalCount ?? 0) + (kpis.veryWeakSignalCount ?? 0);
  const disconnectedCount = kpis.disconnectedCount ?? 0;
  if (weakAndVeryWeakCount + disconnectedCount > 0) {
    recommendations.push({
      id: 'rec-coverage-boost',
      severity: 'warning',
      title: `Compensate for Peripheral Signal Dropoff (${weakAndVeryWeakCount + disconnectedCount} Affected Clients)`,
      problem: `${weakAndVeryWeakCount} users receive degraded/weak signal (< -67 dBm) and ${disconnectedCount} users are disconnected.`,
      evidence: `Average campus RSSI is currently ${kpis.averageRssi} dBm with estimated coverage at ${kpis.coveragePercent}%.`,
      proposedAction: `Increment radio transmit power (+3 dBm) across all online access points to penetrate exterior building partitions.`,
      expectedBenefit: `Expands RF cell radii and elevates edge clients out of weak coverage zones.`,
      limitations: `Higher transmit power increases co-channel interference if adjacent APs share overlapping channels.`,
      actionLabel: 'Boost AP Transmit Power (+3 dBm)',
      actionType: 'boost_power',
    });
  }

  // Rule 3: Offline APs detected
  const offlineAps = accessPoints.filter((ap) => !ap.isOnline);
  offlineAps.forEach((ap) => {
    recommendations.push({
      id: `rec-offline-${ap.id}`,
      severity: 'warning',
      targetApId: ap.id,
      title: `Reactivate Offline Hardware: ${ap.name} (${ap.id})`,
      problem: `${ap.name} (${ap.id}) radio hardware is currently powered down.`,
      evidence: `Zero active beacons. Clients in this campus sector must associate with distant APs through building exterior walls.`,
      proposedAction: `Re-activate radio broadcaster on ${ap.id}.`,
      expectedBenefit: `Instantly restores local high-speed coverage for up to ${ap.maxUsers} clients.`,
      limitations: `Ensure channel allocation does not conflict with adjacent operational APs.`,
      actionLabel: 'Reactivate AP Radio',
      actionType: 'activate_ap',
      actionPayload: { id: ap.id },
    });
  });

  // Execute recommendation
  const handleApplyRecommendation = (rec) => {
    if (rec.actionType === 'deploy_relief') {
      addAccessPoint(rec.actionPayload);
    } else if (rec.actionType === 'boost_power') {
      accessPoints.forEach((ap) => {
        if (ap.isOnline) {
          updateAccessPoint(ap.id, { txPower: Math.min(24, ap.txPower + 3) });
        }
      });
    } else if (rec.actionType === 'activate_ap') {
      updateAccessPoint(rec.actionPayload.id, { isOnline: true });
    }
    setAppliedRecs({ ...appliedRecs, [rec.id]: true });
  };

  const handleSaveDesign = (e) => {
    e.preventDefault();
    if (!newDesignName.trim()) return;
    saveDesign(newDesignName, newDesignDesc);
    setNewDesignName('');
    setNewDesignDesc('');
  };

  return (
    <div className="space-y-5 page-transition">
      {/* Top Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5 min-w-0">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-100 flex-shrink-0">
            <Sliders className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-slate-900 tracking-tight">
              Coverage Improvement & Design Comparison
            </h1>
            <p className="text-xs text-slate-500">
              Evaluate what-if infrastructure scenarios, capture design baselines, and test rule-based RF optimizations.
            </p>
          </div>
        </div>

        {/* Baseline Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={captureBaseline}
            className="flex items-center gap-1.5"
          >
            <BookmarkPlus size={14} />
            <span>Capture Baseline Snapshot</span>
          </Button>

          {baselineSnapshot && (
            <Button
              variant="secondary"
              size="sm"
              onClick={restoreBaseline}
              className="flex items-center gap-1.5"
              title="Restore AP layout to captured baseline"
            >
              <RotateCcw size={14} />
              <span>Restore Baseline</span>
            </Button>
          )}
        </div>
      </div>

      {/* Before-and-After Comparison Scorecard */}
      <Card className="min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
          <div className="flex items-center space-x-2">
            <FileCheck className="w-4 h-4 text-brand-600 flex-shrink-0" />
            <h2 className="text-sm font-bold text-slate-900">Before-and-After Design Comparison</h2>
          </div>
          <span className="text-xs text-slate-500">
            {baselineSnapshot
              ? `Baseline Captured at ${new Date(baselineSnapshot.capturedAt).toLocaleTimeString()}`
              : 'No baseline snapshot captured yet. Click "Capture Baseline" to compare!'}
          </span>
        </div>

        <div tabIndex={0} role="region" aria-label="Before and after design comparison table" className="overflow-x-auto pt-3">
          <table className="w-full text-left border-collapse text-xs min-w-[520px]">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-2.5 px-3 whitespace-nowrap">Network Metric</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Baseline State</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Current Active Design</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Calculated Variance (Delta)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {/* Metric 1: Avg RSSI */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 px-3 font-medium text-slate-800">Average Signal Strength (RSSI)</td>
                <td className="py-3 px-3 text-slate-500 font-mono">
                  {baselineSnapshot ? `${baselineSnapshot.kpis.averageRssi} dBm` : '—'}
                </td>
                <td className="py-3 px-3 text-brand-700 font-bold font-mono">{kpis.averageRssi} dBm</td>
                <td className="py-3 px-3 font-mono">
                  {baselineSnapshot ? (
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        kpis.averageRssi >= baselineSnapshot.kpis.averageRssi
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {(kpis.averageRssi - baselineSnapshot.kpis.averageRssi).toFixed(1)} dBm
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>

              {/* Metric 2: Estimated Coverage */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 px-3 font-medium text-slate-800">Estimated Coverage</td>
                <td className="py-3 px-3 text-slate-500 font-mono">
                  {baselineSnapshot ? `${baselineSnapshot.coveragePercent}%` : '—'}
                </td>
                <td className="py-3 px-3 text-brand-700 font-bold font-mono">{kpis.coveragePercent}%</td>
                <td className="py-3 px-3 font-mono">
                  {baselineSnapshot ? (
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        kpis.coveragePercent >= baselineSnapshot.coveragePercent
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {kpis.coveragePercent - baselineSnapshot.coveragePercent >= 0 ? '+' : ''}
                      {(kpis.coveragePercent - baselineSnapshot.coveragePercent).toFixed(1)}%
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>

              {/* Metric 3: Weak Signal Clients */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 px-3 font-medium text-slate-800">Weak-Signal Clients (&lt; -70 dBm)</td>
                <td className="py-3 px-3 text-slate-500 font-mono">
                  {baselineSnapshot ? `${baselineSnapshot.kpis.weakSignalCount} clients` : '—'}
                </td>
                <td className="py-3 px-3 text-slate-800 font-bold font-mono">{kpis.weakSignalCount} clients</td>
                <td className="py-3 px-3 font-mono">
                  {baselineSnapshot ? (
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        kpis.weakSignalCount <= baselineSnapshot.kpis.weakSignalCount
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {kpis.weakSignalCount - baselineSnapshot.kpis.weakSignalCount > 0 ? '+' : ''}
                      {kpis.weakSignalCount - baselineSnapshot.kpis.weakSignalCount}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>

              {/* Metric 4: Overloaded APs */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 px-3 font-medium text-slate-800">Overloaded Access Points</td>
                <td className="py-3 px-3 text-slate-500 font-mono">
                  {baselineSnapshot ? `${baselineSnapshot.kpis.overloadedApCount} APs` : '—'}
                </td>
                <td className="py-3 px-3 text-slate-800 font-bold font-mono">{kpis.overloadedApCount} APs</td>
                <td className="py-3 px-3 font-mono">
                  {baselineSnapshot ? (
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        kpis.overloadedApCount <= baselineSnapshot.kpis.overloadedApCount
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {kpis.overloadedApCount - baselineSnapshot.kpis.overloadedApCount > 0 ? '+' : ''}
                      {kpis.overloadedApCount - baselineSnapshot.kpis.overloadedApCount}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>

              {/* Metric 5: Mean AP Utilization */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 px-3 font-medium text-slate-800">Average AP Utilization</td>
                <td className="py-3 px-3 text-slate-500 font-mono">
                  {baselineSnapshot ? `${baselineSnapshot.kpis.averageUtilization}%` : '—'}
                </td>
                <td className="py-3 px-3 text-slate-800 font-bold font-mono">{kpis.averageUtilization}%</td>
                <td className="py-3 px-3 font-mono">
                  {baselineSnapshot ? (
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        kpis.averageUtilization <= baselineSnapshot.kpis.averageUtilization
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {(kpis.averageUtilization - baselineSnapshot.kpis.averageUtilization).toFixed(1)}%
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Optimization Recommendations Engine */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-2 text-brand-700">
            <Sparkles className="w-5 h-5 text-brand-600 flex-shrink-0" />
            <h2 className="text-sm font-bold text-slate-900">Rule-Based Network Recommendations</h2>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-100">
            {recommendations.length} Actionable Proposals
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">Optimal Configuration Detected</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              No critical coverage dead zones or severe channel overloads are currently present under the active movement scenario.
            </p>
          </div>
        ) : (
          <div className="space-y-3 pt-3">
            {recommendations.map((rec) => {
              const isApplied = appliedRecs[rec.id];
              return (
                <div
                  key={rec.id}
                  className={`p-3.5 sm:p-4 rounded-xl border text-xs space-y-2.5 transition-all ${
                    rec.severity === 'critical'
                      ? 'bg-red-50/40 border-red-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
                    <div className="flex items-start space-x-2 min-w-0">
                      <Zap className={`w-4 h-4 shrink-0 mt-0.5 ${rec.severity === 'critical' ? 'text-red-600' : 'text-amber-500'}`} />
                      <h4 className="font-bold text-slate-900 text-sm">{rec.title}</h4>
                    </div>
                    {isApplied ? (
                      <span className="self-start px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold inline-flex items-center space-x-1 flex-shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Applied</span>
                      </span>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleApplyRecommendation(rec)}
                        className="self-start sm:flex-shrink-0"
                      >
                        {rec.actionLabel}
                      </Button>
                    )}
                  </div>

                  <p className="text-slate-600 leading-snug">{rec.problem}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-brand-700 font-semibold block mb-0.5">Calculated Evidence:</span>
                      <span className="text-slate-600">{rec.evidence}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-emerald-700 font-semibold block mb-0.5">Expected Benefit:</span>
                      <span className="text-slate-600">{rec.expectedBenefit}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    <span className="font-medium text-slate-500">Note:</span> {rec.limitations}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Saved Designs Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Create Design Form */}
        <Card>
          <div className="flex items-center space-x-2 text-brand-700 pb-2 border-b border-slate-100">
            <BookmarkPlus className="w-4 h-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Save Current Layout as Design</h2>
          </div>
          <p className="text-xs text-slate-500 mt-2 mb-3">
            Store a named snapshot of current AP placements, transmit powers, and channel parameters.
          </p>

          <form onSubmit={handleSaveDesign} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-700 font-medium mb-1">Design Name</label>
              <input
                type="text"
                placeholder="e.g., Science Quad Dual-AP Expansion"
                value={newDesignName}
                onChange={(e) => setNewDesignName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">Design Notes / Description</label>
              <textarea
                placeholder="Details of hardware upgrades, density tuning, or channel allocations..."
                value={newDesignDesc}
                onChange={(e) => setNewDesignDesc(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 resize-none text-xs"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="w-full"
            >
              Save Design Snapshot
            </Button>
          </form>
        </Card>

        {/* Saved Designs Directory */}
        <Card>
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center space-x-2 text-brand-700">
              <Layers className="w-4 h-4 text-brand-600" />
              <h2 className="text-sm font-bold text-slate-900">Saved Designs ({savedDesigns.length})</h2>
            </div>
          </div>

          {savedDesigns.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No saved designs in local storage. Use the form on the left to save custom AP architectures.
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1 pt-3">
              {savedDesigns.map((design) => (
                <div
                  key={design.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs transition-colors hover:bg-slate-100/60"
                >
                  <div className="min-w-0 flex-1 sm:pr-3">
                    <span className="font-bold text-slate-900 block truncate">{design.name}</span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      {design.accessPoints?.length ?? 0} APs · {design.coveragePercent ?? 0}% est. cov. · {new Date(design.createdAt).toLocaleDateString()}
                    </span>
                    {design.description && (
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{design.description}</p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => loadDesign(design)}
                      title="Load Design into active canvas"
                    >
                      Load
                    </Button>
                    <button
                      onClick={() => deleteDesign(design.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete Design"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
