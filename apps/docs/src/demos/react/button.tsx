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

function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 5h5v5m0-5-9 9M19 14v5H5V5h5"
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
        <h2 className="text-base font-bold text-dads-gray-800">バリアント</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="solid-fill">申請を送信</Button>
          <Button variant="outline">下書きを保存</Button>
          <Button variant="text">キャンセル</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">塗りボタンのサイズ</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="solid-fill" size="lg">
            Large
          </Button>
          <Button variant="solid-fill" size="md">
            Medium
          </Button>
          <Button variant="solid-fill" size="sm">
            Small
          </Button>
          <Button variant="solid-fill" size="xs">
            X-Small
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">アウトラインボタンのサイズ</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="outline" size="lg">
            Large
          </Button>
          <Button variant="outline" size="md">
            Medium
          </Button>
          <Button variant="outline" size="sm">
            Small
          </Button>
          <Button variant="outline" size="xs">
            X-Small
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">テキストボタンのサイズ</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="text" size="lg">
            Large
          </Button>
          <Button variant="text" size="md">
            Medium
          </Button>
          <Button variant="text" size="sm">
            Small
          </Button>
          <Button variant="text" size="xs">
            X-Small
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">無効状態</h2>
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
        <h2 className="text-base font-bold text-dads-gray-800">リンクボタン</h2>
        <div className="flex flex-wrap items-center gap-4">
          <ButtonLink variant="solid-fill" href="#online-apply">
            オンライン申請へ進む
          </ButtonLink>
          <ButtonLink variant="outline" href="#guide">
            手続き案内を見る
          </ButtonLink>
          <ButtonLink variant="text" href="#faq">
            よくある質問
          </ButtonLink>
          <ButtonLink variant="solid-fill" href="#closed" aria-disabled="true">
            受付終了
          </ButtonLink>
          <ButtonLink variant="outline" href="#preparing" aria-disabled="true">
            公開準備中
          </ButtonLink>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">アイコン付き</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="solid-fill">
            <DownloadIcon />
            申請書をダウンロード
          </Button>
          <Button variant="outline">
            <PlusIcon />
            添付書類を追加
          </Button>
          <Button variant="text">
            <ExternalIcon />
            関連資料を開く
          </Button>
        </div>
      </section>
    </div>
  );
}
