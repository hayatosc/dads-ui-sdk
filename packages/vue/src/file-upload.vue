<script lang="ts">
export type { ExistingUpload } from '@dads-ui/core/file-upload.model';
</script>

<script setup lang="ts">
import {
  computed,
  nextTick,
  normalizeClass,
  onBeforeUnmount,
  onDeactivated,
  shallowRef,
  useId,
  useTemplateRef,
  watch,
  watchPostEffect,
  type FieldsetHTMLAttributes,
  type HTMLAttributes,
} from 'vue';
import { cn } from 'cn';
import { buttonClasses } from './button.classes';
import { parts, styles } from '@dads-ui/styles/file-upload';
import {
  claimFileDrop,
  fileDragAction,
  fileDragExpiryMs,
  fileDropIntent,
  idleFileDrag,
  nextFileDrag,
  ownsFileDrop,
  releaseFileDrop,
  type DropArea,
  type FileDragAction,
} from '@dads-ui/core/file-upload.drop-model';
import { syncFiles } from './file-upload.files';
import {
  formatBytes,
  selectFiles,
  storedRows,
  validateFiles,
  type ExistingUpload,
  type UploadRow,
} from '@dads-ui/core/file-upload.model';
import Button from './button.vue';
import Checkbox from './checkbox.vue';
import { typedAttrs } from './typed-attrs';

interface FileUploadProps {
  label: string;
  description?: string;
  name?: string;
  accept?: string;
  maxFiles?: number;
  maxFileBytes?: number;
  maxTotalBytes?: number;
  multiple?: boolean | undefined;
  required?: boolean;
  disabled?: boolean;
  dropArea?: DropArea;
  defaultExistingFiles?: readonly ExistingUpload[];
  existingName?: string;
  class?: HTMLAttributes['class'];
}

defineOptions({ inheritAttrs: false });
const Attrs = typedAttrs<Omit<FieldsetHTMLAttributes, keyof FileUploadProps>>();
const props = withDefaults(defineProps<FileUploadProps>(), {
  multiple: undefined,
  dropArea: 'expandable',
  defaultExistingFiles: () => [],
});
const emit = defineEmits<{ 'files-change': [files: readonly File[]] }>();
defineSlots<{ label?: () => unknown; description?: () => unknown }>();

const id = useId();
const chooser = useTemplateRef<HTMLInputElement>('chooser');
const payload = useTemplateRef<HTMLInputElement>('payload');
const area = useTemplateRef<HTMLDivElement>('area');
const list = useTemplateRef<HTMLUListElement>('list');
let serial = 0;
const rows = shallowRef(storedRows(props.defaultExistingFiles));
const multiple = computed(
  () => props.multiple ?? (props.maxFiles !== undefined && props.maxFiles > 1),
);
const validation = computed(() => {
  const { accept, maxFiles, maxFileBytes, maxTotalBytes } = props;
  return validateFiles(rows.value, {
    ...(accept !== undefined && { accept }),
    ...(maxFiles !== undefined && { maxFiles }),
    ...(maxFileBytes !== undefined && { maxFileBytes }),
    ...(maxTotalBytes !== undefined && { maxTotalBytes }),
  });
});
const validity = computed(() => validation.value.errors.join('\n'));
const summary = computed(() => {
  const { total } = validation.value;
  return rows.value.length
    ? `選択中：${rows.value.length}個、${formatBytes(total)}（${total.toLocaleString('ja-JP')}バイト）`
    : '';
});
watchPostEffect(() => chooser.value?.setCustomValidity(validity.value));

let pendingFiles: File[] | undefined;
let pendingReset: { events: Event[]; timer: number } | undefined;

function notifyAfterRender(files: File[]) {
  void nextTick(() => {
    if (pendingReset || pendingFiles !== files || !payload.value) return;
    pendingFiles = undefined;
    emit('files-change', files);
  });
}

function commit(next: UploadRow[]) {
  rows.value = next;
  if (!payload.value) return;
  pendingFiles = syncFiles(payload.value, next);
  notifyAfterRender(pendingFiles);
}

function addFiles(incoming: FileList) {
  if (!chooser.value?.matches(':enabled') || !incoming.length) return;
  settleReset();
  const selected = selectFiles(rows.value, incoming, multiple.value, serial);
  serial = selected.serial;
  commit(selected.rows);
}

function receiveSelection() {
  const input = chooser.value;
  if (!input) return;
  if (input.files) addFiles(input.files);
  input.value = '';
}

