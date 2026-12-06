/**
 * AirScape Wireless Simulation Engine
 *
 * Implements a Log-Distance Path Loss model to estimate received signal
 * strength (RSSI in dBm) at a given point from one or more access points.
 *
 * Model:
 *   RSSI(d) = Ptx - PL(d)
 *   PL(d)   = PL(d0) + 10·n·log10(d/d0) + Lobstruction
 *
 * Assumptions:
 * - All results are estimated values, not real measurements.
 * - The path-loss exponent and reference loss are configurable.
 * - Wall attenuation is a simplified per-crossing loss, not ray-tracing.
 * - Units: distances in metres, power in dBm.
 */

import { PIXELS_PER_METER, DEFAULT_BUILDINGS } from '../constants/campusData.js';

// ─── Default Radio Configuration ───────────────────────────────────────────
export const DEFAULT_RADIO_CONFIG = {
  txPowerDefault:        20,    // dBm – default AP transmit power
  pathLossExponent:       2.8,  // n   – indoor campus environment
  plD0:                  40.0,  // dB  – reference path loss at d0 = 1 m
  d0:                     1.0,  // m   – reference distance
  wallAttenuationDefault: 8,    // dB  – loss per wall crossing
  minRssiThreshold:      -82,   // dBm – minimum usable signal
  hysteresisMargin:       4.0,  // dB  – prevent ping-pong handover
  congestionThresholds: {
    low:      50,   // % utilization
    moderate: 75,
    critical: 90,
  },
};

// ─── Geometry helpers ───────────────────────────────────────────────────────

/** Returns the building that contains canvas point (x, y), or null. */
export function getBuildingAt(x, y, buildings = DEFAULT_BUILDINGS) {
  return buildings.find(
    (b) => x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height
  ) || null;
}

/**
 * Euclidean distance in metres between two 2D canvas points.
 * Clamped to ≥ 0.5 m to avoid log10(0) singularities.
 */
export function calculateDistanceMeters(p1, p2, pixelsPerMeter = PIXELS_PER_METER) {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.max(0.5, Math.sqrt(dx * dx + dy * dy) / pixelsPerMeter);
}

/**
 * Simplified wall-crossing obstruction loss (dB) between two points.
 * Uses building membership rather than full ray-tracing.
 */
export function calculateObstructionLoss(p1, p2, buildings = DEFAULT_BUILDINGS, defaultWallLoss = 8) {
  const b1 = getBuildingAt(p1.x, p1.y, buildings);
  const b2 = getBuildingAt(p2.x, p2.y, buildings);

  if (b1 && b2 && b1.id === b2.id) return 0;                        // same building
  if (b1 && !b2)  return b1.wallAttenuation ?? defaultWallLoss;     // indoor → outdoor
  if (!b1 && b2)  return b2.wallAttenuation ?? defaultWallLoss;     // outdoor → indoor
  if (b1 && b2)   return ((b1.wallAttenuation ?? defaultWallLoss) + // through two walls
                           (b2.wallAttenuation ?? defaultWallLoss)) * 0.75;
  return 0; // both outdoor
}

// ─── Configurable Signal Quality Standards (5-Tier Standard) ─────────────
export const SIGNAL_CATEGORIES = {
  STRONG: {
    key: 'strong',
    label: 'Strong',
    minRssi: -60,
    color: '#16a34a',       // Vibrant Green
    bgLight: '#dcfce7',
    textDark: '#15803d',
    description: 'Generally suitable for everyday browsing, online learning, and video calls, subject to capacity and interference.',
  },
  MODERATE: {
    key: 'moderate',
    label: 'Moderate',
    minRssi: -67,
    color: '#ca8a04',       // Balanced Yellow/Amber
    bgLight: '#fef9c3',
    textDark: '#854d0e',
    description: 'Generally suitable for ordinary campus connectivity, but performance may vary with congestion and interference.',
  },
  WEAK: {
    key: 'weak',
    label: 'Weak',
    minRssi: -75,
    color: '#ea580c',       // Orange
    bgLight: '#ffedd5',
    textDark: '#9a3412',
    description: 'Connections may become slower or less reliable, especially for video calls and high-demand applications.',
  },
  VERY_WEAK: {
    key: 'very_weak',
    label: 'Very Weak',
    minRssi: -82,
    color: '#dc2626',       // Red
    bgLight: '#fee2e2',
    textDark: '#991b1b',
    description: 'Users may experience unstable connections, reduced throughput, or interruptions.',
  },
  UNCOVERED: {
    key: 'uncovered',
    label: 'Uncovered',
    minRssi: -Infinity,
    color: '#64748b',       // Neutral Grey
    bgLight: '#f1f5f9',
    textDark: '#334155',
    description: 'No enabled, eligible AP provides a signal above the model\'s configured minimum usable threshold (-82 dBm).',
  },
};

