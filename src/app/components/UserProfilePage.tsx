import { useState } from "react";
import { UserData } from "../types/core";
import { Shield, Clock, Award, Activity, FileText, CheckCircle, Crosshair, Map, Edit2, Save, X } from "lucide-react";

interface UserProfilePageProps {
  user: UserData | null;
}

const initialMockData = {
  name: "Ahmed Khan",
  rank: "Lieutenant Colonel",
  personnelID: "CMD-001",
  branch: "Armored Corps",
  securityClearance: "Level 5",
  activeMissions: 3,
  completedMissions: 47,
  operationalHours: 2450,
  threatResponses: 12,
  email: "ahmed.khan@toms.mil",
  phone: "+92 300 1234567",
  dob: "1980-04-12",
  nationality: "Pakistan",
  unit: "1st Armored Division",
  specialization: "Heavy Armor Tactics",
  yearsOfService: 14
};

const mockAssignedMissions = [
  { name: "Operation Iron Shield", type: "Attack", threat: "High", status: "Active", date: "2026-05-10" },
  { name: "Border Surveillance", type: "Recon", threat: "Medium", status: "Active", date: "2026-05-12" },
  { name: "Supply Route Delta", type: "Escort", threat: "Low", status: "Pending", date: "2026-05-15" }
];

const mockLogs = [
  { time: "08:45 UTC", type: "Authentication", operation: "System Access", status: "Success" },
  { time: "09:12 UTC", type: "Unit Deployment", operation: "Operation Iron Shield", status: "Authorized" },
  { time: "11:30 UTC", type: "Intelligence Report", operation: "Border Surveillance", status: "Submitted" }
];

