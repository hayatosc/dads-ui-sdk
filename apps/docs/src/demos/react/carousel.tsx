'use client';

import { Carousel } from '@dads-ui/react/carousel';
import type { CarouselSlide } from '@dads-ui/react/carousel';

function buildSlideSvg(
  width: number,
  height: number,
  background: string,
  accent: string,
  title: string,
  subtitle: string,
) {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<rect width="${width}" height="${height}" fill="${background}"/>` +
      `<rect x="40" y="36" width="120" height="12" rx="6" fill="${accent}"/>` +
      `<circle cx="${width - 110}" cy="${Math.round(height / 2)}" r="64" fill="${accent}" opacity="0.18"/>` +
      `<circle cx="${width - 70}" cy="${Math.round(height / 2) + 28}" r="36" fill="${accent}" opacity="0.28"/>` +
      `<text x="40" y="${Math.round(height / 2) - 4}" fill="#1a1a1c" font-family="sans-serif" font-size="26" font-weight="700">${title}</text>` +
      `<text x="40" y="${Math.round(height / 2) + 32}" fill="#4d4d4d" font-family="sans-serif" font-size="16">${subtitle}</text>` +
      `</svg>`,
  )}`;
}

const linkedSlides: readonly CarouselSlide[] = [
  {
    id: 'linked-digital',
    alt: 'オンライン申請ポータルのご案内',
    width: 696,
    height: 232,
    href: '#portal-digital',
    src: buildSlideSvg(
      696,
      232,
      '#e8f1fe',
      '#0017c1',
      'オンライン申請ポータル',
      '24時間いつでも手続きと進捗確認が可能です',
    ),
  },
  {
    id: 'linked-childcare',
    alt: '子育て支援制度まとめページ',
    width: 696,
    height: 232,
    href: '#portal-childcare',
    src: buildSlideSvg(
      696,
      232,
      '#e6f5ec',
      '#197a4b',
      '子育て支援制度ガイド',
      '給付金・保育施設・健診スケジュールを一覧で確認',
    ),
  },
  {
    id: 'linked-disaster',
    alt: '防災マップと避難所検索',
    width: 696,
    height: 232,
    href: '#portal-disaster',
    src: buildSlideSvg(
      696,
      232,
      '#fff4e5',
      '#c74700',
      '防災マップ・避難所情報',
      'お住まいの地域の避難場所とハザード情報を確認',
    ),
  },
];

const containerUnlinkedSlides: readonly CarouselSlide[] = [
  {
    id: 'facility-lobby',
    alt: '本庁舎1階 総合案内ロビー',
    width: 696,
    height: 232,
    src: buildSlideSvg(
      696,
      232,
      '#f2f2f2',
      '#0017c1',
      '本庁舎1階 総合案内ロビー',
      '手続きの案内と受付番号の発券を行っています',
    ),
  },
  {
    id: 'facility-counter',
    alt: '市民課・戸籍住民窓口エリア',
    width: 696,
    height: 232,
    src: buildSlideSvg(
      696,
      232,
      '#e8f1fe',
      '#00118f',
      '市民課・戸籍住民窓口',
      '住民票・印鑑登録・転出入届の窓口です',
    ),
  },
  {
    id: 'facility-consultation',
    alt: '多目的相談室と授乳室',
    width: 696,
    height: 232,
    src: buildSlideSvg(
      696,
      232,
      '#e6f5ec',
      '#197a4b',
      '相談室・キッズスペース',
      'プライバシーに配慮した個室相談スペースを備えています',
    ),
  },
];

const keyVisualSlides: readonly CarouselSlide[] = [
  {
    id: 'kv-mynumber',
    alt: 'マイナンバーカードによる各種証明書交付サービス',
    width: 696,
    height: 232,
    src: buildSlideSvg(
      696,
      232,
      '#e8f1fe',
      '#0017c1',
      'マイナンバーカードで手続きを簡単に',
      '証明書交付や引っ越し手続きがオンラインで完結',
    ),
  },
  {
    id: 'kv-opendata',
    alt: '自治体オープンデータカタログ公開のお知らせ',
    width: 696,
    height: 232,
    src: buildSlideSvg(
      696,
      232,
      '#f2f2f2',
      '#4d4d4d',
      'オープンデータカタログ',
      '統計・防災・施設データを機械判読形式で公開中',
    ),
  },
  {
    id: 'kv-accessibility',
    alt: 'ウェブアクセシビリティへの取り組み',
    width: 696,
    height: 232,
    src: buildSlideSvg(
      696,
      232,
      '#e6f5ec',
      '#197a4b',
      'すべての人に使いやすい行政サイトへ',
      'JIS X 8341-3:2016 適合レベルAAに準拠',
    ),
  },
];

const singleKeyVisualSlide: readonly CarouselSlide[] = [
  {
    id: 'kv-single',
    alt: '令和8年度 市民サービス総合ポータルリニューアルのご案内',
    width: 696,
    height: 200,
    src: buildSlideSvg(
      696,
      200,
      '#e8f1fe',
      '#0017c1',
      '市民サービス総合ポータル',
      '暮らしの手続きと行政情報をひとつの窓口で案内します',
    ),
  },
];

export default function CarouselDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          コンテナ型・複数スライド（リンクあり）
        </h2>
        <Carousel heading="お知らせ特集" headingAs="h3" slides={linkedSlides} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          コンテナ型・複数スライド（リンクなし）
        </h2>
        <Carousel heading="庁舎の施設案内" headingAs="h3" slides={containerUnlinkedSlides} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          キービジュアル型・複数スライド（リンクなし）
        </h2>
        <Carousel label="主要な行政施策の案内" slides={keyVisualSlides} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          キービジュアル型・単一スライド（リンクなし）
        </h2>
        <Carousel label="市民サービス総合ポータルのご案内" slides={singleKeyVisualSlide} />
      </section>
    </div>
  );
}
