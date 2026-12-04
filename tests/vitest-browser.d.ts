declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateMedia: (options: {
      reducedMotion?: 'reduce' | 'no-preference' | null;
      forcedColors?: 'active' | 'none' | null;
      colorScheme?: 'light' | 'dark' | 'no-preference' | null;
    }) => Promise<void>;
    renderSearchBox: (
      modelValue: string | null,
      defaultValue: string | null,
      scope?: unknown,
    ) => Promise<string>;
  }
}

export {};
