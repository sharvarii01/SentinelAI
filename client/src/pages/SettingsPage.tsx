import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Settings,
  Sparkles,
  User,
  Building2,
  Bell,
  SlidersHorizontal,
  Video,
  Palette,
  Languages,
  Shield,
  Server,
  Info,
  HelpCircle,
  Search,
  ArrowLeft,
  ArrowRight,
  X,
  ChevronRight,
  ShieldAlert,
  Cpu,
  Layers,
} from 'lucide-react';
import { UserProfileSettings } from '../components/settings/UserProfileSettings';
import { OrgDetailsSettings } from '../components/settings/OrgDetailsSettings';
import { FeaturesSettings } from '../components/settings/FeaturesSettings';
import { AlertThresholdSettings } from '../components/settings/AlertThresholdSettings';
import { CameraPreferencesSettings } from '../components/settings/CameraPreferencesSettings';
import { NotificationSettings } from '../components/settings/NotificationSettings';
import { ThemeSettings } from '../components/settings/ThemeSettings';
import { LanguageSettings } from '../components/settings/LanguageSettings';
import { SecuritySettings } from '../components/settings/SecuritySettings';
import { SystemInfoSettings } from '../components/settings/SystemInfoSettings';
import { AboutSettings } from '../components/settings/AboutSettings';
import { HelpSupportSettings } from '../components/settings/HelpSupportSettings';
import { cn } from '@/lib/utils';

export type SettingsTabId =
  | 'profile'
  | 'org'
  | 'features'
  | 'thresholds'
  | 'camera'
  | 'notifications'
  | 'theme'
  | 'language'
  | 'security'
  | 'system'
  | 'about'
  | 'support';

interface TabItem {
  id: SettingsTabId;
  label: string;
  shortDesc: string;
  description: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  borderHover: string;
  badge?: string;
  badgeColor?: string;
  tag: string;
}

interface TabGroup {
  groupName: string;
  groupDesc: string;
  tabs: TabItem[];
}

