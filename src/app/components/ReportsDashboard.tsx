import { useState, useMemo } from "react";
import { FileText, Download, Filter, Search, BarChart3, PieChart as PieChartIcon, CheckCircle2, AlertTriangle, Users, TrendingUp } from "lucide-react";
import { Team } from "../types/core";
import { TacticalMission } from "../types/mission";
import { TacticalIncident } from "../types/incident";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface ReportsDashboardProps {
  teams: Team[];
  missions: TacticalMission[];
  incidents: TacticalIncident[];
}

export function ReportsDashboard({ teams, missions, incidents }: ReportsDashboardProps) {
  const [reportType, setReportType] = useState<"mission" | "incident" | "team">("mission");
  const [searchQuery, setSearchQuery] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  // M9-UC9, M9-UC10: Data Processing for Charts
  const missionTypeData = useMemo(() => {
    const counts = missions.reduce((acc, mission) => {
      acc[mission.type] = (acc[mission.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [missions]);

  const incidentSeverityData = useMemo(() => {
    const counts = incidents.reduce((acc, inc) => {
      acc[inc.severity] = (acc[inc.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [incidents]);

  const incidentColors: Record<string, string> = {
    'Critical': '#ef4444', // red-500
    'High': '#f97316',     // orange-500
    'Medium': '#eab308',   // yellow-500
    'Low': '#3b82f6'       // blue-500
  };

  // M9-UC6, M9-UC12: Simulate Export
  const handleExport = (format: 'PDF' | 'CSV') => {
    setIsExporting(true);
    toast.info(`Compiling ${reportType.toUpperCase()} report...`);
    setTimeout(() => {
      setIsExporting(false);
      toast.success(`${format} Export Complete: ${reportType}_report_${Date.now()}.${format.toLowerCase()}`);
    }, 2000);
  };

  // M9-UC7, M9-UC8: Filter historical records
  const historicalRecords = useMemo(() => {
    if (reportType === "mission") {
      return missions.filter(m => m.status === "Completed" && (m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.id.toLowerCase().includes(searchQuery.toLowerCase())));
    } else if (reportType === "incident") {
      return incidents.filter(i => i.status === "Resolved" && (i.type.toLowerCase().includes(searchQuery.toLowerCase()) || i.id.toLowerCase().includes(searchQuery.toLowerCase())));
    } else {
      return teams.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.id.toLowerCase().includes(searchQuery.toLowerCase()));
    }
  }, [reportType, searchQuery, missions, incidents, teams]);

  return (
    <div className="flex h-[calc(100vh-64px)] w-full bg-background overflow-hidden text-foreground flex-col">
      
      {/* HEADER KPI RIBBON (M9-UC5) */}
      <div className="h-24 bg-sidebar border-b border-border flex items-center px-6 gap-6 shadow-md z-10 shrink-0">
        <div className="flex items-center gap-4 bg-card border border-border p-3 rounded flex-1">
          <div className="p-2 bg-primary/20 rounded text-primary">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono">{missions.filter(m => m.status === 'Completed').length}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Completed Missions</div>
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-card border border-border p-3 rounded flex-1">
          <div className="p-2 bg-orange-900/20 rounded text-orange-500">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-orange-500">{incidents.filter(i => i.status === 'Resolved').length}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Resolved Incidents</div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-card border border-border p-3 rounded flex-1">
          <div className="p-2 bg-blue-900/20 rounded text-blue-500">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-blue-500">
              {teams.length > 0 ? Math.round((teams.filter(t => t.status === 'Active').length / teams.length) * 100) : 0}%
            </div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Fleet Readiness</div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        
        {/* LEFT PANEL: DATA VISUALIZATION */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          <h2 className="font-mono text-lg font-bold tracking-widest flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-primary" />
            ANALYTICS & TRENDS
          </h2>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            
            {/* Chart 1: Mission Distribution */}
            <div className="bg-card border border-border rounded p-4 shadow-lg flex flex-col h-[350px]">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> Operations by Type
              </h3>
              <div className="flex-1 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={missionTypeData}>
                    <XAxis dataKey="name" stroke="#525252" fontSize={10} tickLine={false} />
                    <YAxis stroke="#525252" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1B2B1B', border: '1px solid #2A3A2A' }}
                      itemStyle={{ color: '#E8EBE3' }}
                    />
                    <Bar dataKey="value" fill="#6B8E23" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                {missionTypeData.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm uppercase tracking-widest bg-background/50 backdrop-blur-sm">
                    No Mission Data
                  </div>
                )}
              </div>
            </div>

            {/* Chart 2: Incident Severity */}
            <div className="bg-card border border-border rounded p-4 shadow-lg flex flex-col h-[350px]">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                <PieChartIcon className="w-4 h-4" /> Incident Severities
              </h3>
              <div className="flex-1 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incidentSeverityData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {incidentSeverityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={incidentColors[entry.name] || '#6B8E23'} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1B2B1B', border: '1px solid #2A3A2A' }}
                      itemStyle={{ color: '#E8EBE3' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {incidentSeverityData.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm uppercase tracking-widest bg-background/50 backdrop-blur-sm">
                    No Incident Data
                  </div>
                )}
                {/* Custom Legend */}
                <div className="absolute bottom-0 w-full flex justify-center gap-4">
                  {Object.keys(incidentColors).map(key => (
                    <div key={key} className="flex items-center gap-1 text-[10px] uppercase text-muted-foreground tracking-widest">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: incidentColors[key] }}></span>
                      {key}
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT PANEL: REPORT GENERATION & HISTORY */}
        <div className="w-[450px] bg-sidebar border-l border-sidebar-border flex flex-col z-10 shadow-lg">
          
          {/* Export Controls (M9-UC1, M9-UC4, M9-UC6) */}
          <div className="p-6 border-b border-sidebar-border bg-sidebar-accent/20">
            <h2 className="font-mono text-lg font-bold tracking-widest flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-accent-foreground" />
              REPORT GENERATOR
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => setReportType("mission")}
                  className={`p-2 text-[10px] font-bold uppercase tracking-widest rounded border transition-colors ${reportType === "mission" ? 'bg-primary border-primary text-primary-foreground' : 'bg-background border-border hover:border-primary/50 text-muted-foreground'}`}
                >
                  Missions
                </button>
                <button 
                  onClick={() => setReportType("incident")}
                  className={`p-2 text-[10px] font-bold uppercase tracking-widest rounded border transition-colors ${reportType === "incident" ? 'bg-primary border-primary text-primary-foreground' : 'bg-background border-border hover:border-primary/50 text-muted-foreground'}`}
                >
                  Incidents
                </button>
                <button 
                  onClick={() => setReportType("team")}
                  className={`p-2 text-[10px] font-bold uppercase tracking-widest rounded border transition-colors ${reportType === "team" ? 'bg-primary border-primary text-primary-foreground' : 'bg-background border-border hover:border-primary/50 text-muted-foreground'}`}
                >
                  Teams
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => handleExport('PDF')}
                  disabled={isExporting}
                  className="p-3 bg-red-900/20 hover:bg-red-900/40 border border-red-500/30 text-red-400 rounded flex items-center justify-center gap-2 text-xs uppercase tracking-widest font-bold transition-colors"
                >
                  <Download className="w-4 h-4" /> Export PDF
                </button>
                <button 
                  onClick={() => handleExport('CSV')}
                  disabled={isExporting}
                  className="p-3 bg-green-900/20 hover:bg-green-900/40 border border-green-500/30 text-green-400 rounded flex items-center justify-center gap-2 text-xs uppercase tracking-widest font-bold transition-colors"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>
            </div>
          </div>

          {/* Historical Data (M9-UC2, M9-UC3) */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                Historical Database
              </h3>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3 h-3 absolute left-2 top-2 text-muted-foreground" />
                  <input 
                    type="text" 
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-7 pr-2 py-1.5 text-xs bg-background border border-border rounded focus:outline-none focus:border-primary w-[140px]"
                  />
                </div>
                <button className="p-1.5 bg-background border border-border rounded text-muted-foreground hover:text-foreground">
                  <Filter className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto pr-1">
              {historicalRecords.length > 0 ? historicalRecords.map((record: any) => (
                <div key={record.id} className="p-3 bg-card border border-border rounded hover:border-primary/50 transition-colors cursor-pointer group">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest">{record.id}</span>
                    <span className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded border ${
                      record.status === 'Completed' || record.status === 'Resolved' ? 'text-green-500 border-green-500/50 bg-green-500/10' : 'text-blue-500 border-blue-500/50 bg-blue-500/10'
                    }`}>
                      {record.status}
                    </span>
                  </div>
                  <h4 className="text-sm font-medium group-hover:text-primary transition-colors">{record.name || record.type}</h4>
                  {reportType === "mission" && <div className="text-xs text-muted-foreground mt-1">Priority: {record.priorityLevel}</div>}
                  {reportType === "incident" && <div className="text-xs text-muted-foreground mt-1">Severity: {record.severity}</div>}
                  {reportType === "team" && <div className="text-xs text-muted-foreground mt-1">Branch: {record.branch}</div>}
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm uppercase tracking-widest gap-2 opacity-50">
                  <FileText className="w-8 h-8" />
                  No Records Found
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
