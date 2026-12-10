'use client';

// Resumen del evento en el panel: el total de personas que asisten al frente,
// con adultos y niños (y sus menús), y alrededor el avance de las familias.

export interface SummaryNumbers {
  people: number;
  adults: number;
  children: number;
  adultMeals: number;
  childMeals: number;
  families: number;
  confirmed: number;
  pending: number;
  declined: number;
  sent: number;
  /** Personas que dijeron que no van (solo en confirmación por nombre). */
  declinedPeople: number;
}

interface Props {
  n: SummaryNumbers;
  onShowAttending: () => void;
  onShowFamilies: () => void;
  onShowPending: () => void;
  onShowDeclined: () => void;
  onShowNotSent: () => void;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const pct = (part: number, total: number) => (total > 0 ? `${(part / total) * 100}%` : '0%');

export default function SummaryWidgets({ n, onShowAttending, onShowFamilies, onShowPending, onShowDeclined, onShowNotSent }: Props) {
  const notSent = n.families - n.sent;

  return (
    <div className="summary-grid">
      <section className="summary-card summary-hero" aria-labelledby="summary-people">
        <p id="summary-people" className="summary-label">Personas que asisten</p>
        <div className="summary-hero-value">
          <span className="summary-hero-number">{n.people}</span>
          <span className="summary-muted">
            {n.confirmed > 0 ? `de ${plural(n.confirmed, 'familia confirmada', 'familias confirmadas')}` : 'Aún no confirma ninguna familia'}
          </span>
        </div>
        <div className="summary-split" aria-hidden="true">
          <div style={{ width: pct(n.adults, n.people), background: '#0F172A' }} />
          <div style={{ width: pct(n.children, n.people), background: '#C9A864' }} />
        </div>
        <div className="summary-legend">
          <div className="summary-legend-item">
            <span className="summary-swatch" style={{ background: '#0F172A' }} />
            <div>
              <div className="summary-legend-value">{plural(n.adults, 'adulto', 'adultos')}</div>
              <div className="summary-muted">{plural(n.adultMeals, 'menú de adulto', 'menús de adulto')}</div>
            </div>
          </div>
          <div className="summary-legend-item">
            <span className="summary-swatch" style={{ background: '#C9A864' }} />
            <div>
              <div className="summary-legend-value">{plural(n.children, 'niño', 'niños')}</div>
              <div className="summary-muted">{plural(n.childMeals, 'menú de niño', 'menús de niño')} · menores de 12</div>
            </div>
          </div>
        </div>
        <button type="button" className="summary-primary" onClick={onShowAttending} disabled={n.people === 0}>
          Ver quiénes van
        </button>
      </section>

      <button type="button" className="summary-card summary-tile" onClick={onShowFamilies}>
        <span className="summary-label">Familias invitadas</span>
        <span className="summary-tile-number">{n.families}</span>
        <span className="summary-stack" aria-hidden="true">
          {n.confirmed > 0 && <span style={{ flex: n.confirmed, background: '#0F172A' }} />}
          {n.pending > 0 && <span style={{ flex: n.pending, background: '#C9A864' }} />}
          {n.declined > 0 && <span style={{ flex: n.declined, background: '#C6CDD8' }} />}
          {n.families === 0 && <span style={{ flex: 1, background: '#EEF0F4' }} />}
        </span>
        <span className="summary-muted">
          {n.confirmed} confirmaron · {n.pending} sin respuesta · {n.declined} no {n.declined === 1 ? 'irá' : 'irán'}
        </span>
      </button>

      <button type="button" className="summary-card summary-tile" onClick={onShowNotSent} disabled={notSent === 0}>
        <span className="summary-label">Invitaciones enviadas</span>
        <span className="summary-tile-number">
          {n.sent} <span className="summary-of">/ {n.families}</span>
        </span>
        <span className="summary-bar" aria-hidden="true">
          <span style={{ width: pct(n.sent, n.families) }} />
        </span>
        <span className="summary-muted">
          {n.families === 0 ? 'Registra a tus familias' : notSent === 0 ? 'Todas enviadas' : `Falta enviar a ${plural(notSent, 'familia', 'familias')}`}
        </span>
      </button>

      <button type="button" className="summary-card summary-tile summary-attention" onClick={onShowPending} disabled={n.pending === 0}>
        <span className="summary-label">Sin respuesta</span>
        <span className="summary-tile-number">{n.pending}</span>
        <span className="summary-muted">{n.pending === 1 ? 'familia por confirmar' : 'familias por confirmar'}</span>
        <span className="summary-link">{n.pending > 0 ? 'Darles seguimiento' : 'Todas respondieron'}</span>
      </button>

      <button type="button" className="summary-card summary-tile" onClick={onShowDeclined} disabled={n.declined === 0 && n.declinedPeople === 0}>
        <span className="summary-label">No asistirán</span>
        <span className="summary-tile-number">{n.declined}</span>
        <span className="summary-muted">
          {n.declined === 1 ? 'familia avisó que no irá' : 'familias avisaron que no irán'}
          {n.declinedPeople > 0 ? ` · ${plural(n.declinedPeople, 'persona', 'personas')} en total` : ''}
        </span>
        <span className="summary-link">{n.declined > 0 || n.declinedPeople > 0 ? 'Ver quiénes' : 'Por ahora, nadie'}</span>
      </button>
    </div>
  );
}
