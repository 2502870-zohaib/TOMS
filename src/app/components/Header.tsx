import { Bell, LogOut, Target, Menu } from 'lucide-react';
import { useEffect, useState } from 'react';

interface HeaderProps {
  onToggleSidebar: () => void;
  onLogout?: () => void;
}

export function Header({ onToggleSidebar, onLogout }: HeaderProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6 z-20 shadow-md">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 hover:bg-accent/20 rounded transition-colors text-muted-foreground hover:text-foreground"
          title="Toggle Sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-3">
          <Target className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold tracking-widest uppercase text-foreground">
            TACTICAL OPERATIONS MANAGEMENT SYSTEM
          </h1>
        </div>
        <div className="px-3 py-1 bg-red-500/20 border border-red-500/50 rounded text-xs font-bold text-red-500 tracking-widest uppercase ml-4">
          CLASSIFIED
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Current Time */}
        <div className="text-sm font-mono tracking-wider text-muted-foreground bg-background/50 px-3 py-1.5 rounded border border-border">
          {time.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit',
            hour12: false 
          })} UTC
        </div>

        <div className="h-6 w-px bg-border/50"></div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-muted rounded transition-colors text-muted-foreground hover:text-foreground">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border-2 border-card"></span>
        </button>

        {/* Logout */}
        <button 
          onClick={onLogout}
          className="p-2 hover:bg-destructive/20 text-muted-foreground hover:text-destructive rounded transition-colors flex items-center gap-2" 
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
