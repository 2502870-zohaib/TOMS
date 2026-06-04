import { ShieldAlert, AlertTriangle, Info, Clock, AlertCircle } from "lucide-react";
import { TacticalIncident } from "../../../types/incident";

interface IncidentCardProps {
  incident: TacticalIncident;
  missionName: string;
  isSelected: boolean;
  onClick: () => void;
}

export function IncidentCard({ incident, missionName, isSelected, onClick }: IncidentCardProps) {
  
  const getSeverityColor = (severity: string) => {
    switch(severity) {
      case "Critical": return "text-red-500 border-red-500/50 bg-red-500/10";
      case "High": return "text-orange-500 border-orange-500/50 bg-orange-500/10";
      case "Medium": return "text-yellow-500 border-yellow-500/50 bg-yellow-500/10";
      case "Low": return "text-blue-500 border-blue-500/50 bg-blue-500/10";
      default: return "text-muted-foreground border-border bg-background/50";
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case "Reported": return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case "Investigating": return <Info className="w-4 h-4 text-blue-500" />;
      case "Resolved": return <ShieldAlert className="w-4 h-4 text-green-500" />;
      default: return null;
    }
  };

  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded border transition-all cursor-pointer group flex flex-col gap-3
        ${isSelected 
          ? "bg-accent/10 border-accent shadow-[0_0_15px_rgba(var(--accent),0.1)]" 
          : "bg-card/50 border-border hover:border-accent/50 hover:bg-card"
        }
      `}
    >
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">{incident.id}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider font-bold ${getSeverityColor(incident.severity)}`}>
              {incident.severity}
            </span>
          </div>
          <h3 className="font-bold text-sm tracking-wide text-foreground group-hover:text-accent transition-colors">{incident.title}</h3>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground bg-background/50 p-2 rounded">
        <div className="flex items-center gap-1.5" title="Status">
          {getStatusIcon(incident.status)}
          <span className="uppercase tracking-wider">{incident.status}</span>
        </div>
        <div className="flex items-center gap-1.5" title="Timestamp">
          <Clock className="w-3.5 h-3.5" />
          <span className="font-mono">{new Date(incident.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>
      </div>

      {missionName !== "Unassigned" && (
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 text-primary" />
          Linked OP: <span className="text-foreground">{missionName}</span>
        </div>
      )}
    </div>
  );
}
