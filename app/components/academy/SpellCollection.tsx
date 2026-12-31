import {cardsPacked, spells, type Spell} from '~/data/academy';
import {Moth} from './Emblem';

/** Bold strokes draw the subject, fine ones the light and air around it. */
const drawings: Record<
  Spell['id'],
  {bold: string; fine: string; solid?: string}
> = {
  light: {
    bold: 'M60 22c3 10 12 16 12 27a12 12 0 0 1-24 0c0-6 3-9 6-13 1 3 2 5 4 6 0-7 0-13 2-20ZM60 61v5M50 66h20v40H50ZM50 71c3 0 3 8 6 8s2-6 5-6 2 11 5 11 2-9 4-9M36 106h48c0 9-10 13-24 13s-24-4-24-13ZM84 108c10-3 14 3 9 8-3 3-9 2-11 0',
    fine: 'M60 13V5M43 20l-5-6M77 20l5-6M33 35l-8-3M87 35l8-3M31 51h-9M89 51h9M35 66l-7 4M85 66l7 4M54 88v12M65 90v10M44 112h32',
    solid: 'M60 44c1 4 4 6 4 10a4 4 0 0 1-8 0c0-4 3-6 4-10Z',
  },
  fire: {
    bold: 'M16 126l-4-5 10-13 7 6-9 13ZM22 108l7 6 38-46-4-3ZM72 58c-7-11-1-21 5-29 1 5 3 7 6 8-1-9 3-17 10-23 0 9 5 13 9 20 1-3 1-6 0-9 8 9 10 22 4 31-7 11-25 14-34 2Z',
    fine: 'M80 54c-3-6 1-11 5-15 1 4 4 5 6 9 2-1 2-3 2-5 5 5 5 11 1 15-4 3-11 2-14-4ZM66 40l-8-3M62 52l-9 1M108 66l6 6M97 72l2 9M84 70l-3 7M70 22l-5-6M114 34l7-4M31 104l3 3M40 93l3 3M50 81l3 3',
  },
  hush: {
    bold: 'M90 14C64 20 42 44 38 74l8-3-9 13c0 8 1 14 4 20M90 14c8 18 6 40-6 58l-9-1 5 8C70 92 56 101 41 104M90 14C74 44 56 76 28 128',
    fine: 'M80 32 70 25M80 32l13-5M72 47 56 37M72 47l20-7M63.5 63 46 53M63.5 63l24-6M54 80l-13-6M54 80l19-4M14 44c5-4 9-4 14 0M12 53c4-3 7-3 11 0M96 98c5-4 9-4 14 0M99 107c4-3 7-3 11 0',
  },
  mend: {
    bold: 'M74 18a42 42 0 1 0 22 62A36 36 0 1 1 74 18ZM96 30 48 122M98 26c3 0 4 3 2 6l-4 3c-2-3-1-7 2-9Z',
    fine: 'M40 36c-10 10-14 24-10 38M46 84c8 8 20 12 32 9M36 52c-3 8-2 18 2 26M98 30C112 38 112 54 98 58S76 74 92 80s18 22 2 28-34 0-30 14',
  },
  keys: {
    bold: 'M55 12a18 18 0 1 1 0 36 18 18 0 1 1 0-36ZM50.3 45A11 11 0 1 1 46.9 66.8 11 11 0 1 1 50.3 45ZM46.9 66.8 38.4 120.1M41.4 101.3 52.3 103 51.3 109 40.5 107.200M39.4 114.2 47.3 115.4 46.3 121.3 38.4 120.1M65.8 41.4A11 11 0 1 1 78.8 59.2 11 11 0 1 1 65.8 41.4ZM78.8 59.2 110.5 102.9M99.3 87.5 108.2 81 111.8 85.9 102.9 92.4M107 98 113.4 93.3 117 98.2 110.5 102.9',
    fine: 'M49.3 51.4A4.5 4.5 0 1 1 47.9 60.3 4.5 4.5 0 1 1 49.3 51.4ZM41.6 71 50.5 72.4M41 74.9 49.9 76.3M69.6 46.6A4.5 4.5 0 1 1 74.9 53.9 4.5 4.5 0 1 1 69.6 46.6ZM78.1 65.9 85.3 60.6M80.4 69.1 87.7 63.8M17 100C7 80 9 54 27 38M18 40l9-2v9M84 26l7-5M88 34l9-2',
  },
  grow: {
    bold: 'M36 84h48v10H36ZM40 94h40l-5 30H45ZM60 84C60 68 58 56 62 42M61 60C49 58 39 50 37 35c15 0 24 10 24 25ZM62 47C64 33 74 22 91 20c0 16-11 27-29 27Z',
    fine: 'M42 40c7 5 13 11 18 18M86 24c-9 5-17 12-23 21M51 102l2 14M60 102v14M69 102l-2 14M23 62l-7-2M27 49l-6-4M100 44l7-1M95 55l6 4M60 24v-8M50 26l-4-6',
  },
  sky: {
    bold: 'M36 104a18 18 0 0 1-2-36 23 23 0 0 1 44-6 21 21 0 0 1 9 42ZM60 45a17 17 0 1 1 31 13',
    fine: 'M76 18V8M97 26l6-7M105 46h10M101 61l8 5M55 26l-6-7M44 78c2-8 8-13 16-14M24 116h32M66 116h22M34 126h42',
  },
  sleep: {
    bold: 'M22 78c14 17 62 17 76 0M31 87l-7 9M45 93l-4 11M60 95v12M75 93l4 11M89 87l7 9M64 16a22 22 0 1 0 14 33 18 18 0 1 1-14-33Z',
    fine: 'M27 42v9M22.500 46.500h9M97 50v8M93 54h8M94 22v8M90 26h8M34 122c9-5 17-5 26 0s17 5 26 0',
  },
  truth: {
    bold: 'M30 80c0-6 13-10 30-10s30 4 30 10-13 10-30 10-30-4-30-10ZM30 80v32c0 6 13 11 30 11s30-5 30-11V80M36 74V42M84 74V42M27 43 60 19l33 24Z',
    fine: 'M60 64V52M49 64l-3-9M71 64l3-9M30 97c8 7 52 7 60 0M44 90v10M60 91v11M76 90v10M37 103v11M52 105v13M68 105v13M83 103v11M40 38l20-14M60 24l20 14',
  },
  shadow: {
    bold: 'M42 102c-5-17-2-33 9-41l-3-18 10 8h12l10-8-3 18c11 8 14 24 9 41ZM86 100c14 2 19-10 12-21',
    fine: 'M57 61h4M67 61h4M62 67l2 2 2-2M54 100V84M74 100V84M46 109h44M52 115h50M60 121h52M71 127h46M22 22v10M17 27h10M33 38l5 5M11 43l6-2M33 16l4-4',
    solid: 'M22 23a4 4 0 1 1 0 8 4 4 0 1 1 0-8Z',
  },
  bread: {
    bold: 'M25 86c-9-4-10-19 2-24 4-12 22-17 33-17s29 5 33 17c12 5 11 20 2 24v22H25ZM17 116h86',
    fine: 'M43 60l8 13M57 57l8 14M72 58l7 12M42 37c-5-6 5-10 0-17M60 35c-5-7 5-11 0-19M78 37c-5-6 5-10 0-17M32 98h9M80 98h8',
  },
  time: {
    bold: 'M34 16h52M34 124h52M40 16c0 28 16 36 16 54s-16 26-16 54M80 16c0 28-16 36-16 54s16 26 16 54',
    fine: 'M48 40h24M49 70h22M49 70c-9-6-13 4-20-1M71 70c9 6 13-4 20 1M17 44l6 2M16 96l6-2M103 44l-6 2M104 96l-6-2',
    solid:
      'M50 44h20c-2 7-6 13-10 18-4-5-8-11-10-18ZM45 119c2-10 9-15 15-15s13 5 15 15Z',
  },
};

