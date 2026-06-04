import { useState, useEffect } from "react";
import { TacticalMission, MissionType, ThreatLevel } from "../../../types/mission";
import { Team } from "../../../types/core";
import { X, Save, AlertTriangle } from "lucide-react";

interface CreateMissionModalProps {
  onClose: () => void;
  onSave: (mission: TacticalMission) => void;
  availableTeams: Team[];
  existingMission?: TacticalMission;
}

export function CreateMissionModal({ onClose, onSave, availableTeams, existingMission }: CreateMissionModalProps) {
  const [name, setName] = useState(existingMission?.name || "");
  const [type, setType] = useState<MissionType>(existingMission?.type || "Reconnaissance");
  const [threatLevel, setThreatLevel] = useState<ThreatLevel>(existingMission?.threatLevel || "Medium");
  const [priorityLevel, setPriorityLevel] = useState<"High" | "Medium" | "Low">(existingMission?.priorityLevel || "Medium");
  const [area, setArea] = useState(existingMission?.area || "");
  const [objective, setObjective] = useState(existingMission?.objective || "");
  const [assignedUnits, setAssignedUnits] = useState<string[]>(existingMission?.assignedUnitIds || []);
  
  // Convert ISO string to format required by <input type="datetime-local"> if it exists
  const formatForInput = (isoString?: string) => isoString ? new Date(isoString).toISOString().slice(0, 16) : "";
  const [startDate, setStartDate] = useState(formatForInput(existingMission?.startTime));
  const [endDate, setEndDate] = useState(formatForInput(existingMission?.endDate));
  
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!name.trim()) return setError("Mission Name is required.");
    if (!objective.trim()) return setError("Mission Objective is required.");
    if (assignedUnits.length === 0) return setError("At least one unit must be assigned.");

    const missionPayload: TacticalMission = {
      id: existingMission?.id || `MSN-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      name,
      type,
      threatLevel,
      priorityLevel,
      area: area || "Classified Grid",
      assignedUnitIds: assignedUnits,
      objective,
      status: existingMission?.status || "Pending",
      progress: existingMission?.progress || 0,
      startTime: startDate ? new Date(startDate).toISOString() : undefined,
      endDate: endDate ? new Date(endDate).toISOString() : undefined,
    };

    onSave(missionPayload);
  };

  const toggleUnit = (teamId: string) => {
    setAssignedUnits(prev => 
      prev.includes(teamId) ? prev.filter(id => id !== teamId) : [...prev, teamId]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-3xl bg-sidebar border border-border rounded-lg shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-sidebar-accent/20">
          <h2 className="text-lg font-mono font-bold tracking-widest text-foreground">
            {existingMission ? "EDIT MISSION PARAMETERS" : "INITIALIZE NEW MISSION"}
          </h2>
          <button onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/50 rounded flex items-center gap-3 text-red-500 text-sm">
              <AlertTriangle className="w-4 h-4" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Mission Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Operation Iron Shield"
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Operation Area</label>
              <input 
                type="text" 
                value={area} 
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Grid Sector 7-G"
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Mission Type</label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value as MissionType)}
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
              >
                {["Reconnaissance", "Attack", "Defense", "Escort", "Rescue", "Supply", "Patrol"].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Threat Level</label>
                <select 
                  value={threatLevel} 
                  onChange={(e) => setThreatLevel(e.target.value as ThreatLevel)}
                  className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
                >
                  {["Low", "Medium", "High", "Critical"].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Priority</label>
                <select 
                  value={priorityLevel} 
                  onChange={(e) => setPriorityLevel(e.target.value as any)}
                  className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
                >
                  {["Low", "Medium", "High"].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Start Date & Time</label>
              <input 
                type="datetime-local" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground [color-scheme:dark]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">End Date & Time (Estimated)</label>
              <input 
                type="datetime-local" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground [color-scheme:dark]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Mission Objective</label>
            <textarea 
              value={objective} 
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Primary directives and success criteria..."
              className="w-full h-20 p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold flex justify-between">
              <span>Assign Units</span>
              <span>{assignedUnits.length} Selected</span>
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-background border border-border rounded">
              {availableTeams.map(team => (
                <div 
                  key={team.id}
                  onClick={() => toggleUnit(team.id)}
                  className={`p-2 rounded cursor-pointer border text-sm transition-colors flex justify-between items-center ${
                    assignedUnits.includes(team.id)
                      ? 'bg-primary/20 border-primary text-primary-foreground'
                      : 'bg-card border-border hover:bg-accent/10 text-muted-foreground'
                  }`}
                >
                  <span className="truncate mr-2">{team.name}</span>
                  <span className="text-[10px] uppercase tracking-wider opacity-70">{team.branch}</span>
                </div>
              ))}
              {availableTeams.length === 0 && (
                <div className="col-span-2 text-center text-muted-foreground py-4 text-sm">
                  No active units available to assign.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Footer */}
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
            {existingMission ? "Update Mission" : "Initialize Mission"}
          </button>
        </div>
      </div>
    </div>
  );
}
