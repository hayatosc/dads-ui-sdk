export function alternateTabStep(key: string, vertical: boolean, rtl: boolean): -1 | 1 | undefined {
  if (vertical && (key === 'ArrowLeft' || key === 'ArrowRight')) {
    return (key === 'ArrowLeft') === rtl ? 1 : -1;
  }
  if (!vertical) {
    if (key === 'ArrowUp') return -1;
    if (key === 'ArrowDown') return 1;
  }
}

export function alternateTabIndex(index: number, step: -1 | 1, count: number, loop: boolean) {
  return loop ? (index + step + count) % count : index + step;
}
