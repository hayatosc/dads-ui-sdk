import { StepNavigation } from '@dads-ui/react/step-navigation';
import type { NavigationStep } from '@dads-ui/react/step-navigation';

const basicSteps: readonly NavigationStep[] = [
  {
    id: 'input',
    title: '申請内容の入力',
    description: '氏名・住所と請求する証明書の種類を入力します。',
    state: 'completed',
  },
  {
    id: 'verify',
    title: '本人確認',
    description: 'マイナンバーカードで電子署名を行います。',
    state: 'completed',
  },
  {
    id: 'confirm',
    title: '入力内容の確認',
    description: '入力内容と手数料を確認して送信します。',
    state: 'reached',
  },
  {
    id: 'complete',
    title: '申請完了',
    description: '受付番号が発行されます。',
  },
];

const linkSteps: readonly NavigationStep[] = [
  {
    id: 'applicant',
    title: '申請者情報',
    description: '連絡先と現住所を入力します。',
    state: 'completed',
    href: '#step-applicant',
  },
  {
    id: 'documents',
    title: '必要書類の添付',
    description: '確認書類をアップロードします。',
    state: 'editing',
    href: '#step-documents',
  },
  {
    id: 'review',
    title: '内容確認',
    description: '申請内容を確認します。',
    href: '#step-review',
  },
  {
    id: 'done',
    title: '受付完了',
    description: '手続きの完了画面を表示します。',
  },
];

const numberOnlySteps: readonly NavigationStep[] = [
  { id: 'step-1', state: 'completed' },
  { id: 'step-2', state: 'completed' },
  { id: 'step-3', state: 'reached' },
  { id: 'step-4' },
  { id: 'step-5' },
];

const allStateSteps: readonly NavigationStep[] = [
  {
    id: 'completed',
    title: '完了',
    description: '入力・確認が完了したステップです。',
    state: 'completed',
  },
  {
    id: 'skipped',
    title: 'スキップ',
    description: '対象外のため省略されたステップです。',
    state: 'skipped',
  },
  {
    id: 'editing',
    title: '編集中',
    description: '現在入力を進めているステップです。',
    state: 'editing',
  },
  {
    id: 'error',
    title: 'エラー',
    description: '未入力や形式誤りがあるステップです。',
    state: 'error',
  },
  {
    id: 'reached',
    title: '到達済み',
    description: '現在表示している到達済みのステップです。',
    state: 'reached',
  },
  {
    id: 'default',
    title: '未到達',
    description: 'これから進む未到達のステップです。',
  },
];

export default function StepNavigationDemo() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">基本・横方向</h2>
        <StepNavigation label="オンライン申請の進捗" steps={basicSteps} currentId="confirm" />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">スモールサイズ</h2>
        <StepNavigation
          label="オンライン申請の進捗（小）"
          size="small"
          steps={basicSteps}
          currentId="confirm"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">縦方向</h2>
        <StepNavigation
          label="縦方向の申請ステップ"
          orientation="vertical"
          steps={basicSteps}
          currentId="confirm"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">リンク付きナビゲーション</h2>
        <StepNavigation label="移動可能な申請ステップ" steps={linkSteps} currentId="documents" />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">番号のみ</h2>
        <StepNavigation label="番号のみのステップ表示" steps={numberOnlySteps} currentId="step-3" />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">すべてのステップ状態</h2>
        <StepNavigation
          label="全ステップ状態一覧"
          orientation="vertical"
          steps={allStateSteps}
          currentId="reached"
        />
      </section>
    </div>
  );
}
