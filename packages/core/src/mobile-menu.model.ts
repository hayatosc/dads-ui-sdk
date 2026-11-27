export type MobileMenuLink = { id: string; label: string; href: string; current?: boolean };
export type MobileMenuSection = { id: string; label: string; links: readonly MobileMenuLink[] };
export type MobileMenuItem = MobileMenuLink | MobileMenuSection;
export type MobileMenuMode = 'drill-down' | 'inline';

export function findMobileMenuSection(
  items: readonly MobileMenuItem[],
  sectionId: string | null,
): MobileMenuSection | undefined {
  return items.find((item): item is MobileMenuSection => 'links' in item && item.id === sectionId);
}
