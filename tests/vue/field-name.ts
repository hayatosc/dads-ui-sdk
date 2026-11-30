/** Matches a DADS field label followed by the status text the label renders, such as ※必須. */
export function fieldName(label: string) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escaped}(?: ※必須)?(?: (?:無効|編集不可))?$`);
}
