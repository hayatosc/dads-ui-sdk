import { DescriptionList, DescriptionListItem } from '../registry/react/description-list';

export default function DescriptionListExample() {
  return (
    <DescriptionList marker="bullet">
      <DescriptionListItem term="受付時間">平日の午前9時から午後5時まで</DescriptionListItem>
      <DescriptionListItem term="受付場所">市民センターの総合窓口</DescriptionListItem>
    </DescriptionList>
  );
}
