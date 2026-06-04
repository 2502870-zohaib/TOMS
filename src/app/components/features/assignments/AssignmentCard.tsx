import { TacticalAssignment } from "../../../types/assignment";
import { AlertTriangle, Clock, Map, Activity, ChevronRight, Zap } from "lucide-react";

interface AssignmentCardProps {
  assignment: TacticalAssignment;
  missionName: string;
  unitNames: string[];
  isSelected: boolean;
  onClick: () => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "In Progress": return "text-green-500 bg-green-500/10 border-green-500/30";
    case "Pending": return "text-yellow-500 bg-yellow-500/10 border-yellow-500/30";
    case "Completed": return "text-blue-500 bg-blue-500/10 border-blue-500/30";
    case "Failed": return "text-red-500 bg-red-500/10 border-red-500/30";
    case "Critical": return "text-orange-500 bg-orange-500/10 border-orange-500/50 shadow-[0_0_10px_rgba(249,115,22,0.2)]";
    default: return "text-gray-500 bg-gray-500/10 border-gray-500/30";
  }
};

const getPriorityIcon = (priority: string) => {
  switch (priority) {
    case "Critical": return <Zap className="w-4 h-4 text-orange-500" />;
    case "High": return <AlertTriangle className="w-4 h-4 text-red-500" />;
    default: return null;
  }
};

export function AssignmentCard({ assignment, missionName, unitNames, isSelected, onClick }: AssignmentCardProps) {
  return (
    <div 
      onClick={onClick}
      className={`p-4 rounded-lg border transition-all cursor-pointer backdrop-blur-sm group relative overflow-hidden
        ${isSelected 
          ? 'bg-primary/10 border-primary/50 shadow-[0_0_15px_rgba(var(--primary),0.1)]' 
          : 'bg-card/80 border-border hover:border-primary/30 hover:bg-card'
        }`}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1 transition-colors ${isSelected ? 'bg-primary' : 'bg-transparent group-hover:bg-primary/30'}`} />

      <div className="flex justify-between items-start mb-3">
        <div className="max-w-[70%]">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-muted-foreground">{assignment.id}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1 ${getStatusColor(assignment.status)}`}>
              {assignment.status === "Critical" && <Zap className="w-3 h-3" />}
              {assignment.status}
            </span>
          </div>
          <h3 className="font-semibold text-foreground text-lg tracking-wide truncate" title={assignment.name}>{assignment.name}</h3>
        </div>
        <div className="flex items-center gap-1 bg-background/50 px-2 py-1 rounded border border-border/50">
          {getPriorityIcon(assignment.priority)}
          <span className="text-xs font-medium uppercase">{assignment.priority}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-2 gap-x-4 mb-4 bg-black/20 p-2 rounded border border-border/30">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Activity className="w-3.5 h-3.5" />
          <span className="truncate" title={missionName}>OP: {missionName}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Map className="w-3.5 h-3.5" />
          <span className="truncate" title={assignment.area}>{assignment.area}</span>
        </div>
      </div>

      <div className="space-y-1.5 mb-4">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-muted-foreground uppercase tracking-wider">Task Progress</span>
          <span className="font-mono text-primary">{assignment.progress}%</span>
        </div>
        <div className="h-1.5 w-full bg-background rounded-full overflow-hidden border border-border/50">
          <div 
            className="h-full bg-primary relative transition-all duration-500" 
            style={{ width: `${assignment.progress}%` }}
          >
            {assignment.status === "In Progress" && <div className="absolute inset-0 bg-white/20 animate-pulse" />}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Assigned Units</span>
          <div className="text-xs font-medium text-foreground max-w-[200px] truncate">
            {unitNames.length > 0 ? unitNames.join(", ") : "None assigned"}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {assignment.deadline && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-background/50 px-2 py-1 rounded border border-border/50">
              <Clock className="w-3 h-3" />
              <span>{assignment.deadline}</span>
            </div>
          )}
          <button className="text-primary hover:text-primary/80 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
