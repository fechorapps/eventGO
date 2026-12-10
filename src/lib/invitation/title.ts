import type { DesignDocument } from './design';

/** Texto de la pestaña del navegador y de las vistas previas al compartir. */
export function invitationTitle(
  design: Pick<DesignDocument, 'pageTitle'>,
  event: { title: string; celebrantName: string }
): string {
  return design.pageTitle ?? `${event.title} | ${event.celebrantName}`;
}
