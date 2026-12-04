import { Button, ButtonLink } from '@dads-ui/react/button';
import { Card, CardContent, CardFooter, CardImage, CardLink, CardTitle } from '@dads-ui/react/card';
import { ChipLabel } from '@dads-ui/react/chip-label';
import { List } from '@dads-ui/react/list';

const coverImage = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="398" height="160" viewBox="0 0 398 160"><rect width="398" height="160" fill="#f2f2f2"/><rect x="32" y="36" width="120" height="16" rx="4" fill="#cccccc"/><rect x="32" y="64" width="240" height="12" rx="4" fill="#d9e6ff"/><rect x="32" y="88" width="180" height="12" rx="4" fill="#e6e6e6"/></svg>',
)}`;

const bannerImage = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="398" height="160" viewBox="0 0 398 160"><rect width="398" height="160" fill="#e8f1fe"/><circle cx="72" cy="80" r="32" fill="#9db7f9"/><rect x="128" y="54" width="196" height="16" rx="4" fill="#4979f5"/><rect x="128" y="84" width="144" height="12" rx="4" fill="#7096f8"/></svg>',
)}`;

export default function CardDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">画像とタイトルリンク付きカード</h2>
        <Card>
          <CardLink href="#move-in">
            <CardImage src={coverImage} alt="" width={398} height={160} />
            <CardTitle level="h3">転入届の手続き案内</CardTitle>
          </CardLink>
          <CardContent>
            <p>引っ越し後 14 日以内に必要な書類とオンライン申請の手順を確認できます。</p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">テキストのみのカード</h2>
        <Card>
          <CardLink href="#certificate">
            <CardTitle level="h3">住民票の写しのコンビニ交付</CardTitle>
          </CardLink>
          <CardContent>
            <p>
              マイナンバーカードを利用して、全国のコンビニエンスストアで毎日 6:30 から 23:00
              まで住民票の写しを取得できます。
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">フッターアクション付きカード</h2>
        <Card>
          <CardImage
            src={bannerImage}
            alt="オンライン窓口予約のイメージ"
            width={398}
            height={160}
          />
          <CardTitle level="h3">マイナンバーカードの更新手続き</CardTitle>
          <CardContent>
            <p>
              電子証明書の有効期限の 3
              か月前から更新手続きが可能です。来庁予約または詳細案内をご確認ください。
            </p>
            <CardFooter>
              <Button variant="outline" size="sm">
                持ち物を確認
              </Button>
              <Button variant="solid-fill" size="sm">
                窓口を予約
              </Button>
            </CardFooter>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">リンクなしのカード</h2>
        <Card>
          <CardImage
            src={coverImage}
            alt="市民センター総合窓口のイメージ"
            width={398}
            height={160}
          />
          <CardTitle level="h3">市民センター総合窓口の受付時間</CardTitle>
          <CardContent>
            <p>
              平日 8:30〜17:15（祝日・年末年始を除く）。毎月第 2・第 4 土曜日は 9:00〜12:00
              まで一部手続きを受け付けています。
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">箇条書き・補足ラベル付きカード</h2>
        <Card>
          <CardLink href="#childcare-grant">
            <CardImage src={bannerImage} alt="" width={398} height={160} />
            <CardTitle level="h3">子育て世帯向け給付金の申請</CardTitle>
          </CardLink>
          <CardContent>
            <div>
              <p>申請前に以下の書類をご準備ください。</p>
              <List>
                <li>申請者の本人確認書類</li>
                <li>振込先口座の通帳またはキャッシュカードの写し</li>
                <li>児童手当の受給状況が分かる書類</li>
              </List>
            </div>
            <CardFooter>
              <ChipLabel variant="filled-1" color="blue">
                オンライン対応
              </ChipLabel>
              <ChipLabel variant="outlined" color="green">
                受付中
              </ChipLabel>
            </CardFooter>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">複数カードのグリッド配置</h2>
        <div className="@container">
          <div className="grid grid-cols-1 gap-5 @md:grid-cols-2">
            <Card>
              <CardLink href="#disaster-info">
                <CardImage src={coverImage} alt="" width={398} height={160} />
                <CardTitle level="h3">防災情報と避難所の確認</CardTitle>
              </CardLink>
              <CardContent>
                <p>地区ごとのハザードマップと指定避難所の開設状況を確認できます。</p>
                <CardFooter>
                  <ButtonLink href="#disaster-map" variant="outline" size="sm">
                    地図を開く
                  </ButtonLink>
                </CardFooter>
              </CardContent>
            </Card>

            <Card>
              <CardLink href="#tax-filing">
                <CardImage src={bannerImage} alt="" width={398} height={160} />
                <CardTitle level="h3">市・県民税の電子申告</CardTitle>
              </CardLink>
              <CardContent>
                <p>スマートフォンやパソコンから 24 時間いつでも申告書を提出できます。</p>
                <CardFooter>
                  <ButtonLink href="#tax-portal" variant="solid-fill" size="sm">
                    申告を始める
                  </ButtonLink>
                </CardFooter>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
