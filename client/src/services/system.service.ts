import { apiService } from './api';
import type { SystemPerformance } from '../types/dashboard.types';

export class SystemService {
  async getStatus(): Promise<SystemPerformance> {
    try {
      const status = await apiService.getSystemStatus();
      return {
        cpu: {
          usagePercent: status.cpuUsage || 28,
          cores: 16,
          model: 'Xeon',
          temperature: 55,
        },
        memory: {
          usedGb: Math.round((status.ramUsage || 42) * 64 / 100),
          totalGb: 64,
          usagePercent: status.ramUsage || 42,
          type: 'DDR5',
        },
        storage: {
          usedTb: 4.2,
          totalTb: 10,
          usagePercent: Math.round(4.2 / 10 * 100),
          poolType: 'NVMe',
        },
        gpu: {
          name: 'RTX 6000',
          vramUsedGb: 12,
          vramTotalGb: 24,
          loadPercent: status.gpuUsage || 36,
          tempC: 62,
        },
        inference: {
          avgLatencyMs: status.inferenceLatencyMs || 16,
          p99LatencyMs: (status.inferenceLatencyMs || 16) + 12,
          framesProcessedSec: status.fps || 30,
          activeModels: 2,
        },
      };
    } catch (err) {
      console.warn('⚠️ [SystemService] Failed fetching system performance:', err);
      return {
        cpu: { usagePercent: 0, cores: 16, model: 'Xeon', temperature: 0 },
        memory: { usedGb: 0, totalGb: 64, usagePercent: 0, type: 'DDR5' },
        storage: { usedTb: 0, totalTb: 10, usagePercent: 0, poolType: 'NVMe' },
        gpu: { name: 'RTX 6000', vramUsedGb: 0, vramTotalGb: 24, loadPercent: 0, tempC: 0 },
        inference: { avgLatencyMs: 0, p99LatencyMs: 0, framesProcessedSec: 0, activeModels: 0 },
      };
    }
  }

  async getHealth() {
    return apiService.getSystemHealth();
  }

  async getTelemetry() {
    return apiService.getSystemTelemetry();
  }
}

export const systemService = new SystemService();
