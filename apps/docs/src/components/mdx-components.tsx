import { Blockquote } from '@dads-ui/react/blockquote';
import { Divider } from '@dads-ui/react/divider';
import { Heading } from '@dads-ui/react/heading';
import { List } from '@dads-ui/react/list';
import { NoticeBlock } from '@dads-ui/react/notice-block';
import { Table } from '@dads-ui/react/table';
import { UtilityLink } from '@dads-ui/react/utility-link';
import type { MDXComponents } from 'mdx/types';
import { useRef, type ComponentPropsWithoutRef } from 'react';
import { ComponentDirectory } from './component-directory';
import { ComponentShowcase } from './component-showcase';
import { CopyButton } from './copy-button';
import { InstallCommand } from './install-command';
import { TokenSwatchGrid } from './token-swatch-grid';

function CodeBlock(props: ComponentPropsWithoutRef<'pre'>) {
  const preRef = useRef<HTMLPreElement>(null);

  return (
    <div className="dads-docs-code relative my-4 overflow-hidden rounded-lg border border-dads-gray-300 bg-dads-gray-50">
      <div className="absolute top-2 right-2 z-10">
        <CopyButton text={() => preRef.current?.innerText ?? ''} subject="コードブロック" />
      </div>
      <pre ref={preRef} tabIndex={0} {...props} />
    </div>
  );
}

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    h2: ({ className = '', ...props }) => (
      <Heading
        level="h2"
        size={24}
        rule={2}
        className={`mt-10 mb-4 text-dads-gray-900 ${className}`}
        {...props}
      />
    ),
    h3: ({ className = '', ...props }) => (
      <Heading
        level="h3"
        size={20}
        className={`mt-7 mb-2 text-dads-gray-900 ${className}`}
        {...props}
      />
    ),
    h4: ({ className = '', ...props }) => (
      <Heading
        level="h4"
        size={18}
        className={`mt-6 mb-2 text-dads-gray-900 ${className}`}
        {...props}
      />
    ),
    p: ({ className = '', ...props }) => (
      <p
        {...props}
        className={`my-3 max-w-[70ch] text-base leading-relaxed text-dads-gray-900 ${className}`}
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
          className={`font-medium text-dads-key-900 underline underline-offset-4 hover:text-dads-blue-1000 focus-visible:dads-focus-outline focus-visible:dads-focus-halo ${className}`}
        >
          {children}
        </a>
      );
    },
    ul: ({ className = '', ...props }) => (
      <List spacing={4} className={`my-3 text-dads-gray-900 ${className}`} {...props} />
    ),
    ol: ({ className = '', ...props }) => (
      <ol
        {...props}
        className={`my-3 list-decimal space-y-1.5 ps-6 text-dads-gray-900 ${className}`}
      />
    ),
    li: ({ className = '', ...props }) => <li {...props} className={`leading-relaxed ${className}`} />,
    hr: () => <Divider color="solid-gray-420" className="my-8" />,
    blockquote: ({ children }) => <Blockquote className="my-4">{children}</Blockquote>,
    table: ({ className = '', ...props }) => (
      <div className="my-5 overflow-x-auto">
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
          className="rounded bg-dads-gray-100 px-1.5 py-0.5 font-mono text-[0.875em] text-dads-gray-900"
        />
      );
    },
    pre: CodeBlock,
    ComponentShowcase,
    InstallCommand,
    ComponentDirectory,
    TokenSwatchGrid,
    NoticeBlock,
    ...components,
  };
}
