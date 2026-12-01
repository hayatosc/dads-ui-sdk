export const notificationSeverityLabels = {
  success: '成功',
  error: 'エラー',
  warning: '警告',
  'info-1': 'インフォメーション',
  'info-2': 'インフォメーション',
} as const;

export type NotificationType = keyof typeof notificationSeverityLabels;
