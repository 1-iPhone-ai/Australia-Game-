// <imports> written by `npm run imports`: do not edit this block
import { REGIONAL_INVESTMENTS } from '../data/regions-challenges-goods';
import { type GameSettingsState } from '../saves/save-load-replay';
import { getActorScaledInvestmentReturn, processAdvancedLoans } from '../rules/economy-and-teams';
import { fmtMoney } from '../data/foundations-v99';
import { kernelNumber, kernelRecord } from '../../kernel/tables';
import { kernelBeside, type KernelSeat, type KernelState } from '../../kernel/state';
import { type KernelExtra, type KernelExtras, type KernelNight } from '../../kernel/night';
import { type KernelNote } from '../../kernel/story';
import { type KernelMore } from './kernel-play';
// </imports>
// ============================================================================
// V11.3 WHAT OPTIONAL SYSTEMS PAY AND TAKE AT NIGHT
// ============================================================================
// The bank's loans and the regional investments are no part of the shared rulebook: a match uses them only when they are
// switched on. The rulebook's night leaves a place for them (KernelExtras); what they did to a side's cash is written
// into the journal, so the night can be played again without them.
// ============================================================================

const kernelActorOf = (raw: unknown, cash: number, loans: readonly unknown[]): Record<string, unknown> => ({ ...kernelRecord(raw), money: cash, loans });

/** The fields two versions of an actor differ in; the cash apart, as a difference. */
export function kernelChangedFields(before: unknown, after: unknown): { fields: Record<string, unknown>; cash: number } {
  const was = kernelRecord(before), now = kernelRecord(after);
  const fields = Object.fromEntries(Object.keys(now).filter(key => key !== 'money' && now[key] !== was[key]).map(key => [key, now[key]]));
  return { fields, cash: was === now ? 0 : kernelNumber(now.money) - kernelNumber(was.money) };
}

/** The night of the optional systems: hand `extras` and `more` to the rulebook's night, then tell `notes`. Null when none of them is switched on. */
export function kernelOptionalNight(settings: GameSettingsState, actors: readonly [unknown, unknown], bankOpen: readonly [boolean, boolean]): { readonly extras: KernelExtras; readonly more: () => KernelMore; readonly notes: KernelNote[] } | null {
  if (!settings.investmentsEnabled && !bankOpen[0] && !bankOpen[1]) return null;
  const notes: KernelNote[] = [], written: [Record<string, unknown>, Record<string, unknown>] = [{}, {}];
  const nightOf = (s: KernelState, night: KernelNight, seat: KernelSeat): KernelExtra => {
    const t = s.rules.tables, side = s.sides[seat], rival = seat === 1 ? `🤖 ${String(kernelRecord(actors[1]).name || 'The rival')} ` : '';
    let actor = kernelActorOf(actors[seat], side.cash, side.loans);
    if (bankOpen[seat]) {
      const bank = processAdvancedLoans(actor, settings, night.day);
      actor = kernelRecord(bank.updatedPlayer);
      const { advancedLoans, creditScore, loanHistory, daysSinceLastBankruptcy } = actor;
      written[seat] = { advancedLoans, creditScore, loanHistory, daysSinceLastBankruptcy };
      for (const said of bank.notifications) notes.push({ text: seat === 1 ? `🤖 ${said.message}` : said.message, kind: seat === 1 ? 'rival' : 'warning', ...(seat === 0 ? { loud: true } : {}) });
    }
    if (settings.investmentsEnabled) {
      const events = s.events.map(event => ({ ...event.source, remainingDays: event.left })), owned = Array.isArray(actor.investments) ? actor.investments.map(String) : [];
      const income = owned.reduce((sum, code) => sum + (REGIONAL_INVESTMENTS[code] ? getActorScaledInvestmentReturn(REGIONAL_INVESTMENTS[code].dailyIncome, actor, night.day, t.weathers[s.weather], t.seasons[s.season], events) : 0), 0);
      if (income > 0) {
        actor = { ...actor, money: kernelNumber(actor.money) + income };
        notes.push(seat === 1 ? { text: `${rival}earned ${fmtMoney(income)} from investments`, kind: 'rival' } : { text: `Investment income: +${fmtMoney(income)}`, kind: 'money', loud: true });
      }
    }
    return { cash: kernelNumber(actor.money) - side.cash, ...kernelBeside(actor) };
  };
  return { extras: (s, night) => [nightOf(s, night, 0), nightOf(s, night, 1)], more: () => ({ player: written[0], ai: written[1] }), notes };
}
