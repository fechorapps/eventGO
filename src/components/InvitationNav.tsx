'use client';

import { useEffect, useState } from 'react';
import type { InvitationNavItem } from '@/lib/invitation/visibility';

interface InvitationNavProps {
  items: InvitationNavItem[];
}

export default function InvitationNav({ items }: InvitationNavProps) {
  const [activeSection, setActiveSection] = useState(items[0]?.id || '');

  useEffect(() => {
    if (items.length === 0) return;

    const updateActiveSection = () => {
      const activationLine = window.innerHeight * 0.38;
      let nextActiveSection = items[0]?.id || '';

      for (const item of items) {
        const section = document.getElementById(item.id);
        if (section && section.getBoundingClientRect().top <= activationLine) {
          nextActiveSection = item.id;
        }
      }

      setActiveSection(nextActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);

    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav className="invitation-nav" aria-label="Secciones de la invitación">
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={item.className}
          aria-current={activeSection === item.id ? 'page' : undefined}
          onClick={() => setActiveSection(item.id)}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
