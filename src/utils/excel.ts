import * as XLSX from 'xlsx';
import type { SupplyPlan, TransferPlan } from '@/types';
import { factories } from '@/data/factories';

export interface ParsedExcelData {
  factoryId: string;
  month: string;
  dailyWaste: number[];
}

export function parseExcelFile(file: File): Promise<ParsedExcelData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);

        const dailyWaste: number[] = [];
        let factoryId = '';
        let month = '';

        jsonData.forEach((row: any, index: number) => {
          if (index === 0) {
            factoryId = row['工厂ID'] || row['factoryId'] || factories[0].id;
            month = row['月份'] || row['month'] || '2024-01';
          }

          const waste = row['垃圾量'] || row['waste'] || row[1] || 0;
          if (typeof waste === 'number' && waste > 0) {
            dailyWaste.push(waste);
          }
        });

        while (dailyWaste.length < 30) {
          dailyWaste.push(dailyWaste[dailyWaste.length - 1] || 1000);
        }

        resolve({ factoryId, month, dailyWaste: dailyWaste.slice(0, 30) });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

export function generateExcelTemplate(): Blob {
  const data = [
    ['工厂ID', '月份', '日期', '垃圾量(吨)'],
    ['F0001', '2024-01', '2024-01-01', 1200],
    ['F0001', '2024-01', '2024-01-02', 1150],
    ['F0001', '2024-01', '2024-01-03', 1300],
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '月度供应计划');
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

  return new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

export function predictCapacityGap(
  dailyWaste: number[],
  dailyCapacity: number,
  historicalData: number[]
): number[] {
  const gap: number[] = [];
  const avgHistorical = historicalData.reduce((a, b) => a + b, 0) / historicalData.length;
  const trendFactor = 1.02;

  dailyWaste.forEach((waste, day) => {
    const predictedCapacity = dailyCapacity * (1 - day * 0.002) * trendFactor;
    const dayGap = waste - predictedCapacity;
    gap.push(Math.round(dayGap * 10) / 10);
  });

  return gap;
}

export function generateTransferPlan(
  targetFactoryId: string,
  gap: number[],
  dailyCapacity: number
): TransferPlan {
  const targetFactory = factories.find(f => f.id === targetFactoryId);
  if (!targetFactory) {
    return {
      sourceFactories: [],
      standbyUnits: [],
      estimatedCost: 0,
      estimatedTime: 0,
    };
  }

  const totalGap = gap.filter(g => g > 0).reduce((a, b) => a + b, 0);

  const nearbyFactories = factories
    .filter(f =>
      f.id !== targetFactoryId &&
      f.provinceId === targetFactory.provinceId &&
      f.dailyCapacity / (f.todayWaste + 100) > 1.1
    )
    .slice(0, 3)
    .map(f => {
      const distance = Math.sqrt(
        Math.pow(f.lng - targetFactory.lng, 2) +
        Math.pow(f.lat - targetFactory.lat, 2)
      ) * 100;
      const availableCapacity = f.dailyCapacity - f.todayWaste;
      const transferAmount = Math.min(availableCapacity * 0.3, totalGap / 3);

      return {
        factoryId: f.id,
        factoryName: f.name,
        amount: Math.round(transferAmount),
        distance: Math.round(distance * 10) / 10,
      };
    });

  const standbyUnits = gap.some(g => g > dailyCapacity * 0.3)
    ? ['2#机组', '3#机组']
    : gap.some(g => g > 0)
    ? ['2#机组']
    : [];

  const estimatedCost = nearbyFactories.reduce(
    (sum, s) => sum + s.amount * s.distance * 5,
    standbyUnits.length * 15000
  );

  return {
    sourceFactories: nearbyFactories,
    standbyUnits,
    estimatedCost: Math.round(estimatedCost),
    estimatedTime: Math.round(totalGap / dailyCapacity * 24),
  };
}

export function createSupplyPlan(parsedData: ParsedExcelData): SupplyPlan {
  const factory = factories.find(f => f.id === parsedData.factoryId) || factories[0];
  const historicalData = Array.from({ length: 30 }, () => factory.todayWaste + (Math.random() - 0.5) * 200);
  const predictedGap = predictCapacityGap(parsedData.dailyWaste, factory.dailyCapacity, historicalData);
  const recommendedPlan = generateTransferPlan(parsedData.factoryId, predictedGap, factory.dailyCapacity);

  return {
    id: `SP-${Date.now()}`,
    factoryId: parsedData.factoryId,
    month: parsedData.month,
    dailyWaste: parsedData.dailyWaste,
    predictedGap,
    recommendedPlan,
  };
}
