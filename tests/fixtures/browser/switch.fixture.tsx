import { Switch } from '@dads-ui/react/switch';

export default function SwitchFixture() {
  return (
    <form>
      <Switch label="自動更新" name="updates" defaultChecked disabled />
      <Switch label="通知" name="notifications" defaultChecked readOnly />
    </form>
  );
}
