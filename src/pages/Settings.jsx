import React, { useState, useRef } from 'react';
import {
  Settings as SettingsIcon,
  Radio,
  Sliders,
  Download,
  Upload,
  FileSpreadsheet,
  RotateCcw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  HardDrive,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { DEFAULT_RADIO_CONFIG } from '../simulation/wirelessModel';
import { Card, Button, Badge } from '../components/common/UI';

export default function Settings() {
  const {
    radioConfig,
    setRadioConfig,
    exportProjectJSON,
    importProjectJSON,
    downloadReport,
    resetToDefaults,
  } = useSimulation();

  const [importStatus, setImportStatus] = useState(null);
  const [showFactoryConfirm, setShowFactoryConfirm] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const res = importProjectJSON(event.target.result);
      if (res.success) {
        setImportStatus({ success: true, message: 'Campus project restored successfully from JSON!' });
      } else {
        setImportStatus({ success: false, message: `Import failed: ${res.error}` });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetRadioDefaults = () => {
    setRadioConfig(DEFAULT_RADIO_CONFIG);
  };

  return (
    <div className="space-y-5 page-transition">
      {/* Top Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5 min-w-0">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-100 flex-shrink-0">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-slate-900 tracking-tight">
              Settings & RF Propagation Parameters
            </h1>
            <p className="text-xs text-slate-500">
              Calibrate physical wireless equations, association thresholds, and manage data exports.
            </p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleResetRadioDefaults}
          className="flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw size={14} />
          <span>Reset Radio Defaults</span>
        </Button>
      </div>

      {/* Local Planning Mode Notice (Honest Architecture) */}
      <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs flex items-start gap-3">
        <div className="p-2 rounded-lg bg-blue-100 text-brand-700 flex-shrink-0 mt-0.5">
          <ShieldCheck size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-900 text-sm">AirScape Local Planning Architecture</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800 border border-green-200">
              Active · Local Storage
            </span>
          </div>
          <p className="text-slate-600 mt-1 leading-relaxed">
            All 3D visualization, Log-Distance Path Loss RF calculations, client association handovers, and project states execute entirely within your browser runtime. No external account or remote database connectivity is required to plan and test campus wireless networks.
          </p>
        </div>
      </div>

      {/* Grid: Wireless Radio Calibration & Congestion Thresholds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: Log-Distance Radio Parameters */}
        <Card>
          <div className="flex items-center space-x-2 text-brand-700 pb-3 border-b border-slate-100">
            <Radio className="w-4 h-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Log-Distance RF Parameters</h2>
          </div>
          <p className="text-xs text-slate-500 mt-2 mb-4">
            Adjusting these constants modifies signal attenuation throughout the 3D campus twin.
          </p>

          <div className="space-y-4 text-xs">
            {/* Path Loss Exponent n */}
            <div>
              <div className="flex justify-between text-slate-700 mb-1">
                <span className="font-semibold">Path-Loss Exponent (n)</span>
                <span className="font-mono text-brand-700 font-bold">{radioConfig.pathLossExponent}</span>
              </div>
              <input
                type="range"
                min="1.8"
                max="4.0"
                step="0.1"
                value={radioConfig.pathLossExponent}
                onChange={(e) => setRadioConfig({ ...radioConfig, pathLossExponent: parseFloat(e.target.value) })}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>2.0 (Free Space)</span>
                <span>2.8 (Default Campus)</span>
                <span>4.0 (Dense Concrete)</span>
              </div>
            </div>

            {/* Reference Path Loss PL(d0) */}
            <div>
              <div className="flex justify-between text-slate-700 mb-1">
                <span className="font-semibold">Reference Path Loss at 1m (PL_d0)</span>
                <span className="font-mono text-brand-700 font-bold">{radioConfig.plD0} dB</span>
              </div>
              <input
                type="range"
                min="30"
                max="50"
                step="1"
                value={radioConfig.plD0}
                onChange={(e) => setRadioConfig({ ...radioConfig, plD0: parseFloat(e.target.value) })}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>30 dB</span>
                <span>40 dB (Calibrated 2.4/5 GHz)</span>
                <span>50 dB</span>
              </div>
            </div>

            {/* Building Wall Attenuation */}
            <div>
              <div className="flex justify-between text-slate-700 mb-1">
                <span className="font-semibold">Default Wall Partition Attenuation</span>
                <span className="font-mono text-brand-700 font-bold">{radioConfig.wallAttenuationDefault} dB</span>
              </div>
              <input
                type="range"
                min="4"
                max="18"
                step="1"
                value={radioConfig.wallAttenuationDefault}
                onChange={(e) => setRadioConfig({ ...radioConfig, wallAttenuationDefault: parseFloat(e.target.value) })}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>4 dB (Drywall)</span>
                <span>8 dB (Brick Masonry)</span>
                <span>18 dB (Reinforced Concrete)</span>
              </div>
            </div>

            {/* Hysteresis Handover Margin */}
            <div>
              <div className="flex justify-between text-slate-700 mb-1">
                <span className="font-semibold">Handover Hysteresis Margin</span>
                <span className="font-mono text-brand-700 font-bold">{radioConfig.hysteresisMargin} dB</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="0.5"
                value={radioConfig.hysteresisMargin}
                onChange={(e) => setRadioConfig({ ...radioConfig, hysteresisMargin: parseFloat(e.target.value) })}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>1 dB (Aggressive Roaming)</span>
                <span>3 dB (Balanced)</span>
                <span>8 dB (Sticky Clients)</span>
              </div>
            </div>

            {/* Min RSSI Cutoff */}
            <div>
              <div className="flex justify-between text-slate-700 mb-1">
                <span className="font-semibold">Minimum Usable RSSI Threshold</span>
                <span className="font-mono text-brand-700 font-bold">{radioConfig.minRssiThreshold} dBm</span>
              </div>
              <input
                type="range"
                min="-90"
                max="-70"
                step="1"
                value={radioConfig.minRssiThreshold}
                onChange={(e) => setRadioConfig({ ...radioConfig, minRssiThreshold: parseInt(e.target.value) })}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>-90 dBm (Extreme Edge)</span>
                <span>-82 dBm (Standard Wi-Fi)</span>
                <span>-70 dBm (Strict High Quality)</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Card 2: Congestion Limits & Telemetry */}
        <div className="space-y-5">
          <Card>
            <div className="flex items-center space-x-2 text-brand-700 pb-3 border-b border-slate-100">
              <Sliders className="w-4 h-4 text-brand-600" />
              <h2 className="text-sm font-bold text-slate-900">Congestion Alert Thresholds</h2>
            </div>
            <p className="text-xs text-slate-500 mt-2 mb-4">
              Configure utilization percentage benchmarks for warning and critical network status.
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800 block">Low to Moderate Boundary</span>
                  <span className="text-[10px] text-slate-500">Normal load transitions to active usage</span>
                </div>
                <span className="font-mono font-bold text-blue-600 text-sm flex-shrink-0">
                  {radioConfig.congestionThresholds?.low ?? 40}%
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800 block">High Load Warning Threshold</span>
                  <span className="text-[10px] text-slate-500">Channel starts experiencing contention</span>
                </div>
                <span className="font-mono font-bold text-amber-600 text-sm flex-shrink-0">
                  {radioConfig.congestionThresholds?.moderate ?? 70}%
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800 block">Critical Congestion Alert</span>
                  <span className="text-[10px] text-slate-500">Triggers overload alerts and throughput degradation</span>
                </div>
                <span className="font-mono font-bold text-red-600 text-sm flex-shrink-0">
                  {radioConfig.congestionThresholds?.critical ?? 85}%
                </span>
              </div>
            </div>
          </Card>

          {/* Data Export & Reports */}
          <Card>
            <div className="flex items-center space-x-2 text-brand-700 pb-3 border-b border-slate-100">
              <FileSpreadsheet className="w-4 h-4 text-brand-600" />
              <h2 className="text-sm font-bold text-slate-900">Data Management & Planning Reports</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-3">
              <button
                onClick={downloadReport}
                className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center space-x-2.5 transition-colors"
              >
                <Download className="w-4 h-4 text-emerald-600 shrink-0" />
                <div className="text-left">
                  <span className="font-bold block">Download Report</span>
                  <span className="text-[10px] text-slate-500">AP & Client summary (.txt)</span>
                </div>
              </button>

              <button
                onClick={exportProjectJSON}
                className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center space-x-2.5 transition-colors"
              >
                <Download className="w-4 h-4 text-brand-600 shrink-0" />
                <div className="text-left">
                  <span className="font-bold block">Export JSON Project</span>
                  <span className="text-[10px] text-slate-500">Save complete twin layout</span>
                </div>
              </button>

              {/* Import JSON */}
              <div className="sm:col-span-2">
                <input
                  type="file"
                  accept=".json"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                  className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center space-x-2 transition-colors"
                >
                  <Upload className="w-4 h-4 text-brand-600" />
                  <span className="font-bold">Import Campus Configuration JSON</span>
                </button>
              </div>
            </div>

            {importStatus && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-center space-x-2 mt-3 ${
                  importStatus.success
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {importStatus.success ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                )}
                <span>{importStatus.message}</span>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Danger Zone: Factory Reset */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-red-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-red-600 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Reset to Default Campus</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Erase local browser modifications, restore the baseline 7 APs and campus layout, and clear custom designs.
          </p>
        </div>

        {!showFactoryConfirm ? (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowFactoryConfirm(true)}
            className="self-start sm:self-auto flex-shrink-0"
          >
            Restore Default Campus
          </Button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowFactoryConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                resetToDefaults();
                setShowFactoryConfirm(false);
              }}
            >
              Confirm Factory Reset
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
