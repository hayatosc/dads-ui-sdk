export const styles = {
  root: [
    'dads-description-list',
    'mt-4 mb-4 grid gap-y-2 gap-x-0 wrap-anywhere',
    '[&_dt]:font-bold',
    '[&[data-marker=bullet]_dt]:ml-8 [&[data-marker=bullet]_dt]:list-item [&[data-marker=bullet]_dt]:list-disc',
    '[&[data-marker=custom]_dt>span:first-child]:inline-block [&[data-marker=custom]_dt>span:first-child]:min-w-8',
    '[&_dd]:ml-8',
  ].join(' '),
};
