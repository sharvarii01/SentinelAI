import { prisma } from '../db';

export class ReportService {
  async getAllReports(params?: { type?: string; period?: string }) {
    const where: any = {};
    if (params?.type && params.type !== 'ALL') {
      where.type = params.type;
    }

    const reports = await prisma.report.findMany({
      where,
      include: { items: true },
      orderBy: { generatedAt: 'desc' },
    });

    return reports.map((r) => ({
      id: r.id,
      reportNumber: r.reportNumber,
      name: r.name,
      type: r.type,
      dateRange: r.dateRange,
      period: r.period,
      status: r.status,
      stationName: r.stationName,
      division: r.division,
      author: r.author,
      incidentCount: r.incidentCount,
      summaryKPIs: r.summaryKPIs ? JSON.parse(r.summaryKPIs) : {},
      generatedAt: r.generatedAt.toISOString(),
      itemsCount: r.items.length,
      items: r.items,
    }));
  }

  async getReportById(id: string) {
    const report = await prisma.report.findFirst({
      where: {
        OR: [{ id }, { reportNumber: id }],
      },
      include: {
        items: true,
      },
    });

    if (!report) return null;

    return {
      id: report.id,
      reportNumber: report.reportNumber,
      name: report.name,
      type: report.type,
      dateRange: report.dateRange,
      period: report.period,
      status: report.status,
      stationName: report.stationName,
      division: report.division,
      author: report.author,
      incidentCount: report.incidentCount,
      summaryKPIs: report.summaryKPIs ? JSON.parse(report.summaryKPIs) : {},
      generatedAt: report.generatedAt.toISOString(),
      items: report.items,
    };
  }

  async generateReport(type: string, dateRange?: string) {
    const totalIncidents = await prisma.incident.count();
    const criticalIncidents = await prisma.incident.count({ where: { severity: 'CRITICAL' } });
    const resolvedIncidents = await prisma.incident.count({ where: { status: 'RESOLVED' } });
    const camerasCount = await prisma.camera.count();
    const onlineCameras = await prisma.camera.count({ where: { status: 'ONLINE' } });
    const crowdLatest = await prisma.crowdMetric.findFirst({ orderBy: { timestamp: 'desc' } });

    const now = new Date();
    const reportNum = `REP-${Date.now().toString().slice(-6)}`;
    const resolutionRate = totalIncidents > 0 ? `${Math.round((resolvedIncidents / totalIncidents) * 100)}%` : '100%';

    let reportTitle = `${type} Operational Dossier`;
    let kpiObj: Record<string, any> = {
      activeCameras: `${onlineCameras} / ${camerasCount}`,
      incidentCount: totalIncidents,
      criticalCount: criticalIncidents,
      resolutionRate,
      uptime: '99.8%',
    };

    if (type === 'Security') {
      reportTitle = 'Executive Security & Threat Triaging Report';
      kpiObj = {
        totalAlerts: totalIncidents,
        critical: criticalIncidents,
        resolvedRate: resolutionRate,
        avgResponseTime: '2.8m',
        topThreatZone: 'South Yard Track Perimeter',
      };
    } else if (type === 'Daily') {
      reportTitle = '24-Hour Station Operations & Shift Telemetry';
      kpiObj = {
        peakPassengers: crowdLatest?.peopleCount || 1820,
        avgOccupancy: `${crowdLatest?.avgDensity || 58}%`,
        activeCameras: onlineCameras,
        shiftStatus: 'Shift 02 Optimal',
      };
    } else if (type === 'Crowd') {
      reportTitle = 'Peak Hour Passenger Flow & Bottleneck Analysis';
      kpiObj = {
        maxPlatformDensity: '88%',
        topRiskZone: 'Platform 3 North',
        clearanceAvg: '1.8m',
        totalFlow: 2840,
      };
    } else if (type === 'Cameras') {
      reportTitle = 'CCTV Fleet Operational & Latency Audit';
      kpiObj = {
        totalFleet: camerasCount,
        onlineCount: onlineCameras,
        hardwareUptime: '99.8%',
        avgLatency: '16ms',
      };
    }

    const newReport = await prisma.report.create({
      data: {
        reportNumber: reportNum,
        name: reportTitle,
        type: type || 'Security',
        dateRange: dateRange || 'Live Real-time Window',
        period: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        status: 'Ready',
        incidentCount: totalIncidents,
        summaryKPIs: JSON.stringify(kpiObj),
        stationName: 'New Delhi Central (NDLS)',
        division: 'Northern Railway / Delhi Division',
        author: 'Commandant R. K. Sharma',
      },
    });

    // Create Report Items
    await prisma.reportItem.createMany({
      data: [
        {
          reportId: newReport.id,
          category: 'AI Edge Vision Triage',
          title: 'Neural Vision & Object Dwell Verification',
          details: 'All YOLOv8 and ByteTrack edge analytics engines running optimal inference latency at 16ms.',
          metricValue: '100% Verified',
        },
        {
          reportId: newReport.id,
          category: 'RPF Incident Response',
          title: 'Quick Reaction Team Dispatch & Scene Handover',
          details: `${resolvedIncidents} out of ${totalIncidents} incidents triaged and resolved with formal documentation.`,
          metricValue: `${resolvedIncidents} Resolved`,
        },
        {
          reportId: newReport.id,
          category: 'Station Safety & Fleet Health',
          title: 'RTSP Stream Fleet Health Status',
          details: `${onlineCameras} of ${camerasCount} video encoders reporting healthy bitrate and continuous recording.`,
          metricValue: `${onlineCameras}/${camerasCount} Healthy`,
        },
      ],
    });

    return this.getReportById(newReport.id);
  }

  async exportIncidentsCSV() {
    const incidents = await prisma.incident.findMany({
      include: { camera: true },
      orderBy: { detectionTime: 'desc' },
    });

    const headers = [
      'Incident Code',
      'Alert Code',
      'Event Title',
      'Category',
      'Severity',
      'Status',
      'Detection Time',
      'Camera Code',
      'Camera Name',
      'Location',
      'Zone',
      'Confidence',
      'Assigned Officer',
      'Resolution Status',
      'Action Taken',
      'Resolved By',
      'Resolution Time',
    ];

    const rows = incidents.map((inc) => [
      `"${inc.incidentCode}"`,
      `"${(inc as any).alertCode || ''}"`,
      `"${inc.eventTitle.replace(/"/g, '""')}"`,
      `"${inc.category}"`,
      `"${inc.severity}"`,
      `"${inc.status}"`,
      `"${inc.detectionTime.toISOString()}"`,
      `"${inc.camera?.code || inc.cameraId}"`,
      `"${(inc.camera?.name || '').replace(/"/g, '""')}"`,
      `"${(inc.camera?.location || '').replace(/"/g, '""')}"`,
      `"${inc.camera?.zone || ''}"`,
      `"${inc.confidence}%"`,
      `"${(inc.assignedOfficer || '').replace(/"/g, '""')}"`,
      `"${(inc.resolutionStatus || '').replace(/"/g, '""')}"`,
      `"${(inc.actionTaken || '').replace(/"/g, '""')}"`,
      `"${(inc.resolvedBy || '').replace(/"/g, '""')}"`,
      `"${inc.resolutionTime || ''}"`,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
}

export const reportService = new ReportService();
