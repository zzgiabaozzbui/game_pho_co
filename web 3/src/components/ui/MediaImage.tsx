import { IMAGES } from '@/content/media';

export function MediaImage({ mediaKey }: { mediaKey?: string }) {
  const image = mediaKey && IMAGES[mediaKey];
  if (!image) return null;

  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async"
        className="aspect-video w-full border-4 border-[#273746] object-cover" />
      <figcaption className="mt-1 font-pixel text-base leading-snug">
        {image.team ? 'Ảnh: nhóm 23GT2 tự vẽ/tự tạo' : `Ảnh: ${image.credit} · ${image.license}`}
      </figcaption>
    </figure>
  );
}
