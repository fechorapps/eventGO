import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { notFound } from 'next/navigation';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth';
import { can } from '@/lib/admin/policy';
import { buildGuestReport, type ReportRow } from '@/lib/guest-report';
import { parseDesignDocument, rsvpModeOf } from '@/lib/invitation/design';
import { formatLongDate } from '@/lib/invitation/format';
import { templateStyle } from '@/lib/invitation/templates';
import { TEMPLATE_FONTS } from '@/app/e/[slug]/template-fonts';
import PrintToolbar from './PrintToolbar';
import './lista.css';

type Params = { params: Promise<{ eventId: string }> };

async function loadEvent(eventId: number) {
  if (!Number.isInteger(eventId) || eventId <= 0) return null;
  return prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, title: true, subtitle: true, celebrantName: true, date: true, churchName: true, hallName: true, design: true },
  });
}

// Esta página lee datos en el servidor, así que valida la sesión ella misma:
// el layout del panel muestra el login sin sesión, pero Next igual enviaría lo
// que la página haya consultado.
async function mayRead(eventId: number): Promise<boolean> {
  return can(await getAdminSession(), 'event:read', eventId);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  // El título es el nombre sugerido del archivo al guardar como PDF.
  const eventId = parseInt((await params).eventId, 10);
  if (!(await mayRead(eventId))) return { title: 'Lista de invitados' };
  const event = await loadEvent(eventId);
  return { title: event ? `Lista de invitados - ${event.celebrantName}` : 'Lista de invitados' };
}

function cutLabel(now: Date): string {
  const date = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'short', year: 'numeric' }).format(now);
  const time = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  return `${date.replace('.', '')}, ${time} h`;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Phone({ row }: { row: ReportRow }) {
  return <td className="gl-tel">{row.contactPhone || '—'}</td>;
}

export default async function GuestListPage({ params }: Params) {
  const eventId = parseInt((await params).eventId, 10);
  if (!(await mayRead(eventId))) redirect('/admin');
  const event = await loadEvent(eventId);
  if (!event) notFound();

  const design = parseDesignDocument(event.design);
  const mode = rsvpModeOf(design);
  const rsvps = await prisma.rsvp.findMany({
    where: { eventId: event.id },
    select: {
      id: true,
      familyName: true,
      contactPhone: true,
      comments: true,
      invitationSent: true,
      attending: true,
      guests: { select: { name: true, isChild: true, confirmed: true }, orderBy: { id: 'asc' } },
    },
  });
  const report = buildGuestReport(mode, rsvps);
  const { totals } = report;
  const places = [event.churchName, event.hallName].filter(Boolean).join(' · ');

  return (
    <div className={`gl-page ${TEMPLATE_FONTS[design.template] ?? ''}`} style={(templateStyle(design.template) ?? {}) as CSSProperties}>
      <PrintToolbar backHref={`/admin/eventos/${event.id}`} />

      <article className="gl-sheet">
        <header className="gl-head">
          <div>
            <p className="gl-kicker">Lista de invitados{event.subtitle ? ` · ${event.subtitle}` : ''}</p>
            <h1 className="gl-title">{event.celebrantName}</h1>
            <p className="gl-meta">
              {formatLongDate(event.date)}
              {places ? ` · ${places}` : ''}
            </p>
          </div>
          <div className="gl-cut">
            <strong>Corte al {cutLabel(new Date())}</strong>
            Generado con eventGO
          </div>
        </header>

        <section className="gl-total">
          <div className="gl-big">
            {totals.people}
            <small>{totals.people === 1 ? 'persona asiste' : 'personas asisten'}</small>
          </div>
          <div className="gl-facts">
            <div><b>{totals.adults}</b><span>adultos · menú adulto</span></div>
            <div><b>{totals.children}</b><span>niños menores de 12 · menú niño</span></div>
            <div><b>{totals.families}</b><span>familias invitadas</span></div>
            <div><b>{totals.confirmed}</b><span>confirmaron</span></div>
            <div><b>{totals.pending}</b><span>sin respuesta</span></div>
            <div><b>{totals.declined}</b><span>no asistirán</span></div>
          </div>
        </section>

        <h2 className="gl-h2">
          Confirmadas <span>{plural(totals.confirmed, 'familia', 'familias')} · {plural(totals.people, 'persona', 'personas')}</span>
        </h2>
        {report.confirmed.length === 0 ? (
          <p className="gl-empty">Todavía ninguna familia ha confirmado.</p>
        ) : (
          <table className="gl-table">
            <thead>
              <tr><th /><th>Familia</th><th>Teléfono</th><th className="gl-num">Adultos</th><th className="gl-num">Niños</th><th>Mensaje</th></tr>
            </thead>
            <tbody>
              {report.confirmed.map((row, i) => (
                <tr key={row.id}>
                  <td className="gl-n">{i + 1}</td>
                  <td className="gl-fam">
                    {row.familyName}
                    {row.names.length > 0 && <span className="gl-names">{row.names.join(', ')}</span>}
                  </td>
                  <Phone row={row} />
                  <td className="gl-num">{row.adults || '—'}</td>
                  <td className="gl-num">{row.children || '—'}</td>
                  <td className="gl-msg">{row.comments}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td /><td>Total</td><td /><td className="gl-num">{totals.adults}</td><td className="gl-num">{totals.children}</td><td /></tr>
            </tfoot>
          </table>
        )}

        {report.pending.length > 0 && (
          <>
            <h2 className="gl-h2">Sin respuesta <span>para darles seguimiento</span></h2>
            <table className="gl-table">
              <thead><tr><th /><th>Familia</th><th>Teléfono</th><th>Invitación</th></tr></thead>
              <tbody>
                {report.pending.map((row, i) => (
                  <tr key={row.id}>
                    <td className="gl-n">{i + 1}</td>
                    <td className="gl-fam">{row.familyName}</td>
                    <Phone row={row} />
                    <td><span className={`gl-pill ${row.invitationSent ? 'ok' : 'no'}`}>{row.invitationSent ? 'Enviada' : 'Sin enviar'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {report.declined.length > 0 && (
          <>
            <h2 className="gl-h2">No asistirán <span>{plural(totals.declined, 'familia', 'familias')}</span></h2>
            <table className="gl-table">
              <thead><tr><th /><th>Familia</th><th>Teléfono</th><th>Mensaje</th></tr></thead>
              <tbody>
                {report.declined.map((row, i) => (
                  <tr key={row.id}>
                    <td className="gl-n">{i + 1}</td>
                    <td className="gl-fam">{row.familyName}</td>
                    <Phone row={row} />
                    <td className="gl-msg">{row.comments}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </article>
    </div>
  );
}
