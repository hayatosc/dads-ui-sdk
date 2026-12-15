// Kept here, not in docs-data, so this module type-checks without the docs build's modules.
export interface SearchIndexEntry {
  title: string;
  url: string;
  category: string;
  description: string;
  keywords: string[];
}

// NFKC folds full-width letters, digits and spaces into the forms people also type.
const fold = (text: string) => text.normalize('NFKC').toLowerCase();

/** Entries that contain every word of the query; an empty query lists the first twelve. */
export function filterSearchEntries(entries: readonly SearchIndexEntry[], query: string) {
  const words = fold(query).split(/\s+/u).filter(Boolean);
  if (!words.length) return entries.slice(0, 12);
  return entries
    .filter((entry) => {
      const haystack = fold(
        [entry.title, entry.category, entry.description, ...entry.keywords].join(' '),
      );
      return words.every((word) => haystack.includes(word));
    })
    .slice(0, 20);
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