async function remove(key: string) {
  if (!chooser.value?.matches(':enabled')) return;
  settleReset();
  const index = rows.value.findIndex((row) => row.key === key);
  if (index < 0) return;
  const next = rows.value.filter((row) => row.key !== key);
  const neighbor = next[index] ?? next.at(-1);
  commit(next);
  await nextTick();
  const nextIndex = rows.value.findIndex((row) => row.key === neighbor?.key);
  const target =
    nextIndex >= 0 ? list.value?.children.item(nextIndex)?.querySelector('button') : null;
  (target ?? chooser.value)?.focus();
}

const ownerDocument = shallowRef<Document | null>(null);
const dragging = shallowRef(false);
const announcement = shallowRef('');

function updateDrag(active: boolean, message: string) {
  dragging.value = active;
  announcement.value = message;
}

function collapse() {
  if (ownerDocument.value) releaseFileDrop(ownerDocument.value, collapse);
  ownerDocument.value = null;
  updateDrag(false, '');
}

const expanded = computed({
  get: () => ownerDocument.value !== null,
  set: (checked: boolean) => {
    const input = chooser.value;
    if (checked && props.dropArea === 'expandable' && input?.matches(':enabled')) {
      const doc = input.ownerDocument;
      claimFileDrop(doc, collapse);
      updateDrag(false, '');
      ownerDocument.value = doc;
    } else collapse();
  },
});

watch([() => props.disabled, () => props.dropArea], collapse, { flush: 'sync' });
watch(
  [area, ownerDocument, () => props.dropArea, () => props.disabled],
  ([localArea, doc, mode, disabled], _, onCleanup) => {
    const target = doc ? doc.documentElement : localArea;
    if (!target || mode === 'none' || disabled) return;
    const view = target.ownerDocument.defaultView;
    if (!view) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: doc !== null };
    let drag = idleFileDrag;
    let timer = 0;

    const applyDrag = (action: FileDragAction) => {
      const next = nextFileDrag(drag, action);
      if (!next.active) view.clearTimeout(timer);
      if (next.active !== drag.active || next.message !== drag.message) {
        updateDrag(next.active, next.message);
      }
      drag = next;
    };

    const handle = (event: DragEvent, action: 'dragenter' | 'dragover' | 'drop') => {
      const transfer = event.dataTransfer;
      if (!transfer) return;
      const intent = fileDropIntent(
        transfer.types,
        chooser.value?.matches(':enabled') === true,
        doc ? (ownsFileDrop(doc, collapse) ? 'window' : 'unowned-window') : 'local',
      );
      if (intent === 'ignore') return;
      applyDrag(fileDragAction(intent, action));
      if (intent === 'end') return;
      event.preventDefault();
      if (doc) event.stopPropagation();
      if (action === 'drop') {
        if (intent === 'accept') {
          addFiles(transfer.files);
          chooser.value?.focus();
        }
      } else {
        transfer.dropEffect = intent === 'accept' ? 'copy' : 'none';
        if (intent === 'reject') return;
        view.clearTimeout(timer);
        timer = view.setTimeout(() => applyDrag('expire'), fileDragExpiryMs);
      }
    };

    target.addEventListener('dragenter', (event) => handle(event, 'dragenter'), options);
    target.addEventListener('dragover', (event) => handle(event, 'dragover'), options);
    target.addEventListener('dragleave', () => applyDrag('dragleave'), options);
    target.addEventListener('drop', (event) => handle(event, 'drop'), options);
    view.addEventListener('blur', () => applyDrag('cancel'), options);
    view.addEventListener('dragend', () => applyDrag('cancel'), options);
    onCleanup(() => {
      controller.abort();
      view.clearTimeout(timer);
    });
  },
  { flush: 'post' },
);
onBeforeUnmount(collapse);
onDeactivated(collapse);

function settleReset() {
  const reset = pendingReset;
  // A trusted reset can run microtasks before dispatch finishes and cancellation is known.
  if (!reset || reset.events.some((event) => event.eventPhase !== Event.NONE)) return;
  window.clearTimeout(reset.timer);
  pendingReset = undefined;
  if (reset.events.some((event) => !event.defaultPrevented)) {
    collapse();
    commit(storedRows(props.defaultExistingFiles));
  } else if (pendingFiles) {
    notifyAfterRender(pendingFiles);
  }
}

watch(
  chooser,
  (input, _, onCleanup) => {
    if (!input) return;
    const root = input.getRootNode();
    const onReset = (event: Event) => {
      if (event.target !== input.form) return;
      if (pendingReset) pendingReset.events.push(event);
      else pendingReset = { events: [event], timer: window.setTimeout(settleReset, 0) };
    };
    root.addEventListener('reset', onReset, true);
    onCleanup(() => {
      root.removeEventListener('reset', onReset, true);
      window.clearTimeout(pendingReset?.timer);
      pendingReset = undefined;
      pendingFiles = undefined;
    });
  },
  { flush: 'post' },
);
</script>

