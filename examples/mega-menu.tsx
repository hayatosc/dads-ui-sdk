import {
  MegaMenu,
  MegaMenuDirectLink,
  MegaMenuLink,
  MegaMenuSection,
} from '@dads-ui/react/mega-menu';
import { HeaderContainer } from '@dads-ui/react/header-container';

const sections = [
  {
    id: 'visiting',
    label: '窓口案内',
    description: '来庁前に場所と受付時間をご確認ください。',
    pages: [
      { id: 'reception', title: '受付時間', text: '受付は平日の午前9時から午後5時までです。' },
      { id: 'access', title: '交通アクセス', text: '最寄り駅から東口を出て徒歩5分です。' },
      { id: 'floor', title: '庁舎案内図', text: '総合案内は本庁舎の1階にあります。' },
    ],
  },
  {
    id: 'certificates',
    label: '証明書の申請',
    description: '必要な証明書と申請方法をお選びください。',
    pages: [
      { id: 'residence', title: '住民票', text: '本人確認書類を持って市民窓口にお越しください。' },
      { id: 'tax', title: '納税証明書', text: '税務窓口で申請を受け付けています。' },
    ],
  },
];

export default function MegaMenuExample() {
  return (
    <>
      <HeaderContainer
        layout="slim"
        brand={
          <a
            className="text-xl font-bold text-[var(--color-neutral-solid-gray-900)] no-underline hover:underline"
            href="#service-centre"
          >
            市民サービスセンター
          </a>
        }
        mobileNavigation={
          <nav aria-label="手続メニュー">
            <ul className="space-y-3 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
              {sections.map(({ id, label, pages }) => (
                <li key={id}>
                  <a href={`#${id}`}>{label}</a>
                  <ul className="ps-5">
                    {pages.map(({ id: pageId, title }) => (
                      <li key={pageId}>
                        <a href={`#${pageId}`}>{title}</a>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
              <li>
                <a href="#assistance">相談窓口</a>
              </li>
            </ul>
          </nav>
        }
      >
        <MegaMenu aria-label="手続メニュー">
          {sections.map(({ id, label, description, pages }) => (
            <MegaMenuSection
              key={id}
              label={label}
              overviewHref={`#${id}`}
              overviewLabel={`${label}の概要`}
              description={<p>{description}</p>}
            >
              {pages.map(({ id: pageId, title }) => (
                <MegaMenuLink key={pageId} href={`#${pageId}`}>
                  {title}
                </MegaMenuLink>
              ))}
            </MegaMenuSection>
          ))}
          <MegaMenuDirectLink href="#assistance">相談窓口</MegaMenuDirectLink>
        </MegaMenu>
      </HeaderContainer>
      <section aria-labelledby="service-centre" className="space-y-5 py-6">
        <h2 className="text-xl font-bold" id="service-centre" tabIndex={-1}>
          市民サービスセンター
        </h2>
        {sections.map(({ id, label, description, pages }) => (
          <section key={id}>
            <h3 id={id} className="font-bold" tabIndex={-1}>
              {label}
            </h3>
            <p>{description}</p>
            {pages.map(({ id: pageId, title, text }) => (
              <div key={pageId} className="py-2">
                <h4 id={pageId} tabIndex={-1}>
                  {title}
                </h4>
                <p>{text}</p>
              </div>
            ))}
          </section>
        ))}
        <h3 id="assistance" tabIndex={-1}>
          相談窓口
        </h3>
        <p>総合案内で担当の窓口をご案内します。</p>
      </section>
    </>
  );
}
