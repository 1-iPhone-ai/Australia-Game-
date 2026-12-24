// <imports> written by `npm run imports`: do not edit this block
import React, { useRef } from 'react';
import { type AtlasReader, atlasReaderStyle, AtlasStyles, useAtlasTrap } from './frame';
// </imports>
// A window of the Atlas: a title, a way back, and the keyboard's focus inside it. On a phone it fills the screen.

export interface AtlasWindowProps {
  readonly title: string;
  readonly onClose: () => void;
  /** Room for two columns. */
  readonly wide?: boolean;
  /** It waits for an answer. */
  readonly asks?: boolean;
  /** Stands between the title and the part that scrolls: a search field, tabs. */
  readonly head?: React.ReactNode;
  readonly foot?: React.ReactNode;
  /** One line above the foot: why a button that was tapped is switched off. */
  readonly news?: string;
  readonly onTap?: (event: React.MouseEvent<HTMLElement>) => void;
  readonly children: React.ReactNode;
  readonly testId?: string;
}
export function AtlasWindow({ title, onClose, wide = false, asks = false, head, foot, news = '', onTap, children, testId }: AtlasWindowProps) {
  const card = useRef<HTMLDivElement>(null), name = React.useId(), keys = useAtlasTrap(card, onClose);
  return <div className="atlas-shade" onClick={onClose}>
    <div className="atlas-window" data-wide={wide} data-asks={asks} role={asks ? 'alertdialog' : 'dialog'} aria-modal="true" aria-labelledby={name} tabIndex={-1} data-testid={testId} ref={card} onKeyDown={keys} onClick={event => { event.stopPropagation(); onTap?.(event); }}>
      <header><h2 id={name}>{title}</h2><button type="button" className="atlas-menu" aria-label="Close" onClick={onClose}><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 5L17 17M17 5L5 17" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" /></svg></button></header>
      {head}
      <div className="atlas-window-body">{children}</div>
      <div className="atlas-window-news" role="status">{news !== '' && <p className="atlas-notice">{`${news.replace(/\.$/, '')}.`}</p>}</div>
      {foot && <footer>{foot}</footer>}
    </div>
  </div>;
}

/** A window over whatever else is on the page, at the height the game gives it. */
export function AtlasOver({ level, reader, children }: { level: number; reader: AtlasReader; children: React.ReactNode }) {
  return <div className="atlas-frame atlas-over" data-calm={reader.calm === true} style={{ ...atlasReaderStyle(reader), zIndex: level }}><AtlasStyles />{children}</div>;
}
