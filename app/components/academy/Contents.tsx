import {academy, contents, type GiftItem} from '~/data/academy';
import {Art, type ArtName} from './Art';
import {SpellLink, SpellPanel} from './SpellCollection';

const pictures: Record<
  GiftItem['id'],
  {art: ArtName; tall?: ArtName; alt: string}
> = {
  wand: {
    art: 'wand-box-wide',
    tall: 'wand-box-tall',
    alt: 'The wand lying in a velvet channel inside its open box.',
  },
  letter: {
    art: 'letter-plate',
    alt: `An unfolded letter from ${academy.name}, addressed to Mr. Rahul Sharma at the good end of the sofa.`,
  },
  envelope: {
    art: 'seal-detail',
    alt: 'A gold wax-style seal stamped with a moth, closing a violet envelope.',
  },
  certificate: {
    art: 'certificate',
    alt: 'A certificate of admission made out to Mr. Rahul Sharma, with a gold seal between two signatures.',
  },
  spells: {
    art: 'spell-cards',
    alt: 'A fan of dark blue spell cards with gold line drawings.',
  },
  box: {
    art: 'box-wide',
    tall: 'box-tall',
    alt: 'A midnight blue presentation box with a gold moth on the lid.',
  },
};

/** On phones the row scrolls sideways, so the keyboard has to be able to reach it. */
const reachable = 0;

/** Two tight rows on wide screens, and one row to swipe through on a phone. */
export function Contents() {
  return (
    <>
      <section
        className="ac-contents"
        id="inside"
        aria-labelledby="inside-title"
      >
        <header>
          <h2 id="inside-title">
            Everything You Need For Your First Magical Adventure.
          </h2>
          <p className="ac-concept">
            Concept images. The real wand looks different, and other details may
            change.
          </p>
        </header>
        <ul tabIndex={reachable} aria-labelledby="inside-title">
          {contents.map((item) => {
            const {art, tall, alt} = pictures[item.id];
            return (
              <li key={item.id} data-item={item.id}>
                <Art
                  name={art}
                  tall={tall}
                  alt={alt}
                  sizes="(min-width: 800px) 42vw, 75vw"
                  className="ac-plate"
                />
                <h3>{item.name}</h3>
                <p>{item.line}</p>
                {item.id === 'spells' && <SpellLink />}
              </li>
            );
          })}
        </ul>
      </section>
      <SpellPanel />
    </>
  );
}
