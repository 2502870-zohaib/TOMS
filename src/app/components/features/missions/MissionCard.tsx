import { TacticalMission } from "../../../types/mission";
import { Crosshair, Shield, Map, AlertTriangle, ChevronRight } from "lucide-react";

interface MissionCardProps {
  mission: TacticalMission;
  isSelected: boolean;
  onClick: () => void;
  unitNames: string[];
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "Active": return "text-green-500 bg-green-500/10 border-green-500/30";
    case "Pending": return "text-yellow-500 bg-yellow-500/10 border-yellow-500/30";
    case "Failed": return "text-red-500 bg-red-500/10 border-red-500/30";
    case "Completed": return "text-blue-500 bg-blue-500/10 border-blue-500/30";
    default: return "text-gray-500 bg-gray-500/10 border-gray-500/30";
  }
};

const getThreatIcon = (level: string) => {
  switch (level) {
    case "Low": return <Shield className="w-4 h-4 text-green-500" />;
    case "Medium": return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    case "High": return <AlertTriangle className="w-4 h-4 text-orange-500" />;
    case "Critical": return <Crosshair className="w-4 h-4 text-red-500" />;
    default: return <Shield className="w-4 h-4 text-gray-500" />;
  }
};

export function MissionCard({ mission, isSelected, onClick, unitNames }: MissionCardProps) {
  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded-lg border transition-all cursor-pointer backdrop-blur-sm group relative overflow-hidden
        ${isSelected 
          ? 'bg-primary/10 border-primary/50 shadow-[0_0_15px_rgba(var(--primary),0.1)]' 
          : 'bg-card/80 border-border hover:border-primary/30 hover:bg-card'
        }`}
    >
      {/* Decorative side accent */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 transition-colors ${isSelected ? 'bg-primary' : 'bg-transparent group-hover:bg-primary/30'}`} />

      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-muted-foreground">{mission.id}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(mission.status)}`}>
              {mission.status}
            </span>
          </div>
          <h3 className="font-semibold text-foreground text-lg tracking-wide">{mission.name}</h3>
        </div>
        <div className="flex items-center gap-1 bg-background/50 px-2 py-1 rounded border border-border/50">
          {getThreatIcon(mission.threatLevel)}
          <span className="text-xs font-medium uppercase">{mission.threatLevel}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-2 gap-x-4 mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <TargetIcon className="w-4 h-4" />
          <span>{mission.type}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Map className="w-4 h-4" />
          <span className="truncate">{mission.area}</span>
        </div>
      </div>

      <div className="space-y-1.5 mb-4">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-muted-foreground uppercase tracking-wider">Operation Progress</span>
          <span className="font-mono text-primary">{mission.progress}%</span>
        </div>
        <div className="h-1.5 w-full bg-background rounded-full overflow-hidden border border-border/50">
          <div 
            className="h-full bg-primary relative" 
            style={{ width: `${mission.progress}%` }}
          >
            <div className="absolute inset-0 bg-white/20 animate-pulse" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {unitNames.slice(0, 3).map((name, i) => (
              <div key={i} className="w-6 h-6 rounded-full bg-sidebar border border-border flex items-center justify-center text-[10px] font-bold" title={name}>
                {name.substring(0, 1)}
              </div>
            ))}
            {unitNames.length > 3 && (
              <div className="w-6 h-6 rounded-full bg-sidebar border border-border flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                +{unitNames.length - 3}
              </div>
            )}
          </div>
          <span className="text-xs text-muted-foreground">
            {unitNames.length} Unit{unitNames.length !== 1 ? 's' : ''} Assigned
          </span>
        </div>
        
        <button className="text-primary hover:text-primary/80 transition-colors">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"/>
      <circle cx="12" cy="12" r="6"/>
      <circle cx="12" cy="12" r="2"/>
    </svg>
  );
}