export const SettingsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTabParam = searchParams.get('tab') as SettingsTabId | null;
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const tabGroups: TabGroup[] = useMemo(
    () => [
      {
        groupName: 'Account & Division',
        groupDesc: 'Personnel credentials, division command structure & duty shifts',
        tabs: [
          {
            id: 'profile',
            label: 'User Profile',
            shortDesc: 'Officer credentials & clearance level',
            description: 'Officer name, service badge ID, emergency contacts, HRMS sync & shift assignment.',
            icon: User,
            iconBg: 'bg-blue-50',
            iconColor: 'text-blue-600',
            borderHover: 'hover:border-blue-300 hover:shadow-blue-500/5',
            badge: 'RPF Officer',
            badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
            tag: 'Account',
          },
          {
            id: 'org',
            label: 'Organization Details',
            shortDesc: 'Station HQ & statutory compliance',
            description: 'Indian Railways division, station headquarters, RDSO specification standards & Nodal Officer.',
            icon: Building2,
            iconBg: 'bg-indigo-50',
            iconColor: 'text-indigo-600',
            borderHover: 'hover:border-indigo-300 hover:shadow-indigo-500/5',
            badge: 'NR-DLI-01',
            badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            tag: 'Account',
          },
        ],
      },
      {
        groupName: 'AI & Video Parameters',
        groupDesc: 'Computer vision neural models, alert thresholds & camera streams',
        tabs: [
          {
            id: 'features',
            label: 'Features & AI Modules',
            shortDesc: 'Modular neural detection engines',
            description: 'Modular toggles for YOLOv8 crowd density, unattended baggage, facial recognition & drone dispatch.',
            icon: Sparkles,
            iconBg: 'bg-sky-50',
            iconColor: 'text-sky-600',
            borderHover: 'hover:border-sky-300 hover:shadow-sky-500/5',
            badge: '8 Active Models',
            badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
            tag: 'AI Vision',
          },
          {
            id: 'thresholds',
            label: 'Alert Threshold Settings',
            shortDesc: 'Confidence bounds & sensitivity calibration',
            description: 'AI confidence score bounds, crowd occupancy limits, baggage alarm timeouts & loitering rules.',
            icon: SlidersHorizontal,
            iconBg: 'bg-rose-50',
            iconColor: 'text-rose-600',
            borderHover: 'hover:border-rose-300 hover:shadow-rose-500/5',
            badge: 'Ruleset v3.4',
            badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
            tag: 'AI Vision',
          },
          {
            id: 'camera',
            label: 'Camera Preferences',
            shortDesc: 'Stream resolution & AI HUD overlays',
            description: '4K/1080p stream quality, low-latency RTSP hardware buffers, neural bounding box overlays & Night Vision.',
            icon: Video,
            iconBg: 'bg-cyan-50',
            iconColor: 'text-cyan-600',
            borderHover: 'hover:border-cyan-300 hover:shadow-cyan-500/5',
            badge: '88 Feeds',
            badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
            tag: 'AI Vision',
          },
        ],
      },
      {
        groupName: 'Interface & Alerts',
        groupDesc: 'Notification relays, theme styling & regional Indian localization',
        tabs: [
          {
            id: 'notifications',
            label: 'Notification Settings',
            shortDesc: 'Audio sirens & field WhatsApp relays',
            description: 'Control room sirens, desktop push alerts, emergency SMS dispatch & automated WhatsApp QRT relay.',
            icon: Bell,
            iconBg: 'bg-purple-50',
            iconColor: 'text-purple-600',
            borderHover: 'hover:border-purple-300 hover:shadow-purple-500/5',
            badge: 'Multi-Channel Active',
            badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
            tag: 'Interface',
          },
          {
            id: 'theme',
            label: 'Theme Settings',
            shortDesc: 'Visual modes & high-contrast display',
            description: 'Light, Dark SOC, Cyber Matrix modes, Railway Cobalt brand accents, and layout density preferences.',
            icon: Palette,
            iconBg: 'bg-amber-50',
            iconColor: 'text-amber-600',
            borderHover: 'hover:border-amber-300 hover:shadow-amber-500/5',
            badge: 'Light / Dark / Cyber',
            badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
            tag: 'Interface',
          },
          {
            id: 'language',
            label: 'Language & Localization',
            shortDesc: '8 Indian languages & 24h railway clock',
            description: 'English, Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Punjabi, 24-hr time & bilingual station names.',
            icon: Languages,
            iconBg: 'bg-teal-50',
            iconColor: 'text-teal-700',
            borderHover: 'hover:border-teal-300 hover:shadow-teal-500/5',
            badge: '8 Indian Languages',
            badgeColor: 'bg-teal-50 text-teal-700 border-teal-200',
            tag: 'Interface',
          },
        ],
      },
      {
        groupName: 'Security & Hardware',
        groupDesc: 'RailTel intranet whitelisting, 2FA & edge GPU health telemetry',
        tabs: [
          {
            id: 'security',
            label: 'Security Settings',
            shortDesc: '2FA authentication & session lock',
            description: 'Two-Factor Authentication (2FA), RailTel subnet whitelisting, session timeouts & active device management.',
            icon: Shield,
            iconBg: 'bg-emerald-50',
            iconColor: 'text-emerald-700',
            borderHover: 'hover:border-emerald-300 hover:shadow-emerald-500/5',
            badge: '2FA Active',
            badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            tag: 'Security',
          },
          {
            id: 'system',
            label: 'System Information',
            shortDesc: 'NVIDIA RTX VRAM, RAM & NVMe storage',
            description: 'Edge GPU VRAM utilization, TensorRT latency metrics, NVMe storage RAID array & database cluster SLA.',
            icon: Server,
            iconBg: 'bg-slate-100',
            iconColor: 'text-slate-700',
            borderHover: 'hover:border-slate-400 hover:shadow-slate-500/5',
            badge: '99.98% SLA',
            badgeColor: 'bg-slate-100 text-slate-700 border-slate-300',
            tag: 'Security',
          },
        ],
      },
      {
        groupName: 'Documentation & Support',
        groupDesc: 'Certifications, release changelogs & 24/7 SOC emergency hotline',
        tabs: [
          {
            id: 'about',
            label: 'About SentinelAI',
            shortDesc: 'RDSO specifications & build changelog',
            description: 'Enterprise v4.8.2 build info, RDSO/SPN/TC/106/2020 compliance, CERT-In clearing & version history.',
            icon: Info,
            iconBg: 'bg-blue-50',
            iconColor: 'text-blue-700',
            borderHover: 'hover:border-blue-300 hover:shadow-blue-500/5',
            badge: 'v4.8.2 Enterprise',
            badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
            tag: 'Support',
          },
          {
            id: 'support',
            label: 'Help & Support',
            shortDesc: '24/7 SOC hotline & auto diagnostics',
            description: '24/7 Rail SOC hotline, one-click system hardware diagnostics test, knowledgebase & ticket desk.',
            icon: HelpCircle,
            iconBg: 'bg-violet-50',
            iconColor: 'text-violet-700',
            borderHover: 'hover:border-violet-300 hover:shadow-violet-500/5',
            badge: '24/7 Desk',
            badgeColor: 'bg-violet-50 text-violet-700 border-violet-200',
            tag: 'Support',
          },
        ],
      },
    ],
    []
  );

  const allTabs = useMemo(() => tabGroups.flatMap(g => g.tabs), [tabGroups]);

  // Find active tab item if a tab is open
  const activeTabItem = useMemo(
    () => (activeTabParam ? allTabs.find(t => t.id === activeTabParam) : null),
    [allTabs, activeTabParam]
  );

  const handleOpenTab = (tabId: SettingsTabId) => {
    setSearchParams({ tab: tabId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToDirectory = () => {
    setSearchParams({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter tabs by search query and category filter in the main hub
  const filteredGroups = useMemo(() => {
    return tabGroups
      .map(group => {
        let tabs = group.tabs;
        if (selectedCategory !== 'all') {
          tabs = tabs.filter(t => t.tag.toLowerCase() === selectedCategory.toLowerCase());
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          tabs = tabs.filter(
            t =>
              t.label.toLowerCase().includes(q) ||
              t.shortDesc.toLowerCase().includes(q) ||
              t.description.toLowerCase().includes(q) ||
              (t.badge && t.badge.toLowerCase().includes(q))
          );
        }
        return { ...group, tabs };
      })
      .filter(group => group.tabs.length > 0);
  }, [tabGroups, selectedCategory, searchQuery]);

  const renderActiveComponent = () => {
    switch (activeTabParam) {
      case 'profile':
        return <UserProfileSettings />;
      case 'org':
        return <OrgDetailsSettings />;
      case 'features':
        return <FeaturesSettings />;
      case 'thresholds':
        return <AlertThresholdSettings />;
      case 'camera':
        return <CameraPreferencesSettings />;
      case 'notifications':
        return <NotificationSettings />;
      case 'theme':
        return <ThemeSettings />;
      case 'language':
        return <LanguageSettings />;
      case 'security':
        return <SecuritySettings />;
      case 'system':
        return <SystemInfoSettings />;
      case 'about':
        return <AboutSettings />;
      case 'support':
        return <HelpSupportSettings />;
      default:
        return <UserProfileSettings />;
    }
  };

  // ----------------------------------------------------------------------
  // VIEW 1: INDIVIDUAL SETTINGS DETAIL VIEW
  // ----------------------------------------------------------------------
  if (activeTabParam && activeTabItem) {
    return (
      <div className="w-full space-y-6 pb-20 font-sans animate-in fade-in duration-200">
        {/* SLEEK PROFESSIONAL BACK BUTTON */}
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleBackToDirectory}
            className="h-9 px-4 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 hover:text-blue-600 border-slate-200 shadow-2xs gap-2 rounded-xl transition-all group"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:text-blue-600 group-hover:-translate-x-0.5 transition-all" />
            <span>Back to Settings</span>
          </Button>
        </div>

        {/* FULL WIDTH ACTIVE COMPONENT CONTAINER */}
        <div className="w-full">{renderActiveComponent()}</div>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // VIEW 2: MAIN SETTINGS DIRECTORY / HUB (Spacious, Breathable Grid)
  // ----------------------------------------------------------------------
  return (
    <div className="w-full space-y-8 pb-20 font-sans animate-in fade-in duration-200">
      {/* HERO BANNER CARD */}
      <Card className="p-5 sm:p-6 border-slate-200 shadow-2xs bg-white relative overflow-hidden rounded-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-50/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200/60 text-[11px] font-semibold">
                <Settings className="w-3 h-3 text-blue-600" />
                <span>System Configuration</span>
              </div>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500 font-medium">New Delhi Security Operations Center</span>
            </div>

            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Settings & Operational Preferences
            </h1>

            <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
              Manage personnel credentials, AI computer vision neural thresholds, camera stream parameters, theme
              aesthetics, regional languages, and edge cluster health.
            </p>
          </div>

          {/* SEARCH BAR */}
          <div className="w-full md:w-72 relative shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search all settings & features..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 pr-8 text-xs bg-slate-50/90 border-slate-200 h-9 rounded-xl focus:bg-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* QUICK STATS PILL ROW */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 mt-5 border-t border-slate-100">
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-blue-100/80 text-blue-700 flex items-center justify-center font-bold text-xs">
              12
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-medium block leading-none mb-0.5">Config Modules</span>
              <span className="text-xs font-semibold text-slate-800">All Systems Ready</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-emerald-100/80 text-emerald-700 flex items-center justify-center font-bold text-xs">
              <Cpu className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-medium block leading-none mb-0.5">AI Neural Engines</span>
              <span className="text-xs font-semibold text-slate-800">8 Models Active</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-cyan-100/80 text-cyan-700 flex items-center justify-center font-bold text-xs">
              <Video className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-medium block leading-none mb-0.5">Camera Matrix</span>
              <span className="text-xs font-semibold text-slate-800">88 Feeds Online</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-purple-100/80 text-purple-700 flex items-center justify-center font-bold text-xs">
              <ShieldAlert className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-medium block leading-none mb-0.5">Compliance</span>
              <span className="text-xs font-semibold text-slate-800">RDSO & CERT-In</span>
            </div>
          </div>
        </div>
      </Card>

      {/* CATEGORY FILTER TABS */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'all', label: 'All Settings (12)' },
            { id: 'account', label: 'Account & Division' },
            { id: 'ai vision', label: 'AI & Vision Parameters' },
            { id: 'interface', label: 'Interface & Alerts' },
            { id: 'security', label: 'Security & Hardware' },
            { id: 'support', label: 'Documentation & Support' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                'px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0',
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {searchQuery && (
          <span className="text-xs text-slate-500 font-medium">
            Filtering by: &quot;<strong className="text-slate-800">{searchQuery}</strong>&quot;
          </span>
        )}
      </div>

      {/* CATEGORIZED SETTINGS CARDS DIRECTORY */}
      {filteredGroups.length === 0 ? (
        <Card className="p-12 text-center border-slate-200 shadow-2xs bg-white space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No settings found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No settings module matched &quot;{searchQuery}&quot;. Try checking for spelling or clear the filter.
          </p>
          <Button variant="outline" size="sm" onClick={() => setSearchQuery('')} className="text-xs">
            Clear Search
          </Button>
        </Card>
      ) : (
        <div className="space-y-10">
          {filteredGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="space-y-4">
              {/* GROUP SECTION HEADER */}
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  {group.groupName}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{group.groupDesc}</p>
              </div>

              {/* GROUP CARDS GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {group.tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <Card
                      key={tab.id}
                      onClick={() => handleOpenTab(tab.id)}
                      className={cn(
                        'p-6 border-slate-200/90 shadow-2xs bg-white hover:bg-slate-50/40 rounded-2xl transition-all duration-200 cursor-pointer group flex flex-col justify-between relative overflow-hidden',
                        tab.borderHover
                      )}
                    >
                      <div className="space-y-4">
                        {/* TOP ICON & BADGE ROW */}
                        <div className="flex items-start justify-between gap-3">
                          <div
                            className={cn(
                              'w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-2xs transition-transform group-hover:scale-105 duration-200',
                              tab.iconBg,
                              tab.iconColor
                            )}
                          >
                            <Icon className="w-6 h-6" />
                          </div>

                          {tab.badge && (
                            <Badge
                              variant="outline"
                              className={cn('text-[10px] font-semibold px-2 py-0.5 border', tab.badgeColor)}
                            >
                              {tab.badge}
                            </Badge>
                          )}
                        </div>

                        {/* TITLE & DESCRIPTION */}
                        <div>
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors flex items-center justify-between">
                            <span>{tab.label}</span>
                            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                          </h3>
                          <p className="text-xs font-semibold text-slate-600 mt-1">{tab.shortDesc}</p>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                            {tab.description}
                          </p>
                        </div>
                      </div>

                      {/* BOTTOM ACTION HINT */}
                      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                          <Layers className="w-3 h-3 text-slate-300" />
                          {tab.tag}
                        </span>
                        <span className="font-semibold text-blue-600 group-hover:underline flex items-center gap-1 text-[11px]">
                          Configure
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
