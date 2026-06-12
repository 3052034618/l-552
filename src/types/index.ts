export type UserRole = 'group' | 'region' | 'factory' | 'shiftSupervisor' | 'epa';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  factoryId?: string;
  regionId?: string;
  avatar: string;
}

export interface Province {
  id: string;
  name: string;
  totalCapacity: number;
  dailyWaste: number;
  powerGeneration: number;
  factoryCount: number;
  lng: number;
  lat: number;
}

export interface Factory {
  id: string;
  name: string;
  provinceId: string;
  address: string;
  dailyCapacity: number;
  unitCount: number;
  efficiency: number;
  complianceRate: number;
  availabilityRate: number;
  lng: number;
  lat: number;
  todayWaste: number;
  todayPower: number;
  heatLossRate: number;
}

export interface Unit {
  id: string;
  factoryId: string;
  name: string;
  capacity: number;
  status: 'running' | 'standby' | 'maintenance';
  availabilityRate: number;
  totalRunningHours: number;
  lastMaintenanceDate: string;
}

export interface RealtimeData {
  id: string;
  unitId: string;
  timestamp: Date;
  furnaceTemp: number;
  steamPressure: number;
  powerGeneration: number;
  wasteProcessed: number;
  so2: number;
  nox: number;
  particulate: number;
}

export interface HistoryDataPoint {
  time: string;
  powerGeneration: number;
  wasteProcessed: number;
  efficiency: number;
}

export interface EmissionDataPoint {
  time: string;
  so2: number;
  nox: number;
  particulate: number;
}

export type AlertType = 'emission' | 'availability' | 'capacity';
export type AlertLevel = 1 | 2;
export type AlertStatus = 'pending' | 'processing' | 'approved' | 'resolved';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface Alert {
  id: string;
  factoryId: string;
  unitId?: string;
  type: AlertType;
  level: AlertLevel;
  status: AlertStatus;
  startTime: Date;
  duration: number;
  threshold: number;
  currentValue: number;
  parameterName: string;
  approvalSteps: ApprovalStep[];
}

export interface ApprovalStep {
  id: string;
  alertId: string;
  role: UserRole;
  status: ApprovalStatus;
  comment: string;
  timestamp?: Date;
  operatorName?: string;
}

export interface MaintenanceRecord {
  id: string;
  unitId: string;
  startTime: Date;
  endTime?: Date;
  type: 'scheduled' | 'emergency' | 'inspection';
  description: string;
  status: 'completed' | 'in_progress' | 'scheduled';
}

export interface SupplyPlan {
  id: string;
  factoryId: string;
  month: string;
  dailyWaste: number[];
  predictedGap: number[];
  recommendedPlan: TransferPlan;
}

export interface TransferPlan {
  sourceFactories: { factoryId: string; factoryName: string; amount: number; distance: number }[];
  standbyUnits: string[];
  estimatedCost: number;
  estimatedTime: number;
}

export interface WeeklyReport {
  id: string;
  factoryId: string;
  factoryName: string;
  weekStart: string;
  weekEnd: string;
  powerGeneration: {
    total: number;
    yoy: number;
    mom: number;
  };
  complianceRate: number;
  equipmentFailureRate: number;
  efficiencyRanking: number;
  totalFactories: number;
  heatLossRate: number;
  recommendations: string[];
  weeklyData: {
    date: string;
    power: number;
    waste: number;
    efficiency: number;
  }[];
}

export interface EmissionThresholds {
  so2: number;
  nox: number;
  particulate: number;
}

export const EMISSION_THRESHOLDS: EmissionThresholds = {
  so2: 100,
  nox: 300,
  particulate: 30,
};

export const ROLE_NAMES: Record<UserRole, string> = {
  group: '集团管理员',
  region: '区域经理',
  factory: '厂长',
  shiftSupervisor: '值长',
  epa: '环保局',
};

export const ALERT_TYPE_NAMES: Record<AlertType, string> = {
  emission: '排放超标',
  availability: '设备可用率低',
  capacity: '处理能力不足',
};

export const UNIT_STATUS_NAMES: Record<Unit['status'], string> = {
  running: '运行中',
  standby: '备用',
  maintenance: '检修中',
};
