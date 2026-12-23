// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { V115_RULE_CHOICES } from '../data/foundations-v115';
// </imports>
// ============================================================================
// CHOICES BEFORE A MATCH STARTS (V11.5)
// ============================================================================
// A choice at the setup is a row of cards that all look alike: how much of the game a player wants to see, and by which
// rules a match against the AI is played. The switch below stands in the settings, where the same choice can be made.
// ============================================================================

/** One of several ways to play, as a card that can be chosen. `short` = a narrow card: the tick alone says that it is chosen. */
export function SetupChoice({ title, text, chosen, isDark, testId, short, onChoose }: { title: React.ReactNode; text: string; chosen: boolean; isDark: boolean; testId: string; short?: boolean; onChoose: () => void }) {
  return (
    <button type="button" onClick={onChoose} aria-pressed={chosen} data-testid={testId}
      className={`flex flex-col w-full text-left rounded-xl border px-4 py-3 transition-all ${chosen ? 'border-emerald-400 ring-2 ring-emerald-400/60 bg-emerald-500/10' : 'border-current/20 hover:border-current/50'}`}>
      <span className="flex items-start justify-between gap-2">
        <span className="font-bold">{title}</span>
        {chosen && <span className={`${isDark ? 'text-emerald-400' : 'text-emerald-700'} text-sm shrink-0`}>✓{short ? '' : ' Selected'}</span>}
      </span>
      <span className="text-xs opacity-80 mt-1">{text}</span>
    </button>
  );
}

/** The ON/OFF button of a setting that has a section to itself. The two styles come from the theme. */
export function SettingSwitch({ on, id, styles, onPress }: { on: boolean; id?: string; styles: { readonly success: string; readonly buttonSecondary: string }; onPress: () => void }) {
  return <button type="button" id={id} aria-pressed={on} onClick={onPress} className={`px-4 py-2 rounded font-semibold shrink-0 ${on ? `${styles.success} text-white` : styles.buttonSecondary}`}>{on ? 'ON' : 'OFF'}</button>;
}

/** Classic or Contested Australia, side by side. Classic is chosen until the player picks the other one. */
export function RulesChoice({ contested, isDark, labelClass, onChoose }: { contested: boolean; isDark: boolean; labelClass: string; onChoose: (contested: boolean) => void }) {
  return (
    <div className="mb-6 text-left" data-testid="rules-chooser">
      <div className={`${labelClass} text-sm mb-2 block`}>Which rules?</div>
      <div className="grid gap-2 sm:grid-cols-2">
        {V115_RULE_CHOICES.map(one => (
          <SetupChoice key={one.title} title={one.title} text={one.text} chosen={contested === one.contested} isDark={isDark} short testId={one.contested ? 'rules-contested' : 'rules-classic'} onChoose={() => onChoose(one.contested)} />
        ))}
      </div>
    </div>
  );
}
