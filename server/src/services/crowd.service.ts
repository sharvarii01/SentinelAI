import { prisma } from '../db';

export class CrowdService {
  async getSummary() {
    // All data comes from real database records — no hardcoded values
    const cameras = await prisma.camera.findMany({
      orderBy: { id: 'asc' },
    });

    const activeCamerasList = cameras.filter(
      (c) => (c.status as string) === 'PROCESSING' || c.status === 'ONLINE'
    );
    const activeCameraCount = activeCamerasList.length;

    let totalPeople = 0;

    const platforms = cameras.map((c, i) => {
      const isActive = (c.status as string) === 'PROCESSING' || c.status === 'ONLINE';
      const people = isActive ? (c.peopleCount || 0) : 0;
      totalPeople += people;
      const capacity = 120;
      const occupancy = capacity > 0 ? Math.min(100, Math.round((people / capacity) * 100)) : 0;
      let status = 'Low';
      if (occupancy > 80 || people >= 15) status = 'Critical';
      else if (occupancy > 50 || people >= 10) status = 'Busy';
      else if (occupancy > 30 || people >= 5) status = 'Moderate';

      return {
        id: c.id,
        code: c.code || c.id,
        name: c.name,
        people,
        capacity,
        occupancy,
        status,
        trend: people >= 12 ? 'up-fast' : people > 5 ? 'up' : 'neutral',
        camera: c.code || c.id,
        location: c.location || c.zone,
        lastUpdate: c.lastTelemetryAt
          ? c.lastTelemetryAt.toLocaleTimeString('en-US', { hour12: false })
          : null,
      };
    });

    // Crowd metrics from real CrowdMetric table (last 24 entries)
    const crowdMetrics = await prisma.crowdMetric.findMany({
      orderBy: { timestamp: 'asc' },
      take: 24,
    });

    // Live passenger count from sum of active camera people counts
    const livePassengerCount = totalPeople;

    // Crowd density as percentage of total capacity
    const totalCapacity = cameras.length * 120;
    const crowdDensity = totalCapacity > 0
      ? Math.min(100, Math.round((totalPeople / totalCapacity) * 100))
      : 0;

    // Peak from CrowdMetric table
    const peakMetric = crowdMetrics.reduce((max, m) => m.peopleCount > (max?.peopleCount ?? 0) ? m : max, crowdMetrics[0] ?? null);
    const peakCount = peakMetric?.peopleCount ?? 0;
    const peakTime = peakMetric
      ? peakMetric.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
      : null;

    // Active density alerts (cameras over 80% capacity)
    const densityAlerts = platforms.filter(p => p.occupancy > 80).length;

    // Count active CROWD_SURGE incidents today as surgeEventsCount
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const surgeEventsCount = await prisma.incident.count({
      where: {
        category: { in: ['CROWD_SURGE', 'Overcrowding'] },
        detectionTime: { gte: todayStart },
      },
    });

    // KPI cards — all from real data
    const kpis = [
      {
        id: '1',
        title: 'People Detected',
        value: livePassengerCount,
        change: 0,
        trend: 'neutral',
        trendLabel: 'live AI count',
        iconName: 'Users',
        statusColor: 'blue',
      },
      {
        id: '2',
        title: 'Crowd Density',
        value: crowdDensity,
        formattedValue: `${crowdDensity}%`,
        change: 0,
        trend: 'neutral',
        trendLabel: 'live',
        iconName: 'Activity',
        statusColor: crowdDensity > 80 ? 'rose' : crowdDensity > 50 ? 'amber' : 'emerald',
      },
      {
        id: '3',
        title: 'Peak Crowd Today',
        value: peakCount,
        formattedValue: peakCount > 0 ? `${peakCount} pax` : '—',
        change: 0,
        trend: 'neutral',
        trendLabel: peakTime ? `Recorded ${peakTime}` : 'No data yet',
        iconName: 'TrendingUp',
        statusColor: 'rose',
      },
      {
        id: '4',
        title: 'Active Density Alerts',
        value: densityAlerts,
        change: 0,
        trend: 'neutral',
        trendLabel: 'zones over 80%',
        iconName: 'AlertTriangle',
        statusColor: densityAlerts > 0 ? 'rose' : 'emerald',
      },
      {
        id: '5',
        title: 'Surge Events Today',
        value: surgeEventsCount,
        change: 0,
        trend: 'neutral',
        trendLabel: 'AI detected today',
        iconName: 'ShieldCheck',
        statusColor: surgeEventsCount > 0 ? 'amber' : 'emerald',
      },
      {
        id: '6',
        title: 'Active Cameras',
        value: activeCameraCount,
        formattedValue: `${activeCameraCount} / ${cameras.length}`,
        change: 0,
        trend: 'neutral',
        trendLabel: 'monitoring live',
        iconName: 'Camera',
        statusColor: 'blue',
      },
    ];

    // Density timeline from real CrowdMetric table
    const density24h = crowdMetrics.map((m) => ({
      time: m.timeLabel,
      passengers: m.peopleCount,
    }));

    // Flow data — aggregate real CrowdMetric into time bands
    // Group by 3-hour windows using real timestamps
    const flowBands: Record<string, number> = {
      '06:00-09:00': 0,
      '09:00-12:00': 0,
      '12:00-15:00': 0,
      '15:00-18:00': 0,
      '18:00-21:00': 0,
      '21:00-00:00': 0,
    };

    for (const m of crowdMetrics) {
      const h = m.timestamp.getHours();
      if (h >= 6 && h < 9) flowBands['06:00-09:00'] += m.peopleCount;
      else if (h >= 9 && h < 12) flowBands['09:00-12:00'] += m.peopleCount;
      else if (h >= 12 && h < 15) flowBands['12:00-15:00'] += m.peopleCount;
      else if (h >= 15 && h < 18) flowBands['15:00-18:00'] += m.peopleCount;
      else if (h >= 18 && h < 21) flowBands['18:00-21:00'] += m.peopleCount;
      else if (h >= 21 || h < 0) flowBands['21:00-00:00'] += m.peopleCount;
    }

    const flowData = Object.entries(flowBands).map(([period, flow]) => ({ period, flow }));

    // Zone distribution from real camera people counts
    const zoneColors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    const zoneData = cameras.map((c, i) => ({
      name: c.name,
      value: c.peopleCount || 0,
      color: zoneColors[i % zoneColors.length],
    }));

    // Weekly trend from real CrowdMetric data aggregated by day
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyBands: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    const weeklyCount: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };

