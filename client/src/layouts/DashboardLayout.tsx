import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { Navbar } from '../components/layout/Navbar';
import { cn } from '../lib/utils';
import type { RailwayStatus, RecentAlert } from '../types/dashboard.types';

interface DashboardLayoutProps {
  railwayStatus?: RailwayStatus;
  alerts?: RecentAlert[];
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  railwayStatus,
  alerts,
}) => {
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sentinel_sidebar_pinned');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isExpanded = isPinned || isHovered;

  const handleTogglePin = () => {
    setIsPinned((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sentinel_sidebar_pinned', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex font-sans antialiased overflow-x-hidden">
      {/* Desktop Fixed Sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          isPinned={isPinned}
          isExpanded={isExpanded}
          onTogglePin={handleTogglePin}
          onMouseEnter={() => !isPinned && setIsHovered(true)}
          onMouseLeave={() => !isPinned && setIsHovered(false)}
        />
      </div>

      {/* Mobile Sidebar Overlay Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed top-0 bottom-0 left-0 w-[272px] z-50">
            <Sidebar
              isPinned={true}
              isExpanded={true}
              onTogglePin={() => setIsMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        isSidebarCollapsed={!isExpanded}
        onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        railwayStatus={railwayStatus}
        alerts={alerts}
      />

      {/* Main Content Area */}
      <main
        className={cn(
          'flex-1 min-h-screen pt-[70px] transition-all duration-300 ease-in-out flex flex-col min-w-0 w-full',
          isExpanded ? 'lg:pl-[272px]' : 'lg:pl-[74px]'
        )}
      >
        <div className="flex-1 px-6 lg:px-8 py-6 w-full min-w-0">
          <Outlet />
        </div>

        {/* Clean Light SaaS Footer */}
        <footer className="px-6 lg:px-8 py-4 border-t border-slate-200 bg-white text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0F172A]">SentinelAI SOC</span>
            <span>·</span>
            <span>v2.4 Enterprise</span>
            <span>·</span>
            <span className="text-emerald-600 font-medium">All Systems Operational</span>
          </div>
          <div className="text-[11px] text-[#94A3B8]">
            Indian Railways · Railway Protection Force (RPF) Intelligent Surveillance
          </div>
        </footer>
      </main>
    </div>
  );
};
