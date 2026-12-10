import EventsDashboard from '@/components/admin/EventsDashboard';
import { keepFamilyInItsEvent } from '@/lib/admin/pages';

export default async function AdminPage() {
  await keepFamilyInItsEvent();
  return <EventsDashboard />;
}
