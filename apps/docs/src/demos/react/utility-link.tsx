import { UtilityLink } from '@dads-ui/react/utility-link';

function HelpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm-1-5h2v2h-2v-2zm1-9a3.5 3.5 0 0 0-3.5 3.5h2A1.5 1.5 0 1 1 12 11c-.83 0-1.5.67-1.5 1.5V14h2v-1.2A3.5 3.5 0 0 0 12 6z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 5h18v14H3V5zm2 2v.5l7 4.7 7-4.7V7H5zm14 10V9.9l-7 4.7-7-4.7V17h14z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm7.9 9h-3a15.3 15.3 0 0 0-1.4-5 8 8 0 0 1 4.4 5zM12 4.1A13.3 13.3 0 0 1 14.9 11H9.1A13.3 13.3 0 0 1 12 4.1zM4.1 13h3a15.3 15.3 0 0 0 1.4 5 8 8 0 0 1-4.4-5zm3-2h-3a8 8 0 0 1 4.4-5 15.3 15.3 0 0 0-1.4 5zm4.9 8.9A13.3 13.3 0 0 1 9.1 13h5.8A13.3 13.3 0 0 1 12 19.9zm3.5-1.9a15.3 15.3 0 0 0 1.4-5h3a8 8 0 0 1-4.4 5z" />
    </svg>
  );
}

export default function UtilityLinkDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">基本</h2>
        <div className="flex flex-wrap items-center gap-4">
          <UtilityLink href="#contact">お問い合わせ</UtilityLink>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">先頭アイコン付き</h2>
        <div className="flex flex-wrap items-center gap-4">
          <UtilityLink href="#faq" leadIcon={<HelpIcon />}>
            よくある質問
          </UtilityLink>
          <UtilityLink href="#inquiry" leadIcon={<MailIcon />}>
            ご意見・ご要望
          </UtilityLink>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">外部リンク（新規タブで開く）</h2>
        <div className="flex flex-wrap items-center gap-4">
          <UtilityLink href="https://design.digital.go.jp/dads/" target="_blank" rel="noreferrer">
            デジタル庁デザインシステム
          </UtilityLink>
          <UtilityLink
            href="https://www.digital.go.jp/"
            target="_blank"
            rel="noreferrer"
            leadIcon={<GlobeIcon />}
          >
            デジタル庁ウェブサイト
          </UtilityLink>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">複数リンクの配置</h2>
        <div className="flex flex-wrap items-center gap-4">
          <UtilityLink href="#sitemap">サイトマップ</UtilityLink>
          <UtilityLink href="#accessibility">アクセシビリティ方針</UtilityLink>
          <UtilityLink href="#faq-list" leadIcon={<HelpIcon />}>
            よくある質問
          </UtilityLink>
          <UtilityLink href="#contact-desk" leadIcon={<MailIcon />}>
            お問い合わせ
          </UtilityLink>
          <UtilityLink href="https://design.digital.go.jp/dads/" target="_blank" rel="noreferrer">
            外部ポータル
          </UtilityLink>
        </div>
      </section>
    </div>
  );
}