export function UserProfilePage({ user }: UserProfilePageProps) {
  const [profileData, setProfileData] = useState(initialMockData);
  const [editingSection, setEditingSection] = useState<"personal" | "military" | null>(null);
  const [editForm, setEditForm] = useState(initialMockData);

  const role = user?.role || profileData.rank;

  const handleEditClick = (section: "personal" | "military") => {
    setEditForm(profileData);
    setEditingSection(section);
  };

  const handleCancel = () => {
    setEditingSection(null);
  };

  const handleSave = () => {
    // In future: await supabase.from('users').update(editForm)
    setProfileData(editForm);
    setEditingSection(null);
  };

  const handleInputChange = (field: keyof typeof editForm, value: string) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="flex-1 overflow-y-auto bg-background text-foreground p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Profile Header */}
        <div className="bg-card border border-border rounded-lg p-6 flex items-start gap-8 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="w-32 h-32 bg-sidebar border-2 border-primary/50 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(var(--primary),0.2)]">
            <Shield className="w-16 h-16 text-primary" />
          </div>
          
          <div className="flex-1 pt-2">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold tracking-wider">{profileData.name}</h1>
                <div className="flex items-center gap-3 text-muted-foreground mt-2 font-mono uppercase tracking-widest text-sm">
                  <span className="text-primary">{profileData.rank}</span>
                  <span>•</span>
                  <span>{role}</span>
                  <span>•</span>
                  <span>{profileData.personnelID}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 text-green-500 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Online
              </div>
            </div>
          </div>
        </div>

        {/* Top Grid: Info & Stats */}
        <div className="grid grid-cols-3 gap-6">
          
          {/* Personnel Information */}
          <div className="bg-sidebar border border-sidebar-border rounded-lg p-5 flex flex-col relative group">
            <div className="flex justify-between items-center border-b border-border pb-2 mb-4">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <FileText className="w-4 h-4" /> Personnel Information
              </h3>
              {editingSection !== "personal" && (
                <button onClick={() => handleEditClick("personal")} className="text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100">
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="space-y-3 text-sm flex-1">
              <InfoRow label="Full Name" value={editForm.name} isEditing={editingSection === "personal"} onChange={(v) => handleInputChange('name', v)} />
              <InfoRow label="Personnel ID" value={editForm.personnelID} isEditing={editingSection === "personal"} onChange={(v) => handleInputChange('personnelID', v)} />
              <InfoRow label="Email" value={editForm.email} isEditing={editingSection === "personal"} onChange={(v) => handleInputChange('email', v)} />
              <InfoRow label="Phone" value={editForm.phone} isEditing={editingSection === "personal"} onChange={(v) => handleInputChange('phone', v)} />
              <InfoRow label="D.O.B" value={editForm.dob} isEditing={editingSection === "personal"} type="date" onChange={(v) => handleInputChange('dob', v)} />
              <InfoRow label="Nationality" value={editForm.nationality} isEditing={editingSection === "personal"} onChange={(v) => handleInputChange('nationality', v)} />
            </div>

            {editingSection === "personal" && (
              <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-border/50">
                <button onClick={handleCancel} className="px-3 py-1.5 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground border border-border rounded flex items-center gap-1">
                  <X className="w-3 h-3" /> Cancel
                </button>
                <button onClick={handleSave} className="px-3 py-1.5 text-xs uppercase tracking-widest bg-primary text-primary-foreground rounded hover:bg-primary/90 flex items-center gap-1">
                  <Save className="w-3 h-3" /> Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Military Information */}
          <div className="bg-sidebar border border-sidebar-border rounded-lg p-5 flex flex-col relative group">
            <div className="flex justify-between items-center border-b border-border pb-2 mb-4">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Award className="w-4 h-4" /> Military Information
              </h3>
              {editingSection !== "military" && (
                <button onClick={() => handleEditClick("military")} className="text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100">
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="space-y-3 text-sm flex-1">
              <InfoRow 
                label="Rank" 
                value={editForm.rank} 
                isEditing={editingSection === "military"} 
                options={["Lieutenant", "Captain", "Major", "Lieutenant Colonel", "Colonel", "Brigadier"]}
                onChange={(v) => handleInputChange('rank', v)} 
              />
              <InfoRow 
                label="Branch" 
                value={editForm.branch} 
                isEditing={editingSection === "military"} 
                options={["Infantry", "Armored Corps", "Artillery", "Air Support", "Signals", "Engineering"]}
                onChange={(v) => handleInputChange('branch', v)} 
              />
              <InfoRow label="Unit" value={editForm.unit} isEditing={editingSection === "military"} onChange={(v) => handleInputChange('unit', v)} />
              <InfoRow label="Specialization" value={editForm.specialization} isEditing={editingSection === "military"} onChange={(v) => handleInputChange('specialization', v)} />
              <InfoRow 
                label="Clearance" 
                value={editForm.securityClearance} 
                isEditing={editingSection === "military"} 
                options={["Level 1", "Level 2", "Level 3", "Level 4", "Level 5"]}
                highlight 
                onChange={(v) => handleInputChange('securityClearance', v)} 
              />
              <InfoRow label="Service Years" value={editForm.yearsOfService.toString()} isEditing={editingSection === "military"} type="number" onChange={(v) => handleInputChange('yearsOfService', v as any)} />
            </div>

            {editingSection === "military" && (
              <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-border/50">
                <button onClick={handleCancel} className="px-3 py-1.5 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground border border-border rounded flex items-center gap-1">
                  <X className="w-3 h-3" /> Cancel
                </button>
                <button onClick={handleSave} className="px-3 py-1.5 text-xs uppercase tracking-widest bg-primary text-primary-foreground rounded hover:bg-primary/90 flex items-center gap-1">
                  <Save className="w-3 h-3" /> Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Operational Statistics */}
          <div className="bg-sidebar border border-sidebar-border rounded-lg p-5">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-border pb-2">
              <Activity className="w-4 h-4" /> Operational Stats
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Active Ops" value={profileData.activeMissions} icon={<TargetIcon />} color="text-primary" />
              <StatCard label="Completed" value={profileData.completedMissions} icon={<CheckCircle className="w-4 h-4"/>} color="text-blue-400" />
              <StatCard label="Hours" value={profileData.operationalHours} icon={<Clock className="w-4 h-4"/>} color="text-yellow-400" />
              <StatCard label="Responses" value={profileData.threatResponses} icon={<Crosshair className="w-4 h-4"/>} color="text-red-400" />
            </div>
          </div>

        </div>

        {/* Bottom Grid: Missions & Logs */}
        <div className="grid grid-cols-2 gap-6">
          
          {/* Assigned Missions */}
          <div className="bg-sidebar border border-sidebar-border rounded-lg p-5">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-border pb-2">
              <Map className="w-4 h-4" /> Assigned Missions
            </h3>
            <div className="space-y-3">
              {mockAssignedMissions.map((mission, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-background/50 border border-border/50 rounded hover:border-primary/50 transition-colors">
                  <div>
                    <div className="font-semibold text-sm tracking-wide">{mission.name}</div>
                    <div className="text-xs font-mono text-muted-foreground uppercase mt-1">
                      {mission.type} • {mission.date}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] px-2 py-0.5 border border-primary/30 text-primary bg-primary/10 rounded uppercase font-bold">{mission.status}</span>
                    <span className="text-[10px] text-muted-foreground uppercase">{mission.threat} Threat</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Logs */}
          <div className="bg-sidebar border border-sidebar-border rounded-lg p-5">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-border pb-2">
              <Clock className="w-4 h-4" /> Recent Activity
            </h3>
            <div className="space-y-0 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
              {mockLogs.map((log, i) => (
                <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active py-3 pl-8 md:p-0">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border border-border bg-sidebar text-primary shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 absolute left-0 top-4 md:static">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                  </div>
                  <div className="w-full md:w-[calc(50%-1.25rem)] bg-background/50 p-3 rounded border border-border/50 group-hover:border-primary/30 transition-colors">
                    <div className="flex justify-between items-center mb-1 text-xs">
                      <span className="font-mono text-muted-foreground">{log.time}</span>
                      <span className={`uppercase font-bold text-[10px] ${log.status === 'Success' || log.status === 'Authorized' ? 'text-green-500' : 'text-primary'}`}>{log.status}</span>
                    </div>
                    <div className="font-medium text-sm">{log.type}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{log.operation}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
  highlight?: boolean;
  isEditing?: boolean;
  options?: string[];
  type?: string;
  onChange?: (val: string) => void;
}

function InfoRow({ label, value, highlight, isEditing, options, type = "text", onChange }: InfoRowProps) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-border/30 last:border-0 min-h-[36px]">
      <span className="text-muted-foreground w-1/3">{label}</span>
      <div className="w-2/3 flex justify-end">
        {isEditing ? (
          options ? (
            <select 
              value={value} 
              onChange={(e) => onChange && onChange(e.target.value)}
              className="w-full max-w-[200px] p-1 text-xs bg-background border border-primary/50 rounded focus:outline-none focus:border-primary text-foreground text-right"
            >
              {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          ) : (
            <input 
              type={type}
              value={value}
              onChange={(e) => onChange && onChange(e.target.value)}
              className="w-full max-w-[200px] p-1 text-xs bg-background border border-primary/50 rounded focus:outline-none focus:border-primary text-foreground text-right"
            />
          )
        ) : (
          <span className={`font-mono text-right ${highlight ? 'text-red-400 font-bold' : 'text-foreground'}`}>
            {value} {label === "Service Years" && !value.toString().includes("Years") ? "Years" : ""}
          </span>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string, value: number, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-background/50 border border-border/50 p-3 rounded flex flex-col items-center justify-center gap-2 text-center">
      <div className={color}>{icon}</div>
      <div className="text-2xl font-bold font-mono tracking-widest">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

function TargetIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
    </svg>
  );
}
