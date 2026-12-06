/**
 * AirScape 3D Campus Architectural Twin
 * Built with React Three Fiber, Drei, and Three.js.
 * Renders a high-quality miniature architectural college campus with
 * multi-storey detailed buildings, courtyards, roads, walkways, streetlamps,
 * deterministic trees, stylized human figures, visible Wi-Fi AP markers,
 * and a continuous, translucent, non-flickering coverage heatmap overlay.
 */

import React, { useRef, useMemo, useState, useCallback, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls, Text, Html, Billboard,
} from '@react-three/drei';
import * as THREE from 'three';
import { useSimulation } from '../../context/SimulationContext';
import { CAMPUS_WIDTH, CAMPUS_HEIGHT, SCALE, PIXELS_PER_METER } from '../../constants/campusData';
import { calculateRSSI } from '../../simulation/wirelessModel';

// ─── Helper: 2D canvas coords (1000x700) → 3D world coords ──────────────────
function c2w(x, y) {
  return [(x - CAMPUS_WIDTH / 2) * SCALE, 0, (y - CAMPUS_HEIGHT / 2) * SCALE];
}

// ─── Ground, Walkways, Roads, and Central Plaza ────────────────────────────
function CampusGround() {
  return (
    <group>
      {/* Base ground terrain (campus lawn) */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]}>
        <planeGeometry args={[96, 76]} />
        <meshLambertMaterial color="#7ba85a" />
      </mesh>

      {/* Campus perimeter ring road (Asphalt) */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        <ringGeometry args={[35.5, 41, 64]} />
        <meshLambertMaterial color="#334155" />
      </mesh>

      {/* Road center dashed line */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]}>
        <ringGeometry args={[38.15, 38.35, 64]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>

      {/* Central Plaza (Paved Courtyard) */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -0.5]}>
        <planeGeometry args={[26, 16]} />
        <meshLambertMaterial color="#e2e8f0" />
      </mesh>

      {/* Decorative plaza border */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.018, -0.5]}>
        <ringGeometry args={[11, 11.4, 32]} />
        <meshLambertMaterial color="#94a3b8" />
      </mesh>

      {/* Central Plaza Fountain / Monument */}
      <group position={[0, 0, -0.5]}>
        {/* Outer basin rim */}
        <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
          <cylinderGeometry args={[2.4, 2.6, 0.6, 24]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
        </mesh>
        {/* Water surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.55, 0]}>
          <circleGeometry args={[2.2, 24]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.6} />
        </mesh>
        {/* Center column & spouts */}
        <mesh castShadow position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.4, 0.6, 1.2, 12]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <mesh castShadow position={[0, 1.8, 0]}>
          <sphereGeometry args={[0.45, 12, 12]} />
          <meshStandardMaterial color="#60a5fa" roughness={0.2} />
        </mesh>
      </group>

      {/* North-South Main Pedestrian Walkway */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 1.5]}>
        <planeGeometry args={[4.2, 42]} />
        <meshLambertMaterial color="#cbd5e1" />
      </mesh>

      {/* East-West Main Pedestrian Walkway */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, -0.5]}>
        <planeGeometry args={[74, 4.2]} />
        <meshLambertMaterial color="#cbd5e1" />
      </mesh>

      {/* Diagonal interconnecting walkways */}
      {[
        { x: -14, z: -10, angle: 0.42, length: 22 },
        { x: 14, z: -10, angle: -0.42, length: 22 },
        { x: -14, z: 9, angle: -0.42, length: 22 },
        { x: 14, z: 9, angle: 0.42, length: 22 },
      ].map((diag, i) => (
        <mesh
          key={i}
          receiveShadow
          rotation={[-Math.PI / 2, diag.angle, 0]}
          position={[diag.x, -0.014, diag.z]}
        >
          <planeGeometry args={[3.2, diag.length]} />
          <meshLambertMaterial color="#cbd5e1" />
        </mesh>
      ))}

      {/* Manicured Lawn Parterres in Courtyard Corners */}
      {[[-6.5, -4], [6.5, -4], [-6.5, 3], [6.5, 3]].map(([lx, lz], i) => (
        <mesh key={`parterre-${i}`} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[lx, -0.01, lz]}>
          <planeGeometry args={[7.5, 4.5]} />
          <meshLambertMaterial color="#4ade80" />
        </mesh>
      ))}
    </group>
  );
}

