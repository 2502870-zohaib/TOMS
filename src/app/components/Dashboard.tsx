import { MapPin, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

interface DashboardProps {
  operationName: string;
  teams: Team[];
}

interface Mission {
  id: string;
  name: string;
  priority: 'High' | 'Medium' | 'Low';
  status: string;
}

interface Team {
  id: string;
  name: string;
  leader: string;
  rank: string;
  status: 'Active' | 'Standby' | 'Deployed' | 'Compromised';
  vehicle: string;
  assignedMission: string;
}

const missions: Mission[] = [
  { id: 'M-001', name: 'Secure Northern Perimeter', priority: 'High', status: 'In Progress' },
  { id: 'M-002', name: 'Reconnaissance - East Sector', priority: 'Medium', status: 'Scheduled' },
  { id: 'M-003', name: 'Supply Route Security', priority: 'High', status: 'In Progress' },
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'High': return 'bg-destructive text-destructive-foreground';
    case 'Medium': return 'bg-[#8B7355] text-foreground';
    case 'Low': return 'bg-primary/50 text-primary-foreground';
    default: return 'bg-muted text-muted-foreground';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Active': return 'text-[#6B8E23]';
    case 'Deployed': return 'text-[#4682B4]';
    case 'Standby': return 'text-[#B8860B]';
    case 'Compromised': return 'text-destructive';
    default: return 'text-foreground';
  }
};

export function Dashboard({ operationName, teams }: DashboardProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-8 max-w-7xl">
        {/* Operation Header */}
        <div className="mb-8">
          <h1 className="text-3xl tracking-wide uppercase mb-2">{operationName}</h1>
          <p className="text-sm text-muted-foreground uppercase tracking-wide">
            Operation Status: <span className="text-[#6B8E23]">Active</span>
          </p>
        </div>

        {/* Map Preview Section */}
        <div 
          className="mb-8 bg-card border-2 border-border rounded overflow-hidden cursor-pointer hover:border-accent transition-colors group"
          onClick={() => alert('Opening Map & Planning...')}
        >
          <div className="h-64 bg-muted/30 flex items-center justify-center relative">
            <div className="absolute inset-0 opacity-10" 
              style={{
                backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 35px, #4A5D3F 35px, #4A5D3F 36px),
                                  repeating-linear-gradient(90deg, transparent, transparent 35px, #4A5D3F 35px, #4A5D3F 36px)`
              }}
            ></div>
            <div className="text-center z-10">
              <MapPin className="w-12 h-12 text-accent mx-auto mb-3 group-hover:scale-110 transition-transform" />
              <p className="text-lg uppercase tracking-wide">Click to Open Map & Planning</p>
            </div>
          </div>
        </div>

        {/* Operation Objectives */}
        <div className="mb-8">
          <h2 className="text-xl uppercase tracking-wide mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Operation Objectives
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {missions.map((mission) => (
              <div 
                key={mission.id}
                className="bg-card border border-border rounded p-4 hover:border-accent transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{mission.id}</p>
                    <h3 className="text-sm">{mission.name}</h3>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${getPriorityColor(mission.priority)}`}>
                    {mission.priority}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {mission.status === 'In Progress' ? (
                    <Clock className="w-4 h-4 text-[#6B8E23]" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                  )}
                  <span className="text-xs text-muted-foreground">{mission.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Teams */}
        <div>
          <h2 className="text-xl uppercase tracking-wide mb-4">Active Teams</h2>
          <div className="bg-card border border-border rounded overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border">
                <tr>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Team ID</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Team Name</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Leader Name</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Vehicle</th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-wide">Assigned Mission</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr 
                    key={team.id}
                    className="border-b border-border last:border-0 hover:bg-muted/20 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 text-sm font-mono">{team.id}</td>
                    <td className="px-4 py-3 text-sm">{team.name}</td>
                    <td className="px-4 py-3 text-sm">{team.leader}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={getStatusColor(team.status)}>
                        {team.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{team.vehicle}</td>
                    <td className="px-4 py-3 text-sm font-mono">{team.assignedMission}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}