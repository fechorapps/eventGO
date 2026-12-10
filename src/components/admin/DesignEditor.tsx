'use client';

import { ArrowDown, ArrowUp, AlertTriangle } from 'lucide-react';
import { TEMPLATES } from '@/lib/invitation/templates';
import { DEFAULT_TEXTS, TEMPLATES_WITH_TEXTS, TEXT_KEYS, TEXT_LABELS, TEXT_MAX } from '@/lib/invitation/texts';
import {
  TEMPLATE_IDS,
  moveBlock,
  toggleBlock,
  type BlockType,
  type DesignDocument,
  type TemplateId,
  PAGE_TITLE_MAX,
} from '@/lib/invitation/design';

const BLOCK_LABELS: Record<BlockType, string> = {
  hero: 'Portada',
  photos: 'Fotos',
  locations: 'Ubicaciones',
  itinerary: 'Itinerario',
  dressCode: 'Código de vestimenta',
  family: 'Familia',
  gifts: 'Mesa de regalos',
  rsvp: 'Confirmación',
};

export default function DesignEditor({
  value,
  onChange,
}: {
  value: DesignDocument;
  onChange: (next: DesignDocument) => void;
}) {
  const rsvpDisabled = value.blocks.some((block) => block.type === 'rsvp' && !block.enabled);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      <div style={{ marginBottom: '0.6rem' }}>
        <label htmlFor="design-template" style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
          Diseño de la invitación
        </label>
        <select
          id="design-template"
          value={value.template}
          onChange={(e) => onChange({ ...value, template: e.target.value as TemplateId })}
          style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a' }}
        >
          {TEMPLATE_IDS.map((id) => (
            <option key={id} value={id}>{TEMPLATES[id].name}</option>
          ))}
        </select>
        {value.template !== 'clasico' && (
          <p style={{ marginTop: '0.4rem', fontSize: '0.8rem', color: '#64748b' }}>
            Este diseño usa sus propios colores; el tema de color no aplica.
          </p>
        )}
      </div>

      <div style={{ marginBottom: '0.6rem' }}>
        <label htmlFor="design-page-title" style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
          Título de la pestaña
        </label>
        <input
          id="design-page-title"
          type="text"
          maxLength={PAGE_TITLE_MAX}
          value={value.pageTitle ?? ''}
          placeholder="Si lo dejas vacío: tipo de evento | nombre del festejado"
          onChange={(e) => onChange({ ...value, pageTitle: e.target.value || undefined })}
          style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a' }}
        />
        <p style={{ marginTop: '0.4rem', fontSize: '0.8rem', color: '#64748b' }}>
          También es el título que se ve al compartir el enlace por WhatsApp.
        </p>
      </div>

      <fieldset style={{ border: 0, padding: 0, margin: '0 0 0.9rem' }}>
        <legend style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
          Cómo confirman las familias
        </legend>
        {([
          ['names', 'Por nombre', 'Das de alta a cada integrante y la familia marca quién va.'],
          ['count', 'Por cantidad', 'Das de alta solo la familia y su teléfono; ella indica cuántos adultos y niños van.'],
        ] as const).map(([mode, label, hint]) => (
          <label key={mode} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', padding: '0.35rem 0', cursor: 'pointer' }}>
            <input
              type="radio"
              name="design-rsvp-mode"
              value={mode}
              checked={(value.rsvpMode ?? 'names') === mode}
              onChange={() => onChange({ ...value, rsvpMode: mode === 'count' ? 'count' : undefined })}
              style={{ marginTop: '0.25rem' }}
            />
            <span>
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0f172a' }}>{label}</span>
              <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b' }}>{hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {TEMPLATES_WITH_TEXTS.has(value.template) && (
        <fieldset style={{ border: 0, padding: 0, margin: '0 0 0.6rem' }}>
          <legend style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.35rem' }}>
            Textos de la invitación
          </legend>
          {TEXT_KEYS.map((key) => (
            <div key={key} style={{ marginBottom: '0.6rem' }}>
              <label htmlFor={`design-text-${key}`} style={{ display: 'block', fontSize: '0.85rem', color: '#334155', marginBottom: '0.25rem' }}>
                {TEXT_LABELS[key]}
              </label>
              <textarea
                id={`design-text-${key}`}
                rows={2}
                maxLength={TEXT_MAX}
                value={value.texts?.[key] ?? ''}
                placeholder={DEFAULT_TEXTS[key]}
                onChange={(e) => {
                  const texts = { ...value.texts, [key]: e.target.value || undefined };
                  onChange({ ...value, texts });
                }}
                style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', resize: 'vertical' }}
              />
            </div>
          ))}
          <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Si dejas un texto vacío se usa el que aparece en gris.</p>
        </fieldset>
      )}

      {value.blocks.map((block, idx) => {
        const label = BLOCK_LABELS[block.type];
        const isHero = block.type === 'hero';
        const isFirstMovable = idx <= 1;
        const isLast = idx === value.blocks.length - 1;

        return (
          <div
            key={block.type}
            className="wiz-item-card"
            style={{
              opacity: block.enabled ? 1 : 0.72,
              background: isHero ? '#f8fafc' : '#ffffff',
            }}
          >
            {isHero ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>{label}</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b' }}>
                  Siempre visible
                </span>
              </div>
            ) : (
              <>
                <div className="wiz-checkbox-row" style={{ flexGrow: 1 }}>
                  <input
                    id={`design-block-${block.type}`}
                    type="checkbox"
                    checked={block.enabled}
                    onChange={() => onChange(toggleBlock(value, block.type))}
                    style={{ width: '16px', height: '16px', accentColor: '#0f172a', cursor: 'pointer' }}
                  />
                  <label
                    htmlFor={`design-block-${block.type}`}
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      color: block.enabled ? '#0f172a' : '#64748b',
                      cursor: 'pointer',
                    }}
                  >
                    {label}
                  </label>
                </div>

                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="wiz-btn-outline-sm"
                    style={{ padding: '0.3rem 0.55rem', height: 'auto' }}
                    onClick={() => onChange(moveBlock(value, block.type, -1))}
                    disabled={isFirstMovable}
                    aria-label={`Subir ${label}`}
                    title={`Subir ${label}`}
                  >
                    <ArrowUp size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="wiz-btn-outline-sm"
                    style={{ padding: '0.3rem 0.55rem', height: 'auto' }}
                    onClick={() => onChange(moveBlock(value, block.type, 1))}
                    disabled={isLast}
                    aria-label={`Bajar ${label}`}
                    title={`Bajar ${label}`}
                  >
                    <ArrowDown size={14} aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}

      {rsvpDisabled && (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            marginTop: '0.25rem',
            padding: '0.75rem 1rem',
            borderRadius: '10px',
            border: '1px solid #f59e0b',
            background: '#fffbeb',
            color: '#92400e',
            fontSize: '0.84rem',
            fontWeight: 500,
          }}
        >
          <AlertTriangle size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>Tus invitados no podrán confirmar asistencia, aunque ya tengan su enlace.</span>
        </div>
      )}
    </div>
  );
}