// ─── Fixed Deterministic Tree ──────────────────────────────────────────────
function CampusTree({ position, scale = 1, type = 'round' }) {
  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh castShadow position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.14, 0.22, 1.4, 8]} />
        <meshLambertMaterial color="#5c3a21" />
      </mesh>
      {/* Foliage */}
      {type === 'pine' ? (
        <>
          <mesh castShadow position={[0, 2.1, 0]}>
            <coneGeometry args={[1.3, 2.2, 8]} />
            <meshLambertMaterial color="#1b4d2e" />
          </mesh>
          <mesh castShadow position={[0, 3.1, 0]}>
            <coneGeometry args={[0.95, 1.8, 8]} />
            <meshLambertMaterial color="#2d6a4f" />
          </mesh>
        </>
      ) : (
        <>
          <mesh castShadow position={[0, 2.2, 0]}>
            <sphereGeometry args={[1.25, 10, 10]} />
            <meshLambertMaterial color="#2d6a4f" />
          </mesh>
          <mesh castShadow position={[0.2, 2.8, -0.1]}>
            <sphereGeometry args={[0.95, 8, 8]} />
            <meshLambertMaterial color="#40916c" />
          </mesh>
        </>
      )}
    </group>
  );
}

// ─── Modern LED Street Lamp ────────────────────────────────────────────────
function CampusLamp({ position }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 1.9, 0]}>
        <cylinderGeometry args={[0.05, 0.08, 3.8, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.8} />
      </mesh>
      <mesh position={[0.2, 3.8, 0]} rotation={[0, 0, -Math.PI / 6]}>
        <boxGeometry args={[0.45, 0.08, 0.15]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0.3, 3.75, 0]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={1.8} />
      </mesh>
    </group>
  );
}

