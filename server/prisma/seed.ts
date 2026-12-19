import dotenv from 'dotenv';
dotenv.config();

import { prisma } from '../src/db';
import { IncidentSeverity, IncidentStatus, CameraStatus, AlertStatus, ConnectionStatus } from '@prisma/client';

async function main() {
  console.log('🌱 Starting SentinelAI database seed...');

  // 1. Operator User
  const user = await prisma.user.upsert({
    where: { operatorId: 'admin123' },
    update: {},
    create: {
      operatorId: 'admin123',
      name: 'Senior Operator Vikramaditya',
      role: 'SUPER_ADMIN',
      email: 'operator.ndls@railnet.gov.in',
      shift: 'Shift 02 · 14:00 - 22:00',
    },
  });
  console.log('✅ Operator seeded:', user.operatorId);

  // 2. Station
  const station = await prisma.station.upsert({
    where: { code: 'NDLS' },
    update: {},
    create: {
      name: 'New Delhi Central',
      code: 'NDLS',
      division: 'Northern Railway / Delhi Division',
      zone: 'Northern Zone',
      socStatus: 'NORMAL',
      currentShift: 'Shift 02 · 14:00 - 22:00',
      shiftCommander: 'Commander R. K. Sharma (SOC-Lead)',
      activeOfficers: 18,
      securityLevel: 'ALPHA-II SECURE',
      weather: '32°C · Clear Sky · 64% Humidity',
    },
  });
  console.log('✅ Station seeded:', station.name);

  // 3. 30 Cameras
  const cameraDefs = [
    { id: 'CAM-01', code: 'CAM-01', name: 'CAM-01 (Main Concourse North)', location: 'Main Concourse Gate 1', zone: 'Concourse', status: CameraStatus.ONLINE, fps: 24, resolution: '720p @ 24 FPS', latency: 16, videoFile: 'People Counting + Tracking Test.mp4' },
    { id: 'CAM-02', code: 'CAM-02', name: 'CAM-02 (Platform 1 North End)', location: 'Platform 1 North End', zone: 'Platform', status: CameraStatus.ONLINE, fps: 24, resolution: '720p @ 24 FPS', latency: 18, videoFile: 'Crowd Surge Test.mp4' },
    { id: 'CAM-03', code: 'CAM-03', name: 'CAM-03 (Main Concourse Central)', location: 'Main Concourse Center', zone: 'Concourse', status: CameraStatus.ONLINE, fps: 24, resolution: '720p @ 24 FPS', latency: 14, videoFile: 'Baggage  Abandoned Object Test.mp4' },
    { id: 'CAM-04', code: 'CAM-04', name: 'CAM-04 (Platform 2 West)', location: 'Platform 2 West', zone: 'Platform', status: CameraStatus.ONLINE, fps: 24, resolution: '2K @ 24 FPS', latency: 20, videoFile: 'Platform1.mp4' },
  ];

  for (const c of cameraDefs) {
    const cam = await prisma.camera.upsert({
      where: { id: c.id },
      update: {
        code: c.code,
        name: c.name,
        location: c.location,
        zone: c.zone,
        status: c.status,
        fps: c.fps,
        resolution: c.resolution,
        latency: c.latency,
        streamUrl: `/api/cameras/${c.id.toLowerCase()}/stream`,
        bitrate: '4.2 Mbps',
        isRecording: true,
        videoFile: c.videoFile,
        stationId: station.id,
      },
      create: {
        id: c.id,
        code: c.code,
        name: c.name,
        location: c.location,
        zone: c.zone,
        status: c.status,
        fps: c.fps,
        resolution: c.resolution,
        latency: c.latency,
        streamUrl: `/api/cameras/${c.id.toLowerCase()}/stream`,
        bitrate: '4.2 Mbps',
        isRecording: true,
        aiModel: 'YOLOv8x + ByteTrack v2.1',
        videoFile: c.videoFile,
        stationId: station.id,
      },
    });

    await prisma.cameraHealth.upsert({
      where: { cameraId: cam.id },
      update: {
        healthPercentage: c.id === 'CAM-02' ? 78.4 : 98.6,
        fps: c.fps,
        latencyMs: c.latency,
        connectionStatus: ConnectionStatus.STABLE,
        bitrate: '4.2 Mbps',
        storageStatus: c.id === 'CAM-02' ? 'Warning' : 'Normal',
        maintenanceStatus: c.id === 'CAM-02' ? 'Requires Attention' : 'Optimal',
      },
      create: {
        cameraId: cam.id,
        healthPercentage: c.id === 'CAM-02' ? 78.4 : 98.6,
        fps: c.fps,
        latencyMs: c.latency,
        connectionStatus: ConnectionStatus.STABLE,
        streamProtocol: 'RTSP / H.264',
        uptime: '99.8%',
        bitrate: '4.2 Mbps',
        storageStatus: c.id === 'CAM-02' ? 'Warning' : 'Normal',
        maintenanceStatus: c.id === 'CAM-02' ? 'Requires Attention' : 'Optimal',
      },
    });
  }
  console.log(`✅ 4 Cameras and Health records seeded.`);

  // 4. Staff Members
  const staffData = [
    { badgeNumber: 'RPF-4821', name: 'Officer Vikramaditya', rank: 'Head Constable', role: 'QRT Lead Unit 1', zone: 'Platform 1-2', status: 'On Scene' },
    { badgeNumber: 'RPF-3109', name: 'Sub-Inspector Meena', rank: 'Sub-Inspector', role: 'Concourse Security In-charge', zone: 'Main Concourse', status: 'On Duty' },
    { badgeNumber: 'RPF-6540', name: 'Constable Deshmukh', rank: 'Constable', role: 'Perimeter Response Patrol', zone: 'Yard & Perimeter', status: 'On Duty' },
    { badgeNumber: 'RPF-1192', name: 'Constable Rawat', rank: 'Constable', role: 'Crowd Marshal Unit 2', zone: 'Platform 3-4', status: 'On Duty' },
    { badgeNumber: 'RPF-7741', name: 'Commander R. K. Sharma', rank: 'Commandant', role: 'SOC Commander', zone: 'Station Control Center', status: 'On Duty' },
  ];

  for (const s of staffData) {
    await prisma.staffMember.upsert({
      where: { badgeNumber: s.badgeNumber },
      update: {},
      create: {
        badgeNumber: s.badgeNumber,
        name: s.name,
        rank: s.rank,
        role: s.role,
        zone: s.zone,
        status: s.status,
        stationId: station.id,
        currentShift: 'Shift 02',
      },
    });
  }
  console.log('✅ Staff members seeded.');

  // 5. Shift
  await prisma.shift.upsert({
    where: { id: 'shift-02-ndls' },
    update: {},
    create: {
      id: 'shift-02-ndls',
      shiftName: 'Shift 02 (Evening Operational)',
      shiftTiming: '14:00 - 22:00',
      commander: 'Commander R. K. Sharma (SOC-Lead)',
      activeOfficers: 18,
      status: 'Active',
      stationId: station.id,
      notes: 'Heightened vigilance requested across Platform 1 & 3 during peak superfast departures.',
    },
  });
  console.log('✅ Shift seeded.');

  // 6. Incidents & Alerts
  const incidents = [
    {
      id: 'inc-0814',
      incidentCode: 'INC-2026-0814',
      alertCode: 'ALT-8924',
      eventTitle: 'Restricted Area Intrusion Vector',
      category: 'Intrusion',
      severity: IncidentSeverity.CRITICAL,
      status: IncidentStatus.ACTIVE,
      duration: '04m 18s',
      confidence: 96.4,
      detectionType: 'Restricted Track Perimeter Boundary Violation',
      cameraId: 'CAM-02',
      assignedOfficer: 'Officer Vikramaditya (RPF-4821)',
      officerStatus: 'On Scene',
      dispatchTime: '15:13:02',
      arrivalTime: '15:15:30',
      responseDuration: '2m 28s',
    },
    {
      id: 'inc-0813',
      incidentCode: 'INC-2026-0813',
      alertCode: 'ALT-8923',
      eventTitle: 'Unattended Object Dwell Time Exceeded',
      category: 'Abandoned Object',
      severity: IncidentSeverity.HIGH,
      status: IncidentStatus.INVESTIGATING,
      duration: '12m 45s',
      confidence: 92.1,
      detectionType: 'Stationary Object Static Threshold Vector',
      cameraId: 'CAM-01',
      assignedOfficer: 'Sub-Inspector Meena (RPF-3109)',
      officerStatus: 'En Route',
      dispatchTime: '14:58:10',
    },
    {
      id: 'inc-0812',
      incidentCode: 'INC-2026-0812',
      alertCode: 'ALT-8922',
      eventTitle: 'Platform Overcrowding Density Spike',
      category: 'Overcrowding',
      severity: IncidentSeverity.HIGH,
      status: IncidentStatus.ACTIVE,
      duration: '08m 10s',
      confidence: 89.5,
      detectionType: 'Spatial Headcount Flow Ratio Surge',
      cameraId: 'CAM-04',
      assignedOfficer: 'Constable Rawat (RPF-1192)',
      officerStatus: 'On Scene',
      dispatchTime: '14:40:00',
      arrivalTime: '14:43:10',
      responseDuration: '3m 10s',
    },
    {
      id: 'inc-0811',
      incidentCode: 'INC-2026-0811',
      alertCode: 'ALT-8921',
      eventTitle: 'Suspicious Loitering Near Signal Cabin',
      category: 'Loitering',
      severity: IncidentSeverity.MEDIUM,
      status: IncidentStatus.RESOLVED,
      duration: '18m 20s',
      confidence: 88.0,
      detectionType: 'Dwell Boundary Violation',
      cameraId: 'CAM-03',
      assignedOfficer: 'Constable Deshmukh (RPF-6540)',
      officerStatus: 'Available',
      resolutionStatus: 'Resolved',
      actionTaken: 'Individual escorted to passenger concourse after identity verification.',
      resolutionNote: 'Railway maintenance contractor with valid credentials verified.',
      resolvedBy: 'Commander R. K. Sharma',
      resolutionTime: '14:15:00',
    },
    {
      id: 'inc-0810',
      incidentCode: 'INC-2026-0810',
      alertCode: 'ALT-8920',
      eventTitle: 'Unauthorized Entry at Marshalling Yard',
      category: 'Perimeter Breach',
      severity: IncidentSeverity.LOW,
      status: IncidentStatus.RESOLVED,
      duration: '06m 50s',
      confidence: 94.2,
      detectionType: 'Virtual Tripwire Trigger',
      cameraId: 'CAM-04',
      assignedOfficer: 'Constable Deshmukh (RPF-6540)',
      officerStatus: 'Available',
      resolutionStatus: 'Resolved',
      actionTaken: 'Gate latch reinforced and secured by yard duty officer.',
      resolvedBy: 'Sub-Inspector Meena',
      resolutionTime: '13:30:00',
    },
  ];

  for (const inc of incidents) {
    const createdInc = await prisma.incident.upsert({
      where: { incidentCode: inc.incidentCode },
      update: {},
      create: {
        id: inc.id,
        incidentCode: inc.incidentCode,
        eventTitle: inc.eventTitle,
        category: inc.category,
        severity: inc.severity,
        status: inc.status,
        duration: inc.duration,
        confidence: inc.confidence,
        detectionType: inc.detectionType,
        cameraId: inc.cameraId,
        stationId: station.id,
        assignedOfficer: inc.assignedOfficer,
        officerStatus: inc.officerStatus,
        dispatchTime: inc.dispatchTime,
        arrivalTime: inc.arrivalTime,
        responseDuration: inc.responseDuration,
        resolutionStatus: inc.resolutionStatus,
        actionTaken: inc.actionTaken,
        resolutionNote: inc.resolutionNote,
        resolvedBy: inc.resolvedBy,
        resolutionTime: inc.resolutionTime,
      },
    });

    await prisma.alert.upsert({
      where: { alertCode: inc.alertCode },
      update: {},
      create: {
        alertCode: inc.alertCode,
        eventTitle: inc.eventTitle,
        category: inc.category,
        severity: inc.severity,
        status: inc.status === IncidentStatus.ACTIVE ? AlertStatus.ACTIVE : inc.status === IncidentStatus.INVESTIGATING ? AlertStatus.INVESTIGATING : AlertStatus.RESOLVED,
        confidence: inc.confidence,
        message: `${inc.eventTitle} detected on ${inc.cameraId}. Automated neural telemetry dispatched alert.`,
        cameraId: inc.cameraId,
        incidentId: createdInc.id,
        assignedOfficer: inc.assignedOfficer,
      },
    });

    // Timeline entries
    await prisma.timelineEvent.create({
      data: {
        time: inc.dispatchTime || '14:00:00',
        description: `Neural Event Engine triggered: ${inc.eventTitle} with ${inc.confidence}% confidence.`,
        actor: 'SentinelAI Neural Core',
        type: 'detection',
        incidentId: createdInc.id,
        cameraId: inc.cameraId,
      },
    });
    if (inc.assignedOfficer) {
      await prisma.timelineEvent.create({
        data: {
          time: inc.dispatchTime || '14:02:00',
          description: `Dispatched ${inc.assignedOfficer} to scene at ${inc.cameraId}.`,
          actor: 'SOC Dispatch Desk',
          type: 'dispatch',
          incidentId: createdInc.id,
          cameraId: inc.cameraId,
        },
      });
    }
  }
  console.log('✅ Incidents, Alerts & Timeline Events seeded.');

  // 7. Crowd Metrics (24 hours)
  const hourlyData = [
    { hour: '00:00', count: 180, p1: 20, p2: 15, p3: 25, p4: 10, p5: 30, p6: 10, concourse: 45, waiting: 25 },
    { hour: '02:00', count: 95, p1: 10, p2: 8, p3: 12, p4: 5, p5: 15, p6: 5, concourse: 25, waiting: 15 },
    { hour: '04:00', count: 240, p1: 30, p2: 25, p3: 35, p4: 20, p5: 30, p6: 15, concourse: 55, waiting: 30 },
    { hour: '06:00', count: 620, p1: 85, p2: 70, p3: 95, p4: 60, p5: 80, p6: 50, concourse: 120, waiting: 60 },
    { hour: '08:00', count: 1140, p1: 160, p2: 140, p3: 180, p4: 120, p5: 150, p6: 90, concourse: 200, waiting: 100 },
    { hour: '10:00', count: 1480, p1: 210, p2: 190, p3: 240, p4: 160, p5: 190, p6: 130, concourse: 230, waiting: 130 },
    { hour: '12:00', count: 1290, p1: 180, p2: 160, p3: 210, p4: 140, p5: 170, p6: 110, concourse: 210, waiting: 110 },
    { hour: '14:00', count: 1360, p1: 190, p2: 175, p3: 220, p4: 150, p5: 180, p6: 115, concourse: 210, waiting: 120 },
    { hour: '16:00', count: 1590, p1: 230, p2: 210, p3: 260, p4: 170, p5: 210, p6: 140, concourse: 240, waiting: 130 },
    { hour: '18:00', count: 1820, p1: 270, p2: 240, p3: 310, p4: 200, p5: 240, p6: 160, concourse: 260, waiting: 140 },
    { hour: '20:00', count: 1420, p1: 200, p2: 180, p3: 230, p4: 160, p5: 190, p6: 120, concourse: 220, waiting: 120 },
    { hour: '22:00', count: 780, p1: 110, p2: 95, p3: 130, p4: 80, p5: 105, p6: 70, concourse: 120, waiting: 70 },
  ];

  for (const h of hourlyData) {
    await prisma.crowdMetric.create({
      data: {
        timeLabel: h.hour,
        peopleCount: h.count,
        platform1: h.p1,
        platform2: h.p2,
        platform3: h.p3,
        platform4: h.p4,
        platform5: h.p5,
        platform6: h.p6,
        concourse: h.concourse,
        waitingHall: h.waiting,
        threshold: 1200,
        avgDensity: Math.min(95, Math.round((h.count / 2000) * 100)),
        stationId: station.id,
      },
    });
  }
  console.log('✅ Crowd metrics seeded.');

  // 8. Reports
  const reports = [
    {
      reportNumber: 'SEC-2026-081',
      name: 'Executive Security & Threat Triaging Report',
      type: 'Security',
      period: '08 Aug 2026',
      incidentCount: 5,
      summaryKPIs: JSON.stringify({ totalAlerts: 5, critical: 1, resolvedRate: '80%', avgResponseTime: '2.8m' }),
    },
    {
      reportNumber: 'SOC-2026-D08',
      name: '24-Hour Station Operations & Crowd Telemetry',
      type: 'Daily',
      period: '08 Aug 2026',
      incidentCount: 5,
      summaryKPIs: JSON.stringify({ peakPassengers: 1820, avgOccupancy: '58%', activeCameras: 30 }),
    },
    {
      reportNumber: 'CRW-2026-08',
      name: 'Peak Hour Passenger Flow & Bottleneck Analysis',
      type: 'Crowd',
      period: '08 Aug 2026',
      incidentCount: 2,
      summaryKPIs: JSON.stringify({ maxPlatformDensity: '88%', topRiskZone: 'Platform 3 North', clearanceAvg: '1.8m' }),
    },
  ];

  for (const r of reports) {
    const rep = await prisma.report.upsert({
      where: { reportNumber: r.reportNumber },
      update: {},
      create: {
        reportNumber: r.reportNumber,
        name: r.name,
        type: r.type,
        period: r.period,
        incidentCount: r.incidentCount,
        summaryKPIs: r.summaryKPIs,
        stationName: 'New Delhi Central (NDLS)',
      },
    });

    await prisma.reportItem.create({
      data: {
        reportId: rep.id,
        category: 'Camera Fleet & AI Telemetry',
        title: 'All 30 CCTV RTSP Nodes Inspected and Verified Online',
        details: 'Hardware health check confirmed 99.8% uptime across all edge video encoders.',
        metricValue: '30 / 30 Online',
      },
    });
  }
  console.log('✅ Reports seeded.');

  console.log('🎉 Seed complete successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
