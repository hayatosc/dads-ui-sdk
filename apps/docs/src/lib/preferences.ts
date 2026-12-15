import { useCallback, useSyncExternalStore } from 'react';

export type Framework = 'react' | 'vue';
export type PackageManager = 'pnpm' | 'npm' | 'bun' | 'yarn';

const CHANGE_EVENT = 'dads-docs-preference';
// Holds the choice when storage is unavailable (private mode, blocked cookies).
const memory = new Map<string, string>();
const unsaved = new Set<string>();

interface Preference<T extends string> {
  key: string;
  values: readonly T[];
  fallback: T;
}

export const frameworkPreference: Preference<Framework> = {
  key: 'dads-docs-framework',
  values: ['react', 'vue'],
  fallback: 'react',
};

export const packageManagerPreference: Preference<PackageManager> = {
  key: 'dads-docs-package-manager',
  values: ['pnpm', 'npm', 'bun', 'yarn'],
  fallback: 'pnpm',
};

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function read<T extends string>(preference: Preference<T>): T {
  let stored: string | null | undefined;
  try {
    stored = unsaved.has(preference.key)
      ? memory.get(preference.key)
      : window.localStorage.getItem(preference.key);
  } catch {
    stored = memory.get(preference.key);
  }
  return preference.values.find((value) => value === stored) ?? preference.fallback;
}

/**
 * A choice remembered across pages and shared by every block on the page that shows it.
 * The server renders the fallback; a stored choice applies after hydration.
 */
export function usePreference<T extends string>(
  preference: Preference<T>,
): [T, (value: T) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => read(preference),
    () => preference.fallback,
  );
  const setValue = useCallback(
    (next: T) => {
      memory.set(preference.key, next);
      try {
        window.localStorage.setItem(preference.key, next);
        unsaved.delete(preference.key);
      } catch {
        // A full store can still return the previous choice.
        unsaved.add(preference.key);
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [preference],
  );
  return [value, setValue];
}
