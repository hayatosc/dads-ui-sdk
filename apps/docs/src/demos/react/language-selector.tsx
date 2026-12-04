'use client';

import { LanguageSelector } from '@dads-ui/react/language-selector';

const languages = [
  { locale: 'ja', name: '日本語', href: '#ja' },
  { locale: 'en', name: 'English', href: '#en' },
  { locale: 'zh-Hans', name: '中文（简体）', href: '#zh-Hans' },
  { locale: 'ko', name: '한국어', href: '#ko' },
  { locale: 'vi', name: 'Tiếng Việt', href: '#vi' },
];

export default function LanguageSelectorDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <LanguageSelector currentLocale="ja" languages={languages} />
    </div>
  );
}
