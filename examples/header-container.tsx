'use client';

import { useState } from 'react';
import { MobileMenu } from '@dads-ui/react/mobile-menu';
import { HeaderContainer } from '@dads-ui/react/header-container';

const navigationLink =
  'inline-flex min-h-11 items-center px-3 font-bold text-[var(--color-neutral-solid-gray-900)] no-underline hover:bg-[var(--color-neutral-solid-gray-50)] hover:underline md:min-h-16 md:px-5';

export default function HeaderContainerExample() {
  const [variant, setVariant] = useState('standard');
  return (
    <>
      <label className="mb-3 block">
        ヘッダーの構成{' '}
        <select value={variant} onChange={(event) => setVariant(event.target.value)}>
          <option value="standard">標準</option>
          <option value="mobile">モバイルナビゲーション</option>
          <option value="utilities">お問い合わせのみ</option>
          <option value="brand">ブランドのみ</option>
        </select>
      </label>
      <HeaderContainer
        brand={
          <a
            className="text-xl font-bold text-[var(--color-neutral-solid-gray-900)] no-underline hover:underline"
            href="#city-services"
          >
            くらしの手続案内
          </a>
        }
        utilities={variant !== 'brand' && <a href="#city-help">お問い合わせ</a>}
        mobileNavigation={
          variant === 'mobile' ? (
            <MobileMenu
              label="主な手続"
              items={[
                { id: 'moving', href: '#city-moving', label: '引っ越し' },
                { id: 'family', href: '#city-family', label: '子育て' },
              ]}
            />
          ) : undefined
        }
      >
        {(variant === 'standard' || variant === 'mobile') && (
          <nav aria-label="主な手続">
            <ul className="flex flex-col md:flex-row">
              <li>
                <a className={navigationLink} href="#city-moving">
                  引っ越し
                </a>
              </li>
              <li>
                <a className={navigationLink} href="#city-family">
                  子育て
                </a>
              </li>
            </ul>
          </nav>
        )}
      </HeaderContainer>
      <section className="space-y-3 py-6" aria-labelledby="city-services">
        <h2 className="text-xl font-bold" id="city-services" tabIndex={-1}>
          くらしの手続案内
        </h2>
        <h3 id="city-moving" tabIndex={-1}>
          引っ越し
        </h3>
        <p>転入の際は、窓口で住所変更の手続をしてください。</p>
        <h3 id="city-family" tabIndex={-1}>
          子育て
        </h3>
        <p>保育所の利用に必要な書類をご案内します。</p>
        <h3 id="city-help" tabIndex={-1}>
          お問い合わせ
        </h3>
        <p>各種申請は市民窓口でご相談ください。</p>
      </section>
    </>
  );
}
