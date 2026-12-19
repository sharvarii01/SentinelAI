import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, TrainFront, Video, Users, Shield, BarChart2, 
  Lock, Clock, ShieldCheck, Info, X, Activity, Settings, Bell, FileText, Camera, CheckCircle2, BookOpen
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { OperatorGuideModal } from '../components/OperatorGuideModal';
export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="h-screen w-screen overflow-hidden bg-white text-slate-900 font-sans flex flex-col relative">
      {/* Header */}
      <header className="px-8 py-5 flex items-center justify-between w-full mx-auto max-w-[1280px] shrink-0">
        <div className="flex items-center gap-3">
          {/* Custom Logo (Shield + Train) */}
          <div className="relative flex items-center justify-center">
            <Shield className="w-9 h-9 text-blue-600" strokeWidth={2} />
            <TrainFront className="w-[14px] h-[14px] text-blue-600 absolute mt-[2px]" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col">
            <span className="text-[18px] font-bold leading-tight tracking-tight text-slate-900">SentinelAI</span>
            <span className="text-[10px] text-slate-500 font-medium tracking-wide">Railway Security Intelligence</span>
          </div>
        </div>
        
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center w-full px-8 lg:px-0 max-w-[1280px] mx-auto min-h-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 w-full relative items-center">
          
          {/* Left Side */}
          <div className="w-full lg:pr-24">
            <p className="text-blue-600 font-bold text-[10px] tracking-[0.2em] uppercase mb-4">
              Protecting People. Securing Infrastructure.
            </p>
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-5">
              Intelligent Security.<br />
              <span className="text-blue-600">Safer Railways.</span>
            </h1>
            <p className="text-[15px] text-slate-500 mb-8 leading-[1.6]">
              SentinelAI unifies real-time surveillance, AI-powered detection, crowd intelligence, and incident management into a single, intuitive platform for modern railway security operations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <Button 
                onClick={() => navigate('/login')}
                className="h-12 px-6 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 text-sm whitespace-nowrap flex items-center gap-2 transition-all"
              >
                Login to SentinelAI <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              <Button 
                type="button"
                variant="outline" 
                onClick={() => navigate('/how-it-works')}
                className="h-12 px-6 rounded-xl font-semibold border-slate-200 text-slate-700 hover:bg-slate-50 text-sm whitespace-nowrap flex items-center gap-2 transition-all"
              >
                <BookOpen className="w-4 h-4" />
                How SentinelAI Works
              </Button>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="h-12 px-4 bg-transparent hover:bg-slate-50 text-slate-500 hover:text-slate-700 rounded-xl font-semibold flex items-center gap-2 transition-all text-sm whitespace-nowrap"
              >
                <Info className="w-4 h-4" /> How to use
              </button>
            </div>
          </div>

          {/* Right Side (with built-in vertical divider) */}
          <div className="relative flex flex-col pl-0 lg:pl-28 lg:border-l border-slate-100 w-full mt-10 lg:mt-0">
            {/* The little circle on the divider */}
            <div className="hidden lg:block absolute left-[calc(-5px-1px)] top-[35%] w-[11px] h-[11px] rounded-full border-2 border-blue-400 bg-white ring-[4px] ring-white"></div>
            
            {/* Feature 1 */}
            <div className="flex gap-6 group pb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F0F5FF] flex items-center justify-center shrink-0 text-blue-600">
                <Video className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="flex flex-col justify-center border-b border-slate-100 pb-4 w-full -mb-4 group-last:border-0 group-last:pb-0 group-last:-mb-0">
                <h3 className="font-bold text-slate-900 text-[15px] mb-0.5">Real-time Monitoring</h3>
                <p className="text-slate-500 text-[13px] leading-relaxed">Live CCTV feeds and AI-powered<br/>threat detection</p>
              </div>
            </div>
            
            {/* Feature 2 */}
            <div className="flex gap-6 group py-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F0F5FF] flex items-center justify-center shrink-0 text-blue-600">
                <Users className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="flex flex-col justify-center border-b border-slate-100 pb-4 w-full -mb-4 group-last:border-0 group-last:pb-0 group-last:-mb-0">
                <h3 className="font-bold text-slate-900 text-[15px] mb-0.5">Crowd Intelligence</h3>
                <p className="text-slate-500 text-[13px] leading-relaxed">Smart analytics and density<br/>monitoring across zones</p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="flex gap-6 group py-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F0F5FF] flex items-center justify-center shrink-0 text-blue-600">
                <Shield className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="flex flex-col justify-center border-b border-slate-100 pb-4 w-full -mb-4 group-last:border-0 group-last:pb-0 group-last:-mb-0">
                <h3 className="font-bold text-slate-900 text-[15px] mb-0.5">Incident Management</h3>
                <p className="text-slate-500 text-[13px] leading-relaxed">Automated alerts, workflows,<br/>and rapid response</p>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="flex gap-6 group py-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F0F5FF] flex items-center justify-center shrink-0 text-blue-600">
                <BarChart2 className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="flex flex-col justify-center w-full">
                <h3 className="font-bold text-slate-900 text-[15px] mb-0.5">Data-Driven Decisions</h3>
                <p className="text-slate-500 text-[13px] leading-relaxed">Actionable insights for a safer<br/>and smarter railway network</p>
              </div>
            </div>
          </div>
        </div>

        {/* Value Props Bar */}
        <div className="mt-16 bg-[#FAFAFA] border border-slate-100 rounded-[20px] p-5 lg:p-6 grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0 text-slate-700 shadow-sm">
              <Lock className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-[12px] mb-0.5">Enterprise Grade Security</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Built with privacy, compliance,<br/>and reliability at the core</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 md:border-l border-slate-200 md:pl-6">
            <div className="w-11 h-11 rounded-xl bg-[#F0F5FF] flex items-center justify-center shrink-0 text-blue-600 shadow-sm border border-blue-50/50">
              <Clock className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-[12px] mb-0.5">24/7 Operations</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Always-on monitoring and support<br/>for uninterrupted safety</p>
            </div>
          </div>

          <div className="flex items-center gap-4 md:border-l border-slate-200 md:pl-6">
            <div className="w-11 h-11 rounded-xl bg-[#F0F5FF] flex items-center justify-center shrink-0 text-blue-600 shadow-sm border border-blue-50/50">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-[12px] mb-0.5">Trusted by Security Teams</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Empowering railway security teams<br/>with technology they can rely on</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-8 py-5 flex flex-col md:flex-row items-center justify-between w-full max-w-[1280px] mx-auto shrink-0 text-[11px] text-slate-500">
        <div>© 2026 SentinelAI Team</div>
        <div className="flex items-center gap-4 mt-2 md:mt-0">
          <a href="#" className="hover:text-slate-900 transition-colors">Privacy Policy</a>
          <span className="text-slate-300">|</span>
          <a href="#" className="hover:text-slate-900 transition-colors">Terms of Service</a>
          <span className="text-slate-300">|</span>
          <a href="#" className="hover:text-slate-900 transition-colors">Support</a>
        </div>
      </footer>

      {/* How to use Modal */}
      <OperatorGuideModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
};