function SpellCard({spell}: {spell: Spell}) {
  const {bold, fine, solid} = drawings[spell.id];
  return (
    <label className="ac-spell">
      <input type="checkbox" className="sr-only" />
      <span className="ac-spell-card">
        <span className="ac-spell-face">
          <svg viewBox="0 0 120 140" aria-hidden="true">
            <path className="ac-spell-bold" d={bold} />
            <path className="ac-spell-fine" d={fine} />
            {solid && <path fill="currentColor" d={solid} />}
          </svg>
          <b lang="la">{spell.words}</b> <span>{spell.meaning}</span>
        </span>{' '}
        <span className="ac-spell-face ac-spell-back">
          <Moth />
          <span>{spell.doing}</span>
        </span>
      </span>
    </label>
  );
}

const panel = 'spell-collection';

export function SpellLink() {
  return (
    <button type="button" className="ac-link" {...{popovertarget: panel}}>
      See all {spells.length} spells
    </button>
  );
}

/**
 * All the cards, in a panel that opens over the page so they add no scrolling.
 * The browser opens, closes and turns everything itself, with no script.
 */
export function SpellPanel() {
  return (
    <div
      id={panel}
      className="ac-spells"
      role="dialog"
      aria-labelledby="spells-title"
      {...{popover: 'auto'}}
    >
      <button
        type="button"
        className="ac-button ac-button-quiet"
        {...{popovertarget: panel, popovertargetaction: 'hide'}}
      >
        Close
      </button>
      <h2 id="spells-title">Say Them Like You Mean It.</h2>
      <p>
        Your box holds {cardsPacked} of these {spells.length} cards, picked at
        random. Press one to see what to do.
      </p>
      <ul>
        {spells.map((spell) => (
          <li key={spell.id}>
            <SpellCard spell={spell} />
          </li>
        ))}
      </ul>
    </div>
  );
}
