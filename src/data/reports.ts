import type { WeeklyReport } from '@/types';
import { factories } from './factories';
import { format, subDays } from 'date-fns';

function generateWeeklyReport(factory: typeof factories[0], weekOffset: number): WeeklyReport {
  const weekEnd = subDays(new Date(), weekOffset * 7);
  const weekStart = subDays(weekEnd, 6);

  const totalPower = 1200 + Math.random() * 800;
  const yoy = (Math.random() - 0.4) * 20;
  const mom = (Math.random() - 0.45) * 15;

  const weeklyData = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(weekEnd, i);
    const dayFactor = 1 + Math.sin(i * 0.5) * 0.1;
    weeklyData.push({
      date: format(date, 'MM-dd'),
      power: Math.round(totalPower / 7 * dayFactor * (0.9 + Math.random() * 0.2)),
      waste: Math.round(totalPower / 7 * dayFactor * (0.9 + Math.random() * 0.2) * 2),
      efficiency: Math.round(factory.efficiency * (0.95 + Math.random() * 0.1)),
    });
  }

  const recommendations = [];
  if (yoy < -5) recommendations.push('发电量同比下降明显，建议检查机组运行状态，优化燃烧参数');
  if (mom < -3) recommendations.push('发电量环比下降，建议分析垃圾热值变化，调整配风方案');
  if (factory.efficiency < 500) recommendations.push('吨垃圾发电量偏低，建议检查余热锅炉效率，考虑清理受热面');
  if (factory.availabilityRate < 90) recommendations.push('设备可用率低于90%，建议优化检修计划，加强日常维护');
  if (factory.heatLossRate > 4) recommendations.push('热灼减率偏高，建议检查燃烧温度和停留时间，优化炉排运行');
  if (recommendations.length === 0) recommendations.push('各项指标正常，建议保持当前运行策略，持续监控排放数据');

  return {
    id: `RPT-${factory.id}-${weekOffset}`,
    factoryId: factory.id,
    factoryName: factory.name,
    weekStart: format(weekStart, 'yyyy-MM-dd'),
    weekEnd: format(weekEnd, 'yyyy-MM-dd'),
    powerGeneration: {
      total: Math.round(totalPower),
      yoy: Math.round(yoy * 10) / 10,
      mom: Math.round(mom * 10) / 10,
    },
    complianceRate: Math.round((95 + Math.random() * 5) * 10) / 10,
    equipmentFailureRate: Math.round((1 + Math.random() * 3) * 10) / 10,
    efficiencyRanking: Math.floor(Math.random() * (factories.length * 0.3)) + 1,
    totalFactories: factories.length,
    heatLossRate: factory.heatLossRate,
    recommendations,
    weeklyData,
  };
}

export function generateReports(): WeeklyReport[] {
  const reports: WeeklyReport[] = [];

  factories
    .filter(() => Math.random() > 0.6)
    .slice(0, 20)
    .forEach(factory => {
      for (let i = 0; i < 4; i++) {
        reports.push(generateWeeklyReport(factory, i));
      }
    });

  return reports.sort(
    (a, b) => new Date(b.weekEnd).getTime() - new Date(a.weekEnd).getTime()
  );
}

export const reports = generateReports();

export function getReportById(id: string): WeeklyReport | undefined {
  return reports.find(r => r.id === id);
}

export function getReportsByFactoryId(factoryId: string): WeeklyReport[] {
  return reports.filter(r => r.factoryId === factoryId);
}

export function getLatestReports(limit: number = 10): WeeklyReport[] {
  return reports.slice(0, limit);
}
