<script setup lang="ts">
import { shallowRef } from 'vue';
import MenuList, { MenuListButton, MenuListDisclosure, MenuListLink } from '@dads-ui/vue/menu-list';

const selectedAction = shallowRef('未選択');
</script>

<template>
  <div class="space-y-8">
    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">標準スタイル</h2>
      <nav aria-label="標準メニュー">
        <MenuList>
          <li>
            <MenuListLink href="#residence" aria-current="page">住民票の写しの請求</MenuListLink>
          </li>
          <li>
            <MenuListLink href="#moving">引っ越し・転入届</MenuListLink>
          </li>
          <li>
            <MenuListLink href="#mynumber">マイナンバーカードの更新</MenuListLink>
          </li>
          <li>
            <MenuListLink href="#seal">印鑑登録証明書</MenuListLink>
          </li>
        </MenuList>
      </nav>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">ボックススタイル</h2>
      <nav aria-label="ボックスメニュー">
        <MenuList>
          <li>
            <MenuListLink variant="box" href="#residence-box" aria-current="page">
              住民票・戸籍
            </MenuListLink>
          </li>
          <li>
            <MenuListLink variant="box" href="#tax-box">税金・控除</MenuListLink>
          </li>
          <li>
            <MenuListLink variant="box" href="#childcare-box">子育て・教育</MenuListLink>
          </li>
          <li>
            <MenuListButton variant="box" @click="selectedAction = '申請書のPDFダウンロード'">
              申請書をダウンロード
            </MenuListButton>
          </li>
        </MenuList>
      </nav>
      <p class="text-sm text-dads-gray-700">選択した操作：{{ selectedAction }}</p>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">スモールサイズ</h2>
      <div class="grid gap-4">
        <nav aria-label="スモール標準メニュー">
          <MenuList>
            <li>
              <MenuListLink variant="standard" size="small" href="#sm-1" aria-current="page">
                申請の概要
              </MenuListLink>
            </li>
            <li>
              <MenuListLink variant="standard" size="small" href="#sm-2">必要な書類</MenuListLink>
            </li>
            <li>
              <MenuListLink variant="standard" size="small" href="#sm-3">
                手数料と納期
              </MenuListLink>
            </li>
          </MenuList>
        </nav>

        <nav aria-label="スモールボックスメニュー">
          <MenuList>
            <li>
              <MenuListLink variant="box" size="small" href="#sm-box-1" aria-current="page">
                申請の概要
              </MenuListLink>
            </li>
            <li>
              <MenuListLink variant="box" size="small" href="#sm-box-2">必要な書類</MenuListLink>
            </li>
            <li>
              <MenuListLink variant="box" size="small" href="#sm-box-3">
                手数料と納期
              </MenuListLink>
            </li>
          </MenuList>
        </nav>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-bold text-dads-gray-800">階層メニュー</h2>
      <nav aria-label="階層手続きメニュー">
        <MenuList>
          <li>
            <MenuListLink variant="standard" href="#top">手続きトップ</MenuListLink>
          </li>
          <MenuListDisclosure variant="standard" label="くらし・手続き" default-expanded>
            <li>
              <MenuListLink variant="standard" href="#tree-residence" aria-current="page">
                住民票の写しの請求
              </MenuListLink>
            </li>
            <li>
              <MenuListLink variant="standard" href="#tree-moving">転入・転出届</MenuListLink>
            </li>
            <MenuListDisclosure variant="standard" label="マイナンバー関連" :indent="2">
              <li>
                <MenuListLink variant="standard" href="#tree-mynumber-new">
                  新規交付申請
                </MenuListLink>
              </li>
              <li>
                <MenuListLink variant="standard" href="#tree-mynumber-cert">
                  電子証明書の更新
                </MenuListLink>
              </li>
            </MenuListDisclosure>
          </MenuListDisclosure>
          <MenuListDisclosure variant="standard" label="子育て・教育">
            <li>
              <MenuListLink variant="standard" href="#tree-allowance">
                児童手当の申請
              </MenuListLink>
            </li>
            <li>
              <MenuListLink variant="standard" href="#tree-nursery">
                保育所の利用案内
              </MenuListLink>
            </li>
          </MenuListDisclosure>
        </MenuList>
      </nav>
    </section>
  </div>
</template>
