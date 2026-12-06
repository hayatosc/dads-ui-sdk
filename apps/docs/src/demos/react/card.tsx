import { Button } from '@dads-ui/react/button';
import { Card, CardContent, CardFooter, CardImage, CardLink, CardTitle } from '@dads-ui/react/card';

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
        <h2 className="text-base font-bold text-solid-gray-800">画像とリンク付き</h2>
        <div className="@container">
          <div className="grid grid-cols-1 gap-5 @md:grid-cols-2">
            <Card>
              <CardLink href="#move-in">
                <CardImage src={coverImage} alt="" width={398} height={160} />
                <CardTitle level="h3">転入届の手続き案内</CardTitle>
              </CardLink>
              <CardContent>
                <p>引っ越し後 14 日以内に必要な書類とオンライン申請の手順を確認できます。</p>
              </CardContent>
            </Card>

            <Card>
              <CardLink href="#certificate">
                <CardImage src={bannerImage} alt="" width={398} height={160} />
                <CardTitle level="h3">住民票の写しのコンビニ交付</CardTitle>
              </CardLink>
              <CardContent>
                <p>
                  マイナンバーカードを使って、全国のコンビニエンスストアで毎日 6:30〜23:00
                  に取得できます。
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">アクションボタン付き</h2>
        <Card>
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
    </div>
  );
}
