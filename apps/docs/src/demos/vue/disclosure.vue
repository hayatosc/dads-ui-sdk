<script setup lang="ts">
import DadsDisclosure from '@dads-ui/vue/disclosure';
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">基本（初期折りたたみ）</h2>
      <DadsDisclosure>
        <template #summary>オンライン申請に必要な環境を確認する</template>
        <p>
          最新のウェブブラウザと、マイナンバーカードの読み取りに対応したスマートフォンまたはICカードリーダーをご用意ください。
        </p>
        <ul>
          <li>有効期限内の利用者証明用電子証明書および署名用電子証明書</li>
          <li>暗証番号（数字4桁および英数字6〜16文字）</li>
        </ul>
      </DadsDisclosure>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">初期展開状態</h2>
      <DadsDisclosure default-open>
        <template #summary>本人確認書類として利用できるもの</template>
        <p>窓口での本人確認には、以下のいずれかの原本をご提示ください。</p>
        <ul>
          <li>マイナンバーカード</li>
          <li>運転免許証または運転経歴証明書</li>
          <li>旅券（パスポート）</li>
          <li>在留カードまたは特別永住者証明書</li>
        </ul>
      </DadsDisclosure>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">先頭へ戻るリンク付き</h2>
      <DadsDisclosure back-link-label="「申請データの保存期間と取り扱いについて」の先頭へ戻る">
        <template #summary>申請データの保存期間と取り扱いについて</template>
        <p>
          オンラインで送信された申請内容および添付ファイルは、法令および行政文書管理規程に基づき適切に管理されます。
        </p>
        <p>
          一時保存した下書きデータは、最終更新日から30日を経過すると自動的に削除されます。手続きを中断された場合は、期限内に再開してください。
        </p>
        <p>
          送信完了後の申請履歴はマイページから確認でき、控えのPDFファイルをダウンロードできます。
        </p>
      </DadsDisclosure>
    </section>
  </div>
</template>
