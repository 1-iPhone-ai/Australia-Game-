// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type AtlasField, type AtlasFieldValue } from './types';
import { AtlasBadgeIcon } from './map';
// </imports>
// The fields of the setup and of the settings, drawn from data. Every field says what it does; one that cannot be used now says why.

export interface AtlasFormCommands { readonly set: (key: string, value: AtlasFieldValue) => void; readonly press: (key: string) => void }

export function AtlasFields({ fields, on }: { fields: readonly AtlasField[]; on: AtlasFormCommands }) {
  return <>{fields.map(field => <AtlasFieldView key={field.key} field={field} on={on} />)}</>;
}

function AtlasFieldView({ field, on }: { field: AtlasField; on: AtlasFormCommands }) {
  const id = React.useId(), off = field.blocked !== undefined, says = <>{field.text && <small id={`${id}-text`}>{field.text}</small>}{off && field.blocked !== '' && <small className="atlas-why">{field.blocked}</small>}</>;
  switch (field.kind) {
    case 'picks': return <fieldset className="atlas-picks" data-pair={field.pair === true} data-setting={field.key} disabled={off}>
      <legend className={field.label === '' ? 'atlas-hidden' : undefined}>{field.label || field.spoken}</legend>
      {field.options.map(one => <label key={one.value}><input type="radio" name={id} value={one.value} checked={one.value === field.value} disabled={one.blocked !== undefined} onChange={() => on.set(field.key, one.value)} />
        <span className="atlas-pick"><b>{one.badge && <AtlasBadgeIcon kind={one.badge} />}{one.title}{one.tag && <i>{one.tag}</i>}</b>{one.text && <small>{one.text}</small>}{one.blocked && <small className="atlas-why">{one.blocked}</small>}</span></label>)}
      {says}
    </fieldset>;
    case 'segments': return <div className="atlas-field" data-setting={field.key} data-off={off}><span><b id={id}>{field.label}</b>{says}</span>
      <div className="atlas-segments" role="group" aria-labelledby={id}>{field.options.map(one => <button type="button" key={one.value} aria-pressed={one.value === field.value} disabled={off} onClick={() => on.set(field.key, one.value)}>{one.label}</button>)}</div></div>;
    case 'list': return <label className="atlas-field" data-setting={field.key} data-off={off}><span><b>{field.label}</b>{says}</span>
      <select value={field.value} disabled={off} onChange={event => on.set(field.key, event.target.value)}>{field.options.map(one => <option key={one.value} value={one.value}>{one.label}</option>)}</select></label>;
    case 'switch': return <label className="atlas-field atlas-switch" data-setting={field.key} data-off={off}><span><b>{field.label}</b>{says}</span>
      <input type="checkbox" role="switch" checked={field.on} disabled={off} onChange={event => on.set(field.key, event.target.checked)} /><i aria-hidden="true" /></label>;
    case 'range': return <label className="atlas-field atlas-slide" data-setting={field.key} data-off={off}><span><b>{field.label}</b>{says}</span><strong>{field.shown}</strong>
      <input type="range" aria-label={field.label} aria-describedby={field.text ? `${id}-text` : undefined} min={field.min} max={field.max} step={field.step} value={field.value} disabled={off} aria-valuetext={field.shown} onChange={event => on.set(field.key, Number(event.target.value))} /></label>;
    case 'words': return <label className="atlas-field atlas-words" data-setting={field.key} data-off={off}><span><b>{field.label}</b>{says}</span>
      <input type="text" value={field.value} placeholder={field.hint} maxLength={field.most} disabled={off} autoComplete="off" spellCheck={false} onChange={event => on.set(field.key, event.target.value)} /></label>;
    case 'press': return <div className="atlas-field" data-setting={field.key} data-off={off}><span><b>{field.label}</b>{says}</span><button type="button" disabled={off} onClick={() => on.press(field.key)}>{field.title}</button></div>;
    case 'note': return <p className="atlas-note">{field.text}</p>;
  }
}