/**
 * Returns a standardized signal quality category for the given RSSI value.
 * Thresholds follow realistic Wi-Fi campus planning parameters:
 * - Strong:    >= -60 dBm (Green)
 * - Moderate:  -60 to -67 dBm (Yellow)
 * - Weak:      -67 to -75 dBm (Orange)
 * - Very Weak: -75 to -82 dBm (Red)
 * - Uncovered: < -82 dBm (Grey)
 */
export function getSignalCategory(rssi, minThreshold = -82) {
  if (rssi === null || rssi === undefined || rssi < minThreshold || rssi <= -99) {
    return { ...SIGNAL_CATEGORIES.UNCOVERED, label: 'Disconnected' };
  }
  if (rssi >= -60) {
    return SIGNAL_CATEGORIES.STRONG;
  }
  if (rssi >= -67) {
    return SIGNAL_CATEGORIES.MODERATE;
  }
  if (rssi >= -75) {
    return SIGNAL_CATEGORIES.WEAK;
  }
  return SIGNAL_CATEGORIES.VERY_WEAK;
}

// ─── RSSI Calculation ───────────────────────────────────────────────────────

/**
 * Estimates received signal strength (dBm) at `point` from `ap`.
 * Returns -100 if the AP is offline.
 * Supports frequency-band dependent reference loss:
 * - 2.4 GHz: PL(d0) = 40 dB
 * - 5 GHz:   PL(d0) = 47 dB
 * - 6 GHz:   PL(d0) = 48.5 dB
 */
export function calculateRSSI(ap, point, radioConfig = DEFAULT_RADIO_CONFIG, buildings = DEFAULT_BUILDINGS) {
  if (!ap?.isOnline) return -100;

  const d   = calculateDistanceMeters(ap, point);
  const d0  = Math.max(0.1, radioConfig.d0 ?? 1.0);
  const n   = radioConfig.pathLossExponent ?? 2.8;
  
  // Frequency band reference loss
  let pl0 = radioConfig.plD0 ?? 40.0;
  if (ap.band?.includes('6 GHz')) {
    pl0 = 48.5;
  } else if (ap.band?.includes('5 GHz') && !ap.band?.includes('2.4')) {
    pl0 = 47.0;
  } else if (ap.band?.includes('2.4/5')) {
    // Dual band: client selects optimal band; average ~43.5 dB
    pl0 = 43.5;
  }

  const pTx = ap.txPower !== undefined ? ap.txPower : (radioConfig.txPowerDefault ?? 20);

  const Lobstruct = calculateObstructionLoss(point, ap, buildings, radioConfig.wallAttenuationDefault ?? 8);
  const pathLoss  = pl0 + 10 * n * Math.log10(d / d0) + Lobstruct;
  const rssi      = pTx - pathLoss;

  return Math.min(-20, Math.max(-100, parseFloat(rssi.toFixed(1))));
}

// ─── User → AP Association ──────────────────────────────────────────────────

/**
 * Determines the best eligible AP for a simulated user.
 * Applies a hysteresis margin to reduce unnecessary handovers.
 */
