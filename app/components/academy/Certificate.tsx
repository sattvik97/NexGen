import type {CSSProperties} from 'react';
import {academy, certificateText} from '~/data/academy';
import {registerNumber, type LetterDraft} from '~/lib/personalisation';
import sealImage from '~/assets/academy/seal.webp';
import {Crest} from './Emblem';
import {Ink} from './Letter';

/** A second sheet to frame. It repeats only what the customer already typed. */
export function CertificateSheet({draft}: {draft: LetterDraft}) {
  const recipient = draft.recipient.trim();
  const name = recipient || 'Your Name, In Ink';
  const sender = draft.sender.trim();
  return (
    <div className="ac-letter ac-certificate">
      <div className="ac-letter-sheet">
        <div className="ac-letter-frame" aria-hidden="true" />
        <Crest className="ac-letter-crest" />
        <p className="ac-certificate-title">{certificateText.title}</p>
        <p>{certificateText.opening}</p>
        <p
          className="ac-certificate-name"
          style={{'--letters': name.length} as CSSProperties}
        >
          <Ink line="recipient">{name}</Ink>
        </p>
        <p className="ac-certificate-body">
          {certificateText.body} {registerNumber(recipient)}.
        </p>
        <p className="ac-certificate-body">
          {certificateText.nominated}{' '}
          {sender ? (
            <Ink line="sender">{sender}</Ink>
          ) : (
            <span data-line="sender">{certificateText.stranger}</span>
          )}
          .
        </p>
        <div className="ac-certificate-signed">
          <p>
            <span className="ac-letter-sign">
              {academy.registrar.signature}
            </span>
            {academy.registrar.role}
          </p>
          <img src={sealImage} width="360" height="360" alt="" />
          <p>
            <span className="ac-letter-sign">{academy.head.signature}</span>
            {academy.head.role}
          </p>
        </div>
      </div>
    </div>
  );
}
