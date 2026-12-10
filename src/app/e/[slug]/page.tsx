import Sparkles from '@/components/Sparkles';
import InvitationNav from '@/components/InvitationNav';
import ScrollReveal from '@/components/ScrollReveal';
import InvitationBlocks from '@/components/invitation/InvitationBlocks';
import { Heart, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { headers } from 'next/headers';
import { prisma } from '@/lib/db';
import { parseDesignDocument, rsvpModeOf } from '@/lib/invitation/design';
import type { InvitationData } from '@/lib/invitation/types';
import { navItems, visibleBlocks } from '@/lib/invitation/visibility';
import { getTheme } from '@/lib/themes';
import { templateStyle } from '@/lib/invitation/templates';
import { invitationTitle } from '@/lib/invitation/title';
import { resolveTexts } from '@/lib/invitation/texts';
import { FAREWELLS } from '@/components/invitation/farewells';
import { TEMPLATE_FONTS } from './template-fonts';
import './templates/base.css';
import './templates/cirio-de-dia.css';
import './templates/estampita-florida.css';
import './templates/arco-dorado.css';
import './templates/aro-eucalipto.css';

interface EventPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ f?: string }>;
}

async function getRequestOrigin() {
  const headerList = await headers();
  const host = headerList.get('x-forwarded-host') || headerList.get('host');
  if (!host) return 'https://gael-negrete-gonzalez.com';

  const proto =
    headerList.get('x-forwarded-proto') ||
    (host.includes('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');

  return `${proto}://${host}`;
}

export async function generateMetadata({ params, searchParams }: EventPageProps) {
  const { slug } = await params;
  const searchParamsResolved = await searchParams;
  const familySlug = searchParamsResolved?.f;
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      photos: {
        orderBy: { id: 'asc' },
      },
    },
  });

  if (!event) {
    return {
      title: 'Evento no encontrado',
      description: 'La invitación digital no está disponible.',
    };
  }

  const siteOrigin = await getRequestOrigin();
  const sharePath = familySlug ? `/e/${slug}?f=${encodeURIComponent(familySlug)}` : `/e/${slug}`;
  const shareUrl = `${siteOrigin}${sharePath}`;
  const heroImageUrl =
    event.heroBackgroundUrl ||
    event.photos[0]?.url ||
    event.photos[1]?.url ||
    event.photos[2]?.url ||
    null;
  const ogImageUrl =
    heroImageUrl && heroImageUrl.startsWith('http')
      ? heroImageUrl
      : heroImageUrl
        ? `${siteOrigin}${heroImageUrl.startsWith('/') ? heroImageUrl : `/${heroImageUrl}`}`
        : `${siteOrigin}/file.svg`;

  const pageTitle = invitationTitle(parseDesignDocument(event.design), event);

  return {
    title: pageTitle,
    description: `Estás cordialmente invitado a: ${event.title} de ${event.celebrantName}. Acompáñanos en este día tan especial.`,
    alternates: {
      canonical: shareUrl,
    },
    openGraph: {
      title: pageTitle,
      description: `Estás cordialmente invitado a: ${event.title} de ${event.celebrantName}.`,
      url: shareUrl,
      siteName: 'eventGO',
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${event.title} de ${event.celebrantName}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: `Estás cordialmente invitado a: ${event.title} de ${event.celebrantName}.`,
      images: [ogImageUrl],
    },
  };
}

