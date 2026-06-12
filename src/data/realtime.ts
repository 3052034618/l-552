import type { RealtimeData, HistoryDataPoint, EmissionDataPoint, MaintenanceRecord } from '@/types';
import { units } from './factories';

function randomFluctuation(base: number, range: number): number {
  return Math.round((base + (Math.random() - 0.5) * 2 * range) * 10) / 10;
}

export function generateRealtimeData(unitId: string): RealtimeData {
  return {
    id: `RT${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
    unitId,
    timestamp: new Date(),
    furnaceTemp: randomFluctuation(950, 80),
    steamPressure: randomFluctuation(4.0, 0.3),
    powerGeneration: randomFluctuation(12, 2),
    wasteProcessed: randomFluctuation(25, 3),
    so2: Math.random() > 0.9 ? randomFluctuation(120, 20) : randomFluctuation(45, 15),
    nox: Math.random() > 0.9 ? randomFluctuation(350, 30) : randomFluctuation(180, 40),
    particulate: Math.random() > 0.95 ? randomFluctuation(35, 5) : randomFluctuation(12, 5),
  };
}

export function generateAllRealtimeData(): Map<string, RealtimeData> {
  const data = new Map<string, RealtimeData>();
  units.forEach(unit => {
    data.set(unit.id, generateRealtimeData(unit.id));
  });
  return data;
}

export function generate7DayHistory(factoryId: string, unitIds: string[]): HistoryDataPoint[][] {
  const result: HistoryDataPoint[][] = [];
  const now = new Date();

  unitIds.forEach((unitId, unitIndex) => {
    const points: HistoryDataPoint[] = [];
    const baseEfficiency = 500 + unitIndex * 30;

    for (let day = 6; day >= 0; day--) {
      for (let hour = 0; hour < 24; hour += 4) {
        const time = new Date(now);
        time.setDate(time.getDate() - day);
        time.setHours(hour, 0, 0, 0);

        const hourFactor = 1 + Math.sin((hour - 6) * Math.PI / 12) * 0.15;
        const dayFactor = 1 + (Math.random() - 0.5) * 0.1;
        const power = (10 + unitIndex * 2) * hourFactor * dayFactor;
        const waste = power * 2.1;
        const efficiency = baseEfficiency * hourFactor + (Math.random() - 0.5) * 20;

        points.push({
          time: time.toISOString().slice(5, 16).replace('T', ' '),
          powerGeneration: Math.round(power * 10) / 10,
          wasteProcessed: Math.round(waste * 10) / 10,
          efficiency: Math.round(efficiency * 10) / 10,
        });
      }
    }
    result.push(points);
  });

  return result;
}

export function generateEmissionDistribution(factoryId: string, unitIds: string[]): EmissionDataPoint[] {
  const points: EmissionDataPoint[] = [];
  const now = new Date();

  for (let day = 6; day >= 0; day--) {
    for (let hour = 0; hour < 24; hour += 3) {
      const time = new Date(now);
      time.setDate(time.getDate() - day);
      time.setHours(hour, 0, 0, 0);

      const hasAnomaly = Math.random() > 0.92;

      points.push({
        time: time.toISOString().slice(5, 16).replace('T', ' '),
        so2: hasAnomaly ? randomFluctuation(115, 15) : randomFluctuation(45, 12),
        nox: hasAnomaly ? randomFluctuation(320, 25) : randomFluctuation(175, 35),
        particulate: hasAnomaly ? randomFluctuation(32, 4) : randomFluctuation(11, 4),
      });
    }
  }

  return points;
}

export function generateMaintenanceRecords(unitIds: string[]): MaintenanceRecord[] {
  const records: MaintenanceRecord[] = [];
  const types: Array<'scheduled' | 'emergency' | 'inspection'> = ['scheduled', 'scheduled', 'inspection', 'emergency'];
  const statuses: Array<'completed' | 'in_progress' | 'scheduled'> = ['completed', 'completed', 'completed', 'in_progress', 'scheduled'];

  unitIds.forEach((unitId, unitIndex) => {
    const count = 3 + Math.floor(Math.random() * 4);

    for (let i = 0; i < count; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const daysAgo = i * 25 + Math.floor(Math.random() * 20);
      const startTime = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      const duration = type === 'emergency' ? 4 + Math.random() * 8 : 8 + Math.random() * 16;
      const endTime = status === 'completed'
        ? new Date(startTime.getTime() + duration * 60 * 60 * 1000)
        : status === 'in_progress'
        ? undefined
        : new Date(startTime.getTime() + duration * 60 * 60 * 1000);

      const descriptions = {
        scheduled: [
          '定期检修：炉排更换',
          '年度大修：余热锅炉清灰',
          '季度维护：烟气净化系统检查',
          '月度保养：燃烧器校准',
        ],
        emergency: [
          '紧急维修：引风机故障',
          '故障抢修：炉温控制系统异常',
          '突发停机：液压系统泄漏',
        ],
        inspection: [
          '安全检查：压力容器检测',
          '环保检测：排放系统校准',
          '设备巡检：电气系统维护',
        ],
      };

      records.push({
        id: `M${unitIndex}${i}${Date.now()}`,
        unitId,
        startTime,
        endTime,
        type,
        description: descriptions[type][Math.floor(Math.random() * descriptions[type].length)],
        status,
      });
    }
  });

  return records.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
}