// ─── Park Bench ────────────────────────────────────────────────────────────
function CampusBench({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 0.3, 0]}>
        <boxGeometry args={[1.5, 0.08, 0.45]} />
        <meshLambertMaterial color="#78350f" />
      </mesh>
      <mesh castShadow position={[0, 0.55, -0.2]}>
        <boxGeometry args={[1.5, 0.45, 0.08]} />
        <meshLambertMaterial color="#78350f" />
      </mesh>
      {/* Metal legs */}
      {[-0.6, 0.6].map((lx, i) => (
        <mesh key={i} position={[lx, 0.25, 0]}>
          <boxGeometry args={[0.08, 0.5, 0.45]} />
          <meshStandardMaterial color="#334155" metalness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Deterministic Landscape Layout ────────────────────────────────────────
const FIXED_TREES = [
  // Courtyard & Walkway Borders
  { pos: [-11, -7.5], scale: 1.05, type: 'round' },
  { pos: [-11, -2.5], scale: 0.95, type: 'pine' },
  { pos: [-11, 4.5], scale: 1.1, type: 'round' },
  { pos: [11, -7.5], scale: 1.0, type: 'pine' },
  { pos: [11, -2.5], scale: 1.15, type: 'round' },
  { pos: [11, 4.5], scale: 0.9, type: 'round' },
  // Perimeter & Building buffers
  { pos: [-24, -6], scale: 1.2, type: 'pine' },
  { pos: [-24, 1], scale: 1.0, type: 'round' },
  { pos: [24, -6], scale: 1.1, type: 'round' },
  { pos: [24, 1], scale: 1.25, type: 'pine' },
  { pos: [-3, -13], scale: 1.0, type: 'round' },
  { pos: [3, -13], scale: 0.95, type: 'pine' },
  { pos: [-3, 13], scale: 1.1, type: 'pine' },
  { pos: [3, 13], scale: 1.05, type: 'round' },
  // Far Perimeter Greenery
  { pos: [-34, -18], scale: 1.3, type: 'pine' },
  { pos: [34, -18], scale: 1.3, type: 'pine' },
  { pos: [-34, 18], scale: 1.3, type: 'pine' },
  { pos: [34, 18], scale: 1.3, type: 'pine' },
];

const FIXED_LAMPS = [
  [-4.5, -8.5], [4.5, -8.5], [-4.5, 7.5], [4.5, 7.5],
  [-16, -0.5], [16, -0.5], [-0.5, -16], [-0.5, 16],
];

const FIXED_BENCHES = [
  { pos: [-7, -7], rot: Math.PI / 4 },
  { pos: [7, -7], rot: -Math.PI / 4 },
  { pos: [-7, 6], rot: -Math.PI / 4 },
  { pos: [7, 6], rot: Math.PI / 4 },
  { pos: [0, -4.5], rot: 0 },
  { pos: [0, 3.5], rot: Math.PI },
];

function CampusLandscape() {
  return (
    <group>
      {FIXED_TREES.map((t, i) => (
        <CampusTree key={`tree-${i}`} position={[t.pos[0], 0, t.pos[1]]} scale={t.scale} type={t.type} />
      ))}
      {FIXED_LAMPS.map(([lx, lz], i) => (
        <CampusLamp key={`lamp-${i}`} position={[lx, 0, lz]} />
      ))}
      {FIXED_BENCHES.map((b, i) => (
        <CampusBench key={`bench-${i}`} position={[b.pos[0], 0, b.pos[1]]} rotation={b.rot} />
      ))}
    </group>
  );
}

// ─── Procedural Architectural Buildings ────────────────────────────────────
function ArchitecturalBuilding({ building, isSelected, onClick, placementMode, onPlaceAP }) {
  const { pos3d, size3d, color, roofColor, shortName, type } = building;
  const [hovered, setHovered] = useState(false);
  const [rooftopHovered, setRooftopHovered] = useState(false);
  const { w, h, d } = size3d;

  useEffect(() => {
    if (hovered || rooftopHovered) {
      document.body.style.cursor = placementMode === 'add_ap' ? 'crosshair' : 'pointer';
    }
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered, rooftopHovered, placementMode]);

  const wallColor = isSelected ? '#ffffff' : hovered ? '#f8fafc' : '#f1f5f9';
  const stories = Math.max(2, Math.round(h / 2));

  return (
    <group
      position={[pos3d.x, h / 2, pos3d.z]}
      onClick={(e) => {
        e.stopPropagation();
        if (placementMode === 'add_ap') {
          // If clicked anywhere on this building while in placement mode, mount on its rooftop!
          const cx = building.x + building.width / 2;
          const cy = building.y + building.height / 2;
          onPlaceAP?.(cx, cy, building.id);
        } else {
          onClick?.(building);
        }
      }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Main Building Body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>

      {/* Architectural Roof Trim & Parapet */}
      <mesh position={[0, h / 2 + 0.12, 0]}>
        <boxGeometry args={[w + 0.25, 0.24, d + 0.25]} />
        <meshLambertMaterial color={roofColor} />
      </mesh>

      {/* Roof Parapet Walls */}
      {[
        [-w / 2, 0, 0.25, d],
        [w / 2, 0, 0.25, d],
        [0, -d / 2, w, 0.25],
        [0, d / 2, w, 0.25],
      ].map(([rx, rz, pw, pd], i) => (
        <mesh key={`parapet-${i}`} position={[rx, h / 2 + 0.35, rz]}>
          <boxGeometry args={[pw, 0.5, pd]} />
          <meshLambertMaterial color={roofColor} />
        </mesh>
      ))}

      {/* Dedicated Interactive Rooftop Surface on All 6 Buildings */}
      <mesh
        position={[0, h / 2 + 0.15, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (placementMode === 'add_ap') {
            const hit = e.point;
            const cx = hit.x / SCALE + CAMPUS_WIDTH / 2;
            const cy = hit.z / SCALE + CAMPUS_HEIGHT / 2;
            onPlaceAP?.(cx, cy, building.id);
          } else {
            onClick?.(building);
          }
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (placementMode === 'add_ap') setRooftopHovered(true);
        }}
        onPointerOut={() => setRooftopHovered(false)}
      >
        <planeGeometry args={[w - 0.4, d - 0.4]} />
        <meshStandardMaterial
          color={placementMode === 'add_ap' ? (rooftopHovered ? '#60a5fa' : '#38bdf8') : roofColor}
          roughness={0.6}
          emissive={placementMode === 'add_ap' ? (rooftopHovered ? '#60a5fa' : '#0284c7') : '#000000'}
          emissiveIntensity={placementMode === 'add_ap' ? 0.45 : 0}
        />
      </mesh>

      {/* Rooftop Service Structures / HVAC / Solar panels (offset to side to keep roof center clear) */}
      {type === 'academic' || type === 'tech' ? (
        <group position={[0, h / 2 + 0.5, 0]}>
          <mesh castShadow position={[-w * 0.3, 0.4, -d * 0.2]}>
            <boxGeometry args={[w * 0.25, 0.7, d * 0.3]} />
            <meshStandardMaterial color="#64748b" metalness={0.7} />
          </mesh>
          <mesh castShadow position={[w * 0.32, 0.5, -d * 0.2]}>
            <cylinderGeometry args={[0.08, 0.12, 1.4, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        </group>
      ) : type === 'study' ? (
        // Skylight lantern dome for Central Library (offset to back to keep central roof AP mount clear)
        <group position={[0, h / 2 + 0.5, -d * 0.2]}>
          <mesh castShadow position={[0, 0.4, 0]}>
            <cylinderGeometry args={[2.0, 2.6, 0.8, 16]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.1} transparent opacity={0.8} />
          </mesh>
        </group>
      ) : type === 'admin' ? (
        // Clock pediment / decorative parapet for Admin Building
        <group position={[0, h / 2 + 0.8, d / 2 - 0.2]}>
          <mesh castShadow>
            <boxGeometry args={[4.5, 1.2, 0.4]} />
            <meshLambertMaterial color={roofColor} />
          </mesh>
          <mesh position={[0, 0, 0.22]}>
            <circleGeometry args={[0.45, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ) : null}

      {/* Multi-tier Floor Divider Ledges */}
      {Array.from({ length: stories - 1 }).map((_, si) => {
        const floorY = -h / 2 + ((si + 1) * h) / stories;
        return (
          <mesh key={`divider-${si}`} position={[0, floorY, 0]}>
            <boxGeometry args={[w + 0.15, 0.2, d + 0.15]} />
            <meshLambertMaterial color={color} />
          </mesh>
        );
      })}

      {/* Front Entrance Canopy / Steps */}
      <group position={[0, -h / 2 + 0.15, d / 2 + 0.6]}>
        {/* Step podium */}
        <mesh receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[4.2, 0.3, 1.5]} />
          <meshLambertMaterial color="#cbd5e1" />
        </mesh>
        {/* Canopy roof */}
        <mesh castShadow position={[0, 2.2, 0]}>
          <boxGeometry args={[4.4, 0.25, 1.6]} />
          <meshLambertMaterial color={color} />
        </mesh>
        {/* Canopy support pillars */}
        {[-1.8, 1.8].map((px, pi) => (
          <mesh key={`pillar-${pi}`} castShadow position={[px, 1.1, 0.5]}>
            <cylinderGeometry args={[0.08, 0.1, 2.2, 8]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        ))}
      </group>

      {/* Windows — Arrays on front face */}
      {Array.from({ length: stories }).map((_, row) => {
        const wy = -h / 2 + (row + 0.55) * (h / stories);
        const cols = Math.max(3, Math.floor(w / 2.6));
        return Array.from({ length: cols }).map((__, col) => {
          const wx = -w / 2 + (col + 0.8) * (w / (cols + 0.6));
          return (
            <mesh key={`win-f-${row}-${col}`} position={[wx, wy, d / 2 + 0.03]}>
              <boxGeometry args={[1.1, 1.0, 0.04]} />
              <meshStandardMaterial
                color={isSelected ? '#93c5fd' : '#bfdbfe'}
                emissive={isSelected ? '#3b82f6' : '#60a5fa'}
                emissiveIntensity={0.25}
                roughness={0.2}
              />
            </mesh>
          );
        });
      })}

      {/* Windows — Back face */}
      {Array.from({ length: stories }).map((_, row) => {
        const wy = -h / 2 + (row + 0.55) * (h / stories);
        const cols = Math.max(3, Math.floor(w / 2.8));
        return Array.from({ length: cols }).map((__, col) => {
          const wx = -w / 2 + (col + 0.8) * (w / (cols + 0.6));
          return (
            <mesh key={`win-b-${row}-${col}`} position={[wx, wy, -d / 2 - 0.03]}>
              <boxGeometry args={[1.0, 0.9, 0.04]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.3} />
            </mesh>
          );
        });
      })}

      {/* Building Identification Signage */}
      <Billboard position={[0, h / 2 + 1.6, 0]}>
        <Text
          fontSize={0.85}
          color={isSelected ? '#2563eb' : '#1e3a8a'}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.1}
          outlineColor="#ffffff"
        >
          {shortName}
        </Text>
      </Billboard>

      {/* Selection Halo on Ground */}
      {isSelected && (
        <mesh position={[0, -h / 2 + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w + 1.6, d + 1.6]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.35} />
        </mesh>
      )}
    </group>
  );
}

// ─── Visible & Functional Wi-Fi Access Point Marker ─────────────────────────
function AccessPointBeacon({ ap, isSelected, onClick, buildings = [] }) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef();
  const [wx, , wz] = c2w(ap.x, ap.y);

  // Determine host building (if placed on a building rooftop)
  const hostBuilding = buildings.find(
    (b) =>
      (ap.buildingId && b.id === ap.buildingId) ||
      (ap.x >= b.x && ap.x <= b.x + b.width && ap.y >= b.y && ap.y <= b.y + b.height)
  );

  const roofHeight = hostBuilding ? hostBuilding.size3d.h : 0;
  const isRooftop = roofHeight > 0;
  // If on a rooftop, sit atop roof with a dedicated mounting mast
  const beaconHeight = isRooftop ? roofHeight + 1.3 : 4.4;
  const mastLength = isRooftop ? 1.3 : 4.4;

  useFrame((_, delta) => {
    if (ringRef.current && ap.isOnline) {
      ringRef.current.rotation.z += delta * 1.6;
      const s = 1 + Math.sin(Date.now() * 0.004) * 0.12;
      ringRef.current.scale.set(s, s, s);
    }
  });

  const isOverloaded = ap.metrics?.isOverloaded;
  const statusColor = !ap.isOnline
    ? '#94a3b8'
    : isOverloaded
    ? '#ef4444'
    : ap.metrics?.status === 'High'
    ? '#f59e0b'
    : '#2563eb';

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered]);

  return (
    <group
      position={[wx, beaconHeight, wz]}
      onClick={(e) => { e.stopPropagation(); onClick?.(ap); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Support Mast down to roof or ground */}
      <mesh position={[0, -mastLength / 2, 0]}>
        <cylinderGeometry args={[0.06, 0.08, mastLength, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} />
      </mesh>

      {/* Mounting Tripod / Roof Pedestal Base */}
      {isRooftop && (
        <mesh position={[0, -mastLength + 0.08, 0]}>
          <cylinderGeometry args={[0.3, 0.45, 0.16, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
      )}

      {/* Sleek Enterprise AP Dome Chassis */}
      <mesh castShadow>
        <cylinderGeometry args={[0.55, 0.65, 0.28, 20]} />
        <meshStandardMaterial
          color={isSelected ? '#ffffff' : '#f8fafc'}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>

      {/* AP Top Logo Ring */}
      <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.38, 20]} />
        <meshBasicMaterial color={statusColor} />
      </mesh>

      {/* Pulsing Status LED */}
      <mesh position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={ap.isOnline ? 2.5 : 0.2}
        />
      </mesh>

      {/* Animated Wi-Fi Broadcast Waves */}
      {ap.isOnline && (
        <group ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh position={[0, 0, 0]}>
            <torusGeometry args={[0.9, 0.05, 8, 32]} />
            <meshStandardMaterial
              color={statusColor}
              emissive={statusColor}
              emissiveIntensity={1.2}
              transparent
              opacity={0.65}
            />
          </mesh>
        </group>
      )}

      {/* High-Visibility Billboard Tag (Floating Label Pill) */}
      <Billboard position={[0, 1.35, 0]}>
        <Text
          fontSize={0.55}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.08}
          outlineColor="#0f172a"
        >
          {ap.id}
        </Text>
      </Billboard>

      {/* Downward Ground/Roof Target Spotlight */}
      <mesh position={[0, -mastLength + 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 1.1, 24]} />
        <meshBasicMaterial
          color={statusColor}
          transparent
          opacity={isSelected ? 0.8 : hovered ? 0.5 : 0.25}
        />
      </mesh>

      {/* Detailed Hover Tooltip Card */}
      {hovered && (
        <Html distanceFactor={14} position={[0, 1.9, 0]} zIndexRange={[100, 0]}>
          <div className="bg-slate-900/95 text-white p-2.5 rounded-xl shadow-xl border border-slate-700 text-[11px] whitespace-nowrap pointer-events-none select-none backdrop-blur-md">
            <div className="font-bold text-blue-400 flex items-center gap-1.5">
              <span>{ap.name}</span>
              <span className="text-[10px] px-1 py-0.2 rounded bg-blue-500/20 text-blue-300 font-mono">
                {ap.id}
              </span>
            </div>
            <div className="text-slate-300 mt-1">
              {hostBuilding ? `Mounted on: ${hostBuilding.name}` : 'Ground Mast AP'}
            </div>
            <div className="text-slate-300">
              {ap.band} · Channel {ap.channel} · {ap.txPower} dBm
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-2 h-2 rounded-full ${ap.isOnline ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              <span className="font-medium text-slate-200">
                {ap.isOnline
                  ? `${ap.metrics?.connectedCount ?? 0} / ${ap.metrics?.maxCapacity ?? 40} Users (${ap.metrics?.utilizationPercent ?? 0}%)`
                  : 'Hardware Offline'}
              </span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

// ─── Stylized Human Figures (Moving People) ────────────────────────────────
const ROLE_COLORS = { Student: '#2563eb', Faculty: '#7c3aed', Staff: '#d97706' };

function CampusPerson({ user, isSelected, onClick }) {
  const [hovered, setHovered] = useState(false);
  const personRef = useRef();
  const [wx, , wz] = c2w(user.x, user.y);

  // Subtle walking bob
  useFrame(({ clock }) => {
    if (personRef.current && user.isMoving) {
      personRef.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 8)) * 0.08;
    }
  });

  const roleColor = ROLE_COLORS[user.type] ?? '#2563eb';
  const isDisconnected = !user.connectedApId || user.rssi < -82;
  const isWeak = user.rssi < -67 && !isDisconnected;
  const haloColor = user.signalCategory?.color ?? (isDisconnected ? '#ef4444' : '#22c55e');

  return (
    <group
      position={[wx, 0, wz]}
      onClick={(e) => { e.stopPropagation(); onClick?.(user); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <group ref={personRef}>
        {/* Legs / Lower body */}
        <mesh castShadow position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.13, 0.16, 0.9, 8]} />
          <meshLambertMaterial color="#334155" />
        </mesh>
        {/* Torso / Jacket */}
        <mesh castShadow position={[0, 1.05, 0]}>
          <cylinderGeometry args={[0.22, 0.18, 0.65, 8]} />
          <meshLambertMaterial color={roleColor} />
        </mesh>
        {/* Head */}
        <mesh castShadow position={[0, 1.55, 0]}>
          <sphereGeometry args={[0.22, 10, 10]} />
          <meshLambertMaterial color="#fed7aa" />
        </mesh>
        {/* Mobile Device in hand */}
        <mesh position={[0.2, 0.9, 0.2]}>
          <boxGeometry args={[0.08, 0.14, 0.03]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        {/* Real-time Wi-Fi Signal Status Sphere above head */}
        <mesh position={[0, 1.95, 0]}>
          <sphereGeometry args={[0.13, 10, 10]} />
          <meshStandardMaterial
            color={haloColor}
            emissive={haloColor}
            emissiveIntensity={isDisconnected ? 2.8 : 1.5}
          />
        </mesh>
      </group>

      {/* Disconnected / Weak Warning Ground Ring */}
      {isDisconnected ? (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.55, 16]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.65} />
        </mesh>
      ) : isWeak ? (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.25, 0.45, 16]} />
          <meshBasicMaterial color="#f97316" transparent opacity={0.5} />
        </mesh>
      ) : null}

      {/* Selected Indicator Light Beam & Base Ring */}
      {isSelected && (
        <group>
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.45, 0.75, 20]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[0, 3.5, 0]}>
            <cylinderGeometry args={[0.03, 0.08, 7, 8]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.45} />
          </mesh>
        </group>
      )}

      {/* User Hover Card */}
      {hovered && (
        <Html distanceFactor={12} position={[0, 2.2, 0]} zIndexRange={[100, 0]}>
          <div className="bg-slate-900/95 text-white p-2 rounded-lg shadow-xl border border-slate-700 text-[10px] whitespace-nowrap pointer-events-none select-none">
            <div className="font-bold flex items-center gap-1.5">
              <span>{user.name}</span>
              <span className="text-slate-400 font-normal">({user.type})</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: haloColor }} />
              <span className="font-medium text-slate-300">
                {user.signalCategory?.label ?? 'No Signal'} · {user.rssi} dBm
              </span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

// ─── Continuous Smooth Coverage Heatmap (Canvas Texture) ───────────────────
function DynamicCanvasHeatmap({ accessPoints, radioConfig, buildings, opacity, filterApId = 'all' }) {
  const canvasRef = useRef(null);
  const textureRef = useRef(null);

  // Initialize offscreen canvas once
  if (!canvasRef.current) {
    const cvs = document.createElement('canvas');
    cvs.width = 120;
    cvs.height = 84;
    canvasRef.current = cvs;
    const tex = new THREE.CanvasTexture(cvs);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    textureRef.current = tex;
  }

  // Update canvas texture whenever APs, radioConfig, buildings, or filter changes
  useEffect(() => {
    const cvs = canvasRef.current;
    const tex = textureRef.current;
    if (!cvs || !tex) return;

    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, cvs.width, cvs.height);

    let onlineAps = accessPoints.filter((a) => a.isOnline);
    if (filterApId !== 'all') {
      onlineAps = onlineAps.filter((a) => a.id === filterApId);
    }

    if (onlineAps.length === 0) {
      tex.needsUpdate = true;
      return;
    }

    // Grid computation over campus canvas dimensions
    const cw = cvs.width;
    const ch = cvs.height;
    const imgData = ctx.createImageData(cw, ch);
    const data = imgData.data;

    for (let py = 0; py < ch; py++) {
      const cy = (py / ch) * CAMPUS_HEIGHT;
      for (let px = 0; px < cw; px++) {
        const cx = (px / cw) * CAMPUS_WIDTH;

        let bestRssi = -150;
        for (let i = 0; i < onlineAps.length; i++) {
          const ap = onlineAps[i];
          const rssi = calculateRSSI(ap, { x: cx, y: cy }, radioConfig, buildings);
          if (rssi > bestRssi) bestRssi = rssi;
        }

        const idx = (py * cw + px) * 4;

        // Exact Required 5-Tier Standard Legend:
        // Strong — Green: RSSI >= -60 dBm
        // Moderate — Yellow: -60 dBm > RSSI >= -67 dBm
        // Weak — Orange: -67 dBm > RSSI >= -75 dBm
        // Very weak — Red: -75 dBm > RSSI >= -82 dBm
        // Uncovered — Grey: RSSI < -82 dBm
        if (bestRssi >= -60) {
          // Vibrant Green
          data[idx] = 22;
          data[idx + 1] = 163;
          data[idx + 2] = 74;
          data[idx + 3] = 220;
        } else if (bestRssi >= -67) {
          // Yellow
          data[idx] = 234;
          data[idx + 1] = 179;
          data[idx + 2] = 8;
          data[idx + 3] = 205;
        } else if (bestRssi >= -75) {
          // Orange
          data[idx] = 249;
          data[idx + 1] = 115;
          data[idx + 2] = 22;
          data[idx + 3] = 190;
        } else if (bestRssi >= -82) {
          // Red
          data[idx] = 239;
          data[idx + 1] = 68;
          data[idx + 2] = 68;
          data[idx + 3] = 175;
        } else {
          // Uncovered Grey
          data[idx] = 100;
          data[idx + 1] = 116;
          data[idx + 2] = 139;
          data[idx + 3] = 55;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    tex.needsUpdate = true;
  }, [accessPoints, radioConfig, buildings, filterApId]);

  return (
    <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[CAMPUS_WIDTH * SCALE, CAMPUS_HEIGHT * SCALE]} />
      <meshBasicMaterial
        map={textureRef.current}
        transparent
        opacity={opacity}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  );
}

// ─── Click-to-Place AP Overlay ─────────────────────────────────────────────
function APPlacementHelper({ onPlace, buildings = [] }) {
  const { raycaster, camera, mouse } = useThree();
  const [markerPos, setMarkerPos] = useState(null);

  useEffect(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const hitPoint = new THREE.Vector3();
      raycaster.ray.intersectPlane(groundPlane, hitPoint);
      if (hitPoint) {
        const cx = hitPoint.x / SCALE + CAMPUS_WIDTH / 2;
        const cy = hitPoint.z / SCALE + CAMPUS_HEIGHT / 2;

        // Check if cursor point is inside any building footprint
        const hitBuilding = buildings.find(
          (b) => cx >= b.x && cx <= b.x + b.width && cy >= b.y && cy <= b.y + b.height
        );

        const elevation = hitBuilding ? hitBuilding.size3d.h + 1.25 : 4.4;
        setMarkerPos({
          wx: hitPoint.x,
          wz: hitPoint.z,
          wy: elevation,
          cx,
          cy,
          buildingId: hitBuilding ? hitBuilding.id : null,
          isRooftop: !!hitBuilding,
          buildingName: hitBuilding ? hitBuilding.shortName : null,
        });
      }
    };

    const onClick = (e) => {
      if (markerPos) {
        e.stopPropagation();
        onPlace(markerPos.cx, markerPos.cy, markerPos.buildingId);
      }
    };

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('click', onClick);
    return () => {
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('click', onClick);
    };
  }, [markerPos, onPlace, raycaster, camera, mouse, buildings]);

  if (!markerPos) return null;

  return (
    <group position={[markerPos.wx, markerPos.wy, markerPos.wz]}>
      <mesh>
        <cylinderGeometry args={[0.55, 0.65, 0.3, 16]} />
        <meshStandardMaterial
          color={markerPos.isRooftop ? '#38bdf8' : '#3b82f6'}
          transparent
          opacity={0.85}
          emissive={markerPos.isRooftop ? '#0284c7' : '#1d4ed8'}
          emissiveIntensity={0.6}
        />
      </mesh>
      <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.6, 32]} />
        <meshBasicMaterial
          color={markerPos.isRooftop ? '#38bdf8' : '#60a5fa'}
          transparent
          opacity={0.7}
        />
      </mesh>
      <Billboard position={[0, 1.2, 0]}>
        <Text
          fontSize={0.55}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.08}
          outlineColor="#0f172a"
        >
          {markerPos.isRooftop
            ? `Click to Mount on ${markerPos.buildingName} Roof`
            : 'Click to Mount Ground AP'}
        </Text>
      </Billboard>
    </group>
  );
}

// ─── Camera Controller ─────────────────────────────────────────────────────
function CameraManager({ reset }) {
  const { camera } = useThree();
  const controlsRef = useRef();

  useEffect(() => {
    if (reset) {
      camera.position.set(0, 42, 46);
      camera.lookAt(0, 0, 0);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    }
  }, [reset, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      minDistance={10}
      maxDistance={90}
      maxPolarAngle={Math.PI / 2.05}
      target={[0, 0, 0]}
    />
  );
}

// ─── Main Campus Scene ─────────────────────────────────────────────────────
function CampusScene({
  onBuildingSelect,
  onAPSelect,
  onUserSelect,
  cameraReset,
  activeFilterApId = 'all',
}) {
  const {
    buildings,
    accessPoints,
    users,
    radioConfig,
    heatmapOpacity,
    mapLayers,
    placementMode,
    addAccessPoint,
    setPlacementMode,
    selectedApId,
    selectedBuildingId,
    selectedUserId,
  } = useSimulation();

  const handlePlaceAP = useCallback(
    (cx, cy, buildingId = null) => {
      const bObj = buildingId ? buildings.find((b) => b.id === buildingId) : null;
      addAccessPoint({
        x: Math.round(cx),
        y: Math.round(cy),
        buildingId,
        name: bObj ? `${bObj.shortName} Rooftop AP` : `Outdoor AP ${Math.round(cx)},${Math.round(cy)}`,
        txPower: radioConfig?.txPowerDefault ?? 20,
      });
      setPlacementMode('none');
    },
    [addAccessPoint, setPlacementMode, buildings, radioConfig]
  );

  return (
    <>
      <CameraManager reset={cameraReset} />

      {/* Atmospheric Lighting */}
      <ambientLight intensity={0.75} color="#ffffff" />
      <directionalLight
        position={[25, 45, 25]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={130}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={55}
        shadow-camera-bottom={-55}
        color="#fffaf0"
      />
      <directionalLight position={[-20, 25, -20]} intensity={0.4} color="#dbeafe" />
      <hemisphereLight skyColor="#e0f2fe" groundColor="#7ba85a" intensity={0.45} />

      {/* Ground & Hardscaping */}
      <CampusGround />
      <CampusLandscape />

      {/* Buildings with Interactive Rooftops on all 6 structures */}
      {buildings.map((b) => (
        <ArchitecturalBuilding
          key={b.id}
          building={b}
          isSelected={selectedBuildingId === b.id}
          onClick={onBuildingSelect}
          placementMode={placementMode}
          onPlaceAP={handlePlaceAP}
        />
      ))}

      {/* Continuous Coverage Heatmap Overlay */}
      {mapLayers.heatmap && (
        <DynamicCanvasHeatmap
          accessPoints={accessPoints}
          radioConfig={radioConfig}
          buildings={buildings}
          opacity={heatmapOpacity}
          filterApId={activeFilterApId}
        />
      )}

      {/* Visible Access Point Beacons */}
      {mapLayers.aps &&
        accessPoints.map((ap) => (
          <AccessPointBeacon
            key={ap.id}
            ap={ap}
            buildings={buildings}
            isSelected={selectedApId === ap.id}
            onClick={onAPSelect}
          />
        ))}

      {/* Stylized Moving Human Figures */}
      {mapLayers.users &&
        users.map((u) => (
          <CampusPerson
            key={u.id}
            user={u}
            isSelected={selectedUserId === u.id}
            onClick={onUserSelect}
          />
        ))}

      {/* Placement Overlay */}
      {placementMode === 'add_ap' && (
        <APPlacementHelper onPlace={handlePlaceAP} buildings={buildings} />
      )}
    </>
  );
}

// ─── Exported Campus3D Canvas Container ────────────────────────────────────
export default function Campus3D({
  style,
  className = '',
  onBuildingSelect = () => {},
  onAPSelect = () => {},
  onUserSelect = () => {},
  cameraReset = false,
  activeFilterApId = 'all',
}) {
  return (
    <div className={`w-full h-full relative ${className}`} style={style}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 42, 46], fov: 42 }}
        onCreated={({ gl }) => {
          gl.setClearColor('#e8f4fd');
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        <CampusScene
          onBuildingSelect={onBuildingSelect}
          onAPSelect={onAPSelect}
          onUserSelect={onUserSelect}
          cameraReset={cameraReset}
          activeFilterApId={activeFilterApId}
        />
      </Canvas>
    </div>
  );
}