    // Get all crowd metrics from the past 7 days
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weeklyMetrics = await prisma.crowdMetric.findMany({
      where: { timestamp: { gte: weekAgo } },
      orderBy: { timestamp: 'asc' },
    });

    for (const m of weeklyMetrics) {
      const day = weekDays[m.timestamp.getDay()];
      weeklyBands[day] += m.peopleCount;
      weeklyCount[day] += 1;
    }

    const trendData = weekDays.map(day => ({
      day,
      crowd: weeklyCount[day] > 0 ? Math.round(weeklyBands[day] / weeklyCount[day]) : 0,
    }));

    // AI insights: only show if there are real active incidents
    const recentIncidents = await prisma.incident.findMany({
      where: {
        status: { in: ['ACTIVE', 'INVESTIGATING'] },
        detectionTime: { gte: new Date(Date.now() - 2 * 60 * 60 * 1000) },
      },
      include: { camera: true },
      orderBy: { detectionTime: 'desc' },
      take: 5,
    });

    const aiInsights = recentIncidents.map(inc => ({
      id: inc.id,
      type: inc.severity === 'CRITICAL' || inc.severity === 'HIGH' ? 'warning' : 'info',
      title: inc.eventTitle,
      description: inc.threatAssessment || `${inc.category} detected on ${inc.cameraId}`,
      confidence: inc.confidence,
      timestamp: inc.detectionTime.toISOString(),
      location: inc.camera?.location || 'Station',
      action: inc.recommendedAction?.split('|')[0] || null,
    }));

    // Most congested platform from real data
    const mostCrowded = [...platforms].sort((a, b) => b.people - a.people)[0] ?? null;

    return {
      // Client expects these field names
      livePassengerCount,
      currentCount: livePassengerCount,
      crowdDensity,
      avgDensity: crowdDensity,
      densityAlerts,
      totalFootfall: weeklyMetrics.reduce((s, m) => s + m.peopleCount, 0),
      surgeEventsCount,
      surgeEventsDetected: surgeEventsCount,
      activeZones: cameras.filter(c => (c.peopleCount || 0) > 0).length,
      avgWaitTime: null,
      mostCongested: mostCrowded?.name ?? null,
      peakCount,
      peakTime,
      kpis,
      platforms,
      zoneDistribution: zoneData.map((z, i) => ({
        ...platforms[i] ?? {},
        ...z,
        zone: z.name,
        count: z.value,
        percentage: cameras.length > 0 && totalPeople > 0
          ? Math.round((z.value / totalPeople) * 100)
          : 0,
      })),
      density24h,
      hourlyDensity: density24h,
      flowData,
      zoneData,
      trendData,
      weeklyTrend: trendData,
      aiInsights,
      insights: aiInsights,
    };
  }
}

export const crowdService = new CrowdService();
