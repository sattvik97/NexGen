import type {MouseEvent} from 'react';
import {seo} from '~/data/academy';
import {Art} from './Art';
import {Moth} from './Emblem';
import {Dust} from './Light';

/** The light's path from the lit window to the water, in each painting's units. */
const flights = [
  {
    view: 'wide',
    box: '0 0 1524 1024',
    path: 'M762 377C905 318 1096 396 1010 520S612 560 598 668S742 724 762 806',
  },
  {
    view: 'tall',
    box: '0 0 1018 1536',
    path: 'M509 547C640 488 760 590 690 716S352 776 350 910S492 1010 509 1130',
  },
];

function Flight({view, box, path}: (typeof flights)[number]) {
  return (
    <svg
      className="ac-flight"
      data-view={view}
      viewBox={box}
      fill="none"
      aria-hidden="true"
    >
      <path className="ac-flight-trail" d={path} pathLength="1" />
      <path className="ac-flight-trail" d={path} pathLength="1" />
      <g className="ac-flier" style={{offsetPath: `path("${path}")`}}>
        {[1, -1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path
              className="ac-flier-wing"
              d="M0-2C3-15 14-22 27-23C25-16 25-9 21-5C15 0 7 1 0 1ZM1 2C8 4 14 4 17 6C18 12 12 14 12 20C8 17 6 11 1 4Z"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function Hero({
  dust,
  onEnter,
}: {
  dust: number;
  onEnter: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <section className="ac-stage" aria-labelledby="hero-title">
      <div className="ac-stage-view">
        <div className="ac-scene">
          <Art
            name="castle-wide"
            tall="castle-tall"
            alt={seo.imageAlt}
            sizes="(max-aspect-ratio: 4/5) max(100vw, 69vh), max(100vw, 150vh)"
            eager
          />
          <span className="ac-window" aria-hidden="true" />
          <span className="ac-mist" aria-hidden="true" />
          <span className="ac-mist ac-mist-near" aria-hidden="true" />
          {flights.map((flight) => (
            <Flight key={flight.view} {...flight} />
          ))}
        </div>
        <span className="ac-bloom" aria-hidden="true" />
        {dust > 0 && <Dust className="ac-dust" count={dust} />}
        <div className="ac-hero-copy">
          <p className="ac-hero-school">
            <Moth />
            <span>
              <strong>Lanternmere Academy</strong>
              <small>Academy of Extraordinary Arts</small>
            </span>
          </p>
          <h1 id="hero-title">
            <span>A Letter From</span> <span>Lanternmere.</span>
          </h1>
        </div>
        <div className="ac-hero-actions">
          <p>
            A name on parchment. A sealed letter.{' '}
            <strong>A wand that throws real fire.</strong>
          </p>
          <div>
            <a className="ac-button" href="#letter" onClick={onEnter}>
              Discover Your Magic
            </a>
            <a className="ac-button ac-button-quiet" href="#fire">
              See It Throw Fire
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
