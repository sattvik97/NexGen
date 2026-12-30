const files = import.meta.glob<string>('../../assets/academy/*.{avif,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Intrinsic sizes, so every image reserves its space before it loads. */
const dimensions = {
  'castle-wide': [1524, 1024],
  'castle-tall': [1018, 1536],
  'castle-lit': [1524, 610],
  'castle-dark': [1524, 610],
  wand: [1460, 114],
  'hall-lit-wide': [1536, 1024],
  'hall-lit-tall': [1024, 1536],
  'hall-dark-wide': [1536, 1024],
  'hall-dark-tall': [1024, 1536],
  'fireball-wide': [460, 460],
  'fireball-tall': [410, 410],
  'seal-detail': [1024, 1536],
  'spell-cards': [1024, 1024],
  'gift-set': [1024, 1400],
  'box-wide': [1536, 1024],
  'box-tall': [1024, 1536],
  'envelope-wide': [1536, 1024],
  'envelope-tall': [1024, 1536],
  'letter-wide': [1536, 1024],
  'letter-tall': [1024, 1536],
  'letter-plate': [800, 1000],
  certificate: [1448, 1024],
  'wand-box-wide': [1536, 1024],
  'wand-box-tall': [1024, 1536],
  'courtyard-wide': [1536, 1024],
  'courtyard-tall': [1024, 1536],
} satisfies Record<string, [number, number]>;

export type ArtName = keyof typeof dimensions;

const sources: Record<string, {avif: string[]; webp: string}> = {};
for (const [path, url] of Object.entries(files)) {
  const match = path.match(/\/([a-z-]+)-(\d+)\.(avif|webp)$/);
  if (!match) continue;
  const [, name, width, format] = match;
  const entry = (sources[name] ??= {avif: [], webp: ''});
  if (format === 'avif') entry.avif.push(`${url} ${width}w`);
  else entry.webp = url;
}

/** Portrait screens get their own compositions, not a crop of the wide ones. */
export const portrait = '(max-aspect-ratio: 4/5)';

export function Art({
  name,
  tall,
  alt,
  sizes = '100vw',
  className,
  eager = false,
}: {
  name: ArtName;
  tall?: ArtName;
  alt: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
}) {
  const [width, height] = dimensions[name];
  return (
    <picture className={className}>
      {tall && (
        <>
          <source
            media={portrait}
            type="image/avif"
            srcSet={sources[tall].avif.join(', ')}
            sizes={sizes}
            width={dimensions[tall][0]}
            height={dimensions[tall][1]}
          />
          <source
            media={portrait}
            srcSet={sources[tall].webp}
            width={dimensions[tall][0]}
            height={dimensions[tall][1]}
          />
        </>
      )}
      <source
        type="image/avif"
        srcSet={sources[name].avif.join(', ')}
        sizes={sizes}
      />
      <img
        src={sources[name].webp}
        width={width}
        height={height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        {...(eager ? {fetchpriority: 'high'} : {})}
      />
    </picture>
  );
}
