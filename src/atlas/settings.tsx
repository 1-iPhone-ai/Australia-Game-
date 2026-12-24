// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type AtlasSettingsView } from './types';
import { AtlasWindow } from './window';
import { AtlasFields, type AtlasFormCommands } from './form';
import { AtlasButton, AtlasTabs } from './panels';
// </imports>
// The settings window: a search field, six groups, and one line for each setting on what it changes.

export interface AtlasSettingsCommands extends AtlasFormCommands { readonly open: (group: string) => void; readonly ask: (query: string) => void; readonly close: () => void }

export function AtlasSettings({ view, on }: { view: AtlasSettingsView; on: AtlasSettingsCommands }) {
  const base = React.useId(), asking = view.query.trim() !== '', open = view.groups.find(one => one.key === view.open) ?? view.groups[0]!;
  return <AtlasWindow title={view.title} onClose={on.close} testId="atlas-settings" head={<div className="atlas-window-head">
    <input type="search" className="atlas-seek" value={view.query} placeholder={view.hint} aria-label={view.hint} autoComplete="off" spellCheck={false} onChange={event => on.ask(event.target.value)} />
    {!asking && <AtlasTabs tabs={view.groups.map(one => ({ key: one.key, title: one.title, ...(one.spoken === one.title ? {} : { spoken: one.spoken }) }))} open={open.key} base={base} label="Groups of settings" onOpen={on.open} />}
  </div>} foot={view.actions.map(move => <AtlasButton key={move.key} move={move} style="plain" onPlay={on.press} />)}>
    <div className="atlas-list" {...(asking ? {} : { role: 'tabpanel', id: `${base}-body`, 'aria-labelledby': `${base}-${open.key}` })}>
      <p className="atlas-note" role="status">{view.note}</p>
      {view.sections.map(section => <section key={section.key} aria-label={section.title || undefined}>{section.title !== '' && <h3>{section.title}</h3>}<AtlasFields fields={section.fields} on={on} /></section>)}
    </div>
  </AtlasWindow>;
}
