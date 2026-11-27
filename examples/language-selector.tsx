import { LanguageSelector } from '@dads-ui/react/language-selector';

const languages = [
  {
    locale: 'ja',
    name: '日本語',
    href: '?component=language-selector&lang=ja',
    heading: '窓口のご案内',
  },
  {
    locale: 'en',
    name: 'English',
    href: '?component=language-selector&lang=en',
    heading: 'Visitor information',
  },
  {
    locale: 'ko',
    name: '한국어',
    href: '?component=language-selector&lang=ko',
    heading: '창구 안내',
  },
];
export default function LanguageSelectorExample() {
  const locale = new URLSearchParams(globalThis.location?.search).get('lang');
  const language = languages.find((item) => item.locale === locale) ?? languages[0];
  if (!language) return null;
  return (
    <>
      <LanguageSelector currentLocale={language.locale} languages={languages} />
      <h2 lang={language.locale}>{language.heading}</h2>
    </>
  );
}
