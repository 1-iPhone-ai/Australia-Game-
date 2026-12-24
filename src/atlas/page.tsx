// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type AtlasPage } from './types';
import { atlasWhyOff } from './frame';
import { AtlasWindow } from './window';
import { AtlasFields, type AtlasFormCommands } from './form';
import { AtlasBlocks, AtlasButton, AtlasTabs } from './panels';
// </imports>
// A window from plain data: a question with its answers, the saves, the help, the days played. The game says what stands in it,
// and hears the key of the button that was pressed.

export interface AtlasPageCommands extends AtlasFormCommands { readonly close: () => void; readonly open?: (tab: string) => void }

export function AtlasPageWindow({ page, on }: { page: AtlasPage; on: AtlasPageCommands }) {
  const [why, say] = React.useState(''), base = React.useId(), { tabs } = page, play = React.useMemo(() => ({ play: on.press, choose: on.set }), [on]);
  return <AtlasWindow title={page.title} onTap={event => { say(atlasWhyOff(event)); }} news={why} onClose={on.close} asks={page.asks} wide={page.wide} testId={`atlas-${page.name}`}
    head={tabs && <div className="atlas-window-head"><AtlasTabs tabs={tabs.all} open={tabs.open} base={base} label={tabs.label} onOpen={tab => on.open?.(tab)} /></div>}
    foot={page.actions.length > 0 && page.actions.map(move => <AtlasButton key={move.key} move={move} style={move.style ?? 'plain'} first={move.first} onPlay={on.press}>{move.detail ? <>{move.title}<small>{move.detail}</small></> : undefined}</AtlasButton>)}>
    <div className="atlas-page" {...(tabs ? { role: 'tabpanel', id: `${base}-body`, 'aria-labelledby': `${base}-${tabs.open}` } : {})}>
      {page.parts.map(part => {
        const body = <>{part.blocks && <AtlasBlocks blocks={part.blocks} on={play} />}{part.fields && <AtlasFields fields={part.fields} on={on} />}</>;
        if (part.fold) return <details className="atlas-more" key={part.key}><summary>{part.title}</summary>{body}</details>;
        return <section key={part.key} role={part.alert ? 'alert' : undefined} data-alert={part.alert}>{part.title && <h3>{part.title}</h3>}{body}</section>;
      })}
    </div>
  </AtlasWindow>;
}
