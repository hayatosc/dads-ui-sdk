export type ProgressMessages = {
  start: string;
  end: string;
  ongoing: (value: number | null) => string;
};

export function normalizeProgress(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : null;
}

// The SDK defaults to whole percentages; only the visible DADS label should round.
export const formatPercent = (value: number) => `${value}%`;
export const roundVisiblePercent = (value: number) => Math.round(value);

export const progressMessages: ProgressMessages = {
  start: '読み込みを開始しました。',
  end: '読み込みが完了しました。',
  ongoing: (value) =>
    value === null ? '読み込み中です。' : `${formatPercent(value)} 読み込みました。`,
};

export const progressAnnouncementTiming = { show: 100, clear: 1000, ongoing: 5000 } as const;
