export const notificationSeverityLabels = {
  success: '成功',
  error: 'エラー',
  warning: '警告',
  'info-1': 'インフォメーション',
  'info-2': 'インフォメーション',
} as const;

export type NotificationType = keyof typeof notificationSeverityLabels;

export const notificationDefaults = {
  type: 'info-1',
  variant: 'standard',
  headingAs: 'h2',
  closeLabel: '閉じる',
} as const satisfies {
  type: NotificationType;
  variant: string;
  headingAs: string;
  closeLabel: string;
};
