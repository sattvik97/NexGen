import {useEffect, useRef, useState} from 'react';
import {fireSpell, firing} from '~/data/academy';
import type {GiftProduct} from '~/lib/gift';
import {Art} from './Art';
import {Dust, type DustHandle} from './Light';

/** 'lit' is the photograph at rest, so the fire is visible without any script. */
type Shot = 'lit' | 'waiting' | 'firing';

const shotTime = 1600;

export function WandFire({
  product,
  animate,
  onFired,
  onFilmPlayed,
}: {
  product: GiftProduct | null;
  animate: boolean;
  onFired: () => void;
  onFilmPlayed: () => void;
}) {
  const [shot, setShot] = useState<Shot>('lit');
  const [pressed, setPressed] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const sparks = useRef<DustHandle>(null);
  const film = product?.media.nodes.find(
    (media) => media.__typename === 'Video',
  );

  // The hall waits in the dark, then the wand fires once as it comes into view.
  useEffect(() => {
    const view = scene.current;
    if (!animate || !view) return;
    let timer = 0;
    let left = false;
    setShot('waiting');
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        const pictures = [...view.querySelectorAll('img')].map((image) =>
          image.decode().catch(() => undefined),
        );
        void Promise.all(pictures).then(() => {
          if (left) return;
          // Someone may already have pressed the trigger while it was loading.
          timer = window.setTimeout(
            () => setShot((now) => (now === 'waiting' ? 'firing' : now)),
            450,
          );
        });
      },
      {threshold: 0.6},
    );
    watch.observe(view);
    return () => {
      left = true;
      watch.disconnect();
      window.clearTimeout(timer);
    };
  }, [animate]);

  useEffect(() => {
    if (shot !== 'firing') return;
    const arrive = window.setTimeout(() => {
      const target = ball.current?.getBoundingClientRect();
      const field = scene.current?.getBoundingClientRect();
      if (target && field)
        sparks.current?.burst(
          target.left - field.left + target.width / 2,
          target.top - field.top + target.height / 2,
          target.width * 0.12,
          0,
        );
    }, shotTime * 0.24);
    const rest = window.setTimeout(() => setShot('lit'), shotTime);
    return () => {
      window.clearTimeout(arrive);
      window.clearTimeout(rest);
    };
  }, [shot]);

  const press = () => {
    if (shot === 'firing') return;
    setShot('firing');
    setPressed(true);
    onFired();
  };

  return (
    <section className="ac-fire" id="fire" aria-labelledby="fire-title">
      <div className="ac-fire-scene" ref={scene} data-shot={shot}>
        <div className="ac-fire-plate">
          <Art name="hall-dark-wide" tall="hall-dark-tall" alt="" />
          <Art
            name="hall-lit-wide"
            tall="hall-lit-tall"
            className="ac-fire-lit"
            alt="A hand presses the trigger on the wand and a ball of fire flies from its tip, lighting up an empty stone hall."
          />
          <span className="ac-fire-bloom" aria-hidden="true" />
          <span className="ac-fireball" ref={ball} aria-hidden="true">
            <Art
              name="fireball-wide"
              tall="fireball-tall"
              alt=""
              sizes="(max-aspect-ratio: 4/5) 51vw, 30vw"
            />
          </span>
        </div>
        {animate && <Dust ref={sparks} className="ac-fire-sparks" />}
        <h2 id="fire-title">
          <span>It Throws</span> <span>Real Fire.</span>
        </h2>
        <div className="ac-fire-controls">
          <div>
            <p className="ac-lead">
              Say &ldquo;{fireSpell.words}&rdquo; as you press. It means &ldquo;
              {fireSpell.meaning}&rdquo;.
            </p>
            {animate && (
              <button type="button" className="ac-button" onClick={press}>
                Press The Trigger
              </button>
            )}
          </div>
          <p className="ac-concept">
            {film
              ? 'Illustration. The real wand is filmed below.'
              : 'Illustration. The film of the real wand is still to come.'}
          </p>
          <p className="sr-only" role="status">
            {pressed && 'A ball of fire flies from the tip of the wand.'}
          </p>
        </div>
      </div>

      <div className="ac-how">
        <Art
          name="wand"
          className="ac-how-wand"
          alt=""
          sizes="(min-width: 800px) 75vw, 100vw"
        />
        <ol>
          {firing.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="ac-how-notes">
          <p className="ac-lead">
            This is real fire. It is not for young children, and an adult must
            be in charge every time.
          </p>
          <p>
            It charges by USB, and the cable is in the box. Flash paper is not
            included.
          </p>
        </div>
      </div>

      {film?.__typename === 'Video' && (
        <figure className="ac-film">
          <video
            controls
            muted
            playsInline
            preload="none"
            poster={film.previewImage?.url}
            aria-label={film.alt || 'The real wand being used'}
            onPlay={onFilmPlayed}
          >
            {film.sources.map((source) => (
              <source
                key={source.url}
                src={source.url}
                type={source.mimeType}
              />
            ))}
          </video>
          <figcaption>
            <h3>See it for real.</h3>
            <p>This is the actual wand, filmed as it is, with nothing added.</p>
          </figcaption>
        </figure>
      )}
    </section>
  );
}
