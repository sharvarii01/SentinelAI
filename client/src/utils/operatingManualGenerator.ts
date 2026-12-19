/**
 * SentinelAI Enterprise Operating Manual & Technical Documentation Generator
 * Generates an official, print-ready, high-resolution Technical Operating Manual PDF
 * for Railway Protection Force (RPF) and Station Security Operations Centers.
 */

export const generateOperatingManual = (): void => {
  const manualHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>SentinelAI - Enterprise Technical Operating Manual v4.8</title>
  <style>
    @page {
      size: A4;
      margin: 18mm 15mm 20mm 15mm;
      @bottom-right {
        content: "Page " counter(page);
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 9pt;
        color: #64748b;
      }
    }
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .page-break {
        page-break-before: always;
      }
      .no-break {
        page-break-inside: avoid;
      }
      .print-hide {
        display: none !important;
      }
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background-color: #ffffff;
      line-height: 1.55;
      font-size: 10pt;
      padding: 24px;
    }
    
    /* Top Action Bar for screen view */
    .screen-action-bar {
      position: sticky;
      top: 0;
      background: #1e293b;
      color: #ffffff;
      padding: 12px 24px;
      border-radius: 8px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 1000;
    }
    .print-btn {
      background: #2563eb;
      color: white;
      border: none;
      padding: 8px 20px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 2px 4px rgba(37,99,235,0.3);
    }
    .print-btn:hover {
      background: #1d4ed8;
    }

    /* Cover / Header */
    .doc-header {
      border-bottom: 3px solid #2563eb;
      padding-bottom: 16px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .badge {
      display: inline-block;
      padding: 4px 10px;
      font-size: 8pt;
      font-weight: 700;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge-primary { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
    .badge-danger { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
    .badge-dark { background: #0f172a; color: #ffffff; }

    .title-large {
      font-size: 22pt;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.5px;
      margin-top: 6px;
    }
    .subtitle {
      font-size: 12pt;
      color: #2563eb;
      font-weight: 600;
      margin-top: 2px;
    }
    
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 16px;
      margin-bottom: 24px;
      font-size: 8.5pt;
    }
    .meta-item strong {
      display: block;
      color: #64748b;
      text-transform: uppercase;
      font-size: 7.5pt;
      letter-spacing: 0.5px;
      margin-bottom: 2px;
    }
    .meta-item span {
      font-weight: 600;
      color: #1e293b;
    }

    h2 {
      font-size: 14pt;
      font-weight: 700;
      color: #0f172a;
      border-left: 4px solid #2563eb;
      padding-left: 10px;
      margin-top: 24px;
      margin-bottom: 12px;
    }
    h3 {
      font-size: 11pt;
      font-weight: 700;
      color: #1e293b;
      margin-top: 16px;
      margin-bottom: 8px;
    }
    p {
      margin-bottom: 10px;
      color: #334155;
      text-align: justify;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0 18px 0;
      font-size: 8.5pt;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 7px 10px;
      text-align: left;
    }
    th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 7.5pt;
      letter-spacing: 0.5px;
    }
    tr:nth-child(even) {
      background: #f8fafc;
    }

    /* Callout Boxes */
    .callout {
      border-left: 4px solid #3b82f6;
      background: #f0f9ff;
      padding: 12px 14px;
      border-radius: 0 6px 6px 0;
      margin: 14px 0;
      font-size: 9pt;
    }
    .callout.danger {
      border-left-color: #ef4444;
      background: #fef2f2;
    }
    .callout.warning {
      border-left-color: #f59e0b;
      background: #fffbeb;
    }
    .callout.success {
      border-left-color: #10b981;
      background: #f0fdf4;
    }
    .callout-title {
      font-weight: 700;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    /* Code & ASCII blocks */
    .diagram-box {
      font-family: 'Courier New', Courier, monospace;
      background: #0f172a;
      color: #38bdf8;
      padding: 12px;
      border-radius: 6px;
      font-size: 8pt;
      line-height: 1.4;
      overflow-x: auto;
      margin: 12px 0;
      white-space: pre;
    }

    /* Step lists */
    .step-list {
      list-style: none;
      counter-reset: step-counter;
      margin: 12px 0;
    }
    .step-list li {
      counter-increment: step-counter;
      margin-bottom: 10px;
      position: relative;
      padding-left: 32px;
      font-size: 9pt;
    }
    .step-list li::before {
      content: counter(step-counter);
      position: absolute;
      left: 0;
      top: 0;
      width: 22px;
      height: 22px;
      background: #2563eb;
      color: white;
      font-weight: 700;
      font-size: 8pt;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .footer-note {
      margin-top: 32px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      font-size: 7.5pt;
      color: #94a3b8;
      text-align: center;
    }
  </style>
</head>
<body>

  <!-- Screen Action Bar (hidden when printing) -->
  <div class="screen-action-bar print-hide">
    <div>
      <div style="font-weight: 700; font-size: 14px;">SentinelAI Enterprise Technical Operating Manual</div>
      <div style="font-size: 11px; opacity: 0.8;">Document Reference: SOP-RAIL-AI-2026-V4.8 · Ministry of Railways</div>
    </div>
    <button class="print-btn" onclick="window.print()">
      <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M2.5 8a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z"/><path d="M5 1a2 2 0 0 0-2 2v2H2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1v1a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1h1a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1V3a2 2 0 0 0-2-2H5zM4 3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2H4V3zm1 5a2 2 0 0 0-2 2v1H2a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v-1a2 2 0 0 0-2-2H5zm7 2v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1z"/></svg>
      Print / Save as PDF
    </button>
  </div>

  <!-- Document Header -->
  <div class="doc-header">
    <div>
      <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 4px;">
        <span class="badge badge-primary">Standard Operating Procedure</span>
        <span class="badge badge-danger">Official RPF Security Use</span>
        <span class="badge badge-dark">SIH1349</span>
      </div>
      <h1 class="title-large">SentinelAI Platform Operating Manual</h1>
      <div class="subtitle">Complete Technical & Operational Guide for Security Operations Centers</div>
    </div>
    <div style="text-align: right;">
      <div style="font-size: 14pt; font-weight: 800; color: #1e293b;">INDIAN RAILWAYS</div>
      <div style="font-size: 8pt; color: #64748b;">Railway Protection Force (RPF)</div>
      <div style="font-size: 8pt; color: #64748b;">Smart India Hackathon 2026</div>
    </div>
  </div>

  <!-- Metadata Summary Table -->
  <div class="meta-grid">
    <div class="meta-item">
      <strong>Document Reference</strong>
      <span>SOP-RAIL-AI-2026-V4.8</span>
    </div>
    <div class="meta-item">
      <strong>Platform Release</strong>
      <span>SentinelAI v4.8 Enterprise</span>
    </div>
    <div class="meta-item">
      <strong>Security Classification</strong>
      <span>RESTRICTED / SOC ONLY</span>
    </div>
    <div class="meta-item">
      <strong>Effective Date</strong>
      <span>August 2026</span>
    </div>
  </div>

  <!-- SECTION 1: ARCHITECTURAL OVERVIEW -->
  <h2>1. System Architecture & High-Level Mechanics</h2>
  <p>
    <strong>SentinelAI</strong> is an autonomous computer vision and incident triaging platform designed to operate on top of existing RTSP/ONVIF CCTV infrastructure across railway stations. The system converts raw visual video streams into actionable telemetry, spatial alerts, and forensic dossiers without requiring manual camera monitoring.
  </p>

  <div class="diagram-box">
[CCTV RTSP Feeds] ──> [OpenCV Ingestion & Frame Sampling @ 15 FPS]
                                │
                                ▼
         [Real-ESRGAN / NAFNet Deblur & Quality Enhancer]
                                │
                                ▼
         [YOLOv8 Neural Detection (Persons, Bags, Track Intrusions)]
                                │
                                ▼
         [ByteTrack Multi-Object Persistent ID Tracker]
                                │
                                ▼
         [Spatial Heuristics: Dwell Timers & Virtual Tripwires]
                                │
                                ▼
  [Node.js Backend / PostgreSQL] ──> [Socket.IO Gateway] ──> [React SOC Dashboard]
  </div>

  <h3>1.1 Minimum Operational Hardware Specifications</h3>
  <table>
    <thead>
      <tr>
        <th>Component</th>
        <th>Minimum Requirement</th>
        <th>Recommended SOC Production Spec</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Inference GPU</strong></td>
        <td>NVIDIA RTX 3060 (12GB vRAM)</td>
        <td>NVIDIA RTX 4090 / A5000 (24GB vRAM, TensorRT FP16)</td>
      </tr>
      <tr>
        <td><strong>Host Processor</strong></td>
        <td>Intel Core i7 12th Gen / AMD Ryzen 7</td>
        <td>Intel Xeon Gold / AMD EPYC 32-Core</td>
      </tr>
      <tr>
        <td><strong>System Memory</strong></td>
        <td>32 GB DDR4 ECC</td>
        <td>64 GB DDR5 ECC</td>
      </tr>
      <tr>
        <td><strong>Camera Network</strong></td>
        <td>1000BASE-T Gigabit Switch</td>
        <td>10GbE Isolated CCTV SFP+ Fiber Network</td>
      </tr>
      <tr>
        <td><strong>Stream Protocols</strong></td>
        <td>RTSP H.264 / H.265 (Main / Sub stream)</td>
        <td>Dual Stream (Sub for 15 FPS AI, Main for 4K Dossier)</td>
      </tr>
    </tbody>
  </table>

  <!-- SECTION 2: SOC OPERATOR WORKFLOWS -->
  <h2>2. Station Security Operations Center (SOC) Workflows</h2>
  
  <h3>2.1 Daily Operator Login & Session Protocol</h3>
  <ol class="step-list">
    <li><strong>Terminal Authentication:</strong> Open the terminal at <code>https://soc.sentinelai.railnet.gov.in</code>. Provide your Railway Operator ID (e.g. <code>admin123</code>) and assigned Security Passcode.</li>
    <li><strong>Role Verification:</strong> Verify the active Duty Shift profile in the top-right header (e.g. <em>Inspector R. K. Sharma, RPF Shift Commander</em>).</li>
    <li><strong>Shift Handover Review:</strong> Verify unacknowledged overnight alerts and confirm active camera online ratio (must be &ge; 90%).</li>
    <li><strong>Global Hotkeys:</strong> Use <kbd>Ctrl+K</kbd> / <kbd>Cmd+K</kbd> to launch the command palette for instant camera switching and incident lookups.</li>
    <li><strong>End of Shift:</strong> Select <strong>Sign Out of Terminal</strong> from the user profile dropdown to terminate active cryptographic session tokens.</li>
  </ol>

  <div class="callout warning">
    <div class="callout-title">
      <strong>CRITICAL SECURITY DIRECTIVE:</strong>
    </div>
    Never leave an active SOC workstation unattended. Use the <em>"Sign Out of Terminal"</em> button or lock the workstation (<kbd>Win+L</kbd>). All officer session events and status changes are permanently logged to the audit ledger.
  </div>

  <div class="page-break"></div>

  <!-- SECTION 3: LIVE MONITORING & CAMERA MATRIX -->
  <h2>3. Live Surveillance Matrix & Fleet Operations</h2>
  
  <p>
    The Live Monitoring Matrix displays multi-stream CCTV video with real-time AI bounding boxes, object classification labels, and tracking vectors rendered directly on top of video elements.
  </p>

  <h3>3.1 Grid Layout Modes</h3>
  <table>
    <thead>
      <tr>
        <th>Layout Mode</th>
        <th>Simultaneous Streams</th>
        <th>Optimal Usage Scenario</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>2 × 2 Matrix</strong></td>
        <td>4 High-Definition Feeds</td>
        <td>Close-up tracking of active critical incidents & high-risk platforms.</td>
      </tr>
      <tr>
        <td><strong>3 × 3 Matrix (Default)</strong></td>
        <td>9 Balanced Feeds</td>
        <td>Standard station surveillance across concourse, gates, and platforms.</td>
      </tr>
      <tr>
        <td><strong>4 × 4 Matrix</strong></td>
        <td>16 High-Density Feeds</td>
        <td>Peak-hour perimeter monitoring across all station entry points.</td>
      </tr>
    </tbody>
  </table>

  <h3>3.2 PTZ Controls and Optical Diagnostics</h3>
  <ul>
    <li><strong>Digital Pan-Tilt-Zoom:</strong> Use mouse drag to pan and mouse wheel to zoom into high-interest zones up to 8x digital resolution.</li>
    <li><strong>Frame Freeze & Capture:</strong> Press <kbd>Spacebar</kbd> or click the <em>Snapshot</em> button to capture a uncompressed 1080p forensic PNG.</li>
    <li><strong>Lens Diagnostic Alarms:</strong> If optical blur exceeds 35% (due to dirt, smoke, or water condensation), the camera card displays an orange <code>OPTICAL DEGRADED</code> tag.</li>
  </ul>

  <!-- SECTION 4: THREAT DETECTION & INCIDENT DOSSIERS -->
  <h2>4. Threat Detection, Alerts & Forensic Dossier</h2>

  <h3>4.1 Incident Severity Levels & Response Protocols</h3>
  <table>
    <thead>
      <tr>
        <th>Severity</th>
        <th>Trigger Conditions</th>
        <th>Mandatory Response Time</th>
        <th>Automated System Action</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong style="color:#dc2626;">CRITICAL</strong></td>
        <td>Track Trespassing, Crowd Surge &gt;90%, Stampede Threat</td>
        <td>&lt; 60 Seconds</td>
        <td>Audible SOC Siren, VHF RPF Broadcast, Flashing Red UI Banner</td>
      </tr>
      <tr>
        <td><strong style="color:#ea580c;">HIGH</strong></td>
        <td>Unattended Baggage &gt;15s, Unauthorized Control Room Breach</td>
        <td>&lt; 2 Minutes</td>
        <td>Dossier Snapshot Pinning, Mobile RPF Push Dispatch</td>
      </tr>
      <tr>
        <td><strong style="color:#d97706;">MEDIUM</strong></td>
        <td>Loitering in Ticketing Area &gt;3 mins, Camera Feed Latency Drop</td>
        <td>&lt; 10 Minutes</td>
        <td>Log entry in Active Alerts, Operator Review Prompt</td>
      </tr>
      <tr>
        <td><strong style="color:#2563eb;">LOW</strong></td>
        <td>Staff Presence Verification, Maintenance Scheduled Outage</td>
        <td>Routine Shift</td>
        <td>Recorded to Shift Handover Audit Ledger</td>
      </tr>
    </tbody>
  </table>

  <h3>4.2 Step-by-Step Incident Investigation Workflow</h3>
  <ol class="step-list">
    <li><strong>Detection & Triage:</strong> When an alert triggers, inspect the bounding box and AI confidence score (e.g. <em>93.4% Confidence - Abandoned Backpack</em>).</li>
    <li><strong>Acknowledge Incident:</strong> Click <strong>"Acknowledge"</strong> in the Alerts module. This updates the status from <code>NEW</code> to <code>ACKNOWLEDGED</code> and halts repetitive audio sirens.</li>
    <li><strong>Open Full Dossier:</strong> Click on the alert card to open the dedicated full-page <strong>Forensic Dossier</strong>.</li>
    <li><strong>Dispatch Field Officer:</strong> Select an on-duty RPF patrol team (e.g. <em>Patrol Unit Echo-4</em>) and transmit the camera coordinates.</li>
    <li><strong>Update Resolution:</strong> Once the field officer verifies the parcel/situation, select <strong>"Mark Resolved"</strong>, enter mandatory resolution notes, and confirm.</li>
  </ol>

  <div class="page-break"></div>

  <!-- SECTION 5: CROWD DENSITY & PASSENGER FLOW -->
  <h2>5. Crowd Analytics & Platform Capacity Management</h2>

  <p>
    SentinelAI uses spatial bounding box density algorithms and bidirectional optical flow counters to calculate passenger density per square meter across platforms, escalators, and Foot Overbridges (FOBs).
  </p>

  <div class="diagram-box">
  Platform 1 Occupancy: [████████████████░░░░] 80% (Elevated Density)
  Platform 2 Occupancy: [██████████░░░░░░░░░░] 52% (Optimal Capacity)
  Platform 3 Occupancy: [████████████████████] 94% (CRITICAL SURGE - ALARM ACTIVE)
  </div>

  <h3>5.1 Overcrowding & Stampede Prevention Interlocks</h3>
  <ul>
    <li><strong>Density &lt; 60% (Optimal):</strong> Green indicators. Normal train boarding operations.</li>
    <li><strong>Density 60% – 85% (Elevated):</strong> Amber indicators. Early warning sent to Station Master to prepare crowd marshals.</li>
    <li><strong>Density &gt; 85% (Critical Surge):</strong> Red flashing alert. Immediate automated triggers:
      <ol style="margin-left: 20px; margin-top: 6px;">
        <li>Platform entry display screens flash <em>"USE FOOT OVERBRIDGE 2"</em> diversion directions.</li>
        <li>RPF crowd control personnel dispatched to staircase bottlenecks.</li>
        <li>Automated public announcement (PA) chime triggered.</li>
      </ol>
    </li>
  </ul>

  <!-- SECTION 6: SYSTEM CONFIGURATION & THRESHOLDS -->
  <h2>6. Enterprise Settings & Threshold Customization</h2>

  <h3>6.1 AI Detection & Sensitivity Parameters</h3>
  <table>
    <thead>
      <tr>
        <th>Parameter Name</th>
        <th>Default Value</th>
        <th>Permitted Range</th>
        <th>Operational Purpose</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Abandoned Baggage Dwell Time</strong></td>
        <td>15 Seconds</td>
        <td>10 – 60 Seconds</td>
        <td>Duration an unattended parcel can remain stationary before alert triggers.</td>
      </tr>
      <tr>
        <td><strong>Crowd Overcrowding Threshold</strong></td>
        <td>85% Capacity</td>
        <td>60% – 95%</td>
        <td>Platform saturation limit before triggering Critical Crowd alarms.</td>
      </tr>
      <tr>
        <td><strong>Loitering Dwell Timeout</strong></td>
        <td>180 Seconds</td>
        <td>60 – 600 Seconds</td>
        <td>Maximum permitted stationary dwell near ATM / ticketing kiosks.</td>
      </tr>
      <tr>
        <td><strong>Track Intrusion Tolerance</strong></td>
        <td>0.5 Seconds</td>
        <td>0.1 – 2.0 Seconds</td>
        <td>Instantaneous trigger for any crossing into the track ballast polygon.</td>
      </tr>
    </tbody>
  </table>

  <!-- SECTION 7: EMERGENCY SOP CHECKLISTS -->
  <h2>7. Emergency Standard Operating Procedures (SOP)</h2>

  <div class="callout danger no-break">
    <div class="callout-title">
      <strong>CODE RED: CRITICAL CROWD SURGE / STAMPEDE HAZARD</strong>
    </div>
    <ol style="margin-left: 18px; margin-top: 6px; font-size: 8.5pt;">
      <li>Immediately sound SOC emergency bell and broadcast alert to all RPF station marshals.</li>
      <li>Switch Live Surveillance Matrix to <strong>2x2 Mode</strong> focusing on the affected Foot Overbridge and Platform stairwells.</li>
      <li>Coordinate with Station Controller to hold departing passenger ingress at main gates.</li>
      <li>Open auxiliary exit gates (Gates 3 and 4) to relieve platform passenger pressure.</li>
      <li>Log the incident timestamp and resolution actions directly into the SentinelAI Incident Timeline.</li>
    </ol>
  </div>

  <div class="callout warning no-break">
    <div class="callout-title">
      <strong>CODE AMBER: UNATTENDED SUSPECT BAGGAGE DETECTED</strong>
    </div>
    <ol style="margin-left: 18px; margin-top: 6px; font-size: 8.5pt;">
      <li>Open the High-Resolution Forensic Dossier to examine luggage type, placement time, and nearby individuals.</li>
      <li>Dispatch the nearest RPF Quick Response Team (QRT) and Bomb Detection & Disposal Squad (BDDS).</li>
      <li>Establish a 15-meter safety perimeter around the object. Do not touch or move the parcel.</li>
      <li>Review the chronological timeline playback 5 minutes prior to identify the person who left the item.</li>
      <li>Record BDDS clearance outcome and mark the alert as RESOLVED in the platform.</li>
    </ol>
  </div>

  <!-- SECTION 8: SUPPORT & ESCALATION CONTACTS -->
  <h2>8. Technical Support & Escalation Directory</h2>
  <table>
    <thead>
      <tr>
        <th>Support Tier</th>
        <th>Contact Channel</th>
        <th>Service Level Agreement (SLA)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Emergency SOC Technical Hotline</strong></td>
        <td>011-23340000 / Extension 139</td>
        <td>Immediate 24/7 Voice Response</td>
      </tr>
      <tr>
        <td><strong>RailTel AI Vision Support Desk</strong></td>
        <td>soc-support@railnet.gov.in</td>
        <td>&lt; 15 Minutes for Critical Anomalies</td>
      </tr>
      <tr>
        <td><strong>GPU Hardware & Camera Maintenance</strong></td>
        <td>hw-maintenance@sentinelai.internal</td>
        <td>&lt; 2 Hours for Optical Replacement</td>
      </tr>
    </tbody>
  </table>

  <div class="footer-note">
    <strong>SentinelAI Platform Documentation · SIH1349 · Ministry of Railways</strong><br>
    Confidential & Proprietary · For Authorized Railway Protection Force & Security Personnel Only
  </div>

</body>
</html>
  `;

  // Open a clean print window with the formatted manual
  const printWindow = window.open('', '_blank', 'width=1000,height=900,menubar=no,toolbar=no,location=no,status=no');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(manualHtml);
    printWindow.document.close();
    printWindow.focus();
  }
};
