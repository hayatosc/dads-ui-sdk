'use client';

import { HeaderContainer } from '@dads-ui/react/header-container';
import { HorizontalMenu } from '@dads-ui/react/horizontal-menu';
import { LanguageSelector } from '@dads-ui/react/language-selector';
import { MobileMenu } from '@dads-ui/react/mobile-menu';
import { UtilityLink } from '@dads-ui/react/utility-link';

const languages = [
  { locale: 'ja', name: '日本語', href: '#lang-ja' },
  { locale: 'en', name: 'English', href: '#lang-en' },
  { locale: 'zh-Hans', name: '中文（简体）', href: '#lang-zh' },
  { locale: 'ko', name: '한국어', href: '#lang-ko' },
];

const horizontalItems = [
  { href: '#home', label: 'ホーム' },
  {
    id: 'procedures',
    label: 'くらし・手続き',
    links: [
      { href: '#residence', label: '住民票・戸籍' },
      { href: '#moving', label: '引っ越し・転入届' },
      { href: '#mynumber', label: 'マイナンバーカード' },
    ],
  },
  { href: '#childcare', label: '子育て・教育' },
  { href: '#disaster', label: '防災・安全' },
];

const mobileItems = [
  { id: 'home', href: '#home', label: 'ホーム' },
  {
    id: 'procedures',
    label: 'くらし・手続き',
    links: [
      { id: 'residence', href: '#residence', label: '住民票・戸籍', current: true },
      { id: 'moving', href: '#moving', label: '引っ越し・転入届' },
      { id: 'mynumber', href: '#mynumber', label: 'マイナンバーカード' },
    ],
  },
  { id: 'childcare', href: '#childcare', label: '子育て・教育' },
  { id: 'disaster', href: '#disaster', label: '防災・安全' },
];

export default function HeaderContainerDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">フルレイアウト</h2>
        <HeaderContainer
          layout="full"
          brand={<a href="#home">デジタル行政ポータル</a>}
          persistentItems={<UtilityLink href="#hours">受付時間</UtilityLink>}
          utilities={<LanguageSelector currentLocale="ja" languages={languages} />}
          mobileNavigation={<MobileMenu label="主要メニュー" items={mobileItems} />}
        >
          <HorizontalMenu label="主要メニュー" items={horizontalItems} currentHref="#residence" />
        </HeaderContainer>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">スリムレイアウト</h2>
        <HeaderContainer
          layout="slim"
          brand={<a href="#home">オンライン申請システム</a>}
          persistentItems={<UtilityLink href="#faq">よくある質問</UtilityLink>}
          utilities={<LanguageSelector currentLocale="ja" languages={languages} />}
          mobileNavigation={<MobileMenu label="申請メニュー" items={mobileItems} mode="inline" />}
        >
          <HorizontalMenu
            label="申請メニュー"
            items={[
              { href: '#apply', label: '申請一覧' },
              { href: '#status', label: '審査状況' },
              { href: '#guide', label: 'ご利用案内' },
            ]}
            currentHref="#apply"
          />
        </HeaderContainer>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          シンプル構成（ブランド・ユーティリティ）
        </h2>
        <HeaderContainer
          layout="slim"
          brand={<a href="#home">市民窓口ガイド</a>}
          utilities={<UtilityLink href="#contact">お問い合わせ</UtilityLink>}
        />
      </section>
    </div>
  );
}
