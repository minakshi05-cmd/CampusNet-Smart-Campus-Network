/**
 * AirScape Simulation Context
 * Central state management for the wireless network planning simulation.
 * Provides access to access points, users, coverage data, and simulation controls.
 */

import React, { createContext, useContext, useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  DEFAULT_BUILDINGS,
  DEFAULT_ACCESS_POINTS,
  DEFAULT_USERS,
  MOVEMENT_SCENARIOS,
  CAMPUS_WIDTH,
  CAMPUS_HEIGHT,
} from '../constants/campusData';
import {
  DEFAULT_RADIO_CONFIG,
  evaluateUserAssociation,
  calculateAPMetrics,
  calculateNetworkHealth,
  calculateCoverageGrid,
  estimateCoveragePercent,
} from '../simulation/wirelessModel';
import { stepUserPositions } from '../simulation/movementEngine';

const SimulationContext = createContext(null);

const STORAGE_KEYS = {
  APS:      'airscape_aps_v2',
  USERS:    'airscape_users_v2',
  CONFIG:   'airscape_radio_config_v2',
  DESIGNS:  'airscape_saved_designs_v2',
  SETTINGS: 'airscape_settings_v2',
  BUILDINGS:'airscape_buildings_v2',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function SimulationProvider({ children }) {

  // ── Persistent State ──────────────────────────────────────────────────────
  const [accessPoints, setAccessPoints] = useState(() => loadFromStorage(STORAGE_KEYS.APS, DEFAULT_ACCESS_POINTS));
  const [users,        setUsers]        = useState(() => loadFromStorage(STORAGE_KEYS.USERS, DEFAULT_USERS));
  const [radioConfig,  setRadioConfig]  = useState(() => ({
    ...DEFAULT_RADIO_CONFIG,
    ...loadFromStorage(STORAGE_KEYS.CONFIG, {}),
  }));
  const [buildings, setBuildings] = useState(() => loadFromStorage(STORAGE_KEYS.BUILDINGS, DEFAULT_BUILDINGS));
  const [savedDesigns, setSavedDesigns] = useState(() => loadFromStorage(STORAGE_KEYS.DESIGNS, []));

  // ── Runtime Simulation State ──────────────────────────────────────────────
  const [isRunning,    setIsRunning]    = useState(false);
  const [speed,        setSpeed]        = useState(1);
  const [scenarioId,   setScenarioId]   = useState('normal');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // ── Selection State ───────────────────────────────────────────────────────
  const [selectedApId,       setSelectedApId]       = useState(null);
  const [selectedUserId,     setSelectedUserId]      = useState(null);
  const [selectedBuildingId, setSelectedBuildingId]  = useState(null);
  const [placementMode,      setPlacementMode]       = useState('none'); // 'none' | 'add_ap' | 'move_ap'

  // ── Layer Visibility ──────────────────────────────────────────────────────
  const [mapLayers, setMapLayers] = useState({
    heatmap:         true,
    connectionLines: false,
    users:           true,
    aps:             true,
    buildingLabels:  true,
  });
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.55);

  // ── Design Comparison ─────────────────────────────────────────────────────
  const [baselineSnapshot, setBaselineSnapshot] = useState(null);

  // ── Undo Stack (AP changes only) ──────────────────────────────────────────
  const undoStackRef = useRef([]);

  // ── Persistence ───────────────────────────────────────────────────────────
  useEffect(() => saveToStorage(STORAGE_KEYS.APS,      accessPoints), [accessPoints]);
  useEffect(() => saveToStorage(STORAGE_KEYS.USERS,    users),        [users]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CONFIG,   radioConfig),  [radioConfig]);
  useEffect(() => saveToStorage(STORAGE_KEYS.DESIGNS,  savedDesigns), [savedDesigns]);
  useEffect(() => saveToStorage(STORAGE_KEYS.BUILDINGS, buildings),   [buildings]);

  // ── Derived: User Associations ────────────────────────────────────────────
  const evaluatedUsers = useMemo(() =>
    users.map((u) => {
      const ev = evaluateUserAssociation(u, accessPoints, radioConfig, buildings);
      return { ...u, connectedApId: ev.connectedApId, rssi: ev.rssi,
               signalCategory: ev.signalCategory, isHandover: ev.isHandover,
               prevApId: ev.prevApId, oldRssi: ev.oldRssi, newRssi: ev.newRssi };
    }),
    [users, accessPoints, radioConfig, buildings]
  );

  // ── Derived: AP Metrics ───────────────────────────────────────────────────
  const evaluatedAPs = useMemo(() =>
    accessPoints.map((ap) => {
      const clients = evaluatedUsers.filter((u) => u.connectedApId === ap.id);
      const metrics = calculateAPMetrics(ap, clients, radioConfig.congestionThresholds);
      return { ...ap, metrics };
    }),
    [accessPoints, evaluatedUsers, radioConfig]
  );

  // ── Derived: Network Health ───────────────────────────────────────────────
  const networkHealth = useMemo(() =>
    calculateNetworkHealth(evaluatedAPs, evaluatedUsers),
    [evaluatedAPs, evaluatedUsers]
  );

  // ── Derived: Coverage Grid (recalculated only when APs or config change) ──
  const coverageGrid = useMemo(() =>
    calculateCoverageGrid(accessPoints, radioConfig, buildings, 20),
    [accessPoints, radioConfig, buildings]
  );

  const coveragePercent = useMemo(() =>
    estimateCoveragePercent(coverageGrid, radioConfig.minRssiThreshold),
    [coverageGrid, radioConfig.minRssiThreshold]
  );

  // ── Derived: KPIs ─────────────────────────────────────────────────────────
  const kpis = useMemo(() => {
    const onlineAps      = accessPoints.filter((ap) => ap.isOnline).length;
    const connected      = evaluatedUsers.filter((u) => Boolean(u.connectedApId && u.rssi >= radioConfig.minRssiThreshold));
    const disconnected   = evaluatedUsers.filter((u) => !u.connectedApId || u.rssi < radioConfig.minRssiThreshold);
    const strong         = connected.filter((u) => u.rssi >= -60);
    const moderate       = connected.filter((u) => u.rssi < -60 && u.rssi >= -67);
    const weak           = connected.filter((u) => u.rssi < -67 && u.rssi >= -75);
    const veryWeak       = connected.filter((u) => u.rssi < -75);
    const overloaded     = evaluatedAPs.filter((ap) => ap.metrics?.isOverloaded);
    const avgRssi        = connected.length > 0
      ? connected.reduce((s, u) => s + u.rssi, 0) / connected.length : -100;
    const avgUtil        = onlineAps > 0
      ? evaluatedAPs.filter((ap) => ap.isOnline)
                    .reduce((s, ap) => s + ap.metrics.utilizationPercent, 0) / onlineAps : 0;
    const connectionPercent = evaluatedUsers.length > 0
      ? Math.round((connected.length / evaluatedUsers.length) * 100) : 0;

    return {
      totalAps:           accessPoints.length,
      onlineAps,
      totalUsers:         evaluatedUsers.length,
      connectedCount:     connected.length,
      disconnectedCount:  disconnected.length,
      strongSignalCount:  strong.length,
      moderateSignalCount: moderate.length,
      weakSignalCount:    weak.length,
      veryWeakSignalCount: veryWeak.length,
      connectionPercent,
      overloadedApCount:  overloaded.length,
      averageRssi:        parseFloat(avgRssi.toFixed(1)),
      averageUtilization: parseFloat(avgUtil.toFixed(1)),
      coveragePercent,
    };
  }, [accessPoints, evaluatedUsers, evaluatedAPs, coveragePercent, radioConfig.minRssiThreshold]);

  // ── Simulation Loop ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!isRunning) return;
    const intervalMs = 250 / Math.max(0.5, speed);
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 0.25 * speed);
      setUsers((prev) => stepUserPositions(prev, scenarioId, speed, buildings));
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isRunning, speed, scenarioId, buildings]);

  // ── Action: Simulation Controls ───────────────────────────────────────────
  const startSimulation  = useCallback(() => setIsRunning(true),  []);
  const pauseSimulation  = useCallback(() => setIsRunning(false), []);
  const toggleSimulation = useCallback(() => setIsRunning((r) => !r), []);

  const resetSimulation = useCallback(() => {
    setIsRunning(false);
    setElapsedSeconds(0);
    setUsers(DEFAULT_USERS);
  }, []);

  // ── Action: AP Management ─────────────────────────────────────────────────
  const pushUndo = useCallback((snapshot) => {
    undoStackRef.current = [...undoStackRef.current.slice(-19), snapshot];
  }, []);

  const undoLastChange = useCallback(() => {
    const stack = undoStackRef.current;
    if (stack.length === 0) return false;
    const prev = stack[stack.length - 1];
    undoStackRef.current = stack.slice(0, -1);
    setAccessPoints(prev);
    return true;
  }, []);

  const updateAccessPoint = useCallback((id, updates) => {
    setAccessPoints((prev) => {
      pushUndo(prev);
      return prev.map((ap) => ap.id === id ? { ...ap, ...updates } : ap);
    });
  }, [pushUndo]);

  const addAccessPoint = useCallback((newAp) => {
    const id = newAp.id || `AP-${String(Date.now()).slice(-4)}`;
    const ap = {
      id,
      name:          newAp.name || `Access Point ${id}`,
      x:             Math.round(newAp.x ?? 500),
      y:             Math.round(newAp.y ?? 350),
      txPower:       newAp.txPower   ?? radioConfig.txPowerDefault,
      channel:       newAp.channel   ?? 6,
      band:          newAp.band      ?? '2.4/5 GHz',
      maxUsers:      newAp.maxUsers  ?? 30,
      bandwidthMbps: newAp.bandwidthMbps ?? 200,
      isOnline:      newAp.isOnline  !== false,
      installationYear: new Date().getFullYear(),
    };
    setAccessPoints((prev) => { pushUndo(prev); return [...prev, ap]; });
    return ap;
  }, [radioConfig.txPowerDefault, pushUndo]);

  const deleteAccessPoint = useCallback((id) => {
    setAccessPoints((prev) => { pushUndo(prev); return prev.filter((ap) => ap.id !== id); });
    if (selectedApId === id) setSelectedApId(null);
  }, [selectedApId, pushUndo]);

  const resetAccessPoints = useCallback(() => {
    pushUndo(accessPoints);
    setAccessPoints(DEFAULT_ACCESS_POINTS);
  }, [accessPoints, pushUndo]);

  // ── Action: User Management ───────────────────────────────────────────────
  const addUser = useCallback((userData) => {
    const id = `USR-${String(Date.now()).slice(-4)}`;
    const u = {
      id, name: userData.name || `User ${id}`, type: userData.type || 'Student',
      x: userData.x ?? 500, y: userData.y ?? 350,
      demandMbps: userData.demandMbps ?? 3.5, baseSpeed: userData.baseSpeed ?? 1.0, target: null,
    };
    setUsers((prev) => [...prev, u]);
    return u;
  }, []);

  const deleteUser = useCallback((id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    if (selectedUserId === id) setSelectedUserId(null);
  }, [selectedUserId]);

  const clearAllUsers = useCallback(() => {
    setUsers([]);
    setSelectedUserId(null);
  }, []);

  const setUserCount = useCallback((count) => {
    const current = users.length;
    if (count === current) return;
    if (count < current) {
      setUsers((prev) => prev.slice(0, count));
      return;
    }
    const toAdd = count - current;
    const batch = [];
    const types = ['Student', 'Student', 'Student', 'Faculty', 'Staff'];
    for (let i = 0; i < toAdd; i++) {
      const type = types[i % types.length];
      batch.push({
        id: `USR-${String(current + i + 1).padStart(3, '0')}`,
        name: `${type} ${current + i + 1}`,
        type,
        x: Math.round(200 + Math.random() * 600),
        y: Math.round(150 + Math.random() * 400),
        demandMbps: type === 'Faculty' ? 6 : type === 'Staff' ? 2.5 : 4,
        baseSpeed: 0.7 + Math.random() * 0.8,
        target: null,
      });
    }
    setUsers((prev) => [...prev, ...batch]);
  }, [users.length]);

  // ── Action: Building Management ───────────────────────────────────────────
  const updateBuilding = useCallback((id, updates) => {
    setBuildings((prev) => prev.map((b) => b.id === id ? { ...b, ...updates } : b));
  }, []);

  const resetBuildings = useCallback(() => {
    setBuildings(DEFAULT_BUILDINGS);
  }, []);

  // ── Action: Design Comparison ─────────────────────────────────────────────
  const captureBaseline = useCallback(() => {
    setBaselineSnapshot({
      capturedAt: new Date().toISOString(),
      accessPoints: JSON.parse(JSON.stringify(accessPoints)),
      kpis: { ...kpis },
      networkHealth: { ...networkHealth },
      coveragePercent,
    });
  }, [accessPoints, kpis, networkHealth, coveragePercent]);

  const restoreBaseline = useCallback(() => {
    if (!baselineSnapshot) return;
    pushUndo(accessPoints);
    setAccessPoints(JSON.parse(JSON.stringify(baselineSnapshot.accessPoints)));
  }, [baselineSnapshot, accessPoints, pushUndo]);

  const saveDesign = useCallback((name, description = '') => {
    const design = {
      id:          `design-${Date.now()}`,
      name:        name.trim() || `Design ${savedDesigns.length + 1}`,
      description,
      createdAt:   new Date().toISOString(),
      accessPoints: JSON.parse(JSON.stringify(accessPoints)),
      radioConfig:  { ...radioConfig },
      kpiSummary:   { ...kpis },
      coveragePercent,
    };
    setSavedDesigns((prev) => [design, ...prev]);
    return design;
  }, [accessPoints, radioConfig, kpis, savedDesigns.length, coveragePercent]);

  const loadDesign = useCallback((design) => {
    if (!design?.accessPoints) return;
    pushUndo(accessPoints);
    setAccessPoints(JSON.parse(JSON.stringify(design.accessPoints)));
    if (design.radioConfig) setRadioConfig({ ...DEFAULT_RADIO_CONFIG, ...design.radioConfig });
  }, [accessPoints, pushUndo]);

  const deleteDesign = useCallback((id) => {
    setSavedDesigns((prev) => prev.filter((d) => d.id !== id));
  }, []);

  // ── Action: Export ────────────────────────────────────────────────────────
  const exportProjectJSON = useCallback(() => {
    const payload = {
      app: 'AirScape', version: '1.0.0', exportedAt: new Date().toISOString(),
      accessPoints, buildings, radioConfig, savedDesigns,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `AirScape_Project_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [accessPoints, buildings, radioConfig, savedDesigns]);

  const importProjectJSON = useCallback((jsonString) => {
    try {
      const data = JSON.parse(jsonString);
      if (!data.accessPoints || !Array.isArray(data.accessPoints)) {
        throw new Error("Invalid file: 'accessPoints' array is required.");
      }
      pushUndo(accessPoints);
      setAccessPoints(data.accessPoints);
      if (Array.isArray(data.buildings))    setBuildings(data.buildings);
      if (data.radioConfig)                 setRadioConfig({ ...DEFAULT_RADIO_CONFIG, ...data.radioConfig });
      if (Array.isArray(data.savedDesigns)) setSavedDesigns(data.savedDesigns);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [accessPoints, pushUndo]);

  const downloadReport = useCallback(() => {
    const lines = [
      '═══════════════════════════════════════════════════════',
      '  AirScape — Wireless Network Planning Report',
      `  Generated: ${new Date().toLocaleString()}`,
      '═══════════════════════════════════════════════════════',
      '',
      'DISCLAIMER: All signal strength values are simulated estimates',
      'based on a Log-Distance Path Loss model. They are not real',
      'measurements and should not replace physical site surveys.',
      '',
      '── CAMPUS SUMMARY ────────────────────────────────────',
      `  Active Access Points : ${kpis.onlineAps} / ${kpis.totalAps}`,
      `  Simulated Users      : ${kpis.totalUsers}`,
      `  Connected Users      : ${kpis.connectedCount}`,
      `  Disconnected Users   : ${kpis.disconnectedCount}`,
      `  Weak Signal Users    : ${kpis.weakSignalCount}`,
      `  Est. Coverage        : ${kpis.coveragePercent}% (simulated estimate)`,
      `  Network Status       : ${networkHealth.label}`,
      `  Health Score         : ${networkHealth.score}/100`,
      '',
      '── ACCESS POINT INVENTORY ────────────────────────────',
      'AP ID | Name | Band | Tx (dBm) | Users | Capacity | Util% | Status',
      ...evaluatedAPs.map((ap) =>
        `${ap.id} | ${ap.name} | ${ap.band ?? '—'} | ${ap.txPower} | ` +
        `${ap.metrics.connectedCount}/${ap.metrics.maxCapacity} | ` +
        `${ap.metrics.utilizationPercent}% | ${ap.metrics.status}`
      ),
    ];

    if (baselineSnapshot) {
      lines.push('', '── DESIGN COMPARISON ─────────────────────────────────');
      lines.push(`  Baseline captured: ${new Date(baselineSnapshot.capturedAt).toLocaleString()}`);
      lines.push(`  Baseline coverage: ${baselineSnapshot.coveragePercent}%`);
      lines.push(`  Current coverage : ${kpis.coveragePercent}%`);
      const diff = kpis.coveragePercent - baselineSnapshot.coveragePercent;
      lines.push(`  Coverage change  : ${diff >= 0 ? '+' : ''}${diff}%`);
    }

    lines.push('', '═══════════════════════════════════════════════════════');

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `AirScape_Report_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [evaluatedAPs, kpis, networkHealth, baselineSnapshot]);

  const resetToDefaults = useCallback(() => {
    try {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    } catch {}
    setAccessPoints(DEFAULT_ACCESS_POINTS);
    setUsers(DEFAULT_USERS);
    setRadioConfig(DEFAULT_RADIO_CONFIG);
    setBuildings(DEFAULT_BUILDINGS);
    setSavedDesigns([]);
    setScenarioId('normal');
    setIsRunning(false);
    setElapsedSeconds(0);
    setSelectedApId(null);
    setSelectedUserId(null);
    setSelectedBuildingId(null);
    undoStackRef.current = [];
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  const value = {
    // State
    accessPoints:       evaluatedAPs,
    rawAccessPoints:    accessPoints,
    users:              evaluatedUsers,
    rawUsers:           users,
    buildings,
    radioConfig,
    kpis,
    networkHealth,
    coverageGrid,
    coveragePercent,
    isRunning,
    speed,
    elapsedSeconds,
    scenarioId,
    scenarios:          MOVEMENT_SCENARIOS,
    savedDesigns,
    baselineSnapshot,
    mapLayers,
    heatmapOpacity,
    selectedApId,
    selectedUserId,
    selectedBuildingId,
    placementMode,

    // Setters
    setSpeed,
    setScenarioId,
    setRadioConfig,
    setMapLayers,
    setHeatmapOpacity,
    setSelectedApId,
    setSelectedUserId,
    setSelectedBuildingId,
    setPlacementMode,

    // Simulation
    startSimulation,
    pauseSimulation,
    toggleSimulation,
    resetSimulation,

    // AP Management
    updateAccessPoint,
    addAccessPoint,
    deleteAccessPoint,
    resetAccessPoints,
    undoLastChange,

    // User Management
    addUser,
    deleteUser,
    clearAllUsers,
    setUserCount,

    // Building Management
    updateBuilding,
    resetBuildings,

    // Design Comparison
    captureBaseline,
    restoreBaseline,
    saveDesign,
    loadDesign,
    deleteDesign,

    // Import / Export
    exportProjectJSON,
    importProjectJSON,
    downloadReport,

    // System
    resetToDefaults,
  };

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within a SimulationProvider');
  return ctx;
}
