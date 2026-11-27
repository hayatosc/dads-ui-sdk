export type DropArea = 'expandable' | 'local' | 'none';

type DropOwner = () => void;
const owners = new WeakMap<object, DropOwner>();

export function claimFileDrop(scope: object, owner: DropOwner) {
  owners.get(scope)?.();
  owners.set(scope, owner);
}

export function releaseFileDrop(scope: object, owner: DropOwner) {
  if (ownsFileDrop(scope, owner)) owners.delete(scope);
}

export function ownsFileDrop(scope: object, owner: DropOwner) {
  return owners.get(scope) === owner;
}

export function fileDropIntent(
  types: readonly string[],
  enabled: boolean,
  scope: 'local' | 'window' | 'unowned-window',
) {
  if (!types.includes('Files') || scope === 'unowned-window') return 'ignore';
  if (enabled) return 'accept';
  return scope === 'local' ? 'reject' : 'end';
}

interface FileDragState {
  active: boolean;
  depth: number;
  message: string;
}

export const idleFileDrag: Readonly<FileDragState> = { active: false, depth: 0, message: '' };
const outsideFileDrag: Readonly<FileDragState> = {
  ...idleFileDrag,
  message: 'ドロップエリア外。',
};

export const fileDragExpiryMs = 1200;

export type FileDragAction = 'dragenter' | 'dragover' | 'dragleave' | 'expire' | 'cancel';

export function fileDragAction(
  intent: Exclude<ReturnType<typeof fileDropIntent>, 'ignore'>,
  action: 'dragenter' | 'dragover' | 'drop',
) {
  return intent === 'accept' && action !== 'drop' ? action : 'cancel';
}

export function nextFileDrag(
  state: Readonly<FileDragState>,
  action: FileDragAction,
): Readonly<FileDragState> {
  switch (action) {
    case 'dragenter':
    case 'dragover':
      if (state.active && action === 'dragover') return state;
      return {
        active: true,
        depth: state.depth + (action === 'dragenter' ? 1 : 0),
        message: 'ここにドロップできます。',
      };
    case 'dragleave':
      if (!state.active) return state;
      return state.depth > 1 ? { ...state, depth: state.depth - 1 } : outsideFileDrag;
    case 'expire':
      return state.active ? outsideFileDrag : state;
    case 'cancel':
      return state.active ? idleFileDrag : state;
  }
}
