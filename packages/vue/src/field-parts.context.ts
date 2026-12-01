import { computed, inject, type InjectionKey } from 'vue';
import { mergeFieldGroupAssociation, type FieldAssociation } from '@dads-ui/core/field-parts.model';

export { isFieldInvalid } from '@dads-ui/core/field-parts.model';

export const fieldGroupAssociationKey: InjectionKey<() => FieldAssociation> =
  Symbol('FieldGroupAssociation');

export function useFieldGroupAssociation(own: () => FieldAssociation) {
  const group = inject(fieldGroupAssociationKey, () => ({}));
  return computed(() => mergeFieldGroupAssociation(own(), group()));
}
