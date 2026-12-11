import React from 'react';
import { BarChart3, Wifi, AlertTriangle, Radio, Server, CheckCircle2, Info, ArrowRight } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { Card, KpiCard, LoadBadge, ProgressBar, EmptyState } from '../components/common/UI';

export default function CongestionMonitor({ onNavigate }) {
  const { accessPoints, buildings, kpis, setSelectedApId } = useSimulation();

  const focusAP = (apId) => {
    setSelectedApId(apId);
    onNavigate?.('campus');
  };

  const sorted = [...accessPoints].sort(
    (a, b) => (b.metrics?.utilizationPercent ?? 0) - (a.metrics?.utilizationPercent ?? 0)
  );

  const getBuildingName = (ap) => {
    const b = buildings.find(
      (bld) => ap.buildingId === bld.id ||
      (ap.x >= bld.x && ap.x <= bld.x + bld.width && ap.y >= bld.y && ap.y <= bld.y + bld.height)
    );
    return b ? b.name : 'Outdoor Plaza / Perimeter';
  };

  if (accessPoints.length === 0) {
    return (
      <div className="page-transition">
        <EmptyState
          icon={Wifi}
          title="No Access Points"
          description="Add access points on the Explore Campus page to see network load."
          action={
            <button
              onClick={() => onNavigate?.('campus')}
              className="text-xs text-blue-600 font-semibold hover:underline"
            >
              Go to Campus 3D Twin →
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 page-transition">
      {/* KPI Row with Metric Explanations */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="flex flex-col">
          <KpiCard
            label="Total AP Inventory"
            value={kpis.totalAps}
            icon={Wifi}
            color="brand"
            sub="provisioned across campus"
          />
          <p className="text-[10px] text-slate-400 mt-1 px-1">
            Total wireless nodes modeled in the campus configuration.
          </p>
        </div>

        <div className="flex flex-col">
          <KpiCard
            label="Operational Online"
            value={`${kpis.onlineAps} / ${kpis.totalAps}`}
            icon={CheckCircle2}
            color="green"
            sub="broadcasting RF beacons"
          />
          <p className="text-[10px] text-slate-400 mt-1 px-1">
            Active access points serving client association requests.
          </p>
        </div>

        <div className="flex flex-col">
          <KpiCard
            label="Overloaded APs"
            value={kpis.overloadedApCount}
            icon={AlertTriangle}
            color={kpis.overloadedApCount > 0 ? 'red' : 'green'}
            sub="utilization exceeding 90%"
          />
          <p className="text-[10px] text-slate-400 mt-1 px-1">
            Access points experiencing capacity saturation or packet drops.
          </p>
        </div>

        <div className="flex flex-col">
          <KpiCard
            label="Mean Campus Load"
            value={`${kpis.averageUtilization}%`}
            icon={BarChart3}
            color={kpis.averageUtilization > 75 ? 'red' : kpis.averageUtilization > 50 ? 'amber' : 'green'}
            sub="average across online nodes"
          />
          <p className="text-[10px] text-slate-400 mt-1 px-1">
            Calculated from concurrent user counts and offered demand.
          </p>
        </div>
      </div>

      {/* AP Breakdown Table */}
      <Card padding={false}>
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Per-Access Point Load & Capacity Breakdown</h2>
            <p className="text-[11px] text-slate-500">
              Evaluated in real-time from active student movements, individual signal thresholds, and offered demand.
            </p>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Click any row to configure AP in 3D
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {sorted.map((ap) => {
            const m = ap.metrics ?? {};
            const util = m.utilizationPercent ?? 0;
            const isOverloaded = m.isOverloaded;

            return (
              <div
                key={ap.id}
                onClick={() => focusAP(ap.id)}
                className="flex flex-col md:flex-row md:items-center gap-3 px-4 sm:px-5 py-3.5 hover:bg-blue-50/40 transition-colors cursor-pointer group"
              >
                {/* Status Dot */}
                <div className="flex items-center gap-3 min-w-0 md:min-w-[200px]">
                  <div
                    className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                      !ap.isOnline
                        ? 'bg-slate-300'
                        : isOverloaded
                        ? 'bg-red-500 animate-pulse'
                        : util > 70
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                      {ap.name}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      {ap.id} · {getBuildingName(ap)}
                    </div>
                  </div>
                </div>

                {/* RF Specs */}
                <div className="w-32 flex-shrink-0 hidden lg:block text-xs text-slate-600">
                  <div className="font-medium truncate">{ap.band}</div>
                  <div className="text-[10px] text-slate-400">Ch {ap.channel} · {ap.txPower} dBm</div>
                </div>

                {/* Metrics row on mobile, inline flex children on md+ */}
                <div className="flex flex-wrap items-center justify-between gap-2 md:contents">
                  {/* Connected User Load */}
                  <div className="md:w-28 flex-shrink-0 text-left md:text-center text-xs">
                    <div className="font-bold text-slate-900">{m.connectedCount ?? 0} <span className="font-normal text-slate-400">/ {ap.maxUsers}</span></div>
                    <div className="text-[10px] text-slate-400">Clients Associated</div>
                  </div>

                  {/* Demand & Bandwidth */}
                  <div className="md:w-28 flex-shrink-0 text-left md:text-center text-xs hidden sm:block">
                    <div className="font-bold text-slate-900">{m.servedBwMbps ?? 0} <span className="font-normal text-slate-400">Mbps</span></div>
                    <div className="text-[10px] text-slate-400">of {ap.bandwidthMbps} Mbps Max</div>
                  </div>

                  {/* Status Badge (shown inline with metrics on mobile, at end on md+) */}
                  <div className="md:hidden flex-shrink-0 flex items-center">
                    <LoadBadge status={!ap.isOnline ? 'Offline' : m.status ?? 'Low'} />
                  </div>
                </div>

                {/* Utilization Progress Bar */}
                <div className="flex-1 min-w-0 md:min-w-[120px]">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 font-medium">Capacity Utilization</span>
                    <span className="font-bold font-mono text-slate-800">{util}%</span>
                  </div>
                  <ProgressBar value={util} max={100} />
                </div>

                {/* Status Badge (md+ placement) */}
                <div className="hidden md:flex w-24 flex-shrink-0 items-center justify-end">
                  <LoadBadge status={!ap.isOnline ? 'Offline' : m.status ?? 'Low'} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Model Transparency & Limitations Disclosure */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-2">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <Info size={14} className="text-blue-600 flex-shrink-0" />
          <span>Simulation Engineering Methodology & Planning Limitations</span>
        </div>
        <p className="leading-relaxed text-slate-600 text-[11px]">
          Capacity utilization is computed from client spatial distribution, logarithmic RSSI eligibility, user bandwidth consumption weights, and configured AP hardware limits:
          <span className="inline-block max-w-full break-words font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-800 sm:ml-1 mt-1 sm:mt-0">
            Utilization = Max(Client Count / Max Users, Aggregate Demand / Bandwidth Capacity)
          </span>.
        </p>
        <p className="text-[10px] text-slate-500 italic">
          <strong>Notice:</strong> These figures represent mathematical planning estimates designed for architectural capacity dimensioning rather than live telemetry from physical wireless hardware controllers.
        </p>
      </div>
    </div>
  );
}
