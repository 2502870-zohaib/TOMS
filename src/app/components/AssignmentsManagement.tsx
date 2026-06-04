import { useState } from "react";
import { Team } from "../types/core";
import { TacticalMission } from "../types/mission";
import { TacticalAssignment } from "../types/assignment";
import { AssignmentCard } from "./features/assignments/AssignmentCard";
import { CreateAssignmentModal } from "./features/assignments/CreateAssignmentModal";
import { Plus, Filter, Shield, Activity, Target, Battery, Signal, Zap, AlertTriangle, Crosshair, Edit, Trash2, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface AssignmentsManagementProps {
  teams: Team[];
  missions: TacticalMission[];
  assignments: TacticalAssignment[];
  onUpdateAssignments: (assignments: TacticalAssignment[]) => void;
}

export function AssignmentsManagement({ teams, missions, assignments, onUpdateAssignments }: AssignmentsManagementProps) {
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(assignments.length > 0 ? assignments[0].id : null);
  const [showModal, setShowModal] = useState(false);
  const [assignmentToEdit, setAssignmentToEdit] = useState<TacticalAssignment | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("All Assignments");

  const selectedAssignment = assignments.find(a => a.id === selectedAssignmentId);
  const parentMission = selectedAssignment ? missions.find(m => m.id === selectedAssignment.missionId) : null;
  const assignedTeams = selectedAssignment 
    ? teams.filter(t => selectedAssignment.assignedUnitIds.includes(t.id))
    : [];

  const handleOpenCreate = () => {
    setAssignmentToEdit(null);
    setShowModal(true);
  };

  const handleOpenEdit = () => {
    if (selectedAssignment) {
      setAssignmentToEdit(selectedAssignment);
      setShowModal(true);
    }
  };

  const handleSaveAssignment = (payload: TacticalAssignment) => {
    if (assignmentToEdit) {
      onUpdateAssignments(assignments.map(a => a.id === payload.id ? payload : a));
      toast.success(`Assignment ${payload.id} updated successfully.`);
    } else {
      onUpdateAssignments([payload, ...assignments]);
      toast.success(`Assignment ${payload.id} initialized.`);
    }
    setSelectedAssignmentId(payload.id);
    setShowModal(false);
  };

  const handleDeleteAssignment = (id: string) => {
    if (confirm("Are you sure you want to delete this assignment?")) {
      onUpdateAssignments(assignments.filter(a => a.id !== id));
      if (selectedAssignmentId === id) setSelectedAssignmentId(null);
      toast.error(`Assignment ${id} deleted.`);
    }
  };

  const handleUpdateStatus = (id: string, newStatus: TacticalAssignment["status"]) => {
    onUpdateAssignments(assignments.map(a => a.id === id ? { ...a, status: newStatus } : a));
    toast(`Assignment status updated to ${newStatus}.`);
  };

  const filteredAssignments = assignments.filter(a => {
    if (activeFilter === "Pending") return a.status === "Pending";
    if (activeFilter === "In Progress") return a.status === "In Progress";
    if (activeFilter === "Completed") return a.status === "Completed";
    if (activeFilter === "Critical") return a.status === "Critical" || a.priority === "Critical";
    return true;
  });

  return (
    <div className="flex h-full w-full bg-background overflow-hidden text-foreground">
      
      {/* LEFT PANEL: TASK CONTROL */}
      <div className="w-[280px] bg-sidebar border-r border-sidebar-border flex flex-col z-10 shadow-lg">
        <div className="p-4 border-b border-sidebar-border bg-sidebar-accent/20">
          <h2 className="font-mono text-lg font-bold tracking-widest flex items-center gap-2">
            <Crosshair className="w-5 h-5 text-accent-foreground" />
            TASK CONTROL
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-8">
          <section>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Task Actions</h3>
            <div className="space-y-2">
              <button 
                onClick={handleOpenCreate}
                className="w-full flex items-center justify-between p-3 bg-primary/20 hover:bg-primary/30 text-primary-foreground rounded border border-primary/40 transition-colors shadow-[0_0_10px_rgba(var(--primary),0.2)]"
              >
                <span className="font-medium tracking-wide">Create Assignment</span>
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Task Filters</h3>
            <div className="space-y-1">
              {["All Assignments", "Pending", "In Progress", "Completed", "Critical"].map(f => (
                <button 
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                    activeFilter === f 
                      ? "bg-accent text-accent-foreground font-medium" 
                      : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Assignment Types</h3>
            <div className="flex flex-wrap gap-2">
              {["Attack", "Defense", "Recon", "Patrol", "Support"].map(type => (
                <span key={type} className="px-2 py-1 bg-sidebar-accent/30 border border-sidebar-border rounded text-[10px] uppercase tracking-wider text-muted-foreground">
                  {type}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* CENTER PANEL: ACTIVE ASSIGNMENTS */}
      <div className="flex-1 relative flex flex-col bg-[#0A120D] border-x border-border/10">
        <div className="p-4 border-b border-border/20 bg-background/50 backdrop-blur flex justify-between items-center">
          <h2 className="font-mono font-bold tracking-widest text-lg">ACTIVE ASSIGNMENTS</h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Filter className="w-4 h-4" />
            <span>Showing {filteredAssignments.length} Tasks</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {filteredAssignments.length > 0 ? (
            filteredAssignments.map(assignment => {
              const mission = missions.find(m => m.id === assignment.missionId);
              const units = teams.filter(t => assignment.assignedUnitIds.includes(t.id));
              
              return (
                <AssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  missionName={mission ? mission.name : "Unknown Mission"}
                  unitNames={units.map(t => t.name)}
                  isSelected={selectedAssignmentId === assignment.id}
                  onClick={() => setSelectedAssignmentId(assignment.id)}
                />
              )
            })
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4 opacity-50">
              <Shield className="w-16 h-16" />
              <p className="font-mono tracking-widest uppercase">No assignments found</p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: ASSIGNMENT DETAILS */}
      <div className="w-[420px] bg-sidebar border-l border-sidebar-border flex flex-col z-10 shadow-lg">
        <div className="p-4 border-b border-sidebar-border bg-sidebar-accent/20">
          <h2 className="font-mono text-lg font-bold tracking-widest">ASSIGNMENT DETAILS</h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {selectedAssignment ? (
            <div className="flex flex-col h-full">
              
              {/* Scrollable Content */}
              <div className="flex-1 p-5 space-y-6 overflow-y-auto">
                <section className="space-y-4">
                  <div>
                    <h3 className="text-xl font-bold tracking-wide text-foreground mb-1">{selectedAssignment.name}</h3>
                    <div className="flex flex-col gap-1 font-mono text-xs text-muted-foreground uppercase">
                      <span className="flex items-center gap-2">
                        <span className="text-primary">ID: {selectedAssignment.id}</span>
                        <span>•</span>
                        <span>{selectedAssignment.type}</span>
                        <span>•</span>
                        <span className="text-foreground">{selectedAssignment.status}</span>
                      </span>
                      <span className="flex items-center gap-2 text-blue-400">
                        <Target className="w-3 h-3" /> 
                        OP: {parentMission ? parentMission.name : "Unlinked"}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 bg-background/50 rounded border border-border space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="block text-xs text-muted-foreground uppercase tracking-wider mb-1">Priority</span>
                        <span className={`font-semibold ${selectedAssignment.priority === 'Critical' || selectedAssignment.priority === 'High' ? 'text-red-500' : 'text-foreground'}`}>
                          {selectedAssignment.priority}
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs text-muted-foreground uppercase tracking-wider mb-1">Threat Level</span>
                        <span className={`font-semibold ${selectedAssignment.threatLevel === 'High' || selectedAssignment.threatLevel === 'Critical' ? 'text-orange-500' : 'text-foreground'}`}>
                          {selectedAssignment.threatLevel}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs text-muted-foreground uppercase tracking-wider mb-1">Task Objective</span>
                      <p className="text-sm text-foreground/90 leading-relaxed bg-sidebar-accent/20 p-2 rounded">
                        {selectedAssignment.objective}
                      </p>
                    </div>
                  </div>
                </section>

                {/* Status Metrics */}
                <section className="space-y-3">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest border-b border-border/50 pb-2">Task Status</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground flex items-center gap-2"><Activity className="w-3 h-3"/> Operational Progress</span>
                        <span className="font-mono">{selectedAssignment.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-background rounded-full overflow-hidden border border-border/50">
                        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${selectedAssignment.progress}%` }} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded border border-border/50 bg-background/30 flex items-center gap-3">
                        <Battery className="w-5 h-5 text-green-500" />
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Unit Readiness</div>
                          <div className="text-sm font-mono">{selectedAssignment.unitReadiness || 100}%</div>
                        </div>
                      </div>
                      <div className="p-3 rounded border border-border/50 bg-background/30 flex items-center gap-3">
                        <Signal className="w-5 h-5 text-blue-500" />
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Comms</div>
                          <div className="text-sm font-semibold">{selectedAssignment.communicationStatus || "Optimal"}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Assigned Forces */}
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
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 bg-background/50 p-1.5 rounded">
                          <Shield className="w-3 h-3 text-primary" />
                          <span>Cmdr: <span className="font-mono text-foreground">{team.leader || "Unassigned"}</span></span>
                        </div>
                      </div>
                    )) : (
                      <div className="p-4 rounded border border-dashed border-border/50 text-center text-sm text-muted-foreground bg-background/30 flex flex-col items-center gap-2">
                        <AlertTriangle className="w-5 h-5 opacity-50" />
                        No units assigned to this task.
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* ACTION FOOTER */}
              <div className="p-4 border-t border-border bg-background/50 grid grid-cols-2 gap-2 mt-auto">
                {selectedAssignment.status === "Pending" && (
                  <button onClick={() => handleUpdateStatus(selectedAssignment.id, "In Progress")} className="col-span-2 flex justify-center items-center gap-2 py-2 bg-blue-900/30 hover:bg-blue-900/50 border border-blue-500/50 text-blue-400 rounded text-xs uppercase tracking-widest font-bold transition-colors">
                    <Activity className="w-4 h-4" /> Initiate Task
                  </button>
                )}
                {selectedAssignment.status === "In Progress" && (
                  <button onClick={() => handleUpdateStatus(selectedAssignment.id, "Completed")} className="col-span-2 flex justify-center items-center gap-2 py-2 bg-green-900/30 hover:bg-green-900/50 border border-green-500/50 text-green-400 rounded text-xs uppercase tracking-widest font-bold transition-colors">
                    <CheckCircle className="w-4 h-4" /> Mark Completed
                  </button>
                )}

                <button onClick={handleOpenEdit} className="flex justify-center items-center gap-2 py-2 bg-background hover:bg-accent/20 border border-border hover:border-accent/50 rounded text-xs uppercase tracking-widest transition-colors">
                  <Edit className="w-4 h-4" /> Edit
                </button>
                <button onClick={() => handleDeleteAssignment(selectedAssignment.id)} className="flex justify-center items-center gap-2 py-2 bg-background hover:bg-red-900/30 border border-border hover:border-red-500/50 text-muted-foreground hover:text-red-400 rounded text-xs uppercase tracking-widest transition-colors">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>

            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm font-mono tracking-widest uppercase opacity-50">
              Select an assignment
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <CreateAssignmentModal 
          onClose={() => setShowModal(false)}
          onSave={handleSaveAssignment}
          availableMissions={missions}
          availableTeams={teams}
          existingAssignment={assignmentToEdit || undefined}
          allAssignments={assignments}
        />
      )}
    </div>
  );
}
