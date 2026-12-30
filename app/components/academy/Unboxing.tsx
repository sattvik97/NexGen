import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {Pause, Play, RotateCcw} from 'lucide-react';
import {Art, type ArtName} from './Art';

const beats: {
  wide: ArtName;
  tall: ArtName;
  alt: string;
  line: string;
  /** Milliseconds this moment stays on screen while the story plays. */
  time: number;
}[] = [
  {
    wide: 'box-wide',
    tall: 'box-tall',
    alt: 'A closed midnight blue box on a dark table.',
    line: 'First, a box with no explanation.',
    time: 2600,
  },
  {
    wide: 'envelope-wide',
    tall: 'envelope-tall',
    alt: 'The box open, with a sealed violet envelope inside.',
    line: 'Inside it, a sealed letter.',
    time: 2200,
  },
  {
    wide: 'letter-wide',
    tall: 'letter-tall',
    alt: 'The letter unfolded across the open box.',
    line: 'They read their own name. Then they read it again.',
    time: 3000,
  },
  {
    wide: 'wand-box-wide',
    tall: 'wand-box-tall',
    alt: 'The envelope gone, and a wand revealed in the velvet beneath.',
    line: 'Beneath the letter, a wand.',
    time: 2200,
  },
  {
    wide: 'courtyard-wide',
    tall: 'courtyard-tall',
    alt: 'Two people in an empty courtyard at night. One holds the wand at full stretch, and a ball of fire hangs in the air.',
    line: 'And for a second, nobody says anything.',
    time: 2600,
  },
];

/** The closing words come after the last picture, over the same fire. */
const last = beats.length;
const moments = [...beats.map((beat) => beat.line), 'The end.'];

/**
 * One screen, one locked camera. It plays by itself once it is in view, and can be
 * paused, replayed or stepped through. Scrolling past never waits for it. Without
 * JavaScript the same pictures sit side by side in a row.
 */
export function Unboxing({animate}: {animate: boolean}) {
  const stage = useRef<HTMLElement>(null);
  const started = useRef(false);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const view = stage.current;
    if (!view) return;
    setReady(true);
    const watch = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      {threshold: 0.55},
    );
    watch.observe(view);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const view = stage.current;
    if (!animate || !inView || started.current || !view) return;
    started.current = true;
    const pictures = [...view.querySelectorAll('img')].map((image) =>
      image.decode().catch(() => undefined),
    );
    void Promise.all(pictures).then(() => setPlaying(true));
  }, [animate, inView]);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = window.setTimeout(() => {
      setNow(now + 1);
      if (now + 1 === last) setPlaying(false);
    }, beats[now].time);
    return () => window.clearTimeout(timer);
  }, [playing, inView, now]);

  const show = (moment: number) => {
    started.current = true;
    setPlaying(false);
    setNow(moment);
  };

  const toggle = () => {
    started.current = true;
    if (now === last) setNow(0);
    setPlaying(!playing);
  };

  const [label, Icon] = playing
    ? (['Pause', Pause] as const)
    : now === last
      ? (['Play again', RotateCcw] as const)
      : (['Play', Play] as const);

  return (
    <section
      ref={stage}
      className="ac-story"
      id="unboxing"
      aria-labelledby="unboxing-title"
      data-ready={ready || undefined}
      data-now={now}
      style={{'--now': now} as CSSProperties}
    >
      <ol>
        {beats.map((beat, index) => (
          <li
            key={beat.line}
            data-shown={index <= now || undefined}
            data-current={index === now || undefined}
          >
            <Art name={beat.wide} tall={beat.tall} alt={beat.alt} />
            <p>{beat.line}</p>
          </li>
        ))}
      </ol>
      <h2 id="unboxing-title">Imagine Their Reaction.</h2>
      <p className="ac-story-end">
        <span>Some gifts are opened.</span>{' '}
        <span>Some gifts are remembered forever.</span>
      </p>
      <p className="ac-concept">Illustrations.</p>

      {ready && (
        <>
          <button
            type="button"
            className="ac-story-next"
            aria-label="Next moment"
            disabled={now === last}
            onClick={() => show(now + 1)}
          />
          <div className="ac-story-controls">
            <button type="button" aria-label={label} onClick={toggle}>
              <Icon size={20} aria-hidden="true" />
            </button>
            <div role="group" aria-label="Moments in the story">
              {moments.map((moment, index) => (
                <button
                  key={moment}
                  type="button"
                  aria-label={`${index + 1} of ${moments.length}. ${moment}`}
                  aria-current={index === now ? 'step' : undefined}
                  data-seen={index < now || undefined}
                  onClick={() => show(index)}
                >
                  {index === now && playing && inView && (
                    <span style={{animationDuration: `${beats[now].time}ms`}} />
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
