import { useState } from "react";
import { OperationalArea, AreaStatus } from "../../../types/area";
import { TacticalMission } from "../../../types/mission";
import { X, Save, AlertTriangle, Map } from "lucide-react";

interface CreateAreaModalProps {
  onClose: () => void;
  onSave: (area: OperationalArea) => void;
  availableMissions: TacticalMission[];
  existingArea?: OperationalArea;
}

export function CreateAreaModal({ onClose, onSave, availableMissions, existingArea }: CreateAreaModalProps) {
  const [name, setName] = useState(existingArea?.name || "");
  const [description, setDescription] = useState(existingArea?.description || "");
  const [boundaries, setBoundaries] = useState(existingArea?.boundaries || "");
  const [status, setStatus] = useState<AreaStatus>(existingArea?.status || "Active");
  const [linkedMissions, setLinkedMissions] = useState<string[]>(existingArea?.linkedMissionIds || []);
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!name.trim()) return setError("Area Name is required.");
    if (!boundaries.trim()) return setError("Boundary definitions are required.");
    if (!description.trim()) return setError("Description is required.");

    const payload: OperationalArea = {
      id: existingArea?.id || `ZON-${Math.floor(Math.random() * 900) + 100}`,
      name,
      description,
      boundaries,
      status,
      linkedMissionIds: linkedMissions,
      // Default to Islamabad region if not provided, for map rendering purposes
      centerLat: existingArea?.centerLat || (33.6 + (Math.random() * 0.1)),
      centerLng: existingArea?.centerLng || (73.0 + (Math.random() * 0.1)),
    };

    onSave(payload);
  };

  const toggleMission = (id: string) => {
    setLinkedMissions(prev => 
      prev.includes(id) ? prev.filter(mId => mId !== id) : [...prev, id]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-sidebar border border-border rounded-lg shadow-2xl flex flex-col max-h-[90vh]">
        
        <div className="flex items-center justify-between p-4 border-b border-border bg-sidebar-accent/20">
          <h2 className="text-lg font-mono font-bold tracking-widest text-foreground flex items-center gap-2">
            <Map className="w-5 h-5" />
            {existingArea ? "MODIFY OPERATIONAL AREA" : "DEFINE NEW OPERATIONAL AREA"}
          </h2>
          <button onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/50 rounded flex items-center gap-3 text-red-500 text-sm">
              <AlertTriangle className="w-4 h-4" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Area Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Northern Perimeter"
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Initial Status</label>
              <select 
                value={status} 
                onChange={(e) => setStatus(e.target.value as AreaStatus)}
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Compromised">Compromised</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Boundary Definition</label>
            <input 
              type="text" 
              value={boundaries} 
              onChange={(e) => setBoundaries(e.target.value)}
              placeholder="e.g. Lat 33.6, Lng 73.0 to Lat 34.1, Lng 73.5"
              className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Strategic Description</label>
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Topographical features, strategic value, etc..."
              className="w-full h-24 p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold flex justify-between">
              <span>Link Missions to Area (Optional)</span>
              <span>{linkedMissions.length} Selected</span>
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 bg-background border border-border rounded">
              {availableMissions.map(mission => (
                <div 
                  key={mission.id}
                  onClick={() => toggleMission(mission.id)}
                  className={`p-2 rounded cursor-pointer border text-sm transition-colors flex justify-between items-center ${
                    linkedMissions.includes(mission.id)
                      ? 'bg-primary/20 border-primary text-primary-foreground'
                      : 'bg-card border-border hover:bg-accent/10 text-muted-foreground'
                  }`}
                >
                  <span className="truncate mr-2">{mission.name}</span>
                </div>
              ))}
              {availableMissions.length === 0 && (
                <div className="col-span-2 text-center text-muted-foreground py-4 text-sm">
                  No missions available.
                </div>
              )}
            </div>
          </div>

        </div>

        <div className="p-4 border-t border-border bg-sidebar flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-card border border-border hover:bg-accent/10 rounded transition-colors text-sm uppercase tracking-wider"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded transition-colors text-sm uppercase tracking-wider flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {existingArea ? "Update Area" : "Define Area"}
          </button>
        </div>
      </div>
    </div>
  );
}
