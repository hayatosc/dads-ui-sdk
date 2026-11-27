export const stepStateLabels = {
  reached: '到達済み',
  completed: '完了',
  editing: '編集中',
  error: 'エラー',
  skipped: 'スキップされました',
};

export function stepProgressSummary(count: number, currentIndex: number) {
  return currentIndex >= 0
    ? `全${count}ステップ中、現在は${currentIndex + 1}ステップ目`
    : `全${count}ステップ`;
}
