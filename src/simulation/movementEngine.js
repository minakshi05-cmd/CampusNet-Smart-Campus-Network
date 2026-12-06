/**
 * AirScape Movement Engine
 * Controls simulated user positions, pathfinding, and scenario behavior.
 * Users move continuously between meaningful campus destinations.
 */

import { DEFAULT_BUILDINGS, CAMPUS_ZONES, CAMPUS_WIDTH, CAMPUS_HEIGHT } from '../constants/campusData.js';

/** Returns a random point inside a building's 2D footprint. */
export function getRandomPointInBuilding(building, margin = 20) {
  if (!building) return { x: 500, y: 350 };
  return {
    x: Math.round(building.x + margin + Math.random() * Math.max(1, building.width  - margin * 2)),
    y: Math.round(building.y + margin + Math.random() * Math.max(1, building.height - margin * 2)),
  };
}

/** Returns a random point in a courtyard or central walkway area. */
export function getRandomOutdoorPoint() {
  const courtyard = CAMPUS_ZONES.find((z) => z.id === 'z-courtyard');
  if (courtyard && Math.random() > 0.4) {
    return {
      x: Math.round(courtyard.x + Math.random() * courtyard.width),
      y: Math.round(courtyard.y + Math.random() * courtyard.height),
    };
  }
  return {
    x: Math.round(300 + Math.random() * 400),
    y: Math.round(250 + Math.random() * 220),
  };
}

/** Picks a plausible destination for a user given the active scenario. */
export function selectScenarioDestination(user, scenarioId = 'normal', buildings = DEFAULT_BUILDINGS) {
  const find = (id) => buildings.find((b) => b.id === id);

  switch (scenarioId) {
    case 'auditorium_event': {
      const aud = find('b-auditorium');
      if (aud && Math.random() < 0.85) return getRandomPointInBuilding(aud, 15);
      break;
    }
    case 'library_rush': {
      const lib = find('b-lib');
      if (lib && Math.random() < 0.80) return getRandomPointInBuilding(lib, 20);
      break;
    }
    case 'canteen_rush': {
      const can = find('b-canteen');
      if (can && Math.random() < 0.70) return getRandomPointInBuilding(can, 15);
      return getRandomOutdoorPoint();
    }
    case 'class_change': {
      const academic = buildings.filter((b) => ['b-eng', 'b-lab', 'b-lib'].includes(b.id));
      const target   = academic[Math.floor(Math.random() * academic.length)];
      if (target && Math.random() < 0.75) return getRandomPointInBuilding(target, 15);
      return getRandomOutdoorPoint();
    }
    default:
      break;
  }

  // Normal day: role-based distribution
  if (user.type === 'Faculty') {
    const preferred = buildings.filter((b) => ['b-eng', 'b-admin', 'b-lab'].includes(b.id));
    const b = preferred[Math.floor(Math.random() * preferred.length)];
    return getRandomPointInBuilding(b, 20);
  }
  if (user.type === 'Staff') {
    const preferred = buildings.filter((b) => ['b-admin', 'b-canteen'].includes(b.id));
    const b = preferred[Math.floor(Math.random() * preferred.length)];
    return getRandomPointInBuilding(b, 20);
  }

  // Students: distributed across campus
  const roll = Math.random();
  if (roll < 0.25) return getRandomPointInBuilding(find('b-eng'),  15);
  if (roll < 0.50) return getRandomPointInBuilding(find('b-lib'),  15);
  if (roll < 0.70) return getRandomPointInBuilding(find('b-lab'),  15);
  if (roll < 0.85) return getRandomPointInBuilding(find('b-canteen'), 15);
  return getRandomOutdoorPoint();
}

/**
 * Advances all user positions by one simulation tick.
 * Users walk toward their target; upon arrival they pick a new destination.
 *
 * @param {object[]} users          - Current user state
 * @param {string}   scenarioId     - Active scenario ID
 * @param {number}   speedMultiplier- Simulation speed multiplier
 * @param {object[]} buildings      - Building list (for destination selection)
 * @returns {object[]} Updated user array
 */
export function stepUserPositions(
  users,
  scenarioId    = 'normal',
  speedMultiplier = 1.0,
  buildings     = DEFAULT_BUILDINGS
) {
  const stepBase = 2.2 * speedMultiplier;

  return users.map((user) => {
    let target = user.target;

    // Check distance to current target
    const hasTarget = target && typeof target.x === 'number';
    let distToTarget = 0;
    if (hasTarget) {
      const dx = target.x - user.x;
      const dy = target.y - user.y;
      distToTarget = Math.sqrt(dx * dx + dy * dy);
    }

    // Assign new target when arrived or randomly (simulates pausing)
    if (!hasTarget || distToTarget < 12 || Math.random() < 0.004) {
      target = selectScenarioDestination(user, scenarioId, buildings);
    }

    // Move toward target
    const dx = target.x - user.x;
    const dy = target.y - user.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist <= 1) return { ...user, target };

    const spd     = (user.baseSpeed ?? 1.0) * stepBase;
    const moveDist = Math.min(dist, spd);
    const vx       = (dx / dist) * moveDist;
    const vy       = (dy / dist) * moveDist;

    // Small jitter avoids grid lock and looks more natural
    const jx = (Math.random() - 0.5) * 0.5;
    const jy = (Math.random() - 0.5) * 0.5;

    return {
      ...user,
      x:         parseFloat(Math.max(30, Math.min(CAMPUS_WIDTH  - 30, user.x + vx + jx)).toFixed(1)),
      y:         parseFloat(Math.max(30, Math.min(CAMPUS_HEIGHT - 30, user.y + vy + jy)).toFixed(1)),
      target,
      isMoving:  dist > 10,
    };
  });
}
