export type User = {
  id: number;
  name: string;
  role: string;
  active: boolean;
};

export type UserReport = {
  total: number;
  active: number;
  inactive: number;
  byRole: Record<string, number>;
  inactiveNames: string[];
};

export function buildUserReport(users: User[]): UserReport {
  const activeUsers = users.filter((user) => user.active);
  const inactiveUsers = users.filter((user) => !user.active);

  const byRole: Record<string, number> = {};
  for (const user of activeUsers) {
    byRole[user.role] = (byRole[user.role] ?? 0) + 1;
  }

  const inactiveNames = inactiveUsers
    .map((user) => user.name)
    .sort((a, b) => a.localeCompare(b));

  return {
    total: users.length,
    active: activeUsers.length,
    inactive: inactiveUsers.length,
    byRole,
    inactiveNames,
  };
}
