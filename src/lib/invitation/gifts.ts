import type { InvitationEvent } from './types';

export function formatClabe(value: string) {
  return (value.replace(/\D/g, '').match(/.{1,3}/g) || []).join(' ');
}

/** Enlace a la mesa; si solo hay número, se arma el de la tienda cuando se conoce el formato. */
export function registryUrl(reg: InvitationEvent['giftRegistries'][number]): string {
  if (reg.url) return reg.url;
  if (reg.storeName === 'Liverpool' && reg.registryNumber) {
    return `https://mesaderegalos.liverpool.com.mx/milistaderegalos/${reg.registryNumber}`;
  }
  if (reg.storeName === 'Amazon México' && reg.registryNumber) {
    return `https://www.amazon.com.mx/s?k=${reg.registryNumber}`;
  }
  return '';
}
