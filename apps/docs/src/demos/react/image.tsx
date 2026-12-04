import { Image, ImageArea, ImageAreaLink, ImageCaption } from '@dads-ui/react/image';

const flowDiagram = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="240" viewBox="0 0 480 240"><rect width="480" height="240" fill="#f2f2f2"/><rect x="40" y="48" width="120" height="144" rx="8" fill="#d9e6ff"/><rect x="180" y="48" width="120" height="144" rx="8" fill="#e6e6e6"/><rect x="320" y="48" width="120" height="144" rx="8" fill="#d9e6ff"/></svg>',
)}`;

const wideMap = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240" viewBox="0 0 640 240"><rect width="640" height="240" fill="#e8f1fe"/><rect x="48" y="40" width="240" height="160" rx="8" fill="#c5d7fb"/><rect x="312" y="40" width="280" height="72" rx="8" fill="#9db7f9"/><rect x="312" y="128" width="280" height="72" rx="8" fill="#d9e6ff"/></svg>',
)}`;

export default function ImageDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          基本（枠線あり・破線キャプション）
        </h2>
        <Image>
          <ImageArea>
            <img
              src={flowDiagram}
              alt="3 段階のオンライン申請フローを示す図"
              width={480}
              height={240}
            />
          </ImageArea>
          <ImageCaption>図 1：オンライン申請の基本ステップ（申請・審査・交付）</ImageCaption>
        </Image>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">枠線なし</h2>
        <Image>
          <ImageArea bordered={false}>
            <img src={flowDiagram} alt="窓口手続きの案内イメージ" width={480} height={240} />
          </ImageArea>
          <ImageCaption>図 2：枠線なしでの画像表示例</ImageCaption>
        </Image>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">リンク付き画像</h2>
        <Image>
          <ImageAreaLink href="#diagram-detail">
            <img
              src={flowDiagram}
              alt="オンライン申請手順の拡大図を開く"
              width={480}
              height={240}
            />
          </ImageAreaLink>
          <ImageCaption>図 3：クリックで詳細図へ遷移するリンク付き画像</ImageCaption>
        </Image>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">全幅表示</h2>
        <Image fullWidth>
          <ImageArea>
            <img src={wideMap} alt="市役所本庁舎および周辺窓口の配置図" width={640} height={240} />
          </ImageArea>
          <ImageCaption>図 4：コンテナ幅に合わせて広がる全幅表示</ImageCaption>
        </Image>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">キャプションなし</h2>
        <Image>
          <ImageArea>
            <img src={flowDiagram} alt="キャプションを省略した構成図" width={480} height={240} />
          </ImageArea>
        </Image>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">
          キャプションスタイル（実線・枠線なし）
        </h2>
        <div className="space-y-6">
          <Image>
            <ImageArea>
              <img
                src={flowDiagram}
                alt="実線キャプション付きの申請フロー図"
                width={480}
                height={240}
              />
            </ImageArea>
            <ImageCaption captionStyle="solid">図 5：実線枠のキャプション</ImageCaption>
          </Image>

          <Image>
            <ImageArea>
              <img
                src={flowDiagram}
                alt="枠線なしキャプション付きの申請フロー図"
                width={480}
                height={240}
              />
            </ImageArea>
            <ImageCaption captionStyle="none">図 6：枠線なしのキャプション</ImageCaption>
          </Image>
        </div>
      </section>
    </div>
  );
}
