import { Map, MapPin, ShieldAlert, Target, Activity, Lock } from "lucide-react";
import { OperationalArea } from "../../../types/area";

interface AreaCardProps {
  area: OperationalArea;
  isSelected: boolean;
  onClick: () => void;
}

export function AreaCard({ area, isSelected, onClick }: AreaCardProps) {
  
  const getStatusColor = (status: string) => {
    switch(status) {
      case "Active": return "text-green-500 border-green-500/50 bg-green-500/10";
      case "Inactive": return "text-blue-500 border-blue-500/50 bg-blue-500/10";
      case "Compromised": return "text-red-500 border-red-500/50 bg-red-500/10";
      default: return "text-muted-foreground border-border bg-background/50";
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case "Active": return <Activity className="w-4 h-4 text-green-500" />;
      case "Inactive": return <Lock className="w-4 h-4 text-blue-500" />;
      case "Compromised": return <ShieldAlert className="w-4 h-4 text-red-500" />;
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
            <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">{area.id}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider font-bold ${getStatusColor(area.status)}`}>
              {area.status}
            </span>
          </div>
          <h3 className="font-bold text-sm tracking-wide text-foreground group-hover:text-accent transition-colors">{area.name}</h3>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground bg-background/50 p-2 rounded">
        <div className="flex items-center gap-1.5" title="Grid Boundaries">
          <MapPin className="w-3.5 h-3.5" />
          <span className="font-mono truncate max-w-[150px]">{area.boundaries}</span>
        </div>
        <div className="flex items-center gap-1.5 ml-auto" title="Linked Missions">
          <Target className="w-3.5 h-3.5" />
          <span className="font-mono">{area.linkedMissionIds.length} Ops</span>
        </div>
      </div>
    </div>
  );
}