export function evaluateUserAssociation(user, accessPoints, radioConfig = DEFAULT_RADIO_CONFIG, buildings = DEFAULT_BUILDINGS) {
  const onlineAPs = accessPoints.filter((ap) => ap.isOnline);

  if (onlineAPs.length === 0) {
    return {
      connectedApId: null, rssi: -100, isHandover: false, prevApId: user.connectedApId ?? null,
      signalCategory: getSignalCategory(-100, radioConfig.minRssiThreshold),
    };
  }

  const apSignals = onlineAPs.map((ap) => ({
    ap,
    rssi: calculateRSSI(ap, user, radioConfig, buildings),
  }));

  const eligible = apSignals.filter((s) => s.rssi >= radioConfig.minRssiThreshold);

  if (eligible.length === 0) {
    return {
      connectedApId: null, rssi: -100,
      isHandover: !!user.connectedApId, prevApId: user.connectedApId ?? null,
      signalCategory: getSignalCategory(-100, radioConfig.minRssiThreshold),
    };
  }

  eligible.sort((a, b) => b.rssi - a.rssi);
  const best       = eligible[0];
  const currentId  = user.connectedApId;
  const currentSig = eligible.find((s) => s.ap.id === currentId);

  if (currentId && currentSig) {
    const hysteresis = radioConfig.hysteresisMargin ?? 4.0;
    if (best.ap.id !== currentId && best.rssi > currentSig.rssi + hysteresis) {
      return {
        connectedApId: best.ap.id, rssi: best.rssi,
        isHandover: true, prevApId: currentId,
        oldRssi: currentSig.rssi, newRssi: best.rssi,
        signalCategory: getSignalCategory(best.rssi, radioConfig.minRssiThreshold),
      };
    }
    return {
      connectedApId: currentId, rssi: currentSig.rssi,
      isHandover: false, prevApId: currentId,
      signalCategory: getSignalCategory(currentSig.rssi, radioConfig.minRssiThreshold),
    };
  }

  return {
    connectedApId: best.ap.id, rssi: best.rssi,
    isHandover: Boolean(currentId && currentId !== best.ap.id), prevApId: currentId ?? null,
    oldRssi: user.rssi ?? -100, newRssi: best.rssi,
    signalCategory: getSignalCategory(best.rssi, radioConfig.minRssiThreshold),
  };
}

// ─── AP Metrics ─────────────────────────────────────────────────────────────

/**
 * Computes load metrics for a single access point.
 * Utilization is the higher of user-count ratio and bandwidth ratio.
 */
export function calculateAPMetrics(ap, connectedUsers = [], thresholds = DEFAULT_RADIO_CONFIG.congestionThresholds) {
  if (!ap.isOnline) {
    return {
      connectedCount: 0, maxCapacity: ap.maxUsers, userUtilization: 0,
      offeredBwMbps: 0, servedBwMbps: 0, bandwidthCapacityMbps: ap.bandwidthMbps,
      bandwidthUtilization: 0, utilizationPercent: 0,
      status: 'Offline', statusColor: '#94a3b8', loadClass: 'load-offline',
      isOverloaded: false, averageRssi: 0,
    };
  }

  const count      = connectedUsers.length;
  const userCap    = Math.max(1, ap.maxUsers ?? 30);
  const userUtil   = (count / userCap) * 100;
  const offered    = connectedUsers.reduce((s, u) => s + (u.demandMbps ?? 3.0), 0);
  const bwCap      = Math.max(1, ap.bandwidthMbps ?? 200);
  const bwUtil     = (offered / bwCap) * 100;
  const util       = Math.min(100, Math.max(userUtil, bwUtil));
  const served     = Math.min(offered, bwCap);
  const avgRssi    = count > 0
    ? connectedUsers.reduce((s, u) => s + (u.rssi ?? -75), 0) / count
    : -60;

  let status = 'Low', statusColor = '#16a34a', loadClass = 'load-low', isOverloaded = false;
  if (util >= thresholds.critical) {
    status = 'Overloaded'; statusColor = '#dc2626'; loadClass = 'load-overloaded'; isOverloaded = true;
  } else if (util >= thresholds.moderate) {
    status = 'High';       statusColor = '#d97706'; loadClass = 'load-high';       isOverloaded = true;
  } else if (util >= thresholds.low) {
    status = 'Moderate';   statusColor = '#2563eb'; loadClass = 'load-moderate';
  }

  return {
    connectedCount: count, maxCapacity: userCap,
    userUtilization:       parseFloat(userUtil.toFixed(1)),
    offeredBwMbps:         parseFloat(offered.toFixed(1)),
    servedBwMbps:          parseFloat(served.toFixed(1)),
    bandwidthCapacityMbps: bwCap,
    bandwidthUtilization:  parseFloat(bwUtil.toFixed(1)),
    utilizationPercent:    parseFloat(util.toFixed(1)),
    status, statusColor, loadClass, isOverloaded,
    averageRssi: parseFloat(avgRssi.toFixed(1)),
  };
}

// ─── Campus-wide Network Health ─────────────────────────────────────────────

