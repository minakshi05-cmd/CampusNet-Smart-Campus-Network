// AirScape Campus Data — 3D coordinates, buildings, access points, users, scenarios
// All 3D positions use Three.js coordinate system: X=right, Y=up, Z=forward(into screen)
// Campus ground plane is at Y=0. Buildings rise upward (positive Y).
// Campus spans roughly X: -40 to +40, Z: -30 to +30 (meters)

// ─── Campus Dimensions ─────────────────────────────────────────────────────
// 2D legacy canvas coordinates (kept for backward compat with wireless model):
export const CAMPUS_WIDTH  = 1000;
export const CAMPUS_HEIGHT = 700;
export const PIXELS_PER_METER = 8; // 1 pixel ≈ 0.125 m → campus ≈ 125m × 87.5m

// 3D scale factor: 3D unit = 0.08 * pixel
export const SCALE = 0.08; // multiply 2D pixel coords by this to get 3D units

// Helper: convert 2D canvas coords to 3D world position
export function canvasTo3D(x, y) {
  // Canvas center is roughly (500, 350) → maps to 3D (0, 0, 0)
  return {
    x: (x - 500) * SCALE,
    z: (y - 350) * SCALE,
    y: 0,
  };
}

// ─── Buildings ─────────────────────────────────────────────────────────────
export const DEFAULT_BUILDINGS = [
  {
    id: 'b-eng',
    name: 'Engineering Block',
    shortName: 'ENG',
    type: 'academic',
    // 2D canvas coords (for wireless model)
    x: 60, y: 70, width: 240, height: 180,
    // 3D world position (center of building footprint, at ground level)
    pos3d: { x: -23.2, y: 0, z: -19.6 },
    size3d: { w: 19.2, h: 6, d: 14.4 }, // width, height(stories), depth
    color: '#3b82f6',       // Blue
    roofColor: '#1d4ed8',
    wallAttenuation: 8,
    description: 'Multi-story lecture halls, faculty offices, and engineering labs.',
    capacity: 150,
    icon: '🏫',
  },
  {
    id: 'b-lib',
    name: 'Central Library',
    shortName: 'LIB',
    type: 'study',
    x: 360, y: 60, width: 280, height: 190,
    pos3d: { x: 0, y: 0, z: -21.2 },
    size3d: { w: 22.4, h: 7, d: 15.2 },
    color: '#8b5cf6',       // Violet
    roofColor: '#6d28d9',
    wallAttenuation: 9,
    description: 'Silent reading zones, digital archives, group study rooms, and study pods.',
    capacity: 200,
    icon: '📚',
  },
  {
    id: 'b-lab',
    name: 'Computer Laboratory',
    shortName: 'LAB',
    type: 'tech',
    x: 700, y: 70, width: 240, height: 200,
    pos3d: { x: 22.4, y: 0, z: -20.4 },
    size3d: { w: 19.2, h: 5, d: 16 },
    color: '#10b981',       // Emerald
    roofColor: '#059669',
    wallAttenuation: 10,
    description: 'High-density workstation clusters, AI and networking laboratories.',
    capacity: 120,
    icon: '💻',
  },
  {
    id: 'b-canteen',
    name: 'Campus Canteen',
    shortName: 'CAN',
    type: 'social',
    x: 60, y: 360, width: 260, height: 190,
    pos3d: { x: -23.6, y: 0, z: 8.8 },
    size3d: { w: 20.8, h: 4, d: 15.2 },
    color: '#f59e0b',       // Amber
    roofColor: '#d97706',
    wallAttenuation: 6,
    description: 'Dining areas, cafeteria counters, and student lounges.',
    capacity: 180,
    icon: '🍽️',
  },
  {
    id: 'b-auditorium',
    name: 'Main Auditorium',
    shortName: 'AUD',
    type: 'events',
    x: 680, y: 350, width: 260, height: 220,
    pos3d: { x: 22.4, y: 0, z: 9.6 },
    size3d: { w: 20.8, h: 9, d: 17.6 },
    color: '#ef4444',       // Red
    roofColor: '#dc2626',
    wallAttenuation: 12,
    description: '800-seat amphitheater for conferences, symposiums, and cultural events.',
    capacity: 350,
    icon: '🎭',
  },
  {
    id: 'b-admin',
    name: 'Administration Block',
    shortName: 'ADM',
    type: 'admin',
    x: 370, y: 470, width: 260, height: 170,
    pos3d: { x: 0, y: 0, z: 12.0 },
    size3d: { w: 20.8, h: 5, d: 13.6 },
    color: '#64748b',       // Slate
    roofColor: '#475569',
    wallAttenuation: 7,
    description: "Vice-chancellor's office, registrar, and finance administration.",
    capacity: 80,
    icon: '🏛️',
  },
];

