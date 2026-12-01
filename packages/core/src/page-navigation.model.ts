export const pageNavigationLabels = { previous: '前のページ', next: '次のページ' } as const;

export function formatPageNumber(page: number) {
  return page.toLocaleString('ja-JP');
}
