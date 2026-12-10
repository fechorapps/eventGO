import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';

/**
 * En las páginas del panel: si quien entró es la familia de un evento y la
 * página no es de ese evento (o no es para la familia, si `eventId` se omite),
 * la manda a su evento. El API aplica la misma regla; esto solo evita que vea
 * pantallas que no puede usar.
 */
export async function keepFamilyInItsEvent(eventId?: number): Promise<void> {
  const session = await getAdminSession();
  if (session?.role === 'event' && eventId !== session.eventId) {
    redirect(`/admin/eventos/${session.eventId}`);
  }
}
