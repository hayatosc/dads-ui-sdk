export function tablePaginationStatus(page: number, pageCount: number): string {
  return `${pageCount === 0 ? 0 : page} / ${pageCount}`;
}
