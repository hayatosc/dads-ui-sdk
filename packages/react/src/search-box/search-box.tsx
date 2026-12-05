'use client';

import { cn } from '@dads-ui/styles/dads-cn';
import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { Button } from '../button';
import { Field, FieldChevron } from '../field-parts';
import type { FieldSize, FieldText } from '../field-parts';
import { styles } from '@dads-ui/styles/search-box';
import '@dads-ui/styles/theme.css';

type SearchScope = Omit<ComponentProps<'select'>, 'size' | 'multiple' | 'children'> & {
  label: string;
  name: string;
  options: readonly { label: string; value: string }[];
};
export type SearchBoxProps = Omit<ComponentProps<'form'>, 'children' | 'role'> &
  FieldText & {
    size?: FieldSize;
    query?: Omit<ComponentProps<'input'>, 'type' | 'size' | 'children'>;
    scope?: SearchScope;
    detail?: { label: string; children: ReactNode; resetLabel?: string };
    shortcuts?: {
      keywords: readonly string[];
      label?: string;
      onSelect: (keyword: string) => void;
    };
    submitLabel?: string;
  };

function SearchIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="m21 20.5-6-6a7.4 7.4 0 0 0 1.9-5A7.4 7.4 0 0 0 9.5 2 7.5 7.5 0 1 0 14 15.5l6 6 1-1ZM3.5 9.5a6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6 6 6 0 0 1-6-6Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ScopeSelect({ label, options, id, ...select }: SearchScope) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  return (
    <label className={styles.select} htmlFor={selectId}>
      <span>{label}</span>
      <select {...select} id={selectId}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FieldChevron />
    </label>
  );
}

export function SearchBox({
  label,
  supportText,
  errorText,
  size = 'lg',
  query = {},
  scope,
  detail,
  shortcuts,
  submitLabel = '検索',
  className,
  ...form
}: SearchBoxProps) {
  const shortcutsId = useId();
  return (
    <form {...form} role="search" className={cn(styles.searchBoxForm, className)}>
      <Field
        label={label}
        supportText={supportText}
        errorText={errorText}
        id={query.id}
        required={query.required}
        aria-describedby={query['aria-describedby']}
        aria-invalid={query['aria-invalid']}
      >
        {(control) => (
          <div className={styles.root} data-size={size}>
            <div className={styles.fields}>
              {scope && <ScopeSelect {...scope} />}
              <div className={styles.input}>
                <SearchIcon />
                <input name="q" {...query} {...control} type="search" />
              </div>
            </div>
            {detail && (
              <details className={styles.detail}>
                <summary className={styles.summary}>
                  <svg
                    className={styles.detailIcon}
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="11" fill="currentColor" />
                    <circle cx="12" cy="12" r="8" fill="currentColor" />
                    <path d="M17 10H7L12 15L17 10Z" fill="Canvas" />
                  </svg>
                  {detail.label}
                </summary>
                <div className={styles.detailContent}>{detail.children}</div>
                <div className={styles.detailActions}>
                  <Button type="submit" size={size}>
                    <SearchIcon />
                    {submitLabel}
                  </Button>
                  <Button type="reset" variant="text" size="sm">
                    {detail.resetLabel ?? '検索条件をクリア'}
                  </Button>
                </div>
              </details>
            )}
            <Button type="submit" size={size}>
              {submitLabel}
            </Button>
          </div>
        )}
      </Field>
      {shortcuts && shortcuts.keywords.length > 0 && (
        <div className={styles.shortcuts}>
          <p id={shortcutsId}>{shortcuts.label ?? 'よくある検索'}</p>
          <ul role="list" aria-labelledby={shortcutsId} className={styles.shortcutList}>
            {shortcuts.keywords.map((keyword) => (
              <li key={keyword} className={styles.shortcutItem}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={styles.shortcutButton}
                  onClick={() => shortcuts.onSelect(keyword)}
                >
                  {keyword}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
