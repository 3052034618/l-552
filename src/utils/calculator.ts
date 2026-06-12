import { EMISSION_THRESHOLDS } from '@/types';
import type { EmissionDataPoint, RealtimeData } from '@/types';

export function calculateEfficiency(powerGeneration: number, wasteProcessed: number): number {
  if (wasteProcessed === 0) return 0;
  return Math.round((powerGeneration / wasteProcessed) * 1000 * 10) / 10;
}

export function calculateHeatLossRate(bottomAsh: number, inputWaste: number): number {
  if (inputWaste === 0) return 0;
  return Math.round((bottomAsh / inputWaste) * 100 * 10) / 10;
}

export function calculateComplianceRate(emissionData: EmissionDataPoint[]): number {
  if (emissionData.length === 0) return 100;

  let compliantCount = 0;

  emissionData.forEach(data => {
    const so2Ok = data.so2 <= EMISSION_THRESHOLDS.so2;
    const noxOk = data.nox <= EMISSION_THRESHOLDS.nox;
    const particulateOk = data.particulate <= EMISSION_THRESHOLDS.particulate;
    if (so2Ok && noxOk && particulateOk) {
      compliantCount++;
    }
  });

  return Math.round((compliantCount / emissionData.length) * 100 * 10) / 10;
}

export function calculateAvailabilityRate(totalHours: number, downtimeHours: number): number {
  if (totalHours === 0) return 0;
  return Math.round(((totalHours - downtimeHours) / totalHours) * 100 * 10) / 10;
}

export function checkEmissionAlert(data: RealtimeData): { parameter: string; exceeded: boolean } | null {
  if (data.so2 > EMISSION_THRESHOLDS.so2) {
    return { parameter: 'so2', exceeded: true };
  }
  if (data.nox > EMISSION_THRESHOLDS.nox) {
    return { parameter: 'nox', exceeded: true };
  }
  if (data.particulate > EMISSION_THRESHOLDS.particulate) {
    return { parameter: 'particulate', exceeded: true };
  }
  return null;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分钟`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`;
}

export function formatNumber(value: number, decimals: number = 1): string {
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function getTrendClass(current: number, previous: number): string {
  const diff = current - previous;
  if (diff > 0.5) return 'text-emerald-400';
  if (diff < -0.5) return 'text-red-400';
  return 'text-slate-400';
}

export function getStatusColor(rate: number, thresholds: { good: number; warn: number }): string {
  if (rate >= thresholds.good) return 'text-success-500';
  if (rate >= thresholds.warn) return 'text-warning-500';
  return 'text-danger-500';
}