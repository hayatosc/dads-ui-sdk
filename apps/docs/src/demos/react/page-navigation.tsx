'use client';

import { useState } from 'react';
import { PageNavigation } from '@dads-ui/react/page-navigation';

export default function PageNavigationDemo() {
  const [textPage, setTextPage] = useState(2);
  const [outlinePage, setOutlinePage] = useState(5);
  const [arrowPage, setArrowPage] = useState(3);
  const [firstPage, setFirstPage] = useState(1);
  const [lastPage, setLastPage] = useState(10);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">テキスト</h2>
        <PageNavigation
          label="お知らせ一覧のページ移動"
          variant="text"
          page={textPage}
          pageCount={10}
          onPageChange={setTextPage}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">アウトライン</h2>
        <PageNavigation
          label="検索結果のページ移動"
          variant="outline"
          page={outlinePage}
          pageCount={24}
          onPageChange={setOutlinePage}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">矢印のみ</h2>
        <PageNavigation
          label="申請一覧のページ移動"
          variant="arrow"
          page={arrowPage}
          pageCount={12}
          onPageChange={setArrowPage}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">最初のページ</h2>
        <PageNavigation
          label="最初のページの移動"
          variant="outline"
          page={firstPage}
          pageCount={10}
          onPageChange={setFirstPage}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">最後のページ</h2>
        <PageNavigation
          label="最後のページの移動"
          variant="outline"
          page={lastPage}
          pageCount={10}
          onPageChange={setLastPage}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-dads-gray-800">リンク形式</h2>
        <PageNavigation
          label="アーカイブのページ移動"
          variant="outline"
          page={3}
          pageCount={15}
          getHref={(page) => `#page-${page}`}
        />
      </section>
    </div>
  );
}
