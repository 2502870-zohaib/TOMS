import { useState } from "react";
import { TacticalAssignment, AssignmentType } from "../../../types/assignment";
import { TacticalMission, ThreatLevel } from "../../../types/mission";
import { Team } from "../../../types/core";
import { X, Save, AlertTriangle } from "lucide-react";

interface CreateAssignmentModalProps {
  onClose: () => void;
  onSave: (assignment: TacticalAssignment) => void;
  availableMissions: TacticalMission[];
  availableTeams: Team[];
  existingAssignment?: TacticalAssignment;
  allAssignments: TacticalAssignment[];
}

export function CreateAssignmentModal({ onClose, onSave, availableMissions, availableTeams, existingAssignment, allAssignments }: CreateAssignmentModalProps) {
  const [name, setName] = useState(existingAssignment?.name || "");
  const [type, setType] = useState<AssignmentType>(existingAssignment?.type || "Patrol");
  const [missionId, setMissionId] = useState<string>(existingAssignment?.missionId || (availableMissions.length > 0 ? availableMissions[0].id : ""));
  const [threatLevel, setThreatLevel] = useState<ThreatLevel>(existingAssignment?.threatLevel || "Medium");
  const [area, setArea] = useState(existingAssignment?.area || "");
  const [objective, setObjective] = useState(existingAssignment?.objective || "");
  const [assignedUnits, setAssignedUnits] = useState<string[]>(existingAssignment?.assignedUnitIds || []);
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!name.trim()) return setError("Assignment Name is required.");
    if (!missionId) return setError("A parent Mission must be selected.");
    if (!objective.trim()) return setError("Task Objective is required.");
    if (assignedUnits.length === 0) return setError("At least one unit must be assigned.");

    // Identify the "Commander" dynamically. Default to the leader of the first assigned unit.
    const firstAssignedTeam = availableTeams.find(t => t.id === assignedUnits[0]);
    const commanderId = firstAssignedTeam?.leader || "Unassigned";

    const assignmentPayload: TacticalAssignment = {
      id: existingAssignment?.id || `ASG-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      name,
      missionId,
      type,
      assignedUnitIds: assignedUnits,
      commanderId,
      threatLevel,
      area: area || "Classified Grid",
      objective,
      priority: threatLevel === "Critical" ? "Critical" : threatLevel === "High" ? "High" : "Medium",
      status: existingAssignment?.status || "Pending",
      progress: existingAssignment?.progress || 0,
      deadline: existingAssignment?.deadline || new Date(Date.now() + 86400000).toISOString().split('T')[0]
    };

    onSave(assignmentPayload);
  };

  const toggleUnit = (teamId: string) => {
    setAssignedUnits(prev => 
      prev.includes(teamId) ? prev.filter(id => id !== teamId) : [...prev, teamId]
    );
  };

  // M5-UC9: Validate Team Availability
  const isTeamBusy = (teamId: string) => {
    return allAssignments.some(a => 
      (a.status === "Pending" || a.status === "In Progress") && 
      a.id !== existingAssignment?.id && 
      a.assignedUnitIds.includes(teamId)
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-sidebar border border-border rounded-lg shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-sidebar-accent/20">
          <h2 className="text-lg font-mono font-bold tracking-widest text-foreground">
            {existingAssignment ? "MODIFY ASSIGNMENT PARAMETERS" : "INITIALIZE ASSIGNMENT"}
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
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Assignment Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Secure Sector Bravo"
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-2">
                Parent Mission <span className="text-[10px] text-red-500">*Required</span>
              </label>
              <select 
                value={missionId} 
                onChange={(e) => setMissionId(e.target.value)}
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
              >
                <option value="" disabled>-- Select a Mission --</option>
                {availableMissions.map(m => (
                  <option key={m.id} value={m.id}>{m.id} - {m.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Assignment Type</label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value as AssignmentType)}
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
              >
                {["Attack", "Defense", "Recon", "Patrol", "Support", "Escort", "Supply"].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Operational Area</label>
              <input 
                type="text" 
                value={area} 
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Hill 402"
                className="w-full p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground"
              />
            </div>
            
            <div className="space-y-2 col-span-2">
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
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Task Objective</label>
            <textarea 
              value={objective} 
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Primary directives and success criteria..."
              className="w-full h-24 p-2 bg-background border border-border rounded focus:border-primary focus:outline-none text-foreground resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold flex justify-between">
              <span>Assign Units</span>
              <span>{assignedUnits.length} Selected</span>
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 bg-background border border-border rounded">
              {availableTeams.map(team => {
                const busy = isTeamBusy(team.id);
                const isSelected = assignedUnits.includes(team.id);
                return (
                  <div 
                    key={team.id}
                    onClick={() => toggleUnit(team.id)}
                    className={`p-2 rounded cursor-pointer border text-sm transition-colors flex justify-between items-center ${
                      isSelected
                        ? 'bg-primary/20 border-primary text-primary-foreground'
                        : 'bg-card border-border hover:bg-accent/10 text-muted-foreground'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="truncate max-w-[120px]" title={team.name}>{team.name}</span>
                      <span className="text-[10px] uppercase tracking-wider opacity-70">{team.branch}</span>
                    </div>
                    {busy && !isSelected && (
                      <span className="text-[8px] bg-red-900/50 text-red-400 px-1 py-0.5 rounded border border-red-500/50 font-bold uppercase">
                        Deployed
                      </span>
                    )}
                  </div>
                )
              })}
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
            {existingAssignment ? "Update Assignment" : "Initialize Assignment"}
          </button>
        </div>
      </div>
    </div>
  );
}
