export const ROLES = ['DEFAULT', 'ADMIN', 'MORTGAGE'] as const;

export type Role = (typeof ROLES)[number];
