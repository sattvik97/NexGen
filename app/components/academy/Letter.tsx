import {academy} from '~/data/academy';
import type {LetterDraft} from '~/lib/personalisation';
import {Moth} from './Emblem';

const corners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

/**
 * The printed letter. Every measurement is relative to the sheet's own width, so
 * the opened letter, its folds and the live preview are always identical.
 */
export function LetterSheet({draft}: {draft: LetterDraft}) {
  return (
    <div className="ac-letter">
      <div className="ac-letter-sheet">
        <div className="ac-letter-frame" aria-hidden="true">
          {corners.map((corner) => (
            <svg key={corner} viewBox="0 0 100 100" data-corner={corner}>
              <use href="#ac-corner" />
            </svg>
          ))}
        </div>
        <Moth className="ac-letter-crest" />
        <p className="ac-letter-name">
          {academy.nameLines[0]}
          <br />
          {academy.nameLines[1]}
        </p>
        <p className="ac-letter-office">{academy.office}</p>
        <div className="ac-letter-body">
          <p className="ac-hand ac-letter-dear" data-line="recipient">
            {draft.recipient
              ? `Dear ${draft.recipient},`
              : 'To the one destined for extraordinary things,'}
          </p>
          <p>
            We are delighted to inform you that you have been selected for
            admission to {academy.name.replace(/^The /, 'the ')}.
          </p>
          <p>
            Your journey into a world beyond the ordinary begins now. An
            extraordinary adventure awaits.
          </p>
          {draft.message && (
            <p className="ac-hand ac-letter-message" data-line="message">
              {draft.message}
            </p>
          )}
          <p className="ac-letter-close">
            {draft.sender ? 'With love,' : 'With warm regards,'}
          </p>
          <p className="ac-hand ac-letter-sign" data-line="sender">
            {draft.sender || `The ${academy.office}`}
          </p>
        </div>
      </div>
    </div>
  );
}
