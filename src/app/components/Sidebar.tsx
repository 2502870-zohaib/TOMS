import { 
  LayoutDashboard, 
  Map, 
  Users, 
  Target, 
  ClipboardList, 
  MapPin, 
  AlertTriangle, 
  Zap, 
  FileText, 
  Settings,
  Shield,
  Radio,
  Eye,
  Stethoscope
} from 'lucide-react';
import { UserData } from '../types/core';

interface SidebarProps {
  activeItem: string;
  onItemClick: (item: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  user: UserData | null;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'operational-areas', label: 'Operational Areas', icon: Map },
  { id: 'teams', label: 'Teams', icon: Users },
  { id: 'missions', label: 'Missions', icon: Target },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList },
  { id: 'map-planning', label: 'Map & Planning', icon: MapPin },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  { id: 'simulation', label: 'Simulation', icon: Zap },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const getRoleIcon = (role: string | undefined) => {
  switch (role?.toLowerCase()) {
    case 'commander': return <Shield className="w-6 h-6 text-primary-foreground" />;
    case 'operator': return <Radio className="w-6 h-6 text-primary-foreground" />;
    case 'analyst': return <Eye className="w-6 h-6 text-primary-foreground" />;
    case 'doctor': return <Stethoscope className="w-6 h-6 text-primary-foreground" />;
    default: return <Shield className="w-6 h-6 text-primary-foreground" />;
  }
};

export function Sidebar({ activeItem, onItemClick, isOpen, onToggle, user }: SidebarProps) {
  return (
    <div className={`h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 ${isOpen ? 'w-64' : 'w-0 border-0 overflow-hidden'}`}>
      
      {/* Identity Block - Navigates to Profile */}
      <button
        onClick={() => onItemClick('profile')}
        className={`p-6 border-b border-sidebar-border hover:bg-sidebar-accent/30 transition-colors text-left flex items-center gap-4 ${activeItem === 'profile' ? 'bg-sidebar-accent/50' : ''}`}
      >
        <div className="w-12 h-12 bg-primary rounded flex items-center justify-center shadow-[0_0_15px_rgba(var(--primary),0.3)]">
          {getRoleIcon(user?.role)}
        </div>
        <div>
          <h2 className="text-lg tracking-widest uppercase font-bold text-foreground">
            {user?.role || "UNKNOWN"}
          </h2>
          <p className="text-xs font-mono text-primary flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            ACTIVE SESSION
          </p>
        </div>
      </button>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;

            return (
              <li key={item.id}>
                <button
                  onClick={() => onItemClick(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors ${
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground border-l-2 border-primary'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50 border-l-2 border-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium tracking-wide">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border bg-background/30">
        <div className="text-xs font-mono text-muted-foreground flex justify-between items-center">
          <span>{user?.email || "No Email"}</span>
          <LogOutButton onLogout={() => window.location.reload()} />
        </div>
      </div>
    </div>
  );
}

function LogOutButton({ onLogout }: { onLogout: () => void }) {
  return (
    <button onClick={onLogout} className="p-1 hover:text-destructive transition-colors" title="Logout">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
    </button>
  )
}