// ─── Campus Zones (outdoor areas) ──────────────────────────────────────────
export const CAMPUS_ZONES = [
  {
    id: 'z-courtyard',
    name: 'Central Courtyard',
    x: 360, y: 280, width: 280, height: 160,
    pos3d: { x: 0, y: 0, z: -1.2 },
    size3d: { w: 22.4, d: 12.8 },
    type: 'outdoor',
    description: 'Open lawn with paved walkways, gazebo, benches, and gathering spots.',
  },
  {
    id: 'z-entrance',
    name: 'South Gate & Plaza',
    x: 430, y: 650, width: 140, height: 45,
    pos3d: { x: 0, y: 0, z: 24 },
    size3d: { w: 11.2, d: 3.6 },
    type: 'outdoor',
    description: 'Main campus security checkpoint and vehicular entrance.',
  },
];

// Walkway pairs (2D canvas coords) — used in movement engine
export const WALKWAYS = [
  { x1: 500, y1: 250, x2: 500, y2: 470 },
  { x1: 180, y1: 250, x2: 500, y2: 360 },
  { x1: 700, y1: 170, x2: 500, y2: 360 },
  { x1: 320, y1: 450, x2: 500, y2: 360 },
  { x1: 680, y1: 460, x2: 500, y2: 360 },
  { x1: 500, y1: 470, x2: 500, y2: 670 },
];

// ─── Default Access Points ──────────────────────────────────────────────────
export const DEFAULT_ACCESS_POINTS = [
  {
    id: 'AP-01',
    name: 'Engineering Hall',
    buildingId: 'b-eng',
    x: 180, y: 160,   // 2D canvas coords
    txPower: 20,
    channel: 1,
    band: '2.4/5 GHz',
    maxUsers: 30,
    bandwidthMbps: 200,
    isOnline: true,
    installationYear: 2024,
  },
  {
    id: 'AP-02',
    name: 'Library West',
    buildingId: 'b-lib',
    x: 440, y: 150,
    txPower: 20,
    channel: 6,
    band: '2.4/5 GHz',
    maxUsers: 35,
    bandwidthMbps: 300,
    isOnline: true,
    installationYear: 2024,
  },
  {
    id: 'AP-03',
    name: 'Library East',
    buildingId: 'b-lib',
    x: 570, y: 150,
    txPower: 18,
    channel: 11,
    band: '5 GHz',
    maxUsers: 25,
    bandwidthMbps: 250,
    isOnline: true,
    installationYear: 2025,
  },
  {
    id: 'AP-04',
    name: 'Computer Lab',
    buildingId: 'b-lab',
    x: 820, y: 170,
    txPower: 20,
    channel: 6,
    band: '5 GHz (Wi-Fi 6)',
    maxUsers: 40,
    bandwidthMbps: 400,
    isOnline: true,
    installationYear: 2025,
  },
  {
    id: 'AP-05',
    name: 'Canteen',
    buildingId: 'b-canteen',
    x: 190, y: 450,
    txPower: 19,
    channel: 11,
    band: '2.4/5 GHz',
    maxUsers: 25,
    bandwidthMbps: 150,
    isOnline: true,
    installationYear: 2023,
  },
  {
    id: 'AP-06',
    name: 'Auditorium',
    buildingId: 'b-auditorium',
    x: 810, y: 460,
    txPower: 20,
    channel: 1,
    band: '2.4/5 GHz',
    maxUsers: 35,
    bandwidthMbps: 250,
    isOnline: true,
    installationYear: 2024,
  },
  {
    id: 'AP-07',
    name: 'Admin Block',
    buildingId: 'b-admin',
    x: 500, y: 550,
    txPower: 18,
    channel: 6,
    band: '2.4/5 GHz',
    maxUsers: 20,
    bandwidthMbps: 150,
    isOnline: true,
    installationYear: 2023,
  },
];

