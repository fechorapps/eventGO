import EventForm from '@/components/admin/EventForm';
import { keepFamilyInItsEvent } from '@/lib/admin/pages';

export default async function NewEventPage() {
  await keepFamilyInItsEvent();
  return <EventForm mode="create" />;
}
