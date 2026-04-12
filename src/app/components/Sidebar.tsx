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
  Settings 
} from 'lucide-react';

interface SidebarProps {
  activeItem: string;
  onItemClick: (item: string) => void;
  isOpen: boolean;
  onToggle: () => void;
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

export function Sidebar({ activeItem, onItemClick, isOpen, onToggle }: SidebarProps) {
  return (
    <div className={`h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 ${isOpen ? 'w-64' : 'w-0 border-0'}`}>
      {/* Logo/Title */}
      <button
        onClick={onToggle}
        className={`p-6 border-b border-sidebar-border hover:bg-sidebar-accent/30 transition-colors text-left ${!isOpen && 'hidden'}`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent rounded flex items-center justify-center">
            <Target className="w-6 h-6 text-accent-foreground" />
          </div>
          <div>
            <h2 className="text-sm tracking-wider uppercase">TOMS</h2>
            <p className="text-xs text-muted-foreground">Commander</p>
          </div>
        </div>
      </button>

      {/* Navigation Menu */}
      <nav className={`flex-1 p-4 overflow-y-auto ${!isOpen && 'hidden'}`}>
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
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className={`p-4 border-t border-sidebar-border ${!isOpen && 'hidden'}`}>
        <div className="text-xs text-muted-foreground">
          <p>Commander: J. Mitchell</p>
          <p className="mt-1">Session: Active</p>
        </div>
      </div>
    </div>
  );
}
