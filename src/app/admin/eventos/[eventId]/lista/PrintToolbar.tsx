'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, FileDown } from 'lucide-react';

// Abre el diálogo de impresión (ahí se elige "Guardar como PDF") en cuanto
// cargan las fuentes, y deja el botón por si se cierra sin guardar.
export default function PrintToolbar({ backHref }: { backHref: string }) {
  useEffect(() => {
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) window.print();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="gl-toolbar">
      <Link href={backHref} className="gl-btn gl-btn-line">
        <ChevronLeft size={16} aria-hidden /> Volver a invitados
      </Link>
      <button type="button" className="gl-btn" onClick={() => window.print()}>
        <FileDown size={16} aria-hidden /> Descargar PDF
      </button>
      <p className="gl-tip">En la ventana de impresión elige «Guardar como PDF».</p>
    </div>
  );
}
