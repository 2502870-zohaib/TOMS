import { useState } from "react";
import { Team } from "../types/core";
import { TacticalMission } from "../types/mission";
import { MissionCard } from "./features/missions/MissionCard";
import { CreateMissionModal } from "./features/missions/CreateMissionModal";
import { Plus, Filter, Shield, Activity, Target, Battery, Signal, Edit, Trash2, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface MissionManagementProps {
  teams: Team[];
  missions: TacticalMission[];
  onUpdateMissions: (missions: TacticalMission[]) => void;
}

export function MissionManagement({ teams, missions, onUpdateMissions }: MissionManagementProps) {
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(missions.length > 0 ? missions[0].id : null);
  const [showModal, setShowModal] = useState(false);
  const [missionToEdit, setMissionToEdit] = useState<TacticalMission | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("All");

  const selectedMission = missions.find(m => m.id === selectedMissionId);
  const assignedTeams = selectedMission 
    ? teams.filter(t => selectedMission.assignedUnitIds.includes(t.id))
    : [];

  const handleOpenCreate = () => {
    setMissionToEdit(null);
    setShowModal(true);
  };

  const handleOpenEdit = () => {
    if (selectedMission) {
      setMissionToEdit(selectedMission);
      setShowModal(true);
    }
  };

  const handleSaveMission = (missionPayload: TacticalMission) => {
    if (missionToEdit) {
      // Edit mode (M4-UC7)
      onUpdateMissions(missions.map(m => m.id === missionPayload.id ? missionPayload : m));
      toast.success(`Mission ${missionPayload.id} updated successfully.`);
    } else {
      // Create mode (M4-UC1)
      onUpdateMissions([missionPayload, ...missions]);
      toast.success(`Mission ${missionPayload.id} initialized.`);
    }
    setSelectedMissionId(missionPayload.id);
    setShowModal(false);
  };

  const handleDeleteMission = (id: string) => {
    if (confirm("Are you sure you want to delete this mission? This cannot be undone.")) {
      onUpdateMissions(missions.filter(m => m.id !== id));
      if (selectedMissionId === id) setSelectedMissionId(null);
      toast.error(`Mission ${id} deleted.`);
    }
  };

  const handleUpdateStatus = (id: string, newStatus: TacticalMission["status"]) => {
    onUpdateMissions(missions.map(m => m.id === id ? { ...m, status: newStatus } : m));
    toast(`Mission status updated to ${newStatus}.`);
  };

  const filteredMissions = missions.filter(m => {
    if (activeFilter === "Active") return m.status === "Active";
    if (activeFilter === "Pending") return m.status === "Pending";
    if (activeFilter === "High Threat") return m.threatLevel === "High" || m.threatLevel === "Critical";
    return true;
  });

  return (
    <div className="flex h-full w-full bg-background overflow-hidden text-foreground">
      
      {/* LEFT PANEL: MISSION CONTROL */}
      <div className="w-[280px] bg-sidebar border-r border-sidebar-border flex flex-col z-10 shadow-lg">
        <div className="p-4 border-b border-sidebar-border bg-sidebar-accent/20">
          <h2 className="font-mono text-lg font-bold tracking-widest flex items-center gap-2">
            <Target className="w-5 h-5 text-accent-foreground" />
            MISSION CONTROL
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-8">
          <section>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Actions</h3>
            <div className="space-y-2">
              <button 
                onClick={handleOpenCreate}
                className="w-full flex items-center justify-between p-3 bg-primary/20 hover:bg-primary/30 text-primary-foreground rounded border border-primary/40 transition-colors shadow-[0_0_10px_rgba(var(--primary),0.2)]"
              >
                <span className="font-medium tracking-wide">Create Mission</span>
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Filters</h3>
            <div className="space-y-1">
              {["All", "Active", "Pending", "High Threat"].map(f => (
                <button 
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                    activeFilter === f 
                      ? "bg-accent text-accent-foreground font-medium" 
                      : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  }`}
                >
                  {f} Missions
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* CENTER PANEL: MISSION LIST */}
      <div className="flex-1 relative flex flex-col bg-[#0A120D] border-x border-border/10">
        <div className="p-4 border-b border-border/20 bg-background/50 backdrop-blur flex justify-between items-center">
          <h2 className="font-mono font-bold tracking-widest text-lg">TACTICAL ROSTER</h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Filter className="w-4 h-4" />
            <span>Showing {filteredMissions.length} Missions</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {filteredMissions.length > 0 ? (
            filteredMissions.map(mission => (
              <MissionCard
                key={mission.id}
                mission={mission}
                isSelected={selectedMissionId === mission.id}
                onClick={() => setSelectedMissionId(mission.id)}
                unitNames={teams.filter(t => mission.assignedUnitIds.includes(t.id)).map(t => t.name)}
              />
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4 opacity-50">
              <Shield className="w-16 h-16" />
              <p className="font-mono tracking-widest uppercase">No missions found</p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: MISSION DETAILS */}
      <div className="w-[420px] bg-sidebar border-l border-sidebar-border flex flex-col z-10 shadow-lg">
        <div className="p-4 border-b border-sidebar-border bg-sidebar-accent/20">
          <h2 className="font-mono text-lg font-bold tracking-widest">INTELLIGENCE READOUT</h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {selectedMission ? (
            <div className="flex flex-col h-full">
              
              {/* Scrollable Content */}
              <div className="flex-1 p-5 space-y-6 overflow-y-auto">
                <section className="space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold tracking-wide text-foreground mb-1">{selectedMission.name}</h3>
                    <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground uppercase">
                      <span>ID: {selectedMission.id}</span>
                      <span>•</span>
                      <span className="text-primary">{selectedMission.type}</span>
                      <span>•</span>
                      <span className="text-foreground">{selectedMission.status}</span>
                    </div>
                  </div>

                  <div className="p-4 bg-background/50 rounded border border-border space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="block text-xs text-muted-foreground uppercase tracking-wider mb-1">Priority</span>
                        <span className={`font-semibold ${selectedMission.priorityLevel === 'High' ? 'text-red-500' : 'text-foreground'}`}>
                          {selectedMission.priorityLevel}
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs text-muted-foreground uppercase tracking-wider mb-1">Threat Level</span>
                        <span className={`font-semibold ${selectedMission.threatLevel === 'High' || selectedMission.threatLevel === 'Critical' ? 'text-orange-500' : 'text-foreground'}`}>
                          {selectedMission.threatLevel}
                        </span>
                      </div>
                      <div className="col-span-2 grid grid-cols-2 border-t border-border/50 pt-2">
                        <div>
                          <span className="block text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Start Time</span>
                          <span className="font-mono text-xs">{selectedMission.startTime ? new Date(selectedMission.startTime).toLocaleString() : 'TBD'}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-muted-foreground uppercase tracking-wider mb-1">End Time</span>
                          <span className="font-mono text-xs">{selectedMission.endDate ? new Date(selectedMission.endDate).toLocaleString() : 'TBD'}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs text-muted-foreground uppercase tracking-wider mb-1">Objective</span>
                      <p className="text-sm text-foreground/90 leading-relaxed bg-sidebar-accent/20 p-2 rounded">
                        {selectedMission.objective}
                      </p>
                    </div>
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest border-b border-border/50 pb-2">Status Metrics</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground flex items-center gap-2"><Activity className="w-3 h-3"/> Progress</span>
                        <span className="font-mono">{selectedMission.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-background rounded-full overflow-hidden border border-border/50">
                        <div className="h-full bg-primary" style={{ width: `${selectedMission.progress}%` }} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded border border-border/50 bg-background/30 flex items-center gap-3">
                        <Battery className="w-5 h-5 text-green-500" />
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Fuel/Supply</div>
                          <div className="text-sm font-mono">{selectedMission.fuelStatus || 100}%</div>
                        </div>
                      </div>
                      <div className="p-3 rounded border border-border/50 bg-background/30 flex items-center gap-3">
                        <Signal className="w-5 h-5 text-blue-500" />
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Comms</div>
                          <div className="text-sm font-semibold">{selectedMission.communicationStatus || "Optimal"}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest border-b border-border/50 pb-2">
                    Assigned Forces ({assignedTeams.length})
                  </h3>
                  
                  <div className="space-y-2">
                    {assignedTeams.length > 0 ? assignedTeams.map(team => (
                      <div key={team.id} className="p-3 bg-card rounded border border-border flex flex-col gap-1">
                        <div className="flex justify-between items-start">
                          <span className="font-medium text-sm">{team.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sidebar border border-border uppercase tracking-wider">
                            {team.branch}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Shield className="w-3 h-3" />
                          <span>Cmdr: {team.leader || "Unassigned"}</span>
                        </div>
                      </div>
                    )) : (
                      <div className="p-4 rounded border border-dashed border-border/50 text-center text-sm text-muted-foreground bg-background/30 flex flex-col items-center gap-2">
                        <AlertTriangle className="w-5 h-5 opacity-50" />
                        No tactical units assigned.
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* ACTION FOOTER */}
              <div className="p-4 border-t border-border bg-background/50 grid grid-cols-2 gap-2 mt-auto">
                {selectedMission.status === "Pending" && (
                  <button onClick={() => handleUpdateStatus(selectedMission.id, "Active")} className="col-span-2 flex justify-center items-center gap-2 py-2 bg-blue-900/30 hover:bg-blue-900/50 border border-blue-500/50 text-blue-400 rounded text-xs uppercase tracking-widest font-bold transition-colors">
                    <Activity className="w-4 h-4" /> Initiate Mission
                  </button>
                )}
                {selectedMission.status === "Active" && (
                  <button onClick={() => handleUpdateStatus(selectedMission.id, "Completed")} className="col-span-2 flex justify-center items-center gap-2 py-2 bg-green-900/30 hover:bg-green-900/50 border border-green-500/50 text-green-400 rounded text-xs uppercase tracking-widest font-bold transition-colors">
                    <CheckCircle className="w-4 h-4" /> Mark Completed
                  </button>
                )}

                <button onClick={handleOpenEdit} className="flex justify-center items-center gap-2 py-2 bg-background hover:bg-accent/20 border border-border hover:border-accent/50 rounded text-xs uppercase tracking-widest transition-colors">
                  <Edit className="w-4 h-4" /> Edit
                </button>
                <button onClick={() => handleDeleteMission(selectedMission.id)} className="flex justify-center items-center gap-2 py-2 bg-background hover:bg-red-900/30 border border-border hover:border-red-500/50 text-muted-foreground hover:text-red-400 rounded text-xs uppercase tracking-widest transition-colors">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>

            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm font-mono tracking-widest uppercase opacity-50">
              Select a mission
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <CreateMissionModal 
          onClose={() => setShowModal(false)}
          onSave={handleSaveMission}
          availableTeams={teams}
          existingMission={missionToEdit || undefined}
        />
      )}
    </div>
  );
}
