<script setup lang="ts">
import { h, shallowRef } from 'vue';
import { Select } from '@dads-ui/vue/select';

const reception = shallowRef('窓口');
const room = shallowRef(2);
const unchosen = shallowRef<string>();
const updates = shallowRef(0);
const changes = shallowRef(0);
const replacement = shallowRef(0);
const delivery = `counter "A" <B> & 'C'`;
const deliverySelected = shallowRef(false);
const deliveryRevision = shallowRef(0);
const laterKey = shallowRef(0);
const branch = shallowRef(false);
const forcedSelected = shallowRef<boolean>();
const booleanOptions: readonly boolean[] = [true, false];
const booleanChange = shallowRef('');
const OpaqueOption = () => h('option', { value: 'remote' }, '遠隔');
const inheritedProposals = shallowRef(0);
const InheritedSelectedField = () => {
  const deskProps: object = Object.create({ '.selected': true });
  return h(
    Select,
    {
      label: 'Delivery method',
      name: 'inherited-selected',
      defaultValue: 'desk',
      'onUpdate:modelValue': () => inheritedProposals.value++,
    },
    {
      default: () => [
        h('option', { value: '' }, 'Choose a method'),
        h('option', Object.assign(deskProps, { value: 'desk' }), 'Desk'),
        h('option', { value: 'mail' }, 'Mail'),
      ],
    },
  );
};

function recordBooleanChange(value: unknown) {
  booleanChange.value = `${String(value)} (${typeof value})`;
}
</script>

<template>
  <form @change="changes++">
    <Select
      :key="replacement"
      v-model="reception"
      label="受付方法（制御）"
      name="controlled"
      default-value="オンライン"
      required
      @update:model-value="updates++"
    >
      <option value="" selected>選択してください</option>
      <option>オンライン</option>
      <option :selected="false">窓口</option>
    </Select>
    <Select
      label="受付方法（既定値）"
      name="unbound"
      default-value="窓口"
      required
      @update:model-value="updates++"
    >
      <option value="">選択してください</option>
      <option>オンライン</option>
      <option>窓口</option>
    </Select>
    <Select label="受け取り方法" name="delivery" :default-value="delivery" required>
      <option value="">選択してください</option>
      <option value="mail">郵送</option>
      <optgroup label="店舗">
        <option
          :value="delivery"
          label="窓口で受け取る"
          :title="`店舗 ${deliveryRevision}`"
          :selected="deliverySelected"
        >
          受付で受け取る
        </option>
      </optgroup>
      <option :key="laterKey" value="later" selected>後で選ぶ</option>
      <OpaqueOption />
    </Select>
    <Select v-model="room" label="会議室" name="room" required>
      <option value="">選択してください</option>
      <optgroup label="本館">
        <option v-for="number in [1, 2]" :key="number" :value="number">第{{ number }}室</option>
      </optgroup>
      <option :value="2" disabled>別館</option>
    </Select>
    <Select label="会議室（既定値）" name="default-room" default-value="2" required>
      <option value="2">第2室</option>
      <option value="2" disabled>別館</option>
    </Select>
    <Select v-model="unchosen" label="未指定" name="unchosen" default-value="窓口" required>
      <option value="">選択してください</option>
      <option>窓口</option>
    </Select>
    <Select
      label="確認（既定値）"
      name="boolean-default"
      default-value="true"
      required
      @update:model-value="recordBooleanChange"
    >
      <option value="">選択してください</option>
      <option v-for="value in booleanOptions" :key="String(value)" :value="value">
        {{ value ? 'はい' : 'いいえ' }}
      </option>
    </Select>
    <Select label="確認（制御）" name="boolean-model" model-value="false" required>
      <option value="">選択してください</option>
      <option v-for="value in booleanOptions" :key="String(value)" :value="value">
        {{ value ? 'はい' : 'いいえ' }}
      </option>
    </Select>
    <Select label="初期選択（プロパティ）" name="selected-prop" default-value="second">
      <option value="first">最初</option>
      <option value="second" :selected.prop="forcedSelected">初期値</option>
    </Select>
    <Select label="初期選択（属性）" name="selected-attr" default-value="second">
      <option value="first">最初</option>
      <option value="second" :selected.attr="forcedSelected">初期値</option>
    </Select>
    <Select label="受付場所" name="branch">
      <template v-if="branch" #default>
        <option value="north">北口</option>
        <option value="south">南口</option>
      </template>
      <template v-else #default>
        <option value="east">東口</option>
        <option value="west">西口</option>
      </template>
    </Select>
    <output id="observations"
      >{{ reception }} / {{ room }} ({{ typeof room }}) / {{ updates }} / {{ changes }}</output
    >
    <output id="boolean-change">{{ booleanChange }}</output>
    <InheritedSelectedField />
    <output id="inherited-proposals">{{ inheritedProposals }}</output>
    <button id="select-forced-defaults" type="button" @click="forcedSelected = true">
      初期値を選ぶ
    </button>
    <button type="button" @click="branch = !branch">受付場所を切り替える</button>
    <button type="button" @click="replacement++">受付方法を置き換える</button>
    <button type="button" @click="deliveryRevision++">店舗情報を更新する</button>
    <button type="button" @click="deliverySelected = true">窓口受け取りを選択する</button>
    <button type="button" @click="laterKey++">後で選ぶ選択肢を置き換える</button>
    <button type="reset">初期値に戻す</button>
  </form>
</template>
