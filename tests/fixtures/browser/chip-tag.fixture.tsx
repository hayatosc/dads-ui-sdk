import { useState } from 'react';
import { ChipTag } from '@dads-ui/react/chip-tag';

export default function ChipTagFixture() {
  const conditions = ['オンライン対応', '予約不要'];
  const [selected, setSelected] = useState(conditions);
  const remove = (condition: string) =>
    setSelected((values) => values.filter((value) => value !== condition));
  return (
    <>
      {conditions.map((condition) => (
        <label key={condition}>
          <input
            type="checkbox"
            checked={selected.includes(condition)}
            onChange={(event) => {
              if (event.currentTarget.checked) setSelected((values) => [...values, condition]);
              else remove(condition);
            }}
          />{' '}
          {condition}
        </label>
      ))}
      {selected.map((condition) => (
        <ChipTag key={condition} onRemove={() => remove(condition)}>
          {condition}
        </ChipTag>
      ))}
    </>
  );
}