export default async function EventPage({ params, searchParams }: EventPageProps) {
  const { slug } = await params;
  const searchParamsResolved = await searchParams;
  const f = searchParamsResolved?.f;

  let preloadedRsvp = null;
  if (f) {
    try {
      preloadedRsvp = await prisma.rsvp.findUnique({
        where: { slug: f },
        include: {
          guests: {
            orderBy: { id: 'asc' },
          },
        },
      });
    } catch (e) {
      console.error('Error fetching preloaded RSVP:', e);
    }
  }

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      itinerary: {
        orderBy: { id: 'asc' },
      },
      photos: {
        orderBy: { id: 'asc' },
      },
      giftRegistries: {
        orderBy: { id: 'asc' },
      },
    },
  });

  if (!event) {
    // Show a beautiful custom "Not Found" rather than raw Next.js 404
    return (
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '90vh' }}>
        <div className="section-card" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <AlertCircle size={48} style={{ color: 'var(--gold-dark)', marginBottom: '1.5rem', display: 'inline-block' }} />
          <h2 className="section-title">Invitación No Encontrada</h2>
          <div className="section-divider"><span className="divider-symbol">✦</span></div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            El enlace que ingresaste no corresponde a ninguna invitación activa en nuestro sistema. Por favor, verifica el enlace e inténtalo de nuevo.
          </p>
          <Link href="/" className="btn-gold">
            Ir al Inicio
          </Link>
        </div>
      </div>
    );
  }

  const photoLikes = await prisma.photoLike.groupBy({
    by: ['photoUrl'],
    where: { eventId: event.id },
    _count: {
      _all: true,
    },
  });
  const photoLikesByUrl = Object.fromEntries(photoLikes.map((like) => [like.photoUrl, like._count._all]));

  const design = parseDesignDocument(event.design);
  const data: InvitationData = {
    event,
    // El enlace de una familia solo precarga su pase en la invitación de su evento.
    preloadedRsvp: preloadedRsvp?.eventId === event.id ? preloadedRsvp : null,
    photoLikesByUrl,
    texts: resolveTexts(design),
    rsvpMode: rsvpModeOf(design),
  };
  const Farewell = FAREWELLS[design.template];
  const blocks = visibleBlocks(design, data);
  const tplStyle = templateStyle(design.template);

  // Per-event theming: resolve this event's chosen palette from the
  // catalog (src/lib/themes.ts) and apply it as CSS custom-property
  // overrides on the page's root wrapper. Everything downstream already
  // reads var(--gold-dark) / var(--color-gold-medium) / etc. (both forms
  // now alias to the same source — see the :root block in tailwind.css),
  // so no other component needs to know a theme system exists.
  const theme = getTheme(event.theme);
  const themeStyle = {
    '--color-gold-dark': theme.palette.primary,
    '--color-gold-medium': theme.palette.accent,
    '--color-gold-light': theme.palette.primaryLight,
    '--color-color-primary': theme.palette.primary,
    '--color-color-primary-dark': theme.palette.primaryDark,
    '--color-color-primary-light': theme.palette.primaryLight,
    '--color-gold-gradient': `linear-gradient(135deg, ${theme.palette.primary} 0%, ${theme.palette.accent} 50%, ${theme.palette.primaryDark} 100%)`,
  } as React.CSSProperties;

  return (
    <div
      data-theme={event.theme}
      data-template={tplStyle ? design.template : undefined}
      className={TEMPLATE_FONTS[design.template]}
      style={tplStyle ?? themeStyle}
    >
      {!tplStyle && (
        <>
      {/* Background decorations */}
      <div className="bg-decorations">
        <div className="cloud cloud-1"></div>
        <div className="cloud cloud-2"></div>
        <div className="cloud cloud-3"></div>
      </div>
      
      {/* Interactive sparkles */}
      <Sparkles />
        </>
      )}
      
      {/* Scroll-reveal and parallax background helper */}
      <ScrollReveal />

      <InvitationNav items={navItems(blocks)} />

      <main className="container" style={{ position: 'relative', zIndex: 10 }}>
        <InvitationBlocks data={data} blocks={blocks} template={design.template} />

        {Farewell ? <Farewell data={data} /> : (
        <footer className="footer">
          <div style={{ color: 'var(--gold-medium)', marginBottom: '1rem' }}>
            <Heart size={20} fill="currentColor" style={{ display: 'inline' }} />
          </div>
          <p className="serif-italic" style={{ fontSize: '1.4rem', textTransform: 'none', color: 'var(--gold-dark)', marginBottom: '0.8rem' }}>
            Te esperamos con mucho amor, {event.celebrantName}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {event.title} de {event.celebrantName} • {event.date.getFullYear()}
          </p>
        </footer>
        )}

      </main>
    </div>
  );
}
