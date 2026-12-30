import type {ReactNode} from 'react';
import {academy, letterText} from '~/data/academy';
import {
  addressLines,
  registerNumber,
  type LetterDraft,
} from '~/lib/personalisation';
import sealImage from '~/assets/academy/seal.webp';
import {Crest} from './Emblem';

/** Words added by pen, in the one typeface that can draw every accepted name. */
export function Ink({line, children}: {line?: string; children: ReactNode}) {
  return (
    <span className="ac-ink" data-line={line}>
      {children}
    </span>
  );
}

/**
 * The printed letter. Every measurement is relative to the sheet's own width, so
 * the opened letter, its folds and the live preview are always identical.
 */
export function LetterSheet({
  draft,
  openedAt,
}: {
  draft: LetterDraft;
  openedAt?: string;
}) {
  const address = addressLines(draft, openedAt);
  const message = draft.message.trim();
  return (
    <div className="ac-letter">
      <div className="ac-letter-sheet">
        <div className="ac-letter-frame" aria-hidden="true" />
        <Crest className="ac-letter-crest" />
        <p className="ac-letter-name">{academy.shortName}</p>
        <p className="ac-letter-subject">{academy.subject}</p>
        <div className="ac-letter-to">
          <p>To:</p>
          <p>
            {address.map(([field, text], index) => (
              <Ink key={field} line={field}>
                {text}
                {index < address.length - 1 ? ', ' : ''}
              </Ink>
            ))}
          </p>
          <p className="ac-letter-register">
            Register
            <br />
            No. {registerNumber(draft.recipient)}
          </p>
        </div>
        <div className="ac-letter-body">
          <p>
            Dear <Ink>{draft.recipient.trim() || 'Reader'}</Ink>,
          </p>
          <p className="ac-letter-welcome">{letterText.welcome}</p>
          <p>{letterText.enclosed}</p>
          <p>
            {letterText.nominated}{' '}
            {draft.sender.trim() ? (
              <Ink line="sender">{draft.sender.trim()}</Ink>
            ) : (
              <span data-line="sender">{letterText.stranger}</span>
            )}
            , {message ? letterText.withMessage : letterText.withoutMessage}
          </p>
          {message && (
            <p className="ac-letter-message">
              <Ink line="message">{message}</Ink>
            </p>
          )}
          <div className="ac-letter-signed">
            <div>
              <p>{letterText.close}</p>
              <p className="ac-letter-sign">{academy.registrar.signature}</p>
              <p className="ac-letter-rank">{academy.registrar.role}</p>
            </div>
            <img src={sealImage} width="360" height="360" alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
