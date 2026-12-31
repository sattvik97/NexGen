import {useRef, type PointerEvent} from 'react';
import {ProductPhoto} from '~/components/ShopExperience';
import type {GiftProduct} from '~/lib/gift';
import {Art} from './Art';

export function WandReveal({product}: {product: GiftProduct | null}) {
  const stage = useRef<HTMLDivElement>(null);
  // The first two photos are used in the store and beside the price.
  const photographs = product?.images.nodes.slice(2, 5) ?? [];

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
            alt="An illustrated wand in dark walnut, with a spiral carved grip, two brass collars and a slim tapered tip."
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
          More than a wand. Load it with flash paper, press the trigger and it
          throws real fire.
        </p>
        <p className="ac-concept">
          Illustration. The real wand looks different.{' '}
          {product && product.images.nodes.length > 0 && (
            <a href="#gift">See the real one</a>
          )}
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
    </section>
  );
}
