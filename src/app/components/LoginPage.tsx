import { useState } from 'react';
import { Shield, Users, BarChart3, Lock, Mail, AlertTriangle, ChevronRight, UserPlus, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

interface LoginPageProps {
  onLogin: (role: string, email: string) => void;
}

type Role = 'commander' | 'operator' | 'analyst' | null;

const roles = [
  { id: 'commander' as const, title: 'Commander', icon: Shield, description: 'Strategic Command Access', tacticalPass: 'CMD-OPS-2026', color: 'border-accent' },
  { id: 'operator' as const, title: 'Operator', icon: Users, description: 'Team Execution Access', tacticalPass: 'OPR-OPS-2026', color: 'border-primary' },
  { id: 'analyst' as const, title: 'Analyst', icon: BarChart3, description: 'Intelligence & Monitoring Access', tacticalPass: 'ANL-OPS-2026', color: 'border-primary' }
];

export function LoginPage({ onLogin }: LoginPageProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedRole, setSelectedRole] = useState<Role>(null);
  const [tacticalPassword, setTacticalPassword] = useState('');
  const [error, setError] = useState('');

  // Step 2 predefined credentials
  const [email, setEmail] = useState('ahmed.khan@toms.mil');
  const [password, setPassword] = useState('AhmedKhan2026');

  // Step 3 registration fields
  const [regForm, setRegForm] = useState({
    name: '', id: '', email: '', password: '', confirmPassword: '',
    rank: 'Lieutenant', branch: 'Infantry', unit: '', role: 'Operator',
    years: '', clearance: 'Level 1', accessCategory: 'Standard'
  });

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!selectedRole) return setError('Please select an operational role.');
    const targetRole = roles.find(r => r.id === selectedRole);
    if (tacticalPassword !== targetRole?.tacticalPass) return setError('Invalid tactical password for selected role.');

    setStep(2);
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedRole || !email || !password) {
      return setError('Please enter all credentials.');
    }

    if (supabase) {
      try {
        const { data, error: queryErr } = await supabase
          .from("users")
          .select("*")
          .eq("email", email.trim())
          .single();

        if (queryErr) {
          if (queryErr.code === "PGRST116") {
            return setError("User not found. Please create a new account.");
          }
          return setError(queryErr.message);
        }

        if (data) {
          const dbRole = data.role?.toLowerCase();
          const targetRole = selectedRole.toLowerCase();
          if (dbRole !== targetRole) {
            return setError(`Access denied. Registered role is '${data.role}', but selected role is '${selectedRole}'.`);
          }

          if ('password' in data && data.password) {
            if (data.password !== password) {
              return setError("Incorrect password.");
            }
          } else {
            if (email === 'ahmed.khan@toms.mil' && password !== 'AhmedKhan2026') {
              return setError("Incorrect password for seeded commander account.");
            }
            console.warn("⚠️ Verification completed using email check only (password column not present in DB).");
          }

          onLogin(dbRole, data.email);
          return;
        }
      } catch (err: any) {
        console.error("Supabase Login Connection Error:", err);
        if (email === 'ahmed.khan@toms.mil' && password === 'AhmedKhan2026') {
          onLogin(selectedRole, email);
          return;
        }
        return setError("Connection to database failed. Offline access restricted to default command credentials.");
      }
    } else {
      if (email === 'ahmed.khan@toms.mil' && password === 'AhmedKhan2026') {
        onLogin(selectedRole, email);
      } else {
        setError("Offline Mode: Only seeded commander credentials (ahmed.khan@toms.mil / AhmedKhan2026) are active.");
      }
    }
  };

  const handleRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (regForm.password.length < 8) return setError("Password must be at least 8 characters.");
    if (regForm.password !== regForm.confirmPassword) return setError("Passwords do not match.");
    if (!regForm.name || !regForm.id || !regForm.email) return setError("Please fill out all required basic information.");

    if (supabase) {
      try {
        const { error: insertErr } = await supabase.from("users").insert({
          id: regForm.id,
          personnel_id: regForm.id,
          name: regForm.name,
          email: regForm.email,
          password: regForm.password,
          role: regForm.role,
          rank: regForm.rank,
          status: "Active"
        });

        if (insertErr) {
          if (insertErr.code === "PGRST204" || insertErr.message?.includes("password")) {
            console.warn("⚠️ Supabase 'password' column missing. Retrying registration without password field.");
            const { error: retryErr } = await supabase.from("users").insert({
              id: regForm.id,
              personnel_id: regForm.id,
              name: regForm.name,
              email: regForm.email,
              role: regForm.role,
              rank: regForm.rank,
              status: "Active"
            });
            if (retryErr) {
              return setError(retryErr.message);
            }
          } else {
            return setError(insertErr.message);
          }
        }
      } catch (err: any) {
        console.error("Supabase Registration Error:", err);
        return setError("Connection to Supabase failed. Unable to initialize account.");
      }
    }

    onLogin(regForm.role.toLowerCase(), regForm.email);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background pattern */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 40px, #4A5D3F 40px, #4A5D3F 41px),
                            repeating-linear-gradient(90deg, transparent, transparent 40px, #4A5D3F 40px, #4A5D3F 41px)`
        }}
      ></div>

      <div className={`w-full relative z-10 transition-all duration-500 ${step === 3 ? 'max-w-6xl' : 'max-w-4xl'}`}>
        <div className="bg-card border-4 border-accent/50 rounded-sm shadow-2xl overflow-hidden">
          
          <div className="bg-accent/20 border-b-4 border-accent/50 px-8 py-8 text-center relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent"></div>
            
            <div className="w-20 h-20 bg-background/40 border-4 border-accent/40 rounded-full mx-auto mb-4 flex items-center justify-center">
              <Shield className="w-10 h-10 text-accent-foreground" />
            </div>

            <h1 className="text-3xl tracking-widest uppercase mb-2">Tactical Operations Management System</h1>
            <p className="text-sm text-muted-foreground uppercase tracking-widest flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" /> Secure Command Access
            </p>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-6 p-4 bg-destructive/10 border border-destructive rounded-sm flex items-center gap-3 text-destructive">
                <AlertTriangle className="w-5 h-5" />
                <span className="text-sm font-bold tracking-widest uppercase">{error}</span>
              </div>
            )}

            {step === 1 && (
              <form onSubmit={handleStep1Submit} className="animate-in fade-in duration-500">
                <h2 className="text-lg font-bold font-mono tracking-widest uppercase mb-6 text-center text-accent">Phase 1: Tactical Role Access</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  {roles.map((role) => {
                    const Icon = role.icon;
                    const isSelected = selectedRole === role.id;
                    return (
                      <button
                        key={role.id} type="button"
                        onClick={() => { setSelectedRole(role.id); setTacticalPassword(''); setError(''); }}
                        className={`p-6 bg-card border-2 rounded-sm transition-all group ${
                          isSelected ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50'
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          <Icon className={`w-8 h-8 mb-4 ${isSelected ? 'text-accent' : 'text-muted-foreground group-hover:text-foreground'}`} />
                          <h3 className="text-lg uppercase tracking-wide mb-2">{role.title}</h3>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide text-center">{role.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedRole && (
                  <div className="mb-8 max-w-md mx-auto">
                    <label className="block mb-2 text-sm uppercase tracking-widest text-center">Enter Tactical Password</label>
                    <input
                      type="password"
                      value={tacticalPassword}
                      onChange={(e) => setTacticalPassword(e.target.value)}
                      placeholder="XXX-OPS-2026"
                      className="w-full text-center p-3 bg-input-background border-2 border-border focus:border-accent text-foreground font-mono tracking-widest"
                      required
                    />
                  </div>
                )}

                <button type="submit" disabled={!selectedRole || !tacticalPassword} className="w-full max-w-md mx-auto block p-4 bg-accent text-accent-foreground border-2 border-[#3D2817] hover:bg-accent/90 disabled:opacity-50 uppercase tracking-widest">
                  Verify Tactical Access
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleStep2Submit} className="animate-in fade-in slide-in-from-right-8 duration-500 max-w-md mx-auto">
                <h2 className="text-lg font-bold font-mono tracking-widest uppercase mb-6 text-center text-primary flex flex-col items-center gap-2">
                  <Shield className="w-8 h-8 text-primary" /> Phase 2: System Login Authentication
                </h2>

                <div className="space-y-4 mb-8">
                  <div>
                    <label className="block mb-2 text-xs uppercase tracking-widest">Email Address</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 bg-input-background border-2 border-border focus:border-primary text-foreground" required />
                  </div>
                  <div>
                    <label className="block mb-2 text-xs uppercase tracking-widest">Password</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 bg-input-background border-2 border-border focus:border-primary text-foreground" required />
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="flex gap-4">
                    <button type="button" onClick={() => setStep(1)} className="px-6 py-4 bg-card border border-border hover:bg-muted uppercase text-sm">Back</button>
                    <button type="submit" className="flex-1 py-4 bg-primary text-primary-foreground hover:bg-primary/90 uppercase tracking-widest">Enter System</button>
                  </div>
                  
                  <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border/50"></div></div>
                    <div className="relative flex justify-center"><span className="bg-card px-4 text-xs text-muted-foreground uppercase">OR</span></div>
                  </div>

                  <button type="button" onClick={() => setStep(3)} className="w-full py-4 border-2 border-primary/50 text-primary hover:bg-primary/10 uppercase tracking-widest flex items-center justify-center gap-2">
                    <UserPlus className="w-5 h-5" /> Create New Account
                  </button>
                </div>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={handleRegistrationSubmit} className="animate-in zoom-in-95 duration-500">
                <div className="flex justify-between items-center mb-8 border-b border-border/50 pb-4">
                  <h2 className="text-2xl font-bold font-mono tracking-widest uppercase text-primary flex items-center gap-3">
                    <UserPlus className="w-8 h-8" /> Personnel Onboarding
                  </h2>
                  <button type="button" onClick={() => setStep(2)} className="text-muted-foreground hover:text-foreground uppercase text-xs font-bold tracking-widest px-4 py-2 border border-border rounded">Return to Login</button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Basic Info */}
                  <div className="space-y-4 bg-sidebar p-6 border border-sidebar-border rounded">
                    <h3 className="text-xs uppercase tracking-widest text-muted-foreground border-b border-border/50 pb-2 mb-4">Basic Information</h3>
                    <InputField label="Full Name" type="text" value={regForm.name} onChange={(v) => setRegForm({...regForm, name: v})} required />
                    <InputField label="Personnel ID" type="text" value={regForm.id} onChange={(v) => setRegForm({...regForm, id: v})} required placeholder="e.g. OPR-102" />
                    <InputField label="Military Email" type="email" value={regForm.email} onChange={(v) => setRegForm({...regForm, email: v})} required />
                    <InputField label="Password" type="password" value={regForm.password} onChange={(v) => setRegForm({...regForm, password: v})} required />
                    <InputField label="Confirm Password" type="password" value={regForm.confirmPassword} onChange={(v) => setRegForm({...regForm, confirmPassword: v})} required />
                  </div>

                  {/* Military Info */}
                  <div className="space-y-4 bg-sidebar p-6 border border-sidebar-border rounded">
                    <h3 className="text-xs uppercase tracking-widest text-muted-foreground border-b border-border/50 pb-2 mb-4">Military Assignment</h3>
                    
                    <SelectField label="Operational Role" value={regForm.role} options={["Commander", "Analyst", "Operator"]} onChange={(v) => setRegForm({...regForm, role: v})} />
                    <SelectField label="Rank" value={regForm.rank} options={["Lieutenant", "Captain", "Major", "Lieutenant Colonel", "Colonel", "Brigadier"]} onChange={(v) => setRegForm({...regForm, rank: v})} />
                    <SelectField label="Branch" value={regForm.branch} options={["Infantry", "Armored Corps", "Artillery", "Air Support", "Signals", "Engineering"]} onChange={(v) => setRegForm({...regForm, branch: v})} />
                    
                    <InputField label="Assigned Unit" type="text" value={regForm.unit} onChange={(v) => setRegForm({...regForm, unit: v})} placeholder="e.g. 1st Armored" />
                    <InputField label="Years of Service" type="number" value={regForm.years} onChange={(v) => setRegForm({...regForm, years: v})} />
                  </div>

                  {/* Security Clearance */}
                  <div className="space-y-4 bg-sidebar p-6 border border-sidebar-border rounded flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs uppercase tracking-widest text-muted-foreground border-b border-border/50 pb-2 mb-4">Security Clearance</h3>
                      <SelectField label="Clearance Level" value={regForm.clearance} options={["Level 1", "Level 2", "Level 3", "Level 4", "Level 5"]} onChange={(v) => setRegForm({...regForm, clearance: v})} />
                      <SelectField label="Access Category" value={regForm.accessCategory} options={["Standard", "Restricted", "Classified", "Top Secret"]} onChange={(v) => setRegForm({...regForm, accessCategory: v})} />
                    </div>

                    <div className="pt-6 mt-6 border-t border-border/50">
                      <button type="submit" className="w-full py-4 bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-widest flex items-center justify-center gap-2 rounded">
                        <CheckCircle className="w-5 h-5" /> Initialize Account
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

          </div>
          <div className="h-1 bg-gradient-to-r from-transparent via-accent to-transparent"></div>
        </div>
      </div>
    </div>
  );
}

function InputField({ label, type, value, onChange, required, placeholder }: any) {
  return (
    <div>
      <label className="block mb-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">{label} {required && <span className="text-red-500">*</span>}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder} className="w-full p-2 text-sm bg-input-background border border-border focus:border-primary text-foreground rounded" />
    </div>
  );
}

function SelectField({ label, value, options, onChange }: any) {
  return (
    <div>
      <label className="block mb-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full p-2 text-sm bg-input-background border border-border focus:border-primary text-foreground rounded">
        {options.map((o: string) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
