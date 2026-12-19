import React, { useState } from 'react';
import { 
  X, Shield, Play, LayoutDashboard, Video, Camera, Bell, 
  Users, Clock, ShieldCheck, FileText, Activity, BookOpen,
  ArrowRight, CheckCircle2, AlertTriangle, AlertCircle, Info, Target
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';

interface OperatorGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OperatorGuideModal: React.FC<OperatorGuideModalProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState('getting-started');

  if (!isOpen) return null;

  const navItems = [
    { id: 'getting-started', label: '1. Getting Started', icon: Play },
    { id: 'dashboard', label: '2. Dashboard', icon: LayoutDashboard },
    { id: 'live-monitoring', label: '3. Live Monitoring', icon: Video },
    { id: 'cameras', label: '4. Cameras', icon: Camera },
    { id: 'alerts', label: '5. Alerts', icon: Bell },
    { id: 'crowd-analytics', label: '6. Crowd Analytics', icon: Users },
    { id: 'timeline', label: '7. Timeline', icon: Clock },
    { id: 'reports', label: '8. Reports', icon: FileText },
    { id: 'incident-resolution', label: '9. Incident Resolution', icon: ShieldCheck },
    { id: 'system-status', label: '10. System Status', icon: Activity },
    { id: 'daily-workflow', label: '11. Daily Workflow', icon: Target },
  ];

  const currentIndex = navItems.findIndex(item => item.id === activeSection);
  const isLastSection = currentIndex === navItems.length - 1;
  const nextSection = !isLastSection ? navItems[currentIndex + 1] : null;

  const handlePrimaryAction = () => {
    if (isLastSection) {
      onClose();
    } else if (nextSection) {
      setActiveSection(nextSection.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-700">
              <Shield className="w-6 h-6" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">SentinelAI Operator Guide</h2>
              <p className="text-sm text-slate-500 font-medium">Monitor. Investigate. Respond.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Body (Sidebar + Content) */}
        <div className="flex-1 flex overflow-hidden bg-white">
          
          {/* Sidebar */}
          <div className="w-64 lg:w-72 border-r border-slate-100 bg-slate-50/50 flex flex-col shrink-0">
            <ScrollArea className="flex-1 px-4 py-6">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">Contents</div>
              <div className="space-y-1">
                {navItems.map((item) => {
                  const isActive = activeSection === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
                        isActive 
                          ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100' 
                          : 'text-slate-600 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 bg-white relative">
            <ScrollArea className="h-full">
              <div className="p-8 md:p-12 max-w-3xl mx-auto">
                {activeSection === 'getting-started' && <GettingStarted />}
                {activeSection === 'dashboard' && <DashboardGuide />}
                {activeSection === 'live-monitoring' && <LiveMonitoringGuide />}
                {activeSection === 'cameras' && <CamerasGuide />}
                {activeSection === 'alerts' && <AlertsGuide />}
                {activeSection === 'crowd-analytics' && <CrowdAnalyticsGuide />}
                {activeSection === 'timeline' && <TimelineGuide />}
                {activeSection === 'reports' && <ReportsGuide />}
                {activeSection === 'incident-resolution' && <IncidentResolutionGuide />}
                {activeSection === 'system-status' && <SystemStatusGuide />}
                {activeSection === 'daily-workflow' && <DailyWorkflowGuide />}
              </div>
            </ScrollArea>
          </div>
        </div>
        
        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500 hidden sm:block">Everything you need to operate SentinelAI's security operations workspace.</div>
          <div className="flex gap-3 w-full sm:w-auto justify-end">
            <button 
              onClick={onClose}
              className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-6 py-2 rounded-lg font-semibold transition-all shadow-sm text-sm"
            >
              Close Guide
            </button>
            <button 
              onClick={handlePrimaryAction}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-lg font-semibold transition-all shadow-sm shadow-blue-600/20 text-sm flex items-center gap-2"
            >
              {isLastSection ? "Got it, let's start" : `Next: ${nextSection?.label.split('. ')[1] || 'Next'}`}
              {!isLastSection && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Section Components ---

const GettingStarted = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Getting Started</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        SentinelAI is a railway security operations platform that brings camera monitoring, AI detection, alerts, crowd analytics, incident investigation, and security reporting into one workspace.
      </p>
    </div>

    <div className="space-y-4">
      <StepCard step="1" title="Sign in" desc="The operator signs in using the provided SentinelAI login credentials." />
      <StepCard step="2" title="Open Dashboard" desc="The Dashboard provides the overall station security situation at a glance." />
      <StepCard step="3" title="Check Live Monitoring" desc="Inspect active camera feeds and real-time AI detections." />
      <StepCard step="4" title="Review Alerts" desc="Security events triggered by AI appear in the Alerts section for review." />
      <StepCard step="5" title="Investigate Incidents" desc="Select an incident to open its complete details and context." />
      <StepCard step="6" title="Resolve" desc="Record the response taken and mark the incident as resolved." />
      <StepCard step="7" title="Review Reports" desc="Reports summarize all station activity and incidents over a given period." />
    </div>

    <div className="mt-10">
      <h4 className="font-bold text-slate-900 mb-4">What Each Module Is For</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ModuleCard title="Dashboard" desc="Overall station security overview" />
        <ModuleCard title="Live Monitoring" desc="Watch active camera feeds" />
        <ModuleCard title="Cameras" desc="Manage and inspect camera fleet" />
        <ModuleCard title="Alerts" desc="Review security events requiring attention" />
        <ModuleCard title="Crowd Analytics" desc="Monitor people density and crowd movement" />
        <ModuleCard title="Timeline" desc="Review historical events by date and hour" />
        <ModuleCard title="Reports" desc="Review and export security summaries" />
        <ModuleCard title="Settings" desc="Configure system and operational settings" />
      </div>
    </div>
  </div>
);

const DashboardGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Dashboard</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        The Dashboard is the main security command center. It provides an immediate overview of your station's security posture.
      </p>
    </div>

    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="bg-slate-50/50 pb-4 border-b border-slate-100">
        <CardTitle className="text-base font-semibold">Key Metrics Explained</CardTitle>
      </CardHeader>
      <CardContent className="p-0 divide-y divide-slate-100">
        <MetricRow title="Total Cameras" desc="Total cameras configured for the station." />
        <MetricRow title="Online Cameras" desc="Cameras currently reporting as online." />
        <MetricRow title="People Detected" desc="Current people count reported by the AI monitoring pipeline." />
        <MetricRow title="Active Alerts" desc="Security alerts that still require attention." />
        <MetricRow title="Critical Incidents" desc="High-priority security incidents." />
        <MetricRow title="Staff On Duty" desc="Officers currently assigned to the active shift." />
      </CardContent>
    </Card>

    <div className="space-y-6">
      <h4 className="font-bold text-slate-900">Dashboard Panels</h4>
      <div className="grid gap-3">
        <InfoBlock title="Crowd Flow & Headcount" desc="Shows how people movement changes throughout the day." />
        <InfoBlock title="Alert Category Breakdown" desc="Shows the types of active security alerts." />
        <InfoBlock title="Recent Security Incidents" desc="Shows the latest incidents requiring operator attention." />
        <InfoBlock title="Incident Timeline" desc="Shows chronological security events." />
        <InfoBlock title="Camera Fleet Health" desc="Shows camera health and connectivity." />
        <InfoBlock title="System Health" desc="Shows operational health of the SentinelAI environment." />
      </div>
    </div>

    <Card className="bg-blue-50/50 border-blue-200 shadow-sm mt-8">
      <CardContent className="p-6">
        <h4 className="font-bold text-blue-900 flex items-center gap-2 mb-4">
          <CheckCircle2 className="w-5 h-5 text-blue-600" />
          Recommended Workflow: When opening the Dashboard
        </h4>
        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 font-medium">
          <li>Check System Status.</li>
          <li>Check Active Alerts.</li>
          <li>Check Critical Incidents.</li>
          <li>Review People Detected / Crowd status.</li>
          <li>Check camera availability.</li>
          <li>Open important incidents.</li>
          <li>Take action where required.</li>
        </ol>
      </CardContent>
    </Card>
  </div>
);

const LiveMonitoringGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Live Monitoring</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        Live Monitoring is where operators inspect active camera feeds and real-time AI detections overlaying the video stream.
      </p>
    </div>

    <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
      <h4 className="font-semibold text-slate-900 mb-4">What to do here</h4>
      <ol className="space-y-3">
        <OrderedStep num="1" text="Select a camera." />
        <OrderedStep num="2" text="Observe the video feed." />
        <OrderedStep num="3" text="Check camera status." />
        <OrderedStep num="4" text="Watch AI detection information." />
        <OrderedStep num="5" text="Monitor people/object counts." />
        <OrderedStep num="6" text="Inspect any detected security event." />
        <OrderedStep num="7" text="Open the related incident when required." />
      </ol>
    </div>

    <div>
      <h4 className="font-bold text-slate-900 mb-4">Camera Status Indicators</h4>
      <div className="grid gap-3">
        <StatusBlock status="ONLINE" badgeColor="bg-emerald-100 text-emerald-700" desc="Camera is available." />
        <StatusBlock status="OFFLINE" badgeColor="bg-slate-100 text-slate-700" desc="Camera is unavailable." />
        <StatusBlock status="DEGRADED" badgeColor="bg-amber-100 text-amber-700" desc="Camera is connected but experiencing problems." />
        <StatusBlock status="PROCESSING" badgeColor="bg-blue-100 text-blue-700" desc="AI processing is active." />
      </div>
    </div>
  </div>
);

const CamerasGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Cameras</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        The Cameras page is used to manage and inspect the station's entire camera fleet.
      </p>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      <InfoBlock title="Search" desc="Find a camera quickly by name or ID." />
      <InfoBlock title="Status filter" desc="Filter cameras by their operational state." />
      <InfoBlock title="Camera details" desc="View location, zone, health, FPS, latency, and stream information where available." />
      <InfoBlock title="Camera health" desc="Identify cameras that need maintenance or attention." />
    </div>

    <Card className="border-slate-200 shadow-sm bg-slate-50/50 mt-8">
      <CardContent className="p-6">
        <h4 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Info className="w-5 h-5 text-slate-500" />
          When selecting a camera, look for:
        </h4>
        <ul className="space-y-3 text-sm text-slate-700">
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Is the camera online?</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Is the stream available?</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Is FPS normal?</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Is latency acceptable?</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Is the camera reporting recent telemetry?</li>
        </ul>
      </CardContent>
    </Card>
  </div>
);

const AlertsGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Alerts</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        Alerts are security events that require operator attention.
      </p>
    </div>

    <div>
      <h4 className="font-bold text-slate-900 mb-4">The Alert Workflow</h4>
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
        Detection <ArrowRight className="w-4 h-4 text-slate-400" />
        Alert <ArrowRight className="w-4 h-4 text-slate-400" />
        Operator review <ArrowRight className="w-4 h-4 text-slate-400" />
        Acknowledge <ArrowRight className="w-4 h-4 text-slate-400" />
        Investigate <ArrowRight className="w-4 h-4 text-slate-400" />
        Resolve
      </div>
    </div>

    <div>
      <h4 className="font-bold text-slate-900 mb-3">Filters Available</h4>
      <div className="flex flex-wrap gap-2 mb-8">
        <Badge variant="outline" className="text-slate-600 bg-white">Search</Badge>
        <Badge variant="outline" className="text-slate-600 bg-white">Severity</Badge>
        <Badge variant="outline" className="text-slate-600 bg-white">Status</Badge>
        <Badge variant="outline" className="text-slate-600 bg-white">Camera</Badge>
        <Badge variant="outline" className="text-slate-600 bg-white">Date</Badge>
      </div>

      <h4 className="font-bold text-slate-900 mb-4">Severity Levels</h4>
      <div className="grid gap-3">
        <StatusBlock status="CRITICAL" badgeColor="bg-rose-100 text-rose-700 border border-rose-200" desc="Immediate attention required." />
        <StatusBlock status="HIGH" badgeColor="bg-orange-100 text-orange-700 border border-orange-200" desc="Important security event requiring investigation." />
        <StatusBlock status="MEDIUM" badgeColor="bg-amber-100 text-amber-700 border border-amber-200" desc="Requires review but is less urgent." />
        <StatusBlock status="LOW" badgeColor="bg-slate-100 text-slate-700 border border-slate-200" desc="Informational or lower-priority event." />
      </div>
    </div>
  </div>
);

const CrowdAnalyticsGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Crowd Analytics</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        Crowd Analytics helps operators understand people density and movement across the station.
      </p>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      <InfoBlock title="Total People Detected" desc="Current people detected by the monitoring system." />
      <InfoBlock title="Peak Crowd Time" desc="Time at which the highest crowd level was recorded." />
      <InfoBlock title="Peak Crowd Count" desc="Highest recorded people count." />
      <InfoBlock title="Most Crowded Platform" desc="Platform with the highest observed crowd level." />
      <InfoBlock title="Hourly Crowd Flow" desc="Shows crowd changes over time." />
      <InfoBlock title="Platform Breakdown" desc="Compares crowd levels between station zones/platforms." />
      <InfoBlock title="Crowd Alerts" desc="Highlights situations where configured crowd thresholds are exceeded." />
    </div>

    <Card className="bg-slate-50 border-slate-200 shadow-sm mt-8">
      <CardContent className="p-6">
        <h4 className="font-bold text-slate-900 mb-4">How to use it</h4>
        <ol className="space-y-3">
          <OrderedStep num="1" text="Check current crowd level." />
          <OrderedStep num="2" text="Identify the busiest zone." />
          <OrderedStep num="3" text="Check the peak period." />
          <OrderedStep num="4" text="Look for crowd alerts." />
          <OrderedStep num="5" text="Open related incidents when necessary." />
        </ol>
      </CardContent>
    </Card>
  </div>
);

const TimelineGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Security Timeline</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        Select a date to view security events recorded on that day. Events are grouped by hour so operators can quickly understand what happened and when.
      </p>
    </div>

    <div>
      <h4 className="font-bold text-slate-900 mb-4">The Timeline Workflow</h4>
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
        Calendar <ArrowRight className="w-4 h-4 text-slate-400" />
        Select Date <ArrowRight className="w-4 h-4 text-slate-400" />
        Hourly Events <ArrowRight className="w-4 h-4 text-slate-400" />
        Select Incident <ArrowRight className="w-4 h-4 text-slate-400" />
        Incident Details <ArrowRight className="w-4 h-4 text-slate-400" />
        Investigate <ArrowRight className="w-4 h-4 text-slate-400" />
        Resolve
      </div>
    </div>

    <Card className="border-slate-200 shadow-sm mt-8">
      <CardHeader className="bg-slate-50/50 pb-4 border-b border-slate-100">
        <CardTitle className="text-base font-semibold">When selecting an incident, you can review:</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <ul className="grid grid-cols-2 gap-y-3 gap-x-6 text-sm text-slate-700">
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> incident name</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> time</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> camera</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> location</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> severity</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> status</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> detection details</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> event history</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> response</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> resolution</li>
        </ul>
      </CardContent>
    </Card>
  </div>
);

const ReportsGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Reports</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        Reports provide a summary of security activity for operational review and handover.
      </p>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      <InfoBlock title="Security Report" desc="Overall incident and security posture." />
      <InfoBlock title="Daily Report" desc="What happened during the selected day." />
      <InfoBlock title="Crowd Report" desc="People counts, peak periods and crowd activity." />
      <InfoBlock title="Camera Report" desc="Camera availability and health." />
      <InfoBlock title="Incident Report" desc="Detailed incident records." />
      <InfoBlock title="Shift Report" desc="Shift activity, incidents and pending work." />
      <InfoBlock title="Generated Reports" desc="Previously generated reports." />
    </div>

    <Card className="bg-slate-50 border-slate-200 shadow-sm mt-8">
      <CardContent className="p-6">
        <h4 className="font-bold text-slate-900 mb-4">How to use Reports</h4>
        <ol className="space-y-3">
          <OrderedStep num="1" text="Select the required report." />
          <OrderedStep num="2" text="Choose the relevant date/range." />
          <OrderedStep num="3" text="Review the summary." />
          <OrderedStep num="4" text="Inspect important incidents." />
          <OrderedStep num="5" text="View detailed information if required." />
          <OrderedStep num="6" text="Export the report when needed." />
        </ol>
      </CardContent>
    </Card>

    <div>
      <h4 className="font-bold text-slate-900 mb-3">Available Actions</h4>
      <div className="flex flex-wrap gap-2">
        <Badge variant="outline" className="bg-white">View Report</Badge>
        <Badge variant="outline" className="bg-white">Download PDF</Badge>
        <Badge variant="outline" className="bg-white">Export CSV/Excel</Badge>
      </div>
    </div>
  </div>
);

const IncidentResolutionGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Resolving an Incident</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        When an incident is confirmed and handled, follow this procedure to resolve it in the system.
      </p>
    </div>

    <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
      <ol className="space-y-4">
        <OrderedStep num="1" text="Open the incident." />
        <OrderedStep num="2" text="Review all available information." />
        <OrderedStep num="3" text="Acknowledge it if required." />
        <OrderedStep num="4" text="Assign or confirm the responding officer." />
        <OrderedStep num="5" text="Record the action taken." />
        <OrderedStep num="6" text="Add resolution notes." />
        <OrderedStep num="7" text="Resolve the incident." />
      </ol>
    </div>

    <Separator />

    <div>
      <h4 className="font-bold text-slate-900 mb-6">Opening an Alert (The Incident Dossier)</h4>
      <p className="text-slate-600 text-sm leading-relaxed mb-6">
        The incident dossier provides the complete context needed to investigate the event. It displays:
      </p>
      <div className="flex flex-wrap gap-2 mb-8">
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Alert ID</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Incident ID</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Time</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Camera</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Location</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Severity</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Status</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Detection type</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">AI confidence</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Description</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Event history</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Assigned officer</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Response info</Badge>
        <Badge variant="outline" className="bg-white font-normal text-slate-600">Resolution info</Badge>
      </div>
      
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <h5 className="font-bold text-slate-900 mb-4">What should the operator do?</h5>
        <ul className="space-y-3 text-sm text-slate-700">
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Verify the camera/location.</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Review the detection.</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Check severity.</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Review event history.</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Acknowledge the alert.</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Assign/investigate when required.</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Record the action taken.</li>
          <li className="flex gap-3"><div className="mt-1 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"/> Resolve when the incident is closed.</li>
        </ul>
      </div>
    </div>

    <Separator />

    <div>
      <h4 className="font-bold text-slate-900 mb-4">What happens afterward?</h4>
      <div className="grid gap-4 sm:grid-cols-2">
        <EffectBlock target="Incident status" result="Resolved" />
        <EffectBlock target="Alert status" result="Resolved" />
        <EffectBlock target="Timeline" result="Resolution event added" />
        <EffectBlock target="Reports" result="Statistics updated" />
        <EffectBlock target="Dashboard" result="Active incident count updated" />
      </div>
    </div>
  </div>
);

const SystemStatusGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">System Status</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        Use System Status to determine whether a problem is caused by a camera, AI processing service, backend, database, or another part of the platform.
      </p>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      <InfoBlock title="Backend" desc="Application API availability." />
      <InfoBlock title="Database" desc="Database connectivity." />
      <InfoBlock title="AI Service" desc="AI processing service status." />
      <InfoBlock title="Camera connectivity" desc="Current camera health." />
      <InfoBlock title="Processing telemetry" desc="AI processing metrics." />
    </div>
  </div>
);

const DailyWorkflowGuide = () => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div>
      <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Recommended Daily Workflow</h3>
      <p className="text-slate-600 text-base leading-relaxed">
        Follow this standard procedure for effective security operations during your shift.
      </p>
    </div>

    <div className="bg-slate-900 text-white rounded-2xl p-8 shadow-lg">
      <div className="flex flex-col gap-1 max-w-sm mx-auto">
        <WorkflowStep text="START SHIFT" isTerminal />
        <WorkflowArrow />
        <WorkflowStep text="Check System Status" />
        <WorkflowArrow />
        <WorkflowStep text="Review Dashboard" />
        <WorkflowArrow />
        <WorkflowStep text="Check Critical Alerts" />
        <WorkflowArrow />
        <WorkflowStep text="Review Live Cameras" />
        <WorkflowArrow />
        <WorkflowStep text="Monitor Crowd Analytics" />
        <WorkflowArrow />
        <WorkflowStep text="Investigate Active Incidents" />
        <WorkflowArrow />
        <WorkflowStep text="Resolve Completed Incidents" />
        <WorkflowArrow />
        <WorkflowStep text="Review Timeline" />
        <WorkflowArrow />
        <WorkflowStep text="Generate / Review Shift Report" />
        <WorkflowArrow />
        <WorkflowStep text="HANDOVER" isTerminal />
      </div>
    </div>
  </div>
);

