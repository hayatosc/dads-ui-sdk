import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { CardContent } from '@dads-ui/react/card';
import CardExample from '../../apps/docs/src/examples/react/card';

test.each([
  ['[&>*]:min-w-8', '32px'],
  ['*:min-w-8', '0px'],
])('CardContent preserves selector priority for %s', async (override, minWidth) => {
  const screen = await render(
    <CardContent className={override}>
      <div>Card child</div>
    </CardContent>,
  );
  await expect.element(screen.getByText('Card child')).toHaveStyle({ minWidth });
});

test('offers separate primary and footer destinations in DOM and keyboard order', async () => {
  const originalUrl = window.location.href;
  try {
    const screen = await render(
      <main>
        <CardExample />
      </main>,
    );
    const main = screen.getByRole('main');
    const card = main.getByRole('article', { name: '里山の観察会' });
    const primary = card.getByRole('link', { name: '里山の観察会', exact: true });
    const footerEl = card.element().querySelector('footer');
    if (!footerEl) throw new Error('Expected a card footer');
    const footer = card.getByRole('link', { name: '集合場所を確認する' });
    expect(footerEl).toContainElement(footer.element());
    await expect.element(card).toHaveStyle({
      borderRadius: '16px',
      border: '1px solid rgb(148, 148, 148)',
    });
    await expect.element(primary.getByRole('heading', { level: 2 })).toHaveStyle({
      fontSize: '20px',
    });
    expect(primary.element().querySelector('img')).toHaveAttribute('alt', '');
    await expect
      .element(card.getByText('案内人と一緒に春の草花を探します。', { exact: true }))
      .toBeVisible();
    expect(card.element().querySelectorAll('a[href="#walk-details"]')).toHaveLength(1);
    await userEvent.tab();
    await expect.element(primary).toHaveFocus();
    await expect.element(primary).toHaveStyle({ outlineWidth: '4px' });
    await userEvent.tab();
    await expect.element(footer).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const meetingPoint = main.element().querySelector('#meeting-point');
    if (!(meetingPoint instanceof HTMLElement))
      throw new Error('Expected #meeting-point destination');
    await expect.element(meetingPoint).toHaveFocus();
    primary.element().focus();
    await userEvent.keyboard('{Enter}');
    const walkDetails = main.element().querySelector('#walk-details');
    if (!(walkDetails instanceof HTMLElement))
      throw new Error('Expected #walk-details destination');
    await expect.element(walkDetails).toHaveFocus();
  } finally {
    window.history.replaceState(window.history.state, '', originalUrl);
  }
});
