// Interactive 2D Campus SVG Digital Twin
// Supports Pan/Zoom, AP Drag-and-Drop, Click-to-Place, Coverage Contours, Connection Lines, and Layer Controls

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Plus,
  UserPlus,
  Layers,
  Eye,
  EyeOff,
  Wifi,
  Radio,
  Sliders,
  Sparkles,
  Info
} from 'lucide-react';
import {
  CAMPUS_WIDTH,
  CAMPUS_HEIGHT,
  DEFAULT_BUILDINGS,
  CAMPUS_ZONES,
  WALKWAYS
} from '../../constants/campusData';
import { useSimulation } from '../../context/SimulationContext';
import HeatmapCanvas from './HeatmapCanvas';
import ApModal from './ApModal';
import UserModal from './UserModal';

export default function CampusMap({ height = 'calc(100vh - 12rem)', compact = false }) {
  const {
    accessPoints,
    users,
    radioConfig,
    buildings,
    mapLayers,
    setMapLayers,
    selectedApId,
    setSelectedApId,
    selectedUserId,
    setSelectedUserId,
    selectedBuildingId,
    setSelectedBuildingId,
    updateAccessPoint,
    addAccessPoint,
    addUser,
    resetAccessPoints
  } = useSimulation();

  // Zoom & Pan transforms
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Placement Modes: 'none' | 'add_ap' | 'add_user'
  const [placementMode, setPlacementMode] = useState('none');
  const [hoverCoord, setHoverCoord] = useState(null);

  // Dragging AP state
  const [draggingApId, setDraggingApId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const mapContainerRef = useRef(null);
  const svgRef = useRef(null);

  // Convert client mouse event to SVG coordinate space
  const getSvgCoordinates = useCallback(
    (e) => {
      if (!svgRef.current) return { x: 500, y: 350 };
      const pt = svgRef.current.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const svgP = pt.matrixTransform(svgRef.current.getScreenCTM().inverse());
      return {
        x: Math.max(10, Math.min(CAMPUS_WIDTH - 10, svgP.x)),
        y: Math.max(10, Math.min(CAMPUS_HEIGHT - 10, svgP.y))
      };
    },
    []
  );

  const handleZoom = (delta) => {
    setZoom((prev) => Math.max(0.7, Math.min(2.5, parseFloat((prev + delta).toFixed(2)))));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Mouse pan handlers
  const handleMouseDown = (e) => {
    // If clicking on background with middle mouse or left click while not dragging AP/placing
    if (e.button === 1 || (e.button === 0 && placementMode === 'none' && !draggingApId && e.target === svgRef.current)) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e) => {
    const coords = getSvgCoordinates(e);
    setHoverCoord(coords);

    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      return;
    }

    if (draggingApId) {
      updateAccessPoint(draggingApId, {
        x: Math.round(coords.x - dragOffset.x),
        y: Math.round(coords.y - dragOffset.y)
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    if (draggingApId) {
      setDraggingApId(null);
    }
  };

  // Handle Map Click for placement or deselection
  const handleSvgClick = (e) => {
    // If we just finished dragging, skip
    if (draggingApId) return;

    const coords = getSvgCoordinates(e);

    if (placementMode === 'add_ap') {
      const newAp = addAccessPoint({
        x: coords.x,
        y: coords.y,
        name: `AP-${accessPoints.length + 1} (${coords.x > 500 ? 'East' : 'West'})`,
        txPower: radioConfig.txPowerDefault
      });
      setSelectedApId(newAp.id);
      setPlacementMode('none');
      return;
    }

    if (placementMode === 'add_user') {
      const newUser = addUser({
        x: coords.x,
        y: coords.y,
        type: 'Student',
        demandMbps: 4.0
      });
      setSelectedUserId(newUser.id);
      setPlacementMode('none');
      return;
    }

    // Clicked empty terrain: clear selections
    if (e.target.tagName === 'svg' || e.target.id === 'campus-ground') {
      setSelectedApId(null);
      setSelectedUserId(null);
      setSelectedBuildingId(null);
    }
  };

  // Drag initiation on AP marker
  const handleApMouseDown = (e, ap) => {
    e.stopPropagation();
    if (placementMode !== 'none') return;
    const coords = getSvgCoordinates(e);
    setDraggingApId(ap.id);
    setDragOffset({ x: coords.x - ap.x, y: coords.y - ap.y });
    setSelectedApId(ap.id);
    setSelectedUserId(null);
  };

  return (
    <div
      ref={mapContainerRef}
      className="relative w-full rounded-2xl bg-navy-950 border border-navy-750 overflow-hidden shadow-2xl select-none"
      style={{ height }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Map Control Toolbar (Top Right) */}
      {!compact && (
        <div className="absolute top-4 right-4 z-30 flex flex-col sm:flex-row items-center gap-2 bg-navy-900/90 backdrop-blur-md p-1.5 rounded-xl border border-navy-750 shadow-xl">
          {/* Placement Buttons */}
          <div className="flex items-center space-x-1 border-b sm:border-b-0 sm:border-r border-navy-750 pb-1 sm:pb-0 sm:pr-2">
            <button
              onClick={() => setPlacementMode(placementMode === 'add_ap' ? 'none' : 'add_ap')}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                placementMode === 'add_ap'
                  ? 'bg-cyan-500 text-navy-950 font-bold shadow-md shadow-cyan-500/30'
                  : 'bg-navy-800 text-slate-300 hover:text-white hover:bg-navy-750'
              }`}
              title="Click on map to drop a new Wi-Fi Access Point"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add AP</span>
            </button>

            <button
              onClick={() => setPlacementMode(placementMode === 'add_user' ? 'none' : 'add_user')}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                placementMode === 'add_user'
                  ? 'bg-cyan-500 text-navy-950 font-bold shadow-md shadow-cyan-500/30'
                  : 'bg-navy-800 text-slate-300 hover:text-white hover:bg-navy-750'
              }`}
              title="Click on map to spawn a virtual campus user"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Client</span>
            </button>
          </div>

          {/* Zoom & Fit */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handleZoom(0.2)}
              className="p-1.5 rounded-lg bg-navy-800 text-slate-300 hover:text-white hover:bg-navy-750"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <span className="font-mono text-[11px] text-cyan-400 font-semibold px-1">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => handleZoom(-0.2)}
              className="p-1.5 rounded-lg bg-navy-800 text-slate-300 hover:text-white hover:bg-navy-750"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetView}
              className="p-1.5 rounded-lg bg-navy-800 text-slate-300 hover:text-white hover:bg-navy-750"
              title="Reset Map Fit"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Layer Visibility Toggles (Top Left) */}
      {!compact && (
        <div className="absolute top-4 left-4 z-30 flex items-center space-x-1.5 bg-navy-900/90 backdrop-blur-md p-1.5 rounded-xl border border-navy-750 shadow-xl text-xs">
          <span className="text-slate-400 font-medium px-2 hidden sm:inline flex items-center space-x-1">
            <Layers className="w-3.5 h-3.5 mr-1" />
            <span>Layers:</span>
          </span>

          <button
            onClick={() => setMapLayers({ ...mapLayers, heatmap: !mapLayers.heatmap })}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              mapLayers.heatmap
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-500 hover:text-slate-300'
            }`}
            title="Toggle Signal RSSI Heatmap"
          >
            Heatmap
          </button>

          <button
            onClick={() =>
              setMapLayers({ ...mapLayers, coverageCircles: !mapLayers.coverageCircles })
            }
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              mapLayers.coverageCircles
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-500 hover:text-slate-300'
            }`}
            title="Toggle AP Coverage Radius Circles"
          >
            Coverage
          </button>

          <button
            onClick={() =>
              setMapLayers({ ...mapLayers, connectionLines: !mapLayers.connectionLines })
            }
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              mapLayers.connectionLines
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-500 hover:text-slate-300'
            }`}
            title="Toggle Client-AP Association Beams"
          >
            Links
          </button>

          <button
            onClick={() => setMapLayers({ ...mapLayers, users: !mapLayers.users })}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              mapLayers.users
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-500 hover:text-slate-300'
            }`}
            title="Toggle Virtual Client Markers"
          >
            Users
          </button>
        </div>
      )}

      {/* Placement Indicator Banner */}
      {placementMode !== 'none' && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-cyan-500 text-navy-950 font-bold text-xs shadow-2xl flex items-center space-x-2 animate-bounce">
          <Sparkles className="w-4 h-4" />
          <span>
            {placementMode === 'add_ap'
              ? 'Click anywhere on campus to deploy new Access Point'
              : 'Click anywhere to spawn virtual university client'}
          </span>
          <button
            onClick={() => setPlacementMode('none')}
            className="ml-2 px-1.5 py-0.5 rounded bg-navy-950 text-cyan-300 text-[10px]"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Primary SVG Canvas & Interactive Stage */}
      <div
        className="w-full h-full cursor-grab active:cursor-grabbing relative"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '50% 50%',
          transition: isPanning ? 'none' : 'transform 0.15s ease-out'
        }}
      >
        {/* Layer 1: Heatmap Underlay Canvas */}
        {mapLayers.heatmap && (
          <HeatmapCanvas
            accessPoints={accessPoints}
            radioConfig={radioConfig}
            opacity={0.65}
          />
        )}

        {/* Layer 2: Main SVG Vector Geometry */}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${CAMPUS_WIDTH} ${CAMPUS_HEIGHT}`}
          className="w-full h-full block"
          onClick={handleSvgClick}
        >
          <defs>
            {/* Campus Ground Pattern */}
            <pattern id="campus-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.8" strokeOpacity="0.3" />
            </pattern>

            {/* Building Hatch Pattern */}
            <pattern id="building-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#334155" strokeWidth="1" strokeOpacity="0.25" />
            </pattern>

            {/* Radial Gradient for Coverage Circles */}
            <radialGradient id="ap-coverage-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.25" />
              <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
            </radialGradient>
          </defs>

          {/* Campus Base Terrain */}
          <rect
            id="campus-ground"
            x="0"
            y="0"
            width={CAMPUS_WIDTH}
            height={CAMPUS_HEIGHT}
            fill="#090d16"
          />
          <rect
            x="0"
            y="0"
            width={CAMPUS_WIDTH}
            height={CAMPUS_HEIGHT}
            fill="url(#campus-grid)"
          />

          {/* Campus Outdoor Zones */}
          {CAMPUS_ZONES.map((zone) => (
            <g key={zone.id}>
              <rect
                x={zone.x}
                y={zone.y}
                width={zone.width}
                height={zone.height}
                rx="16"
                fill={zone.color}
                stroke={zone.borderColor}
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              {mapLayers.buildingLabels && (
                <text
                  x={zone.x + zone.width / 2}
                  y={zone.y + zone.height / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#059669"
                  fontSize="11"
                  fontWeight="600"
                  opacity="0.8"
                  className="pointer-events-none uppercase tracking-wider font-mono"
                >
                  {zone.name}
                </text>
              )}
            </g>
          ))}

          {/* Pedestrian Walkways */}
          <g id="walkways">
            {WALKWAYS.map((w, idx) => (
              <line
                key={`walk-${idx}`}
                x1={w.x1}
                y1={w.y1}
                x2={w.x2}
                y2={w.y2}
                stroke="#1e293b"
                strokeWidth="20"
                strokeLinecap="round"
                opacity="0.6"
              />
            ))}
            {WALKWAYS.map((w, idx) => (
              <line
                key={`walk-dash-${idx}`}
                x1={w.x1}
                y1={w.y1}
                x2={w.x2}
                y2={w.y2}
                stroke="#334155"
                strokeWidth="1.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
                opacity="0.8"
              />
            ))}
          </g>

          {/* Architectural Buildings */}
          {buildings.map((b) => {
            const isSelected = selectedBuildingId === b.id;
            return (
              <g
                key={b.id}
                className="cursor-pointer group"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedBuildingId(isSelected ? null : b.id);
                }}
              >
                {/* Building Shadow */}
                <rect
                  x={b.x + 4}
                  y={b.y + 4}
                  width={b.width}
                  height={b.height}
                  rx="12"
                  fill="#000"
                  opacity="0.5"
                />

                {/* Building Footprint */}
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.width}
                  height={b.height}
                  rx="12"
                  fill={b.color}
                  stroke={isSelected ? '#38bdf8' : b.borderColor}
                  strokeWidth={isSelected ? '2.5' : '1.5'}
                  className="transition-all"
                />

                {/* Internal architectural hatch */}
                <rect
                  x={b.x + 6}
                  y={b.y + 6}
                  width={b.width - 12}
                  height={b.height - 12}
                  rx="8"
                  fill="url(#building-hatch)"
                />

                {/* Building Entrance Door Indicator */}
                {b.doors &&
                  b.doors.map((door, dIdx) => (
                    <circle
                      key={`door-${dIdx}`}
                      cx={door.x}
                      cy={door.y}
                      r="4"
                      fill="#38bdf8"
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                  ))}

                {/* Building Labels */}
                {mapLayers.buildingLabels && (
                  <g className="pointer-events-none">
                    <rect
                      x={b.x + 12}
                      y={b.y + 12}
                      width="42"
                      height="20"
                      rx="6"
                      fill="#0f172a"
                      stroke={b.borderColor}
                      strokeWidth="1"
                    />
                    <text
                      x={b.x + 33}
                      y={b.y + 26}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {b.code}
                    </text>
                    <text
                      x={b.x + 62}
                      y={b.y + 26}
                      fill="#e2e8f0"
                      fontSize="12"
                      fontWeight="600"
                    >
                      {b.name}
                    </text>
                    <text
                      x={b.x + 14}
                      y={b.y + b.height - 14}
                      fill="#94a3b8"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      Atten: {b.wallAttenuation} dB • Cap: {b.capacity}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Layer 3: AP Coverage Circles (Radius ~ 130px at 20 dBm) */}
          {mapLayers.coverageCircles &&
            accessPoints
              .filter((ap) => ap.isOnline)
              .map((ap) => {
                const radius = 100 + (ap.txPower - 10) * 4;
                return (
                  <g key={`cov-${ap.id}`} className="pointer-events-none">
                    <circle
                      cx={ap.x}
                      cy={ap.y}
                      r={radius}
                      fill="url(#ap-coverage-glow)"
                      stroke="#06b6d4"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      strokeOpacity="0.4"
                    />
                    <circle
                      cx={ap.x}
                      cy={ap.y}
                      r={radius * 0.6}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="0.8"
                      strokeDasharray="2 4"
                      strokeOpacity="0.25"
                    />
                  </g>
                );
              })}

          {/* Layer 4: Client-AP Association Beams */}
          {mapLayers.connectionLines &&
            users.map((u) => {
              if (!u.connectedApId) return null;
              const ap = accessPoints.find((a) => a.id === u.connectedApId);
              if (!ap || !ap.isOnline) return null;

              return (
                <line
                  key={`link-${u.id}-${ap.id}`}
                  x1={u.x}
                  y1={u.y}
                  x2={ap.x}
                  y2={ap.y}
                  stroke={u.signalCategory.color}
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  strokeOpacity="0.45"
                  className="pointer-events-none"
                />
              );
            })}

          {/* Layer 5: Access Points */}
          {mapLayers.aps &&
            accessPoints.map((ap) => {
              const isSelected = selectedApId === ap.id;
              const isDragging = draggingApId === ap.id;

              return (
                <g
                  key={ap.id}
                  transform={`translate(${ap.x}, ${ap.y})`}
                  className="cursor-pointer transition-transform"
                  onMouseDown={(e) => handleApMouseDown(e, ap)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedApId(isSelected ? null : ap.id);
                    setSelectedUserId(null);
                  }}
                >
                  {/* Outer Pulsing Glow if Congested or Selected */}
                  {isSelected && (
                    <circle
                      cx="0"
                      cy="0"
                      r="26"
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      className="animate-spin"
                    />
                  )}

                  {/* Congestion Alert Aura */}
                  {ap.metrics.isOverloaded && ap.isOnline && (
                    <circle
                      cx="0"
                      cy="0"
                      r="22"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2"
                      className="animate-ping"
                      opacity="0.6"
                    />
                  )}

                  {/* AP Outer Ring */}
                  <circle
                    cx="0"
                    cy="0"
                    r="18"
                    fill={ap.isOnline ? '#0f172a' : '#1e293b'}
                    stroke={
                      !ap.isOnline
                        ? '#64748b'
                        : isSelected
                        ? '#38bdf8'
                        : ap.metrics.statusColor
                    }
                    strokeWidth="2.5"
                    className="shadow-lg"
                  />

                  {/* Center Icon */}
                  <foreignObject x="-10" y="-10" width="20" height="20" className="pointer-events-none">
                    <div className="w-full h-full flex items-center justify-center">
                      <Wifi
                        className={`w-3.5 h-3.5 ${
                          !ap.isOnline
                            ? 'text-slate-500'
                            : ap.metrics.isOverloaded
                            ? 'text-rose-400'
                            : 'text-cyan-300'
                        }`}
                      />
                    </div>
                  </foreignObject>

                  {/* AP Badge with ID and Channel */}
                  <g transform="translate(0, 24)" className="pointer-events-none">
                    <rect
                      x="-28"
                      y="0"
                      width="56"
                      height="15"
                      rx="4"
                      fill="#0b1120"
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="11"
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {ap.id} • Ch{ap.channel}
                    </text>
                  </g>

                  {/* Client Count Pill */}
                  <g transform="translate(14, -14)" className="pointer-events-none">
                    <circle
                      cx="0"
                      cy="0"
                      r="8"
                      fill={ap.metrics.statusColor}
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill="#0f172a"
                      fontSize="9"
                      fontWeight="900"
                    >
                      {ap.metrics.connectedCount}
                    </text>
                  </g>
                </g>
              );
            })}

          {/* Layer 6: Virtual Campus Users */}
          {mapLayers.users &&
            users.map((u) => {
              const isSelected = selectedUserId === u.id;
              const userColor =
                u.type === 'Faculty'
                  ? '#c084fc'
                  : u.type === 'Staff'
                  ? '#fbbf24'
                  : '#38bdf8';

              return (
                <g
                  key={u.id}
                  transform={`translate(${u.x}, ${u.y})`}
                  className="cursor-pointer group"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedUserId(isSelected ? null : u.id);
                    setSelectedApId(null);
                  }}
                >
                  {/* Selection Circle */}
                  {isSelected && (
                    <circle
                      cx="0"
                      cy="0"
                      r="12"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                      strokeDasharray="2 2"
                    />
                  )}

                  {/* Walking Movement Halo */}
                  {u.isMoving && (
                    <circle
                      cx="0"
                      cy="0"
                      r="8"
                      fill="none"
                      stroke={userColor}
                      strokeWidth="0.8"
                      opacity="0.5"
                    />
                  )}

                  {/* User Marker Dot */}
                  <circle
                    cx="0"
                    cy="0"
                    r="5"
                    fill={userColor}
                    stroke="#090d16"
                    strokeWidth="1.5"
                  />

                  {/* Tiny Signal Quality Dot */}
                  <circle
                    cx="4"
                    cy="-4"
                    r="2.5"
                    fill={u.signalCategory.color}
                    stroke="#090d16"
                    strokeWidth="0.8"
                  />

                  {/* User Label on Hover/Select */}
                  {isSelected && (
                    <g transform="translate(0, -12)" className="pointer-events-none">
                      <rect
                        x="-30"
                        y="-14"
                        width="60"
                        height="14"
                        rx="3"
                        fill="#0b1120"
                        stroke="#38bdf8"
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="-4"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="8"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {u.rssi} dBm
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

          {/* Ghost Indicator for Add AP Placement */}
          {placementMode === 'add_ap' && hoverCoord && (
            <g transform={`translate(${hoverCoord.x}, ${hoverCoord.y})`} className="pointer-events-none">
              <circle cx="0" cy="0" r="120" fill="#06b6d4" fillOpacity="0.1" stroke="#06b6d4" strokeWidth="1" strokeDasharray="4 4" />
              <circle cx="0" cy="0" r="18" fill="#06b6d4" fillOpacity="0.3" stroke="#06b6d4" strokeWidth="2" />
              <line x1="-12" y1="0" x2="12" y2="0" stroke="#fff" strokeWidth="2" />
              <line x1="0" y1="-12" x2="0" y2="12" stroke="#fff" strokeWidth="2" />
            </g>
          )}

          {/* Ghost Indicator for Add User Placement */}
          {placementMode === 'add_user' && hoverCoord && (
            <g transform={`translate(${hoverCoord.x}, ${hoverCoord.y})`} className="pointer-events-none">
              <circle cx="0" cy="0" r="10" fill="#38bdf8" fillOpacity="0.4" stroke="#38bdf8" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="4" fill="#38bdf8" />
            </g>
          )}
        </svg>
      </div>

      {/* Floating Bottom Legend */}
      {!compact && (
        <div className="absolute bottom-4 left-4 z-30 hidden md:flex items-center space-x-6 bg-navy-900/90 backdrop-blur-md px-4 py-2 rounded-xl border border-navy-750 shadow-xl text-xs">
          {/* Signal Categorization Legend */}
          <div className="flex items-center space-x-3">
            <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
              Signal (RSSI):
            </span>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-slate-300 text-[11px]">&ge; -50 dBm</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span className="text-slate-300 text-[11px]">-60 dBm</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="text-slate-300 text-[11px]">-70 dBm</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="text-slate-300 text-[11px]">&lt; -70 dBm</span>
            </div>
          </div>

          {/* User Marker Legend */}
          <div className="flex items-center space-x-3 border-l border-navy-750 pl-4">
            <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
              Clients:
            </span>
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="text-slate-300 text-[11px]">Student</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              <span className="text-slate-300 text-[11px]">Faculty</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-slate-300 text-[11px]">Staff</span>
            </div>
          </div>
        </div>
      )}

      {/* Selected Entity Inspector Flyouts */}
      {selectedApId && (
        <ApModal apId={selectedApId} onClose={() => setSelectedApId(null)} />
      )}
      {selectedUserId && (
        <UserModal userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
      )}
    </div>
  );
}