// --- Helpers ---

const StepCard = ({ step, title, desc }: { step: string, title: string, desc: string }) => (
  <div className="flex gap-4 p-4 rounded-xl border border-slate-100 bg-white shadow-sm">
    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-sm">
      {step}
    </div>
    <div>
      <h5 className="font-bold text-slate-900">{title}</h5>
      <p className="text-sm text-slate-600 mt-1">{desc}</p>
    </div>
  </div>
);

const ModuleCard = ({ title, desc }: { title: string, desc: string }) => (
  <div className="p-4 rounded-xl border border-slate-100 bg-slate-50">
    <h5 className="font-semibold text-slate-900 text-sm mb-1">{title}</h5>
    <p className="text-xs text-slate-500">{desc}</p>
  </div>
);

const MetricRow = ({ title, desc }: { title: string, desc: string }) => (
  <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 hover:bg-slate-50/50 transition-colors">
    <div className="font-semibold text-slate-900 text-sm sm:w-1/3 shrink-0">{title}</div>
    <div className="text-sm text-slate-600 flex-1">{desc}</div>
  </div>
);

const InfoBlock = ({ title, desc }: { title: string, desc: string }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
    <div className="font-semibold text-slate-900 text-sm mb-1">{title}</div>
    <div className="text-sm text-slate-600 leading-relaxed">{desc}</div>
  </div>
);

