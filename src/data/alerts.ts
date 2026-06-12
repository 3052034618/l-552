import type { Alert, ApprovalStep, AlertType } from '@/types';
import { factories, units } from './factories';

const parameterNames: Record<string, string> = {
  so2: '二氧化硫浓度',
  nox: '氮氧化物浓度',
  particulate: '颗粒物浓度',
  availability: '设备可用率',
};

const thresholds: Record<string, number> = {
  so2: 100,
  nox: 300,
  particulate: 30,
  availability: 85,
};

function generateApprovalSteps(alertId: string, progress: number): ApprovalStep[] {
  const roles = ['shiftSupervisor', 'factory', 'epa'] as const;
  const roleNames = {
    shiftSupervisor: '张值长',
    factory: '李厂长',
    epa: '王科长',
  };

  return roles.map((role, index) => {
    const status = index < progress
      ? 'approved'
      : index === progress
      ? 'pending'
      : 'pending';

    return {
      id: `${alertId}-step-${index}`,
      alertId,
      role,
      status,
      comment: status === 'approved'
        ? ['情况属实，建议调整燃烧参数', '同意调整，已安排技术人员', '批准调整，注意监控排放'][index]
        : '',
      timestamp: status === 'approved'
        ? new Date(Date.now() - (2 - index) * 30 * 60 * 1000)
        : undefined,
      operatorName: status === 'approved' ? roleNames[role] : undefined,
    };
  });
}

export function generateAlerts(): Alert[] {
  const alerts: Alert[] = [];

  const emissionFactories = factories
    .filter(() => Math.random() > 0.85)
    .slice(0, 6);

  emissionFactories.forEach((factory, index) => {
    const params = ['so2', 'nox', 'particulate'];
    const param = params[index % params.length];
    const isLevel2 = Math.random() > 0.5;
    const factoryUnits = units.filter(u => u.factoryId === factory.id);
    const unitId = factoryUnits.length > 0 ? factoryUnits[0].id : undefined;

    alerts.push({
      id: `A${String(index + 1).padStart(4, '0')}`,
      factoryId: factory.id,
      unitId,
      type: 'emission',
      level: isLevel2 ? 2 : 1,
      status: isLevel2 ? 'processing' : 'pending',
      startTime: new Date(Date.now() - (isLevel2 ? 90 : 25) * 60 * 1000),
      duration: isLevel2 ? 90 : 25,
      threshold: thresholds[param],
      currentValue: Math.round(thresholds[param] * (1.15 + Math.random() * 0.2) * 10) / 10,
      parameterName: parameterNames[param],
      approvalSteps: isLevel2 ? generateApprovalSteps(`A${String(index + 1).padStart(4, '0')}`, 1) : [],
    });
  });

  const lowAvailabilityFactories = factories
    .filter(f => f.availabilityRate < 87)
    .slice(0, 3);

  lowAvailabilityFactories.forEach((factory, index) => {
    const isLevel2 = Math.random() > 0.5;

    alerts.push({
      id: `AV${String(index + 1).padStart(4, '0')}`,
      factoryId: factory.id,
      type: 'availability',
      level: isLevel2 ? 2 : 1,
      status: isLevel2 ? 'processing' : 'pending',
      startTime: new Date(Date.now() - (isLevel2 ? 180 : 150) * 60 * 1000),
      duration: isLevel2 ? 180 : 150,
      threshold: 85,
      currentValue: Math.round((78 + Math.random() * 6) * 10) / 10,
      parameterName: parameterNames.availability,
      approvalSteps: isLevel2 ? generateApprovalSteps(`AV${String(index + 1).padStart(4, '0')}`, 2) : [],
    });
  });

  const resolvedAlerts = factories
    .filter(() => Math.random() > 0.9)
    .slice(0, 4)
    .map((factory, index) => {
      const params = ['so2', 'nox', 'particulate'];
      const param = params[index % params.length];

      return {
        id: `R${String(index + 1).padStart(4, '0')}`,
        factoryId: factory.id,
        type: 'emission' as AlertType,
        level: 1 as const,
        status: 'resolved' as const,
        startTime: new Date(Date.now() - (120 + index * 30) * 60 * 1000),
        duration: 15 + index * 5,
        threshold: thresholds[param],
        currentValue: Math.round(thresholds[param] * 0.8 * 10) / 10,
        parameterName: parameterNames[param],
        approvalSteps: generateApprovalSteps(`R${String(index + 1).padStart(4, '0')}`, 3),
      };
    });

  return [...alerts, ...resolvedAlerts].sort(
    (a, b) => b.startTime.getTime() - a.startTime.getTime()
  );
}

export const alerts = generateAlerts();

export function getAlertById(id: string): Alert | undefined {
  return alerts.find(a => a.id === id);
}

export function getActiveAlerts(): Alert[] {
  return alerts.filter(a => a.status !== 'resolved');
}

export function getAlertsByFactoryId(factoryId: string): Alert[] {
  return alerts.filter(a => a.factoryId === factoryId);
}
