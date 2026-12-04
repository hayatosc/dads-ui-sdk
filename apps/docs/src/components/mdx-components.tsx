import { Blockquote } from '@dads-ui/react/blockquote';
import { Divider } from '@dads-ui/react/divider';
import { NoticeBlock } from '@dads-ui/react/notice-block';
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
      <h2
        {...props}
        className={`mt-10 mb-3 border-b border-dads-gray-200 pb-2 text-2xl font-bold text-dads-gray-900 ${className}`}
      />
    ),
    h3: ({ className = '', ...props }) => (
      <h3 {...props} className={`mt-7 mb-2 text-lg font-bold text-dads-gray-900 ${className}`} />
    ),
    p: ({ className = '', ...props }) => (
      <p
        {...props}
        className={`my-3 max-w-[70ch] text-base leading-relaxed text-dads-gray-900 ${className}`}
      />
    ),
    a: ({ className = '', ...props }) => (
      <a
        {...props}
        className={`font-medium text-dads-key-900 underline underline-offset-4 hover:text-dads-blue-1000 focus-visible:dads-focus-outline focus-visible:dads-focus-halo ${className}`}
      />
    ),
    ul: ({ className = '', ...props }) => (
      <ul {...props} className={`my-3 list-disc space-y-1.5 ps-6 text-dads-gray-900 ${className}`} />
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
      <div className="my-5 overflow-x-auto rounded-lg border border-dads-gray-300">
        <table
          {...props}
          className={`w-full border-collapse text-left text-sm text-dads-gray-900 ${className}`}
        />
      </div>
    ),
    thead: ({ className = '', ...props }) => (
      <thead {...props} className={`border-b border-dads-gray-300 bg-dads-gray-50 ${className}`} />
    ),
    th: ({ className = '', ...props }) => (
      <th {...props} className={`px-4 py-2.5 font-bold text-dads-gray-900 ${className}`} />
    ),
    td: ({ className = '', ...props }) => (
      <td {...props} className={`border-t border-dads-gray-200 px-4 py-2.5 ${className}`} />
    ),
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
