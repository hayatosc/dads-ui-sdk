const icons = {
  open: { viewBox: '0 0 24 24', path: 'M3 18V16H21V18H3ZM3 13V11H21V13H3ZM3 8V6H21V8H3Z' },
  close: {
    viewBox: '0 0 120 120',
    path: 'M32 95L25 88L53 60L25 32L32 25L60 53L88 25L95 32L67 60L95 88L88 95L60 67L32 95Z',
  },
  compactOpen: { viewBox: '0 0 44 28', path: 'M39 23v2H5v-2h34Zm0-6H5v-2h34v2Zm0-8H5V7h34v2Z' },
  compactClose: {
    viewBox: '0 0 44 28',
    path: 'm13 26-2-2 9-9-9-9 2-2 9 9 9-9 2 2-9 9 9 9-2 2-9-9-9 9Z',
  },
} as const;

export function hamburgerMenuButtonView(
  expanded: boolean,
  compact = false,
  label = 'メニュー',
  closeLabel = '閉じる',
) {
  const variant = compact
    ? expanded
      ? 'compactClose'
      : 'compactOpen'
    : expanded
      ? 'close'
      : 'open';
  return { text: expanded ? closeLabel : label, icon: icons[variant] };
}
