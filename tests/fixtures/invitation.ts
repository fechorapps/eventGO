import type { InvitationData, InvitationEvent } from '../../src/lib/invitation/types';

export function makeInvitation(overrides: Partial<InvitationEvent> = {}): InvitationData {
  const now = new Date('2026-01-01T00:00:00.000Z');
  const event: InvitationEvent = {
    id: 1,
    slug: 'evento-ana-prueba',
    title: 'Primera Comunión de Ana',
    celebrantName: 'Ana Prueba',
    subtitle: 'Mi Primera Comunión',
    quote: 'Una cita de ejemplo para pruebas.',
    date: new Date('2027-01-23T18:00:00.000Z'),
    heroBackgroundUrl: '/uploads/ana-hero.jpg',
    detailsBackgroundUrl: null,
    rsvpBackgroundUrl: null,
    theme: 'bautizo-olivos-serenos',
    design: null,
    parents: 'Laura Prueba, Carlos Prueba',
    godparents: 'Elena Prueba, Miguel Prueba',
    churchName: 'Parroquia de Ejemplo',
    churchTime: '12:00 PM',
    churchAddress: 'Calle Ficticia 100, Centro',
    churchMapsUrl: 'https://maps.google.com/?q=Parroquia+Ejemplo',
    hallName: 'Jardín de Pruebas',
    hallTime: '2:00 PM',
    hallAddress: 'Av. Ejemplo 200, Col. Norte',
    hallMapsUrl: 'https://maps.google.com/?q=Jardin+Pruebas',
    locationsAreSame: false,
    dressCode: 'Formal',
    itinerary: [
      { id: 1, eventId: 1, time: '12:00 PM', activity: 'Ceremonia', createdAt: now },
    ],
    photos: [
      { id: 1, eventId: 1, url: '/uploads/ana-01.jpg', createdAt: now },
    ],
    giftRegistries: [
      {
        id: 1,
        eventId: 1,
        storeName: 'Liverpool',
        registryNumber: '123456',
        url: 'https://mesaderegalos.liverpool.com.mx/',
        createdAt: now,
      },
    ],
    giftEnvelope: true,
    giftBankName: 'Banco Prueba',
    giftBankOwner: 'Laura Prueba',
    giftBankAccount: '1234567890',
    giftBankClabe: '012180001234567890',
    rsvpPhone: '5512345678',
    rsvpDeadline: new Date('2027-01-09T23:59:59.000Z'),
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };

  return {
    event,
    preloadedRsvp: null,
    photoLikesByUrl: {},
  };
}
