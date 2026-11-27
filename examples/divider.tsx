import { Divider } from '../registry/react/divider';

export default function DividerExample() {
  return (
    <div className="grid max-w-xl gap-4">
      <p>午前は受付で手続きをご案内します。</p>
      <Divider />
      <h2>午後の相談会</h2>
      <Divider decorative width={2} lineStyle="dashed" />
      <p>午後は個別の相談をお受けします。</p>
    </div>
  );
}
