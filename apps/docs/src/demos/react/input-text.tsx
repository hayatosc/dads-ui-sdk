import { InputText } from '@dads-ui/react/input-text';

export default function InputTextDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">サイズ</h2>
        <div className="max-w-md space-y-4">
          <InputText label="氏名" blockSize="lg" name="name-lg" autoComplete="name" />
          <InputText label="フリガナ" blockSize="md" name="kana-md" />
          <InputText label="郵便番号" blockSize="sm" name="postal-sm" />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">ラベル・補足テキスト付き</h2>
        <div className="max-w-md">
          <InputText
            label="メールアドレス"
            type="email"
            name="email"
            required
            autoComplete="email"
            supportText="申請完了の通知を受け取るメールアドレスを入力してください。例：taro@example.go.jp"
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">エラー状態</h2>
        <div className="max-w-md">
          <InputText
            label="郵便番号"
            name="postal-error"
            required
            supportText="ハイフンなしの半角数字7桁で入力してください。"
            defaultValue="100-001"
            errorText="半角数字7桁で入力してください。"
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-solid-gray-800">読み取り専用・無効</h2>
        <div className="max-w-md space-y-4">
          <InputText
            label="受付番号"
            name="receipt-id"
            readOnly
            defaultValue="APP-2026-004821"
            supportText="自動採番された番号のため編集できません。"
          />
          <InputText
            label="所属自治体"
            name="municipality-disabled"
            disabled
            defaultValue="東京都千代田区"
          />
          <InputText
            label="申請区分"
            name="category-aria-disabled"
            aria-disabled="true"
            defaultValue="オンライン申請"
            supportText="キーボードフォーカスは維持されます。"
          />
        </div>
      </section>
    </div>
  );
}
