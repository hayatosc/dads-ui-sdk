<script setup lang="ts">
import { shallowRef, useId } from 'vue';
import { Button as DadsButton } from '@dads-ui/vue/button';
import { ModalDialog } from '@dads-ui/vue/modal-dialog';

const termsParagraphs = [
  '第1条（目的）本規約は、当自治体が提供する電子申請サービス（以下「本サービス」といいます。）の利用条件を定めるものです。利用者は、本規約に同意のうえ本サービスを利用するものとします。',
  '第2条（利用環境）本サービスの利用に必要な情報端末、通信回線およびマイナンバーカード読み取り機器等は、利用者の責任と負担において準備するものとします。',
  '第3条（本人確認および電子署名）申請内容の真正性を確保するため、手続きによってはマイナンバーカードによる電子署名または公的個人認証が必要となります。',
  '第4条（個人情報の取り扱い）申請により取得した個人情報は、該当する行政手続きの審査および連絡以外の目的には使用せず、関係法令に基づき適正に管理します。',
  '第5条（禁止事項）虚偽の情報による申請、第三者になりすました申請、その他本サービスの運営を妨げる行為を禁止します。',
  '第6条（システムの停止）保守点検、障害対応または天災等のやむを得ない事由により、事前の通知なく本サービスの全部または一部を停止することがあります。',
  '第7条（免責事項）通信回線の障害や利用者の端末環境に起因する申請の遅延または不達について、当自治体は責任を負いかねます。',
  '第8条（規約の変更）法令の改正や運用の見直しに伴い、本規約の内容を改定する場合があります。改定後の規約はポータルサイト上に掲示した時点から効力を生じます。',
];

const outerOpen = shallowRef(false);
const innerOpen = shallowRef(false);
const statusMessage = shallowRef('');

const outerId = useId();
const innerId = useId();

function confirmDelete() {
  statusMessage.value = '申請の下書きを削除しました。';
  outerOpen.value = false;
}

function confirmAgree() {
  statusMessage.value = '利用規約に同意しました。';
  innerOpen.value = false;
}
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">基本</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton
          variant="outline"
          :aria-controls="outerId"
          aria-haspopup="dialog"
          @click="outerOpen = true"
        >
          下書きを削除する
        </DadsButton>
      </div>
      <ModalDialog :id="outerId" v-model:open="outerOpen">
        <template #title>下書きを削除しますか？</template>
        <p>入力中の申請下書きを削除します。削除した内容は元に戻せません。</p>
        <template #actions>
          <div class="flex flex-wrap items-center gap-4">
            <DadsButton variant="solid-fill" @click="confirmDelete">削除する</DadsButton>
            <DadsButton variant="outline" @click="outerOpen = false">キャンセル</DadsButton>
          </div>
        </template>
      </ModalDialog>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-solid-gray-800">内部スクロール</h2>
      <div class="flex flex-wrap items-center gap-4">
        <DadsButton
          variant="outline"
          :aria-controls="innerId"
          aria-haspopup="dialog"
          @click="innerOpen = true"
        >
          利用同意を確認する
        </DadsButton>
      </div>
      <ModalDialog :id="innerId" v-model:open="innerOpen" scroll="inner">
        <template #title>電子申請の利用に関する同意</template>
        <p v-for="(paragraph, index) in termsParagraphs" :key="index">{{ paragraph }}</p>
        <template #actions>
          <div class="flex flex-wrap items-center gap-4">
            <DadsButton variant="solid-fill" @click="confirmAgree">同意して進む</DadsButton>
            <DadsButton variant="outline" @click="innerOpen = false">閉じる</DadsButton>
          </div>
        </template>
      </ModalDialog>
    </section>

    <p v-if="statusMessage" role="status">{{ statusMessage }}</p>
  </div>
</template>
