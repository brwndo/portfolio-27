import {getImage, mediaUrl, srcSet} from '@/lib/media';

type Props = {
  mediaKey: string;
  alt: string;
  /** Layout width hint for the browser, e.g. "(min-width: 960px) 50vw, 100vw". */
  sizes?: string;
  priority?: boolean;
  className?: string;
};

export function MediaImage({mediaKey, alt, sizes = '100vw', priority = false, className}: Props) {
  const img = getImage(mediaKey);
  const fallback = mediaUrl(`${img.base}.${img.widths.at(-1)}.webp`);
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(img, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(img, 'webp')} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        width={img.width}
        height={img.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={className}
        style={{
          width: '100%',
          height: 'auto',
          backgroundImage: `url(${img.placeholder})`,
          backgroundSize: 'cover',
        }}
      />
    </picture>
  );
}
