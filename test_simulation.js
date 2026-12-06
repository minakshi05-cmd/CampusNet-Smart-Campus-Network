// Automated Verification Test Suite for CampusNet Twin Wireless Simulation Engine
// Tests Log-Distance Path Loss, AP Association, Hysteresis, Congestion, and Scenarios

import {
  DEFAULT_BUILDINGS,
  DEFAULT_ACCESS_POINTS,
  DEFAULT_USERS,
  MOVEMENT_SCENARIOS,
  CAMPUS_WIDTH,
  CAMPUS_HEIGHT
} from './src/constants/campusData.js';

import {
  DEFAULT_RADIO_CONFIG,
  calculateDistanceMeters,
  calculateObstructionLoss,
  calculateRSSI,
  getSignalCategory,
  evaluateUserAssociation,
  calculateAPMetrics,
  calculateNetworkHealth,
  rssiToHeatmapColor
} from './src/simulation/wirelessModel.js';

import { stepUserPositions, selectScenarioDestination } from './src/simulation/movementEngine.js';

console.log('=== RUNNING CAMPUSNET TWIN VERIFICATION SUITE ===\n');

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}: ${details}`);
    process.exitCode = 1;
  }
}

// TEST 1: Default Data Integrity
assert(DEFAULT_BUILDINGS.length === 6, 'Campus has 6 architectural buildings');
assert(DEFAULT_ACCESS_POINTS.length === 7, 'Campus starts with 7 Access Points');
assert(DEFAULT_USERS.length === 30, 'Campus starts with 30 Virtual Users');

// TEST 2: Log-Distance Path Loss Calculations
const ap1 = DEFAULT_ACCESS_POINTS[0]; // AP-01 at (180, 160), 20 dBm
const closePoint = { x: 188, y: 160 }; // 8px = 1.0 meter away, inside same building
const distClose = calculateDistanceMeters(ap1, closePoint);
assert(Math.abs(distClose - 1.0) < 0.1, 'Distance conversion: 8 pixels = 1.0 meter');

const rssiClose = calculateRSSI(ap1, closePoint, DEFAULT_RADIO_CONFIG, DEFAULT_BUILDINGS);
// At 1m, PL(1m) = 40 dB, P_tx = 20 dBm -> RSSI should be ~ -20 dBm (clamped to max -20)
assert(rssiClose <= -20 && rssiClose >= -25, `Close RSSI at 1m is realistic: ${rssiClose} dBm`);

// Outdoor point far away: e.g. (500, 350)
const farPoint = { x: 500, y: 350 };
const rssiFar = calculateRSSI(ap1, farPoint, DEFAULT_RADIO_CONFIG, DEFAULT_BUILDINGS);
assert(rssiFar < rssiClose, `Signal degrades with distance: Far (${rssiFar} dBm) < Close (${rssiClose} dBm)`);

// Wall Obstruction Loss
const lossThroughWall = calculateObstructionLoss(farPoint, ap1, DEFAULT_BUILDINGS);
assert(lossThroughWall > 0, `Wall attenuation detected crossing building boundary: ${lossThroughWall} dB`);

// TEST 3: Signal Categories
assert(getSignalCategory(-45).label === 'Excellent', 'RSSI -45 dBm is Excellent');
assert(getSignalCategory(-55).label === 'Good', 'RSSI -55 dBm is Good');
assert(getSignalCategory(-65).label === 'Fair', 'RSSI -65 dBm is Fair');
assert(getSignalCategory(-75).label === 'Weak', 'RSSI -75 dBm is Weak');
assert(getSignalCategory(-88, -82).label === 'Disconnected', 'RSSI -88 dBm is Disconnected below -82 dBm threshold');

// TEST 4: Association & Handover Hysteresis
const testUser = { id: 'U-TEST', name: 'Test User', x: 440, y: 150, connectedApId: 'AP-02' };
const assoc1 = evaluateUserAssociation(testUser, DEFAULT_ACCESS_POINTS, DEFAULT_RADIO_CONFIG, DEFAULT_BUILDINGS);
assert(assoc1.connectedApId === 'AP-02', 'User stays connected to AP-02 when close to AP-02');
assert(!assoc1.isHandover, 'No handover when already connected to strongest AP');

// Move user near AP-03 at (570, 150)
const testUserMoved = { id: 'U-TEST', name: 'Test User', x: 565, y: 150, connectedApId: 'AP-02' };
const assoc2 = evaluateUserAssociation(testUserMoved, DEFAULT_ACCESS_POINTS, DEFAULT_RADIO_CONFIG, DEFAULT_BUILDINGS);
assert(assoc2.connectedApId === 'AP-03', 'Handover triggered to AP-03 when approaching AP-03');
assert(assoc2.isHandover === true, 'isHandover flag is true during AP transition');
assert(assoc2.prevApId === 'AP-02', 'Previous AP correctly logged as AP-02');

// TEST 5: Congestion and Throttling
const mockClients = [
  { demandMbps: 10 },
  { demandMbps: 15 },
  { demandMbps: 20 },
  { demandMbps: 25 }
];
const smallAp = { id: 'AP-SMALL', maxUsers: 5, bandwidthMbps: 50, isOnline: true };
const metrics = calculateAPMetrics(smallAp, mockClients, DEFAULT_RADIO_CONFIG.congestionThresholds);
assert(metrics.connectedCount === 4, 'Connected count is 4');
assert(metrics.maxCapacity === 5, 'Max capacity is 5');
assert(metrics.userUtilization === 80, 'User capacity utilization is 80%');
assert(metrics.offeredBwMbps === 70, 'Offered bandwidth is 70 Mbps');
assert(metrics.bandwidthUtilization === 140, 'Bandwidth utilization is 140%');
assert(metrics.utilizationPercent === 100, 'Overall utilization clamped to 100%');
assert(metrics.status === 'Critical', 'AP status classified as Critical');
assert(metrics.isOverloaded === true, 'isOverloaded flag is true');
assert(metrics.servedBwMbps === 50, 'Served bandwidth throttled to AP capacity of 50 Mbps');

// TEST 6: Offline AP Behavior
const offlineAp = { id: 'AP-OFF', maxUsers: 30, bandwidthMbps: 200, isOnline: false };
const offlineRssi = calculateRSSI(offlineAp, { x: 100, y: 100 }, DEFAULT_RADIO_CONFIG, DEFAULT_BUILDINGS);
assert(offlineRssi === -100, 'Offline AP reports -100 dBm (unreachable)');
const offlineMetrics = calculateAPMetrics(offlineAp, mockClients);
assert(offlineMetrics.status === 'Offline', 'Offline AP status is Offline');
assert(offlineMetrics.connectedCount === 0, 'Offline AP does not accept clients');

// TEST 7: Movement Engine
const steppedUsers = stepUserPositions(DEFAULT_USERS, 'normal', 1.0, DEFAULT_BUILDINGS);
assert(steppedUsers.length === DEFAULT_USERS.length, 'All users stepped in position');
steppedUsers.forEach((u) => {
  assert(
    u.x >= 20 && u.x <= CAMPUS_WIDTH - 20 && u.y >= 20 && u.y <= CAMPUS_HEIGHT - 20,
    `User ${u.id} kept within campus boundary (${u.x}, ${u.y})`
  );
});

// TEST 8: Movement Scenarios
const audTarget = selectScenarioDestination({ type: 'Student' }, 'auditorium_event', DEFAULT_BUILDINGS);
assert(audTarget.x >= 680 && audTarget.x <= 940, 'Auditorium scenario targets auditorium X bounds');
assert(audTarget.y >= 350 && audTarget.y <= 570, 'Auditorium scenario targets auditorium Y bounds');

// TEST 9: Network Health Score
const allAps = DEFAULT_ACCESS_POINTS.map((ap) => ({
  ...ap,
  metrics: calculateAPMetrics(ap, DEFAULT_USERS.filter((u) => u.connectedApId === ap.id))
}));
const health = calculateNetworkHealth(allAps, DEFAULT_USERS);
assert(['Healthy', 'Moderate', 'Critical'].includes(health.status), `Network health status is valid: ${health.status} (${health.score}/100)`);

// TEST 10: Heatmap Color Interpolation
const colStrong = rssiToHeatmapColor(-45);
const colWeak = rssiToHeatmapColor(-80);
const colNone = rssiToHeatmapColor(-95);
assert(colStrong.includes('rgba'), 'Strong RSSI produces rgba string');
assert(colWeak.includes('rgba'), 'Weak RSSI produces rgba string');
assert(colNone === 'rgba(0, 0, 0, 0)', 'Uncovered RSSI is transparent');

console.log(`\n=== RESULTS: ${passedTests} OF ${totalTests} TESTS PASSED ===\n`);
