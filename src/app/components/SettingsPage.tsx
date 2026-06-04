import { useState } from "react";
import { Settings, Shield, Bell, Monitor, Database, Lock, Save, Trash2, Key, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface SettingsPageProps {
  onResetOperation?: () => Promise<void>;
}

export function SettingsPage({ onResetOperation }: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<"security" | "preferences" | "advanced">("preferences");
  const [isSaving, setIsSaving] = useState(false);

  // Simulated state for preferences
  const [notifications, setNotifications] = useState({
    push: true,
    audio: false,
    email: true
  });
  const [theme, setTheme] = useState("tactical");
  const [language, setLanguage] = useState("english");

  // Simulated state for password
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: ""
  });

  const handleSavePreferences = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success("System preferences updated successfully.");
    }, 1000);
  };

  const handleUpdatePassword = () => {
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      toast.error("All password fields are required.");
      return;
    }
    if (passwords.new !== passwords.confirm) {
      toast.error("New passwords do not match.");
      return;
    }
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setPasswords({ current: "", new: "", confirm: "" });
      toast.success("Authentication credentials updated.");
    }, 1500);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-background text-foreground flex flex-col h-[calc(100vh-64px)]">
      
      {/* Settings Header */}
      <div className="p-8 pb-4 max-w-5xl mx-auto w-full">
        <h1 className="text-3xl font-mono font-bold tracking-widest flex items-center gap-3">
          <Settings className="w-8 h-8 text-primary" />
          SYSTEM CONFIGURATION
        </h1>
        <p className="text-muted-foreground uppercase tracking-widest text-xs mt-2">Manage global parameters and security protocols</p>
      </div>

      <div className="flex-1 flex max-w-5xl mx-auto w-full p-8 pt-4 gap-8">
        
        {/* Sidebar Navigation */}
        <div className="w-64 space-y-2 shrink-0">
          <button 
            onClick={() => setActiveTab("preferences")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors text-sm uppercase tracking-widest font-bold ${activeTab === "preferences" ? "bg-sidebar-accent border-l-2 border-primary text-primary-foreground" : "text-muted-foreground hover:bg-sidebar-accent/50 border-l-2 border-transparent"}`}
          >
            <Monitor className="w-4 h-4" /> Preferences
          </button>
          <button 
            onClick={() => setActiveTab("security")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors text-sm uppercase tracking-widest font-bold ${activeTab === "security" ? "bg-sidebar-accent border-l-2 border-primary text-primary-foreground" : "text-muted-foreground hover:bg-sidebar-accent/50 border-l-2 border-transparent"}`}
          >
            <Shield className="w-4 h-4" /> Security
          </button>
          <button 
            onClick={() => setActiveTab("advanced")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors text-sm uppercase tracking-widest font-bold ${activeTab === "advanced" ? "bg-sidebar-accent border-l-2 border-primary text-primary-foreground" : "text-muted-foreground hover:bg-sidebar-accent/50 border-l-2 border-transparent"}`}
          >
            <Database className="w-4 h-4" /> Advanced
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 bg-card border border-border rounded-lg shadow-xl overflow-hidden relative">
          
          {/* Decorative accents */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-background"></div>

          <div className="p-8">
            
            {/* PREFERENCES TAB (M10-UC4) */}
            {activeTab === "preferences" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <section>
                  <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest border-b border-border/50 pb-2 mb-4 flex items-center gap-2">
                    <Monitor className="w-4 h-4" /> Interface Settings
                  </h2>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-muted-foreground">Theme Protocol</label>
                      <select 
                        value={theme} 
                        onChange={(e) => setTheme(e.target.value)}
                        className="w-full bg-background border border-border rounded p-2 text-sm focus:outline-none focus:border-primary"
                      >
                        <option value="tactical">Tactical Dark (Default)</option>
                        <option value="high-contrast">High Contrast Mode</option>
                        <option value="command">Command Center Light</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-muted-foreground">System Language</label>
                      <select 
                        value={language} 
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full bg-background border border-border rounded p-2 text-sm focus:outline-none focus:border-primary"
                      >
                        <option value="english">English (US)</option>
                        <option value="urdu">Urdu (PK)</option>
                        <option value="french">French (FR)</option>
                      </select>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest border-b border-border/50 pb-2 mb-4 flex items-center gap-2">
                    <Bell className="w-4 h-4" /> Communications & Alerts
                  </h2>
                  <div className="space-y-4">
                    <label className="flex items-center justify-between p-3 bg-background/50 border border-border rounded cursor-pointer hover:border-primary/50 transition-colors">
                      <div>
                        <div className="text-sm font-medium">Critical Push Notifications</div>
                        <div className="text-xs text-muted-foreground">Receive tactical alerts directly on your device screen.</div>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={notifications.push}
                        onChange={(e) => setNotifications(prev => ({...prev, push: e.target.checked}))}
                        className="w-4 h-4 accent-primary" 
                      />
                    </label>
                    <label className="flex items-center justify-between p-3 bg-background/50 border border-border rounded cursor-pointer hover:border-primary/50 transition-colors">
                      <div>
                        <div className="text-sm font-medium">Audio Alarms</div>
                        <div className="text-xs text-muted-foreground">Play audible klaxon for High and Critical severity incidents.</div>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={notifications.audio}
                        onChange={(e) => setNotifications(prev => ({...prev, audio: e.target.checked}))}
                        className="w-4 h-4 accent-primary" 
                      />
                    </label>
                    <label className="flex items-center justify-between p-3 bg-background/50 border border-border rounded cursor-pointer hover:border-primary/50 transition-colors">
                      <div>
                        <div className="text-sm font-medium">Daily Intelligence Brief</div>
                        <div className="text-xs text-muted-foreground">Receive an automated email digest of all operations at 0000 Hrs.</div>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={notifications.email}
                        onChange={(e) => setNotifications(prev => ({...prev, email: e.target.checked}))}
                        className="w-4 h-4 accent-primary" 
                      />
                    </label>
                  </div>
                </section>

                <div className="pt-4 border-t border-border flex justify-end">
                  <button onClick={handleSavePreferences} disabled={isSaving} className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest font-bold rounded transition-colors">
                    <Save className="w-4 h-4" /> {isSaving ? 'SAVING...' : 'SAVE PREFERENCES'}
                  </button>
                </div>
              </div>
            )}

            {/* SECURITY TAB (M10-UC3) */}
            {activeTab === "security" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <section>
                  <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest border-b border-border/50 pb-2 mb-4 flex items-center gap-2">
                    <Key className="w-4 h-4" /> Change Password
                  </h2>
                  <div className="max-w-md space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-muted-foreground">Current Password</label>
                      <input 
                        type="password" 
                        value={passwords.current}
                        onChange={(e) => setPasswords(prev => ({...prev, current: e.target.value}))}
                        className="w-full bg-background border border-border rounded p-2 text-sm focus:outline-none focus:border-primary font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-muted-foreground">New Password</label>
                      <input 
                        type="password" 
                        value={passwords.new}
                        onChange={(e) => setPasswords(prev => ({...prev, new: e.target.value}))}
                        className="w-full bg-background border border-border rounded p-2 text-sm focus:outline-none focus:border-primary font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-muted-foreground">Confirm New Password</label>
                      <input 
                        type="password" 
                        value={passwords.confirm}
                        onChange={(e) => setPasswords(prev => ({...prev, confirm: e.target.value}))}
                        className="w-full bg-background border border-border rounded p-2 text-sm focus:outline-none focus:border-primary font-mono"
                      />
                    </div>
                  </div>
                </section>

                <div className="pt-4 border-t border-border flex justify-start">
                  <button onClick={handleUpdatePassword} disabled={isSaving} className="flex items-center gap-2 px-4 py-2 bg-background border border-primary text-primary hover:bg-primary/10 text-xs uppercase tracking-widest font-bold rounded transition-colors">
                    <Lock className="w-4 h-4" /> {isSaving ? 'UPDATING...' : 'UPDATE CREDENTIALS'}
                  </button>
                </div>
              </div>
            )}

            {/* ADVANCED TAB */}
            {activeTab === "advanced" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <section>
                  <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest border-b border-border/50 pb-2 mb-4 flex items-center gap-2">
                    <Database className="w-4 h-4 text-red-500" /> Administrative Controls
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Warning: These actions affect local operational state and database synchronization. Ensure proper authorization before proceeding.
                  </p>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-background border border-border rounded">
                      <div>
                        <h4 className="text-sm font-bold">Synchronize Local Database</h4>
                        <p className="text-xs text-muted-foreground">Force a manual sync with central command servers.</p>
                      </div>
                      <button onClick={() => toast.success("Database synchronization initiated.")} className="flex items-center gap-2 px-4 py-2 bg-sidebar border border-border hover:border-primary text-xs uppercase tracking-widest font-bold rounded transition-colors">
                        <CheckCircle className="w-4 h-4" /> Sync DB
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-red-900/10 border border-red-500/30 rounded">
                      <div>
                        <h4 className="text-sm font-bold text-red-500">Purge Tactical Cache</h4>
                        <p className="text-xs text-red-500/70">Deletes all local map tiles, saved drafts, and temporary session data.</p>
                      </div>
                      <button onClick={() => toast.error("Tactical cache purged.")} className="flex items-center gap-2 px-4 py-2 bg-red-900/50 hover:bg-red-900 text-red-400 text-xs uppercase tracking-widest font-bold rounded transition-colors">
                        <Trash2 className="w-4 h-4" /> Purge
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-red-950/20 border border-red-600/30 rounded">
                      <div>
                        <h4 className="text-sm font-bold text-red-500">Initialize New Operation (System Reset)</h4>
                        <p className="text-xs text-red-500/70">Purges all missions, assignments, teams, vehicles, and the active operational area from Supabase. Triggers the setup popup.</p>
                      </div>
                      <button 
                        onClick={async () => {
                          if (window.confirm("CRITICAL WARNING:\n\nThis will permanently delete all operational grid maps, tactical routing, active teams, personnel crews, vehicle configurations, and missions in the central database.\n\nConfirming this action cannot be undone.")) {
                            const validation = window.prompt("Type 'RESET' to confirm operation deletion:");
                            if (validation === "RESET") {
                              if (onResetOperation) {
                                await onResetOperation();
                                toast.success("Central database successfully purged. Rerouting to initialization...");
                              } else {
                                toast.error("System reset callback unavailable.");
                              }
                            } else {
                              toast.info("Operation reset canceled.");
                            }
                          }
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-red-900/80 hover:bg-red-800 text-red-200 text-xs uppercase tracking-widest font-bold rounded transition-colors border border-red-500/40 shadow-lg"
                      >
                        <Trash2 className="w-4 h-4" /> Reset Operation
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
