import { useState } from "react";
import { Search, Filter, Plus, ShieldAlert, AlertTriangle, AlertCircle, MapPin, Trash2, BellRing, Activity, Radio } from "lucide-react";
import { TacticalIncident, IncidentSeverity, IncidentStatus } from "../types/incident";
import { TacticalMission } from "../types/mission";
import { IncidentCard } from "./features/incidents/IncidentCard";
import { ReportIncidentModal } from "./features/incidents/ReportIncidentModal";
import { toast } from "sonner";

interface IncidentManagementProps {
  incidents: TacticalIncident[];
  missions: TacticalMission[];
  onUpdateIncidents: (incidents: TacticalIncident[]) => void;
}

export function IncidentManagement({ incidents, missions, onUpdateIncidents }: IncidentManagementProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | "All">("All");
  const [severityFilter, setSeverityFilter] = useState<IncidentSeverity | "All">("All");
  
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // M7-UC9: Filter, M7-UC10: Search
  const filteredIncidents = incidents.filter(inc => {
    const matchesSearch = inc.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          inc.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || inc.status === statusFilter;
    const matchesSeverity = severityFilter === "All" || inc.severity === severityFilter;
    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const selectedIncident = incidents.find(i => i.id === selectedIncidentId);

  // Actions
  const handleSaveIncident = (newIncident: TacticalIncident) => {
    onUpdateIncidents([newIncident, ...incidents]);
    setShowReportModal(false);
    setSelectedIncidentId(newIncident.id);
    toast.success(`Incident ${newIncident.id} reported successfully.`);
  };

  const handleUpdateStatus = (incidentId: string, newStatus: IncidentStatus) => {
    onUpdateIncidents(incidents.map(inc => inc.id === incidentId ? { ...inc, status: newStatus } : inc));
    toast(`Incident ${incidentId} status updated to ${newStatus}.`);
  };

  const handleAssignMission = (incidentId: string, missionId: string | null) => {
    onUpdateIncidents(incidents.map(inc => inc.id === incidentId ? { ...inc, assignedMissionId: missionId } : inc));
    toast(`Mission assignment updated for ${incidentId}.`);
  };

  const handleDeleteIncident = (incidentId: string) => {
    if (confirm(`Are you sure you want to delete incident ${incidentId}? This action cannot be undone.`)) {
      onUpdateIncidents(incidents.filter(inc => inc.id !== incidentId));
      if (selectedIncidentId === incidentId) setSelectedIncidentId(null);
      toast.error(`Incident ${incidentId} deleted.`);
    }
  };

  const handleGenerateAlert = () => {
    toast.error("TACTICAL ALERT GENERATED: All units have been notified of this threat.", {
      icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
      style: { backgroundColor: '#3f0000', color: 'white', borderColor: '#ff0000' }
    });
  };

  return (
    <div className="flex-1 p-6 flex gap-6 h-[calc(100vh-64px)] overflow-hidden">
      
      {/* LEFT PANEL: Filters & Controls */}
      <div className="w-64 flex flex-col gap-4">
        <button 
          onClick={() => setShowReportModal(true)}
          className="w-full flex items-center justify-center gap-2 bg-red-900/50 hover:bg-red-900/80 border border-red-500/50 text-red-100 p-3 rounded font-mono font-bold tracking-widest transition-all shadow-[0_0_15px_rgba(139,58,58,0.2)]"
        >
          <Plus className="w-4 h-4" /> REPORT INCIDENT
        </button>

        <div className="bg-card border border-border rounded p-4 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-sm font-mono text-muted-foreground uppercase mb-2">
            <Filter className="w-4 h-4" /> Filter Parameters
          </div>

          <div className="space-y-1">
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Search</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-muted-foreground" />
              <input 
                type="text"
                placeholder="ID or Title..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-input-background border border-border pl-9 pr-3 py-2 rounded text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Severity</label>
            <select 
              value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value as any)}
              className="w-full bg-input-background border border-border p-2 rounded text-sm focus:outline-none focus:border-accent appearance-none"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs uppercase tracking-wider text-muted-foreground">Status</label>
            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              className="w-full bg-input-background border border-border p-2 rounded text-sm focus:outline-none focus:border-accent appearance-none"
            >
              <option value="All">All Statuses</option>
              <option value="Reported">Reported</option>
              <option value="Investigating">Investigating</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* CENTER PANEL: List */}
      <div className="flex-1 flex flex-col min-w-0 bg-card border border-border rounded overflow-hidden">
        <div className="p-4 border-b border-border bg-background/50 flex justify-between items-center">
          <h2 className="font-mono text-sm tracking-widest text-muted-foreground uppercase flex items-center gap-2">
            <Activity className="w-4 h-4" /> ACTIVE THREAT LOG
          </h2>
          <span className="text-xs font-mono bg-accent/20 text-accent px-2 py-0.5 rounded border border-accent/30">
            {filteredIncidents.length} Records
          </span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredIncidents.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
              <ShieldAlert className="w-12 h-12 mb-3" />
              <p className="font-mono tracking-widest uppercase text-sm">No incidents found</p>
            </div>
          ) : (
            filteredIncidents.map(inc => (
              <IncidentCard 
                key={inc.id}
                incident={inc}
                missionName={missions.find(m => m.id === inc.assignedMissionId)?.name || "Unassigned"}
                isSelected={selectedIncidentId === inc.id}
                onClick={() => setSelectedIncidentId(inc.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Details */}
      <div className="w-[400px] flex flex-col bg-card border border-border rounded overflow-hidden">
        {!selectedIncident ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground opacity-50 p-6 text-center">
            <Radio className="w-12 h-12 mb-4" />
            <p className="font-mono tracking-widest uppercase text-sm">Select an incident to view intelligence details.</p>
          </div>
        ) : (
          <>
            <div className={`p-5 border-b border-border ${selectedIncident.severity === 'Critical' ? 'bg-red-950/20 border-red-900/50' : 'bg-background/50'}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="font-mono text-xs text-muted-foreground tracking-widest uppercase block mb-1">{selectedIncident.id}</span>
                  <h2 className="text-xl font-bold tracking-wide">{selectedIncident.title}</h2>
                </div>
              </div>
              
              <div className="flex gap-2">
                <span className="text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider font-bold bg-background/50">
                  {selectedIncident.status}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider font-bold bg-background/50">
                  {selectedIncident.severity} THREAT
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              
              {/* Context */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">Location</p>
                    <p className="text-sm">{selectedIncident.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">Reported By</p>
                    <p className="text-sm font-mono">{selectedIncident.reportedBy}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2 border-b border-border pb-1">Intelligence Report</p>
                <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap bg-background/30 p-3 rounded border border-border/50">
                  {selectedIncident.description}
                </p>
              </div>

              {/* Assignments */}
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2 border-b border-border pb-1">Mission Assignment</p>
                <select 
                  value={selectedIncident.assignedMissionId || "none"}
                  onChange={e => handleAssignMission(selectedIncident.id, e.target.value === "none" ? null : e.target.value)}
                  className="w-full bg-input-background border border-border p-2.5 rounded text-sm focus:outline-none focus:border-accent appearance-none"
                >
                  <option value="none">-- Not Linked to Mission --</option>
                  {missions.map(m => (
                    <option key={m.id} value={m.id}>[{m.id}] {m.name}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Actions Footer */}
            <div className="p-4 border-t border-border bg-background/50 grid grid-cols-2 gap-3">
              <button 
                onClick={handleGenerateAlert}
                className="col-span-2 flex items-center justify-center gap-2 bg-orange-900/40 hover:bg-orange-900/60 border border-orange-500/30 text-orange-200 py-2 rounded text-xs uppercase tracking-widest font-bold transition-colors"
              >
                <BellRing className="w-4 h-4" /> Broadcast Alert
              </button>
              
              {selectedIncident.status !== "Resolved" ? (
                <button 
                  onClick={() => handleUpdateStatus(selectedIncident.id, "Resolved")}
                  className="flex items-center justify-center gap-2 bg-green-900/20 hover:bg-green-900/40 border border-green-500/30 text-green-400 py-2 rounded text-xs uppercase tracking-widest transition-colors"
                >
                  <ShieldAlert className="w-4 h-4" /> Resolve
                </button>
              ) : (
                <button 
                  onClick={() => handleUpdateStatus(selectedIncident.id, "Investigating")}
                  className="flex items-center justify-center gap-2 bg-blue-900/20 hover:bg-blue-900/40 border border-blue-500/30 text-blue-400 py-2 rounded text-xs uppercase tracking-widest transition-colors"
                >
                   Re-open
                </button>
              )}

              <button 
                onClick={() => handleDeleteIncident(selectedIncident.id)}
                className="flex items-center justify-center gap-2 bg-transparent hover:bg-red-900/20 border border-border hover:border-red-500/30 text-muted-foreground hover:text-red-400 py-2 rounded text-xs uppercase tracking-widest transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </>
        )}
      </div>

      {showReportModal && (
        <ReportIncidentModal 
          availableMissions={missions}
          onClose={() => setShowReportModal(false)}
          onSave={handleSaveIncident}
        />
      )}
    </div>
  );
}
