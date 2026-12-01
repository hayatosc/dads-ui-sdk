export type FieldAssociation = {
  'aria-describedby'?: string | undefined;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling' | undefined;
};

export function isFieldInvalid(association: FieldAssociation): boolean {
  const invalid = association['aria-invalid'];
  return invalid === true || invalid === 'true';
}

function fieldDescriptionIds(...ids: (string | undefined)[]) {
  return ids.filter(Boolean).join(' ') || undefined;
}

export function fieldAssociation(
  id: string,
  {
    supportText,
    errorText,
    'aria-describedby': describedBy,
    'aria-invalid': invalid,
  }: FieldAssociation & { supportText?: string | undefined; errorText?: string | undefined },
) {
  const supportId = supportText ? `${id}-support` : undefined;
  const errorId = errorText ? `${id}-error` : undefined;
  const aria = {
    'aria-invalid': errorId ? true : invalid,
    'aria-describedby': fieldDescriptionIds(errorId, supportId, describedBy),
  } satisfies FieldAssociation;
  return { supportId, errorId, aria };
}

export function mergeFieldGroupAssociation(
  own: FieldAssociation,
  group: FieldAssociation,
): FieldAssociation {
  return {
    'aria-describedby': fieldDescriptionIds(own['aria-describedby'], group['aria-describedby']),
    'aria-invalid': own['aria-invalid'] ?? group['aria-invalid'],
  };
}
