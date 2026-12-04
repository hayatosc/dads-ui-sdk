<script setup lang="ts">
import ChipLabel from '@dads-ui/vue/chip-label';
import Disclosure from '@dads-ui/vue/disclosure';
import NoticeBlock from '@dads-ui/vue/notice-block';

const noticeVariants = [
  { value: 'border-rounded', label: '枠線・角丸' },
  { value: 'border-solid', label: '枠線・左アクセント' },
  { value: 'fill-rounded', label: '塗りつぶし・角丸' },
  { value: 'fill-solid', label: '塗りつぶし・左アクセント' },
] as const;
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-4">
      <h2 class="text-base font-bold text-dads-gray-800">グレー</h2>
      <div class="space-y-4">
        <NoticeBlock
          v-for="variant in noticeVariants"
          :key="`gray-${variant.value}`"
          color="gray"
          :variant="variant.value"
          heading-as="h3"
        >
          <template #heading>{{ variant.label }}</template>
          <p>
            郵送での申請書類は、締切日の当日消印有効として受け付けます。切手不足の場合は返送されることがありますのでご注意ください。
          </p>
        </NoticeBlock>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="text-base font-bold text-dads-gray-800">ライトブルー</h2>
      <div class="space-y-4">
        <NoticeBlock
          v-for="variant in noticeVariants"
          :key="`light-blue-${variant.value}`"
          color="light-blue"
          :variant="variant.value"
          heading-as="h3"
        >
          <template #heading>{{ variant.label }}</template>
          <p>マイナンバーカードをお持ちの方は、窓口に来庁せずオンラインで手続きを完了できます。</p>
        </NoticeBlock>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">見出しにチップラベルを含む場合</h2>
      <NoticeBlock color="light-blue" variant="fill-solid" heading-as="h3">
        <template #heading>
          <ChipLabel variant="outlined" color="light-blue">補足</ChipLabel>
          電話番号の記入例
        </template>
        <p>
          市外局番から半角数字とハイフンで入力してください（例：03-1234-5678）。日中につながる連絡先をご記入ください。
        </p>
      </NoticeBlock>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">本文にチップラベルを含む場合</h2>
      <NoticeBlock color="gray" variant="border-rounded" heading-as="h3">
        <template #heading>申請方法の目安</template>
        <p>
          <ChipLabel variant="filled-1" color="blue">オンライン</ChipLabel>
          {{ ' ' }}24 時間いつでも申請でき、手数料が 100 円割引になります。
        </p>
        <p>
          <ChipLabel variant="outlined" color="gray">窓口・郵送</ChipLabel>
          {{ ' ' }}受付から交付まで通常 5 営業日程度かかります。
        </p>
      </NoticeBlock>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">ディスクロージャーを含む場合</h2>
      <NoticeBlock color="light-blue" variant="border-solid" heading-as="h3">
        <template #heading>本人確認書類について</template>
        <p>申請者の本人確認のため、有効期限内の公的書類をご提示ください。</p>
        <Disclosure>
          <template #summary>顔写真付きの書類をお持ちでない場合</template>
          <p>
            健康保険証、年金手帳、社員証などのうちいずれか 2
            点を組み合わせてご提示いただくことで本人確認が可能です。
          </p>
        </Disclosure>
      </NoticeBlock>
    </section>
  </div>
</template>
