import { StepNavigation } from '@dads-ui/react/step-navigation';

const pages = [
  { id: 'documents', title: '書類の準備', description: '本人確認書類を用意してください。' },
  {
    id: 'office',
    title: '窓口の確認',
    description: '住民票のある市区町村の窓口を確認してください。',
  },
  { id: 'visit', title: '訪問の前に', description: '受付時間と予約の要否を確認してください。' },
];
const stepHref = (id: string) => `?component=step-navigation&step=${id}`;

export default function StepNavigationExample() {
  const id = new URLSearchParams(globalThis.location?.search).get('step') ?? 'office';
  const index = Math.max(
    0,
    pages.findIndex((step) => step.id === id),
  );
  const current = pages[index];
  if (!current) return null;
  const next = pages[index + 1];
  return (
    <>
      <StepNavigation
        label="来庁の準備"
        currentId={current.id}
        steps={pages.map((page, i) => ({
          id: page.id,
          title: page.title,
          ...(i < index ? { state: 'completed', href: stepHref(page.id) } : {}),
        }))}
      />
      <h2>{current.title}</h2>
      <p>{current.description}</p>
      {next && <a href={stepHref(next.id)}>次へ：{next.title}</a>}
    </>
  );
}