<template>
  <Attrs v-slot="native" v-bind="$attrs">
    <fieldset
      v-bind="{
        ...native,
        'data-multiple': multiple,
        'data-has-error': validity ? '' : undefined,
      }"
      :class="cn(styles.root, normalizeClass(props.class))"
      :disabled="disabled"
    >
      <legend :id="`${id}-label`">
        <slot name="label">{{ label }}</slot>{{ required ? '（必須）' : '' }}
      </legend>
      <p v-if="$slots.description || description" :id="`${id}-hint`">
        <slot name="description">{{ description }}</slot>
      </p>
      <div
        ref="area"
        :class="dropArea === 'none' ? styles.picker : cn(styles.dropArea, parts.area)"
        v-bind="{ 'data-dragover': dragging && !expanded ? '' : undefined }"
      >
        <div :class="styles.buttonArea">
          <label
            :for="`${id}-chooser`"
            :class="buttonClasses('outline', 'md', styles.choose)"
            v-bind="{ 'data-type': 'outline', 'data-size': 'md' }"
          >
            <span :id="`${id}-choose`">ファイルを選択</span>
            <input
              :id="`${id}-chooser`"
              ref="chooser"
              type="file"
              :accept="accept || undefined"
              :multiple="multiple"
              :required="required && !rows.length"
              :aria-invalid="validity ? true : undefined"
              :aria-labelledby="`${id}-label ${id}-choose`"
              :aria-describedby="`${id}-status ${id}-errors${$slots.description || description ? ` ${id}-hint` : ''}`"
              @change="receiveSelection"
            />
          </label>
          <p v-if="dropArea !== 'none'">または、このエリア内にドラッグ＆ドロップ</p>
        </div>
        <p :id="`${id}-status`" :class="styles.selectSummary" role="status">{{ summary }}</p>
        <div :id="`${id}-errors`" role="alert">
          <ul v-if="validation.errors.length" :class="styles.errorMessages">
            <li v-for="error in validation.errors" :key="error">＊{{ error }}</li>
          </ul>
        </div>
        <div v-if="dropArea === 'expandable'" :class="styles.expandDropArea">
          <Checkbox
            v-model="expanded"
            size="md"
            label="ドラッグ＆ドロップの範囲をこのブラウザウィンドウ全体に広げる"
          />
        </div>
      </div>
      <div aria-live="polite" :class="parts.div">{{ announcement }}</div>
      <!-- The picker clears after every selection so the same file can be chosen again. -->
      <input ref="payload" type="file" :name="name" :multiple="multiple" hidden />
      <p v-if="!rows.length" :class="styles.emptyMessage">ファイルが選択されていません。</p>
      <ul v-else ref="list" :class="styles.fileList" role="list">
        <li
          v-for="{ key, file, source, errors } in validation.entries"
          :key="key"
          :class="styles.fileItem"
          v-bind="{ 'data-error': errors.length ? '' : undefined }"
        >
          <Button
            variant="text"
            size="xs"
            :class="styles.removeButton"
            :aria-label="`${file.name}を解除`"
            :aria-describedby="errors.length ? `${id}-${key}-errors` : undefined"
            @click="remove(key)"
            >解除</Button
          >
          <span :class="styles.fileMarker" aria-hidden="true" />
          <div :class="styles.fileInfo">
            <p>
              <strong :class="styles.fileName">{{ file.name }}</strong>
              <span :class="styles.fileMeta">
                {{ formatBytes(file.size) }}（{{ file.size.toLocaleString('ja-JP') }}バイト）
              </span>
            </p>
            <div v-if="errors.length" :id="`${id}-${key}-errors`">
              <p v-for="(error, index) in errors" :key="index">＊{{ error }}</p>
            </div>
          </div>
          <input
            v-if="source === 'stored'"
            type="hidden"
            :name="existingName ?? name"
            :value="file.id"
          />
        </li>
      </ul>
      <Teleport v-if="ownerDocument && dragging" :to="ownerDocument.body">
        <div :class="styles.viewportOverlay" aria-hidden="true">
          <div :class="styles.viewportOverlayMessage">
            <span>このエリア内にファイルを</span>
            <span>ドラッグ＆ドロップ</span>
          </div>
        </div>
      </Teleport>
    </fieldset>
  </Attrs>
</template>
