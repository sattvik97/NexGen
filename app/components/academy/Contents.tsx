import {contents, type GiftItem} from '~/data/academy';
import {Art, type ArtName} from './Art';

const pictures: Record<
  GiftItem['id'],
  {art: ArtName; alt: string; sizes: string}
> = {
  wand: {
    art: 'wand-box-wide',
    alt: 'The wand lying in a velvet channel inside its open box.',
    sizes: '(min-width: 800px) 60vw, 100vw',
  },
  letter: {
    art: 'letter-plate',
    alt: 'An unfolded parchment letter addressed to Rahul and signed by Amit.',
    sizes: '(min-width: 800px) 34vw, 100vw',
  },
  envelope: {
    art: 'seal-detail',
    alt: 'A gold wax-style seal stamped with a moth, closing a violet envelope.',
    sizes: '(min-width: 800px) 34vw, 100vw',
  },
  spells: {
    art: 'spell-cards',
    alt: 'A fan of dark blue spell cards with gold line drawings.',
    sizes: '(min-width: 800px) 42vw, 100vw',
  },
  box: {
    art: 'box-wide',
    alt: 'A midnight blue presentation box with a gold moth on the lid.',
    sizes: '(min-width: 800px) 60vw, 100vw',
  },
};

export function Contents() {
  return (
    <section className="ac-contents" id="inside" aria-labelledby="inside-title">
      <header>
        <h2 id="inside-title">
          Everything You Need For Your First Magical Adventure.
        </h2>
        <p className="ac-concept">
          Concept images. The finished pieces may differ in detail.
        </p>
      </header>
      <ul>
        {contents.map((item) => {
          const {art, alt, sizes} = pictures[item.id];
          return (
            <li key={item.id} data-item={item.id}>
              <Art name={art} alt={alt} sizes={sizes} className="ac-plate" />
              <div>
                <h3>{item.name}</h3>
                <p>{item.line}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
