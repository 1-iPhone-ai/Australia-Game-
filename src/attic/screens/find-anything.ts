// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
const v110WordStarts = (text: string, token: string): boolean => text.startsWith(token) || text.includes(` ${token}`);

interface V110EntryText { title: string; key: string; keyWords: string; where: string; hay: string }

const V110_ENTRY_TEXT = new WeakMap<V110FindEntry, V110EntryText>();

function v110EntryText(entry: V110FindEntry): V110EntryText {
  const cached = V110_ENTRY_TEXT.get(entry);
  if (cached) return cached;
  const title = v110Normalize(entry.title);
  const key = entry.settingKey ? entry.settingKey.toLowerCase() : '';
  const keyWords = entry.settingKey ? v110KeyWords(entry.settingKey) : '';
  const where = v110Normalize(entry.where);
  const text: V110EntryText = { title, key, keyWords, where, hay: `${title} ${key} ${keyWords} ${where} ${entry.keywords}` };
  V110_ENTRY_TEXT.set(entry, text);
  return text;
}

