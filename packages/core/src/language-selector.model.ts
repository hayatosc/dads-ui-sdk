type LanguageNavigationKey = {
  key: string;
  defaultPrevented: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
};

// A null current index is the opener of the already-open list.
export function languageLinkFocusIndex(
  event: LanguageNavigationKey,
  currentIndex: number | null,
  count: number,
): number | null {
  if (
    count === 0 ||
    currentIndex === -1 ||
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return null;

  switch (event.key) {
    case 'ArrowDown':
      return currentIndex === null ? 0 : (currentIndex + 1) % count;
    case 'ArrowUp':
      return currentIndex === null ? count - 1 : (currentIndex + count - 1) % count;
    case 'Home':
      return currentIndex === null ? null : 0;
    case 'End':
      return currentIndex === null ? null : count - 1;
    default:
      return null;
  }
}
