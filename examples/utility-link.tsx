import { UtilityLink } from '@dads-ui/react/utility-link';

export default function UtilityLinkExample() {
  return (
    <>
      <UtilityLink href="#contact">問い合わせ窓口</UtilityLink>
      <UtilityLink href="https://www.digital.go.jp/" target="_blank" rel="noopener">
        デジタル庁のウェブサイト
      </UtilityLink>
      <h2 tabIndex={-1} id="contact">
        問い合わせ窓口
      </h2>
      <p>手続きのご相談は市役所の総合窓口で受け付けています。</p>
    </>
  );
}
