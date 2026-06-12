import { create } from 'zustand';
import type { User, Factory, Alert, RealtimeData, SupplyPlan, WeeklyReport, UserRole, Unit, ApprovalStatus, AlertStatus } from '@/types';
import { factories, getFactoryById as getDataFactoryById, getUnitsByFactoryId as getDataUnitsByFactoryId, getFactoriesByProvinceId } from '@/data/factories';
import { provinces } from '@/data/provinces';
import { alerts, getActiveAlerts, getAlertById } from '@/data/alerts';
import { reports } from '@/data/reports';
import { generateAllRealtimeData, generateRealtimeData } from '@/data/realtime';
import { demoUsers, authenticate } from '@/data/users';

interface AppState {
  user: User | null;
  selectedProvince: string | null;
  selectedFactory: string | null;
  factories: Factory[];
  units: Map<string, Unit[]>;
  realtimeData: Map<string, RealtimeData>;
  alerts: Alert[];
  reports: WeeklyReport[];
  supplyPlans: SupplyPlan[];
  loading: boolean;
  error: string | null;
  realtimeUpdateInterval: number | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  loginAsRole: (role: UserRole) => void;
  setSelectedProvince: (provinceId: string | null) => void;
  setSelectedFactory: (factoryId: string | null) => void;
  getFilteredFactories: () => Factory[];
  getFactoryById: (id: string) => Factory | undefined;
  getUnitsByFactoryId: (factoryId: string) => Unit[];
  updateAlertApproval: (alertId: string, role: UserRole, approved: boolean, comment: string) => void;
  addSupplyPlan: (plan: SupplyPlan) => void;
  startRealtimeUpdates: () => void;
  stopRealtimeUpdates: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  selectedProvince: null,
  selectedFactory: null,
  factories,
  units: new Map(),
  realtimeData: new Map(),
  alerts,
  reports,
  supplyPlans: [],
  loading: false,
  error: null,
  realtimeUpdateInterval: null,

  login: async (username: string, password: string) => {
    set({ loading: true });
    await new Promise(resolve => setTimeout(resolve, 500));
    const user = authenticate(username, password);
    if (user) {
      set({ user, loading: false, error: null });
      get().startRealtimeUpdates();
      return true;
    }
    set({ loading: false, error: '用户名或密码错误' });
    return false;
  },

  logout: () => {
    get().stopRealtimeUpdates();
    set({ user: null, selectedProvince: null, selectedFactory: null });
  },

  loginAsRole: (role: UserRole) => {
    const user = demoUsers[role];
    set({ user, loading: false, error: null });
    get().startRealtimeUpdates();
  },

  setSelectedProvince: (provinceId: string | null) => {
    set({ selectedProvince: provinceId, selectedFactory: null });
  },

  setSelectedFactory: (factoryId: string | null) => {
    set({ selectedFactory: factoryId });
    if (factoryId) {
      const { units } = get();
      if (!units.has(factoryId)) {
        const factoryUnits = getDataUnitsByFactoryId(factoryId);
        set(state => {
          const newUnits = new Map(state.units);
          newUnits.set(factoryId, factoryUnits);
          return { units: newUnits };
        });
      }
    }
  },

  getFilteredFactories: () => {
    const { selectedProvince, user, factories } = get();

    if (user?.role === 'factory' || user?.role === 'shiftSupervisor') {
      return factories.filter(f => f.id === user.factoryId);
    }

    if (user?.role === 'region') {
      return factories.filter(f => {
        const province = provinces.find(p => p.id === f.provinceId);
        return province?.id === user.regionId ||
               ['110000', '120000', '130000'].includes(f.provinceId);
      });
    }

    if (selectedProvince) {
      return getFactoriesByProvinceId(selectedProvince);
    }

    return factories;
  },

  getFactoryById: (id: string) => {
    return get().factories.find(f => f.id === id);
  },

  getUnitsByFactoryId: (factoryId: string) => {
    const { units } = get();
    const cached = units.get(factoryId);
    if (cached) return cached;
    return getDataUnitsByFactoryId(factoryId);
  },

  updateAlertApproval: (alertId: string, role: UserRole, approved: boolean, comment: string) => {
    set(state => {
      const newAlerts = state.alerts.map(alert => {
        if (alert.id !== alertId) return alert;

        const roleOrder: UserRole[] = ['shiftSupervisor', 'factory', 'epa'];
        const roleIndex = roleOrder.indexOf(role);

        const newSteps = alert.approvalSteps.map((step, index) => {
          if (index !== roleIndex) return step;
          const newStatus: ApprovalStatus = approved ? 'approved' : 'rejected';
          return {
            ...step,
            status: newStatus,
            comment,
            timestamp: new Date(),
            operatorName: get().user?.name || '',
          };
        });

        const allApproved = newSteps.every(s => s.status === 'approved');
        const anyRejected = newSteps.some(s => s.status === 'rejected');

        let newStatus: AlertStatus = alert.status;
        if (allApproved) newStatus = 'approved';
        else if (anyRejected) newStatus = 'resolved';

        return {
          ...alert,
          approvalSteps: newSteps,
          status: newStatus,
        };
      });

      return { alerts: newAlerts };
    });
  },

  addSupplyPlan: (plan: SupplyPlan) => {
    set(state => ({
      supplyPlans: [...state.supplyPlans, plan],
    }));
  },

  startRealtimeUpdates: () => {
    if (get().realtimeUpdateInterval) return;

    const initialData = generateAllRealtimeData();
    set({ realtimeData: initialData });

    const interval = window.setInterval(() => {
      set(state => {
        const newData = new Map(state.realtimeData);
        state.realtimeData.forEach((_, unitId) => {
          newData.set(unitId, generateRealtimeData(unitId));
        });
        return { realtimeData: newData };
      });
    }, 5000);

    set({ realtimeUpdateInterval: interval });
  },

  stopRealtimeUpdates: () => {
    const { realtimeUpdateInterval } = get();
    if (realtimeUpdateInterval) {
      clearInterval(realtimeUpdateInterval);
      set({ realtimeUpdateInterval: null });
    }
  },
}));
