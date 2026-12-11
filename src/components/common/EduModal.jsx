// Educational Information Modal Component
// Explains WMC Mini-Project Wireless Propagation, Digital Twin Concepts, Log-Distance Path Loss, and Handover Theory

import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Radio,
  Layers,
  Activity,
  ArrowRightLeft,
  ShieldAlert,
  Cpu,
  CheckCircle2
} from 'lucide-react';

const TABS = [
  { id: 'twin', label: '1. Digital Twin', icon: Layers },
  { id: 'pathloss', label: '2. Path-Loss Equation', icon: Radio },
  { id: 'handover', label: '3. Handover & Hysteresis', icon: ArrowRightLeft },
  { id: 'congestion', label: '4. AP Congestion', icon: Activity },
  { id: 'assumptions', label: '5. Academic Assumptions', icon: ShieldAlert }
];

export default function EduModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('twin');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-navy-900 border border-navy-700 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-navy-850 border-b border-navy-750 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Wireless Digital Twin — Theoretical Reference
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                WMC (Wireless & Mobile Communication) Mini-Project
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-750 transition-colors"
            title="Close Guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-navy-750 px-4 sm:px-6 bg-navy-900 overflow-x-auto flex-shrink-0">
          {TABS.map((t) => {
            const Icon = t.icon;
            const isSelected = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center space-x-2 py-3 px-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-all ${
                  isSelected
                    ? 'border-cyan-400 text-cyan-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Area */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs text-slate-300 leading-relaxed">
          {activeTab === 'twin' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>What is a Campus Wireless Digital Twin?</span>
              </h3>
              <p>
                A <strong>Wireless Digital Twin</strong> is a real-time, software-based virtual replica of a physical campus radio environment. It simulates the spatial topology, RF access points, client mobility patterns, signal attenuation, and channel congestion without requiring expensive physical deployments or physical field surveys.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700">
                  <span className="font-semibold text-cyan-300 block mb-1">Key Value: Proactive Planning</span>
                  <p className="text-slate-400 text-[11px]">
                    Allows network engineers to experiment with AP placement, antenna power, and channel distribution to eliminate dead zones before purchasing hardware.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700">
                  <span className="font-semibold text-cyan-300 block mb-1">Stress Testing Crowd Surges</span>
                  <p className="text-slate-400 text-[11px]">
                    Simulates dynamic traffic surges like Auditorium symposia or Canteen rush hours to detect AP bottlenecks and client dropping conditions.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pathloss' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Radio className="w-4 h-4 text-cyan-400" />
                <span>The Log-Distance Path Loss Model</span>
              </h3>
              <p>
                In wireless communications, radio signals degrade exponentially with distance and physical obstacles. This digital twin implements the recognized <strong>Log-Distance Path-Loss Model with Obstruction Attenuation</strong>:
              </p>

              {/* Equation Box */}
              <div className="p-4 rounded-xl bg-navy-950 border border-cyan-500/30 font-mono text-center space-y-2">
                <div className="text-cyan-300 text-sm font-bold">
                  RSSI(d) = P<sub>tx</sub> - PL(d)
                </div>
                <div className="text-slate-300 text-xs">
                  PL(d) = PL(d<sub>0</sub>) + 10 &middot; n &middot; log<sub>10</sub>(d / d<sub>0</sub>) + L<sub>obstruction</sub>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span><strong>RSSI(d):</strong> Received Signal Strength Indication (in dBm) at client distance <em>d</em>.</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span><strong>P<sub>tx</sub>:</strong> Access Point Transmit Power in dBm (default: 20 dBm = 100 mW).</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span><strong>PL(d<sub>0</sub>):</strong> Close-in reference path loss at reference distance <em>d<sub>0</sub> = 1.0 m</em> (calibrated to ~40.0 dB for 2.4 GHz).</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span><strong>n:</strong> Path-loss exponent. Free space is 2.0; campus indoor environment with partitions is configured to 2.8.</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span><strong>L<sub>obstruction</sub>:</strong> Additional wall and partition penetration loss (6–12 dB per building perimeter crossed).</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'handover' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
                <span>Client Association & Hysteresis Margin</span>
              </h3>
              <p>
                As mobile users roam between departments, client Wi-Fi cards scan for available beacons. If a roaming client simply connects to whichever AP has the highest instantaneous RSSI, signal fluctuations cause the client to rapidly switch back and forth (known as the <strong>ping-pong effect</strong>), causing latency spikes and packet drops.
              </p>
              <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700 space-y-2">
                <span className="font-semibold text-cyan-300 block">Hysteresis Stabilization Condition:</span>
                <p className="font-mono text-xs text-amber-300 bg-navy-950 p-2 rounded">
                  RSSI(Candidate AP) &gt; RSSI(Current AP) + &Delta;Hysteresis (4.0 dB)
                </p>
                <p className="text-[11px] text-slate-400">
                  A handover only executes if the new AP provides at least 4 dB higher signal strength than the existing connection. If current AP drops below the sensitivity floor (-82 dBm), immediate fallback association is triggered.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'congestion' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>AP Channel Capacity & Bandwidth Throttling</span>
              </h3>
              <p>
                Each Wi-Fi Access Point has physical hardware limits: maximum simultaneous client associations (e.g. 30 clients) and backhaul bandwidth throughput (e.g. 200 Mbps).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700">
                  <span className="font-semibold text-cyan-300 block mb-1">Client Capacity Util (%):</span>
                  <div className="font-mono text-[11px] text-slate-300">
                    (Connected Clients / Max Capacity) &times; 100
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-navy-800/80 border border-navy-700">
                  <span className="font-semibold text-cyan-300 block mb-1">Bandwidth Util (%):</span>
                  <div className="font-mono text-[11px] text-slate-300">
                    (&Sigma; User Demand / AP Bandwidth) &times; 100
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                Overall utilization is evaluated as <code>max(Client Util, Bandwidth Util)</code>. When utilization exceeds 90% (Critical), clients experience bandwidth throttling where served bandwidth is capped to available backhaul.
              </p>
            </div>
          )}

          {activeTab === 'assumptions' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Academic Scope & Simplified Assumptions</span>
              </h3>
              <p>
                This simulator is designed for <strong>B.Tech Wireless & Mobile Communication (WMC)</strong> coursework. The following educational approximations are consciously applied:
              </p>
              <div className="space-y-2">
                <div className="p-2.5 rounded-lg bg-navy-800 border border-navy-750 text-[11px]">
                  <strong>1. 2D Coordinate Projection:</strong> Elevation heights (floors/ceiling mounting) are projected onto a 2D plane with calibrated distance scaling (8 pixels = 1 meter).
                </div>
                <div className="p-2.5 rounded-lg bg-navy-800 border border-navy-750 text-[11px]">
                  <strong>2. Deterministic Log-Distance Model:</strong> Radio propagation uses deterministic log-distance path loss with boundary attenuation rather than full Maxwell equation electromagnetic finite element ray-tracing.
                </div>
                <div className="p-2.5 rounded-lg bg-navy-800 border border-navy-750 text-[11px]">
                  <strong>3. Simplified CSMA/CA Modeling:</strong> Channel contention is modeled via continuous utilization thresholds rather than microsecond packet-level preamble simulations.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-6 py-3 bg-navy-850 border-t border-navy-750 flex items-center justify-between gap-2 flex-shrink-0">
          <span className="text-[11px] text-slate-500 font-mono">
            CampusNet Twin v1.0 • Educational Edition
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-cyan-500 text-navy-950 font-semibold text-xs hover:bg-cyan-400 transition-colors shadow"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