const StatusBlock = ({ status, badgeColor, desc }: { status: string, badgeColor: string, desc: string }) => (
  <div className="flex items-center gap-4 bg-white border border-slate-100 p-3 rounded-lg shadow-sm">
    <Badge className={`w-28 justify-center shrink-0 ${badgeColor}`} variant="secondary">{status}</Badge>
    <span className="text-sm text-slate-600">{desc}</span>
  </div>
);

const OrderedStep = ({ num, text }: { num: string, text: string }) => (
  <li className="flex gap-3 text-slate-700 text-sm font-medium">
    <div className="w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0 text-xs font-bold text-slate-700">
      {num}
    </div>
    <span className="mt-0.5">{text}</span>
  </li>
);

const EffectBlock = ({ target, result }: { target: string, result: string }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-1 shadow-sm">
    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{target}</span>
    <div className="text-sm font-medium text-slate-900 flex items-center gap-2">
      <ArrowRight className="w-4 h-4 text-slate-400" /> {result}
    </div>
  </div>
);

const WorkflowStep = ({ text, isTerminal }: { text: string, isTerminal?: boolean }) => (
  <div className={`px-4 py-3 rounded-lg text-center text-sm font-bold shadow-sm ${isTerminal ? 'bg-blue-600 text-white' : 'bg-slate-800 border border-slate-700 text-slate-200'}`}>
    {text}
  </div>
);

const WorkflowArrow = () => (
  <div className="flex justify-center py-1 text-slate-600">
    <ArrowRight className="w-4 h-4 rotate-90" />
  </div>
);
