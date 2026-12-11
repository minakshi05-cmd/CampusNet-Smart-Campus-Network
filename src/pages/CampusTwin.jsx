import React, { useState } from 'react';
import {
  Plus, RotateCcw, Undo2, Move, Trash2, Edit3,
  Wifi, Building2, Users, Eye, EyeOff,
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, SlidersHorizontal, X,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import Campus3D from '../components/campus/Campus3D';
import APPanel from '../components/campus/APPanel';
import { Button, Card, Toggle, Alert } from '../components/common/UI';
import { CAMPUS_WIDTH, CAMPUS_HEIGHT, SCALE } from '../constants/campusData';

export default function CampusExplorer() {
  const {
    accessPoints, buildings, users,
    selectedApId, setSelectedApId,
    selectedBuildingId, setSelectedBuildingId,
    selectedUserId, setSelectedUserId,
    placementMode, setPlacementMode,
    mapLayers, setMapLayers,
    addAccessPoint, resetAccessPoints, undoLastChange,
    heatmapOpacity, setHeatmapOpacity, updateBuilding,
  } = useSimulation();

  const [cameraReset, setCameraReset] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [placementMsg, setPlacementMsg] = useState('');
  const [isToolbarOpen, setIsToolbarOpen] = useState(false);

  const selectedAP = accessPoints.find((a) => a.id === selectedApId);
  const selectedBuilding = buildings.find((b) => b.id === selectedBuildingId);
  const selectedUser = users.find((u) => u.id === selectedUserId);

  const handleAPSelect = (ap) => {
    setSelectedApId(ap.id);
    setSelectedBuildingId(null);
    setSelectedUserId(null);
    setIsToolbarOpen(false);
  };
  const handleBuildingSelect = (b) => {
    setSelectedBuildingId(b.id);
    setSelectedApId(null);
    setSelectedUserId(null);
    setIsToolbarOpen(false);
  };
  const handleUserSelect = (u) => {
    setSelectedUserId(u.id);
    setSelectedApId(null);
    setSelectedBuildingId(null);
    setIsToolbarOpen(false);
  };

  const startAddAP = () => {
    setPlacementMode('add_ap');
    setPlacementMsg('Click a location on the campus to place the access point.');
    setSelectedApId(null);
    setIsToolbarOpen(false);
  };

  const cancelPlacement = () => {
    setPlacementMode('none');
    setPlacementMsg('');
  };

  const toggleLayer = (key) => setMapLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  const hasRightPanel = Boolean(selectedApId || selectedBuildingId || selectedUserId);

  return (
    <div className="relative h-full flex gap-0 page-transition overflow-hidden">
      {/* Mobile / Tablet Drawer Backdrop */}
      {(isToolbarOpen || hasRightPanel) && (
        <div
          className="absolute inset-0 bg-slate-900/30 z-20 lg:hidden"
          onClick={() => {
            setIsToolbarOpen(false);
            setSelectedApId(null);
            setSelectedBuildingId(null);
            setSelectedUserId(null);
          }}
          aria-hidden="true"
        />
      )}

      {/* Left toolbar (Drawer on < lg, persistent sidebar on lg+) */}
      <div
        className={`
          absolute inset-y-0 left-0 z-30 w-64 sm:w-60 lg:static lg:z-auto lg:w-52
          border-r border-slate-200 bg-white flex flex-col flex-shrink-0
          transition-transform duration-200 ease-out shadow-xl lg:shadow-none
          ${isToolbarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="px-3 py-3 border-b border-slate-100">
          <div className="flex items-center justify-between mb-3 gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Campus Editor</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setEditMode((e) => !e)}
                className={`text-xs px-2 py-1 rounded font-medium transition-colors ${
                  editMode ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {editMode ? 'Editing' : 'View'}
              </button>
              <button
                type="button"
                onClick={() => setIsToolbarOpen(false)}
                className="lg:hidden p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                aria-label="Close Campus Editor tools"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* AP Actions */}
          <div className="space-y-1.5">
            <Button
              variant={placementMode === 'add_ap' ? 'primary' : 'secondary'}
              size="sm"
              className="w-full"
              onClick={placementMode === 'add_ap' ? cancelPlacement : startAddAP}
            >
              {placementMode === 'add_ap' ? (
                <><span className="w-2 h-2 rounded-full bg-white animate-pulse" /> Cancel Placement</>
              ) : (
                <><Plus size={13} /> Add Access Point</>
              )}
            </Button>
            <Button variant="secondary" size="sm" className="w-full" onClick={() => { undoLastChange(); }}>
              <Undo2 size={13} /> Undo Last Change
            </Button>
            <Button variant="secondary" size="sm" className="w-full" onClick={() => {
              if (window.confirm('Reset access points to the default layout?')) resetAccessPoints();
            }}>
              <RotateCcw size={13} /> Reset APs
            </Button>
          </div>
        </div>

        {/* Camera */}
        <div className="px-3 py-3 border-b border-slate-100">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Camera</h3>
          <button
            onClick={() => { setCameraReset(true); setTimeout(() => setCameraReset(false), 100); }}
            className="w-full text-xs py-1.5 text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Reset Camera View
          </button>
        </div>

        {/* Layer toggles */}
        <div className="px-3 py-3 border-b border-slate-100 space-y-2">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Layers</h3>
          {[
            { key: 'heatmap',         label: 'Coverage Heatmap' },
            { key: 'aps',             label: 'Access Points' },
            { key: 'users',           label: 'Simulated Users' },
            { key: 'connectionLines', label: 'Connection Lines' },
          ].map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-xs text-slate-600">{label}</span>
              <Toggle checked={!!mapLayers[key]} onChange={() => toggleLayer(key)} size="sm" />
            </div>
          ))}
          {mapLayers.heatmap && (
            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Heatmap opacity</span>
                <span>{Math.round(heatmapOpacity * 100)}%</span>
              </div>
              <input
                type="range" min={0.1} max={1} step={0.05} value={heatmapOpacity}
                onChange={(e) => setHeatmapOpacity(parseFloat(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
          )}
        </div>

        {/* AP list */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-3 py-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Access Points ({accessPoints.length})</h3>
            {accessPoints.map((ap) => (
              <button
                key={ap.id}
                onClick={() => handleAPSelect(ap)}
                className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left text-xs mb-0.5 transition-colors ${
                  selectedApId === ap.id ? 'bg-brand-50 text-brand-700 border border-brand-100' : 'hover:bg-slate-50'
                }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ap.isOnline ? 'bg-green-500' : 'bg-slate-300'}`} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{ap.name}</div>
                  <div className="text-slate-400">{ap.id}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="flex-1 relative min-w-0">
        {/* Mobile / Tablet Floating Controls */}
        <div className="lg:hidden absolute top-3 left-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsToolbarOpen(true)}
            className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm border border-slate-200 shadow-md rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white transition-colors"
          >
            <SlidersHorizontal size={14} className="text-brand-600" />
            <span>Tools & Layers</span>
          </button>
          <button
            type="button"
            onClick={placementMode === 'add_ap' ? cancelPlacement : startAddAP}
            className={`flex items-center gap-1 shadow-md rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              placementMode === 'add_ap'
                ? 'bg-brand-600 text-white'
                : 'bg-white/95 backdrop-blur-sm border border-slate-200 text-slate-700 hover:bg-white'
            }`}
          >
            <Plus size={13} />
            <span>{placementMode === 'add_ap' ? 'Cancel' : 'Add AP'}</span>
          </button>
          <button
            type="button"
            onClick={() => { setCameraReset(true); setTimeout(() => setCameraReset(false), 100); }}
            className="bg-white/95 backdrop-blur-sm border border-slate-200 shadow-md rounded-lg p-1.5 text-slate-700 hover:bg-white transition-colors"
            title="Reset Camera View"
            aria-label="Reset Camera View"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        {/* Placement hint */}
        {placementMode === 'add_ap' && (
          <div className="absolute top-14 lg:top-4 left-1/2 -translate-x-1/2 z-10 max-w-[calc(100%-2rem)] text-center bg-brand-600 text-white text-xs px-3.5 py-2 rounded-full shadow-lg flex items-center gap-2">
            <span>{placementMsg}</span>
            <button onClick={cancelPlacement} className="opacity-75 hover:opacity-100 flex-shrink-0">&times;</button>
          </div>
        )}

        <Campus3D
          style={{ height: '100%' }}
          onBuildingSelect={handleBuildingSelect}
          onAPSelect={handleAPSelect}
          onUserSelect={handleUserSelect}
          cameraReset={cameraReset}
        />

        {/* Camera hint */}
        <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 max-w-[calc(100%-1.5rem)] truncate bg-white/90 backdrop-blur-sm text-[11px] sm:text-xs text-slate-500 px-3 py-1.5 rounded-full shadow-panel border border-slate-100 pointer-events-none select-none">
          <span className="hidden md:inline">Drag to rotate · Scroll to zoom · Right-drag to pan</span>
          <span className="md:hidden">Drag to rotate · Pinch to zoom · Tap object</span>
        </div>
      </div>

      {/* Right panel: AP / Building / User detail */}
      {selectedApId && (
        <APPanel apId={selectedApId} onClose={() => setSelectedApId(null)} />
      )}

      {selectedBuildingId && !selectedApId && (
        <BuildingPanel
          building={selectedBuilding}
          accessPoints={accessPoints}
          onAddAP={addAccessPoint}
          onSelectAP={(apId) => {
            setSelectedApId(apId);
            setSelectedBuildingId(null);
          }}
          connectedUsers={users.filter((u) =>
            selectedBuilding && u.x >= selectedBuilding.x && u.x <= selectedBuilding.x + selectedBuilding.width &&
            u.y >= selectedBuilding.y && u.y <= selectedBuilding.y + selectedBuilding.height
          )}
          onUpdateBuilding={updateBuilding}
          onClose={() => setSelectedBuildingId(null)}
        />
      )}

      {selectedUserId && !selectedApId && (
        <UserPanel user={users.find((u) => u.id === selectedUserId)} ap={accessPoints.find((a) => a.id === users.find((u) => u.id === selectedUserId)?.connectedApId)} onClose={() => setSelectedUserId(null)} />
      )}
    </div>
  );
}

// ── Building detail panel ──────────────────────────────────────────────────
function BuildingPanel({
  building,
  connectedUsers,
  accessPoints = [],
  onAddAP,
  onSelectAP,
  onUpdateBuilding,
  onClose,
}) {
  if (!building) return null;

  const buildingAps = accessPoints.filter(
    (ap) =>
      ap.buildingId === building.id ||
      (ap.x >= building.x && ap.x <= building.x + building.width &&
       ap.y >= building.y && ap.y <= building.y + building.height)
  );

  const handleMountRooftopAP = () => {
    const roofX = Math.round(building.x + building.width / 2);
    const roofY = Math.round(building.y + building.height / 2);
    const newAp = onAddAP?.({
      name: `${building.shortName} Rooftop AP`,
      buildingId: building.id,
      x: roofX,
      y: roofY,
      txPower: 20,
    });
    if (newAp?.id) onSelectAP?.(newAp.id);
  };

  const moveBuilding = (dx, dy) => {
    const newX = Math.round(Math.max(20, Math.min(CAMPUS_WIDTH - building.width - 20, building.x + dx)));
    const newY = Math.round(Math.max(20, Math.min(CAMPUS_HEIGHT - building.height - 20, building.y + dy)));
    const newPos3d = {
      x: (newX + building.width / 2 - CAMPUS_WIDTH / 2) * SCALE,
      y: 0,
      z: (newY + building.height / 2 - CAMPUS_HEIGHT / 2) * SCALE,
    };
    onUpdateBuilding(building.id, { x: newX, y: newY, pos3d: newPos3d });
  };

  return (
    <div className="w-[85vw] max-w-[300px] sm:w-64 bg-white border-l border-slate-200 flex flex-col flex-shrink-0 panel-slide-in overflow-y-auto h-full absolute inset-y-0 right-0 z-30 lg:static lg:z-auto shadow-xl lg:shadow-none">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Building2 size={15} className="text-brand-600" />
          <span className="text-sm font-semibold text-slate-900">{building.shortName}</span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
          ×
        </button>
      </div>
      <div className="p-4 space-y-3 text-xs">
        <div>
          <div className="text-sm font-semibold text-slate-900">{building.name}</div>
          <div className={`text-xs mt-0.5 capitalize px-2 py-0.5 rounded-full inline-block font-medium
            ${building.type === 'academic' ? 'bg-blue-100 text-blue-700' :
              building.type === 'study'    ? 'bg-violet-100 text-violet-700' :
              building.type === 'tech'     ? 'bg-emerald-100 text-emerald-700' :
              building.type === 'social'   ? 'bg-amber-100 text-amber-700' :
              building.type === 'events'   ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {building.type}
          </div>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{building.description}</p>

        {/* Rooftop Access Point Controls */}
        <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-blue-950 flex items-center gap-1.5">
              <Wifi size={13} className="text-blue-600" /> Rooftop AP Deployment
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
              {buildingAps.length} Active
            </span>
          </div>

          <p className="text-[11px] text-blue-800/80 leading-tight">
            Mount enterprise access points atop {building.shortName}'s roof deck.
          </p>

          <button
            onClick={handleMountRooftopAP}
            className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Plus size={13} />
            <span>Mount AP on Rooftop</span>
          </button>

          {buildingAps.length > 0 && (
            <div className="space-y-1 pt-1 border-t border-blue-100">
              <span className="text-[10px] font-semibold text-blue-900 block uppercase tracking-wider">
                Installed on Rooftop:
              </span>
              {buildingAps.map((ap) => (
                <button
                  key={ap.id}
                  onClick={() => onSelectAP?.(ap.id)}
                  className="w-full flex items-center justify-between px-2 py-1.5 rounded-md bg-white border border-blue-200 hover:border-blue-400 text-slate-800 text-[11px] text-left transition-colors"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span className={`w-1.5 h-1.5 rounded-full ${ap.isOnline ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    <span className="font-semibold truncate">{ap.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono ml-1">{ap.id}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Reposition Building Controls */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <Move size={12} className="text-brand-600" /> Move Building
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              X:{Math.round(building.x)} Y:{Math.round(building.y)}
            </span>
          </div>
          <div className="flex flex-col items-center gap-1 pt-1">
            <button
              onClick={() => moveBuilding(0, -15)}
              className="p-1.5 bg-white border border-slate-200 rounded-md hover:bg-slate-100 text-slate-600 active:scale-95 transition-transform"
              title="Move North"
            >
              <ArrowUp size={12} />
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => moveBuilding(-15, 0)}
                className="p-1.5 bg-white border border-slate-200 rounded-md hover:bg-slate-100 text-slate-600 active:scale-95 transition-transform"
                title="Move West"
              >
                <ArrowLeft size={12} />
              </button>
              <span className="text-[10px] text-slate-400 font-medium px-1">Nudge</span>
              <button
                onClick={() => moveBuilding(15, 0)}
                className="p-1.5 bg-white border border-slate-200 rounded-md hover:bg-slate-100 text-slate-600 active:scale-95 transition-transform"
                title="Move East"
              >
                <ArrowRight size={12} />
              </button>
            </div>
            <button
              onClick={() => moveBuilding(0, 15)}
              className="p-1.5 bg-white border border-slate-200 rounded-md hover:bg-slate-100 text-slate-600 active:scale-95 transition-transform"
              title="Move South"
            >
              <ArrowDown size={12} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-50 rounded-lg p-2">
            <div className="text-slate-400">Capacity</div>
            <div className="font-semibold text-slate-800">{building.capacity}</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-2">
            <div className="text-slate-400">Users inside</div>
            <div className="font-semibold text-slate-800">{connectedUsers.length}</div>
          </div>
        </div>

        {/* Wall Attenuation Tuning */}
        <div className="bg-slate-50 rounded-lg p-2.5 space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-slate-600 font-medium">Wall Attenuation</span>
            <span className="font-bold text-brand-700">{building.wallAttenuation ?? 8} dB</span>
          </div>
          <input
            type="range"
            min={2}
            max={20}
            step={1}
            value={building.wallAttenuation ?? 8}
            onChange={(e) => onUpdateBuilding(building.id, { wallAttenuation: parseInt(e.target.value) })}
            className="w-full accent-brand-600"
          />
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>2 dB (Glass)</span>
            <span>8 dB (Brick)</span>
            <span>20 dB (Concrete)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── User detail panel ──────────────────────────────────────────────────────
function UserPanel({ user, ap, onClose }) {
  if (!user) return null;
  const sig = user.signalCategory;
  return (
    <div className="w-[85vw] max-w-[280px] sm:w-56 bg-white border-l border-slate-200 flex flex-col flex-shrink-0 panel-slide-in overflow-y-auto h-full absolute inset-y-0 right-0 z-30 lg:static lg:z-auto shadow-xl lg:shadow-none">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Users size={15} className="text-brand-600" />
          <span className="text-sm font-semibold text-slate-900 truncate">{user.name}</span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">×</button>
      </div>
      <div className="p-4 space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500">Type</span>
          <span className="font-medium text-slate-800">{user.type}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Signal</span>
          <span className="font-medium" style={{ color: sig?.color }}>{sig?.label ?? 'Unknown'}</span>
        </div>
        {user.rssi > -100 && (
          <div className="flex justify-between">
            <span className="text-slate-500">RSSI</span>
            <span className="font-medium text-slate-800">{user.rssi} dBm</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-slate-500">Connected AP</span>
          <span className="font-medium text-slate-800 text-xs">{ap?.name ?? 'None'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Demand</span>
          <span className="font-medium text-slate-800">{user.demandMbps} Mbps</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Moving</span>
          <span className="font-medium text-slate-800">{user.isMoving ? 'Yes' : 'No'}</span>
        </div>
      </div>
    </div>
  );
}
