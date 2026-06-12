import type { User, UserRole } from '@/types';
import { factories } from './factories';

const userNames: Record<UserRole, string[]> = {
  group: ['王伟', '李建国', '张志强'],
  region: ['陈明', '刘华', '赵伟', '孙丽'],
  factory: ['周明', '吴刚', '郑强', '王芳'],
  shiftSupervisor: ['张军', '李杰', '王磊', '刘洋', '陈刚'],
  epa: ['王建国', '李萍', '赵军'],
};

export function generateUsers(): User[] {
  const users: User[] = [];
  let id = 1;

  userNames.group.forEach((name, i) => {
    users.push({
      id: `U${String(id++).padStart(4, '0')}`,
      username: `group${i + 1}`,
      name,
      role: 'group',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    });
  });

  const regions = ['110000', '310000', '440000', '320000'];
  userNames.region.forEach((name, i) => {
    users.push({
      id: `U${String(id++).padStart(4, '0')}`,
      username: `region${i + 1}`,
      name,
      role: 'region',
      regionId: regions[i % regions.length],
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    });
  });

  userNames.factory.forEach((name, i) => {
    const factory = factories[i * 10] || factories[0];
    users.push({
      id: `U${String(id++).padStart(4, '0')}`,
      username: `factory${i + 1}`,
      name,
      role: 'factory',
      factoryId: factory.id,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    });
  });

  userNames.shiftSupervisor.forEach((name, i) => {
    const factory = factories[i * 8 + 1] || factories[1];
    users.push({
      id: `U${String(id++).padStart(4, '0')}`,
      username: `shift${i + 1}`,
      name,
      role: 'shiftSupervisor',
      factoryId: factory.id,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    });
  });

  userNames.epa.forEach((name, i) => {
    users.push({
      id: `U${String(id++).padStart(4, '0')}`,
      username: `epa${i + 1}`,
      name,
      role: 'epa',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    });
  });

  return users;
}

export const users = generateUsers();

export const demoUsers = {
  group: users.find(u => u.role === 'group')!,
  region: users.find(u => u.role === 'region')!,
  factory: users.find(u => u.role === 'factory')!,
  shiftSupervisor: users.find(u => u.role === 'shiftSupervisor')!,
  epa: users.find(u => u.role === 'epa')!,
};

export function authenticate(username: string, password: string): User | null {
  if (password !== '123456') return null;
  return users.find(u => u.username === username) || null;
}
