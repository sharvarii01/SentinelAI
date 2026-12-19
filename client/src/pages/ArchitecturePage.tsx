import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Video, Network, LayoutDashboard,
  ShieldAlert, Users, Clock, FileText,
  Info
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';

export const ArchitecturePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-blue-600 selection:text-white pb-24">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="text-slate-500 hover:text-slate-900 -ml-3">
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back to SentinelAI
            </Button>
            <Separator orientation="vertical" className="h-4" />
            <span className="font-semibold text-slate-900 tracking-tight text-sm">System Architecture</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 md:px-0 mt-12 md:mt-16 space-y-16 md:space-y-20">
        {/* TITLE SECTION */}
        <section className="space-y-4 md:space-y-6 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
            How SentinelAI Works
          </h1>
          <p className="text-lg md:text-xl text-slate-500 leading-relaxed max-w-2xl mx-auto md:mx-0">
            From CCTV video to real-time railway security intelligence.
          </p>
        </section>

        {/* OVERALL SYSTEM ARCHITECTURE */}
        <section className="space-y-8">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900">Overall System Architecture</h2>

          <div className="w-full bg-slate-50/50 border border-slate-100 rounded-3xl p-6 md:p-10 shadow-sm">
            <div className="flex flex-col items-center max-w-2xl mx-auto">
              
              <div className="bg-white border border-slate-200 rounded-xl px-6 py-3 shadow-sm font-semibold text-slate-700">
                CCTV / Demo Video
              </div>
              
              <div className="py-2 flex justify-center"><div className="w-px h-6 bg-slate-300 relative"><div className="absolute -bottom-1 -left-1 w-2 h-2 border-r-2 border-b-2 border-slate-300 rotate-45" /></div></div>

              <div className="w-full border border-blue-100 bg-blue-50/30 rounded-2xl p-6 relative mt-2">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-100 text-blue-700 text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider whitespace-nowrap">AI Processing Pipeline</div>
                <div className="flex flex-col gap-2 items-center">
                  <div className="w-full sm:w-2/3 bg-white border border-slate-200 rounded-xl py-3 text-center shadow-sm font-medium text-slate-700 text-sm hover:border-blue-300 transition-colors">OpenCV</div>
                  <div className="py-1 flex justify-center"><div className="w-px h-4 bg-slate-300 relative"><div className="absolute -bottom-1 -left-1 w-2 h-2 border-r-2 border-b-2 border-slate-300 rotate-45" /></div></div>
                  <div className="w-full sm:w-2/3 bg-white border border-slate-200 rounded-xl py-3 text-center shadow-sm font-medium text-slate-700 text-sm hover:border-blue-300 transition-colors">YOLO Object Detection</div>
                  <div className="py-1 flex justify-center"><div className="w-px h-4 bg-slate-300 relative"><div className="absolute -bottom-1 -left-1 w-2 h-2 border-r-2 border-b-2 border-slate-300 rotate-45" /></div></div>
                  <div className="w-full sm:w-2/3 bg-white border border-slate-200 rounded-xl py-3 text-center shadow-sm font-medium text-slate-700 text-sm hover:border-blue-300 transition-colors">ByteTrack Object Tracking</div>
                  <div className="py-2 flex justify-center"><div className="w-px h-4 bg-slate-300 relative"><div className="absolute -bottom-1 -left-1 w-2 h-2 border-r-2 border-b-2 border-slate-300 rotate-45" /></div></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                    <div className="bg-white border border-slate-200 rounded-xl py-3 px-4 text-center shadow-sm font-medium text-slate-700 text-sm hover:border-blue-300 transition-colors">Security Event Engine</div>
                    <div className="bg-white border border-slate-200 rounded-xl py-3 px-4 text-center shadow-sm font-medium text-slate-700 text-sm hover:border-blue-300 transition-colors">Groq AI Intelligence</div>
                  </div>
                </div>
              </div>

              <div className="py-2 flex justify-center"><div className="w-px h-6 bg-slate-300 relative"><div className="absolute -bottom-1 -left-1 w-2 h-2 border-r-2 border-b-2 border-slate-300 rotate-45" /></div></div>

              <div className="w-full border border-slate-200 bg-white rounded-2xl p-6 relative mt-2 shadow-sm">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-100 text-slate-600 text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider whitespace-nowrap">Core Backend & Storage</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl py-3 px-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">Node.js Backend</div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl py-3 px-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">Prisma ORM</div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl py-3 px-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">PostgreSQL</div>
                </div>
              </div>

              <div className="py-2 flex justify-center"><div className="w-px h-6 bg-slate-300 relative"><div className="absolute -bottom-1 -left-1 w-2 h-2 border-r-2 border-b-2 border-slate-300 rotate-45" /></div></div>
              
              <div className="bg-emerald-50/80 border border-emerald-200 text-emerald-800 rounded-xl px-8 py-3 shadow-sm font-semibold text-sm">
                Socket.IO (Real-time)
              </div>

              <div className="py-2 flex justify-center"><div className="w-px h-6 bg-slate-300 relative"><div className="absolute -bottom-1 -left-1 w-2 h-2 border-r-2 border-b-2 border-slate-300 rotate-45" /></div></div>

              <div className="w-full border border-indigo-100 bg-indigo-50/30 rounded-2xl p-6 relative mt-2">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-100 text-indigo-700 text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider whitespace-nowrap">Client Application</div>
                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                  <div className="flex-1 bg-white border border-slate-200 rounded-xl py-3 px-4 text-center shadow-sm font-medium text-slate-700 text-sm hover:border-indigo-200 transition-colors">React Frontend</div>
                  <div className="flex-1 bg-white border border-slate-200 rounded-xl py-3 px-4 text-center shadow-sm font-medium text-slate-700 text-sm hover:border-indigo-200 transition-colors">Dashboard & Management</div>
                </div>
              </div>

            </div>
          </div>
        </section>

        <Separator />

        {/* 1. CCTV Video Input */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">1</span>
            CCTV Video Input
          </h2>
          <p className="text-slate-600 leading-relaxed">
            SentinelAI receives video from a configured CCTV source. For the current prototype, demo MP4 videos can be used to simulate live feeds. The architecture is explicitly designed so that live CCTV/RTSP streams can be integrated natively.
          </p>
          <Card className="bg-slate-50 border-slate-200 shadow-sm">
            <CardContent className="p-6 font-mono text-sm text-slate-700 flex flex-col items-center">
              <div>Camera CAM-01</div>
              <div className="text-slate-400 my-2">↓</div>
              <div>Configured video source (MP4/RTSP)</div>
              <div className="text-slate-400 my-2">↓</div>
              <div>AI Processing Pipeline</div>
            </CardContent>
          </Card>
          <p className="text-slate-600 text-sm italic">
            Note: SentinelAI does not need to send every raw video frame through the browser. The AI service processes the video purely on the processing backend, ensuring immense scalability.
          </p>
        </section>

        {/* 2. OpenCV Frame Processing */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">2</span>
            OpenCV Frame Processing
          </h2>
          <p className="text-slate-600 leading-relaxed">
            The AI service accesses the video stream utilizing OpenCV, processing it frame-by-frame. During this stage, the system continuously collects metadata such as frame timestamp, processing latency, FPS, and camera ID.
          </p>
          <Card className="bg-slate-50 border-slate-200 shadow-sm">
            <CardContent className="p-6 font-mono text-sm text-slate-700 flex flex-col items-center">
              <div>Raw Video</div>
              <div className="text-slate-400 my-2">↓</div>
              <div>OpenCV</div>
              <div className="text-slate-400 my-2">↓</div>
              <div>Individual Frame</div>
              <div className="text-slate-400 my-2">↓</div>
              <div>AI Inference Engine</div>
            </CardContent>
          </Card>
        </section>

        {/* 3. YOLO Object Detection */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">3</span>
            YOLO Object Detection
          </h2>
          <p className="text-slate-600 leading-relaxed">
            YOLO (You Only Look Once) analyzes each extracted frame and identifies supported objects. For every detection, the model provides the object class, confidence score, bounding box, timestamp, and camera ID.
          </p>
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50 border-b border-slate-200 pb-4">
              <CardTitle className="text-sm font-mono text-slate-700 text-center">YOLO Detection Output Example</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 border border-blue-200 bg-blue-50/50 rounded-lg">
                  <div className="font-bold text-slate-900 mb-2">Person</div>
                  <div className="text-sm text-slate-600">Confidence: 96%</div>
                  <div className="text-xs text-slate-500 font-mono mt-1">Box: [120, 45, 180, 210]</div>
                </div>
                <div className="p-4 border border-amber-200 bg-amber-50/50 rounded-lg">
                  <div className="font-bold text-slate-900 mb-2">Suitcase</div>
                  <div className="text-sm text-slate-600">Confidence: 91%</div>
                  <div className="text-xs text-slate-500 font-mono mt-1">Box: [140, 190, 175, 230]</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm flex gap-3">
            <Info className="w-5 h-5 shrink-0" />
            <p><strong>Important:</strong> YOLO only answers <em>"What objects are visible in this frame?"</em> YOLO itself does NOT decide that something is a security incident.</p>
          </div>
        </section>

        {/* 4. ByteTrack Object Tracking */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">4</span>
            ByteTrack Object Tracking
          </h2>
          <p className="text-slate-600 leading-relaxed">
            While YOLO detects objects strictly frame-by-frame, ByteTrack connects these detections across consecutive frames to maintain persistent tracking IDs. This allows SentinelAI to understand movement and persistence over time.
          </p>
          <Card className="bg-slate-50 border-slate-200 shadow-sm">
            <CardContent className="p-6 font-mono text-sm text-slate-700">
              <div className="flex justify-between items-center mb-2">
                <span>Frame 1:</span>
                <span className="bg-white px-2 py-1 border border-slate-200 rounded">Person → Track #21</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span>Frame 2:</span>
                <span className="bg-white px-2 py-1 border border-slate-200 rounded">Person → Track #21</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Frame 3:</span>
                <span className="bg-white px-2 py-1 border border-slate-200 rounded">Person → Track #21</span>
              </div>
            </CardContent>
          </Card>
          <p className="text-slate-600 text-sm">
            Without tracking, the same person could be counted as a new person in every frame. With tracking, the system correctly identifies and counts individuals.
          </p>
        </section>

        {/* 5. Real-Time People Counting */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">5</span>
            Real-Time People Counting
          </h2>
          <p className="text-slate-600 leading-relaxed">
            The people count shown on the dashboard is derived entirely from AI telemetry generated from actual processed frames, not random approximations.
          </p>
          <Card className="bg-slate-50 border-slate-200 shadow-sm">
            <CardContent className="p-6 font-mono text-sm text-slate-700 flex flex-col items-center">
              <div>YOLO</div>
              <div className="text-slate-400 my-1">↓</div>
              <div>Person Detections</div>
              <div className="text-slate-400 my-1">↓</div>
              <div>ByteTrack</div>
              <div className="text-slate-400 my-1">↓</div>
              <div>Active Person Tracks</div>
              <div className="text-slate-400 my-1">↓</div>
              <div className="font-bold bg-white px-3 py-1 border border-slate-200 rounded">Current People Count (e.g. 17)</div>
            </CardContent>
          </Card>
        </section>

        {/* 6. Object & Baggage Detection */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">6</span>
            Object & Baggage Detection
          </h2>
          <p className="text-slate-600 leading-relaxed">
            The actual YOLO model determines which object classes are supported. For supported classes, SentinelAI can track objects such as backpacks, handbags, and suitcases.
          </p>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm text-slate-600 font-medium text-center">
            Detection capabilities depend entirely on the configured YOLO model. SentinelAI does not fabricate object classifications.
          </div>
        </section>

        {/* 7. Security Event Engine */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">7</span>
            Security Event Engine
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Detection alone does not automatically mean a security incident. The Event Engine evaluates actual detections and tracking information against configured security rules.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Crowd Surge</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600">
                People count → Configured crowd threshold → Threshold exceeded → <strong>Crowd Surge event</strong>. <br/><br/>
                <em>Example: Current people (245) exceeds threshold (220).</em>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Intrusion</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600">
                Person detected → Track ID assigned → Position monitored → Enters restricted polygon → <strong>Intrusion event</strong>.
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Loitering</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600">
                Person detected → Track ID maintained → Remains in configured zone → Duration exceeds threshold → <strong>Loitering event</strong>.
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Abandoned Baggage</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600">
                Bag detected & tracked → Bag remains stationary → Associated person moves away → Configured dwell time exceeded → <strong>Abandoned Object event</strong>.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 8. AI Threat Intelligence */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">8</span>
            AI Threat Intelligence (Groq)
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Groq is an intelligence layer, <strong>not</strong> the computer vision detector. It answers: <em>"How should this detected security event be explained and interpreted for the operator?"</em>
          </p>
          <Card className="bg-slate-50 border-slate-200 shadow-sm">
            <CardContent className="p-6 font-mono text-sm text-slate-700 flex flex-col items-center">
              <div>Real Security Event</div>
              <div className="text-slate-400 my-1">↓</div>
              <div>Groq Analysis</div>
              <div className="text-slate-400 my-1">↓</div>
              <div className="font-bold bg-white px-3 py-1 border border-slate-200 rounded text-center leading-relaxed">
                Threat Assessment<br/>Incident Summary<br/>Recommended Action
              </div>
            </CardContent>
          </Card>

          <div className="bg-amber-50 text-amber-800 p-4 rounded-lg text-sm border border-amber-200">
            <strong>Groq Failure Behavior:</strong> If Groq becomes unavailable, YOLO, ByteTrack, the Event Engine, Node.js, and PostgreSQL will continue functioning. The system can still detect and persist incidents without the natural-language summary.
          </div>
        </section>

        {/* 9. Backend & Database */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">9</span>
            Backend & Storage
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Node.js Security Backend</h3>
              <p className="text-slate-600 leading-relaxed text-sm mb-4">
                The central application layer responsible for API handling, validation, incident lifecycles, telemetry processing, and real-time Socket.IO emission. It validates all incoming AI events via REST endpoints (e.g. <code>POST /api/internal/ai/events</code>) before persisting them.
              </p>
            </div>

            <Separator />

            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Persistent Security Data (Prisma + PostgreSQL)</h3>
              <p className="text-slate-600 leading-relaxed text-sm">
                Prisma serves as the database access layer to PostgreSQL, storing stations, cameras, incidents, alerts, timeline events, crowd metrics, and shift reports. The React frontend never connects to the database directly; it routes all communication through the Node.js backend.
              </p>
            </div>
          </div>
        </section>

        {/* 11. Real-Time Flow */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm">10</span>
            Real-Time Updates & Frontend
          </h2>
          <p className="text-slate-600 leading-relaxed">
            When the backend receives a new event, it is validated, saved, and instantly broadcasted to connected React clients via Socket.IO for seamless updates without refreshing.
          </p>
          <Card className="bg-slate-50 border-slate-200 shadow-sm">
            <CardContent className="p-6 font-mono text-sm text-slate-700 flex flex-col items-center">
              <div>AI Detects Intrusion</div>
              <div className="text-slate-400 my-1">↓</div>
              <div>Node.js validates & saves to PostgreSQL</div>
              <div className="text-slate-400 my-1">↓</div>
              <div className="bg-white border border-slate-200 px-3 py-1 rounded">Emits: incident:new / alert:new</div>
              <div className="text-slate-400 my-1">↓</div>
              <div>React Frontend auto-updates</div>
            </CardContent>
          </Card>
          <p className="text-sm text-slate-600">
            The React SOC (Security Operations Center) utilizes Vite, Tailwind, and shadcn/ui. It does not generate security intelligence; it visualizes the state received from the backend via Axios (REST) and Socket.IO.
          </p>
        </section>

        {/* E2E Flow */}
        <section className="space-y-6 bg-slate-900 text-slate-50 p-8 rounded-2xl shadow-xl mt-12 mb-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Network className="w-48 h-48" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white mb-8 relative z-10">One Detection — From Camera to Dashboard</h2>

          <div className="space-y-3 relative z-10 font-mono text-sm pl-4 border-l-2 border-slate-700">
            <div className="flex gap-4 items-center text-slate-300"><div className="w-2 h-2 rounded-full bg-blue-500" /> CAM-12 video</div>
            <div className="flex gap-4 items-center text-slate-400">↓ OpenCV reads frame</div>
            <div className="flex gap-4 items-center text-slate-300"><div className="w-2 h-2 rounded-full bg-emerald-500" /> YOLO detects person + suitcase</div>
            <div className="flex gap-4 items-center text-slate-400">↓ ByteTrack assigns tracking IDs</div>
            <div className="flex gap-4 items-center text-slate-300"><div className="w-2 h-2 rounded-full bg-amber-500" /> Event Engine monitors movement</div>
            <div className="flex gap-4 items-center text-slate-400">↓ Suitcase remains stationary, Person moves away</div>
            <div className="flex gap-4 items-center text-slate-300"><div className="w-2 h-2 rounded-full bg-rose-500" /> Dwell threshold exceeded → ABANDONED_OBJECT event</div>
            <div className="flex gap-4 items-center text-slate-400">↓ Groq generates threat assessment</div>
            <div className="flex gap-4 items-center text-slate-300"><div className="w-2 h-2 rounded-full bg-purple-500" /> Node.js receives event & Prisma saves to PostgreSQL</div>
            <div className="flex gap-4 items-center text-slate-400">↓ Socket.IO broadcasts update</div>
            <div className="flex gap-4 items-center text-white font-bold"><div className="w-2 h-2 rounded-full bg-white animate-pulse" /> Dashboard, Alerts, and Timeline instantly update</div>
            <div className="flex gap-4 items-center text-slate-400">↓ Operator investigates and resolves incident</div>
            <div className="flex gap-4 items-center text-slate-300"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Database updated & resolution broadcasted</div>
          </div>
        </section>

        {/* Specific Data Flows */}
        <section className="space-y-8">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900">Application Data Flows</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><LayoutDashboard className="w-4 h-4" /> Dashboard Flow</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 font-mono leading-relaxed">
                Camera video → OpenCV → YOLO → ByteTrack → People count → AI telemetry → Node.js → PostgreSQL → Socket.IO → Dashboard
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> Alert Lifecycle</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 font-mono leading-relaxed">
                Detection → Security Event → Incident → Alert → Operator Investigation → Acknowledged → Resolved
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Clock className="w-4 h-4" /> Timeline Flow</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 font-mono leading-relaxed">
                AI Event → TimelineEvent → Database → Timeline page (grouped by hour, allows detailed incident inspection)
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Users className="w-4 h-4" /> Crowd Analytics</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 font-mono leading-relaxed">
                Video → YOLO → ByteTrack → People count → CrowdMetric → PostgreSQL → Crowd Analytics (Peak time, density, stats)
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><FileText className="w-4 h-4" /> Reports Flow</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 font-mono leading-relaxed">
                PostgreSQL → Report service → Aggregated security information → Reports UI (reflects resolved incident status)
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Video className="w-4 h-4" /> Camera State</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 font-mono leading-relaxed">
                Start Camera → React → Node.js → AI Service worker starts → Status=PROCESSING → Database → Frontend restored on refresh
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Security & Modes */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900">Security Architecture & Modes</h2>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
            <h3 className="font-bold text-slate-900 mb-2">Strict Internal Communication</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              The browser receives absolutely no access to PostgreSQL credentials, Groq API keys, internal AI secrets, or server environment variables. AI-to-backend communication uses internal authentication mechanisms.
            </p>

            <h3 className="font-bold text-slate-900 mb-2 mt-6">Demo vs Live Mode</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong>Demo Mode:</strong> Pre-recorded CCTV video → OpenCV → YOLO...<br/>
              <strong>Live Mode:</strong> CCTV/RTSP source → Media/AI processing → OpenCV → YOLO...<br/><br/>
              <em>Demo video is processed by the real, fully functional AI pipeline. It is not fake AI.</em>
            </p>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="space-y-6">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-slate-900">Technology Stack</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <h4 className="font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2">Frontend</h4>
              <ul className="text-sm text-slate-600 space-y-1.5">
                <li>React + TypeScript</li>
                <li>Vite</li>
                <li>Tailwind CSS</li>
                <li>shadcn/ui</li>
                <li>Axios</li>
                <li>Socket.IO Client</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2">Backend</h4>
              <ul className="text-sm text-slate-600 space-y-1.5">
                <li>Node.js</li>
                <li>Express</li>
                <li>TypeScript</li>
                <li>Prisma</li>
                <li>PostgreSQL</li>
                <li>Socket.IO</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2">AI Processing</h4>
              <ul className="text-sm text-slate-600 space-y-1.5">
                <li>Python</li>
                <li>FastAPI</li>
                <li>OpenCV</li>
                <li>YOLO & ByteTrack</li>
                <li>PyTorch</li>
                <li>Groq</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Footer spacer */}
        <div className="pb-20" />
      </main>
    </div>
  );
};
