import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {useActionData} from 'react-router';
import {Analytics, useAnalytics} from '@shopify/hydrogen';
import type {GiftProduct, GiftResult} from '~/lib/gift';
import {emptyLetter, readLetter, type LetterDraft} from '~/lib/personalisation';
import {Contents} from './Contents';
import {EmblemDefs} from './Emblem';
import {BuyBar, Farewell, TopBar} from './Frame';
import {GiftForm} from './GiftForm';
import {Hero} from './Hero';
import {LetterExperience} from './LetterExperience';
import {Lantern} from './Light';
import {Assurances, Questions} from './Questions';
import {Unboxing} from './Unboxing';
import {WandFire} from './WandFire';
import {WandReveal} from './WandReveal';

const draftKey = 'nexgen-letter';

type Effects = 'full' | 'lite' | 'still';

/** Decides how much atmosphere this device should be asked to draw. */
function chooseEffects(): Effects {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return 'still';
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: {saveData?: boolean};
  };
  const modest =
    device.connection?.saveData ||
    (device.deviceMemory ?? 8) <= 2 ||
    (device.hardwareConcurrency ?? 8) <= 2;
  return modest ? 'lite' : 'full';
}

/** One slow camera move through the hero. Any input hands control straight back. */
function glideTo(target: HTMLElement, duration: number) {
  const from = window.scrollY;
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const to = target.getBoundingClientRect().top + from - margin;
  const began = performance.now();
  const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
  let frame = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    inputs.forEach((input) => window.removeEventListener(input, stop));
  };
  const step = (now: number) => {
    const time = Math.min(1, (now - began) / duration);
    const eased = time < 0.5 ? 4 * time ** 3 : 1 - (2 - 2 * time) ** 3 / 2;
    window.scrollTo({top: from + (to - from) * eased, behavior: 'instant'});
    if (time < 1) frame = requestAnimationFrame(step);
    else {
      stop();
      target.focus({preventScroll: true});
    }
  };

  inputs.forEach((input) =>
    window.addEventListener(input, stop, {passive: true}),
  );
  frame = requestAnimationFrame(step);
}

export function AcademyPage({
  url,
  product,
  reachable,
}: {
  url: string;
  product: GiftProduct | null;
  reachable: boolean;
}) {
  const {publish} = useAnalytics();
  const page = useRef<HTMLDivElement>(null);
  const [effects, setEffects] = useState<Effects>();
  const [dust, setDust] = useState(0);
  const submitted = useActionData<GiftResult>();
  const [draft, setDraft] = useState<LetterDraft>(
    submitted?.letter ?? emptyLetter,
  );
  const [beyondHero, setBeyondHero] = useState(false);
  const [atForm, setAtForm] = useState(false);

  useEffect(() => {
    const chosen = chooseEffects();
    setEffects(chosen);
    if (chosen === 'full') setDust(window.innerWidth < 700 ? 24 : 48);

    // On a slow connection people start writing before the page has hydrated.
    const form = page.current?.querySelector<HTMLFormElement>('.ac-form');
    const typed = form ? readLetter(new FormData(form)) : emptyLetter;
    if (Object.values(typed).some(Boolean)) {
      setDraft(typed);
      return;
    }
    try {
      const saved = JSON.parse(
        sessionStorage.getItem(draftKey) ?? 'null',
      ) as Partial<LetterDraft> | null;
      if (saved) setDraft({...emptyLetter, ...saved});
    } catch {
      sessionStorage.removeItem(draftKey);
    }
  }, []);

  useEffect(() => {
    const root = page.current;
    const hero = root?.querySelector('.ac-stage');
    const form = root?.querySelector('.ac-form');
    const farewell = root?.querySelector('.ac-farewell');
    if (!hero || !form || !farewell) return;
    const inView = new Set<Element>();
    const watch = new IntersectionObserver((entries) => {
      for (const {target, isIntersecting} of entries)
        if (isIntersecting) inView.add(target);
        else inView.delete(target);
      setBeyondHero(!inView.has(hero));
      setAtForm(inView.has(form) || inView.has(farewell));
    });
    [hero, form, farewell].forEach((element) => watch.observe(element));
    return () => watch.disconnect();
  }, []);

  const changeDraft = (next: LetterDraft) => {
    setDraft(next);
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(next));
    } catch {
      // Private browsing can refuse storage. The letter still works for this visit.
    }
  };

  const enter = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('letter');
    if (!target || effects === 'still' || event.metaKey || event.ctrlKey)
      return;
    event.preventDefault();
    glideTo(target, 2200);
  };

  const variant = product?.selectedOrFirstAvailableVariant;
  const animate = effects === 'full' || effects === 'lite';

  return (
    <div
      className="academy"
      ref={page}
      data-effects={effects}
      data-beyond-hero={beyondHero || undefined}
    >
      <EmblemDefs />
      <TopBar />
      <main id="main-content" tabIndex={-1}>
        <Hero dust={dust} onEnter={enter} />
        <LetterExperience
          draft={draft}
          animate={animate}
          onOpened={() => publish('custom_letter_opened', {})}
        />
        <WandReveal product={product} />
        <WandFire
          product={product}
          animate={animate}
          onFired={() => publish('custom_wand_fired', {})}
          onFilmPlayed={() => publish('custom_gift_film_played', {})}
        />
        <Contents />
        <Unboxing animate={animate} />
        <GiftForm
          product={product}
          reachable={reachable}
          draft={draft}
          onDraft={changeDraft}
          onPersonalised={() => publish('custom_letter_personalised', {})}
        />
        <Assurances />
        <Questions product={product} />
      </main>
      <Farewell url={url} onShared={() => publish('custom_gift_shared', {})} />
      <BuyBar product={product} hidden={!beyondHero || atForm} />
      {effects === 'full' && <Lantern />}
      {product && variant && (
        <Analytics.ProductView
          data={{
            products: [
              {
                id: product.id,
                title: product.title,
                price: variant.price.amount,
                vendor: product.vendor,
                variantId: variant.id,
                variantTitle: variant.title,
                quantity: 1,
              },
            ],
          }}
        />
      )}
    </div>
  );
}
