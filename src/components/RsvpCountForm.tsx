'use client';

import { useState } from 'react';
import { Minus, Plus, Send, Users } from 'lucide-react';
import { COUNT_MAX, countsFromGuests } from '@/lib/rsvp-count';

// Confirmación por cantidad (propuesta "Cirio de día"): la familia abre su
// enlace, dice si va y cuántos adultos y niños menores de 12 la acompañan.

interface CountRsvp {
  slug: string | null;
  familyName: string;
  comments?: string | null;
  attending?: boolean | null;
  guests: { isChild: boolean; confirmed: boolean | null }[];
}

interface Props {
  rsvp?: CountRsvp | null;
  rsvpPhone?: string | null;
  celebrantName: string;
}

function Counter({ id, label, hint, value, min, onChange }: {
  id: string;
  label: string;
  hint: string;
  value: number;
  min: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="rsvp-count-row">
      <div>
        <div className="rsvp-count-label" id={id}>{label}</div>
        <div className="rsvp-count-hint">{hint}</div>
      </div>
      <div className="rsvp-count-stepper" role="group" aria-labelledby={id}>
        <button type="button" className="rsvp-count-btn" aria-label={`Quitar: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <Minus size={18} />
        </button>
        <output className="rsvp-count-value" aria-live="polite">{value}</output>
        <button type="button" className="rsvp-count-btn filled" aria-label={`Agregar: ${label}`} disabled={value >= COUNT_MAX} onClick={() => onChange(value + 1)}>
          <Plus size={18} />
        </button>
      </div>
    </div>
  );
}

export default function RsvpCountForm({ rsvp, rsvpPhone, celebrantName }: Props) {
  const initial = rsvp ? countsFromGuests(rsvp.guests) : { adults: 1, children: 0 };
  const answered = rsvp?.attending === true || rsvp?.attending === false;

  const [attending, setAttending] = useState<boolean | null>(rsvp?.attending ?? true); // como la propuesta: "Sí" ya marcado
  const [adults, setAdults] = useState(answered && rsvp?.attending ? initial.adults : 1);
  const [children, setChildren] = useState(answered && rsvp?.attending ? initial.children : 0);
  const [comments, setComments] = useState(rsvp?.comments ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(answered);

  if (!rsvp?.slug) {
    return (
      <div className="rsvp-count-card rsvp-count-locked">
        <Users size={28} aria-hidden />
        <p className="rsvp-count-locked-title">Acceso por invitación</p>
        <p className="rsvp-count-hint">Abre la confirmación desde el enlace personal que te enviamos.</p>
      </div>
    );
  }

  const firstName = celebrantName.trim().split(/\s+/)[0] || celebrantName;

  const submit = async () => {
    if (attending === null) {
      setError('Elige si asistirás o no.');
      return;
    }
    if (attending && adults + children === 0) {
      setError('Indica cuántas personas asistirán.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/rsvp/count', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rsvpSlug: rsvp.slug, attending, adults, children, comments }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'No se pudo guardar tu confirmación. Inténtalo de nuevo.');
        return;
      }
      setSaved(true);
    } catch {
      setError('Sin conexión. Revisa tu internet e inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const phoneDigits = (rsvpPhone || '').replace(/\D/g, '');
  const hostPhone = phoneDigits.length === 10 ? `52${phoneDigits}` : phoneDigits;
  const summary = attending
    ? `Asistiremos. Adultos: ${adults} · Niños menores de 12: ${children}`
    : 'No podremos asistir.';
  const waText = `Hola, somos ${rsvp.familyName}. ${summary}${comments.trim() ? `\n\n${comments.trim()}` : ''}`;

  if (saved) {
    return (
      <div className="rsvp-count-card rsvp-count-done" role="status">
        <p className="rsvp-count-done-title">{attending ? '¡Gracias por confirmar!' : 'Gracias por avisarnos'}</p>
        <p className="rsvp-count-family">{rsvp.familyName}</p>
        <p className="rsvp-count-summary">
          {attending ? (
            <>Van a asistir. Adultos: <strong>{adults}</strong> · Niños menores de 12: <strong>{children}</strong></>
          ) : (
            'No podrán asistir.'
          )}
        </p>
        {hostPhone && (
          <a className="rsvp-count-submit" href={`https://wa.me/${hostPhone}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer">
            <Send size={16} aria-hidden /> Avisar también por WhatsApp
          </a>
        )}
        <button type="button" className="rsvp-count-link" onClick={() => setSaved(false)}>
          Cambiar mi respuesta
        </button>
      </div>
    );
  }

  return (
    <form
      className="rsvp-count-form"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div className="rsvp-count-field">
        <span className="rsvp-count-label">Familia o invitado</span>
        <p className="rsvp-count-family">{rsvp.familyName}</p>
      </div>

      <div className="rsvp-count-choice" role="radiogroup" aria-label="¿Asistirás?">
        <button type="button" role="radio" aria-checked={attending === true} className={attending === true ? 'active' : ''} onClick={() => setAttending(true)}>
          Sí, asistiré
        </button>
        <button type="button" role="radio" aria-checked={attending === false} className={attending === false ? 'active' : ''} onClick={() => setAttending(false)}>
          No podré ir
        </button>
      </div>

      {attending && (
        <>
          <Counter id="rsvp-adults" label="Personas adultas" hint="De 12 años o más, contigo" value={adults} min={0} onChange={setAdults} />
          <Counter id="rsvp-children" label="Niños menores de 12 años" hint="Si no van niños, deja 0" value={children} min={0} onChange={setChildren} />
        </>
      )}

      <label className="rsvp-count-field">
        <span className="rsvp-count-label">Mensaje para {firstName} (opcional)</span>
        <textarea
          className="rsvp-count-input"
          rows={3}
          maxLength={1000}
          placeholder={`¡Muchas felicidades, ${firstName}!`}
          value={comments}
          onChange={(e) => setComments(e.target.value)}
        />
      </label>

      {error && <p className="rsvp-count-error" role="alert">{error}</p>}

      <button type="submit" className="rsvp-count-submit" disabled={saving || attending === null}>
        {saving ? 'Guardando…' : 'Confirmar asistencia'}
      </button>
    </form>
  );
}
