import {Art, type ArtName} from './Art';

const beats: {
  wide?: ArtName;
  tall?: ArtName;
  alt?: string;
  line: string;
}[] = [
  {
    wide: 'box-wide',
    tall: 'box-tall',
    alt: 'A closed midnight blue box on a dark table.',
    line: 'First, a box with no explanation.',
  },
  {
    wide: 'envelope-wide',
    tall: 'envelope-tall',
    alt: 'The box open, with a sealed violet envelope inside.',
    line: 'Inside it, a sealed letter.',
  },
  {
    wide: 'letter-wide',
    tall: 'letter-tall',
    alt: 'The letter unfolded across the open box.',
    line: 'They read their own name. Then they read it again.',
  },
  {
    wide: 'wand-box-wide',
    tall: 'wand-box-tall',
    alt: 'The envelope gone, and a wand revealed in the velvet beneath.',
    line: 'Beneath the letter, a wand.',
  },
  {line: 'And for a second, nobody says anything.'},
];

/**
 * One locked camera, five moments. Scrolling lifts the lid. Without scroll-driven
 * animation, or with reduced motion, it reads as a simple sequence of frames.
 */
export function Unboxing() {
  return (
    <section
      className="ac-story"
      id="unboxing"
      aria-labelledby="unboxing-title"
    >
      <div className="ac-story-view">
        <h2 id="unboxing-title">Imagine Their Reaction.</h2>
        <ol>
          {beats.map((beat, index) => (
            <li key={beat.line} data-beat={index + 1}>
              {beat.wide && (
                <Art name={beat.wide} tall={beat.tall} alt={beat.alt ?? ''} />
              )}
              <p>{beat.line}</p>
            </li>
          ))}
        </ol>
        <p className="ac-story-end">
          <span>Some gifts are opened.</span>{' '}
          <span>Some gifts are remembered forever.</span>
        </p>
        <p className="ac-concept">Concept images.</p>
      </div>
    </section>
  );
}
