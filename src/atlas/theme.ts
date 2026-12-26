// <imports> written by `npm run imports`: do not edit this block
// </imports>
// Every colour, text size and radius of the Atlas, once. The rest of the interface refers to these names only.

/** Overpass under a name of its own, so that a copy installed on the computer cannot change the layout. */
export const ATLAS_FONT = "'Overpass Atlas','Overpass Fallback',system-ui,sans-serif";

export const ATLAS_COLOURS = {
  you: '#ffc21a', 'you-soft': '#ffd156', 'you-glass': '#ffd45e', 'you-ink': '#b87d00', 'you-track': '#f3ddb0',
  foe: '#c9446f', 'foe-ink': '#a81f55', 'foe-track': '#f3dbe4', 'foe-wheel': '#e7b9c9',
  ink: '#0b2327', 'ink-soft': '#3f5457', 'ink-lift': '#1c3d43', 'ink-faint': '#55696c',
  surface: '#ffffff', chip: '#e8eeee', rule: '#e3e9e9', axis: '#8a9a9c', note: '#fff6dc',
  sign: '#0a5a3c', 'on-dark': '#ffffff',
  land: '#e6b878', edge: '#fff3dc', label: '#3a2008', relief: '#9a5a26', drop: '#063a42', grid: '#2d7f88',
  'coast-1': '#17707a', 'coast-2': '#2a8b91', 'coast-3': '#5fb4b0', 'sea-1': '#0d626c', 'sea-2': '#073d47',
  'worth-0': '#f1dcb8', 'worth-1': '#eac07e', 'worth-2': '#dd9a4c', 'worth-3': '#c26f28', 'worth-4': '#8e4413',
  shade: '#04282ecc', glow: '#ffc21a', glass: '#ffffffe6', touch: '#0b232714',
  cast: '#000000', 'cast-1': '#0003', 'cast-2': '#0004', 'cast-3': '#0005', 'cast-4': '#0006',
} as const;
export type AtlasColour = keyof typeof ATLAS_COLOURS;
/** A colour by name, for SVG attributes and inline styles. */
export const atlasColour = (name: AtlasColour): string => `var(--atlas-${name})`;

/** The seven text sizes, in pixels before the reader's own text-size setting. */
export const ATLAS_TEXT = { tiny: 13, small: 14, line: 15, body: 16, title: 20, sign: 23, result: 34 } as const;

export const atlasVariables = (): string => [
  ...Object.entries(ATLAS_COLOURS).map(([name, value]) => `--atlas-${name}:${value}`),
  ...Object.entries(ATLAS_TEXT).map(([name, value]) => `--atlas-t-${name}:calc(${value}px*var(--atlas-text,1))`),
].join(';');
