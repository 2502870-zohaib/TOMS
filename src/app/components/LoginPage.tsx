import { useState } from 'react';
import { Shield, Users, BarChart3, Lock, Mail, AlertTriangle } from 'lucide-react';

interface LoginPageProps {
  onLogin: (role: string, email: string) => void;
}

type Role = 'commander' | 'operator' | 'analyst' | null;

const roles = [
  {
    id: 'commander' as const,
    title: 'Commander',
    icon: Shield,
    description: 'Strategic Command Access',
    color: 'border-accent'
  },
  {
    id: 'operator' as const,
    title: 'Operator',
    icon: Users,
    description: 'Team Execution Access',
    color: 'border-primary'
  },
  {
    id: 'analyst' as const,
    title: 'Analyst',
    icon: BarChart3,
    description: 'Intelligence & Monitoring Access',
    color: 'border-primary'
  }
];

export function LoginPage({ onLogin }: LoginPageProps) {
  const [selectedRole, setSelectedRole] = useState<Role>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole && email && password) {
      onLogin(selectedRole, email);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background tactical pattern */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 40px, #4A5D3F 40px, #4A5D3F 41px),
                            repeating-linear-gradient(90deg, transparent, transparent 40px, #4A5D3F 40px, #4A5D3F 41px)`
        }}
      ></div>

      {/* Corner decorations */}
      <div className="absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-accent/30"></div>
      <div className="absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-accent/30"></div>
      <div className="absolute bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-accent/30"></div>
      <div className="absolute bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-accent/30"></div>

      {/* Login Card */}
      <div className="w-full max-w-4xl relative z-10">
        <div className="bg-card border-4 border-accent/50 rounded-sm shadow-2xl overflow-hidden">
          {/* Header Section */}
          <div className="bg-accent/20 border-b-4 border-accent/50 px-8 py-8 text-center relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent"></div>
            
            {/* Logo placeholder */}
            <div className="w-20 h-20 bg-background/40 border-4 border-accent/40 rounded-full mx-auto mb-4 flex items-center justify-center">
              <Shield className="w-10 h-10 text-accent-foreground" />
            </div>

            {/* Title */}
            <h1 className="text-3xl tracking-widest uppercase mb-2">
              Tactical Operations Management System
            </h1>
            <p className="text-sm text-muted-foreground uppercase tracking-widest flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" />
              Secure Command Access
            </p>

            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent"></div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="p-8">
            {/* Role Selection */}
            <div className="mb-8">
              <label className="block mb-4 text-sm uppercase tracking-widest text-center">
                <span className="inline-block w-2 h-2 bg-accent mr-2"></span>
                Select Your Role
                <span className="inline-block w-2 h-2 bg-accent ml-2"></span>
              </label>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {roles.map((role) => {
                  const Icon = role.icon;
                  const isSelected = selectedRole === role.id;
                  
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRole(role.id)}
                      className={`p-6 bg-card border-2 rounded-sm transition-all cursor-pointer relative overflow-hidden group ${
                        isSelected
                          ? 'border-accent shadow-[0_0_20px_rgba(93,78,55,0.4)] bg-accent/10'
                          : 'border-border hover:border-accent/50'
                      }`}
                    >
                      {/* Hover gradient effect */}
                      <div className="absolute inset-0 bg-gradient-to-b from-accent/0 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      
                      <div className="relative z-10">
                        {/* Icon container */}
                        <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center border-2 transition-all ${
                          isSelected
                            ? 'bg-accent border-accent text-accent-foreground'
                            : 'bg-muted/30 border-border text-foreground group-hover:border-accent/50'
                        }`}>
                          <Icon className="w-8 h-8" />
                        </div>

                        {/* Title */}
                        <h3 className="text-lg uppercase tracking-wide mb-2">
                          {role.title}
                        </h3>

                        {/* Description */}
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          {role.description}
                        </p>

                        {/* Selected indicator */}
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-3 h-3 bg-accent rounded-full border-2 border-background"></div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Divider */}
            <div className="mb-8 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>

            {/* Credentials Section */}
            <div className="space-y-4 mb-6">
              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block mb-2 text-sm uppercase tracking-widest text-foreground/90">
                  <span className="inline-block w-2 h-2 bg-accent mr-2"></span>
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@military.gov"
                    className="w-full pl-12 pr-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:ring-0 focus:border-accent text-foreground placeholder:text-muted-foreground/50"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block mb-2 text-sm uppercase tracking-widest text-foreground/90">
                  <span className="inline-block w-2 h-2 bg-accent mr-2"></span>
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter secure password"
                    className="w-full pl-12 pr-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:ring-0 focus:border-accent text-foreground placeholder:text-muted-foreground/50"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={!selectedRole || !email || !password}
              className="w-full px-8 py-4 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest relative overflow-hidden group"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <Lock className="w-5 h-5" />
                Secure Login
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            </button>

            {/* Footer */}
            <div className="mt-8 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-destructive/20 border border-destructive/50 rounded-sm">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <p className="text-xs uppercase tracking-widest text-destructive-foreground">
                  Authorized Personnel Only
                </p>
              </div>
            </div>
          </form>

          {/* Bottom accent line */}
          <div className="h-1 bg-gradient-to-r from-transparent via-accent to-transparent"></div>
        </div>

        {/* Security notice */}
        <div className="mt-6 text-center text-xs text-muted-foreground uppercase tracking-wide">
          <p>Classified System - All Access Logged and Monitored</p>
        </div>
      </div>
    </div>
  );
}
