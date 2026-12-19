import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Video,
  Camera,
  BellRing,
  Users,
  History,
  FileText,
  Settings,
  Pin,
  PinOff,
  Shield,
  Radio,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface SidebarProps {
  isPinned: boolean;
  isExpanded: boolean;
  onTogglePin: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  className?: string;
}

interface NavItem {
  name: string;
  path: string;
  icon: React.ElementType;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: 'OVERVIEW',
    items: [
      {
        name: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
      },
      {
        name: 'Live Monitoring',
        path: '/live-monitoring',
        icon: Video,
      },
    ],
  },
  {
    title: 'MONITORING & AI',
    items: [
      {
        name: 'Camera Management',
        path: '/cameras',
        icon: Camera,
      },
      {
        name: 'Alerts',
        path: '/alerts',
        icon: BellRing,
      },
      {
        name: 'Crowd Analytics',
        path: '/crowd-analytics',
        icon: Users,
      },
    ],
  },
  {
    title: 'REPORTS & AUDIT',
    items: [
      {
        name: 'Timeline',
        path: '/timeline',
        icon: History,
      },
      {
        name: 'Reports',
        path: '/reports',
        icon: FileText,
      },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      {
        name: 'Settings',
        path: '/settings',
        icon: Settings,
      },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isPinned,
  isExpanded,
  onTogglePin,
  onMouseEnter,
  onMouseLeave,
  className,
}) => {
  return (
    <aside
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'fixed top-0 left-0 bottom-0 bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-300 ease-in-out select-none overflow-hidden z-40',
        isExpanded ? 'w-[272px]' : 'w-[74px]',
        className
      )}
    >
      {/* Top Header & Navigation Section */}
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Logo, Station Brand & Lock/Pin Action */}
        <div
          className={cn(
            'h-[70px] border-b border-slate-200/90 flex items-center px-4.5 transition-all shrink-0 bg-white',
            isExpanded ? 'justify-between' : 'justify-center'
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            {/* Shield Emblem */}
            <div
              className={cn(
                'rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center text-white shrink-0 shadow-xs shadow-blue-500/20 transition-all',
                isExpanded ? 'w-9 h-9' : 'w-10 h-10'
              )}
            >
              <Shield className="w-5 h-5 fill-white/20" />
            </div>

            {/* Logo Text & Brand Meta */}
            {isExpanded && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-[16px] tracking-tight text-slate-900 leading-none">
                    Sentinel<span className="text-blue-600">AI</span>
                  </span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80 leading-none">
                    SOC
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium truncate mt-1 leading-none">
                  Indian Railways · NDLS
                </p>
              </div>
            )}
          </div>

          {/* Lock / Pin Toggle Button */}
          {isExpanded && (
            <button
              onClick={onTogglePin}
              className={cn(
                'p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100/90',
                isPinned && 'text-blue-600 bg-blue-50/90 hover:bg-blue-100/90'
              )}
              title={
                isPinned
                  ? 'Sidebar is Pinned (Click to unpin and auto-collapse)'
                  : 'Sidebar is Unpinned (Click to lock/pin expanded)'
              }
              aria-label="Toggle Sidebar Pin"
            >
              {isPinned ? (
                <Pin className="w-4 h-4 fill-blue-600 text-blue-600 transition-transform" />
              ) : (
                <PinOff className="w-4 h-4 text-slate-400 hover:text-slate-600 transition-transform" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav
          className={cn(
            'flex-1 overflow-y-auto overflow-x-hidden transition-all',
            isExpanded ? 'p-3 space-y-4' : 'p-2 space-y-2'
          )}
        >
          {navSections.map((section, sectionIdx) => (
            <div key={section.title} className="space-y-1">
              {isExpanded ? (
                <div className="px-3 py-1 text-[9.5px] font-bold tracking-wider text-slate-400 uppercase">
                  {section.title}
                </div>
              ) : sectionIdx > 0 ? (
                <div className="my-1.5 border-t border-slate-100 w-8 mx-auto" />
              ) : null}

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      title={item.name}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center transition-all duration-150 group select-none',
                          isExpanded
                            ? 'gap-3 px-3 py-2.5 rounded-xl text-xs font-medium'
                            : 'justify-center w-11 h-11 mx-auto rounded-xl',
                          isActive
                            ? 'bg-blue-600 text-white font-semibold shadow-xs shadow-blue-500/25'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={cn(
                              'shrink-0 transition-transform duration-150 group-hover:scale-110',
                              isExpanded ? 'w-4 h-4' : 'w-5 h-5',
                              isActive
                                ? 'text-white'
                                : 'text-slate-500 group-hover:text-blue-600'
                            )}
                          />
                          {isExpanded && (
                            <span className="truncate flex-1 font-medium text-xs">
                              {item.name}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Section: Station Status */}
      {isExpanded ? (
        <div className="border-t border-slate-200 bg-slate-50/70 p-3 shrink-0">
          <div className="p-3 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-xs font-bold text-slate-800 truncate">NDLS Station Hub</span>
              </div>
              <Badge
                variant="outline"
                className="text-[9px] font-bold bg-emerald-50 text-emerald-700 border-emerald-200 px-1.5 py-0"
              >
                Live
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              Surveillance on Platforms 1–16
            </p>
          </div>
        </div>
      ) : (
        <div className="border-t border-slate-200 bg-slate-50/70 p-2 shrink-0 flex flex-col items-center">
          <div
            title="NDLS Live Station Hub"
            className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-600 cursor-default shadow-2xs hover:border-slate-300"
          >
            <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
          </div>
        </div>
      )}
    </aside>
  );
};
