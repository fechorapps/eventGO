import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './metronic.css';
import { AdminHeader } from '@/components/admin/header';
import { AdminLoginGate } from '@/components/admin/AdminLoginGate';
import { SelectedEventProvider } from '@/components/admin/selected-event-context';
import { AdminRoleProvider, type AdminRole } from '@/components/admin/admin-role-context';
import { getAdminSession } from '@/lib/auth';
import { ADMIN_TITLE } from '@/lib/site';

export const metadata: Metadata = {
  title: ADMIN_TITLE,
};

// The login flow's router.refresh() (in AdminLoginGate) only re-runs this
// layout's server-side getAdminSession() check if the segment is dynamic —
// on a fully static/cached segment, refresh() silently no-ops. cookies()
// inside getAdminSession() already forces dynamic rendering today; this export
// makes that dependency explicit instead of implicit, so it can't be lost
// by a future refactor that moves the auth check elsewhere.
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getAdminSession();
  const authenticated = session !== null;
  // Al cliente solo le llega el rol, nunca el token ni la huella.
  const role: AdminRole = !session
    ? null
    : session.role === 'owner'
      ? { role: 'owner' }
      : { role: 'event', eventId: session.eventId };

  return (
    <AdminRoleProvider value={role}>
    <SelectedEventProvider>
      <div className="metronic-scope min-h-screen flex flex-col bg-background text-foreground">
        <AdminHeader authenticated={authenticated} />
        <div className="grow" role="content">
          {authenticated ? children : <AdminLoginGate />}
        </div>
      </div>
    </SelectedEventProvider>
    </AdminRoleProvider>
  );
}