// ─── Default Users ──────────────────────────────────────────────────────────
export const DEFAULT_USERS = [
  { id: 'USR-01', name: 'Aarav', type: 'Student', x: 150, y: 130, demandMbps: 3.5, baseSpeed: 1.2 },
  { id: 'USR-02', name: 'Priya', type: 'Student', x: 210, y: 190, demandMbps: 4.0, baseSpeed: 1.0 },
  { id: 'USR-03', name: 'Rohan', type: 'Student', x: 420, y: 130, demandMbps: 2.0, baseSpeed: 0.8 },
  { id: 'USR-04', name: 'Sneha', type: 'Student', x: 460, y: 180, demandMbps: 5.5, baseSpeed: 0.9 },
  { id: 'USR-05', name: 'Kavya', type: 'Student', x: 550, y: 120, demandMbps: 2.5, baseSpeed: 1.1 },
  { id: 'USR-06', name: 'Vikram', type: 'Student', x: 590, y: 170, demandMbps: 6.0, baseSpeed: 1.3 },
  { id: 'USR-07', name: 'Ananya', type: 'Student', x: 770, y: 140, demandMbps: 7.0, baseSpeed: 1.0 },
  { id: 'USR-08', name: 'Aditya', type: 'Student', x: 840, y: 190, demandMbps: 8.5, baseSpeed: 1.1 },
  { id: 'USR-09', name: 'Ishaan', type: 'Student', x: 860, y: 130, demandMbps: 6.5, baseSpeed: 0.9 },
  { id: 'USR-10', name: 'Diya', type: 'Student', x: 130, y: 420, demandMbps: 3.0, baseSpeed: 1.4 },
  { id: 'USR-11', name: 'Tanvi', type: 'Student', x: 190, y: 480, demandMbps: 4.2, baseSpeed: 1.2 },
  { id: 'USR-12', name: 'Arjun', type: 'Student', x: 240, y: 410, demandMbps: 2.8, baseSpeed: 1.1 },
  { id: 'USR-13', name: 'Meera', type: 'Student', x: 760, y: 420, demandMbps: 4.5, baseSpeed: 1.0 },
  { id: 'USR-14', name: 'Karthik', type: 'Student', x: 830, y: 500, demandMbps: 5.0, baseSpeed: 1.3 },
  { id: 'USR-15', name: 'Siddharth', type: 'Student', x: 490, y: 340, demandMbps: 3.0, baseSpeed: 1.5 },
  { id: 'USR-16', name: 'Riya', type: 'Student', x: 520, y: 310, demandMbps: 2.5, baseSpeed: 1.2 },
  { id: 'USR-17', name: 'Varun', type: 'Student', x: 440, y: 360, demandMbps: 3.8, baseSpeed: 1.4 },
  { id: 'USR-18', name: 'Neha', type: 'Student', x: 560, y: 350, demandMbps: 4.1, baseSpeed: 1.1 },
  { id: 'USR-19', name: 'Dr. Sharma', type: 'Faculty', x: 110, y: 110, demandMbps: 6.0, baseSpeed: 0.7 },
  { id: 'USR-20', name: 'Prof. Verma', type: 'Faculty', x: 250, y: 120, demandMbps: 5.5, baseSpeed: 0.8 },
  { id: 'USR-21', name: 'Dr. Menon', type: 'Faculty', x: 730, y: 110, demandMbps: 8.0, baseSpeed: 0.7 },
  { id: 'USR-22', name: 'Dr. Gupta', type: 'Faculty', x: 470, y: 510, demandMbps: 5.0, baseSpeed: 0.6 },
  { id: 'USR-23', name: 'Prof. Rao', type: 'Faculty', x: 540, y: 520, demandMbps: 4.8, baseSpeed: 0.6 },
  { id: 'USR-24', name: 'Dr. Joshi', type: 'Faculty', x: 410, y: 110, demandMbps: 3.5, baseSpeed: 0.8 },
  { id: 'USR-25', name: 'Rajesh', type: 'Staff', x: 460, y: 590, demandMbps: 2.0, baseSpeed: 0.9 },
  { id: 'USR-26', name: 'Sunita', type: 'Staff', x: 540, y: 580, demandMbps: 2.2, baseSpeed: 0.9 },
  { id: 'USR-27', name: 'Manoj', type: 'Staff', x: 120, y: 490, demandMbps: 1.8, baseSpeed: 1.0 },
  { id: 'USR-28', name: 'Deepa', type: 'Staff', x: 250, y: 490, demandMbps: 2.5, baseSpeed: 0.8 },
  { id: 'USR-29', name: 'Amit', type: 'Staff', x: 480, y: 660, demandMbps: 1.5, baseSpeed: 1.1 },
  { id: 'USR-30', name: 'Kiran', type: 'Staff', x: 880, y: 470, demandMbps: 2.0, baseSpeed: 0.9 },
];

// ─── Movement Scenarios ─────────────────────────────────────────────────────
export const MOVEMENT_SCENARIOS = {
  normal: {
    id: 'normal',
    name: 'Normal Day',
    description: 'Balanced distribution across all campus buildings.',
    icon: '☀️',
    trafficMultiplier: 1.0,
  },
  class_change: {
    id: 'class_change',
    name: 'Class Change',
    description: 'Students move actively between Engineering, Labs, and Library.',
    icon: '🔄',
    trafficMultiplier: 1.2,
  },
  library_rush: {
    id: 'library_rush',
    name: 'Library Rush',
    description: 'Surge of students converging on the Central Library.',
    icon: '📚',
    trafficMultiplier: 1.4,
  },
  canteen_rush: {
    id: 'canteen_rush',
    name: 'Canteen Rush',
    description: 'High density flocking towards Canteen and Courtyard.',
    icon: '🍽️',
    trafficMultiplier: 1.5,
  },
  auditorium_event: {
    id: 'auditorium_event',
    name: 'Campus Event',
    description: 'Mass assembly at Main Auditorium causing peak load.',
    icon: '🎭',
    trafficMultiplier: 1.8,
  },
};