/** Computes a summary health score (0–100) for the whole campus network. */
export function calculateNetworkHealth(apsWithMetrics, users) {
  const onlineAps    = apsWithMetrics.filter((ap) => ap.isOnline);
  const connected    = users.filter((u) => u.connectedApId);
  const weak         = connected.filter((u) => u.rssi < -70);
  const overloaded   = onlineAps.filter((ap) => ap.metrics?.isOverloaded);

  if (onlineAps.length === 0) {
    return { status: 'Critical', label: 'No Access Points', score: 0, color: '#dc2626',
             reason: 'All access points are offline or removed.' };
  }

  const disconnRate = (users.length - connected.length) / Math.max(1, users.length);
  const weakRate    = weak.length / Math.max(1, connected.length);
  const overRate    = overloaded.length / Math.max(1, onlineAps.length);

  let score = 100 - disconnRate * 45 - weakRate * 30 - overRate * 25;
  score = Math.max(0, Math.min(100, Math.round(score)));

  if (score >= 80 && overloaded.length === 0) {
    return { status: 'Healthy', label: 'Excellent', score, color: '#16a34a',
             reason: 'Strong coverage and well-balanced load across all access points.' };
  }
  if (score >= 60) {
    const issue = overloaded.length > 0
      ? `${overloaded.length} AP(s) experiencing high load.`
      : weakRate > 0.2
        ? `${Math.round(weakRate * 100)}% of users have weak signal.`
        : 'Minor network bottlenecks detected.';
    return { status: 'Moderate', label: 'Moderate', score, color: '#d97706', reason: issue };
  }
  return {
    status: 'Critical', label: 'Degraded', score, color: '#dc2626',
    reason: `${overloaded.length} overloaded AP(s) and ${Math.round(disconnRate * 100)}% users disconnected.`,
  };
}

// ─── Heatmap Color Mapping ──────────────────────────────────────────────────

/**
 * Maps an RSSI value (dBm) to an RGBA color string for the heatmap overlay.
 * Green = strong, Yellow = moderate, Orange = weak, Red = very weak, transparent = no signal.
 */
export function rssiToHeatmapColor(rssi, minSensitivity = -85, alpha = 0.55) {
  if (rssi <= minSensitivity) return 'rgba(0,0,0,0)';

  // Normalize 0 (weakest usable) → 1 (strongest)
  const norm = Math.max(0, Math.min(1, (rssi - minSensitivity) / (-45 - minSensitivity)));

  if (norm > 0.75) {
    const t = (norm - 0.75) / 0.25;
    return `rgba(22, 163, 74, ${(alpha * 0.75 + t * 0.25 * alpha).toFixed(2)})`; // Green
  }
  if (norm > 0.5) {
    const t = (norm - 0.5) / 0.25;
    const r = Math.round(22 + (1 - t) * 200);
    return `rgba(${r}, 163, ${Math.round(74 * t)}, ${alpha.toFixed(2)})`; // Green→Yellow
  }
  if (norm > 0.25) {
    return `rgba(217, 119, 6, ${(alpha * 0.85).toFixed(2)})`; // Amber/Orange
  }
  return `rgba(220, 38, 38, ${(alpha * 0.6 + norm * 0.4 * alpha).toFixed(2)})`; // Red
}

// ─── Coverage Grid Calculation ──────────────────────────────────────────────

/**
 * Calculates a coverage grid over the campus (2D canvas coordinate space).
 * Returns an array of { x, y, rssi, color } sample points.
 *
 * @param {object[]} accessPoints - List of access point objects
 * @param {object}   radioConfig  - Radio configuration
 * @param {object[]} buildings    - Building list (for obstruction)
 * @param {number}   gridStep     - Sample spacing in canvas pixels (default 20)
 * @returns {{ x: number, y: number, rssi: number, color: string }[]}
 */
export function calculateCoverageGrid(
  accessPoints, radioConfig = DEFAULT_RADIO_CONFIG,
  buildings = DEFAULT_BUILDINGS, gridStep = 20
) {
  const W = 1000, H = 700;
  const onlineAPs = accessPoints.filter((ap) => ap.isOnline);
  const points = [];

  for (let x = gridStep / 2; x < W; x += gridStep) {
    for (let y = gridStep / 2; y < H; y += gridStep) {
      const pt = { x, y };
      let bestRssi = -200;
      for (const ap of onlineAPs) {
        const r = calculateRSSI(ap, pt, radioConfig, buildings);
        if (r > bestRssi) bestRssi = r;
      }
      if (bestRssi > -200) {
        points.push({ x, y, rssi: bestRssi, color: rssiToHeatmapColor(bestRssi) });
      }
    }
  }
  return points;
}

/**
 * Estimates campus coverage percentage (fraction of grid points above minRssiThreshold).
 */
export function estimateCoveragePercent(coverageGrid, minThreshold = -82) {
  if (coverageGrid.length === 0) return 0;
  const covered = coverageGrid.filter((p) => p.rssi >= minThreshold).length;
  return Math.round((covered / coverageGrid.length) * 100);
}
