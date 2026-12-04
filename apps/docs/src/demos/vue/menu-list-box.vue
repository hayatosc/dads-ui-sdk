<script setup lang="ts">
import { shallowRef } from 'vue';
import MenuListBox, { MenuListBoxItem } from '@dads-ui/vue/menu-list-box';

const selectedAction = shallowRef('未選択');
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">トリガースタイル</h2>
      <div class="flex flex-wrap items-center gap-4">
        <MenuListBox label="申請メニュー" appearance="text">
          <MenuListBoxItem value="draft" @select="selectedAction = '下書きを保存'">
            下書きを保存
          </MenuListBoxItem>
          <MenuListBoxItem value="duplicate" @select="selectedAction = '申請内容を複製'">
            申請内容を複製
          </MenuListBoxItem>
          <MenuListBoxItem value="guide" href="#application-guide">
            入力ガイドを見る
          </MenuListBoxItem>
          <MenuListBoxItem value="withdraw" disabled @select="selectedAction = '取り下げ'">
            申請を取り下げる（無効）
          </MenuListBoxItem>
        </MenuListBox>

        <MenuListBox label="申請メニュー" appearance="outlined">
          <MenuListBoxItem value="draft" @select="selectedAction = '下書きを保存'">
            下書きを保存
          </MenuListBoxItem>
          <MenuListBoxItem value="print" @select="selectedAction = '控えを印刷'">
            控えを印刷
          </MenuListBoxItem>
          <MenuListBoxItem value="pdf" href="#download-pdf">PDF形式で保存</MenuListBoxItem>
        </MenuListBox>

        <MenuListBox label="申請メニュー" appearance="filled">
          <MenuListBoxItem value="draft" @select="selectedAction = '下書きを保存'">
            下書きを保存
          </MenuListBoxItem>
          <MenuListBoxItem value="share" @select="selectedAction = '共有リンクをコピー'">
            共有リンクをコピー
          </MenuListBoxItem>
          <MenuListBoxItem value="help" href="#help">ヘルプを開く</MenuListBoxItem>
        </MenuListBox>
      </div>
      <p class="text-sm text-dads-gray-700">選択した操作：{{ selectedAction }}</p>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">サイズ・太字・無効状態</h2>
      <div class="flex flex-wrap items-center gap-4">
        <MenuListBox label="コンパクト" size="sm" appearance="outlined">
          <MenuListBoxItem value="sort-newest" @select="selectedAction = '新着順'">
            新着順
          </MenuListBoxItem>
          <MenuListBoxItem value="sort-oldest" @select="selectedAction = '古い順'">
            古い順
          </MenuListBoxItem>
        </MenuListBox>

        <MenuListBox label="標準・太字" size="md" appearance="outlined" font-weight="bold">
          <MenuListBoxItem value="csv" @select="selectedAction = 'CSV出力'">
            CSV形式で出力
          </MenuListBoxItem>
          <MenuListBoxItem value="pdf" @select="selectedAction = 'PDF出力'">
            PDF形式で出力
          </MenuListBoxItem>
        </MenuListBox>

        <MenuListBox label="操作不可" appearance="outlined" disabled>
          <MenuListBoxItem value="none" @select="selectedAction = 'なし'">項目なし</MenuListBoxItem>
        </MenuListBox>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">アイコン付き・アイコンのみ・右揃え</h2>
      <div class="flex flex-wrap items-center gap-4">
        <MenuListBox label="手続き一覧" appearance="outlined">
          <template #icon>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M4 6h16v2H4V6Zm0 5h16v2H4v-2Zm0 5h16v2H4v-2Z" />
            </svg>
          </template>
          <MenuListBoxItem value="residence" href="#residence">住民票・戸籍</MenuListBoxItem>
          <MenuListBoxItem value="tax" href="#tax">税金・控除</MenuListBoxItem>
          <MenuListBoxItem value="childcare" href="#childcare">子育て・教育</MenuListBoxItem>
        </MenuListBox>

        <MenuListBox label="その他の操作" icon-only align="end">
          <template #icon>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"
              />
            </svg>
          </template>
          <MenuListBoxItem value="edit" @select="selectedAction = '申請内容を編集'">
            申請内容を編集
          </MenuListBoxItem>
          <MenuListBoxItem value="history" href="#history">変更履歴を見る</MenuListBoxItem>
          <MenuListBoxItem value="delete" @select="selectedAction = '下書きを削除'">
            下書きを削除
          </MenuListBoxItem>
        </MenuListBox>
      </div>
    </section>
  </div>
</template>
