import { useState, useEffect } from "react";
import { Brain, Cpu, Zap, Activity, AlertTriangle, ShieldAlert, Target, Shield, Crosshair, RefreshCw, BarChart2, TrendingUp, Route as RouteIcon, Users } from "lucide-react";
import { Team } from "../types/core";
import { TacticalMission } from "../types/mission";
import { TacticalAssignment } from "../types/assignment";
import { TacticalIncident } from "../types/incident";
import { OperationalArea } from "../types/area";
import { toast } from "sonner";

interface SimulationDashboardProps {
  teams: Team[];
  missions: TacticalMission[];
  assignments: TacticalAssignment[];
  incidents: TacticalIncident[];
  areas: OperationalArea[];
}

export function SimulationDashboard({ teams, missions, assignments, incidents, areas }: SimulationDashboardProps) {
  const [isRetraining, setIsRetraining] = useState(false);
  const [telemetry, setTelemetry] = useState<string[]>([
    "INITIALIZING COGNITIVE ENGINE...",
    "LOADING TACTICAL METRICS...",
    "ANALYZING TROOP DEPLOYMENTS...",
    "READY."
  ]);

  // Simulated live telemetry stream (M8-UC7)
  useEffect(() => {
    if (isRetraining) return;
    const interval = setInterval(() => {
      const logs = [
        `SCANNING SECTOR ${Math.floor(Math.random() * 99)}... clear.`,
        `UPDATING PROBABILITY MATRIX... [${(Math.random() * 100).toFixed(2)}%]`,
        `EVALUATING COMM LINK STABILITY... Nominal.`,
        `CROSS-REFERENCING HISTORICAL DB... Match found.`
      ];
      setTelemetry(prev => {
        const next = [...prev, logs[Math.floor(Math.random() * logs.length)]];
        if (next.length > 8) next.shift(); // Keep only last 8 lines
        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [isRetraining]);

  // M8-UC12: Update Decision Models
  const handleRetrainModels = () => {
    setIsRetraining(true);
    setTelemetry(["INITIATING NEURAL NET RECALIBRATION...", "INGESTING NEW MISSION DATA..."]);
    toast.info("Decision models retraining...");
    
    setTimeout(() => {
      setTelemetry(prev => [...prev, "OPTIMIZING WEIGHTS...", "CALCULATING THREAT VECTORS..."]);
    }, 1500);

    setTimeout(() => {
      setTelemetry(["RECALIBRATION COMPLETE.", "MODELS UPDATED.", "AWAITING INPUT."]);
      setIsRetraining(false);
      toast.success("AI Models Successfully Updated");
    }, 3500);
  };

  // M8-UC2: Evaluate Threat Levels
  const globalThreatScore = Math.min(100, (incidents.filter(i => i.status !== 'Resolved').length * 15) + (missions.filter(m => m.threatLevel === 'Critical').length * 20));

  return (
    <div className="flex h-[calc(100vh-64px)] w-full bg-background overflow-hidden text-foreground">
      
      {/* LEFT PANEL: TELEMETRY & ALERTS */}
      <div className="w-[300px] bg-sidebar border-r border-sidebar-border flex flex-col z-10 shadow-lg">
        <div className="p-4 border-b border-sidebar-border bg-sidebar-accent/20 flex justify-between items-center">
          <h2 className="font-mono text-lg font-bold tracking-widest flex items-center gap-2">
            <Cpu className="w-5 h-5 text-accent-foreground" />
            CORE SYSTEMS
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
          {/* Action Control */}
          <section>
            <button 
              onClick={handleRetrainModels}
              disabled={isRetraining}
              className={`w-full flex items-center justify-center gap-2 p-3 rounded border transition-all uppercase tracking-widest text-xs font-bold ${
                isRetraining 
                  ? "bg-purple-900/30 border-purple-500 text-purple-400 cursor-not-allowed" 
                  : "bg-primary/20 hover:bg-primary/30 text-primary-foreground border-primary/40 shadow-[0_0_10px_rgba(var(--primary),0.2)]"
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${isRetraining ? 'animate-spin' : ''}`} /> 
              {isRetraining ? 'RETRAINING...' : 'UPDATE DECISION MODELS'}
            </button>
          </section>

          {/* M8-UC7: Monitor System Data */}
          <section className="flex-1 flex flex-col">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-2">
              <Activity className="w-3 h-3" /> Live Telemetry
            </h3>
            <div className="flex-1 bg-black/50 border border-border rounded p-3 font-mono text-[10px] text-green-500 overflow-hidden relative">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9IjAuMSIvPjwvc3ZnPg==')] pointer-events-none z-10"></div>
              <div className="flex flex-col justify-end h-full space-y-1 z-0 relative">
                {telemetry.map((log, i) => (
                  <div key={i} className="opacity-80">
                    <span className="text-muted-foreground mr-2">&gt;</span>{log}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* M8-UC6: Generate Alerts */}
          <section>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-2">
              <AlertTriangle className="w-3 h-3 text-orange-500" /> AI Alerts
            </h3>
            <div className="space-y-2">
              {incidents.filter(i => i.severity === 'Critical' && i.status !== 'Resolved').map(incident => (
                <div key={incident.id} className="p-2 bg-red-900/20 border border-red-500/30 rounded text-xs">
                  <span className="font-bold text-red-500">CRITICAL:</span> {incident.type} detected. Probability of mission failure elevated by 24%.
                </div>
              ))}
              {globalThreatScore > 50 && (
                <div className="p-2 bg-orange-900/20 border border-orange-500/30 rounded text-xs">
                  <span className="font-bold text-orange-500">WARNING:</span> Sector instability detected. Re-evaluating troop allocations recommended.
                </div>
              )}
              {incidents.length === 0 && globalThreatScore < 20 && (
                <div className="text-xs text-muted-foreground text-center p-2 border border-border border-dashed rounded">
                  No active anomalies detected.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* CENTER PANEL: ANALYSIS */}
      <div className="flex-1 relative flex flex-col bg-[#0A120D] border-x border-border/10">
        <div className="p-4 border-b border-border/20 bg-background/50 backdrop-blur flex justify-between items-center">
          <h2 className="font-mono font-bold tracking-widest text-lg flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-accent" />
            MISSION & RISK ANALYSIS
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* M8-UC2: Evaluate Threat Levels */}
          <div className="p-6 bg-card border border-border rounded shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-red-900/10 to-transparent pointer-events-none" />
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> Global Threat Index
            </h3>
            <div className="flex items-end gap-4 mb-2">
              <span className={`text-6xl font-mono font-bold tracking-tighter ${globalThreatScore > 75 ? 'text-red-500' : globalThreatScore > 40 ? 'text-orange-500' : 'text-green-500'}`}>
                {globalThreatScore}
              </span>
              <span className="text-muted-foreground uppercase tracking-widest pb-2">/ 100</span>
            </div>
            <div className="h-2 w-full bg-background rounded-full overflow-hidden border border-border/50">
              <div 
                className={`h-full transition-all duration-1000 ${globalThreatScore > 75 ? 'bg-red-500' : globalThreatScore > 40 ? 'bg-orange-500' : 'bg-green-500'}`} 
                style={{ width: `${globalThreatScore}%` }} 
              />
            </div>
          </div>

          {/* M8-UC5: Predict Mission Risks & M8-UC1: Analyze Mission Data */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Active Mission Projections
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {missions.filter(m => m.status === 'Active' || m.status === 'Pending').map(mission => {
                // Algorithmic risk prediction simulation
                let riskScore = 15;
                if (mission.threatLevel === 'High') riskScore += 30;
                if (mission.threatLevel === 'Critical') riskScore += 55;
                if (mission.priorityLevel === 'High') riskScore += 10;
                if (mission.assignedUnitIds.length === 0) riskScore += 25;
                riskScore = Math.min(99, riskScore);

                // Determine projected outcome (M8-UC8 Compare Outcomes)
                let outcome = "Favorable";
                let outcomeColor = "text-green-500";
                if (riskScore > 70) {
                  outcome = "High Attrition Risk";
                  outcomeColor = "text-red-500";
                } else if (riskScore > 40) {
                  outcome = "Moderate Complications";
                  outcomeColor = "text-orange-500";
                }

                return (
                  <div key={mission.id} className="p-4 bg-card border border-border rounded flex flex-col gap-3 hover:border-primary/50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest">{mission.id}</span>
                        <h4 className="font-bold text-sm mt-1">{mission.name}</h4>
                      </div>
                      <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded border ${outcomeColor} border-current bg-current/10`}>
                        {riskScore}% RISK
                      </span>
                    </div>
                    <div className="pt-3 border-t border-border/50">
                      <span className="block text-[10px] text-muted-foreground uppercase tracking-widest mb-1">AI Projected Outcome</span>
                      <span className={`text-sm font-medium ${outcomeColor}`}>{outcome}</span>
                    </div>
                  </div>
                );
              })}
              {missions.filter(m => m.status === 'Active' || m.status === 'Pending').length === 0 && (
                 <div className="col-span-2 text-center p-8 bg-card/50 border border-dashed border-border rounded text-muted-foreground text-sm uppercase tracking-widest">
                   No active missions to analyze.
                 </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* RIGHT PANEL: RECOMMENDATIONS */}
      <div className="w-[380px] bg-sidebar border-l border-sidebar-border flex flex-col z-10 shadow-lg">
        <div className="p-4 border-b border-sidebar-border bg-sidebar-accent/20">
          <h2 className="font-mono text-lg font-bold tracking-widest flex items-center gap-2">
            <Brain className="w-5 h-5 text-accent" />
            DSS OUTPUT
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          
          {/* M8-UC11: Provide Recommendations & M8-UC9: Support Decision Making */}
          <section>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500" /> Actionable Insights
            </h3>
            <div className="space-y-3">
              {globalThreatScore > 30 ? (
                <div className="p-3 bg-yellow-900/10 border border-yellow-500/30 rounded shadow-sm">
                  <h4 className="text-xs font-bold text-yellow-500 uppercase tracking-widest mb-1 flex items-center gap-1"><Shield className="w-3 h-3"/> Defensive Posture</h4>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Elevated threat metrics suggest shifting unassigned units to perimeter defense in Northern Sectors.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-green-900/10 border border-green-500/30 rounded shadow-sm">
                  <h4 className="text-xs font-bold text-green-500 uppercase tracking-widest mb-1 flex items-center gap-1"><Crosshair className="w-3 h-3"/> Offensive Opportunity</h4>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Low threat metrics indicate optimal conditions for recon expansion. Suggest deploying scout teams.
                  </p>
                </div>
              )}
              
              {/* M8-UC3: Recommend Optimal Routes */}
              <div className="p-3 bg-blue-900/10 border border-blue-500/30 rounded shadow-sm">
                <h4 className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1 flex items-center gap-1"><RouteIcon className="w-3 h-3"/> Logistics Routing</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Route Alpha currently compromised by recent incident. Neural net recommends Route Delta for supply chain operations.
                </p>
              </div>

              {/* M8-UC4: Suggest Resource Allocation */}
              <div className="p-3 bg-purple-900/10 border border-purple-500/30 rounded shadow-sm">
                <h4 className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-1 flex items-center gap-1"><Target className="w-3 h-3"/> Resource Allocation</h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Armor battalion currently underutilized. Suggest assigning to active High-Threat missions for optimal risk mitigation.
                </p>
              </div>
            </div>
          </section>

          {/* M8-UC10: Analyze Team Performance */}
          <section>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2 border-t border-border/50 pt-4">
              <Users className="w-4 h-4 text-primary" /> Team Performance Index
            </h3>
            <div className="space-y-2">
              {teams.slice(0, 4).map(team => {
                // Simulated performance score
                const perfScore = team.status === 'Active' ? 94 : team.status === 'Standby' ? 88 : 72;
                return (
                  <div key={team.id} className="p-2 border border-border bg-card rounded flex flex-col gap-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-medium truncate max-w-[150px]">{team.name}</span>
                      <span className={`font-mono font-bold ${perfScore > 90 ? 'text-green-500' : 'text-yellow-500'}`}>{perfScore} E-Rtg</span>
                    </div>
                    <div className="h-1 w-full bg-background rounded-full overflow-hidden">
                      <div className={`h-full ${perfScore > 90 ? 'bg-green-500' : 'bg-yellow-500'}`} style={{ width: `${perfScore}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

        </div>
      </div>

    </div>
  );
}
