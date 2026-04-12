import { Bell, User, LogOut, Target } from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export function Header({ onToggleSidebar }: HeaderProps) {
  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="flex items-center gap-2 px-3 py-2 hover:bg-accent/20 rounded transition-colors border-2 border-accent"
          title="Toggle Sidebar"
        >
          <div className="w-6 h-6 bg-accent rounded flex items-center justify-center">
            <Target className="w-4 h-4 text-accent-foreground" />
          </div>
          <span className="text-sm tracking-wider uppercase">TOMS</span>
        </button>
        <h1 className="text-lg tracking-wide uppercase">Tactical Operations Management System</h1>
        <div className="px-3 py-1 bg-primary/20 border border-primary rounded text-xs text-primary-foreground">
          CLASSIFIED
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Current Time */}
        <div className="text-sm text-muted-foreground">
          {new Date().toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false 
          })} UTC
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-muted rounded transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"></span>
        </button>

        {/* User Menu */}
        <button className="flex items-center gap-2 px-3 py-2 hover:bg-muted rounded transition-colors">
          <User className="w-5 h-5" />
          <span className="text-sm">Commander</span>
        </button>

        {/* Logout */}
        <button className="p-2 hover:bg-muted rounded transition-colors" title="Logout">
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
