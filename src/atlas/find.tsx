// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef } from 'react';
import { AtlasWindow } from './window';
// </imports>
// The search window: one field, and under it what was found. The field keeps the keyboard: arrows choose, Enter opens.

export interface AtlasFindView {
  readonly query: string;
  readonly hint: string;
  readonly rows: readonly { readonly key: string; readonly title: string; readonly where: string; readonly blocked?: string }[];
  /** The marked row. */
  readonly active: number;
  /** Read out whenever the list changes. */
  readonly status: string;
}
export interface AtlasFindCommands { readonly ask: (query: string) => void; readonly mark: (row: number) => void; readonly open: (row: number) => void; readonly keys: (event: React.KeyboardEvent<HTMLElement>) => void; readonly close: () => void }

export function AtlasFind({ view, on }: { view: AtlasFindView; on: AtlasFindCommands }) {
  const base = React.useId(), list = useRef<HTMLUListElement>(null), { active, rows } = view;
  useEffect(() => { list.current?.children[active]?.scrollIntoView?.({ block: 'nearest' }); }, [active, rows]);
  return <AtlasWindow title="Find anything" onClose={on.close} testId="atlas-find" head={<div className="atlas-window-head">
    <input type="search" className="atlas-seek" role="combobox" data-first aria-expanded={rows.length > 0} aria-controls={`${base}-list`} aria-autocomplete="list" aria-activedescendant={rows.length > 0 ? `${base}-${active}` : undefined}
      value={view.query} placeholder={view.hint} aria-label={view.hint} autoComplete="off" spellCheck={false} onChange={event => on.ask(event.target.value)} onKeyDown={on.keys} />
  </div>}>
    <p className="atlas-hidden" role="status">{view.status}</p>
    <ul className="atlas-found" role="listbox" id={`${base}-list`} aria-label="Results" ref={list}>{rows.map((row, i) => <li key={`${row.key} ${row.title}`} id={`${base}-${i}`} role="option" aria-selected={i === active} aria-disabled={row.blocked ? true : undefined} data-spot={row.key}
      onMouseDown={event => event.preventDefault()} onMouseMove={() => { if (i !== active) on.mark(i); }} onClick={() => on.open(i)}><b>{row.title}</b><small>{row.blocked ?? row.where}</small></li>)}</ul>
    {rows.length === 0 && <p className="atlas-soft">{view.status}</p>}
  </AtlasWindow>;
}
