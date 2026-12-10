'use client';

import { createContext, useContext, type ReactNode } from 'react';

export type AdminRole = { role: 'owner' } | { role: 'event'; eventId: number } | null;

const AdminRoleContext = createContext<AdminRole>(null);

export function AdminRoleProvider({ value, children }: { value: AdminRole; children: ReactNode }) {
  return <AdminRoleContext.Provider value={value}>{children}</AdminRoleContext.Provider>;
}

/** true si quien usa el panel es la familia de un solo evento. */
export function useIsFamily(): boolean {
  return useContext(AdminRoleContext)?.role === 'event';
}
