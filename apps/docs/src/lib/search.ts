// Kept here, not in docs-data, so this module type-checks without the docs build's modules.
export interface SearchIndexEntry {
  /** Page URL, with `#id` for a section. */
  url: string;
  /** Page title, or the heading for a section. */
  title: string;
  /** The page a section belongs to; absent for a page entry. */
  page?: string;
  category: string;
  /** The text searched: a page's description and body, or a section's body. */
  text: string;
  /** A page's description, shown instead of an excerpt. */
  description?: string;
  keywords: string[];
}

export interface SearchResult {
  entry: SearchIndexEntry;
  score: number;
}

const KATAKANA = /[ァ-ヶ]/g;

/** Folds width, case and kana so that ボタン, ぼたん and ﾎﾞﾀﾝ, or ｂｕｔｔｏｎ and Button, match. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(KATAKANA, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

function terms(query: string): string[] {
  return normalizeSearchText(query).split(/\s+/u).filter(Boolean);
}

/** Whether the fields together contain every word of the query; an empty query matches all. */
export function matchesQuery(fields: readonly string[], query: string): boolean {
  const haystack = normalizeSearchText(fields.join(' '));
  return terms(query).every((word) => haystack.includes(word));
}

/** Entries containing every term of the query, best first: title hits before body hits, pages before sections. */
export function searchEntries(
  entries: readonly SearchIndexEntry[],
  query: string,
  limit = 30,
): SearchResult[] {
  const words = terms(query);
  if (words.length === 0) return [];
  const results: SearchResult[] = [];
  for (const entry of entries) {
    const title = normalizeSearchText(entry.title);
    const keywords = normalizeSearchText(entry.keywords.join(' '));
    const context = normalizeSearchText(`${entry.page ?? ''} ${entry.category}`);
    const text = normalizeSearchText(entry.text);
    let score = entry.page ? 0 : 1;
    let matched = true;
    for (const word of words) {
      if (title === word || keywords.split(' ').includes(word)) score += 8;
      else if (title.includes(word)) score += 6;
      else if (keywords.includes(word)) score += 4;
      else if (context.includes(word)) score += 2;
      else if (text.includes(word)) score += 1;
      else {
        matched = false;
        break;
      }
    }
    if (matched) results.push({ entry, score });
  }
  return results
    .sort((a, b) => b.score - a.score || a.entry.url.localeCompare(b.entry.url))
    .slice(0, limit);
}

/** A short excerpt of `text` around the first query term, for the result list. */
export function searchExcerpt(text: string, query: string, length = 80): string {
  const normalized = normalizeSearchText(text);
  const index = terms(query).reduce((found, word) => {
    if (found >= 0) return found;
    return normalized.indexOf(word);
  }, -1);
  // NFKC can change the length of some characters, but the offset is only a starting hint.
  const start = Math.max(0, index - Math.floor(length / 4));
  const excerpt = text.slice(start, start + length);
  return `${start > 0 ? '…' : ''}${excerpt}${start + length < text.length ? '…' : ''}`;
}

/** Loads once and keeps the result, but forgets a failure so the next call tries again. */
export function createRetryingLoader<T>(load: () => Promise<T>) {
  let pending: Promise<T> | undefined;
  return () =>
    (pending ??= load().catch((error: unknown) => {
      pending = undefined;
      throw error;
    }));
}
