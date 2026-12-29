import {useRef, type PointerEvent} from 'react';
import {ProductPhoto} from '~/components/ShopExperience';
import type {GiftProduct} from '~/lib/gift';
import {Art} from './Art';

export function WandReveal({
  product,
  onFilmPlayed,
}: {
  product: GiftProduct | null;
  onFilmPlayed: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const photographs = product?.images.nodes.slice(0, 3) ?? [];

  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || !stage.current) return;
    const box = stage.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    stage.current.style.setProperty('--light', `${(x * 100).toFixed(1)}%`);
    stage.current.style.setProperty('--lean', (x - 0.5).toFixed(3));
    stage.current.style.setProperty(
      '--nod',
      Math.max(-1, Math.min(1, y - 0.5)).toFixed(3),
    );
  };

  return (
    <section
      className="ac-wand"
      id="wand"
      aria-labelledby="wand-title"
      onPointerMove={follow}
    >
      <h2 id="wand-title">
        <span>A Little Magic,</span> <span>In Your Hands.</span>
      </h2>
      <div className="ac-wand-stage" ref={stage}>
        <div className="ac-wand-body">
          <Art
            name="wand"
            className="ac-wand-dark"
            alt="Concept design of the wand: a dark wooden shaft with a spiral carved grip and brass collars."
            sizes="(max-aspect-ratio: 4/5) 130vw, 90vw"
          />
          <Art
            name="wand"
            className="ac-wand-lit"
            alt=""
            sizes="(max-aspect-ratio: 4/5) 130vw, 90vw"
          />
        </div>
      </div>
      <div className="ac-wand-copy">
        <p className="ac-lead">
          More than a wand. A moment of wonder waiting to happen.
        </p>
        <p className="ac-concept">
          Concept image. The finished wand may look different.
        </p>
      </div>

      {photographs.length > 0 && (
        <div className="ac-photographs" data-count={photographs.length}>
          {photographs.map((photograph) => (
            <ProductPhoto
              key={photograph.url}
              image={photograph}
              title={product?.title ?? 'The gift'}
              sizes="(min-width: 800px) 33vw, 100vw"
            />
          ))}
        </div>
      )}

      <Film product={product} onPlayed={onFilmPlayed} />
    </section>
  );
}

/** Plays the merchant's real footage. Until it exists, says so plainly. */
function Film({
  product,
  onPlayed,
}: {
  product: GiftProduct | null;
  onPlayed: () => void;
}) {
  const film = product?.media.nodes.find(
    (media) => media.__typename === 'Video',
  );

  if (film?.__typename === 'Video')
    return (
      <figure className="ac-film">
        <video
          controls
          muted
          playsInline
          preload="none"
          poster={film.previewImage?.url}
          aria-label={film.alt || 'The real wand being used'}
          onPlay={onPlayed}
        >
          {film.sources.map((source) => (
            <source key={source.url} src={source.url} type={source.mimeType} />
          ))}
        </video>
        <figcaption>
          <h3>See it for real.</h3>
          <p>This is the actual wand, filmed as it is, with nothing added.</p>
        </figcaption>
      </figure>
    );

  return (
    <figure className="ac-film ac-film-pending">
      <Art
        name="wand-detail"
        alt="Concept close-up of the wand's spiral grip and brass collar, resting on violet velvet."
        sizes="100vw"
      />
      <figcaption>
        <h3>See it for real.</h3>
        <p>
          The film of the actual wand is still to come. We&apos;ll show the
          effect exactly as it is, with nothing added.
        </p>
      </figcaption>
    </figure>
  );
}
