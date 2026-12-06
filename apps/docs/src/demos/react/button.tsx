import { Button, ButtonLink } from '@dads-ui/react/button';

function DownloadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ButtonDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">バリアント</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="solid-fill">申請を送信</Button>
          <Button variant="outline">下書きを保存</Button>
          <Button variant="text">キャンセル</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">サイズ</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="solid-fill" size="lg">
            大サイズ
          </Button>
          <Button variant="solid-fill" size="md">
            中サイズ
          </Button>
          <Button variant="solid-fill" size="sm">
            小サイズ
          </Button>
          <Button variant="solid-fill" size="xs">
            極小サイズ
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">無効状態</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="solid-fill" aria-disabled="true">
            送信不可
          </Button>
          <Button variant="outline" aria-disabled="true">
            保存不可
          </Button>
          <Button variant="text" aria-disabled="true">
            操作不可
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">アイコン付き・リンク</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="solid-fill">
            <DownloadIcon />
            申請書をダウンロード
          </Button>
          <ButtonLink variant="solid-fill" href="#online-apply">
            オンライン申請へ進む
          </ButtonLink>
          <ButtonLink variant="outline" href="#guide">
            手続き案内を見る
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
