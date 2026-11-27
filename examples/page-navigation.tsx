import { PageNavigation } from '@dads-ui/react/page-navigation';

const topics = ['必要書類について', '受付時間について', '会場について'];

export default function PageNavigationExample() {
  const number = Number(new URLSearchParams(globalThis.location?.search).get('page'));
  const page = Number.isInteger(number) && number >= 1 && number <= topics.length ? number : 1;
  return (
    <>
      <h2>よくある質問：{topics[page - 1]}</h2>
      <PageNavigation
        page={page}
        pageCount={topics.length}
        label="質問のページ"
        variant="outline"
        getHref={(n) => `?component=page-navigation&page=${n}`}
      />
    </>
  );
}
