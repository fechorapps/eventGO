import EventPhotoCarousel from '@/components/EventPhotoCarousel';
import type { BlockProps } from '@/lib/invitation/types';

export default function PhotosBlock({ data }: BlockProps) {
  const { event, photoLikesByUrl } = data;
  const introPhotos = [
    ...event.photos.map((photo) => ({
      url: photo.url,
      alt: `${event.title} - foto ${photo.id}`,
      likesCount: photoLikesByUrl[photo.url] || 0,
    })),
    ...(event.heroBackgroundUrl
      ? [{ url: event.heroBackgroundUrl, alt: `${event.title} - imagen principal` }]
      : []),
  ];

  if (introPhotos.length === 0) return null;

  return (
    <section className="editorial-intro reveal" id="about" aria-label="Fotos del festejado">
      <EventPhotoCarousel photos={introPhotos} title={event.title} eventId={event.id} />
    </section>
  );
}
