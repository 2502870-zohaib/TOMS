import { useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import { TacticalIncident, IncidentSeverity } from "../../../types/incident";
import { TacticalMission } from "../../../types/mission";

interface ReportIncidentModalProps {
  onClose: () => void;
  onSave: (incident: TacticalIncident) => void;
  availableMissions: TacticalMission[];
}

export function ReportIncidentModal({ onClose, onSave, availableMissions }: ReportIncidentModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<IncidentSeverity>("Medium");
  const [location, setLocation] = useState("");
  const [assignedMissionId, setAssignedMissionId] = useState<string>("none");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    const newIncident: TacticalIncident = {
      id: `INC-${Math.floor(Math.random() * 900) + 100}`,
      title,
      description,
      severity,
      status: "Reported",
      location: location || "Unknown",
      reportedBy: "Commander", // Mocked current user role
      timestamp: new Date().toISOString(),
      assignedMissionId: assignedMissionId === "none" ? null : assignedMissionId,
    };

    onSave(newIncident);
  };

  return (
    <div className="fixed inset-0 bg-background/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#0A120D] border border-red-900/50 rounded-sm shadow-[0_0_40px_rgba(139,58,58,0.2)] max-w-xl w-full flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-red-900/30 flex justify-between items-center bg-red-950/20">
          <h2 className="text-xl font-mono font-bold tracking-widest text-red-500 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            REPORT TACTICAL INCIDENT
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSave} className="p-6 space-y-5">
          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Incident Title</label>
              <input 
                type="text" 
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-input-background border border-border p-2.5 rounded text-sm text-foreground focus:outline-none focus:border-red-500/50 transition-colors"
                placeholder="e.g. Enemy Movement Detected"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Severity</label>
                <select 
                  value={severity}
                  onChange={e => setSeverity(e.target.value as IncidentSeverity)}
                  className="w-full bg-input-background border border-border p-2.5 rounded text-sm text-foreground focus:outline-none focus:border-red-500/50 appearance-none"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Grid Location</label>
                <input 
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full bg-input-background border border-border p-2.5 rounded text-sm text-foreground focus:outline-none focus:border-red-500/50"
                  placeholder="e.g. Sector 4G"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Link to Mission (Optional)</label>
              <select 
                value={assignedMissionId}
                onChange={e => setAssignedMissionId(e.target.value)}
                className="w-full bg-input-background border border-border p-2.5 rounded text-sm text-foreground focus:outline-none focus:border-red-500/50 appearance-none"
              >
                <option value="none">-- Unassigned --</option>
                {availableMissions.map(m => (
                  <option key={m.id} value={m.id}>[{m.id}] {m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Description / Intel</label>
              <textarea 
                required
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={4}
                className="w-full bg-input-background border border-border p-2.5 rounded text-sm text-foreground focus:outline-none focus:border-red-500/50 transition-colors resize-none"
                placeholder="Provide detailed intelligence report..."
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 text-sm uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-6 py-2 bg-red-900/50 hover:bg-red-900/80 border border-red-500/30 text-red-100 rounded text-sm uppercase tracking-widest font-bold transition-all shadow-[0_0_15px_rgba(139,58,58,0.2)]"
            >
              Submit Report
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
