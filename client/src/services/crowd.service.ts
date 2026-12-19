import { apiService } from './api';
import type { KPIMetric } from '../types/dashboard.types';
import type { PlatformData, Insight } from '../components/crowd-analytics/CrowdAnalyticsComponents';

const ZONE_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export class CrowdService {
  async getCrowdSummary() {
    try {
      const data = await apiService.getCrowdAnalytics();
      return data;
    } catch (err) {
      console.error('[CrowdService] Failed fetching crowd summary:', err);
      throw err;
    }
  }

  async getCrowdMetrics(): Promise<KPIMetric[]> {
    try {
      const data = await apiService.getCrowdAnalytics();
      // Map from server's real data — no hardcoded fallbacks
      const kpis: any[] = data.kpis ?? [];
      if (kpis.length > 0) {
        return kpis.map((k: any, idx: number) => ({
          id: k.id ?? `kpi-${Date.now()}-${idx}`,
          title: k.title ?? '',
          value: Number.isFinite(Number(k.value)) ? Number(k.value) : 0,
          formattedValue: k.formattedValue,
          trend: (k.trend ?? 'neutral') as 'up' | 'down' | 'neutral',
          change: k.change ?? 0,
          trendLabel: k.trendLabel ?? '',
          iconName: (k.iconName ?? 'Activity') as any,
          statusColor: (k.statusColor ?? 'blue') as any,
        }));
      }
      // If no data from DB yet, return empty (not fake values)
      return [];
    } catch (err) {
      console.warn('[CrowdService] Failed crowd metrics:', err);
      return [];
    }
  }

  async getPlatformCrowdData(): Promise<PlatformData[]> {
    try {
      const data = await apiService.getCrowdAnalytics();
      const platforms: any[] = data.platforms ?? data.zoneDistribution ?? [];
      if (platforms.length > 0) {
        return platforms.map((z: any, i: number) => {
          const capacity = Number(z.capacity) > 0 ? Number(z.capacity) : 120;
          const people = Number(z.people ?? z.count ?? z.currentCount ?? 0);
          const occupancy = Number.isFinite(Number(z.occupancy))
            ? Number(z.occupancy)
            : capacity > 0 ? Math.min(100, Math.round((people / capacity) * 100)) : 0;
          return {
            id: z.id ?? `platform-${i}`,
            name: z.name ?? z.zone ?? `Zone ${i + 1}`,
            people,
            capacity,
            occupancy,
            status: (z.status ?? (occupancy > 85 ? 'Critical' : occupancy > 65 ? 'Busy' : occupancy > 40 ? 'Moderate' : 'Low')) as any,
            trend: (z.trend ?? 'neutral') as any,
            camera: z.camera ?? `CAM-${i + 1}`,
            lastUpdate: z.lastUpdate ?? (z.lastTelemetryAt ? new Date(z.lastTelemetryAt).toLocaleTimeString() : null),
          };
        });
      }
      return [];
    } catch (err) {
      console.warn('[CrowdService] Failed platform data:', err);
      return [];
    }
  }

  async getDensityTimeline(): Promise<{ time: string; passengers: number }[]> {
    try {
      const data = await apiService.getCrowdAnalytics();
      const timeline: any[] = data.density24h ?? data.hourlyDensity ?? [];
      if (timeline.length > 0) {
        return timeline.map((d: any) => ({
          time: d.time ?? d.hour ?? '',
          passengers: Number.isFinite(Number(d.passengers ?? d.count ?? d.densityPercent)) ? Number(d.passengers ?? d.count ?? d.densityPercent) : 0,
        }));
      }
      return [];
    } catch (err) {
      console.warn('[CrowdService] Failed density timeline:', err);
      return [];
    }
  }

  async getFlowData(): Promise<{ period: string; flow: number }[]> {
    try {
      const data = await apiService.getCrowdAnalytics();
      const flows: any[] = data.flowData ?? data.flow ?? [];
      if (flows.length > 0) {
        return flows.map((f: any) => ({
          period: f.period ?? f.time ?? '',
          flow: Number.isFinite(Number(f.flow ?? f.count)) ? Number(f.flow ?? f.count) : 0,
        }));
      }
      return [];
    } catch (err) {
      console.warn('[CrowdService] Failed flow data:', err);
      return [];
    }
  }

  async getZoneDistribution(): Promise<{ name: string; value: number; color: string }[]> {
    try {
      const data = await apiService.getCrowdAnalytics();
      const zones: any[] = data.zoneData ?? data.zoneDistribution ?? [];
      if (zones.length > 0) {
        return zones.map((z: any, i: number) => ({
          name: z.name ?? z.zone ?? `Zone ${i + 1}`,
          value: Number.isFinite(Number(z.value ?? z.percentage ?? z.count)) ? Number(z.value ?? z.percentage ?? z.count) : 0,
          color: z.color ?? ZONE_COLORS[i % ZONE_COLORS.length],
        }));
      }
      return [];
    } catch (err) {
      console.warn('[CrowdService] Failed zone distribution:', err);
      return [];
    }
  }

  async getWeeklyTrend(): Promise<{ day: string; crowd: number }[]> {
    try {
      const data = await apiService.getCrowdAnalytics();
      const trend: any[] = data.weeklyTrend ?? data.trendData ?? data.weekly ?? [];
      if (trend.length > 0) {
        return trend.map((t: any) => ({
          day: t.day ?? t.date ?? '',
          crowd: Number.isFinite(Number(t.crowd ?? t.count)) ? Number(t.crowd ?? t.count) : 0,
        }));
      }
      return [];
    } catch (err) {
      console.warn('[CrowdService] Failed weekly trend:', err);
      return [];
    }
  }

  async getInsights(): Promise<Insight[]> {
    try {
      const data = await apiService.getCrowdAnalytics();
      const insights: any[] = data.insights ?? data.aiInsights ?? [];
      if (insights.length > 0) {
        return insights.map((ins: any): Insight => ({
          id: ins.id ?? `ins-${ins.timestamp ?? Date.now()}`,
          message: ins.message || ins.description || ins.title || 'Insight',
          confidence: Number.isFinite(Number(ins.confidence)) ? Number(ins.confidence) : 90,
          time: ins.time || (ins.timestamp ? new Date(ins.timestamp).toLocaleTimeString() : 'Just now'),
          actionRequired: Boolean(ins.actionRequired ?? ins.action),
          type: ins.type || 'info',
          title: ins.title || ins.message || 'Insight',
          description: ins.description || ins.message || '',
          location: ins.location || 'Station',
        }));
      }
      return [];
    } catch (err) {
      console.warn('[CrowdService] Failed insights:', err);
      return [];
    }
  }
}

export const crowdService = new CrowdService();
