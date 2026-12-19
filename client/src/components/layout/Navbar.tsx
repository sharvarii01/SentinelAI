import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Clock,
  Menu,
  AlertTriangle,
  Camera,
  Users,
  Shield,
  LogOut,
  Settings,
  FileText,
  Radio,
  ChevronDown,
} from 'lucide-react';
import { cn, formatDate, formatTime } from '@/lib/utils';
import type { RailwayStatus, RecentAlert } from '../../types/dashboard.types';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import toast from 'react-hot-toast';

interface NavbarProps {
  isSidebarCollapsed: boolean;
  onMobileMenuToggle?: () => void;
  railwayStatus?: RailwayStatus;
  alerts?: RecentAlert[];
  className?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  isSidebarCollapsed,
  onMobileMenuToggle,
  className,
}) => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  // Live real-time clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCommandOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const handleCommandSelect = (path: string) => {
    setIsCommandOpen(false);
    navigate(path);
  };

  const handleSignOut = () => {
    toast.success('Signed out of terminal session');
    navigate('/login');
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 right-0 z-30 h-[70px] bg-white/95 backdrop-blur-md border-b border-slate-200/90 transition-all duration-300 flex items-center px-6 lg:px-8 justify-between select-none shadow-2xs',
          isSidebarCollapsed ? 'left-0 lg:left-[74px]' : 'left-0 lg:left-[272px]',
          className
        )}
      >
        {/* Left Section: Mobile Menu & Search Input */}
        <div className="flex items-center gap-3.5 flex-1 max-w-sm lg:max-w-md">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onMobileMenuToggle}
            className="lg:hidden h-9 w-9 text-slate-600 hover:text-slate-900 rounded-xl"
            aria-label="Toggle Navigation Menu"
          >
            <Menu className="w-4.5 h-4.5" />
          </Button>

          {/* Clean Enterprise Search Trigger Bar */}
          <button
            onClick={() => setIsCommandOpen(true)}
            className="w-full hidden sm:flex items-center px-3.5 py-2 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:bg-slate-100/90 hover:border-slate-300 text-xs text-slate-500 transition-all shadow-2xs cursor-pointer group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Search className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
              <span className="font-normal text-slate-500 text-[13px] truncate">
                Search cameras, alerts, platforms...
              </span>
            </div>
          </button>
        </div>

        {/* Right Section: Telemetry, Notifications & Commander Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Live Operations Clock */}
          <div className="hidden md:flex items-center gap-2 bg-slate-50/90 border border-slate-200/80 px-3.5 py-1.5 rounded-xl text-xs font-mono text-slate-600 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-700 font-medium">{formatDate(currentTime)}</span>
            <span className="text-slate-300">·</span>
            <span className="font-bold text-slate-900">{formatTime(currentTime)}</span>
            <span className="text-[10px] text-slate-400 font-sans font-semibold">IST</span>
          </div>

          {/* User Profile Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl hover:bg-slate-100/90 border border-transparent hover:border-slate-200/70 transition-all cursor-pointer outline-none group shadow-2xs">
                <Avatar className="w-8 h-8 ring-2 ring-blue-100">
                  <AvatarFallback className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold text-xs shadow-2xs">
                    RK
                  </AvatarFallback>
                </Avatar>
                <div className="text-left hidden lg:block">
                  <div className="text-xs font-bold text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
                    Insp. R. K. Sharma
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium leading-none mt-0.5">
                    RPF Shift Commander
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition-colors hidden lg:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-58 shadow-2xl rounded-2xl border-slate-200 p-1.5">
              <DropdownMenuLabel className="font-normal p-2.5 pb-2">
                <div className="flex flex-col space-y-1">
                  <p className="text-xs font-bold text-slate-900 leading-none">
                    Inspector R. K. Sharma (RPF)
                  </p>
                  <p className="text-[11px] text-slate-500 leading-none">
                    r.sharma@railnet.gov.in
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate('/dashboard')}
                className="cursor-pointer text-xs rounded-lg py-2"
              >
                <Shield className="mr-2 h-4 w-4 text-blue-600" />
                <span>Station SOC Status</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigate('/reports')}
                className="cursor-pointer text-xs rounded-lg py-2"
              >
                <FileText className="mr-2 h-4 w-4 text-slate-500" />
                <span>Shift Handover Log</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigate('/settings')}
                className="cursor-pointer text-xs rounded-lg py-2"
              >
                <Settings className="mr-2 h-4 w-4 text-slate-500" />
                <span>Settings & Thresholds</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleSignOut}
                className="cursor-pointer text-red-600 focus:text-red-600 text-xs rounded-lg py-2"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign Out of Terminal</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Global Command Palette Dialog */}
      <CommandDialog open={isCommandOpen} onOpenChange={setIsCommandOpen}>
        <CommandInput placeholder="Type a command, camera, or module name..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigation Modules">
            <CommandItem onSelect={() => handleCommandSelect('/dashboard')}>
              <Shield className="mr-2 h-4 w-4 text-blue-600" />
              <span>Dashboard Overview</span>
            </CommandItem>
            <CommandItem onSelect={() => handleCommandSelect('/live-monitoring')}>
              <Radio className="mr-2 h-4 w-4 text-emerald-600" />
              <span>Live Surveillance Matrix</span>
            </CommandItem>
            <CommandItem onSelect={() => handleCommandSelect('/cameras')}>
              <Camera className="mr-2 h-4 w-4 text-slate-600" />
              <span>Camera Fleet Management</span>
            </CommandItem>
            <CommandItem onSelect={() => handleCommandSelect('/alerts')}>
              <AlertTriangle className="mr-2 h-4 w-4 text-amber-600" />
              <span>Active Security Alerts</span>
            </CommandItem>
            <CommandItem onSelect={() => handleCommandSelect('/crowd-analytics')}>
              <Users className="mr-2 h-4 w-4 text-purple-600" />
              <span>Crowd Density Heatmaps</span>
            </CommandItem>
            <CommandItem onSelect={() => handleCommandSelect('/timeline')}>
              <Clock className="mr-2 h-4 w-4 text-slate-600" />
              <span>Incident Audit Timeline</span>
            </CommandItem>
            <CommandItem onSelect={() => handleCommandSelect('/reports')}>
              <FileText className="mr-2 h-4 w-4 text-slate-600" />
              <span>Compliance & Shift Reports</span>
            </CommandItem>
            <CommandItem onSelect={() => handleCommandSelect('/settings')}>
              <Settings className="mr-2 h-4 w-4 text-slate-600" />
              <span>System & AI Settings</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Quick Security Actions">
            <CommandItem onSelect={() => handleCommandSelect('/alerts')}>
              <AlertTriangle className="mr-2 h-4 w-4 text-red-600" />
              <span>Review 4 Critical Incidents</span>
            </CommandItem>
            <CommandItem onSelect={() => handleCommandSelect('/live-monitoring')}>
              <Camera className="mr-2 h-4 w-4 text-blue-600" />
              <span>Switch to Multi-grid Camera Wall</span>
            </CommandItem>
            <CommandItem onSelect={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4 text-red-600" />
              <span className="text-red-600 font-medium">Sign Out of Terminal</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
};
