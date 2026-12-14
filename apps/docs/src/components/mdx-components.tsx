import { Blockquote } from '@dads-ui/react/blockquote';
import { Divider } from '@dads-ui/react/divider';
import { Heading } from '@dads-ui/react/heading';
import { List } from '@dads-ui/react/list';
import { NoticeBlock } from '@dads-ui/react/notice-block';
import { Table } from '@dads-ui/react/table';
import { UtilityLink } from '@dads-ui/react/utility-link';
import type { MDXComponents } from 'mdx/types';
import { useRef, type ComponentPropsWithoutRef } from 'react';
import { ComponentAccessibility } from './component-accessibility';
import { ComponentApi } from './component-api';
import { ComponentDirectory } from './component-directory';
import { ComponentShowcase } from './component-showcase';
import { CopyButton } from './copy-button';
import { InstallCommand } from './install-command';
import { TokenSwatchGrid } from './token-swatch-grid';

function CodeBlock(props: ComponentPropsWithoutRef<'pre'>) {
  const preRef = useRef<HTMLPreElement>(null);

  return (
    <div
      data-docs-code=""
      className="my-4 flex items-start overflow-hidden rounded-6 border border-solid-gray-420 bg-solid-gray-50"
    >
      <pre
        ref={preRef}
        tabIndex={0}
        {...props}
        className={`min-w-0 flex-1 ${props.className ?? ''}`}
      />
      <div className="shrink-0 p-2">
        <CopyButton text={() => preRef.current?.innerText ?? ''} subject="コードブロック" />
      </div>
    </div>
  );
}

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    h2: ({ className = '', ...props }) => (
      <Heading level="h2" size={24} className={`mt-10 mb-3 ${className}`} {...props} />
    ),
    h3: ({ className = '', ...props }) => (
      <Heading level="h3" size={20} className={`mt-7 mb-2 ${className}`} {...props} />
    ),
    h4: ({ className = '', ...props }) => (
      <Heading level="h4" size={18} className={`mt-6 mb-2 ${className}`} {...props} />
    ),
    p: ({ className = '', ...props }) => (
      <p
        {...props}
        className={`my-3 max-w-[70ch] text-std-16N-170 text-solid-gray-800 ${className}`}
      />
    ),
    a: ({ className = '', href = '', children, ...props }) => {
      const isExternal = /^https?:\/\//.test(href);
      if (isExternal) {
        return (
          <UtilityLink
            {...props}
            href={href}
            target="_blank"
            rel="noreferrer"
            className={`inline ${className}`}
          >
            {children}
          </UtilityLink>
        );
      }
      return (
        <a
          {...props}
          href={href}
          className={`font-normal text-blue-1000 underline decoration-1 underline-offset-3 visited:text-magenta-900 hover:text-blue-900 hover:decoration-3 focus-visible:rounded-4 focus-visible:bg-yellow-300 focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2 active:text-orange-800 active:decoration-1 ${className}`}
        >
          {children}
        </a>
      );
    },
    ul: ({ className = '', ...props }) => (
      <List spacing={4} className={`my-3 text-solid-gray-800 ${className}`} {...props} />
    ),
    ol: ({ className = '', ...props }) => (
      <ol
        {...props}
        className={`my-3 list-decimal space-y-1.5 ps-6 text-solid-gray-800 ${className}`}
      />
    ),
    li: ({ className = '', ...props }) => <li {...props} className={`leading-170 ${className}`} />,
    hr: () => <Divider color="solid-gray-420" className="my-8" />,
    blockquote: ({ children }) => <Blockquote className="my-4">{children}</Blockquote>,
    table: ({ className = '', ...props }) => (
      <div
        tabIndex={0}
        className="my-5 overflow-x-auto focus-visible:dads-focus-halo focus-visible:dads-focus-outline focus-visible:outline-offset-2"
      >
        <Table size="dense" cellBorder="bottom" className={`w-full ${className}`} {...props} />
      </div>
    ),
    th: ({ scope = 'col', ...props }) => <th scope={scope} {...props} />,
    code: ({ className = '', ...props }) => {
      if (className) {
        return <code {...props} className={className} />;
      }
      return (
        <code
          {...props}
          className="rounded-4 bg-solid-gray-100 px-1.5 py-0.5 font-mono text-sm text-solid-gray-900"
        />
      );
    },
    pre: CodeBlock,
    ComponentShowcase,
    ComponentAccessibility,
    ComponentApi,
    InstallCommand,
    ComponentDirectory,
    TokenSwatchGrid,
    NoticeBlock,
    ...components,
  };
}
