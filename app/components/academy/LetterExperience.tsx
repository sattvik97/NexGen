import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {ArrowDown} from 'lucide-react';
import {timeInWords, type LetterDraft} from '~/lib/personalisation';
import sealImage from '~/assets/academy/seal.webp';
import {Dust, type DustHandle} from './Light';
import {LetterSheet} from './Letter';

type Phase = 'closed' | 'opening' | 'open' | 'closing';

const openingTime = 2600;
const closingTime = 1500;

export function LetterExperience({
  draft,
  animate,
  onOpened,
}: {
  draft: LetterDraft;
  animate: boolean;
  onOpened: () => void;
}) {
  const [phase, setPhase] = useState<Phase>('closed');
  const [openedAt, setOpenedAt] = useState<string>();
  const section = useRef<HTMLElement>(null);
  const envelope = useRef<HTMLButtonElement>(null);
  const letter = useRef<HTMLDivElement>(null);
  const sparks = useRef<DustHandle>(null);
  const moving = phase === 'opening' || phase === 'closing';

  useEffect(() => {
    if (!moving) return;
    const opening = phase === 'opening';
    const duration = opening ? openingTime : closingTime;
    const finish = window.setTimeout(
      () => {
        setPhase(opening ? 'open' : 'closed');
        // The button that was pressed is gone now, unless they have moved on.
        requestAnimationFrame(() => {
          if (document.activeElement === document.body)
            (opening ? letter : envelope).current?.focus({preventScroll: true});
        });
      },
      animate ? duration : 0,
    );
    const spark = opening
      ? window.setTimeout(() => {
          const box = envelope.current?.getBoundingClientRect();
          const field =
            envelope.current?.parentElement?.getBoundingClientRect();
          if (box && field)
            sparks.current?.burst(
              box.left - field.left + box.width / 2 + field.width * 0.3,
              box.top - field.top + field.height * 0.18,
              box.width * 0.44,
            );
        }, duration * 0.27)
      : 0;
    return () => {
      window.clearTimeout(finish);
      window.clearTimeout(spark);
    };
  }, [phase, moving, animate]);

  const open = () => {
    setOpenedAt(timeInWords(new Date()));
    setPhase('opening');
    onOpened();
  };

  const close = () => {
    setPhase('closing');
    // The button sits below a tall letter, so bring the envelope back into view.
    section.current?.scrollIntoView();
  };

  return (
    <section
      ref={section}
      className="ac-post"
      id="letter"
      tabIndex={-1}
      aria-labelledby="letter-title"
    >
      <h2 id="letter-title">A letter has come for you.</h2>
      <div
        className="ac-post-table"
        data-phase={phase}
        style={
          {
            '--post-time': `${phase === 'closing' ? closingTime : openingTime}ms`,
          } as CSSProperties
        }
      >
        <div className="ac-envelope ac-envelope-back" aria-hidden="true" />

        {moving && animate && (
          <div className="ac-folds" aria-hidden="true">
            <div className="ac-fold" data-fold="middle">
              <div className="ac-fold-front">
                <LetterSheet draft={draft} openedAt={openedAt} />
              </div>
            </div>
            <div className="ac-fold" data-fold="bottom">
              <div className="ac-fold-front">
                <LetterSheet draft={draft} openedAt={openedAt} />
              </div>
              <div className="ac-fold-back" />
            </div>
            <div className="ac-fold" data-fold="top">
              <div className="ac-fold-front">
                <LetterSheet draft={draft} openedAt={openedAt} />
              </div>
              <div className="ac-fold-back" />
            </div>
          </div>
        )}

        <svg
          className="ac-envelope ac-envelope-pocket"
          viewBox="0 0 600 400"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ac-env-left">
              <stop offset="0" stopColor="#262048" />
              <stop offset="1" stopColor="#1b1737" />
            </linearGradient>
            <linearGradient id="ac-env-right" x1="1" x2="0">
              <stop offset="0" stopColor="#1d193b" />
              <stop offset="1" stopColor="#171331" />
            </linearGradient>
            <linearGradient id="ac-env-low" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#1f1a3f" />
              <stop offset="1" stopColor="#2a2454" />
            </linearGradient>
          </defs>
          <path
            d="M0 5Q0 0 5 3L292 214 5 398Q0 400 0 395Z"
            fill="url(#ac-env-left)"
          />
          <path
            d="M600 5Q600 0 595 3L308 214 595 398Q600 400 600 395Z"
            fill="url(#ac-env-right)"
          />
          <path
            d="M3 394 286 191Q300 181 314 191L597 394Z"
            fill="#05060f"
            opacity=".34"
          />
          <path
            d="M3 400 286 196Q300 186 314 196L597 400Z"
            fill="url(#ac-env-low)"
            stroke="#8d7fd0"
            strokeOpacity=".34"
          />
        </svg>

        <div className="ac-envelope ac-envelope-lid" aria-hidden="true">
          <div className="ac-flap">
            <svg className="ac-flap-outside" viewBox="0 0 600 244">
              <defs>
                <linearGradient id="ac-env-flap" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#3a316b" />
                  <stop offset="1" stopColor="#1f1a40" />
                </linearGradient>
              </defs>
              <path
                d="M3 1H597L318 236Q300 251 282 236Z"
                fill="url(#ac-env-flap)"
                stroke="#a99be6"
                strokeOpacity=".32"
              />
              <path
                d="M36 13H564L314 224Q300 235 286 224Z"
                fill="none"
                stroke="#d6b36a"
                strokeOpacity=".8"
                strokeWidth="1.2"
              />
            </svg>
            <svg className="ac-flap-inside" viewBox="0 0 600 244">
              <defs>
                <pattern
                  id="ac-liner"
                  width="56"
                  height="56"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M28 18c.9 6.200 3.800 9.100 10 10-6.200.9-9.100 3.800-10 10-.9-6.200-3.800-9.100-10-10 6.200-.9 9.100-3.800 10-10ZM0-5c.450 3.100 1.900 4.550 5 5-3.100.450-4.550 1.900-5 5-.450-3.100-1.900-4.550-5-5 3.100-.450 4.550-1.900 5-5ZM56 51c.450 3.100 1.900 4.550 5 5-3.100.450-4.550 1.900-5 5-.450-3.100-1.900-4.550-5-5 3.100-.450 4.550-1.900 5-5ZM56-5c.450 3.100 1.900 4.550 5 5-3.100.450-4.550 1.900-5 5-.450-3.100-1.900-4.550-5-5 3.100-.450 4.550-1.900 5-5ZM0 51c.450 3.100 1.900 4.550 5 5-3.100.450-4.550 1.900-5 5-.450-3.100-1.900-4.550-5-5 3.100-.450 4.550-1.900 5-5Z"
                    fill="#6b4a1c"
                    opacity=".5"
                  />
                </pattern>
                <linearGradient id="ac-liner-foil" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8f6c30" />
                  <stop offset=".5" stopColor="#d6b36a" />
                  <stop offset="1" stopColor="#93702f" />
                </linearGradient>
              </defs>
              <path d="M3 1H597L318 236Q300 251 282 236Z" fill="#241e48" />
              <path
                d="M34 1H566L314 214Q300 225 286 214Z"
                fill="url(#ac-liner-foil)"
              />
              <path
                d="M34 1H566L314 214Q300 225 286 214Z"
                fill="url(#ac-liner)"
              />
            </svg>
            <span className="ac-seal">
              <img src={sealImage} width="360" height="360" alt="" />
            </span>
          </div>
        </div>

        <button
          ref={envelope}
          type="button"
          className="ac-envelope ac-envelope-button"
          aria-expanded={phase === 'open' || phase === 'opening'}
          aria-controls="opened-letter"
          disabled={phase !== 'closed'}
          onClick={open}
        >
          <span className="sr-only">Break the seal and open the letter</span>
        </button>

        <div
          ref={letter}
          className="ac-opened"
          id="opened-letter"
          role="group"
          aria-label="Your acceptance letter"
          tabIndex={-1}
        >
          <LetterSheet draft={draft} openedAt={openedAt} />
        </div>

        {animate && <Dust ref={sparks} className="ac-sparks" />}
      </div>

      <div className="ac-post-notes" data-phase={phase}>
        <p className="ac-post-hint">Press the seal to open it.</p>
        <div className="ac-post-after">
          <p>Theirs will find them by name, in the exact spot you choose.</p>
          <div>
            <a className="ac-link" href="#personalise">
              Write their letter <ArrowDown size={17} aria-hidden="true" />
            </a>
            <button type="button" className="ac-link" onClick={close}>
              Fold it away
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
